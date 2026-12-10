/*
 * Arrrtomata — table mode (class notes §3, the formal definition of a DFA): read a map and write
 * it down as M = (Q, Σ, δ, q₀, F): the start state, the accepting states and the transition table.
 * The map shows its state names q₀, q₁, …; one round per map in goal.maps. Checking is
 * Goals.checkTable; this file only draws.
 *
 * Level: { id, kind: 'dfa', goal: { type: 'table', maps: [m0, m1, …] }, map: m0 }.
 * Text: level.<id>.round.<i> for each map.
 */
const TableMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { level: null, round: 0, answer: null, result: null };
  const map = () => state.level.goal.maps[state.round];

  function enter(level) {
    state.level = level;
    state.round = 0;
    fresh();
    render();
  }
  function leave() { state.level = null; }

  function fresh() {
    state.answer = { start: null, accept: new Set(), delta: {} };
    state.result = null;
  }

  function check() {
    const a = state.answer;
    state.result = Goals.checkTable(map(), { start: a.start, accept: [...a.accept], delta: a.delta });
    render();
    if (state.result.pass && state.round === state.level.goal.maps.length - 1) U.markSolved(state.level.id);
  }

  function change(fn) {
    if (state.result && state.result.pass) return;
    fn();
    state.result = null;
    render();
  }

  function render() {
    if (!state.level) return;
    MapView.draw($('map'), map(), { parrots: U.PARROTS, fleet: [], noShips: true, qNames: true,
      onIslandMenu: (id, el) => IslandText.edit(state.level, id, el, render) });
    renderPanel();
  }

  function renderPanel() {
    const m = map();
    const q = CsView.names(m);
    const ids = [...q.keys()];
    const done = state.result && state.result.pass;
    const wrong = new Set(state.result ? state.result.wrong : []);
    const total = state.level.goal.maps.length;

    const head = U.htmlEl('div', { class: 'rules task', 'aria-live': 'polite' });
    head.append(U.htmlEl('strong', {}, t('words.round', { n: state.round + 1, total })), ` ${t(`level.${state.level.id}.round.${state.round}`)}`);

    const facts = U.htmlEl('p', { class: 'cs-facts-line', dir: 'ltr' }, `Q = {${ids.map((id) => q.get(id)).join(', ')}}   Σ = {${m.alphabet.join(', ')}}`);

    const table = U.htmlEl('table', { class: 'cs-table table-quiz', dir: 'ltr' });
    const hr = U.htmlEl('tr');
    hr.append(U.htmlEl('th', {}, t('table.start')), U.htmlEl('th', {}, t('table.accept')), U.htmlEl('th', {}, 'δ'));
    for (const c of m.alphabet) hr.appendChild(U.htmlEl('th', {}, c));
    const thead = U.htmlEl('thead');
    thead.appendChild(hr);
    const tbody = U.htmlEl('tbody');
    for (const id of ids) {
      const tr = U.htmlEl('tr');
      const start = U.htmlEl('input', { type: 'radio', name: 'table-start', 'aria-label': t('table.startAria', { q: q.get(id) }) });
      start.checked = state.answer.start === id;
      start.disabled = done;
      start.onchange = () => change(() => { state.answer.start = id; });
      const acc = U.htmlEl('input', { type: 'checkbox', 'aria-label': t('table.acceptAria', { q: q.get(id) }) });
      acc.checked = state.answer.accept.has(id);
      acc.disabled = done;
      acc.onchange = () => change(() => (acc.checked ? state.answer.accept.add(id) : state.answer.accept.delete(id)));
      // A wrong start marks the chosen cell (or all, if none is chosen), never the right answer.
      const tdStart = U.htmlEl('td', { class: wrong.has('start') && (state.answer.start === id || state.answer.start === null) ? 'wrong' : '' });
      tdStart.appendChild(start);
      const tdAcc = U.htmlEl('td', { class: wrong.has(`accept:${id}`) ? 'wrong' : '' });
      tdAcc.appendChild(acc);
      tr.append(tdStart, tdAcc, U.htmlEl('th', { scope: 'row' }, q.get(id)));
      for (const c of m.alphabet) {
        const k = `${id}|${c}`;
        const sel = U.htmlEl('select', { 'aria-label': `δ(${q.get(id)}, ${c})` });
        sel.appendChild(U.htmlEl('option', { value: '' }, '?'));
        for (const to of ids) sel.appendChild(U.htmlEl('option', { value: to }, q.get(to)));
        sel.appendChild(U.htmlEl('option', { value: '-' }, '—'));
        const v = state.answer.delta[k];
        sel.value = v === undefined ? '' : v === null ? '-' : v;
        sel.disabled = done;
        sel.onchange = () => change(() => {
          if (sel.value === '') delete state.answer.delta[k];
          else state.answer.delta[k] = sel.value === '-' ? null : sel.value;
        });
        const td = U.htmlEl('td', { class: wrong.has(k) ? 'wrong' : '' });
        td.appendChild(sel);
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    table.append(thead, tbody);
    const note = U.htmlEl('p', { class: 'muted small-text' }, t('table.note'));

    const status = U.htmlEl('div', { class: 'status', 'aria-live': 'polite' });
    status.hidden = !state.result;
    if (state.result) {
      status.classList.add(U.verdict(state.result));
      status.appendChild(U.htmlEl('div', {}, done ? t('words.right') : t('table.wrong')));
      const last = state.round === total - 1;
      if (done && last) status.appendChild(U.htmlEl('div', {}, t('words.allDone')));
      if (done && !last) status.appendChild(U.button(t('words.next'), () => { state.round++; fresh(); render(); }, { primary: true, cls: 'below' }));
    }
    const wrap = U.htmlEl('div', { class: 'cs-table-wrap' });
    wrap.appendChild(table);
    $('table-panel').replaceChildren(head, facts, wrap, note, U.button(t('words.check'), check, { primary: true, enabled: !done }), status);
  }

  /** Where the player is, for "Show the answer" (answers.js, review note F054). */
  const where = () => ({ round: state.round });
  return { enter, leave, where };
})();
