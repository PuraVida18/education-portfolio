/*
 * Topo-Logic puzzle campaign.
 *
 * Types:
 *   derive  — prove `target` from `given` (on X) and optionally `givenY` on Y = operator(X).
 *             Targets are space-qualified: "X:T0", "Y:~Connected".
 *   refute  — the claim  given ⇒ target  is false: pick a library space that shows it.
 *   missing — given ⇏ target: add one property that makes it provable.
 *
 * `expectedPar` (derive only) is checked by the linter against the exact BFS par,
 * so a change to the knowledge base can't silently break a puzzle.
 * Kept as a JS file (not JSON) so the page also works when opened from file://.
 */
window.TOPO_PUZZLES = [
  /* ---------- Chapter 1: Chains ---------- */
  {
    id: "c1-ladder",
    chapter: "1 · Chains",
    title: "Down the separation ladder",
    type: "derive",
    given: ["T4"],
    target: "X:T0",
    expectedPar: 4,
    intro:
      "The separation axioms form a ladder: each one says points (or closed sets) can be pulled apart by open sets, and higher rungs are stronger. Starting from T4, climb all the way down to T0. Click a highlighted theorem in the list or on the graph to apply it.",
    outro: "Every rung implies the one below it, so a T4 space automatically enjoys T3, T2, T1 and T0.",
  },
  {
    id: "c2-metric",
    chapter: "1 · Chains",
    title: "Metric spaces separate points",
    type: "derive",
    given: ["Metrizable"],
    target: "X:T1",
    expectedPar: 4,
    intro:
      "A metric lets you put tiny disjoint balls around distinct points. Show that a metrizable space is T1, using only the theorems in the library.",
    outro: "Some steps feel like overkill (a direct ball argument gives T2 at once), but chaining general theorems is exactly how the Analysis engine reasons.",
  },

  /* ---------- Chapter 2: AND gates ---------- */
  {
    id: "c3-compact-t2",
    chapter: "2 · AND gates",
    title: "Compact Hausdorff spaces are T3",
    type: "derive",
    given: ["Compact", "T2"],
    target: "X:T3",
    expectedPar: 3,
    intro:
      "Some theorems need <em>two</em> hypotheses at once. On the graph they appear as an AND junction: every input must be known before the arrow fires.",
    outro: "Compactness lets you upgrade “separate points” to “separate a point from a closed set”. That trick shows up again and again.",
  },
  {
    id: "c4-separable-metric",
    chapter: "2 · AND gates",
    title: "Separable metric spaces are Lindelöf",
    type: "derive",
    given: ["Metrizable", "Separable"],
    target: "X:Lindelof",
    expectedPar: 2,
    intro: "Lindelöf: every open cover has a countable subcover. Get there from a separable metric space.",
    outro: "For metric spaces, separable, second countable and Lindelöf all turn out to be equivalent.",
  },
  {
    id: "c5-urysohn",
    chapter: "2 · AND gates",
    title: "A shortcut through Urysohn",
    type: "derive",
    given: ["Regular", "T0", "SecondCountable"],
    target: "X:T4",
    expectedPar: 2,
    intro:
      "There's a long way and a short way to prove this one. Can you match par? (Think about which big-name theorem these three hypotheses are made for.)",
    outro: "Urysohn's metrization theorem turns three modest hypotheses into a full metric, and with it every separation axiom at once.",
  },

  /* ---------- Chapter 3: Contrapositives ---------- */
  {
    id: "c6-not-t1",
    chapter: "3 · Contrapositives",
    title: "Failing at the bottom",
    type: "derive",
    given: ["~T1"],
    target: "X:~Metrizable",
    expectedPar: 4,
    intro:
      "If A ⇒ B, then <strong>not B ⇒ not A</strong>. The engine uses this automatically (modus tollens). Here X is <em>not</em> T1. Show it can't be metrizable.",
    outro: "Contrapositives are how you <em>rule out</em> properties. They're the backbone of every “this space is not …” argument.",
  },
  {
    id: "c7-not-compact",
    chapter: "3 · Contrapositives",
    title: "Too big to be compact",
    type: "derive",
    given: ["Metrizable", "~SecondCountable"],
    target: "X:~Compact",
    expectedPar: 2,
    intro:
      "X is metrizable but <em>not</em> second countable (think of an uncountable discrete space). Prove X is not compact.",
    outro: "So compact metric spaces are always second countable. That's why they're so tame.",
  },

  /* ---------- Chapter 4: Operators ---------- */
  {
    id: "c8-closed-subspace",
    chapter: "4 · Operators",
    title: "Closed pieces of compact Hausdorff spaces",
    type: "derive",
    given: ["Compact", "T2"],
    operator: "ClosedSubspace",
    target: "Y:Normal",
    expectedPar: 2,
    intro:
      "Now there are two spaces: X, and Y, a <strong>closed subspace</strong> of X. Theorems marked “OF” transfer properties from X to Y. Prove Y is normal. There are two different routes!",
    outro: "You can transfer first and then reason in Y, or reason in X first and then transfer. Both are valid, but they may differ in length.",
  },
  {
    id: "c9-image",
    chapter: "4 · Operators",
    title: "Images of path-connected spaces",
    type: "derive",
    given: ["PathConnected"],
    operator: "ContinuousImage",
    target: "Y:Connected",
    expectedPar: 2,
    intro: "Y = f(X) for a continuous map f, and X is path-connected. Show Y is connected.",
    outro: "Continuous maps can glue and squash, but never tear. Connectedness survives.",
  },
  {
    id: "c10-pullback",
    chapter: "4 · Operators",
    title: "Disconnection travels backwards",
    type: "derive",
    given: [],
    givenY: ["~Connected"],
    operator: "ContinuousImage",
    target: "X:~PathConnected",
    expectedPar: 2,
    intro:
      "This time we know something about the <em>image</em>: Y = f(X) is <strong>not</strong> connected. Contrapose a transfer theorem to learn something about X.",
    outro: "If the image is disconnected, the original space must have been disconnected too. That's the contrapositive of “continuous images of connected spaces are connected”.",
  },

  /* ---------- Chapter 5: Counterexamples ---------- */
  {
    id: "r1-connected",
    chapter: "5 · Counterexamples",
    title: "Connected but not path-connected",
    type: "refute",
    given: ["Connected"],
    target: "PathConnected",
    intro:
      "Path-connected ⇒ connected is a theorem. Is the converse true? <strong>Pick a space from the library that breaks it.</strong>",
    outro: "In the ordered square, nothing can travel continuously from one vertical “strand” to the next, yet the space can't be split into two open pieces. ℝ_K works too: it is connected, but no path can reach 0 from the positive side.",
  },
  {
    id: "r2-sorgenfrey",
    chapter: "5 · Counterexamples",
    title: "Lindelöf is not second countable",
    type: "refute",
    given: ["Lindelof"],
    target: "SecondCountable",
    intro: "For metric spaces, Lindelöf ⇔ second countable. Find a (non-metrizable) space where Lindelöf does <em>not</em> give second countability.",
    outro: "The Sorgenfrey line needs a separate basic open set [x, x + ε) for every point x, so no countable base exists, yet every open cover still has a countable subcover. Compact examples work too: ℝ with the cofinite topology and the ordered square are compact, hence Lindelöf, but not second countable.",
  },
  {
    id: "r3-compact-not-t2",
    chapter: "5 · Counterexamples",
    title: "Compact without Hausdorff",
    type: "refute",
    given: ["Compact"],
    target: "T2",
    intro: "Compact Hausdorff spaces are wonderfully well behaved. Show that compactness alone doesn't give Hausdorff.",
    outro: "In the cofinite (or Zariski) topology any two nonempty open sets intersect, so no two points can be separated.",
  },
  {
    id: "r4-t2-not-regular",
    chapter: "5 · Counterexamples",
    title: "Hausdorff but not regular",
    type: "refute",
    given: ["T2"],
    target: "Regular",
    intro: "Separating points doesn't always let you separate a point from a closed set. Find the space that shows it.",
    outro: "In ℝ_K the set K = {1/n} is closed, but every neighbourhood of 0 crowds against it.",
  },
  {
    id: "r5-t3-not-t4",
    chapter: "5 · Counterexamples",
    title: "Regular but not normal",
    type: "refute",
    given: ["T3"],
    target: "Normal",
    intro: "One more rung: T3 ⇏ T4. Which library space breaks it?",
    outro: "The Moore plane's x-axis carries uncountably many points that can't all be separated at once. (Fittingly, it's also not Lindelöf. Can you see why it couldn't be?)",
  },

  /* ---------- Chapter 6: Missing hypotheses ---------- */
  {
    id: "m1-compact-normal",
    chapter: "6 · Missing hypotheses",
    title: "Rescue the theorem: compact ⇒ normal",
    type: "missing",
    given: ["Compact"],
    target: "Normal",
    intro: "“Compact spaces are normal” is <strong>false</strong> as stated. Add <em>one</em> property to the hypothesis to make it a theorem.",
    outro: "Classic fix: Hausdorff. (Regular works too, via Lindelöf.) Notice how much heavy lifting compactness does once a little separation is present.",
  },
  {
    id: "m2-path",
    chapter: "6 · Missing hypotheses",
    title: "Rescue the theorem: connected ⇒ path-connected",
    type: "missing",
    given: ["Connected"],
    target: "PathConnected",
    intro: "You've seen this implication fail. Which single extra property makes it true?",
    outro: "Locally path-connected + connected ⇒ path-connected. That's why connected open subsets of ℝⁿ are path-connected.",
  },
  {
    id: "m3-lindelof",
    chapter: "6 · Missing hypotheses",
    title: "Rescue the theorem: Lindelöf ⇒ second countable",
    type: "missing",
    given: ["Lindelof"],
    target: "SecondCountable",
    intro: "The Sorgenfrey line broke this one. What extra hypothesis repairs it?",
    outro: "With a metric, the countable subcovers of “all balls of radius 1/n” build a countable base.",
  },

  /* ---------- Chapter 7: Boss ---------- */
  {
    id: "b1-boss",
    chapter: "7 · Boss",
    title: "Every subspace is metrizable",
    type: "derive",
    given: ["Compact", "T2", "SecondCountable"],
    operator: "Subspace",
    target: "Y:Metrizable",
    expectedPar: 5,
    intro:
      "X is compact, Hausdorff and second countable, and Y is <em>any</em> subspace of X. Prove Y is metrizable. Plan your route: should you reason in X or in Y?",
    outro: "Compact Hausdorff + second countable ⇒ metrizable, and subspaces of metric spaces are metric. So such an X can live inside the Hilbert cube.",
  },
  {
    id: "b2-boss",
    chapter: "7 · Boss",
    title: "Regular but not normal can't be compact",
    type: "derive",
    given: ["Regular", "~Normal"],
    target: "X:~Compact",
    expectedPar: 2,
    intro: "X is regular but not normal (like the Moore plane). Prove X can't be compact.",
    outro: "This one needed a theorem you may not have used yet: regular + Lindelöf ⇒ normal.",
  },
];
