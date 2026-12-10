/*
 * Arrrtomata — the answer to a level's current step (review note F054, theme E: getting unstuck).
 * After the last hint, "Show the answer" asks this for the step the player is on: the round, task
 * or voyage of the moment, never the whole level. Pure (no DOM): play.js draws the answer, and the
 * tests check, for every level in the game, that each answer passes the level's own check.
 *
 *   Answers.of(level, at) → an answer, where `at` is what the level's mode reports (its where()):
 *     { round, task, prevWord, word, map, step }   (any of them; missing ones mean the first)
 *
 * Answers:
 *   { kind: 'voyage', word }                 a voyage to sail (sail, spot the difference, endings)
 *   { kind: 'labelAll', map, ends }          name every island (a sail task); ends: the first
 *                                            voyages ending on each island, [{ id, words }]
 *   { kind: 'outcome', word, map, outcome, fleet }   how a voyage ends (predict)
 *   { kind: 'fleet', word, map, fleet, wins }        where the clones end, and whether it wins
 *   { kind: 'map', map }                     a map to draw (build)
 *   { kind: 'code', code }                   parrot code (code levels, eliminate)
 *   { kind: 'same' }                         the two maps are the same
 *   { kind: 'merge', a, b, map }             two islands to merge next
 *   { kind: 'sort', yes, no }                words in the set, and not (word rounds)
 *   { kind: 'words', words }                 voyages to pick or give
 *   { kind: 'choice', k, option }            an option of a word round (option: its math text, if any)
 *   { kind: 'table', map }                   the formal table of a map
 *   { kind: 'route', map, from, color, to }  the broken route
 *   { kind: 'pair', word, maps, pair }       where the two ships end (pairs)
 *   { kind: 'regular', code } / { kind: 'notRegular' }   regular or not
 *   null                                     nothing to show here (lessons answer in their questions)
 */
