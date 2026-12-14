/*
 * Arrrtomata — the chapter quizzes (review notes F026, F052). The rules are in quiz.js, the
 * screen in quizmode.js. A chapter with a quiz has `quiz: true` in chapters.js.
 * Item text: quiz.<chapter>.q.<i> in the strings (see quiz.js).
 */
const ArghQuizzes = (() => {
  /** A map over {r, b}: islands [id, x, y, treasure, name?] (name '' = unnamed; no name = its id), routes 'A r B' ('A ε B': a sea current); frames [{ label, islands }]: a labeled box around each piece. */
  const map = (start, islands, routes, frames) => ({
    alphabet: ['r', 'b'], start, ...(frames ? { frames } : {}),
    islands: islands.map(([id, x, y, treasure, name]) => ({ id, x, y, treasure: !!treasure, name: name === undefined ? id : name })),
    routes: routes.map((r) => { const [from, color, to] = r.split(' '); return { from, color: color === 'ε' ? null : color, to }; }),
  });
  const unnamed = (m) => ({ ...m, islands: m.islands.map((i) => ({ ...i, name: '' })) });

  // Chapter 3: a 3-island map, a partial one, and a small partial one to complete.
  const M3 = map('A', [['A', 150, 190], ['B', 330, 190], ['C', 510, 190, true]], ['A r B', 'A b A', 'B r C', 'B b A', 'C r C', 'C b B']);
  const P3 = map('A', [['A', 150, 190], ['B', 330, 190], ['C', 510, 190, true]], ['A r B', 'B b A', 'B r C']);
  const RB = map('A', [['A', 200, 190, true], ['B', 440, 190]], ['A r B', 'B b A']);
  // Two treasure islands (F106): a winning voyage of length 3 may end on either.
  const TWO_T = map('A', [['A', 130, 190], ['B', 320, 90, true], ['C', 320, 290, true], ['D', 510, 190]], ['A r B', 'A b C', 'B r D', 'B b A', 'C r C', 'C b D', 'D r D', 'D b B']);
  // Chapter 4: unnamed maps. "Ends with rb" without its treasure, and without one route; "odd number of b's" without a start.
  const ENDS_RB = (treasure, routes) => unnamed(map('N', [['N', 140, 240], ['R', 320, 120], ['T', 500, 240, treasure]], routes));
  const ALL_RB = ['N b N', 'N r R', 'R r R', 'R b T', 'T r R', 'T b N'];
  // The last two parrots differ (F109): two treasure islands to find, numbered, not named.
  const LAST_DIFFER = map('S', [['S', 100, 190, false, '1'], ['P', 290, 90, false, '2'], ['Q', 290, 290, false, '3'], ['X', 500, 90, false, '4'], ['Y', 500, 290, false, '5']],
    ['S r P', 'S b Q', 'P r P', 'P b Y', 'Q r X', 'Q b Q', 'X r P', 'X b Y', 'Y r X', 'Y b Q']);
  const ODD_B = unnamed(map(null, [['E', 220, 190], ['O', 420, 190, true]], ['E r E', 'O r O', 'E b O', 'O b E']));
  const CONTAINS_RB = unnamed(map('S', [['S', 140, 190], ['R', 320, 190], ['T', 500, 190, true]], ['S b S', 'S r R', 'R r R', 'R b T', 'T r T', 'T b T']));
  // Chapter 5: pairs of maps to tell apart.
  const ENDS_R = map('A', [['A', 170, 190], ['B', 430, 190, true]], ['A r B', 'A b A', 'B r B', 'B b A']);
  const HAS_R = map('X', [['X', 170, 190], ['Y', 430, 190, true]], ['X b X', 'X r Y', 'Y r Y', 'Y b Y']);
  const EVEN_R = map('E', [['E', 200, 190, true], ['O', 440, 190]], ['E r O', 'O r E', 'E b E', 'O b O']);
  const EVEN_R_BUG = map('E', [['E', 150, 190, true], ['O', 330, 190], ['X', 510, 190, true]], ['E r O', 'O r X', 'X r E', 'E b E', 'O b O', 'X b X']);
  const ENDS_B = map('A', [['A', 170, 190], ['B', 430, 190, true]], ['A b B', 'A r A', 'B b B', 'B r A']);
  const STARTS_B = map('S', [['S', 150, 190], ['Y', 400, 110, true], ['N', 400, 290]], ['S b Y', 'S r N', 'Y r Y', 'Y b Y', 'N r N', 'N b N']);
  const ENDS_R_EXTRA = map('A', [['A', 170, 150], ['B', 430, 150, true], ['X', 300, 310, true]], ['A r B', 'A b A', 'B r B', 'B b A', 'X r B', 'X b A']);
  // Chapter 6: "ends with r" and "even length", islands named so that pairs can be read.
  const EVEN_LEN = map('X', [['X', 170, 190, true], ['Y', 430, 190]], ['X r Y', 'X b Y', 'Y r X', 'Y b X']);
  // Chapter 7: clone maps (NFAs). "The second parrot from the end is red"; a partial one; currents.
  const MERGE_BACK = map('A', [['A', 150, 190], ['B', 330, 190], ['C', 510, 190, true]], ['A r A', 'A b A', 'A r B', 'B b B', 'B r C', 'C b A']); // F125: clones merge again
  const SECOND_R = map('A', [['A', 150, 190], ['B', 330, 190], ['C', 510, 190, true]], ['A r A', 'A b A', 'A r B', 'B r C', 'B b C']);
  const PARTIAL_N = map('A', [['A', 150, 190], ['B', 330, 190], ['C', 510, 190, true]], ['A r A', 'A r B', 'B b C']);
  const CHAIN = map('A', [['A', 140, 140], ['B', 320, 140], ['C', 500, 140], ['D', 320, 300, true]], ['A b A', 'A ε B', 'B ε C', 'C r D', 'D b A']);
  const AFTER = map('A', [['A', 140, 190], ['B', 320, 90], ['C', 320, 290], ['T', 500, 190, true]], ['A b B', 'B b T', 'A r C', 'C r C', 'C ε T']);
  const DELTA = map('A', [['A', 170, 190], ['B', 420, 110], ['C', 420, 280, true]], ['A r A', 'A r B', 'A ε C', 'B b A', 'C b B']);
  const RBR = unnamed(map('S', [['S', 110, 190], ['X', 250, 190], ['Y', 390, 190], ['T', 530, 190, true]], ['S r S', 'S b S', 'S r X', 'X b Y', 'Y r T', 'T r T', 'T b T']));
  // Chapter 8: one ship for the whole fleet. "Contains rr" as a clone map; a start with currents.
  const HAS_RR = map('A', [['A', 150, 190], ['B', 330, 190], ['C', 510, 190, true]], ['A r A', 'A b A', 'A r B', 'B r C', 'C r C', 'C b C']);
  const START_SET = map('A', [['A', 140, 190], ['B', 320, 110], ['C', 320, 290], ['D', 500, 190, true]], ['A ε B', 'B ε D', 'C ε A', 'A r C', 'C r B', 'D b D']);
  // Chapter 9: gluing. L (ends with r) before K (even length); L = (rr)*b and its star, right and wrong;
  // the concatenation in general (for the proof); "starts with rb" to reverse; L* ∪ K* for L = {rb}, K = {b}.
  const GLUE_L = map('A', [['A', 130, 190], ['B', 270, 190, true]], ['A r B', 'A b A', 'B r B', 'B b A']);
  const GLUE_K = map('X', [['X', 130, 190, true], ['Y', 270, 190]], ['X r Y', 'X b Y', 'Y r X', 'Y b X']);
  const GLUED = map('A', [['A', 100, 190], ['B', 240, 190], ['X', 400, 190, true], ['Y', 540, 190]],
    ['A r B', 'A b A', 'B r B', 'B b A', 'B ε X', 'X r Y', 'X b Y', 'Y r X', 'Y b X'], [{ label: 'L', islands: ['A', 'B'] }, { label: 'K', islands: ['X', 'Y'] }]);
  const RRB = map('A', [['A', 200, 190], ['C', 200, 330], ['B', 420, 190, true]], ['A r C', 'C r A', 'A b B']);
  const RRB_STAR = map('S', [['S', 80, 190, true], ['A', 250, 190], ['C', 250, 330], ['B', 470, 190, true]], ['S ε A', 'A r C', 'C r A', 'A b B', 'B ε A']);
  const RRB_WRONG = map('A', [['A', 200, 190, true], ['C', 200, 330], ['B', 420, 190, true]], ['A r C', 'C r A', 'A b B', 'B ε A']);
  const REPLACE_LOOP = map('p', [['p', 170, 190, false, 'p'], ['q', 450, 190, false, 'q']], ['p r p', 'p b q', 'q r q', 'q b p']); // replace q: a new loop on p
  const UNION_L = map('A', [['A', 130, 190, true], ['B', 300, 190]], ['A r B', 'B b A']); // (rb)*: a route back into its start
  const UNION_K = map('X', [['X', 130, 190], ['Y', 300, 190, true]], ['X b X', 'X r Y']); // b*r
  const UNION_SOL = map('H', [['H', 70, 190], ['A', 200, 100, true], ['B', 360, 100], ['X', 200, 290], ['Y', 360, 290, true]], ['H ε A', 'H ε X', 'A r B', 'B b A', 'X b X', 'X r Y']);
  // Chapter 10: a partial DFA for (rb ∪ br)*; two expressions that differ only on ε.
  const RB_BR = unnamed(map('A', [['A', 170, 190, true], ['B', 430, 80], ['C', 430, 300]], ['A r B', 'B b A', 'A b C', 'C r A']));
  const R_STAR_B = map('E', [['E', 200, 190, true], ['N', 440, 190]], ['E r N', 'E b E', 'N r N', 'N b E']);
  const ENDS_WITH_B = map('X', [['X', 200, 190], ['Y', 440, 190, true]], ['X r X', 'X b Y', 'Y b Y', 'Y r X']);
  // Chapter 11: "ends with rbr" with two islands doubled (A ≡ E, B ≡ F), and copies started on A and on B.
  const RBR_ROUTES = ['A r B', 'A b E', 'E r F', 'E b A', 'B r F', 'B b C', 'F r B', 'F b C', 'C r D', 'C b E', 'D r F', 'D b C'];
  const RBR6_ISLANDS = [['A', 90, 190], ['B', 250, 80], ['C', 420, 80], ['D', 560, 190, true], ['E', 250, 300], ['F', 420, 300]];
  const RBR6 = map('A', RBR6_ISLANDS, RBR_ROUTES);
  const RBR6_FROM_B = map('B', RBR6_ISLANDS, RBR_ROUTES);
  const L_OR_K_STAR = map('S', [['S', 150, 190, true], ['R', 330, 110], ['P', 510, 110, true], ['B', 330, 290, true]], ['S r R', 'R b P', 'P r R', 'S b B', 'B b B']);

  return [
  {
    // 2. The Parrots' Words: words, ε, length and powers, languages, and the operations on them.
    chapter: 'parrot-words',
    alphabet: ['r', 'b'],
    items: [
      { type: 'number', answer: 8 },                                          // words of length 3
      { type: 'pick', options: ['ε', 'b', 'rbr', 'rrr', 'brb'], answers: [0, 1, 2] }, // even number of r's
      { type: 'choose', options: 4, answer: 1 },                              // ∅ and {ε}
      { type: 'pick', options: ['ε', 'b', 'br', 'rb', 'g'], answers: [0, 1, 2] }, // complement of "starts with r"
      { type: 'number', answer: 3 },                                          // |LK| with ε in L
      { type: 'voyage', want: [{ set: 'r(r∪b)*' }, { set: '(r∪b)*rb' }] }, // a word of L ∩ K (F096: any length)
      { type: 'choose', options: ['ε', 'rrb', 'rbr', 'brr'], answer: 3 },     // not in {r, rb}*
      { type: 'match', left: ['∅*', '{r}*', '{r, b}²', '{ε}{rb}'], right: 4, answer: [1, 3, 2, 0] },
    ],
  },
  {
    // 3. First Voyages: running a DFA, ε, complete and partial maps, the 5-tuple.
    chapter: 'first-voyages',
    alphabet: ['r', 'b'],
    items: [
      { type: 'point', what: 'island', endOf: 'rbbr', map: M3 },
      { type: 'voyage', want: [{ on: 'map', wins: true }], shortest: true, show: 'map', map: M3 },
      { type: 'choose', options: 4, answer: 0 },                              // ε and a start without treasure
      { type: 'number', answer: 6 },                                          // routes of a complete map
      { type: 'pick', options: ['b', 'rb', 'rrr', 'rbrr', 'rr'], answers: [0, 2], show: 'map', map: P3 }, // lost at sea
      { type: 'draw', kind: 'dfa', requireComplete: true, target: { map: RB }, show: 'map', map: RB }, // complete a partial map
      { type: 'match', left: ['Q', 'Σ', 'δ', 'q₀', 'F'], right: 5, answer: [3, 0, 4, 1, 2], show: 'map', map: M3 },
      { type: 'voyage', want: [{ on: 'map', wins: true }, { set: '(r∪b)(r∪b)(r∪b)' }], show: 'map', map: TWO_T }, // F106: a win of length 3, two treasure islands
    ],
  },
  {
    // 4. Drawing Treasure Maps: designing DFAs; reading a design from an unnamed map.
    chapter: 'drawing-charts',
    alphabet: ['r', 'b'],
    items: [
      { type: 'draw', kind: 'dfa', target: { regex: 'b*(rb*rb*rb*)*' } },     // number of r's divisible by 3
      { type: 'draw', kind: 'dfa', target: { regex: '(b∪rb)*' } },            // every r followed by b
      { type: 'draw', kind: 'dfa', target: { regex: '(r∪b)*rr(r∪b)*' } },     // contains rr
      { type: 'point', what: 'island', answers: ['T'], map: ENDS_RB(false, ALL_RB) },                              // where the treasure goes
      { type: 'pick', options: ['1', '2', '3', '4', '5'], answers: [3, 4], ordered: true, show: 'map', map: LAST_DIFFER }, // F109: every treasure island
      { type: 'point', what: 'island', answers: ['E'], map: ODD_B },                                               // the missing start
      { type: 'draw', kind: 'dfa', target: { regex: '(r∪b)((r∪b)(r∪b))*b' } }, // even length and ends with b
      { type: 'choose', options: 4, answer: 1, show: 'map', map: CONTAINS_RB }, // which language this map wins
    ],
  },
  {
    // 5. Spot the Difference: distinguishing voyages, shortest first, what proves (non-)equivalence.
    chapter: 'spot-difference',
    alphabet: ['r', 'b'],
    items: [
      { type: 'voyage', want: [{ differ: ['map', 'other'] }], show: ['map', 'other'], map: ENDS_R, other: HAS_R },
      { type: 'voyage', want: [{ differ: ['map', 'other'] }], shortest: true, show: ['map', 'other'], map: EVEN_R, other: EVEN_R_BUG },
      { type: 'choose', options: 4, answer: 1 },                              // agreeing up to length 5
      { type: 'pick', options: ['b', 'rb', 'br', 'bb', 'rr'], answers: [1, 2], show: ['map', 'other'], map: ENDS_B, other: STARTS_B },
      { type: 'choose', options: 4, answer: 0 },                              // what proves "not equivalent"
      { type: 'order', steps: ['r', 'b', 'rr', 'br', 'bb', 'rrb'] },          // shortlex, r before b
      { type: 'choose', options: 4, answer: 0, show: ['map', 'other'], map: ENDS_R, other: ENDS_R_EXTRA }, // an island no voyage reaches
      { type: 'choose', options: ['2ⁿ', '2ⁿ⁺¹ − 1', 'n²', '2n + 1'], answer: 1 }, // voyages of length at most n
    ],
  },
  {
    // 6. Two Captains: complement, product, and the set operations.
    chapter: 'two-captains',
    alphabet: ['r', 'b'],
    items: [
      { type: 'draw', kind: 'dfa', target: { combine: 'not', charts: [CONTAINS_RB] }, show: 'map', map: CONTAINS_RB, construction: true },
      { type: 'draw', kind: 'dfa', target: { combine: 'and', charts: [ENDS_R, EVEN_LEN] }, show: ['map', 'other'], map: ENDS_R, other: EVEN_LEN, construction: true },
      { type: 'define', parts: [3, 3, 3, 4], answer: [0, 0, 0, 0], construction: true }, // the product map for L ∪ K (Define it, F121)
      { type: 'number', answer: 4, show: ['map', 'other'], map: CONTAINS_RB, other: ENDS_R }, // F120: reachable pairs of a 3 × 2 product
      { type: 'choose', options: 4, answer: 0 },                              // swapping treasure on a partial map
      { type: 'match', left: ['L ∩ K', 'L ∪ K', 'L \\ K', 'L △ K'], right: 4, answer: [3, 0, 1, 2] },
      { type: 'formula', symbols: ['L', 'K', '∩', 'ᶜ', '(', ')'], answer: '(Lᶜ∩Kᶜ)ᶜ' },
      { type: 'choose', options: ['(B, Y)', '(A, Y)', '(A, X)', '(B, X)'], answer: 2, show: ['map', 'other'], map: ENDS_R, other: EVEN_LEN },
    ],
  },
  {
    // 7. The Cloning Machine: running an NFA (the fleet), lost clones, currents, the 5-tuple.
    chapter: 'cloning-machine',
    alphabet: ['r', 'b'],
    items: [
      { type: 'pick', kind: 'nfa', options: ['A', 'B', 'C'], answers: [0, 1], ordered: true, show: 'map', map: MERGE_BACK }, // the fleet after rbbrb (F125)
      { type: 'voyage', kind: 'nfa', want: [{ on: 'map', ends: 'A' }, { on: 'map', ends: 'B' }, { on: 'map', ends: 'C' }], shortest: true, show: 'map', map: SECOND_R }, // a clone on every island
      { type: 'pick', kind: 'nfa', options: ['b', 'rb', 'rr', 'rbb', 'rbr'], answers: [0, 3, 4], show: 'map', map: PARTIAL_N }, // every clone lost
      { type: 'draw', kind: 'nfa', target: { regex: '(r∪b)*rbr(r∪b)*' }, maxIslands: 4, solution: RBR, construction: true }, // contains rbr
      { type: 'pick', kind: 'nfa', options: ['A', 'B', 'C', 'D'], answers: [0, 1, 2], show: 'map', map: CHAIN }, // before any parrot
      { type: 'voyage', kind: 'nfa', want: [{ on: 'map', wins: true }], shortest: true, show: 'map', map: AFTER }, // a current after a parrot
      { type: 'choose', options: 4, answer: 0 },                              // when a clone map loses
      { type: 'match', kind: 'nfa', left: ['δ(A, r)', 'δ(B, b)', 'δ(B, r)', 'δ(A, ε)'], right: ['∅', '{C}', '{A, B}', '{A}'], answer: [2, 3, 0, 1], show: 'map', map: DELTA },
    ],
  },
  {
    // 8. Cloning Banned!: the subset construction, its start, ∅, size, and the theorem.
    chapter: 'one-ship',
    alphabet: ['r', 'b'],
    items: [
      { type: 'draw', kind: 'dfa', target: { map: HAS_RR }, show: 'map', map: HAS_RR, construction: true }, // one ship for this fleet
      { type: 'number', answer: 16 },                                         // F127: 4th from the end, 2⁴ sets
      { type: 'choose', kind: 'nfa', options: ['{B, C}', '{A, B, C, D}', '{A, B, C}', '{C}'], answer: 1, show: 'map', map: START_SET }, // F128: one route, then the currents
      { type: 'choose', kind: 'nfa', options: ['{A}', '{A, B}', '{A, B, D}', '{A, B, C, D}'], answer: 2, show: 'map', map: START_SET }, // the start: follow the currents
      { type: 'define', parts: [3, 3, 3, 3], answer: [0, 0, 0, 0], construction: true }, // the subset construction, close wrong options
      { type: 'choose', options: ['n', 'n²', '2ⁿ', 'n!'], answer: 2 },        // at most how many islands
      { type: 'choose', options: 4, answer: 0 },                              // when ∅ is an island
      { type: 'choose', options: 4, answer: 0 },                              // the theorem
    ],
  },
  {
    // 9. Gluing Maps: concatenation and star, a wrong construction, identities, the star proof, sizes, union.
    chapter: 'gluing-maps',
    alphabet: ['r', 'b'],
    items: [
      { type: 'draw', kind: 'nfa', target: { regex: '(r∪b)*r((r∪b)(r∪b))*' }, solution: GLUED, show: ['map', 'other'], map: GLUE_L, other: GLUE_K, construction: true }, // LK
      { type: 'draw', kind: 'nfa', target: { regex: '((rr)*b)*' }, solution: RRB_STAR, show: 'map', map: RRB, construction: true }, // L*
      { type: 'voyage', kind: 'nfa', want: [{ on: 'other', wins: true }, { on: 'solution', wins: false }], show: ['map', 'other'], map: RRB, other: RRB_WRONG, solution: RRB_STAR }, // the wrong star
      { type: 'pick', options: ['∅* = {ε}', 'L∅ = ∅', '(L*)* = L*', '(LK)* = L*K*', 'LK = KL', 'If L is finite, then L* is finite'], answers: [0, 1, 2] },
      { type: 'order', steps: 5, wrong: 2 },                                  // the star proof (⊆); Prove the Concatenation teaches concatenation
      { type: 'match', left: ['L₁ ∪ L₂', 'L₁L₂', 'L₁*'], right: ['m · n', 'm + n + 1', 'm + 1', 'm + n'], answer: [1, 3, 2] },
      { type: 'draw', kind: 'nfa', target: { regex: '(rb)*∪b*r' }, solution: UNION_SOL, show: ['map', 'other'], map: UNION_L, other: UNION_K }, // L ∪ K: needs a new start
      { type: 'voyage', want: [{ set: '(rb∪b)*' }, { on: 'map', wins: false }], map: L_OR_K_STAR }, // in (L ∪ K)* and in (L* ∪ K*)ᶜ
    ],
  },
  {
    // 10. Regularrr Expressions: writing them, both directions of Kleene's theorem, precedence, identities.
    chapter: 'parrot-code',
    alphabet: ['r', 'b'],
    items: [
      { type: 'code', answer: 'r*b(r∪br*b)*' },                              // an odd number of b's
      { type: 'code', answer: '(rb∪br)*', map: RB_BR, construction: true },  // the expression of a DFA
      { type: 'draw', kind: 'nfa', target: { regex: '(rb∪b)*r' }, construction: true }, // the NFA of an expression
      { type: 'choose', options: ['(r(b*))∪r', '((rb)*)∪r', 'r(b*∪r)', '(rb)*∪r'], answer: 0 },      // precedence
      { type: 'choose', options: ['r∪br*b', 'br*b', 'r∪bb', '(r∪b)r*b'], answer: 0, show: 'map', map: REPLACE_LOOP }, // replace q: the case p = s (F147)
      { type: 'pick', options: ['(r*b*)*', '(r*∪b*)*', '(b*r)*b*', 'r*b*', '(rb)*', '(r∪b)(r∪b)*'], answers: [0, 1, 2] }, // ≡ (r∪b)*
      { type: 'voyage', want: [{ differ: ['map', 'other'] }], map: R_STAR_B, other: ENDS_WITH_B }, // (r*b)* vs (r∪b)*b
      { type: 'pick', options: ['(R∪S)* ≡ (R*S*)*', 'R(SR)* ≡ (RS)*R', 'R*R ≡ RR*', '(R∪S)* ≡ R*∪S*', 'R*S* ≡ S*R*'], answers: [0, 1, 2] },
    ],
  },
  {
    // 11. Merge the Islands: minimizing, equivalent states, distinguishing words, Myhill–Nerode.
    chapter: 'merge-islands',
    alphabet: ['r', 'b'],
    items: [
      { type: 'define', parts: [3, 3, 3, 3], answer: [0, 0, 0, 0], construction: true }, // the minimal DFA from the groups (F143)
      { type: 'pick', options: ['{A, E}', '{A, B}', '{B, F}', '{C, D}', '{E, F}', '{B, C}'], answers: [0, 2], show: 'map', map: RBR6 }, // equivalent states
      { type: 'voyage', want: [{ differ: ['map', 'other'] }], shortest: true, show: 'solution', map: RBR6, other: RBR6_FROM_B, solution: RBR6 }, // tell A and B apart
      { type: 'pick', options: ['ε', 'b', 'br', 'rr', 'rbr', 'bbr'], answers: [2, 4, 5] },          // ≡_L to r, L = contains rr
      { type: 'order', steps: 5, wrong: 2 },                                  // n-th from the end needs 2ⁿ states
      { type: 'choose', options: ['n', 'n + 1', '2ⁿ', 'infinitely many'], answer: 0 },  // r's divisible by n
      { type: 'choose', options: ['n', 'n + 1', 'n + 2', '2ⁿ'], answer: 2 },  // words of length exactly n
      { type: 'pick', options: 4, answers: [0, 1] },                          // true claims
    ],
  },
  {
    // 12. Impossible Treasure: which languages are regular, telling rⁱ apart, both proofs that rⁿbⁿ is not
    // regular, the pumping lemma's statement, closure arguments, and what a DFA with n states must accept.
    chapter: 'impossible-treasure',
    alphabet: ['r', 'b'],
    items: [
      { type: 'pick', options: ['{rⁿbⁿ : n ≤ 1000}', '{rⁱbʲ : i, j ≥ 0}', '{w : #r(w) − #b(w) is divisible by 3}', '{rⁿbⁿ : n ≥ 0}', '{w : #r(w) = #b(w)}', '{r^(n²) : n ≥ 0}', '{ww : w ∈ {r, b}*}'], answers: [0, 1, 2] },
      { type: 'choose', options: ['bⁱ', 'rbⁱ', 'b', 'bⁱ⁺ʲ'], answer: 0 },    // the suffix that tells rⁱ and rʲ apart
      { type: 'order', steps: 5, wrong: 2, construction: true },              // pumping: rⁿbⁿ is not regular (Proof Blocks)
      { type: 'choose', options: 4, answer: 0 },                              // the pumping lemma's quantifiers
      { type: 'number', answer: Infinity },                                   // pairwise distinguishable words for rⁿbⁿ
      { type: 'choose', options: 4, answer: 0 },                              // what that says
      { type: 'order', steps: 5, wrong: 2 },                                  // the proof, by pigeonhole (Proof Blocks)
      { type: 'pick', options: 5, answers: [0, 1] },                          // true claims
      { type: 'choose', options: 4, answer: 0 },                              // a closure argument
      { type: 'pick', options: 5, answers: [0, 1, 2] },                       // a DFA with n states
    ],
  },
];
})();

if (typeof module !== 'undefined') module.exports = ArghQuizzes;
