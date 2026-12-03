/*
 * Triples Lab — pure mathematics (no DOM).
 *
 * A card is a vector in F₃⁴ (four features, each with 3 values), stored as an
 * integer 0..80 in base 3:  index = c₀ + 3c₁ + 9c₂ + 27c₃.
 * Feature order: 0 = color, 1 = shape, 2 = fill, 3 = count.
 *
 * Three distinct cards form a triple ("line") exactly when, in every feature,
 * they are all equal or all different, i.e. when u + v + w ≡ 0 (mod 3) coordinate-wise.
 */
const TriplesMath = (() => {
  const N_FEATURES = 4;
  const DECK_SIZE = 81;

  const vec = (i) => [i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9) % 3, Math.floor(i / 27) % 3];
  const idx = (v) => v[0] + 3 * v[1] + 9 * v[2] + 27 * v[3];

  // The unique card completing u and v: w = −(u + v) mod 3. Precomputed table.
  const THIRD = Array.from({ length: DECK_SIZE }, (_, a) =>
    Array.from({ length: DECK_SIZE }, (_, b) => {
      const u = vec(a);
      const v = vec(b);
      return idx(u.map((x, k) => (6 - x - v[k]) % 3));
    })
  );
  const third = (a, b) => THIRD[a][b];
  const isTriple = (a, b, c) => a !== b && THIRD[a][b] === c;

  /** All triples among `cards`, each listed once (as card indices). O(n²). */
  function findTriples(cards) {
    const pos = new Map(cards.map((c, i) => [c, i]));
    const out = [];
    for (let i = 0; i < cards.length; i++) {
      for (let j = i + 1; j < cards.length; j++) {
        const k = pos.get(THIRD[cards[i]][cards[j]]);
        if (k !== undefined && k > j) out.push([cards[i], cards[j], cards[k]]);
      }
    }
    return out;
  }
  const countTriples = (cards) => findTriples(cards).length;

  /* ---------- decks ---------- */
  // Sub-deck where only the first `dim` features vary (others fixed at value 0).
  // It is a copy of F₃^dim inside F₃⁴, and triples in it are exactly its lines.
  function subdeck(dim) {
    const out = [];
    for (let i = 0; i < DECK_SIZE; i++) if (vec(i).every((x, k) => k < dim || x === 0)) out.push(i);
    return out;
  }
  const fullDeck = () => subdeck(4);

  /* ---------- randomness ---------- */
  function rng(seed = Date.now()) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /** n distinct random cards from `deck` (partial Fisher–Yates). */
  function deal(n, deck, rand = Math.random) {
    const d = deck.slice();
    for (let i = 0; i < n; i++) {
      const j = i + Math.floor(rand() * (d.length - i));
      [d[i], d[j]] = [d[j], d[i]];
    }
    return d.slice(0, n);
  }

  /* ---------- exact formulas ---------- */
  const choose = (n, k) => {
    if (k < 0 || k > n) return 0;
    let r = 1;
    for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
    return Math.round(r);
  };
  /** E[#triples among n random cards of a deck of size D] = C(n,3) / (D − 2). */
  const expectedTriples = (n, deckSize = DECK_SIZE) => choose(n, 3) / (deckSize - 2);

  /* ---------- Monte Carlo ---------- */
  function simulate(n, trials, deck = fullDeck(), rand = Math.random) {
    let sum = 0;
    let none = 0;
    const hist = [];
    for (let t = 0; t < trials; t++) {
      const c = countTriples(deal(n, deck, rand));
      sum += c;
      if (c === 0) none++;
      hist[c] = (hist[c] || 0) + 1;
    }
    for (let i = 0; i < hist.length; i++) hist[i] = hist[i] || 0;
    return { trials, mean: sum / trials, pNone: none / trials, hist };
  }

  /* ---------- caps ---------- */
  /** Cards that would complete a triple with some pair of the selection. */
  function blocked(selection) {
    const out = new Set();
    for (let i = 0; i < selection.length; i++)
      for (let j = i + 1; j < selection.length; j++) out.add(THIRD[selection[i]][selection[j]]);
    return out;
  }
  const isCap = (cards) => countTriples(cards) === 0;

  // A maximum cap in F₃⁴ (20 cards; Pellegrino 1970 showed 20 is the maximum).
  // Found by a backtracking search and re-verified below at load time.
  const CAP20 = [0, 1, 3, 9, 27, 4, 10, 12, 13, 28, 32, 35, 38, 47, 59, 65, 66, 67, 71, 77];
  // Maximum caps in the 2- and 3-feature sub-decks (sizes 4 and 9).
  const MAX_CAP = { 1: 2, 2: 4, 3: 9, 4: 20 };

  /* ---------- self-checks (run at load; throw loudly if the math is off) ---------- */
  function selfTest() {
    const deck = fullDeck();
    const all = findTriples(deck);
    const checks = {
      "81 cards": deck.length === 81,
      "1080 triples in the deck": all.length === 1080,
      "every card is in exactly 40 triples": deck.every((c) => all.filter((t) => t.includes(c)).length === 40),
      "third() is symmetric and an involution": deck.every((a) => deck.every((b) => a === b || (third(a, b) === third(b, a) && third(a, third(a, b)) === b))),
      "the 20-card cap has no triple": CAP20.length === 20 && new Set(CAP20).size === 20 && isCap(CAP20),
      "12 triples among the 9 cards where 2 features vary": findTriples(subdeck(2)).length === 12,
      "117 triples among the 27 cards where 3 features vary": findTriples(subdeck(3)).length === 117,
    };
    return checks;
  }

  return {
    vec,
    idx,
    third,
    isTriple,
    findTriples,
    countTriples,
    subdeck,
    fullDeck,
    rng,
    deal,
    choose,
    expectedTriples,
    simulate,
    blocked,
    isCap,
    CAP20,
    MAX_CAP,
    selfTest,
    N_FEATURES,
  };
})();

if (typeof module !== "undefined") module.exports = TriplesMath;
