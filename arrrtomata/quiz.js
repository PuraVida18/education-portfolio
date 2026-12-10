/*
 * Arrrtomata — chapter quizzes (review notes F026, F052): the rules, pure (no DOM). The quiz
 * screen is quizmode.js; the quizzes themselves are in quizzes.js.
 *
 * A quiz has about eight items, answered like an exam: in any order, with no verdict until the
 * player hands it in. It is passed with at least 70% right and every construction item right.
 * Passing it opens the next chapter (campaign.js).
 *
 *   { chapter, alphabet, items: [item, …] }
 *   An item is a question of questions.js (any of its 7 types; its maps: item.map, item.solution,
 *   item.other), or one of
 *     { type: 'draw', kind: 'dfa' | 'nfa', requireComplete?, target: { regex } | { map } |
 *       { combine: 'and' | 'or' | 'not', charts }, start?: map, maxIslands?: n }
 *                                                   draw a map for the target (with at most n islands)
 *     { type: 'code', answer: parrot code, map? }   write parrot code: for item.map's language when
 *                                                   it is given, otherwise for the answer's
 *     { type: 'formula', symbols: ['L', 'K', '∩', 'ᶜ', '(', ')'], answer: '(Lᶜ∩Kᶜ)ᶜ' }
 *                                                   write a formula for two languages L and K with
 *                                                   only these buttons; right when it gives the same
 *                                                   language as the answer (the same in all 4 cases:
 *                                                   a word in both, in L only, in K only, in neither)
 *   and may be marked construction: true (it must be right to pass).
 *
 * Text: quiz.<chapter>.q.<i> (and the parts a question type needs, as in questions.js), and an
 * optional quiz.<chapter>.q.<i>.why, shown with the answers once the quiz is passed.
 */
