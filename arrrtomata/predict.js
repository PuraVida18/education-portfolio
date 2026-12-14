/*
 * Arrrtomata — predict mode: for each voyage of the level, predict how it ends (DFA levels:
 * treasure / stranded / lost) or where the ships end up (clone levels: click islands), then
 * watch it sail parrot by parrot. On clone levels the player also says whether the voyage wins
 * (review notes F041, F044): both parts must be right. A run with every prediction right completes
 * the level; a new run shuffles the voyages.
 */
const PredictMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { level: null, order: [], i: 0, phase: 'ask', picked: new Set(), wins: null, right: 0, res: null, step: 0, run: null };
  // A round is a voyage, or { word, map } to sail it on one of goal.maps (several maps in one level).
  const round = () => state.level.goal.rounds[state.order[state.i]];
  const word = () => (typeof round() === 'object' ? round().word : round());
  const map = () => (typeof round() === 'object' && round().map !== undefined ? state.level.goal.maps[round().map] : state.level.map);
  const ask = () => state.level.goal.ask || (state.level.kind === 'nfa' ? 'fleet' : 'outcome');
  const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function leave() { state.run = null; }

  function enter(level) {
    leave();
    state.level = level;
    startRun(false);
  }

  function startRun(shuffle) {
    const n = state.level.goal.rounds.length;
    state.order = [...Array(n).keys()];
    if (shuffle) {
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [state.order[i], state.order[j]] = [state.order[j], state.order[i]];
      }
    }
    Object.assign(state, { i: 0, right: 0 });
    newRound();
  }

  function newRound() {
    Object.assign(state, { phase: 'ask', picked: new Set(), wins: null, res: null, step: 0, run: null });
    render();
  }

  async function lockIn(answer) {
    state.res = Goals.checkPredict(state.level, word(), answer, map());
    if (answer.wins !== undefined) {
      // Clone levels: the fleet and "does it win?" are two parts of one prediction.
      const fleetOk = state.res.pass;
      const winsOk = (state.res.actual.outcome === 'treasure') === answer.wins;
      Object.assign(state.res, { pass: fleetOk && winsOk, partial: fleetOk !== winsOk, fleetOk, winsOk });
    }
    if (state.res.pass) state.right++;
    state.phase = 'reveal';
    state.step = 0;
    const run = (state.run = {});
    const trace = state.res.trace;
    render();
    // Sail the voyage parrot by parrot (instantly if the player prefers reduced motion).
    for (let s = 1; s < trace.length; s++) {
      state.step = s;
      renderPanel();
      await MapView.animate($('map'), map(), trace[s], mapOptions());
      if (state.run !== run) return; // left the level, or a new round began
      if (!reducedMotion()) await new Promise((r) => setTimeout(r, 120));
    }
    state.phase = 'verdict';
    render();
  }

  function next() {
    if (state.i + 1 < state.order.length) {
      state.i++;
      newRound();
    } else {
      state.phase = 'done';
      if (state.right === state.order.length) U.markSolved(state.level.id, 0);
      render();
    }
  }

  function mapOptions() {
    const rec = state.res && state.phase !== 'ask' && state.phase !== 'done' ? state.res.trace[state.step] : null;
    return {
      parrots: U.PARROTS,
      fleet: rec ? rec.set : [],
      lastStep: rec,
      celebrate: state.phase === 'verdict' && state.res.actual.outcome === 'treasure',
      marked: ask() === 'fleet' ? state.picked : null,
      onIslandMenu: (id, el) => IslandText.edit(state.level, id, el, render),
      onIsland: (id) => {
        if (state.phase !== 'ask' || ask() !== 'fleet') return;
        if (state.picked.has(id)) state.picked.delete(id);
        else state.picked.add(id);
        render();
      },
    };
  }

  function drawMap() {
    MapView.draw($('map'), map(), mapOptions());
  }

  function wordView(w) {
    const box = U.htmlEl('div', { class: 'predict-word' });
    if (!w) return (box.appendChild(U.htmlEl('span', { class: 'empty' }, t('word.empty'))), box);
    // Before sailing every parrot waits on deck; while sailing, the spoken ones are solid.
    const asking = state.phase === 'ask';
    const spoken = asking ? '' : w.slice(0, state.step);
    const waiting = asking ? w : w.slice(state.step);
    box.appendChild(U.deck(spoken, waiting, { solidWaiting: asking }));
    return box;
  }

  /** The endings a voyage on this map can have (no "lost at sea" when every island has every route). */
  const choices = (m) => ['treasure', 'stranded', ...(Automaton.missingRoutes(m).length ? ['lost'] : [])];

  function renderPanel() {
    const box = $('predict-panel');
    const total = state.order.length;
    if (state.phase === 'done') {
      const perfect = state.right === total;
      box.replaceChildren(
        U.htmlEl('div', { class: `status ${perfect ? 'win' : state.right > 0 ? 'partial' : 'lose'}` }, perfect ? t('predict.perfect') : t('predict.score', { right: state.right, total })),
        ...(perfect ? [] : [U.htmlEl('p', { class: 'muted small-text' }, t('predict.againNote'))]),
        U.htmlEl('div', { class: 'buttons' }),
      );
      box.lastChild.appendChild(U.button(t('predict.again'), () => startRun(true), { primary: !perfect }));
      return;
    }
    // The goal is in Captain Ada's bubble (play.js).
    const head = U.htmlEl('div', { class: 'deck-head' }, '');
    const parts = [
      head,
      U.htmlEl('p', { class: 'level-chapter' }, t('predict.round', { n: state.i + 1, total })),
      wordView(word()),
    ];
    if (state.phase === 'ask') {
      if (ask() === 'outcome') {
        parts.push(U.htmlEl('p', {}, t('predict.askOutcome')));
        const row = U.htmlEl('div', { class: 'buttons predict-choices' });
        // "Lost at sea" is a choice only where it can happen: on maps with a missing route.
        for (const o of choices(map())) {
          const b = U.button(t(`predict.choice.${o}`), () => lockIn({ outcome: o }));
          b.title = t(`howto.option.${o}`);
          b.setAttribute('aria-description', t(`howto.option.${o}`));
          row.appendChild(b);
        }
        parts.push(row);
      } else {
        parts.push(U.htmlEl('p', {}, t('predict.askFleet')));
        const ids = map().islands.filter((i) => state.picked.has(i.id)).map((i) => i.id);
        // Only a plain list of the clicked islands, and nothing when none is clicked (F124): "Your prediction: no ship left" read as a result.
        if (ids.length) parts.push(U.htmlEl('p', { class: 'muted' }, t('predict.picked', { islands: U.names(map(), ids) })));
        parts.push(U.htmlEl('p', {}, t('predict.askWins')));
        const wins = U.htmlEl('div', { class: 'buttons predict-choices' });
        for (const v of [true, false]) wins.appendChild(U.button(t(v ? 'predict.winsYes' : 'predict.winsNo'), () => { state.wins = v; renderPanel(); }, { pressed: state.wins === v }));
        parts.push(wins);
        parts.push(U.button(t('predict.lock'), () => lockIn({ fleet: [...state.picked], wins: state.wins }), { primary: true, enabled: state.wins !== null }));
      }
    } else {
      const trace = state.res.trace;
      parts.push(U.htmlEl('ol', { class: 'log' }, ...[]));
      parts[parts.length - 1].replaceChildren(...trace.slice(0, state.step + 1).map((rec, i) => U.htmlEl('li', {}, U.describeStep(map(), rec, i))));
      if (state.phase === 'verdict') {
        const { actual } = state.res;
        const lines = [t(state.res.pass ? 'predict.right' : 'predict.wrong'), t('predict.actual', { outcome: U.outcomeText(map(), actual.outcome, actual.fleet) })];
        if (ask() === 'fleet') lines.push(actual.fleet.length ? t('predict.actualFleet', { islands: U.names(map(), actual.fleet) }) : t('predict.actualNone'));
        if (state.res.partial) lines.push(t(state.res.fleetOk ? 'predict.winsWrong' : 'predict.fleetWrong'));
        const verdict = U.htmlEl('div', { class: `status ${U.verdict(state.res)}`, 'aria-live': 'polite' });
        verdict.replaceChildren(...lines.map((l) => U.htmlEl('div', {}, l)));
        parts.push(verdict);
        const last = state.i + 1 === state.order.length;
        parts.push(U.htmlEl('div', { class: 'buttons' }));
        parts[parts.length - 1].appendChild(U.button(t(last ? 'predict.finish' : 'predict.next'), next, { primary: true }));
      }
    }
    head.append(U.htmlEl('span'), U.notationToggle());
    box.replaceChildren(...parts);
  }

  function render() {
    drawMap();
    renderPanel();
  }

  document.addEventListener('arghh:notation', () => { if (state.level && !$('predict-panel').hidden) renderPanel(); });

  /** Where the player is, for "Show the answer" (answers.js, review note F054). */
  const where = () => (state.level ? { word: word() } : {});
  return { enter, leave, choices, where };
})();
