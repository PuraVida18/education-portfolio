/*
 * Arrrtomata — the rules of chapters 11 and 12 (class notes §11 minimization, §12 limits). Pure, no DOM.
 *
 * A "language" here is either parrot code (a regular expression over the alphabet) or the name
 * of a treasure no map can find (NONREGULAR below). member() answers both.
 *
 *   member(lang, w, alphabet)        is w in the language?
 *   separates(lang, u, v, z, a)      does the ending z tell u from v (exactly one of uz, vz is in)?
 *   moveOf(lang, w, alphabet)        Myhill–Nerode class of w in a regular language (its island on the smallest map)
 *   witness(lang, words, alphabet)   { ok, clash: [u, v] | null } every two words told apart?
 *   splitsOf(lang/word, …)           see below
 *   mooreSplit(lang, w, p, a)        Captain Moore's split of w into x y z (|xy| ≤ p, |y| ≥ 1)
 *   pump(x, y, z, i)                 x yⁱ z
 *   refine(map, groups, gi, color)   partition refinement: split group gi by one parrot
 *   stable(map, groups)              null if no group splits, else { group, color } that splits
 */
const Limits = (() => {
  const A = typeof Automaton !== 'undefined' ? Automaton : require('./automaton.js');
  const R = typeof Regex !== 'undefined' ? Regex : require('./regex.js');

  const count = (w, c) => [...w].filter((x) => x === c).length;
  /** Treasures no map can find (§12). */
  const NONREGULAR = {
    anbn: (w) => /^r*b*$/.test(w) && count(w, 'r') === count(w, 'b'), // rⁿbⁿ
    equal: (w) => count(w, 'r') === count(w, 'b'), // as many reds as blues, in any order
    pal: (w) => w === [...w].reverse().join(''), // reads the same backwards
    more: (w) => /^r*b*$/.test(w) && count(w, 'r') > count(w, 'b'), // rⁱbʲ with i > j
    square: (w) => /^r*$/.test(w) && Number.isInteger(Math.sqrt(w.length)), // r^(n²)
    ww: (w) => w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2), // a voyage sailed twice
    neq: (w) => /^r*b*$/.test(w) && count(w, 'r') !== count(w, 'b'), // rⁿbᵐ with n ≠ m
  };
  /** Regular treasures too long to write as code, named like the ones above (their rounds are proved with questions). */
  const NAMED_REGULAR = {
    anbn100: (w) => NONREGULAR.anbn(w) && w.length <= 200, // rⁿbⁿ with n ≤ 100: finitely many voyages
  };
  const isNonregular = (lang) => Object.prototype.hasOwnProperty.call(NONREGULAR, lang);
  const isNamed = (lang) => isNonregular(lang) || Object.prototype.hasOwnProperty.call(NAMED_REGULAR, lang);

  function member(lang, w, alphabet) {
    if (isNonregular(lang)) return NONREGULAR[lang](w);
    return Object.prototype.hasOwnProperty.call(NAMED_REGULAR, lang) ? NAMED_REGULAR[lang](w) : R.matches(lang, w, alphabet);
  }

  function separates(lang, u, v, z, alphabet) {
    return member(lang, u + z, alphabet) !== member(lang, v + z, alphabet);
  }

  // ---------------------------------------------------------------- witness sets (Myhill–Nerode)

  const smallest = new Map();
  function minimal(lang, alphabet) {
    const key = `${alphabet.join('')}\u0000${lang}`;
    if (!smallest.has(key)) smallest.set(key, A.minimize(R.toMap(lang, alphabet)));
    return smallest.get(key);
  }

  /** The island of the smallest map where w ends (or '∅' if every ship is lost: the sink). */
  function classOf(lang, w, alphabet) {
    const fleet = A.run(minimal(lang, alphabet), w).fleet;
    return fleet.length ? fleet[0] : '∅';
  }

  /** How many words can be told apart, two by two: the size of the smallest complete map. */
  function maxWitnesses(lang, alphabet) {
    return A.complete(minimal(lang, alphabet)).islands.length;
  }

  /** Is every two of `words` told apart? If not, the first pair that isn't. */
  function witness(lang, words, alphabet) {
    const seen = new Map();
    for (const w of words) {
      const c = classOf(lang, w, alphabet);
      if (seen.has(c)) return { ok: false, clash: [seen.get(c), w] };
      seen.set(c, w);
    }
    return { ok: true, clash: null };
  }

  /** A shortest ending that tells u from v in a regular language, or null if none does. */
  function ending(lang, u, v, alphabet) {
    const m = A.complete(minimal(lang, alphabet));
    const at = (w) => A.run(m, w).fleet[0];
    const d = A.distinguish(m, at(u), at(v));
    return d ? d.word : null;
  }

  // ---------------------------------------------------------------- the pumping duel

  const pump = (x, y, z, i) => x + y.repeat(i) + z;

  /**
   * Captain Moore splits w = x y z with |xy| ≤ p and |y| ≥ 1. He takes a split where every
   * i = 0 … 4 keeps the voyage in the language, if there is one (then he can't lose);
   * otherwise the split that survives the most values of i (the first such, shortest x first).
   */
  function mooreSplit(lang, w, p, alphabet) {
    let best = null;
    for (let i = 0; i < Math.min(p, w.length); i++) {
      for (let j = i + 1; j <= Math.min(p, w.length); j++) {
        const s = { x: w.slice(0, i), y: w.slice(i, j), z: w.slice(j) };
        const survives = [0, 1, 2, 3, 4].filter((k) => member(lang, pump(s.x, s.y, s.z, k), alphabet)).length;
        if (!best || survives > best.survives) best = { ...s, survives };
      }
    }
    return { x: best.x, y: best.y, z: best.z, safe: best.survives === 5 };
  }

  /** Is w a fair opening move: in the language and at least p long? */
  function fairVoyage(lang, w, p, alphabet) {
    if (!member(lang, w, alphabet)) return 'notIn';
    if (w.length < p) return 'short';
    return null;
  }

  // ---------------------------------------------------------------- partition refinement

  /** Where an island's route of `color` leads ('∅' if it has none: the ship is lost). */
  const target = (map, id, color) => (map.routes.find((r) => r.from === id && r.color === color) || {}).to || '∅';
  const groupOf = (groups, id) => groups.findIndex((g) => g.includes(id));

  /** The first groups: treasure islands, then the rest (an empty group is left out). */
  function firstGroups(map) {
    const t = map.islands.filter((i) => i.treasure).map((i) => i.id);
    const n = map.islands.filter((i) => !i.treasure).map((i) => i.id);
    return [t, n].filter((g) => g.length);
  }

  /**
   * Split group gi by one parrot: islands whose `color` routes lead into different groups part.
   * → { split: bool, groups (new list), where: [{ id, to, group }] }.
   */
  function refine(map, groups, gi, color) {
    const where = groups[gi].map((id) => { const to = target(map, id, color); return { id, to, group: to === '∅' ? -1 : groupOf(groups, to) }; });
    const parts = new Map();
    for (const w of where) parts.set(w.group, (parts.get(w.group) || []).concat(w.id));
    if (parts.size < 2) return { split: false, groups, where };
    const out = groups.slice(0, gi).concat([...parts.values()], groups.slice(gi + 1));
    return { split: true, groups: out, where };
  }

  function stable(map, groups) {
    for (let gi = 0; gi < groups.length; gi++) {
      for (const c of map.alphabet) if (refine(map, groups, gi, c).split) return { group: gi, color: c };
    }
    return null;
  }

  return { NONREGULAR, isNonregular, isNamed, member, separates, classOf, maxWitnesses, witness, ending, pump, mooreSplit, fairVoyage, target, firstGroups, refine, stable };
})();

if (typeof module !== 'undefined') module.exports = Limits;
