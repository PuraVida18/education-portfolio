/*
 * Arrrtomata — two maps at once (class notes §6, the product construction): one ship on each map,
 * and every parrot moves both. The state of the pair of ships is a pair of islands (p, q).
 *
 *   mode 'predict': for each voyage of goal.rounds, say on which pair of islands the two ships end
 *                   (one on goal.maps[0], one on goal.maps[1]); then every step of the voyage is shown
 *                   (review note F035: one voyage at a time, not one parrot at a time).
 *   mode 'explore': goal.rounds lists pairs of maps [i, j]. Sail both maps freely; win a round by
 *                   dropping anchor on a pair with treasure on one map only, or by saying "They are
 *                   the same" when the maps are equivalent (review notes F116, F117: sailing alone
 *                   never answers, and "the same" needs no visit to every pair).
 *
 * Level: { id, kind: 'dfa', goal: { type: 'pairs', mode, maps, rounds }, map: maps[0] }.
 * Text: island names level.<id>.map<n>.island.<id>; level.<id>.round.<i> (optional, explore).
 */
const PairsMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { level: null, round: 0, step: 0, pick: {}, result: null, at: null, word: '', visited: null };
  const goal = () => state.level.goal;
  const explore = () => goal().mode === 'explore';
  const maps = () => (explore() ? goal().rounds[state.round].map((i) => goal().maps[i]) : [goal().maps[0], goal().maps[1]]);
  const name = (m, id) => U.islandName(m, id);
  const pairText = (a, b) => { const [m1, m2] = maps(); return `(${name(m1, a)}, ${name(m2, b)})`; };
  const move = (m, id, c) => m.routes.find((r) => r.from === id && r.color === c)?.to;
  const treasure = (m, id) => !!m.islands.find((i) => i.id === id)?.treasure;

  function enter(level) {
    state.level = level;
    state.round = 0;
    fresh();
    render();
  }
  function leave() { state.level = null; }

  function fresh() {
    const [m1, m2] = maps();
    Object.assign(state, { step: 0, pick: {}, result: null, at: [m1.start, m2.start], word: '', visited: new Set([`${m1.start}|${m2.start}`]) });
  }

  /** Every pair of islands the two ships can reach together (a search from the two harbors). */
  function reachable() {
    const [m1, m2] = maps();
    const seen = new Set([`${m1.start}|${m2.start}`]);
    const queue = [[m1.start, m2.start]];
    while (queue.length) {
      const [p, q] = queue.shift();
      for (const c of m1.alphabet) {
        const p2 = move(m1, p, c), q2 = move(m2, q, c);
        if (p2 === undefined || q2 === undefined) continue;
        const k = `${p2}|${q2}`;
        if (!seen.has(k)) (seen.add(k), queue.push([p2, q2]));
      }
    }
    return seen;
  }

  const lastRound = () => state.round === goal().rounds.length - 1;
  function nextRound() { state.round++; fresh(); render(); }

  // ---------------------------------------------------------------- predict

  /** The pairs of islands after each parrot of the voyage, from the starting pair. */
  function pairsOf(w) {
    const [m1, m2] = maps();
    const out = [[m1.start, m2.start]];
    for (const c of w) { const [p, q] = out[out.length - 1]; out.push([move(m1, p, c), move(m2, q, c)]); }
    return out;
  }

  function checkPick() {
    const w = goal().rounds[state.round];
    const end = pairsOf(w).at(-1);
    const okA = state.pick.a === end[0], okB = state.pick.b === end[1];
    state.result = { right: okA && okB, okA, okB };
    if (okA && okB) {
      state.at = end;
      state.step = w.length;
      if (lastRound()) U.markSolved(state.level.id, 0);
    }
    render();
  }

  // ---------------------------------------------------------------- explore

  function sail(c) {
    const [m1, m2] = maps();
    if (state.result && state.result.pass) return;
    const p = move(m1, state.at[0], c), q = move(m2, state.at[1], c);
    state.at = [p, q];
    state.word += c;
    state.visited.add(`${p}|${q}`);
    state.result = null;
    render();
  }

  /** "Drop anchor": the player says the maps disagree on the pair the ships are on now. */
  function anchor() {
    const [m1, m2] = maps();
    const [p, q] = state.at;
    state.result = treasure(m1, p) !== treasure(m2, q) ? { pass: true, found: true, word: state.word }
      : { pass: false, text: t(treasure(m1, p) ? 'pairs.anchorBoth' : 'pairs.anchorNeither', { pair: pairText(p, q) }) };
    if (state.result.pass && lastRound()) U.markSolved(state.level.id, 0);
    render();
  }

  function same() {
    const [m1, m2] = maps();
    const all = reachable();
    const differ = [...all].some((k) => { const [p, q] = k.split('|'); return treasure(m1, p) !== treasure(m2, q); });
    state.result = differ ? { pass: false, text: t('pairs.sameWrong') } : { pass: true, text: t('pairs.sameRight', { n: all.size }) };
    if (state.result.pass && lastRound()) U.markSolved(state.level.id, 0);
    render();
  }

  // ---------------------------------------------------------------- drawing

  function render() {
    if (!state.level) return;
    const [m1, m2] = maps();
    const draw = (svg, m, at) => MapView.draw(svg, m, { sea: svg.id === 'map2' ? 'b' : undefined, parrots: U.PARROTS, fleet: [at],
      onIslandMenu: (id, el) => IslandText.edit(state.level, id, el, render) });
    draw($('map'), m1, state.at[0]);
    draw($('map2'), m2, state.at[1]);
    $('pairs-panel').replaceChildren(...(explore() ? renderExplore() : renderPredict()));
  }

  function islandButtons(m, key) {
    const row = U.htmlEl('div', { class: 'buttons pairs-pick' });
    for (const isl of m.islands) row.appendChild(U.button(name(m, isl.id), () => { state.pick[key] = isl.id; state.result = null; render(); }, { pressed: state.pick[key] === isl.id }));
    return row;
  }

  function renderPredict() {
    const [m1, m2] = maps();
    const w = goal().rounds[state.round];
    const total = goal().rounds.length;
    const done = state.step === w.length;
    const head = U.htmlEl('div', { class: 'rules task' });
    head.append(U.htmlEl('strong', {}, t('pairs.voyage', { n: state.round + 1, total })), ' ', U.word(w));
    const parts = [head];
    if (!done) {
      parts.push(U.htmlEl('p', {}, t('pairs.ask')), U.htmlEl('p', { class: 'muted small-text' }, t('differ.chartA')), islandButtons(m1, 'a'),
        U.htmlEl('p', { class: 'muted small-text' }, t('differ.chartB')), islandButtons(m2, 'b'),
        U.button(t('words.check'), checkPick, { primary: true, enabled: state.pick.a !== undefined && state.pick.b !== undefined }));
    } else {
      // The voyage step by step: the pair after each parrot.
      const steps = pairsOf(w);
      const log = U.htmlEl('ol', { class: 'log' });
      steps.forEach((pq, k) => {
        const li = U.htmlEl('li', {}, k ? '' : t('pairs.startPair', { pair: pairText(...pq) }));
        if (k) li.append(U.chip(w[k - 1]), ' ', t('pairs.stepPair', { pair: pairText(...pq) }));
        log.appendChild(li);
      });
      parts.push(log);
    }
    const status = U.htmlEl('div', { class: 'status', 'aria-live': 'polite' });
    const r = state.result;
    status.hidden = !r;
    if (r) {
      status.classList.add(U.verdict({ pass: r.right, partial: !r.right && (r.okA || r.okB) }));
      status.appendChild(U.htmlEl('div', {}, r.right ? t('pairs.right', { pair: pairText(...state.at) })
        : r.okA || r.okB ? t('pairs.half', { map: t(r.okA ? 'differ.chartB' : 'differ.chartA') }) : t('pairs.wrong')));
      if (done) {
        status.appendChild(U.htmlEl('div', {}, lastRound() ? t('words.allDone') : t('pairs.voyageDone')));
        if (!lastRound()) status.appendChild(U.button(t('pairs.next'), nextRound, { primary: true, cls: 'below' }));
      }
    }
    parts.push(status);
    return parts;
  }

  function renderExplore() {
    const [m1, m2] = maps();
    const total = goal().rounds.length;
    const done = state.result && state.result.pass;
    const head = U.htmlEl('div', { class: 'rules task' });
    head.append(U.htmlEl('strong', {}, t('words.round', { n: state.round + 1, total })), ` ${I18n.opt(`level.${state.level.id}.round.${state.round}`, '')}`);
    const deck = U.htmlEl('p', { class: 'pairs-now' }, t('pairs.now', { pair: pairText(...state.at) }));
    deck.append(' ', state.word ? U.word(state.word) : t('word.empty'));
    const sailRow = U.htmlEl('div', { class: 'buttons' });
    sailRow.append(...m1.alphabet.map((c) => U.parrotButton(c, () => sail(c), !done)),
      U.button(t('pairs.restart'), () => { const [a, b] = [m1.start, m2.start]; Object.assign(state, { at: [a, b], word: '', result: null }); render(); }, { enabled: !done }));
    const answerRow = U.htmlEl('div', { class: 'buttons' });
    answerRow.append(U.button(t('pairs.anchor'), anchor, { enabled: !done, primary: true }), U.button(t('differ.sameButton'), same, { enabled: !done }));
    const list = U.htmlEl('ul', { class: 'pairs-visited' });
    for (const k of state.visited) {
      const [p, q] = k.split('|');
      // No red mark on a pair where the maps disagree: spotting it is the player's part (F116).
      list.appendChild(U.htmlEl('li', {}, `${pairText(p, q)} ${treasure(m1, p) ? '💰' : '·'} ${treasure(m2, q) ? '💰' : '·'}`));
    }
    const status = U.htmlEl('div', { class: 'status', 'aria-live': 'polite' });
    const r = state.result;
    status.hidden = !r;
    if (r) {
      status.classList.add(r.pass ? 'win' : 'lose');
      status.appendChild(U.htmlEl('div', {}, r.found ? t('pairs.found', { pair: pairText(...state.at), word: t('word.quoted', { w: U.word(r.word) }) }) : r.text));
      if (r.pass) status.appendChild(lastRound() ? U.htmlEl('div', {}, t('words.allDone')) : U.button(t('words.next'), nextRound, { primary: true, cls: 'below' }));
    }
    return [head, deck, sailRow, answerRow, U.htmlEl('p', { class: 'muted small-text' }, t('pairs.visited')), list, status];
  }

  /** Where the player is, for "Show the answer" (answers.js, review note F054). */
  const where = () => ({ round: state.round });
  return { enter, leave, where };
})();
