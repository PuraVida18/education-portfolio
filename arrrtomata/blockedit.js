/*
 * Arrrtomata — the formula editor of a formula block (theme G3): a small popup next to the block,
 * with a button for each map the block may use and each operation the player has unlocked
 * (Blocks.ops), plus brackets, ⌫ and ✕. The formula is kept as tokens, so ⌫ takes away a whole map
 * name. Done (or Enter) saves it; Cancel (or Escape) leaves the block as it was.
 *
 *   BlockEdit.open(anchor, {
 *     formula, alphabet,
 *     maps: [{ name, map }],     // the maps the formula may name (atom names, Blocks.atomName)
 *     allowed: Set,              // Blocks.ops(...)
 *     onSave(formula, maps),     // maps: { name: map } for the names the formula uses
 *   })
 *   BlockEdit.menu(anchor, [{ label, action }])          a block's right-click menu
 *   BlockEdit.peek(anchor, { formula, map, fleet })      the block's smallest map, read only, with the
 *                                                        ships on its islands during a voyage
 *   BlockEdit.close()
 */
const BlockEdit = (() => {
  const U = ArghUI;
  const { t } = U;

  let pop = null;
  function close() {
    if (!pop) return;
    pop.remove();
    pop = null;
    document.removeEventListener('pointerdown', outside, true);
  }
  function outside(e) { if (pop && !pop.contains(e.target)) close(); }

  /** Split a formula into tokens: map names (longest first), then single characters. */
  function tokens(formula, names) {
    const chars = [...formula];
    const sorted = [...names].sort((a, b) => [...b].length - [...a].length);
    const out = [];
    for (let i = 0; i < chars.length;) {
      if (/\s/.test(chars[i])) { i++; continue; }
      const name = sorted.find((n) => chars.slice(i, i + [...n].length).join('') === n);
      const tok = name || chars[i];
      out.push(tok);
      i += [...tok].length;
    }
    return out;
  }

  /** A formula on screen: ᶜ as a raised c (the modifier letter is spaced too wide in most fonts). */
  function show(view, list) {
    view.replaceChildren(...(list.length ? list.map((s) => (s === 'ᶜ' ? U.htmlEl('sup', {}, 'c') : s)) : ['…']));
    view.classList.toggle('empty', !list.length);
  }

  /** Show a popup next to `anchor`, closed by a click elsewhere or Escape. */
  function place(anchor) {
    const r = anchor.getBoundingClientRect();
    pop.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } });
    document.body.appendChild(pop);
    const w = pop.offsetWidth;
    const left = Math.min(window.scrollX + r.right + 8, window.scrollX + document.documentElement.clientWidth - w - 8);
    pop.style.left = `${Math.max(8, left)}px`;
    pop.style.top = `${window.scrollY + r.top - 8}px`;
    setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
    pop.querySelector('button')?.focus();
  }

  function menu(anchor, items) {
    close();
    pop = U.htmlEl('div', { class: 'island-pop block-menu', role: 'menu', 'aria-label': t('blocks.menu') });
    for (const it of items) {
      const b = U.button(it.label, () => { close(); it.action(); }, { cls: 'block-menu-item' });
      b.setAttribute('role', 'menuitem');
      pop.appendChild(b);
    }
    place(anchor);
  }

  function peek(anchor, { formula, map, fleet = [] }) {
    close();
    pop = U.htmlEl('div', { class: 'island-pop block-peek', role: 'dialog', 'aria-label': t('blocks.peekTitle', { formula }) });
    const head = U.htmlEl('p', { class: 'block-pop-title' }, t('blocks.peekTitle', { formula }));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'block-peek-map'; // the art layer keys its arrowheads by svg id
    svg.setAttribute('class', 'block-peek-map');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', t('blocks.peekTitle', { formula }));
    // The inner islands' own names mean nothing to the player: none are written.
    const shown = { ...map, islands: map.islands.map((i) => ({ ...i, name: '' })) };
    MapView.draw(svg, shown, { parrots: U.PARROTS, fleet });
    const xs = map.islands.map((i) => i.x), ys = map.islands.map((i) => i.y);
    const x0 = Math.min(...xs) - 90, x1 = Math.max(...xs) + 55, y0 = Math.min(...ys) - 75, y1 = Math.max(...ys) + 45;
    svg.setAttribute('viewBox', `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
    pop.append(head, svg, U.htmlEl('p', { class: 'muted small-text' }, t('blocks.peekNote')),
      U.button(t('blocks.done'), close, { primary: true }));
    place(anchor);
  }

  function open(anchor, { formula, alphabet, maps, allowed, onSave }) {
    close();
    const names = maps.map((m) => m.name);
    let list = tokens(formula || '', names);
    const r = anchor.getBoundingClientRect();
    pop = U.htmlEl('div', { class: 'island-pop block-pop', role: 'dialog', 'aria-label': t('blocks.edit') });
    const title = U.htmlEl('p', { class: 'block-pop-title' }, t('blocks.edit'));
    const view = U.htmlEl('div', { class: 'formula-view', dir: 'ltr', 'aria-live': 'polite' });
    const note = U.htmlEl('p', { class: 'muted small-text' });
    const keys = U.htmlEl('div', { class: 'buttons regex-keys' });
    const help = U.htmlEl('p', { class: 'muted small-text' });
    const locked = Object.keys(Blocks.OPS).filter((op) => !allowed.has(op));
    help.textContent = [
      maps.length ? t('blocks.help') : t('blocks.noMaps'),
      allowed.has('concat') ? t('blocks.helpConcat') : '',
      locked.length ? t('blocks.lockedOps', { ops: locked.map((op) => t(`blocks.op.${op}`)).join(', ') }) : '',
    ].filter(Boolean).join(' ');
    const row = U.htmlEl('div', { class: 'buttons' });
    const save = () => {
      const f = list.join('');
      const used = {};
      for (const m of maps) if (list.includes(m.name)) used[m.name] = m.map;
      close();
      onSave(f, used);
    };
    row.append(U.button(t('blocks.done'), save, { primary: true }), U.button(t('blocks.cancel'), close));
    pop.append(title, view, note, keys, help, row);

    const named = (b, label) => { b.title = label; b.setAttribute('aria-label', label); return b; };
    function draw() {
      show(view, list);
      let ok = true;
      try { Blocks.parse({ formula: list.join(''), maps: Object.fromEntries(maps.map((m) => [m.name, m.map])) }, alphabet); } catch (e) { ok = false; }
      note.textContent = list.length && !ok ? t('quiz.formulaUnfinished') : '';
      const key = (s, cls = '') => {
        const b = U.button(s, () => { list = [...list, s]; draw(); }, { cls: `op-btn formula-key ${cls}` });
        b.dataset.symbol = s;
        if (s === 'ᶜ') { b.replaceChildren(U.htmlEl('sup', {}, 'c')); named(b, t('quiz.formulaComplement')); }
        return b;
      };
      const ops = ['or', 'and', 'not', 'star'].filter((op) => allowed.has(op)).map((op) => Blocks.KEYS[op]);
      const letters = allowed.has('letters') ? [...alphabet, 'ε'] : [];
      keys.replaceChildren(
        ...names.map((n) => key(n, 'formula-map')),
        ...letters.map((c) => key(c)),
        ...ops.map((s) => key(s)),
        key('('), key(')'),
        named(U.button('⌫', () => { list = list.slice(0, -1); draw(); }, { enabled: !!list.length, cls: 'op-btn formula-key formula-del' }), t('quiz.formulaDelete')),
        named(U.button('✕', () => { list = []; draw(); }, { enabled: !!list.length, cls: 'op-btn formula-key' }), t('quiz.formulaClear')),
      );
    }
    draw();
    pop.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); save(); }
    });
    document.body.appendChild(pop);
    const w = pop.offsetWidth;
    const left = Math.min(window.scrollX + r.right + 8, window.scrollX + document.documentElement.clientWidth - w - 8);
    pop.style.left = `${Math.max(8, left)}px`;
    pop.style.top = `${window.scrollY + r.top - 8}px`;
    setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
    pop.querySelector('button')?.focus();
  }

  return { open, menu, peek, close, tokens };
})();
