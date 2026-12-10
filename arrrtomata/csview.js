/*
 * Arrrtomata — the CS view: the map shown as a formal automaton (class notes, section 3).
 *
 * With the "CS view" switch on (it is off by default, and stays as the player left it):
 *   - every island gets its state name q₀, q₁, … (the harbor is q₀), drawn by MapView;
 *   - under the map, the 5-tuple M = (Q, Σ, δ, q₀, F) and the transition table δ, and the
 *     current state (or, with clones, the current set of states).
 *
 *   CsView.on()                       is the view on? (never before the chapter that introduces DFAs)
 *   CsView.allow(yes)                 may this level show it? (play.js decides, per level)
 *   CsView.names(map)                 Map id → 'q₀', 'q₁', … (harbor first, then island order)
 *   CsView.render(box, map, fleet)    fill the box under a map (or hide it when the view is off)
 *   CsView.toggle()                   the switch button
 */
const CsView = (() => {
  const KEY = 'arghhtomata:csview';
  let allowed = true;
  const on = () => allowed && localStorage.getItem(KEY) === 'on';
  const allow = (yes) => { allowed = !!yes; };
  const t = (k, v) => I18n.t(k, v);
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const sub = (n) => String(n).split('').map((d) => SUB[d]).join('');

  /** State names: the harbor is q₀, the other islands follow in the map's order. */
  function names(map) {
    const order = [map.start, ...map.islands.map((i) => i.id).filter((id) => id !== map.start)];
    return new Map(order.map((id, k) => [id, `q${sub(k)}`]));
  }

  const el = (tag, attrs = {}, text) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    return e;
  };
  const set = (list) => (list.length ? `{${list.join(', ')}}` : '∅');

  /** The formal description of `map` (and where the ships are now) in `box`. */
  function render(box, map, fleet = null) {
    if (!box) return;
    box.hidden = !on();
    if (!on()) return box.replaceChildren();
    const q = names(map);
    const ids = [...q.keys()];
    const sigma = map.alphabet;
    const currents = map.routes.some((r) => r.color === null || r.color === undefined);
    const det = Automaton.isDeterministic(map);
    const F = ids.filter((id) => map.islands.find((i) => i.id === id).treasure).map((id) => q.get(id));
    const head = el('p', { class: 'cs-tuple' });
    head.append(el('strong', {}, t(det ? 'csview.dfa' : currents ? 'csview.nfaEps' : 'csview.nfa')));
    const facts = el('ul', { class: 'cs-facts', dir: 'ltr' });
    facts.append(
      el('li', {}, `Q = ${set(ids.map((id) => q.get(id)))}`),
      el('li', {}, `Σ = ${set(sigma)}`),
      el('li', {}, `F = ${set(F)}`),
    );

    const { table, missing } = deltaTable(map, q, { det, currents, sigma });
    const wrap = el('div', { class: 'cs-table-wrap' });
    wrap.appendChild(table);

    const notes = el('p', { class: 'muted small-text' }, `${t('csview.legend')}${missing ? ` ${t('csview.partial')}` : ''}`);
    const parts = [head, facts, wrap, notes];
    if (fleet) {
      const now = [...fleet].map((id) => q.get(id)).filter(Boolean);
      parts.push(el('p', { class: 'cs-now' }, det
        ? (now.length ? t('csview.now', { q: now[0] }) : t('csview.nowLost'))
        : t('csview.nowSet', { set: set(now) })));
    }
    box.replaceChildren(...parts);
  }


  /**
   * The transition table δ of `map` as a <table> (rows: states, → start, * accepting; DFA cells a
   * state or —, NFA cells a set). Returns { table, missing } (missing: a DFA route is missing).
   */
  function deltaTable(map, q = names(map), { det = Automaton.isDeterministic(map), currents = map.routes.some((r) => r.color == null), sigma = map.alphabet, islandNames = true } = {}) {
    const ids = [...q.keys()];
    const cols = [...sigma, ...(currents ? [null] : [])];
    const to = (from, c) => map.routes.filter((r) => r.from === from && (c === null ? r.color == null : r.color === c)).map((r) => q.get(r.to));
    let missing = false;
    const table = el('table', { class: 'cs-table', dir: 'ltr' });
    const hr = el('tr');
    hr.appendChild(el('th', {}, 'δ'));
    for (const c of cols) hr.appendChild(el('th', {}, c === null ? 'ε' : c));
    const thead = el('thead');
    thead.appendChild(hr);
    const tbody = el('tbody');
    for (const id of ids) {
      const isl = map.islands.find((i) => i.id === id);
      const tr = el('tr');
      const label = `${id === map.start ? '→ ' : ''}${isl.treasure ? '* ' : ''}${q.get(id)}`;
      const th = el('th', { scope: 'row' }, label);
      if (isl.name && islandNames) th.appendChild(el('span', { class: 'cs-isle' }, ` ${isl.name}`)); // the island's own name, for reference
      tr.appendChild(th);
      for (const c of cols) {
        const dest = to(id, c);
        let cell;
        if (det && c !== null) {
          cell = dest.length ? dest[0] : '—';
          if (!dest.length) missing = true;
        } else cell = set(dest);
        tr.appendChild(el('td', {}, cell));
      }
      tbody.appendChild(tr);
    }
    table.append(thead, tbody);
    return { table, missing };
  }
  /** Just the table (for the goal of a "draw from the table" level). */
  const table = (map) => deltaTable(map, names(map), { islandNames: false }).table;

  /** The switch (kept in step with every other CS view switch on the page). */
  function toggle() {
    const sw = el('button', { type: 'button', class: 'switch cs-switch', role: 'switch', title: t('csview.hint'), 'aria-checked': String(on()) });
    sw.append(el('span', { class: 'switch-track', 'aria-hidden': 'true' }), el('span', { class: 'switch-label' }, t('csview.switch')));
    sw.onclick = () => {
      localStorage.setItem(KEY, on() ? 'off' : 'on');
      for (const s of document.querySelectorAll('.cs-switch')) s.setAttribute('aria-checked', String(on()));
      document.dispatchEvent(new CustomEvent('arghh:csview'));
    };
    return sw;
  }

  return { on, allow, names, render, toggle, table };
})();
