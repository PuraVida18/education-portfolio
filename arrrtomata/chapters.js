/*
 * Arrrtomata — the campaign: chapters in order (data only; text is in strings/<lang>.js
 * under chapter.<id>.title / .story / .conceptTitle / .concept / .cs).
 *
 * The chapters follow the class notes (notes/automata-notes.en.md), one section each.
 *
 *   track       'main' (every chapter of the voyage; 'custom' is your own levels)
 *   unlockAfter the chapter that must be passed first (null = open from the start)
 *   levels      level ids in playing order; an empty list means "coming soon"
 *   challenges  the chapter's Captain's Academy challenges: optional, harder practice
 *   quiz        true when the chapter has a quiz (quizzes.js): passing it opens the next chapter;
 *               without one, finishing the chapter's levels does
 *   x, y        where the chapter's island sits on the chapter map (900 × 380 box)
 */
const ArghChapters = (() => {
  // Two rows of six, the voyage winding left to right, then back right to left.
  const X = [90, 234, 378, 522, 666, 810];
  const at = (i) => (i < 6 ? { x: X[i], y: 90 } : { x: X[11 - i], y: 270 });
  const list = [
    { id: 'harbor-gate', levels: ['welcome'] }, // §1 Why automata? The intro (the id is kept for saved progress)
    { id: 'parrot-words', quiz: true, levels: ['words-lesson', 'words-build', 'words-sort', 'words-all', 'words-mix', 'words-star', 'words-same'], challenges: ['words-count'] }, // §2 Words and languages
    { id: 'first-voyages', quiz: true, levels: ['voyages-lesson', 'predict-red-sky', 'empty-voyage', 'twin-lagoons', 'lost-lesson', 'predict-straits', 'sink', 'captains-table', 'table-draw', 'what-map-wants'], challenges: ['long-haul', 'rules-voyage'] }, // §3 DFAs
    { id: 'drawing-charts', quiz: true, levels: ['design-lesson', 'chart-last-red', 'chart-three-lagoons', 'chart-rr', 'chart-ends-rb', 'chart-owe-blue', 'prove-it'], challenges: ['chart-remainders', 'chart-captains-log', 'chart-apart'] }, // §4 Designing a DFA
    { id: 'spot-difference', quiz: true, levels: ['equiv-lesson', 'differ-last-red', 'differ-lagoons', 'differ-shortest', 'fix-map'], challenges: ['differ-deep', 'differ-twins'] }, // §5 Testing
    { id: 'two-captains', quiz: true, levels: ['complement-lesson', 'captains-swap', 'captains-not', 'product-lesson', 'pairs-sail', 'captains-and', 'captains-or', 'prove-product', 'pairs-same'], challenges: ['captains-minus', 'captains-xor'] }, // §6 Closure I
    { id: 'cloning-machine', quiz: true, levels: ['clones-lesson', 'cloning-machine', 'predict-clones', 'clones-sink', 'currents-lesson', 'sea-currents', 'predict-currents', 'chart-cloning'], challenges: ['differ-clones', 'chart-fourth', 'chart-echo'] }, // §7 NFAs
    { id: 'one-ship', quiz: true, levels: ['one-ship-lesson', 'one-ship-bet', 'one-ship-current', 'one-ship-explode'], challenges: ['match-pairs', 'explode-count', 'one-ship-big'] }, // §8 Subset construction
    { id: 'gluing-maps', quiz: true, levels: ['glue-lesson', 'glue-either', 'glue-concat', 'glue-star', 'prove-concat'], challenges: ['glue-shipwright', 'mirror-map'] }, // §9 Closure II
    { id: 'parrot-code', quiz: true, levels: ['code-lesson', 'code-read', 'code-concat', 'code-precedence', 'code-to-clones', 'code-lagoons', 'code-no-rr', 'code-maps', 'kleene-lesson'], challenges: ['code-to-chart', 'code-current', 'code-to-chart-2', 'code-even-even', 'code-tangle'] }, // §10 Regular expressions
    { id: 'merge-islands', quiz: true, levels: ['merge-lesson', 'twins', 'merge-last-red', 'merge-even', 'merge-six', 'witness-lesson', 'witness-rb', 'same-future'], challenges: ['witness-third'] }, // §11 Minimization
    { id: 'impossible-treasure', quiz: true, levels: ['same-island-lesson', 'hoard-small', 'separate-anbn', 'runs-out', 'pump-lesson', 'pump-anbn', 'map-can-tell', 'closure-trick', 'reg-or-not'], challenges: ['pump-squares', 'pump-ww', 'reg-tricky', 'pump-more-reds'] }, // §12 Limits
  ];
  return list.map((c, i) => ({ track: 'main', unlockAfter: i ? list[i - 1].id : null, challenges: [], ...c, ...at(i) }));
})();

if (typeof module !== 'undefined') module.exports = ArghChapters;
