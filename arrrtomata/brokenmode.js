/*
 * Arrrtomata — "find the broken route" (class notes §4, proving a DFA correct): every island's name
 * is a sentence about the voyage so far. Every route but one keeps its sentence true: if the
 * sentence of the island it leaves was true, and the parrot is its color, the sentence of the island
 * it reaches is true. Click the route that breaks this. Checking is Goals.checkBroken.
 *
 * Level: { id, kind: 'dfa', goal: { type: 'broken', route: { from, color }, fix: islandId }, map }.
 * goal.fix is where the broken route should lead (the tests check that fixing it gives goal.language).
 * Text: level.<id>.island.<id> (the sentences), level.<id>.found (after the right click).
 */
const BrokenMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { level: null, tried: new Set(), result: null, last: null };

  function enter(level) {
    state.level = level;
    state.tried = new Set();
    state.result = null;
    state.last = null;
    render();
  }
  function leave() { state.level = null; }

  function pick(index) {
    if (state.result && state.result.pass) return;
    const r = state.level.map.routes[index];
    state.result = Goals.checkBroken(state.level.goal, r);
    state.last = index;
    if (!state.result.pass) state.tried.add(index);
    render();
    if (state.result.pass) U.markSolved(state.level.id);
  }

  function render() {
    if (!state.level) return;
    const level = state.level;
    const done = state.result && state.result.pass;
    MapView.draw($('map'), level.map, { parrots: U.PARROTS, fleet: [], noShips: true,
      onRoute: done ? undefined : (i) => pick(i),
      onIslandMenu: (id, el) => IslandText.edit(level, id, el, render) });
    const status = U.htmlEl('div', { class: 'status', 'aria-live': 'polite' });
    status.hidden = !state.result;
    if (state.result) {
      const r = level.map.routes[state.last];
      const name = (id) => level.map.islands.find((i) => i.id === id).name || id;
      const vars = { from: name(r.from), to: name(r.to), color: I18n.color(r.color, true) };
      status.classList.add(done ? 'win' : 'lose');
      status.appendChild(U.htmlEl('div', {}, t(done ? 'broken.found' : 'broken.fine', vars)));
      const note = done ? I18n.opt(`level.${level.id}.found`, '') : '';
      if (note) status.appendChild(U.htmlEl('div', {}, note));
    }
    const head = U.htmlEl('div', { class: 'rules task' }, t('broken.task'));
    const tried = U.htmlEl('p', { class: 'muted small-text' }, state.tried.size ? t('broken.tried', { n: state.tried.size }) : '');
    $('broken-panel').replaceChildren(head, U.htmlEl('p', { class: 'muted small-text' }, t('broken.how')), status, tried);
  }

  return { enter, leave };
})();
