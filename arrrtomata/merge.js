/*
 * Arrrtomata — merge mode (Captain's Academy: minimization). Pick two islands; if they behave
 * the same on every voyage (Automaton.distinguish finds no voyage that tells them apart) they are
 * merged, otherwise the voyage that tells them apart is shown. Done when the chart is minimal.
 * The panel shows the map as a table (review note F055): one row per island, its treasure and where
 * each parrot leads. The two picked rows are highlighted, cell by cell: the same, or not. After a
 * merge, the message explains it by the rows.
 */
const MergeMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { level: null, map: null, history: [], selected: [], message: null, min: 0 };
  const name = (id) => U.islandName(state.map, id);

  function enter(level) {
    Object.assign(state, {
      level,
      map: Automaton.clone(level.map),
      history: [],
      selected: [],
      message: null,
      min: Automaton.minimize(level.map).islands.length,
    });
    U.designerTools(level, level.map);
    render();
  }

  function pick(id) {
    const sel = state.selected;
    if (sel.includes(id)) state.selected = sel.filter((x) => x !== id);
    else state.selected = sel.length < 2 ? [...sel, id] : [sel[1], id];
    state.message = null;
    render();
  }

  /** Where `id`'s route of color c leads, or null. */
  const dest = (map, id, c) => (map.routes.find((r) => r.from === id && r.color === c) || {}).to ?? null;
  const has = (map, id) => !!map.islands.find((i) => i.id === id)?.treasure;

  /** For two islands a and b: per column, 'same' (equal), 'pair' (the two of them), 'later' (two other
   *  islands that behave the same, not merged yet) or 'diff'. */
  function compare(map, a, b) {
    const pair = new Set([a, b]);
    const cols = { treasure: has(map, a) === has(map, b) ? 'same' : 'diff' };
    for (const c of map.alphabet) {
      const [x, y] = [dest(map, a, c), dest(map, b, c)];
      cols[c] = x === y ? 'same' : (x !== null && y !== null && pair.has(x) && pair.has(y)) ? 'pair'
        : (x !== null && y !== null && !Automaton.distinguish(map, x, y)) ? 'later' : 'diff';
    }
    return cols;
  }

  /** Why a and b behave the same, read off their rows (in the map before the merge). */
  function rowsWhy(map, a, b) {
    const cols = compare(map, a, b);
    const parts = [t(has(map, a) ? 'merge.whyTreasure' : 'merge.whyNoTreasure')];
    for (const c of map.alphabet) {
      const [x, y] = [dest(map, a, c), dest(map, b, c)];
      const color = I18n.color(c, true);
      if (cols[c] === 'same') parts.push(x === null ? t('merge.whyLost', { color }) : t('merge.whySame', { color, to: name(x) }));
      else if (cols[c] === 'pair') parts.push(t('merge.whyPair', { color, x: name(x), y: name(y) }));
      else parts.push(t('merge.whyLater', { color, x: name(x), y: name(y) }));
    }
    const exact = map.alphabet.every((c) => cols[c] === 'same' || cols[c] === 'pair');
    return t(exact ? 'merge.whyRows' : 'merge.whyRowsLater', { a: name(a), b: name(b), parts: parts.join('; ') });
  }

  /** The map as a table: island, treasure, and a column per parrot. Picked rows are highlighted. */
  function table() {
    const m = state.map;
    const el = (tag, cls, text) => U.htmlEl(tag, cls ? { class: cls } : {}, text);
    const tab = el('table', 'cs-table merge-table');
    const head = el('tr');
    head.append(el('th', '', t('merge.thIsland')), el('th', '', t('merge.thTreasure')), ...m.alphabet.map((c) => el('th', `parrot-${c}`, `${c} →`)));
    const body = el('tbody');
    const [a, b] = state.selected;
    const cols = a && b ? compare(m, a, b) : null;
    for (const isl of m.islands) {
      const picked = state.selected.includes(isl.id);
      const tr = el('tr', picked ? 'picked' : '');
      const mark = (k) => (picked && cols ? `cell-${{ diff: 'diff', later: 'later' }[cols[k]] || 'same'}` : '');
      tr.append(
        el('th', '', `${isl.id === m.start ? '→ ' : ''}${name(isl.id)}`),
        el('td', mark('treasure'), isl.treasure ? '✓' : '—'),
        ...m.alphabet.map((c) => el('td', mark(c), dest(m, isl.id, c) === null ? '—' : name(dest(m, isl.id, c)))),
      );
      body.appendChild(tr);
    }
    const thead = el('thead');
    thead.appendChild(head);
    tab.append(thead, body);
    const wrap = el('div', 'cs-table-wrap');
    wrap.append(el('p', 'muted small-text', t('merge.tableTitle')), tab);
    return wrap;
  }

  function mergeSelected() {
    const [a, b] = state.selected;
    const diff = Automaton.distinguish(state.map, a, b);
    if (diff) {
      const other = diff.treasureFrom === a ? b : a;
      state.message = { ok: false, text: t('merge.diff', { a: name(a), b: name(b), word: t('word.quoted', { w: U.word(diff.word) }), from: name(diff.treasureFrom), other: name(other) }) };
    } else {
      const keep = b === state.map.start ? b : a;
      const drop = keep === a ? b : a;
      const [keepName, dropName] = [name(keep), name(drop)];
      const why = rowsWhy(state.map, a, b);
      state.history.push(state.map);
      state.map = Automaton.merge(state.map, keep, drop);
      state.map.islands.find((i) => i.id === keep).name = `${keepName} + ${dropName}`;
      state.selected = [];
      state.message = { ok: true, text: `${t('merge.same', { a: keepName, b: dropName })} ${why}` };
      if (state.map.islands.length === state.min) U.markSolved(state.level.id, 0);
    }
    render();
  }

  function render() {
    MapView.draw($('map'), state.map, {
      parrots: U.PARROTS,
      marked: new Set(state.selected),
      onIsland: (id) => pick(id),
      onIslandKey: (id) => pick(id),
      onIslandMenu: (id, el) => IslandText.edit({ id: state.level.id, map: state.map, goal: {} }, id, el, render),
    });
    const done = state.map.islands.length === state.min;
    // The goal is in Captain Ada's bubble (play.js).
    const parts = [U.htmlEl('p', { class: 'muted' }, t('merge.count', { n: state.map.islands.length, min: state.min })), table()];
    if (done) parts.push(U.htmlEl('div', { class: 'status win' }, t('merge.done')));
    else {
      parts.push(U.htmlEl('p', {}, state.selected.length ? t('merge.picked', { islands: state.selected.map(name).join(', ') }) : t('merge.pick')));
      const row = U.htmlEl('div', { class: 'buttons' });
      row.appendChild(U.button(t('merge.button'), mergeSelected, { enabled: state.selected.length === 2, primary: true }));
      parts.push(row);
    }
    if (state.message) parts.push(U.htmlEl('div', { class: `status ${state.message.ok ? 'win' : 'lose'}`, 'aria-live': 'polite' }, state.message.text));
    const hist = U.htmlEl('div', { class: 'buttons' });
    hist.append(
      U.button(t('merge.undo'), () => { state.map = state.history.pop(); state.message = null; state.selected = []; render(); }, { enabled: state.history.length > 0 }),
      U.button(t('merge.reset'), () => enter(state.level)),
    );
    parts.push(hist);
    $('merge-panel').replaceChildren(...parts);
  }

  /** Where the player is, for "Show the answer" (answers.js, review note F054). */
  const where = () => ({ map: state.map });
  return { enter, where };
})();
