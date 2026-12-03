/*
 * Arrrtomata — merge mode (Captain's Academy: minimization). Pick two islands; if they behave
 * the same on every voyage (Automaton.distinguish finds no voyage that tells them apart) they are
 * merged, otherwise the voyage that tells them apart is shown. Done when the chart is minimal.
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
      state.history.push(state.map);
      state.map = Automaton.merge(state.map, keep, drop);
      state.map.islands.find((i) => i.id === keep).name = `${keepName} + ${dropName}`;
      state.selected = [];
      state.message = { ok: true, text: t('merge.same', { a: keepName, b: dropName }) };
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
    const parts = [
      U.htmlEl('div', { class: 'goal' }),
      U.htmlEl('p', { class: 'muted' }, t('merge.count', { n: state.map.islands.length, min: state.min })),
    ];
    parts[0].append(U.htmlEl('strong', {}, t('build.goal')), document.createTextNode(t('merge.goal')));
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

  return { enter };
})();
