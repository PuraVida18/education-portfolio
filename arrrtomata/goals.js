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
   * (each rule is a regex the word must match, e.g. exactly four parrots = '(r|b)(r|b)(r|b)(r|b)').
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
   * Returns checkSail's result, with pass and message adjusted for the task.
   */
  function checkTask(level, word, task) {
    const base = checkSail(level, word);
    if (!base.pass) return base;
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
  function checkPredict(level, word, answer) {
    const r = A.run(level.map, word);
    const actual = { outcome: r.outcome, fleet: r.fleet };
    const pass = answer.fleet !== undefined
      ? [...new Set(answer.fleet)].sort().join() === [...r.fleet].sort().join()
      : answer.outcome === r.outcome;
    return { pass, actual, trace: r.trace };
  }

  /** Spot-the-difference goal: the word must reach treasure on exactly one of the two maps. */
  function checkDiffer(level, word) {
    const a = A.run(level.map, word).outcome;
    const b = A.run(level.goal.other, word).outcome;
    const pass = (a === 'treasure') !== (b === 'treasure');
    return { pass, a, b, message: T.t(pass ? 'goal.differ.found' : 'goal.differ.same') };
  }

  /**
   * Build goal. spec is one of
   *   { regex: 'r(b|g)*' }                     the map must accept exactly these words
   *   { map: targetMap }                       … exactly the words targetMap accepts
   *   { accept: ['rb', …], reject: ['r', …] }  … at least these, and none of those
   * plus optional
   *   kind: 'dfa' | 'nfa'
   *   requireComplete: true   a DFA with every color on every island
   *   par: { islands, routes } the designer's target size for full marks
   * Without `par`, a regex/map target is scored against the smallest DFA (with its sink island
   * when requireComplete). That is the true minimum for DFAs; an NFA can sometimes do better,
   * so NFA levels may set a par. Word-list levels are scored only when they set a par.
   */
  function checkBuild(playerMap, spec) {
    const kind = spec.kind || 'nfa';
    const requireComplete = !!spec.requireComplete && kind === 'dfa';
    const problems = A.validate(playerMap, kind, { complete: requireComplete });
    if (problems.length) return { pass: false, problems, message: problems[0] };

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
      return score(A.size(playerMap), spec.par, T.t('goal.build.listOk'), '');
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
    if (spec.par) return score(A.size(playerMap), spec.par, T.t('goal.build.correct'), '');
    // A complete map must draw its sink island, so compare with the minimal *complete* DFA.
    const minimal = A.minimize(target);
    const best = !requireComplete ? A.size(minimal)
      : A.isEmpty(target) ? { islands: 1, routes: playerMap.alphabet.length } // one island looping on every color
      : A.size(A.complete(minimal));
    const sinkNote = requireComplete && best.islands > minimal.islands.length ? T.t('goal.build.sinkNote') : '';
    return score(A.size(playerMap), best, T.t('goal.build.correct'), sinkNote);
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

  /** Check a chart drawn for a build level. */
  /**
   * Check a chart drawn for a build level. With goal.labels, every island must also be named by
   * the set of islands of the target (clone) chart that it stands for, e.g. {A,B} (subset construction).
   */
  function checkChart(level, map) {
    const res = checkBuild(map, buildSpec(level));
    if (!res.pass || !level.goal.labels) return res;
    const problems = subsetLabelProblems(map, combined(buildSpec(level)) || level.goal.target.map);
    return problems.length ? { pass: false, labelProblems: problems, message: problems[0] } : res;
  }

  /** A target given as a combination of charts: { combine: 'and' | 'or' | 'not', charts: [m1, m2?] }. */
  function combined(spec) {
    if (!spec.combine) return spec.map || null;
    const [m1, m2] = spec.charts;
    return spec.combine === 'not' ? A.complement(m1) : A.product(m1, m2, spec.combine);
  }

  /**
   * Subset labels: an island named "{A, B}" must be exactly where the clones of `nfa` are after
   * any voyage that reaches it. Islands may be named by id or by name. Returns readable problems.
   */
  function subsetLabelProblems(map, nfa) {
    const problems = [];
    const label = (isl) => {
      const m = /^\s*\{([^}]*)\}\s*$/.exec(isl.name || '');
      if (!m) return null;
      return m[1].split(',').map((x) => x.trim()).filter(Boolean);
    };
    const toId = (x) => nfa.islands.find((i) => i.id === x || i.name === x)?.id;
    // A shortest voyage to each island of the player's chart.
    const reach = new Map([[map.start, '']]);
    const queue = [map.start];
    while (queue.length) {
      const u = queue.shift();
      for (const r of map.routes) {
        if (r.from === u && r.color !== null && !reach.has(r.to)) {
          reach.set(r.to, reach.get(u) + r.color);
          queue.push(r.to);
        }
      }
    }
    for (const isl of map.islands) {
      const names = label(isl);
      const shown = isl.name || isl.id;
      if (!names) {
        problems.push(T.t('goal.labels.missing', { island: shown }));
        continue;
      }
      const ids = names.map(toId);
      if (ids.some((x) => x === undefined)) {
        problems.push(T.t('goal.labels.unknown', { island: shown }));
        continue;
      }
      if (!reach.has(isl.id)) continue;
      const w = reach.get(isl.id);
      const fleet = A.run(nfa, w).fleet;
      if ([...new Set(ids)].sort().join() !== [...fleet].sort().join()) {
        const truth = fleet.map((id) => nfa.islands.find((i) => i.id === id).id).join(', ');
        problems.push(T.t('goal.labels.wrong', { island: shown, word: show(w), fleet: `{${truth}}` }));
      }
    }
    return problems;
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
  function checkRegex(playerRegex, map) {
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
      message: eq.acceptedBy === 'first'
        ? T.t('goal.regex.extra', { word: show(w) })
        : T.t('goal.regex.missing', { word: show(w) }),
    };
  }

  return { checkSail, checkTask, rulesOf, ruleChecks, checkPredict, checkDiffer, checkBuild, checkChart, buildSpec, combined, subsetLabelProblems, checkImpossible, checkRegex };
})();

if (typeof module !== 'undefined') module.exports = Goals;
