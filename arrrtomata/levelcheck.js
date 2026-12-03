/*
 * Arrrtomata — checking a level before it ships (pure, no DOM). Used by the designer page and
 * by the tests, which run it on every level in the game.
 *
 *   LevelCheck.check(level, text, { existingIds }) → { ok, items: [{ status, message }] }
 *     status: 'ok' | 'warn' | 'error'. ok is false when any item is an error.
 *   text: { title, intro, hints: [], describe, rules: [], islands: { id: name } }
 *   LevelCheck.textOf(level) reads that text from the strings (for levels already in the game).
 */
const LevelCheck = (() => {
  const A = typeof Automaton !== 'undefined' ? Automaton : require('./automaton.js');
  const R = typeof Regex !== 'undefined' ? Regex : require('./regex.js');
  const G = typeof Goals !== 'undefined' ? Goals : require('./goals.js');
  const T = typeof I18n !== 'undefined' ? I18n : require('./i18n.js');
  const t = T.t;
  const show = (w) => (w === '' ? 'ε' : w);

  function textOf(level) {
    const k = (p) => `level.${level.id}.${p}`;
    const borrowed = (p) => (level.textFrom ? T.opt(`level.${level.textFrom}.${p}`, '') : '');
    const islands = {};
    for (const isl of level.map.islands) islands[isl.id] = T.opt(k(`island.${isl.id}`), borrowed(`island.${isl.id}`));
    return {
      title: T.opt(k('title'), ''),
      intro: T.opt(k('intro'), ''),
      hints: T.opt(k('hints'), []),
      describe: T.opt(k('describe'), ''),
      patternHint: T.opt(k('patternHint'), ''),
      rules: (level.goal.rules || []).map((_, i) => T.opt(k(`rule.${i}`), '')),
      islands,
    };
  }

  function check(level, text, { existingIds = [] } = {}) {
    const items = [];
    const ok = (key, vars) => items.push({ status: 'ok', message: t(key, vars) });
    const warn = (key, vars) => items.push({ status: 'warn', message: t(key, vars) });
    const error = (key, vars) => items.push({ status: 'error', message: t(key, vars) });
    const goal = level.goal || {};
    const map = level.map;

    // -- common
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(level.id || '')) error('check.idBad', { id: level.id || '' });
    else if (existingIds.includes(level.id)) warn('check.idTaken', { id: level.id });
    else ok('check.idOk', { id: level.id });

    const mapProblems = A.validate(map, level.kind, { complete: !!level.requireComplete && goal.type !== 'build' });
    if (mapProblems.length) mapProblems.forEach((p) => error('check.mapBad', { problem: p }));
    else ok('check.mapOk', { kind: level.kind.toUpperCase() });

    if (!text.title.trim()) error('check.noTitle');
    if (!text.intro.trim()) error('check.noIntro');
    if (!text.hints.filter((h) => h.trim()).length) warn('check.noHints');
    else ok('check.hints', { n: text.hints.filter((h) => h.trim()).length });
    const unnamed = map.islands.filter((i) => !(text.islands[i.id] || '').trim()).map((i) => i.id);
    if (unnamed.length) warn('check.noNames', { ids: unnamed.join(', ') });
    if (mapProblems.length) return { ok: false, items };

    // -- by level type
    const types = { sail, predict, build, regex, differ, merge, impossible };
    if (types[goal.type]) types[goal.type]();
    else error('check.typeBad', { type: goal.type });
    return { ok: !items.some((i) => i.status === 'error'), items };

    function sail() {
      const rules = G.rulesOf(level);
      let both = map;
      for (const [i, r] of rules.entries()) {
        try {
          both = A.intersect(both, R.toMap(R.parse(r.pattern, map.alphabet), map.alphabet));
        } catch (e) {
          if (e.name !== 'RegexError') throw e;
          return error('check.ruleBad', { n: i + 1, error: e.message });
        }
        if (!(text.rules[i] || text.patternHint || '').trim()) warn('check.ruleNoHint', { n: i + 1 });
      }
      const w = A.shortestAccepted(both);
      if (w === null) error(rules.length ? 'check.sailNoWinRules' : 'check.sailNoWin');
      else ok('check.sailWin', { word: show(w) });
    }

    function predict() {
      const rounds = goal.rounds || [];
      if (!rounds.length) return error('check.noRounds');
      const bad = rounds.find((w) => [...w].some((c) => !map.alphabet.includes(c)));
      if (bad !== undefined) return error('check.roundBad', { word: bad });
      const outcomes = rounds.map((w) => A.run(map, w).outcome);
      if (new Set(outcomes).size < 2) warn('check.roundsSame', { outcome: outcomes[0] });
      else ok('check.rounds', { list: rounds.map((w, i) => `${show(w)} → ${outcomes[i]}`).join(', ') });
    }

    function build() {
      if (!text.describe.trim()) error('check.noDescribe');
      const target = goal.target || {};
      if (target.regex !== undefined) {
        try { R.parse(target.regex, map.alphabet); } catch (e) {
          if (e.name !== 'RegexError') throw e;
          return error('check.targetBad', { error: e.message });
        }
      } else if (target.accept || target.reject) {
        if (!(target.accept || []).length) error('check.noAccept');
        const bad = [...(target.accept || []), ...(target.reject || [])].find((w) => [...w].some((c) => !map.alphabet.includes(c)));
        if (bad !== undefined) return error('check.roundBad', { word: bad });
        const both = (target.accept || []).filter((w) => (target.reject || []).includes(w));
        if (both.length) return error('check.listClash', { word: show(both[0]) });
      } else if (!target.map && !target.combine) return error('check.noTarget');
      if (target.combine && !(target.charts || []).every((m) => !A.validate(m).length)) return error('check.chartsBad');
      if (!level.solution) return (target.map ? undefined : warn('check.noSolution'));
      const solProblems = A.validate(level.solution, level.kind, { complete: !!level.requireComplete });
      if (solProblems.length) return error('check.solutionRules', { problem: solProblems[0] });
      const res = G.checkChart(level, level.solution);
      if (!res.pass) error('check.solutionFails', { message: res.message });
      else if (res.stars !== undefined && res.stars < 3) warn('check.solutionStars', { stars: res.stars, message: res.message });
      else ok('check.solutionOk');
      if (G.checkChart(level, map).pass) error('check.startPasses');
      const lostIslands = map.islands.filter((i) => i.fixed && !level.solution.islands.some((j) => j.id === i.id)); // treasure may change
      const lostRoutes = map.routes.filter((r) => r.fixed && !level.solution.routes.some((q) => q.from === r.from && q.to === r.to && q.color === r.color));
      if (lostIslands.length || lostRoutes.length || level.solution.start !== map.start) error('check.fixedLost');
      else if (map.islands.some((i) => i.fixed) || map.routes.some((r) => r.fixed)) ok('check.fixedKept');
    }

    function regex() {
      let ast;
      try { ast = R.parse(goal.answer || '', map.alphabet); } catch (e) {
        if (e.name !== 'RegexError') throw e;
        return error('check.answerBad', { error: e.message });
      }
      if (!(goal.answer || '').trim()) return error('check.noAnswer');
      const res = G.checkRegex(R.toString(ast), map);
      if (!res.pass) error('check.answerWrong', { message: res.message });
      else ok('check.answerOk', { regex: goal.answer, derived: R.toString(R.fromMap(map)) });
    }

    function differ() {
      const other = goal.other;
      if (!other) return error('check.noOther');
      const problems = A.validate(other, level.kind);
      if (problems.length) return error('check.otherBad', { problem: problems[0] });
      const eq = A.equivalent(map, other);
      if (eq.equal) error('check.differSame');
      else ok('check.differOk', { word: show(eq.counterexample) });
    }

    function impossible() {
      const [a, b] = goal.letters || [];
      if (!map.alphabet.includes(a) || !map.alphabet.includes(b) || a === b) return error('check.impossibleLetters');
      ok('check.impossibleOk', { a, b });
    }

    function merge() {
      const complete = A.validate(map, 'dfa', { complete: true });
      if (complete.length) return error('check.mergeComplete', { problem: complete[0] });
      const min = A.minimize(map).islands.length;
      if (A.complete(A.minimize(map)).islands.length !== min && !A.isEmpty(map)) return error('check.mergeDead');
      if (min === map.islands.length) return error('check.mergeMinimal');
      ok('check.mergeOk', { from: map.islands.length, to: min });
    }
  }

  return { check, textOf };
})();

if (typeof module !== 'undefined') module.exports = LevelCheck;
