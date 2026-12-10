/*
 * Arrrtomata — remove an island (class notes §10, state elimination): an island X is taken off the
 * map, and every path P → X → … → X → Q is replaced by one route P → Q labeled with parrot code:
 * R₁ R₂* R₃ (in, loop, out), joined with ∪ to any route P → Q that was there already.
 * The player writes that code; it is checked by its language (Goals.checkCode), so any equivalent
 * code wins.
 *
 * Level: { id, kind, goal: { type: 'eliminate', maps, rounds: [{ map: i, remove, from, to, answer }] }, map: maps[0] }.
 * Text: level.<id>.round.<i> (optional), island names level.<id>.map<n>.island.<id>.
 * After a right answer the map is drawn without the island: one route from → to that carries the
 * player's code (review note F053: show the result, not only say it).
 */
const ElimMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { level: null, round: 0, input: null, result: null };
  const round = () => state.level.goal.rounds[state.round];
  const map = () => state.level.goal.maps[round().map];

  function enter(level) {
    state.level = level;
    state.round = 0;
    start();
  }
  function leave() { state.level = null; }

  function start() {
    state.result = null;
    const box = U.htmlEl('div', { class: 'regex-input' });
    state.input = RegexInput.create(box, { alphabet: map().alphabet, onSubmit: check, onChange: () => { if (state.result && !state.result.pass) (state.result = null, renderStatus()); } });
    state.box = box;
    render();
  }

  function check() {
    state.result = Goals.checkCode(state.input.value, round().answer, map().alphabet);
    const last = state.round === state.level.goal.rounds.length - 1;
    if (state.result.pass && last) U.markSolved(state.level.id, 0);
    if (state.result.pass) render(); else renderStatus();
  }

  /** The map once the island is removed: its routes, and any old route from → to, become one route with the code. */
  function removed(m, r, code) {
    const gone = (x) => x.from === r.remove || x.to === r.remove || (x.from === r.from && x.to === r.to);
    return {
      ...m,
      islands: m.islands.filter((i) => i.id !== r.remove),
      routes: m.routes.filter((x) => !gone(x)).concat({ from: r.from, to: r.to, color: null, code }),
    };
  }

  function render() {
    if (!state.level) return;
    const m = map();
    const r = round();
    const done = state.result && state.result.pass;
    MapView.draw($('map'), done ? removed(m, r, state.input.value.trim()) : m, { parrots: U.PARROTS, fleet: [], noShips: true, marked: done ? new Set() : new Set([r.remove]),
      onIslandMenu: (id, el) => IslandText.edit(state.level, id, el, render) });
    const name = (id) => U.islandName(m, id);
    const total = state.level.goal.rounds.length;
    const head = U.htmlEl('div', { class: 'rules task' });
    head.append(U.htmlEl('strong', {}, t('words.round', { n: state.round + 1, total })), ` ${t('elim.ask', { x: name(r.remove), from: name(r.from), to: name(r.to) })} ${I18n.opt(`level.${state.level.id}.round.${state.round}`, '')}`);
    const status = U.htmlEl('div', { class: 'status', id: 'elim-status', 'aria-live': 'polite' });
    // The how-to says how once; the round says only what is different this time.
    $('elim-panel').replaceChildren(head, state.box, U.button(t('code.check'), check, { primary: true }), status);
    renderStatus();
  }

  function renderStatus() {
    const box = $('elim-status');
    if (!box) return;
    const res = state.result;
    box.hidden = !res;
    box.className = `status${res ? (res.pass ? ' win' : ' lose') : ''}`;
    box.replaceChildren();
    if (!res) return;
    box.appendChild(U.htmlEl('div', {}, res.message));
    const note = res.pass ? I18n.opt(`level.${state.level.id}.roundDone.${state.round}`, '') : '';
    if (note) box.appendChild(U.htmlEl('div', {}, note));
    const last = state.round === state.level.goal.rounds.length - 1;
    if (res.pass) box.appendChild(last ? U.htmlEl('div', {}, t('words.allDone')) : U.button(t('words.next'), () => { state.round++; start(); }, { primary: true, cls: 'below' }));
  }

  /** Where the player is, for "Show the answer" (answers.js, review note F054). */
  const where = () => ({ round: state.round });
  return { enter, leave, where };
})();
