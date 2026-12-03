/*
 * Arrrtomata — parrot colors and levels (structure only; all text is in strings/<lang>.js).
 *
 * Level format:
 *   {
 *     id,
 *     kind: 'dfa' | 'nfa',               // which rules the map follows (checked by Automaton.validate)
 *     requireComplete?: true,            // DFA only: every island has a route of every color
 *     goal: { type: 'sail',
 *             wordPattern? }             // optional rule for the word itself, as a regex
 *        or { type: 'build', target: { regex } | { accept: [...], reject: [...] },
 *             par?: { islands, routes },
 *             showRegex?: true },        // show the target regex to the player
 *        or { type: 'regex', answer: 'reference regex' }   // read the map, write its parrot code
 *        or { type: 'predict', ask: 'outcome' | 'fleet', rounds: ['rb', …] }  // predict each voyage
 *        or { type: 'differ', other: map }   // find a voyage that wins on exactly one of two maps
 *        or { type: 'merge' }                // merge islands that behave the same, down to the smallest chart
 *        or { type: 'impossible', letters }  // "as many reds as blues": no chart can do it
 *     A build target may also be { combine: 'and' | 'or' | 'not', charts: [...] } (shown as reference charts),
 *     and goal.labels: true asks for islands named by sets of the target chart's islands (subset construction).
 *     A sail goal may also list rules: [{ pattern }], regexes the word must match (text: level.<id>.rule.<i>),
 *     and tasks: ['win', 'nonEmpty', 'shortest', 'labelAll', …], a short quest done in order (see Goals.checkTask);
 *     a task can fork on the previous answer: { ifEmpty: 'nonEmpty', otherwise: 'shortest' }.
 *     textFrom?: 'level-id',             // borrow island names and clues from another level's text
 *     solutions: ['rb', …],              // sail levels: some winning words (used by the tests)
 *     map: { alphabet, islands, start, routes },  // see automaton.js; for build levels, the starting chart
 *     solution: { … },                   // build levels: a reference chart (used by the tests)
 *   }
 * Text for level <id> lives under these keys (see I18n.localizeLevel):
 *   level.<id>.title, .intro, .hints (array), .describe (build goal), .patternHint (sail rule),
 *   level.<id>.island.<islandId> (island name), level.<id>.note.<islandId> (designer clue).
 * Map coordinates are in a 640 × 380 box. Chapters (chapters.js) decide the order of levels.
 */
