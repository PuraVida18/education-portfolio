/*
 * Arrrtomata — the campaign: chapters in order (data only; text is in strings/<lang>.js
 * under chapter.<id>.title / .story / .conceptTitle / .concept / .cs).
 *
 *   track       'main' (the main voyage) or 'academy' (Captain's Academy, optional, deeper)
 *   unlockAfter the chapter that must be finished first (null = open from the start)
 *   levels      level ids in playing order; an empty list means "coming soon"
 *   x, y        where the chapter's island sits on the chapter map (900 × 380 box)
 */
const ArghChapters = [
  { id: 'first-voyages', track: 'main', unlockAfter: null, x: 110, y: 120,
    levels: ['red-sky', 'predict-red-sky', 'twin-lagoons', 'narrow-straits', 'predict-straits', 'two-steps', 'label-memory'] },
  { id: 'drawing-charts', track: 'main', unlockAfter: 'first-voyages', x: 330, y: 80,
    levels: ['chart-last-red', 'differ-last-red', 'chart-captains-log', 'differ-lagoons', 'chart-three-lagoons'] },
  { id: 'cloning-machine', track: 'main', unlockAfter: 'drawing-charts', x: 560, y: 120,
    levels: ['cloning-machine', 'predict-clones', 'sea-currents', 'predict-currents', 'chart-cloning', 'differ-clones'] },
  { id: 'parrot-code', track: 'main', unlockAfter: 'cloning-machine', x: 790, y: 80,
    levels: ['code-concat', 'code-union', 'code-star', 'code-to-chart', 'code-lagoons', 'code-to-clones', 'code-current'] },

  { id: 'merge-islands', track: 'academy', unlockAfter: 'drawing-charts', x: 270, y: 290, levels: ['merge-even', 'merge-last-red', 'merge-six'] },
  { id: 'two-captains', track: 'academy', unlockAfter: 'drawing-charts', x: 420, y: 300, levels: ['captains-and', 'captains-or', 'captains-not'] },
  { id: 'one-ship', track: 'academy', unlockAfter: 'cloning-machine', x: 610, y: 290, levels: ['one-ship-bet', 'one-ship-current'] },
  { id: 'impossible-treasure', track: 'academy', unlockAfter: 'parrot-code', x: 800, y: 300, levels: ['hoard-small', 'hoard-endless'] },
];

if (typeof module !== 'undefined') module.exports = ArghChapters;