const Answers = (() => {
  const A = typeof Automaton !== 'undefined' ? Automaton : require('./automaton.js');
  const R = typeof Regex !== 'undefined' ? Regex : require('./regex.js');
  const W = typeof WordGoals !== 'undefined' ? WordGoals : require('./words.js');
  const L = typeof Limits !== 'undefined' ? Limits : require('./limits.js');

  const rulesOf = (level) => (level.goal.rules || []).map((r) => r.pattern).concat(level.goal.wordPattern ? [level.goal.wordPattern] : []);

  /** The shortest winning voyages of a sail level, under its rules and an extra pattern. */
  function wins(level, extra = []) {
    let m = level.map;
    for (const p of [...rulesOf(level), ...extra]) m = A.intersect(m, R.toMap(p, level.map.alphabet));
    return A.shortestAccepted(m);
  }

  /** A sail task (resolved like sail.js: { ifEmpty, otherwise } forks on the previous voyage). */
  function sail(level, at) {
    const tasks = level.goal.tasks || [];
    let task = tasks[at.task || 0];
    if (task && typeof task === 'object' && task.pattern === undefined && !task.lose) task = at.prevWord === '' ? task.ifEmpty : task.otherwise;
    if (task === 'labelAll') return { kind: 'labelAll', map: level.map, ends: endsOn(level.map) };
    if (task && typeof task === 'object' && task.lose) {
      const lose = A.intersect(A.complement(A.complete(level.map)), R.toMap(task.pattern, level.map.alphabet));
      return { kind: 'voyage', word: A.shortestAccepted(lose) };
    }
    if (task && typeof task === 'object') return { kind: 'voyage', word: wins(level, [task.pattern]) };
    if (task === 'nonEmpty') return { kind: 'voyage', word: wins(level, [`(${level.map.alphabet.join('∪')})(${level.map.alphabet.join('∪')})*`]) };
    return { kind: 'voyage', word: wins(level) }; // 'win', 'shortest', or no task
  }

  /** For each island, the first three voyages (shortest first) that end there. */
  function endsOn(map) {
    const ends = map.islands.map((i) => ({ id: i.id, words: [] }));
    for (const w of W.allWords(map.alphabet, 5)) {
      for (const id of A.run(map, w).fleet) {
        const e = ends.find((x) => x.id === id);
        if (e && e.words.length < 3) e.words.push(w);
      }
    }
    return ends;
  }

  function predict(level, at) {
    const rounds = level.goal.rounds;
    const r = at.word !== undefined ? rounds.find((x) => (typeof x === 'object' ? x.word : x) === at.word) : rounds[at.round || 0];
    const word = typeof r === 'object' ? r.word : r;
    const map = typeof r === 'object' && r.map !== undefined ? level.goal.maps[r.map] : level.map;
    const res = A.run(map, word);
    const ask = level.goal.ask || (level.kind === 'nfa' ? 'fleet' : 'outcome');
    return ask === 'fleet'
      ? { kind: 'fleet', word, map, fleet: res.fleet, wins: res.outcome === 'treasure' }
      : { kind: 'outcome', word, map, outcome: res.outcome, fleet: res.fleet };
  }

  /** The reference map of a build level: its solution, or the smallest map of its target. */
  function buildMap(level) {
    if (level.solution) return level.solution;
    const tg = level.goal.target;
    const target = tg.regex !== undefined ? R.toMap(tg.regex, level.map.alphabet) : tg.combine === 'not' ? A.complement(tg.charts[0])
      : tg.combine ? A.product(tg.charts[0], tg.charts[1], tg.combine) : tg.map;
    let m = A.minimize(target);
    if (level.requireComplete) m = A.complete(m);
    return A.autoLayout(m);
  }

  /** The two maps of a spot-the-difference round. */
  function differMaps(level, round = 0) {
    if (!round) return [level.map, level.goal.other];
    const r = level.goal.more[round - 1];
    return [level.goal.maps[r.map], level.goal.maps[r.other]];
  }

  function differ(level, at) {
    const [m1, m2] = differMaps(level, at.round || 0);
    const eq = A.equivalent(m1, m2);
    return eq.equal ? { kind: 'same' } : { kind: 'voyage', word: eq.counterexample };
  }

  function regex(level, at) {
    const round = at.round || 0;
    if (!round) return { kind: 'code', code: level.goal.answer };
    const map = level.goal.maps[level.goal.more[round - 1].map];
    return { kind: 'code', code: R.toString(R.fromMap(map)) };
  }

  /** The next two islands to merge on the map as it is now (null when it is already the smallest). */
  function merge(level, at) {
    const m = at.map || level.map;
    const ids = m.islands.map((i) => i.id);
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) if (!A.distinguish(m, ids[i], ids[j])) return { kind: 'merge', a: ids[i], b: ids[j], map: m };
    }
    return null;
  }

  function words(level, at) {
    const ab = level.goal.alphabet;
    const r = level.goal.rounds[at.round || 0];
    if (r.do === 'sort') {
      const ans = W.answerOf(r, ab);
      return { kind: 'sort', yes: r.words.filter((w) => ans.get(w)), no: r.words.filter((w) => !ans.get(w)) };
    }
    if (r.do === 'collect') return { kind: 'words', words: W.answerOf(r, ab) };
    if (r.do === 'choose') return { kind: 'choice', k: r.answer, option: r.text ? null : r.options[r.answer] };
    if (r.do === 'give') {
      for (let n = 4; n <= 12; n++) {
        const found = W.allWords(ab, n).filter((w) => R.matches(r.set, w, ab));
        if (found.length >= r.count) return { kind: 'words', words: found.slice(0, r.count) };
      }
      return null;
    }
    // build: the shortest voyage that meets the round's wishes
    const want = r.want || {};
    if (want.word !== undefined) return { kind: 'voyage', word: want.word };
    const fits = W.allWords(ab, Math.max(8, want.length || 0)).find((w) => W.check(r, w, ab).pass);
    return fits === undefined ? null : { kind: 'voyage', word: fits };
  }

  function pairs(level, at) {
    const g = level.goal;
    if (g.mode === 'explore') {
      const [m1, m2] = g.rounds[at.round || 0].map((i) => g.maps[i]);
      const eq = A.equivalent(m1, m2);
      return eq.equal ? { kind: 'same' } : { kind: 'voyage', word: eq.counterexample };
    }
    const word = g.rounds[at.round || 0];
    const [m1, m2] = g.maps;
    return { kind: 'pair', word, maps: [m1, m2], pair: [A.run(m1, word).fleet[0], A.run(m2, word).fleet[0]] };
  }

  function limits(level, at) {
    const g = level.goal;
    const ab = g.alphabet;
    if (g.type === 'witness') return { kind: 'words', words: level.solutions };
    if (g.type === 'separate') {
      // The shortest ending that tells them apart (searched: the language may be one no map finds).
      const [u, v] = g.rounds[at.round || 0];
      const z = W.allWords(ab, 8).find((w) => L.separates(g.language, u, v, w, ab));
      return z === undefined ? null : { kind: 'voyage', word: z };
    }
    if (g.type === 'regornot') { const r = g.rounds[at.round || 0]; return r.regular ? { kind: 'regular', code: r.answer || null } : { kind: 'notRegular' }; }
    return null;
  }

  function of(level, at = {}) {
    const g = level.goal;
    switch (g.type) {
      case 'sail': return sail(level, at);
      case 'predict': return predict(level, at);
      case 'build': return { kind: 'map', map: buildMap(level) };
      case 'regex': return regex(level, at);
      case 'differ': return differ(level, at);
      case 'merge': return merge(level, at);
      case 'words': return words(level, at);
      case 'table': return { kind: 'table', map: g.maps[at.round || 0] };
      case 'broken': return { kind: 'route', map: level.map, from: g.route.from, color: g.route.color, to: level.map.routes.find((r) => r.from === g.route.from && r.color === g.route.color).to };
      case 'pairs': return pairs(level, at);
      case 'eliminate': return { kind: 'code', code: g.rounds[at.round || 0].answer };
      case 'witness': case 'separate': case 'regornot': return limits(level, at);
      default: return null; // lessons (their questions answer themselves), impossible, retired types
    }
  }

  return { of, buildMap, differMaps };
})();

if (typeof module !== 'undefined') module.exports = Answers;
