/*
 * Arrrtomata — word levels (class notes §2, words and languages): no map, only voyages.
 * Pure (no DOM): the rules of every round and how an answer is checked. wordsmode.js draws them.
 *
 * A words level: { id, kind: 'words', goal: { type: 'words', alphabet: ['r', 'b'], rounds: [...] } }.
 * Each round is one of
 *   { do: 'build', want: { length?, word?, set? } }   make a voyage with the parrot buttons
 *   { do: 'sort', set, words: [...] }                 say yes or no for each voyage
 *   { do: 'collect', set, maxLen }                    pick every voyage of the set, among all
 *                                                     voyages of length 0 … maxLen
 *   { do: 'choose', options: [...], answer }          pick one option (shown as written: math),
 *     or with text: true, each option's words from level.<id>.round.<i>.option.<k>
 *   { do: 'give', set, count }                        give `count` different voyages of the set, of
 *     any length, one at a time (review notes F017, F018): a voyage not in the set is refused with
 *     level.<id>.round.<i>.no ({word}), or a general reason
 * `set` is parrot code (a regular expression over the level's alphabet, with ∪ ∩ ᶜ).
 * Text: level.<id>.round.<i> (the question), level.<id>.roundDone.<i> (optional, after a right answer).
 */
const WordGoals = (() => {
  const R = typeof Regex !== 'undefined' ? Regex : require('./regex.js');

  /** Every word over `alphabet` of length minLen … maxLen, shortest first, then in the alphabet's order. */
  function allWords(alphabet, maxLen, minLen = 0) {
    const out = [];
    let layer = [''];
    for (let n = 0; n <= maxLen; n++) {
      if (n >= minLen) out.push(...layer);
      layer = layer.flatMap((w) => alphabet.map((c) => w + c));
    }
    return out;
  }

  const inSet = (set, word, alphabet) => R.matches(set, word, alphabet);

  /** The right answer of a round (for checking, and for the tests). */
  function answerOf(round, alphabet) {
    if (round.do === 'sort') return new Map(round.words.map((w) => [w, inSet(round.set, w, alphabet)]));
    if (round.do === 'collect') return allWords(alphabet, round.maxLen).filter((w) => inSet(round.set, w, alphabet));
    if (round.do === 'choose') return round.answer;
    return null; // build: many voyages can be right
  }

  /**
   * Check an answer:
   *   build    a word                → { pass, problem: 'length' | 'word' | 'set' | null }
   *   sort     Map word → true/false  → { pass, partial, wrong: [words answered wrongly], open: [not answered] }
   *   collect  a Set of words         → { pass, partial, missing: [...], extra: [...] }
   *   choose   an option's index      → { pass }
   *   give     the voyages given so far → { pass } (each one checked by give())
   */
  function check(round, answer, alphabet) {
    if (round.do === 'build') {
      const w = answer;
      const want = round.want || {};
      const problem = want.length !== undefined && w.length !== want.length ? 'length'
        : want.word !== undefined && w !== want.word ? 'word'
          : want.set !== undefined && !inSet(want.set, w, alphabet) ? 'set' : null;
      return { pass: !problem, problem };
    }
    if (round.do === 'sort') {
      const right = answerOf(round, alphabet);
      const open = round.words.filter((w) => !answer.has(w));
      const wrong = round.words.filter((w) => answer.has(w) && answer.get(w) !== right.get(w));
      const pass = !open.length && !wrong.length;
      return { pass, partial: !pass && wrong.length + open.length < round.words.length, wrong, open };
    }
    if (round.do === 'collect') {
      const right = answerOf(round, alphabet);
      const missing = right.filter((w) => !answer.has(w));
      const extra = [...answer].filter((w) => !right.includes(w));
      const pass = !missing.length && !extra.length;
      return { pass, partial: !pass && right.some((w) => answer.has(w)), missing, extra };
    }
    if (round.do === 'choose') return { pass: answer === round.answer };
    if (round.do === 'give') return { pass: answer.length >= round.count };
    throw new Error(`Unknown round: ${round.do}`);
  }

  /**
   * A give round: may `word` join the voyages given so far? → { ok, problem: 'alphabet' | 'repeat' | 'notIn' | null }
   */
  function give(round, given, word, alphabet) {
    if ([...word].some((c) => !alphabet.includes(c))) return { ok: false, problem: 'alphabet' };
    if (given.includes(word)) return { ok: false, problem: 'repeat' };
    if (!inSet(round.set, word, alphabet)) return { ok: false, problem: 'notIn' };
    return { ok: true, problem: null };
  }

  /** Problems with a level's rounds (for the level checker and the tests). */
  function problems(goal) {
    const out = [];
    const alphabet = goal.alphabet || [];
    if (!alphabet.length) out.push('no alphabet');
    if (!(goal.rounds || []).length) out.push('no rounds');
    (goal.rounds || []).forEach((r, i) => {
      const where = `round ${i + 1}`;
      const sets = [r.set, r.want && r.want.set].filter((x) => x !== undefined);
      for (const s of sets) {
        try { R.parse(s, alphabet); } catch (e) { out.push(`${where}: ${e.message}`); }
      }
      const words = r.do === 'sort' ? r.words : r.do === 'build' && r.want && r.want.word !== undefined ? [r.want.word] : [];
      for (const w of words) if ([...w].some((c) => !alphabet.includes(c))) out.push(`${where}: "${w}" uses a color not in the alphabet`);
      if (r.do === 'choose' && !(r.answer >= 0 && r.answer < (r.options || []).length)) out.push(`${where}: the answer is not one of the options`);
      if (r.do === 'give') {
        if (!(Number.isInteger(r.count) && r.count > 0)) out.push(`${where}: count must be a whole number above 0`);
        else if (!out.some((p) => p.startsWith(where)) && allWords(alphabet, 8).filter((w) => inSet(r.set, w, alphabet)).length < r.count) out.push(`${where}: the set has fewer than ${r.count} voyages`);
      }
      if (!['build', 'sort', 'collect', 'choose', 'give'].includes(r.do)) out.push(`${where}: unknown kind "${r.do}"`);
    });
    return out;
  }

  return { allWords, inSet, answerOf, check, give, problems };
})();

if (typeof module !== 'undefined') module.exports = WordGoals;
