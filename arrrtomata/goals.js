/*
 * Arrrtomata — checking a level's goal (pure, no DOM).
 *
 *   checkSail(level, word)          did this word win the voyage, following the level's rules? (sail modes)
 *   checkPredict(level, word, guess) was the prediction of the voyage right? (predict levels)
 *   checkDiffer(level, word)        does exactly one of the two maps reach treasure? (spot the difference)
 *   checkBuild(playerMap, spec)     does the player's map accept the right words? (build modes)
 *   checkRegex(playerRegex, map)    does the player's regex describe the map's words? (regex modes)
 *
 * Every result has `pass` and a `message` a player can read. Failing build/regex checks carry a
 * shortest counterexample word, which is the most useful feedback: "rbb should reach treasure".
 */
const Goals = (() => {
  const A = typeof Automaton !== 'undefined' ? Automaton : require('./automaton.js');
  const R = typeof Regex !== 'undefined' ? Regex : require('./regex.js');
  const T = typeof I18n !== 'undefined' ? I18n : require('./i18n.js');

  const show = (w) => (w === '' ? T.t('word.emptyShort') : T.t('word.quoted', { w }));
  const sizes = (s) => ({ islands: T.plural('count.island', s.islands), routes: T.plural('count.route', s.routes) });

  /** The rules a sail level puts on the word: [{ pattern, hint }] (goal.rules, or the older goal.wordPattern). */
  function rulesOf(level) {
    const goal = level.goal || {};
    if (goal.rules) return goal.rules;
    return goal.wordPattern ? [{ pattern: goal.wordPattern, hint: goal.patternHint }] : [];
  }

  /** For each rule, does `word` follow it? */
  const ruleChecks = (level, word) => rulesOf(level).map((r) => R.matches(r.pattern, word));

  /**
   * Sail goal: the voyage must end on treasure, and the word must follow every rule
   * (each rule is a regex the word must match, e.g. exactly four parrots = '(r∪b)(r∪b)(r∪b)(r∪b)').
   */
  function checkSail(level, word) {
    const { outcome } = A.run(level.map, word);
    const rules = rulesOf(level);
    const ok = ruleChecks(level, word);
    const broken = rules.filter((_, i) => !ok[i]);
    const patternOk = !broken.length;
    const pass = outcome === 'treasure' && patternOk;
    let message;
    if (!patternOk) {
      const hint = broken.map((r) => r.hint).filter(Boolean).join('; ');
      message = hint ? T.t('goal.sail.badPatternHint', { hint }) : T.t('goal.sail.badPattern');
    } else message = T.t(`goal.sail.${outcome}`);
    return { pass, outcome, patternOk, rulesOk: ok, message };
  }

  /**
   * A sail level can be a short quest: goal.tasks lists tasks to do in order, each a kind of voyage:
   *   'nonEmpty'  reach treasure with at least one parrot (winning with ε first gets a friendly nudge)
   *   'shortest'  reach treasure with a shortest winning voyage (which may be ε)
   *   { id, pattern }  reach treasure with a voyage that also matches `pattern` (parrot code);
   *               its text is level.<level>.task.<id>, and level.<level>.taskMiss.<id> when the
   *               voyage wins but doesn't match
   *   { id, pattern, lose: true }  the opposite: a voyage that matches `pattern` and does NOT end
   *               on treasure (e.g. "pass over the treasure, but end somewhere else")
   * Returns checkSail's result, with pass and message adjusted for the task.
   */
  function checkTask(level, word, task) {
    const base = checkSail(level, word);
    if (task && typeof task === 'object' && task.lose) {
      if (base.outcome === 'treasure') return { ...base, pass: false, message: T.t('task.wonInstead') };
      if (!R.matches(task.pattern, word)) return { ...base, pass: false, message: T.opt(`level.${level.id}.taskMiss.${task.id}`, T.t('task.patternMiss')) };
      return { ...base, pass: true, message: T.opt(`level.${level.id}.taskDone.${task.id}`, T.t('task.done')) };
    }
    if (!base.pass) return base;
    if (task && typeof task === 'object' && task.pattern !== undefined) {
      if (!R.matches(task.pattern, word)) return { ...base, pass: false, message: T.opt(`level.${level.id}.taskMiss.${task.id}`, T.t('task.patternMiss')) };
      return { ...base, message: T.t('task.done') };
    }
    if (task === 'nonEmpty' && word === '') return { ...base, pass: false, message: T.t('task.emptyFirst') };
    if (task === 'shortest') {
      let winning = level.map;
      for (const r of rulesOf(level)) winning = A.intersect(winning, R.toMap(r.pattern, level.map.alphabet));
      const best = A.shortestAccepted(winning);
      if (word.length > best.length) return { ...base, pass: false, message: T.t('task.longer') };
      return { ...base, message: T.t(word === '' ? 'task.shortestEmpty' : 'task.shortestOk') };
    }
    return { ...base, message: T.t(word === '' ? 'task.emptyWin' : 'task.done') }; // 'win': any winning voyage
  }

  /**
   * Predict goal: what will happen to `word`? answer is { outcome } ('treasure' | 'stranded' |
   * 'lost') or { fleet: [island ids] } (where the ships end up; an empty fleet means all lost).
   */
  function checkPredict(level, word, answer, map = level.map) {
    const r = A.run(map, word);
    const actual = { outcome: r.outcome, fleet: r.fleet };
    const pass = answer.fleet !== undefined
      ? [...new Set(answer.fleet)].sort().join() === [...r.fleet].sort().join()
      : answer.outcome === r.outcome;
    return { pass, actual, trace: r.trace };
  }

  /**
   * Table goal (the formal DFA): the player's start state, accepting states and transition table
   * for `map`. answer: { start: islandId, accept: [islandIds], delta: { 'island|color': islandId or null } }.
   * Returns { pass, wrong: ['start' | 'accept:<id>' | '<id>|<color>', …] }.
   */
  function checkTable(map, answer) {
    const wrong = [];
    if (answer.start !== map.start) wrong.push('start');
    const acc = new Set(answer.accept || []);
    for (const isl of map.islands) if (acc.has(isl.id) !== !!isl.treasure) wrong.push(`accept:${isl.id}`);
    for (const isl of map.islands) {
      for (const c of map.alphabet) {
        const r = map.routes.find((x) => x.from === isl.id && x.color === c);
        const want = r ? r.to : null;
        const got = answer.delta[`${isl.id}|${c}`];
        if ((got === undefined ? undefined : got) !== want) wrong.push(`${isl.id}|${c}`);
      }
    }
    const cells = 1 + map.islands.length * (1 + map.alphabet.length);
    return { pass: !wrong.length, partial: wrong.length > 0 && wrong.length < cells, wrong };
  }

  /**
   * A piece of parrot code against a reference code (same alphabet): right when both describe the
   * same voyages. A wrong one comes with a shortest voyage on which they differ.
   */
  /** A wrong code that uses +: say what + means here (F148: some textbooks write + for union). */
  const plusNote = (src, message) => (String(src).includes('+') ? `${message} ${T.t('code.plusNote')}` : message);

  function checkCode(src, answer, alphabet) {
    if (!src.trim()) return { pass: false, message: T.t('code.empty') };
    let mine;
    try { mine = R.toMap(R.parse(src, alphabet), alphabet); } catch (e) {
      if (e.name !== 'RegexError') throw e;
      return { pass: false, message: e.message };
    }
    const eq = A.equivalent(mine, R.toMap(answer, alphabet));
    if (eq.equal) return { pass: true, message: T.t('elim.right') };
    const w = eq.counterexample;
    return { pass: false, counterexample: w, message: plusNote(src, T.t(eq.acceptedBy === 'first' ? 'elim.tooMuch' : 'elim.tooLittle', { word: T.t('word.quoted', { w: w === '' ? 'ε' : w }) })) };
  }

  /**
   * "Name the islands" goal: answer maps island id → the index of the chosen sentence.
   * Returns { pass, wrong: [island ids with a wrong sentence], open: true if some island has none }.
   */
  function checkNames(goal, answer) {
    const ids = Object.keys(goal.answer);
    const open = ids.some((id) => answer[id] === undefined);
    const wrong = ids.filter((id) => answer[id] !== undefined && answer[id] !== goal.answer[id]);
    const pass = !open && !wrong.length;
    return { pass, partial: !pass && ids.some((id) => answer[id] === goal.answer[id]), wrong, open };
  }

  /** "Find the broken route" goal: is `route` the one that breaks its sentence? */
  function checkBroken(goal, route) {
    return { pass: route.from === goal.route.from && route.color === goal.route.color };
  }

  /** Spot-the-difference goal: the word must reach treasure on exactly one of the two maps. */
  function checkDiffer(level, word, m1 = level.map, m2 = level.goal.other) {
    const a = A.run(m1, word).outcome;
    const b = A.run(m2, word).outcome;
    const pass = (a === 'treasure') !== (b === 'treasure');
    if (pass && level.goal.shortest) {
      // "Shortest first": only a shortest distinguishing voyage counts (equivalent() searches by length).
      const best = A.equivalent(m1, m2).counterexample;
      if (word.length > best.length) return { pass: false, partial: true, a, b, longer: true, message: T.t('goal.differ.shorter') };
    }
    return { pass, a, b, message: T.t(pass ? 'goal.differ.found' : 'goal.differ.same') };
  }

  /** Spot the difference, "They are the same" answer: right exactly when the two maps are equivalent. */
  function checkSame(m1, m2) {
    const pass = A.equivalent(m1, m2).equal;
    return { pass, message: T.t(pass ? 'goal.differ.sameRight' : 'goal.differ.sameWrong') };
  }

  /**
   * Test voyages: words catch a broken map when the map and the rule (a regex) disagree on one of them.
   * Returns { pass, caught: [true/false per map], tooMany }.
   */
  function checkTests(goal, words, alphabet) {
    const caught = goal.maps.map((m) => words.some((w) => A.accepts(m, w) !== R.matches(goal.language, w, alphabet)));
    const tooMany = words.length > goal.max;
    const pass = !tooMany && caught.every(Boolean);
    return { pass, partial: !pass && caught.some(Boolean), caught, tooMany };
  }

  /**
   * Build goal. spec is one of
   *   { regex: 'r(b∪g)*' }                     the map must accept exactly these words
   *   { map: targetMap }                       … exactly the words targetMap accepts
   *   { accept: ['rb', …], reject: ['r', …] }  … at least these, and none of those
   * plus optional
   *   kind: 'dfa' | 'nfa'
   *   requireComplete: true   a DFA with every color on every island
   *   par: { islands, routes } the designer's target size for full marks
   * Without `par`, a regex/map target is scored against the smallest DFA (with its sink island
   * when requireComplete). That is the true minimum for DFAs; an NFA can sometimes do better,
   * so NFA levels may set a par. Word-list levels are scored only when they set a par.
 * A complete DFA where a partial one was allowed is scored against the best complete DFA.
   */
  function checkBuild(playerMap, spec) {
    const kind = spec.kind || 'nfa';
    const requireComplete = !!spec.requireComplete && kind === 'dfa';
    const problems = A.validate(playerMap, kind, { complete: requireComplete });
    if (problems.length) return { pass: false, problems, message: problems[0] };
    // A complete map is scored against the best complete map (review note F083): when the best map
    // leaves routes out, the best complete one has one more island, a sink, and every route.
    const sigma = playerMap.alphabet.length;
    const fair = (best) => (kind === 'dfa' && !requireComplete && A.isComplete(playerMap) && best.routes < best.islands * sigma
      ? { islands: best.islands + 1, routes: (best.islands + 1) * sigma } : best);

    if (spec.accept || spec.reject) {
      for (const w of spec.accept || []) {
        if (!A.accepts(playerMap, w)) {
          return { pass: false, counterexample: w, shouldAccept: true, message: T.t('goal.build.shouldAccept', { word: show(w) }) };
        }
      }
      for (const w of spec.reject || []) {
        if (A.accepts(playerMap, w)) {
          return { pass: false, counterexample: w, shouldAccept: false, message: T.t('goal.build.shouldReject', { word: show(w) }) };
        }
      }
      if (!spec.par) return { pass: true, size: A.size(playerMap), message: T.t('goal.build.listOk') };
      return score(A.size(playerMap), fair(spec.par), T.t('goal.build.listOk'), '');
    }

    const target = spec.regex !== undefined
      ? R.toMap(spec.regex, [...new Set([...playerMap.alphabet, ...R.symbols(spec.regex)])].sort())
      : spec.combine ? combined(spec) : spec.map;
    const eq = A.equivalent(playerMap, target);
    if (!eq.equal) {
      const shouldAccept = eq.acceptedBy === 'second';
      return {
        pass: false,
        counterexample: eq.counterexample,
        shouldAccept,
        message: shouldAccept
          ? T.t('goal.build.shouldAccept', { word: show(eq.counterexample) })
          : T.t('goal.build.shouldReject', { word: show(eq.counterexample) }),
      };
    }
    if (spec.par) return score(A.size(playerMap), fair(spec.par), T.t('goal.build.correct'), '');
    // A complete map must draw its sink island, so compare with the minimal *complete* DFA.
    const minimal = A.minimize(target);
    const best = !requireComplete ? A.size(minimal)
      : A.isEmpty(target) ? { islands: 1, routes: playerMap.alphabet.length } // one island looping on every color
      : A.size(A.complete(minimal));
    const sinkNote = requireComplete && best.islands > minimal.islands.length ? T.t('goal.build.sinkNote') : '';
    return score(A.size(playerMap), fair(best), T.t('goal.build.correct'), sinkNote);
  }

  /** 3 stars at or under par; each extra island or route costs a step. */
  function score(size, best, correct, note) {
    const extra = Math.max(0, size.islands - best.islands) + Math.max(0, size.routes - best.routes);
    const stars = extra === 0 ? 3 : extra <= 2 ? 2 : 1;
    return {
      pass: true, size, best, stars,
      message: stars === 3
        ? T.t('goal.build.perfect', { correct })
        : T.t('goal.build.better', { correct, ...sizes(best), note }),
    };
  }

  /** A build level's spec: its target plus the level's kind, completeness and par. */
  const buildSpec = (level) => ({
    ...level.goal.target,
    kind: level.kind,
    requireComplete: !!level.requireComplete,
    par: level.goal.par,
  });

  /**
   * Check a chart drawn for a build level. In a product level (goal.pairs) each island stands for a
   * pair of islands of the two maps; in a subset level (goal.labels), for a set of clone-map islands.
   * Island names are the player's own (review notes F036, F037, F049): they are never checked, and
   * any right map passes. After the win, the debrief says what each island stands for.
   */
  function checkChart(level, map) {
    return checkBuild(map, buildSpec(level));
  }

  /** A shortest voyage from the harbor to each island it can reach: Map island id → word. */
  function shortestTo(map) {
    const reach = new Map([[map.start, '']]);
    const queue = [map.start];
    while (queue.length) {
      const u = queue.shift();
      for (const r of map.routes) if (r.from === u && r.color !== null && !reach.has(r.to)) (reach.set(r.to, reach.get(u) + r.color), queue.push(r.to));
    }
    return reach;
  }

  /**
   * What each island of a right map stands for (shown after the win): '(p, q)' in a product level,
   * '{A, B}' in a subset level; null for an island no voyage reaches.
   */
  function islandMeanings(level, map) {
    const reach = shortestTo(map);
    const nm = (m, id) => (id === undefined ? '∅' : m.islands.find((i) => i.id === id)?.name || id);
    const nfa = level.goal.labels ? combined(buildSpec(level)) || level.goal.target.map : null;
    return map.islands.map((isl) => {
      const w = reach.get(isl.id);
      if (w === undefined) return { id: isl.id, name: isl.name, meaning: null };
      if (level.goal.pairs) {
        const [m1, m2] = level.goal.target.charts;
        return { id: isl.id, name: isl.name, meaning: `(${nm(m1, A.run(m1, w).fleet[0])}, ${nm(m2, A.run(m2, w).fleet[0])})` };
      }
      return { id: isl.id, name: isl.name, meaning: `{${A.run(nfa, w).fleet.map((id) => nm(nfa, id)).join(', ')}}` };
    });
  }

  /** A target given as a combination of charts: { combine: 'and' | 'or' | 'minus' | 'xor' | 'not', charts: [m1, m2?] }. */
  function combined(spec) {
    if (!spec.combine) return spec.map || null;
    const [m1, m2] = spec.charts;
    return spec.combine === 'not' ? A.complement(m1) : A.product(m1, m2, spec.combine);
  }

  /**
   * An impossible goal: "as many a's as b's" (goal.letters, default r and b). No chart can do it.
   * First look for a short voyage the chart gets wrong; if there is none up to length 8, use the
   * pigeonhole attack (Automaton.pumpAttack), which always succeeds.
   */
  function checkImpossible(level, map) {
    const problems = A.validate(map, level.kind || 'nfa');
    if (problems.length) return { pass: false, problems, message: problems[0] };
    const [a, b] = level.goal.letters || ['r', 'b'];
    const inL = (w) => [...w].filter((c) => c === a).length === [...w].filter((c) => c === b).length;
    let layer = [''];
    for (let n = 0; n <= 8; n++) {
      for (const w of layer) {
        if (A.accepts(map, w) !== inL(w)) {
          return { pass: false, reason: 'short', counterexample: w, shouldAccept: inL(w),
            message: T.t(inL(w) ? 'goal.build.shouldAccept' : 'goal.build.shouldReject', { word: show(w) }) };
        }
      }
      layer = layer.flatMap((w) => map.alphabet.map((c) => w + c));
    }
    const atk = A.pumpAttack(map, a, b);
    const fleet = A.run(map, a.repeat(atk.i)).fleet;
    const where = fleet.length ? fleet.map((id) => map.islands.find((i) => i.id === id).name || id).join(', ') : T.t('goal.impossible.sunk');
    return {
      pass: false, reason: 'pigeonhole', ...atk, shouldAccept: !atk.accepted,
      message: T.t('goal.impossible.pigeonhole', { i: atk.i, j: atk.j, where, inL: show(atk.inL), notInL: show(atk.notInL),
        verdict: T.t(atk.accepted ? 'goal.build.shouldReject' : 'goal.build.shouldAccept', { word: show(atk.counterexample) }) }),
    };
  }

  /** Regex goal: the regex must describe exactly the words the map accepts. */
  /**
   * A code level may allow only some symbols (goal.ops, e.g. ['∪', '*', '(', ')', 'ε'] for classic
   * regular expressions, without ∩ and ᶜ). The first symbol outside them: { pos, symbol }, or null.
   */
  const ALL_OPS = ['∪', '∩', 'ᶜ', '*', '+', '?', '(', ')', 'ε'];
  const TYPED_OPS = { '|': '∪', '&': '∩', "'": 'ᶜ', _: 'ε' };
  function forbiddenSymbol(src, ops) {
    if (!ops) return null;
    const chars = [...src];
    for (let pos = 0; pos < chars.length; pos++) {
      const symbol = TYPED_OPS[chars[pos]] || chars[pos];
      if (ALL_OPS.includes(symbol) && !ops.includes(symbol)) return { pos, symbol };
    }
    return null;
  }
  /** The message for a symbol a level doesn't allow. */
  const onlyOpsMessage = (bad, ops) => T.t('code.onlyOps', { symbol: bad.symbol, ops: ops.filter((o) => o !== '(' && o !== ')').join(' ') });

  function checkRegex(playerRegex, map, ops = null) {
    const bad = forbiddenSymbol(playerRegex, ops);
    if (bad) return { pass: false, error: onlyOpsMessage(bad, ops), message: onlyOpsMessage(bad, ops) };
    let ast;
    try {
      ast = R.parse(playerRegex, map.alphabet);
    } catch (e) {
      if (e.name !== 'RegexError') throw e;
      return { pass: false, error: e.message, message: e.message };
    }
    const eq = A.equivalent(R.toMap(ast, map.alphabet), map);
    if (eq.equal) return { pass: true, message: T.t('goal.regex.ok') };
    const w = eq.counterexample;
    return {
      pass: false,
      counterexample: w,
      regexMatches: eq.acceptedBy === 'first',
      message: plusNote(playerRegex, eq.acceptedBy === 'first'
        ? T.t('goal.regex.extra', { word: show(w) })
        : T.t('goal.regex.missing', { word: show(w) })),
    };
  }

  return { CLASSIC_OPS: ['∪', '*', '(', ')', 'ε'], forbiddenSymbol, onlyOpsMessage, checkSail, checkTask, rulesOf, ruleChecks, checkPredict, checkTable, checkDiffer, checkBuild, checkChart, buildSpec, combined, checkImpossible, checkRegex, plusNote, checkNames, checkBroken, checkSame, checkTests, islandMeanings, checkCode };
})();

if (typeof module !== 'undefined') module.exports = Goals;