const Quiz = (() => {
  const A = typeof Automaton !== 'undefined' ? Automaton : require('./automaton.js');
  const R = typeof Regex !== 'undefined' ? Regex : require('./regex.js');
  const G = typeof Goals !== 'undefined' ? Goals : require('./goals.js');
  const Q = typeof Questions !== 'undefined' ? Questions : require('./questions.js');

  const PASS = 0.7;
  const OWN = ['draw', 'code', 'formula'];
  const typeOf = (item) => item.type || 'choose';
  const isQuestion = (item) => !OWN.includes(typeOf(item));
  const alphabetOf = (quiz, item) => item.alphabet || (item.map && item.map.alphabet) || quiz.alphabet || ['r', 'b'];

  /**
   * Item i seen as a level, for the questions engine: its text lives under quiz.<chapter>, and its
   * maps are the item's own.
   */
  function levelOf(quiz, i) {
    const item = quiz.items[i];
    return {
      id: `quiz-${quiz.chapter}`,
      textBase: `quiz.${quiz.chapter}`,
      kind: item.kind || 'dfa',
      map: item.map || null,
      solution: item.solution || null,
      goal: { type: 'quiz', questions: quiz.items, other: item.other || null, alphabet: alphabetOf(quiz, item) },
    };
  }

  /**
   * A formula over two languages L and K: ᶜ (after what it applies to) binds tightest, then ∩,
   * then ∪. Returns (inL, inK) → in the formula's language, or throws an Error (message: why).
   */
  function formula(src, symbols = ['L', 'K', '∩', '∪', 'ᶜ', '(', ')']) {
    const toks = [...src].filter((c) => !/\s/.test(c));
    for (const c of toks) if (!symbols.includes(c)) throw new Error(`not allowed: ${c}`);
    let at = 0;
    const peek = () => toks[at];
    function atom() {
      const c = toks[at++];
      if (c === 'L') return (l) => l;
      if (c === 'K') return (l, k) => k;
      if (c === '(') {
        const e = union();
        if (toks[at++] !== ')') throw new Error('a ( is not closed');
        return e;
      }
      throw new Error(c === undefined ? 'unfinished' : `unexpected ${c}`);
    }
    function term() {
      let e = atom();
      while (peek() === 'ᶜ') { at++; const f = e; e = (l, k) => !f(l, k); }
      return e;
    }
    function inter() {
      let e = term();
      while (peek() === '∩') { at++; const a = e, b = term(); e = (l, k) => a(l, k) && b(l, k); }
      return e;
    }
    function union() {
      let e = inter();
      while (peek() === '∪') { at++; const a = e, b = inter(); e = (l, k) => a(l, k) || b(l, k); }
      return e;
    }
    if (!toks.length) throw new Error('empty');
    const e = union();
    if (at < toks.length) throw new Error(`unexpected ${toks[at]}`);
    return e;
  }
  const CASES = [[true, true], [true, false], [false, true], [false, false]];
  /** Do two formulas give the same language (the same answer in all four cases)? */
  function sameFormula(a, b, symbols) {
    const fa = formula(a, symbols), fb = formula(b);
    return CASES.every(([l, k]) => fa(l, k) === fb(l, k));
  }

  /** What a draw item is checked against (Goals.checkBuild). */
  const spec = (item) => ({ ...item.target, kind: item.kind || 'dfa', requireComplete: !!item.requireComplete });

  /** Check one answer: { pass }. A blank answer (null) is wrong. */
  function check(quiz, i, answer) {
    const item = quiz.items[i];
    if (answer === null || answer === undefined) return { pass: false };
    const type = typeOf(item);
    if (type === 'draw') {
      if (!answer.islands || !answer.islands.length) return { pass: false };
      if (item.maxIslands && answer.islands.length > item.maxIslands) return { pass: false };
      return { pass: !!G.checkBuild(answer, spec(item)).pass };
    }
    if (type === 'formula') {
      try { return { pass: sameFormula(String(answer), item.answer, item.symbols) }; } catch (e) { return { pass: false }; }
    }
    if (type === 'code') {
      if (!String(answer).trim()) return { pass: false };
      return { pass: !!(item.map ? G.checkRegex(answer, item.map) : G.checkCode(answer, item.answer, alphabetOf(quiz, item))).pass };
    }
    const level = levelOf(quiz, i);
    if (!Q.answered(level, i, answer)) return { pass: false };
    return { pass: !!Q.check(level, item, answer).pass };
  }

  /** The right answer of item i: a question's answer, a map that passes, or parrot code. */
  function answerOf(quiz, i) {
    const item = quiz.items[i];
    const type = typeOf(item);
    if (type === 'code' || type === 'formula') return item.answer;
    if (type === 'draw') {
      if (item.solution) return item.solution;
      const tg = item.target;
      const target = tg.regex !== undefined ? R.toMap(tg.regex, alphabetOf(quiz, item)) : G.combined(spec(item));
      let m = A.minimize(target);
      if (item.requireComplete) m = A.complete(m);
      return A.autoLayout(m);
    }
    return Q.answerOf(levelOf(quiz, i), item);
  }

  /** How many right answers pass: at least 70%. */
  const need = (quiz) => Math.ceil(PASS * quiz.items.length - 1e-9);

  /**
   * Grade a handed-in quiz: answers[i] for item i (null when left blank).
   * → { results: [{ pass }], right, total, need, constructionsMissed: [i, …], passed }
   */
  function grade(quiz, answers) {
    const results = quiz.items.map((_, i) => check(quiz, i, answers[i] === undefined ? null : answers[i]));
    const right = results.filter((r) => r.pass).length;
    const constructionsMissed = quiz.items.map((item, i) => (item.construction && !results[i].pass ? i : null)).filter((i) => i !== null);
    return { results, right, total: quiz.items.length, need: need(quiz), constructionsMissed, passed: right >= need(quiz) && !constructionsMissed.length };
  }

  /** Problems with a quiz (for the tests): each question as questions.js sees it, each draw and code item. */
  function problems(quiz) {
    const out = [];
    quiz.items.forEach((item, i) => {
      const bad = (p) => out.push(`quiz ${quiz.chapter}, item ${i + 1}: ${p}`);
      const type = typeOf(item);
      if (isQuestion(item)) {
        // One question at a time, as the only question of a level with the item's maps.
        const level = { ...levelOf(quiz, i), goal: { ...levelOf(quiz, i).goal, questions: [item] } };
        for (const p of Q.problems(level)) bad(p.replace(/^question 1: /, ''));
        return;
      }
      const ab = alphabetOf(quiz, item);
      if (type === 'formula') {
        try { formula(item.answer, item.symbols); } catch (e) { return bad(`answer: ${e.message}`); }
        if (!(item.symbols || []).includes('L') || !(item.symbols || []).includes('K')) bad('symbols need L and K');
      }
      if (type === 'code') {
        try { R.parse(item.answer, ab); } catch (e) { return bad(`answer: ${e.message}`); }
        if (item.map && !G.checkRegex(item.answer, item.map).pass) bad('the answer is not the code of the map');
      }
      if (type === 'draw') {
        if (!item.target) return bad('no target');
        if (item.target.regex !== undefined) { try { R.parse(item.target.regex, ab); } catch (e) { return bad(`target: ${e.message}`); } }
        if (!check(quiz, i, answerOf(quiz, i)).pass) bad('the reference map does not pass');
        if (item.start && A.validate(item.start, 'nfa').length) bad('the starting map is not valid');
      }
    });
    if (quiz.items.length < 4) out.push(`quiz ${quiz.chapter}: fewer than 4 items`);
    return out;
  }

  /** The string keys a quiz needs. */
  function keys(quiz) {
    return Q.keys(levelOf(quiz, 0));
  }

  return { PASS, levelOf, check, answerOf, need, grade, problems, keys, isQuestion, typeOf, alphabetOf, formula, sameFormula };
})();

if (typeof module !== 'undefined') module.exports = Quiz;