const ArghLevels = (() => {
  // Okabe–Ito colors (safe for color-blind players); every route also shows its letter.
  const PARROTS = {
    r: { hex: '#D55E00' },
    b: { hex: '#0072B2' },
    g: { hex: '#009E73' },
    y: { hex: '#E69F00' },
  };

  const LEVELS = [
    {
      id: 'red-sky',
      kind: 'dfa',
      requireComplete: true,
      goal: { type: 'sail' },
      solutions: ['r', 'br', 'rbr'],
      map: {
        alphabet: ['r', 'b'],
        start: 'H',
        islands: [
          { id: 'H', x: 190, y: 190, treasure: false },
          { id: 'C', x: 450, y: 190, treasure: true },
        ],
        routes: [
          { from: 'H', to: 'C', color: 'r' },
          { from: 'H', to: 'H', color: 'b' },
          { from: 'C', to: 'C', color: 'r' },
          { from: 'C', to: 'H', color: 'b' },
        ],
      },
    },
    {
      id: 'twin-lagoons',
      kind: 'dfa',
      requireComplete: true,
      // A two-task quest: first any win; then, if that was ε, another (non-empty) win, else the shortest win (ε).
      goal: { type: 'sail', tasks: ['win', { ifEmpty: 'nonEmpty', otherwise: 'shortest' }] },
      solutions: ['', 'rr', 'brbr', 'rbbr'],
      map: {
        alphabet: ['r', 'b'],
        start: 'E',
        islands: [
          { id: 'E', x: 190, y: 190, treasure: true },
          { id: 'W', x: 450, y: 190, treasure: false },
        ],
        routes: [
          { from: 'E', to: 'W', color: 'r' },
          { from: 'W', to: 'E', color: 'r' },
          { from: 'E', to: 'E', color: 'b' },
          { from: 'W', to: 'W', color: 'b' },
        ],
      },
    },
    {
      id: 'narrow-straits',
      kind: 'dfa',
      goal: { type: 'sail' },
      solutions: ['rb', 'rbrb'],
      map: {
        alphabet: ['r', 'b'],
        start: 'P',
        islands: [
          { id: 'P', x: 110, y: 190, treasure: false },
          { id: 'S', x: 320, y: 190, treasure: false },
          { id: 'G', x: 530, y: 190, treasure: true },
        ],
        routes: [
          { from: 'P', to: 'S', color: 'r' },
          { from: 'S', to: 'G', color: 'b' },
          { from: 'G', to: 'S', color: 'r' },
        ],
      },
    },
    {
      id: 'two-steps',
      kind: 'dfa',
      requireComplete: true,
      goal: { type: 'sail' },
      solutions: ['rb', 'brb', 'rrb', 'rbrb'],
      map: {
        alphabet: ['r', 'b'],
        start: 'A',
        islands: [
          { id: 'A', x: 110, y: 230, treasure: false },
          { id: 'B', x: 320, y: 230, treasure: false },
          { id: 'C', x: 530, y: 230, treasure: true },
        ],
        routes: [
          { from: 'A', to: 'B', color: 'r' },
          { from: 'A', to: 'A', color: 'b' },
          { from: 'B', to: 'B', color: 'r' },
          { from: 'B', to: 'C', color: 'b' },
          { from: 'C', to: 'B', color: 'r' },
          { from: 'C', to: 'A', color: 'b' },
        ],
      },
    },
    {
      id: 'cloning-machine',
      kind: 'nfa',
      goal: { type: 'sail' },
      solutions: ['rbb', 'rrr', 'brbr', 'rbbrrb'],
      map: {
        alphabet: ['r', 'b'],
        start: 'Q0',
        islands: [
          { id: 'Q0', x: 100, y: 200, treasure: false },
          { id: 'Q1', x: 270, y: 200, treasure: false },
          { id: 'Q2', x: 420, y: 200, treasure: false },
          { id: 'Q3', x: 560, y: 200, treasure: true },
        ],
        routes: [
          { from: 'Q0', to: 'Q0', color: 'r' },
          { from: 'Q0', to: 'Q0', color: 'b' },
          { from: 'Q0', to: 'Q1', color: 'r' },
          { from: 'Q1', to: 'Q2', color: 'r' },
          { from: 'Q1', to: 'Q2', color: 'b' },
          { from: 'Q2', to: 'Q3', color: 'r' },
          { from: 'Q2', to: 'Q3', color: 'b' },
        ],
      },
    },
    {
      id: 'sea-currents',
      kind: 'nfa',
      goal: { type: 'sail' },
      solutions: ['r', 'rbb', 'rgg'],
      map: {
        alphabet: ['r', 'b', 'g'],
        start: 'P',
        islands: [
          { id: 'P', x: 110, y: 190, treasure: false },
          { id: 'F', x: 300, y: 190, treasure: false },
          { id: 'B', x: 500, y: 90, treasure: true },
          { id: 'G', x: 500, y: 290, treasure: true },
        ],
        routes: [
          { from: 'P', to: 'F', color: 'r' },
          { from: 'F', to: 'B', color: null },
          { from: 'F', to: 'G', color: null },
          { from: 'B', to: 'B', color: 'b' },
          { from: 'G', to: 'G', color: 'g' },
        ],
      },
    },

    // ------------------------------------------------------------ chart (build) levels
    // goal.type 'build': `map` is the starting chart (parts marked fixed: true can't be changed),
    // goal.target is what the finished chart must accept: { regex } or { accept, reject }.
    // `solution` is a reference chart, checked by the tests.
    {
      id: 'chart-last-red',
      kind: 'dfa',
      goal: { type: 'build', target: { regex: '(r|b)*r' } },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 170, y: 190, treasure: false, fixed: true }],
        routes: [],
      },
      solution: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 170, y: 190, treasure: false }, { id: 'B', x: 430, y: 190, treasure: true }],
        routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'A', color: 'b' }, { from: 'B', to: 'B', color: 'r' }, { from: 'B', to: 'A', color: 'b' }],
      },
    },
    {
      id: 'chart-captains-log',
      kind: 'dfa',
      goal: {
        type: 'build',
        target: {
          accept: ['rb', 'rbrb', 'rbrbrb'],
          reject: ['', 'r', 'b', 'rr', 'bb', 'br', 'rbr', 'rbb', 'rrb', 'rbrr', 'rbbrb'],
        },
        par: { islands: 3, routes: 3 },
        
      },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 110, y: 190, treasure: false, fixed: true }],
        routes: [],
      },
      solution: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 110, y: 190, treasure: false }, { id: 'B', x: 320, y: 190, treasure: false }, { id: 'C', x: 530, y: 190, treasure: true }],
        routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: 'b' }, { from: 'C', to: 'B', color: 'r' }],
      },
    },
    {
      id: 'chart-three-lagoons',
      kind: 'dfa',
      requireComplete: true,
      goal: { type: 'build', target: { regex: 'b*(rb*rb*rb*)*' } },
      map: {
        alphabet: ['r', 'b'], start: 'Z',
        islands: [
          { id: 'Z', x: 150, y: 270, treasure: true, fixed: true },
          { id: 'O', x: 320, y: 90, treasure: false, fixed: true },
          { id: 'T', x: 490, y: 270, treasure: false, fixed: true },
        ],
        routes: [{ from: 'Z', to: 'O', color: 'r', fixed: true }],
      },
      solution: {
        alphabet: ['r', 'b'], start: 'Z',
        islands: [
          { id: 'Z', x: 150, y: 270, treasure: true },
          { id: 'O', x: 320, y: 90, treasure: false },
          { id: 'T', x: 490, y: 270, treasure: false },
        ],
        routes: [
          { from: 'Z', to: 'O', color: 'r' }, { from: 'O', to: 'T', color: 'r' }, { from: 'T', to: 'Z', color: 'r' },
          { from: 'Z', to: 'Z', color: 'b' }, { from: 'O', to: 'O', color: 'b' }, { from: 'T', to: 'T', color: 'b' },
        ],
      },
    },
    {
      id: 'chart-cloning',
      kind: 'nfa',
      goal: { type: 'build', target: { regex: '(r|b)*r(r|b)' }, par: { islands: 3, routes: 5 } },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 130, y: 190, treasure: false, fixed: true }],
        routes: [],
      },
      solution: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 130, y: 190, treasure: false }, { id: 'B', x: 320, y: 190, treasure: false }, { id: 'C', x: 510, y: 190, treasure: true }],
        routes: [
          { from: 'A', to: 'A', color: 'r' }, { from: 'A', to: 'A', color: 'b' }, { from: 'A', to: 'B', color: 'r' },
          { from: 'B', to: 'C', color: 'r' }, { from: 'B', to: 'C', color: 'b' },
        ],
      },
    },

    // ------------------------------------------------------------ parrot code (regex) levels
    // goal.type 'regex': show the map, the player writes a regex for the voyages that win.
    // goal.answer is a reference regex (used by the tests; any equivalent regex wins).
    {
      id: 'code-concat',
      kind: 'dfa',
      goal: { type: 'regex', answer: 'rb' },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 130, y: 190, treasure: false }, { id: 'B', x: 320, y: 190, treasure: false }, { id: 'C', x: 510, y: 190, treasure: true }],
        routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: 'b' }],
      },
    },
    {
      id: 'code-union',
      kind: 'dfa',
      goal: { type: 'regex', answer: 'rb|g' },
      map: {
        alphabet: ['r', 'b', 'g'], start: 'A',
        islands: [{ id: 'A', x: 130, y: 220, treasure: false }, { id: 'B', x: 320, y: 110, treasure: false }, { id: 'C', x: 510, y: 220, treasure: true }],
        routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: 'b' }, { from: 'A', to: 'C', color: 'g' }],
      },
    },
    {
      id: 'code-star',
      kind: 'dfa',
      goal: { type: 'regex', answer: 'b*r' },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 170, y: 210, treasure: false }, { id: 'B', x: 450, y: 210, treasure: true }],
        routes: [{ from: 'A', to: 'A', color: 'b' }, { from: 'A', to: 'B', color: 'r' }],
      },
    },
    {
      id: 'code-to-chart',
      kind: 'dfa',
      goal: { type: 'build', target: { regex: 'r(b|g)*' }, showRegex: true },
      map: {
        alphabet: ['r', 'b', 'g'], start: 'A',
        islands: [{ id: 'A', x: 150, y: 210, treasure: false, fixed: true }],
        routes: [],
      },
      solution: {
        alphabet: ['r', 'b', 'g'], start: 'A',
        islands: [{ id: 'A', x: 150, y: 210, treasure: false }, { id: 'B', x: 430, y: 210, treasure: true }],
        routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'B', color: 'b' }, { from: 'B', to: 'B', color: 'g' }],
      },
    },
    {
      id: 'code-lagoons',
      kind: 'dfa',
      goal: { type: 'regex', answer: '(b|rb*r)*' },
      map: {
        alphabet: ['r', 'b'], start: 'E',
        islands: [{ id: 'E', x: 190, y: 210, treasure: true }, { id: 'W', x: 450, y: 210, treasure: false }],
        routes: [
          { from: 'E', to: 'W', color: 'r' }, { from: 'W', to: 'E', color: 'r' },
          { from: 'E', to: 'E', color: 'b' }, { from: 'W', to: 'W', color: 'b' },
        ],
      },
    },
    {
      id: 'code-to-clones',
      kind: 'nfa',
      goal: { type: 'build', target: { regex: '(r|b)*rb' }, showRegex: true, par: { islands: 3, routes: 4 } },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 130, y: 210, treasure: false, fixed: true }],
        routes: [],
      },
      solution: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 130, y: 210, treasure: false }, { id: 'B', x: 320, y: 210, treasure: false }, { id: 'C', x: 510, y: 210, treasure: true }],
        routes: [{ from: 'A', to: 'A', color: 'r' }, { from: 'A', to: 'A', color: 'b' }, { from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: 'b' }],
      },
    },
    {
      id: 'code-current',
      kind: 'nfa',
      goal: { type: 'regex', answer: 'r*|bg*' },
      map: {
        alphabet: ['r', 'b', 'g'], start: 'P',
        islands: [{ id: 'P', x: 140, y: 200, treasure: false }, { id: 'R', x: 420, y: 100, treasure: true }, { id: 'G', x: 420, y: 300, treasure: true }],
        routes: [
          { from: 'P', to: 'R', color: null }, { from: 'R', to: 'R', color: 'r' },
          { from: 'P', to: 'G', color: 'b' }, { from: 'G', to: 'G', color: 'g' },
        ],
      },
    },
  ];

  // ------------------------------------------------------------ puzzles on maps you already know
  // They reuse another level's map (and its island names and clues, via textFrom).
  const byId = (id) => LEVELS.find((l) => l.id === id);
  const copy = (x) => JSON.parse(JSON.stringify(x));
  /** A copy of a level's map with some routes changed: remove [from, to, color], add {from, to, color}. */
  function variant(id, { remove = [], add = [] }) {
    const m = copy(byId(id).map);
    m.routes = m.routes.filter((r) => !remove.some(([f, t, c]) => r.from === f && r.to === t && r.color === c)).concat(add);
    return m;
  }

  LEVELS.push(
    // Predict the voyage: goal.rounds are the voyages; ask 'outcome' (DFA) or 'fleet' (where the clones end up).
    { id: 'predict-red-sky', kind: 'dfa', textFrom: 'red-sky', goal: { type: 'predict', ask: 'outcome', rounds: ['rb', 'brr', '', 'rbbr'] }, map: copy(byId('red-sky').map) },
    { id: 'predict-straits', kind: 'dfa', textFrom: 'narrow-straits', goal: { type: 'predict', ask: 'outcome', rounds: ['rbrb', 'rbb', 'br', 'rbr'] }, map: copy(byId('narrow-straits').map) },
    { id: 'predict-clones', kind: 'nfa', textFrom: 'cloning-machine', goal: { type: 'predict', ask: 'fleet', rounds: ['r', 'brr', 'rbb', 'rrbb'] }, map: copy(byId('cloning-machine').map) },
    { id: 'predict-currents', kind: 'nfa', textFrom: 'sea-currents', goal: { type: 'predict', ask: 'fleet', rounds: ['', 'r', 'rbb', 'rbg'] }, map: copy(byId('sea-currents').map) },

    // Write what each island remembers (the player's island texts), then win a voyage.
    // Five islands count red parrots modulo 5 (blue parrots don't count); four come named and tagged.
    {
      id: 'label-memory', kind: 'dfa', goal: { type: 'sail', tasks: ['labelAll', 'win'] }, solutions: ['', 'rrrrr', 'rbrrbrr'],
      map: {
        alphabet: ['r', 'b'], start: 'P0',
        islands: [0, 1, 2, 3, 4].map((i) => ({
          id: `P${i}`, treasure: i === 0,
          x: Math.round(320 + 135 * Math.cos((2 * Math.PI * i) / 5 - Math.PI / 2)),
          y: Math.round(200 + 125 * Math.sin((2 * Math.PI * i) / 5 - Math.PI / 2)),
        })),
        routes: [0, 1, 2, 3, 4].flatMap((i) => [{ from: `P${i}`, to: `P${(i + 1) % 5}`, color: 'r' }, { from: `P${i}`, to: `P${i}`, color: 'b' }]),
      },
    },

    // Find a winning word: every rule is a regex the word must match.

    // Spot the difference: find a voyage that reaches treasure on exactly one of the two maps.
    {
      id: 'differ-last-red', kind: 'dfa', textFrom: 'red-sky', solutions: ['rb'],
      map: copy(byId('red-sky').map),
      goal: { type: 'differ', other: variant('red-sky', { remove: [['C', 'H', 'b']], add: [{ from: 'C', to: 'C', color: 'b' }] }) },
    },
    {
      id: 'differ-lagoons', kind: 'dfa', textFrom: 'twin-lagoons', solutions: ['b', 'rb'],
      map: copy(byId('twin-lagoons').map),
      goal: {
        type: 'differ',
        other: variant('twin-lagoons', { remove: [['E', 'E', 'b'], ['W', 'W', 'b']], add: [{ from: 'E', to: 'W', color: 'b' }, { from: 'W', to: 'E', color: 'b' }] }),
      },
    },
    {
      id: 'differ-clones', kind: 'nfa', textFrom: 'cloning-machine', solutions: ['rbb'],
      map: copy(byId('cloning-machine').map),
      goal: { type: 'differ', other: variant('cloning-machine', { remove: [['Q1', 'Q2', 'b']] }) },
    },
  );

  // ------------------------------------------------------------ Captain's Academy
  const evenBlues = {
    alphabet: ['r', 'b'], start: 'E',
    islands: [{ id: 'E', x: 190, y: 200, treasure: true }, { id: 'O', x: 450, y: 200, treasure: false }],
    routes: [{ from: 'E', to: 'O', color: 'b' }, { from: 'O', to: 'E', color: 'b' }, { from: 'E', to: 'E', color: 'r' }, { from: 'O', to: 'O', color: 'r' }],
  };
  const hex = (i) => ({ x: Math.round(320 + 190 * Math.cos((Math.PI / 3) * i - Math.PI / 2)), y: Math.round(195 + 140 * Math.sin((Math.PI / 3) * i - Math.PI / 2)) });

  LEVELS.push(
    // A1 Merge the Islands: goal.type 'merge' — merge islands that behave the same, down to the smallest chart.
    {
      id: 'merge-even', kind: 'dfa', goal: { type: 'merge' },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [
          { id: 'A', x: 170, y: 100, treasure: true }, { id: 'B', x: 470, y: 100, treasure: false },
          { id: 'C', x: 470, y: 290, treasure: true }, { id: 'D', x: 170, y: 290, treasure: false },
        ],
        routes: ['r', 'b'].flatMap((c) => [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].map(([from, to]) => ({ from, to, color: c }))),
      },
    },
    {
      id: 'merge-last-red', kind: 'dfa', goal: { type: 'merge' },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [
          { id: 'A', x: 140, y: 110, treasure: false }, { id: 'B', x: 480, y: 110, treasure: true },
          { id: 'C', x: 140, y: 290, treasure: false }, { id: 'D', x: 480, y: 290, treasure: true },
        ],
        routes: [
          { from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'C', color: 'b' },
          { from: 'B', to: 'D', color: 'r' }, { from: 'B', to: 'C', color: 'b' },
          { from: 'C', to: 'B', color: 'r' }, { from: 'C', to: 'A', color: 'b' },
          { from: 'D', to: 'D', color: 'r' }, { from: 'D', to: 'C', color: 'b' },
        ],
      },
    },
    {
      id: 'merge-six', kind: 'dfa', goal: { type: 'merge' },
      map: {
        alphabet: ['r', 'b'], start: 'L0',
        islands: [0, 1, 2, 3, 4, 5].map((i) => ({ id: `L${i}`, ...hex(i), treasure: i % 3 === 0 })),
        routes: [0, 1, 2, 3, 4, 5].flatMap((i) => [{ from: `L${i}`, to: `L${(i + 1) % 6}`, color: 'r' }, { from: `L${i}`, to: `L${i}`, color: 'b' }]),
      },
    },

    // A2 Two Captains: build a chart for a combination of charts (goal.target.combine), shown as references.
    {
      id: 'captains-and', kind: 'dfa',
      goal: { type: 'build', target: { combine: 'and', charts: [copy(byId('red-sky').map), copy(evenBlues)] }, par: { islands: 4, routes: 8 } },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 110, y: 120, treasure: false, fixed: true }], routes: [] },
      solution: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [
          { id: 'A', x: 110, y: 120, treasure: false }, { id: 'B', x: 420, y: 120, treasure: true },
          { id: 'C', x: 110, y: 300, treasure: false }, { id: 'D', x: 420, y: 300, treasure: false },
        ],
        routes: [
          { from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'C', color: 'b' },
          { from: 'B', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: 'b' },
          { from: 'C', to: 'D', color: 'r' }, { from: 'C', to: 'A', color: 'b' },
          { from: 'D', to: 'D', color: 'r' }, { from: 'D', to: 'A', color: 'b' },
        ],
      },
    },
    {
      id: 'captains-or', kind: 'dfa',
      goal: { type: 'build', target: { combine: 'or', charts: [copy(byId('red-sky').map), copy(evenBlues)] }, par: { islands: 4, routes: 8 } },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 110, y: 120, treasure: true, fixed: true }], routes: [] },
      solution: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [
          { id: 'A', x: 110, y: 120, treasure: true }, { id: 'B', x: 420, y: 120, treasure: true },
          { id: 'C', x: 110, y: 300, treasure: false }, { id: 'D', x: 420, y: 300, treasure: true },
        ],
        routes: [
          { from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'C', color: 'b' },
          { from: 'B', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: 'b' },
          { from: 'C', to: 'D', color: 'r' }, { from: 'C', to: 'A', color: 'b' },
          { from: 'D', to: 'D', color: 'r' }, { from: 'D', to: 'A', color: 'b' },
        ],
      },
    },
    {
      id: 'captains-not', kind: 'dfa',
      goal: { type: 'build', target: { combine: 'not', charts: [copy(byId('narrow-straits').map)] } },
      map: { alphabet: ['r', 'b'], start: 'P', islands: [{ id: 'P', x: 110, y: 190, treasure: true, fixed: true }], routes: [] },
      solution: {
        alphabet: ['r', 'b'], start: 'P',
        islands: [
          { id: 'P', x: 110, y: 190, treasure: true }, { id: 'S', x: 320, y: 190, treasure: true },
          { id: 'G', x: 530, y: 190, treasure: false }, { id: 'X', x: 320, y: 330, treasure: true },
        ],
        routes: [
          { from: 'P', to: 'S', color: 'r' }, { from: 'P', to: 'X', color: 'b' },
          { from: 'S', to: 'G', color: 'b' }, { from: 'S', to: 'X', color: 'r' },
          { from: 'G', to: 'S', color: 'r' }, { from: 'G', to: 'X', color: 'b' },
          { from: 'X', to: 'X', color: 'r' }, { from: 'X', to: 'X', color: 'b' },
        ],
      },
    },

    // A3 Fleet Becomes One Ship: redraw a clone chart as a DFA, islands named by sets (goal.labels).
    {
      id: 'one-ship-bet', kind: 'dfa',
      goal: { type: 'build', labels: true, target: { map: copy(byId('chart-cloning').solution) } },
      map: { alphabet: ['r', 'b'], start: 'S', islands: [{ id: 'S', x: 110, y: 120, treasure: false }], routes: [] },
      solution: {
        alphabet: ['r', 'b'], start: 'S',
        islands: [
          { id: 'S', name: '{A}', x: 110, y: 120, treasure: false }, { id: 'T', name: '{A,B}', x: 420, y: 120, treasure: false },
          { id: 'U', name: '{A,B,C}', x: 420, y: 300, treasure: true }, { id: 'V', name: '{A,C}', x: 110, y: 300, treasure: true },
        ],
        routes: [
          { from: 'S', to: 'T', color: 'r' }, { from: 'S', to: 'S', color: 'b' },
          { from: 'T', to: 'U', color: 'r' }, { from: 'T', to: 'V', color: 'b' },
          { from: 'U', to: 'U', color: 'r' }, { from: 'U', to: 'V', color: 'b' },
          { from: 'V', to: 'T', color: 'r' }, { from: 'V', to: 'S', color: 'b' },
        ],
      },
    },
    {
      id: 'one-ship-current', kind: 'dfa',
      goal: { type: 'build', labels: true, target: { map: copy(byId('code-current').map) } },
      map: { alphabet: ['r', 'b', 'g'], start: 'S', islands: [{ id: 'S', x: 130, y: 200, treasure: false }], routes: [] },
      solution: {
        alphabet: ['r', 'b', 'g'], start: 'S',
        islands: [
          { id: 'S', name: '{P,R}', x: 130, y: 200, treasure: true }, { id: 'T', name: '{R}', x: 420, y: 100, treasure: true },
          { id: 'U', name: '{G}', x: 420, y: 300, treasure: true },
        ],
        routes: [
          { from: 'S', to: 'T', color: 'r' }, { from: 'S', to: 'U', color: 'b' },
          { from: 'T', to: 'T', color: 'r' }, { from: 'U', to: 'U', color: 'g' },
        ],
      },
    },

    // A4 Impossible Treasure: a finite contrast that can be charted, then one that can't (goal.type 'impossible').
    {
      id: 'hoard-small', kind: 'dfa',
      goal: { type: 'build', target: { regex: '(rb|br)?' } },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 110, y: 200, treasure: true, fixed: true }], routes: [] },
      solution: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [
          { id: 'A', x: 110, y: 200, treasure: true }, { id: 'B', x: 330, y: 100, treasure: false },
          { id: 'C', x: 330, y: 300, treasure: false }, { id: 'D', x: 540, y: 200, treasure: true },
        ],
        routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'C', color: 'b' }, { from: 'B', to: 'D', color: 'b' }, { from: 'C', to: 'D', color: 'r' }],
      },
    },
    {
      id: 'hoard-endless', kind: 'nfa',
      goal: { type: 'impossible', letters: ['r', 'b'] },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 110, y: 200, treasure: true, fixed: true }], routes: [] },
    },
  );

  return { PARROTS, LEVELS };
})();

if (typeof module !== 'undefined') module.exports = ArghLevels;
