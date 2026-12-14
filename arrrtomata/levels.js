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
 *        or { type: 'differ', other: map,    // find a voyage that wins on exactly one of two maps;
 *             same?, more?, maps?, shortest? }  // see differ.js: a "They are the same" answer, more rounds, shortest only
 *        or { type: 'tests', language, maps, max } // at most `max` voyages that catch every broken map (testsmode.js)
 *        or { type: 'pairs', mode: 'predict' | 'explore', maps, rounds } // two maps at once (pairsmode.js)
 *     A build goal with combine and pairs: true asks for pair labels "(p, q)" on every island (product construction).
 *     A build goal with findFirst: true asks first for a voyage the given map gets wrong, then to fix the map.
 *        or { type: 'merge' }                // merge islands that behave the same, down to the smallest chart
 *        or { type: 'impossible', letters }  // "as many reds as blues": no chart can do it
 *        or { type: 'words', alphabet, rounds } // build, sort, collect, choose (see words.js); level.map, if any, is shown
 *        or { type: 'table', maps: [...] }       // fill in each map's start, accepting states and δ table
 *        or { type: 'name', options: n, answer: { islandId: k } }  // choose each island's sentence (level.<id>.option.<k>)
 *        or { type: 'broken', route: { from, color }, fix, language } // click the route that breaks its island's sentence
 *     A build goal with target { map } and showTable: true shows the target as its δ table (draw the map from it).
 *     Predict rounds may be { word, map: k }: that voyage on goal.maps[k] (island names: level.<id>.map<k>.island.<id>).
 *     A build target may also be { combine: 'and' | 'or' | 'minus' | 'xor' | 'not', charts: [...] } (shown as reference charts),
 *     and goal.labels: true asks for islands named by sets of the target chart's islands (subset construction).
 *     A sail goal may also list rules: [{ pattern }], regexes the word must match (text: level.<id>.rule.<i>),
 *     and tasks: ['win', 'nonEmpty', 'shortest', 'labelAll', …], a short quest done in order (see Goals.checkTask);
 *     a task can fork on the previous answer: { ifEmpty: 'nonEmpty', otherwise: 'shortest' }.
 *     A sail goal may show a second map beside it: beside: i (goal.maps[i]), whose ship sails the same voyage.
 *        or { type: 'eliminate', maps, rounds: [{ map, remove, from, to, answer }] } // remove an island, write the new route's code (elimmode.js)
 *        or { type: 'split', maps }          // split the groups until stable, one round per map (splitmode.js)
 *        or { type: 'witness' | 'separate' | 'duel' | 'regornot', … }  // voyages only, no map (limitsmode.js, limits.js)
 *     A build goal with glue: true gives fixed pieces to join with currents (its par counts the pieces).
 *     retired: true keeps a level out of the voyage (its data is still used by the tests or another level).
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
    // ---------------------------------------------------------- 1. Welcome Aboard (notes §1)
    // The intro (review notes F001, F005, F006; theme J): five pages to read, on the story, how a
    // voyage works, the CS behind it, how to play and the class notes. Then every chapter teaches itself.
    {
      id: 'welcome', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'read' },
          {
            type: 'read',
            // A small map: voyages that end with "red, then blue" win (rrb wins, rbr doesn't).
            show: { maps: [{ map: {
              alphabet: ['r', 'b'], start: 'A',
              islands: [
                { id: 'A', name: 'A', x: 150, y: 200, treasure: false },
                { id: 'B', name: 'B', x: 330, y: 200, treasure: false },
                { id: 'C', name: 'C', x: 500, y: 200, treasure: true },
              ],
              routes: [
                { from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'A', color: 'b' },
                { from: 'B', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: 'b' },
                { from: 'C', to: 'B', color: 'r' }, { from: 'C', to: 'A', color: 'b' },
              ],
            } }] },
          },
          { type: 'read' },
          { type: 'read' },
          { type: 'read' },
        ],
      },
    },
    // The first chapter's old levels (the gate of the notes' turnstile, and a toll of three): retired
    // by the intro. Red pays the toll (coin), blue pushes the gate (push).
    {
      id: 'gate', retired: true,
      kind: 'dfa',
      requireComplete: true,
      goal: {
        type: 'sail',
        tasks: [
          { id: 'open', pattern: '(r∪b)*' },
          { id: 'twice', pattern: '(r∪b)*rb(r∪b)*rb(r∪b)*' }, // through the gate = a push while it is open
          { id: 'waste', pattern: '(r∪b)*rr(r∪b)*' }, // a toll paid while the gate is already open
        ],
      },
      solutions: ['r', 'rbrbr', 'rr'],
      map: {
        alphabet: ['r', 'b'],
        start: 'L',
        islands: [
          { id: 'L', x: 200, y: 200, treasure: false },
          { id: 'O', x: 440, y: 200, treasure: true },
        ],
        routes: [
          { from: 'L', to: 'O', color: 'r' },
          { from: 'L', to: 'L', color: 'b' },
          { from: 'O', to: 'O', color: 'r' },
          { from: 'O', to: 'L', color: 'b' },
        ],
      },
    },
    {
      // A toll of three: the gate with a little more memory. The islands and some routes are given.
      id: 'toll-booth', retired: true,
      kind: 'dfa',
      requireComplete: true,
      goal: { type: 'build', target: { regex: '(b*rb*rb*rr*b)*b*rb*rb*rr*' } },
      map: {
        alphabet: ['r', 'b'], start: 'Z',
        islands: [
          { id: 'Z', x: 110, y: 270, treasure: false, fixed: true },
          { id: 'A', x: 250, y: 100, treasure: false, fixed: true },
          { id: 'B', x: 400, y: 270, treasure: false, fixed: true },
          { id: 'P', x: 540, y: 100, treasure: true, fixed: true },
        ],
        routes: [
          { from: 'Z', to: 'A', color: 'r', fixed: true },
          { from: 'Z', to: 'Z', color: 'b', fixed: true },
          { from: 'A', to: 'A', color: 'b', fixed: true },
        ],
      },
      solution: {
        alphabet: ['r', 'b'], start: 'Z',
        islands: [
          { id: 'Z', x: 110, y: 270, treasure: false },
          { id: 'A', x: 250, y: 100, treasure: false },
          { id: 'B', x: 400, y: 270, treasure: false },
          { id: 'P', x: 540, y: 100, treasure: true },
        ],
        routes: [
          { from: 'Z', to: 'A', color: 'r' }, { from: 'Z', to: 'Z', color: 'b' },
          { from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'A', color: 'b' },
          { from: 'B', to: 'P', color: 'r' }, { from: 'B', to: 'B', color: 'b' },
          { from: 'P', to: 'P', color: 'r' }, { from: 'P', to: 'Z', color: 'b' },
        ],
      },
    },

    // ---------------------------------------------------------- 2. The Parrots' Words (notes §2)
    // No map: voyages (words) and sets of voyages (languages). See words.js for the kinds of round.
    // The chapter's lesson (replaces its concept card): alphabet, words and ε; languages as yes/no
    // questions; powers wⁿ (review notes F005, F007, F013).
    {
      id: 'words-lesson', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'pick', options: ['rbb', 'ε', 'rgb', 'b'], answers: [0, 1, 3] },
          { options: 4, answer: 1 },
          { type: 'number', answer: 12 },
        ],
      },
    },
    {
      id: 'words-build', kind: 'words',
      goal: {
        type: 'words', alphabet: ['r', 'b'],
        rounds: [
          { do: 'build', want: { length: 3 } },
          { do: 'build', want: { word: '' } }, // ε is a real voyage
          { do: 'build', want: { word: 'rbbr' } }, // uv with u = rb, v = br
          { do: 'build', want: { word: 'rbrbrb' } }, // (rb)³
        ],
      },
    },
    {
      id: 'words-sort', kind: 'words',
      goal: {
        type: 'words', alphabet: ['r', 'b'],
        rounds: [
          { do: 'sort', set: '(r∪b)*r', words: ['r', 'b', 'rb', 'br', 'rr', '', 'brr', 'rbb'] },
          { do: 'sort', set: 'b*(rb*rb*)*', words: ['', 'r', 'b', 'rr', 'rb', 'rbr', 'bbb', 'rrr'] }, // ε has 0 reds: even
        ],
        questions: [{ options: 2, answer: 1 }], // a language can be infinite (the task never asks)
      },
    },
    {
      id: 'words-all', kind: 'words',
      goal: {
        type: 'words', alphabet: ['r', 'b'],
        rounds: [
          { do: 'collect', set: '(r∪b)(r∪b)', maxLen: 3 }, // Σ²
          { do: 'collect', set: 'ε∪r∪b', maxLen: 2 }, // length at most 1: ε counts
          { do: 'choose', options: ['∅', '{ε}'], answer: 1 }, // the voyages of length 0
        ],
        questions: [{ type: 'number', answer: 32 }], // |Σ⁵| = 2⁵ (the task only counts length 2)
      },
    },
    {
      id: 'words-mix', kind: 'words',
      goal: {
        type: 'words', alphabet: ['r', 'b'],
        rounds: [
          { do: 'collect', set: '(r∪rb∪bb)∪(rb∪b∪bb)', maxLen: 2 }, // L ∪ K
          { do: 'collect', set: '(r∪rb∪bb)∩(rb∪b∪bb)', maxLen: 2 }, // L ∩ K
          { do: 'give', set: '(r∪rb∪bb)ᶜ', count: 5 }, // Lᶜ: any 5 voyages not in L, no length cap (F017)
        ],
      },
    },
    {
      id: 'words-star', kind: 'words',
      goal: {
        type: 'words', alphabet: ['r', 'b'],
        rounds: [
          { do: 'collect', set: '(r∪rb)b', maxLen: 3 }, // LK
          { do: 'give', set: '(r∪rb)*', count: 5 }, // L*: any 5 voyages cut into pieces r and rb (F018)
          { do: 'choose', options: ['∅', '{ε}', 'Σ*'], answer: 1 }, // ∅* = {ε}
        ],
      },
    },

    // ---------------------------------------------------------- 3. First Voyages (notes §3)
    // red-sky, narrow-straits and two-steps are no longer played (review notes F019, F020, F065, F067):
    // their maps and island names are used by many later levels, and the tests.
    {
      id: 'red-sky', retired: true,
      kind: 'dfa',
      requireComplete: true,
      // Win; then pass over the treasure but end elsewhere (acceptance is about where the run ends).
      goal: { type: 'sail', tasks: ['win', { id: 'pass', pattern: '(r∪b)*r(r∪b)*', lose: true }] },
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
      // Name each island by what it remembers (never checked), then any win, then the shortest (ε).
      // Its islands have no names or clues of their own (review notes F066, F068).
      goal: { type: 'sail', tasks: ['labelAll', 'win', 'shortest'] },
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
      id: 'narrow-straits', retired: true,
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
      id: 'two-steps', retired: true,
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
      goal: { type: 'sail' }, // F123: no one-ship map beside it any more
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
      goal: { type: 'build', target: { regex: '(r∪b)*r' } }, // the notes' design method (§4) is in its hints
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
      goal: { type: 'build', target: { regex: '(r∪b)*r(r∪b)' }, par: { islands: 3, routes: 5 } },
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
      // Write the Code: three rounds, rb (concatenation), rb∪g (union), b*r (star); maps from code-union and code-star.
      goal: { type: 'regex', answer: 'rb', more: [{ map: 0 }, { map: 1 }], maps: [] },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 130, y: 190, treasure: false }, { id: 'B', x: 320, y: 190, treasure: false }, { id: 'C', x: 510, y: 190, treasure: true }],
        routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: 'b' }],
      },
    },
    {
      // Retired from the voyage: its map is round 2 of Write the Code (code-concat). Kept for the tests.
      id: 'code-union', retired: true,
      kind: 'dfa',
      goal: { type: 'regex', answer: 'rb∪g' },
      map: {
        alphabet: ['r', 'b', 'g'], start: 'A',
        islands: [{ id: 'A', x: 130, y: 220, treasure: false }, { id: 'B', x: 320, y: 110, treasure: false }, { id: 'C', x: 510, y: 220, treasure: true }],
        routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: 'b' }, { from: 'A', to: 'C', color: 'g' }],
      },
    },
    {
      // Retired from the voyage: its map is round 3 of Write the Code (code-concat). Kept for the tests.
      id: 'code-star', retired: true,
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
      goal: { type: 'build', target: { regex: 'r(b∪g)*' }, showRegex: true },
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
      goal: { type: 'regex', answer: '(b∪rb*r)*' }, // Kleene's theorem is proved at the end of the chapter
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
      goal: { type: 'build', target: { regex: '(r∪b)*rb' }, showRegex: true, par: { islands: 3, routes: 4 } },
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
      goal: { type: 'regex', answer: 'r*∪bg*' },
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

  // Write the Code: its second and third rounds use the maps of code-union and code-star.
  byId('code-concat').goal.maps = [copy(byId('code-union').map), copy(byId('code-star').map)];

  LEVELS.push(
    // Predict the voyage: goal.rounds are the voyages; ask 'outcome' (DFA) or 'fleet' (where the clones end up).
    { id: 'predict-gate', retired: true, kind: 'dfa', textFrom: 'gate', goal: { type: 'predict', ask: 'outcome', rounds: ['r', 'rrrr', 'rb', 'bbrbr', 'rbrbb'] }, map: copy(byId('gate').map) },
    // Chapter 3 opens with a lesson (replaces its concept card): states, transitions, acceptance, DFA (F019).
    {
      id: 'voyages-lesson', kind: 'lesson', textFrom: 'red-sky',
      goal: {
        type: 'lesson',
        other: variant('red-sky', { add: [{ from: 'H', to: 'H', color: 'r' }] }), // two red routes from H
        questions: [
          { type: 'point', what: 'island', endOf: 'rb' },
          { options: 2, answer: 1, show: 'map' }, // F101: the map the question is about
          { type: 'point', what: 'route', on: 'other', answers: [0, 4] }, // either red route from H
        ],
      },
      map: copy(byId('red-sky').map),
    },
    {
      id: 'predict-red-sky', kind: 'dfa', textFrom: 'red-sky',
      goal: { type: 'predict', ask: 'outcome', rounds: ['rb', 'brr', '', 'rbbr'], questions: [{ options: 4, answer: 0 }] }, // what decides a win? (F021)
      map: copy(byId('red-sky').map),
    },
    // The empty voyage on two maps: it wins exactly when the starting island has treasure (F022).
    (() => {
      const two = (hT, tT, routes) => ({
        alphabet: ['r', 'b'], start: 'H',
        islands: [{ id: 'H', x: 190, y: 190, treasure: hT }, { id: 'T', x: 450, y: 190, treasure: tT }],
        routes: routes.map(([from, to, color]) => ({ from, to, color })),
      });
      const maps = [
        two(false, true, [['H', 'T', 'r'], ['H', 'H', 'b'], ['T', 'T', 'r'], ['T', 'T', 'b']]),
        two(true, false, [['H', 'T', 'r'], ['T', 'H', 'r'], ['H', 'H', 'b'], ['T', 'T', 'b']]), // even number of reds
      ];
      return {
        id: 'empty-voyage', kind: 'dfa',
        goal: { type: 'predict', ask: 'outcome', maps, rounds: [0, 1].map((k) => ({ word: '', map: k })), questions: [{ options: 4, answer: 0 }] },
        map: copy(maps[0]),
      };
    })(),
    // Mid-chapter lesson: partial DFAs, and the three ways a voyage ends (F023).
    {
      id: 'lost-lesson', kind: 'lesson', textFrom: 'narrow-straits',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'number', answer: 3, show: 'map' },
          { type: 'voyage', want: [{ outcome: 'stranded' }], show: 'map' }, // ε, r, rbr, …
        ],
      },
      map: copy(byId('narrow-straits').map),
    },
    { id: 'predict-straits', kind: 'dfa', textFrom: 'narrow-straits', goal: { type: 'predict', ask: 'outcome', rounds: ['rbrb', 'rbb', 'br', 'rbr'] }, map: copy(byId('narrow-straits').map) },
    // Complete the Lost at Sea map with a sink: same language, every route drawn.
    {
      id: 'sink', kind: 'dfa', requireComplete: true, textFrom: 'narrow-straits',
      goal: { type: 'build', target: { regex: 'rb(rb)*' }, questions: [{ options: 4, answer: 2 }] },
      map: {
        alphabet: ['r', 'b'], start: 'P',
        islands: byId('narrow-straits').map.islands.map((i) => ({ ...i, fixed: true })),
        routes: byId('narrow-straits').map.routes.map((r) => ({ ...r, fixed: true })),
      },
      solution: {
        alphabet: ['r', 'b'], start: 'P',
        islands: [...copy(byId('narrow-straits').map.islands), { id: 'D', x: 320, y: 320, treasure: false }],
        routes: [
          ...copy(byId('narrow-straits').map.routes),
          { from: 'P', to: 'D', color: 'b' }, { from: 'S', to: 'D', color: 'r' }, { from: 'G', to: 'D', color: 'b' },
          { from: 'D', to: 'D', color: 'r' }, { from: 'D', to: 'D', color: 'b' },
        ],
      },
    },
    // Write maps down as (Q, Σ, δ, q₀, F): a complete map, then a partial one.
    {
      id: 'captains-table', kind: 'dfa',
      goal: {
        type: 'table',
        maps: [
          copy(byId('red-sky').map),
          {
            alphabet: ['r', 'b'], start: 'A',
            islands: [{ id: 'A', x: 130, y: 190, treasure: false }, { id: 'B', x: 320, y: 190, treasure: false }, { id: 'C', x: 510, y: 190, treasure: true }],
            routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'A', color: 'b' }, { from: 'B', to: 'C', color: 'b' }, { from: 'C', to: 'C', color: 'r' }],
          },
        ],
        // Define it (F121, beta 3): how a DFA reads a word, δ*, used by every later proof.
        questions: [{ type: 'define', parts: [3, 3, 3], answer: [0, 0, 0] }],
      },
      map: copy(byId('red-sky').map),
    },
    // The other way: draw the map of a given table (#b mod 3 = 1).
    (() => {
      const target = {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 140, y: 280, treasure: false }, { id: 'B', x: 320, y: 100, treasure: true }, { id: 'C', x: 500, y: 280, treasure: false }],
        routes: [
          { from: 'A', to: 'B', color: 'b' }, { from: 'B', to: 'C', color: 'b' }, { from: 'C', to: 'A', color: 'b' },
          { from: 'A', to: 'A', color: 'r' }, { from: 'B', to: 'B', color: 'r' }, { from: 'C', to: 'C', color: 'r' },
        ],
      };
      return {
        id: 'table-draw', kind: 'dfa', requireComplete: true,
        goal: { type: 'build', target: { map: target }, showTable: true, questions: [{ options: 4, answer: 1 }] }, // which voyages win?
        map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 140, y: 280, treasure: false, fixed: true }], routes: [] },
        solution: copy(target),
      };
    })(),
    // Read a map with no story: which voyages win, and how to say it in words.
    {
      id: 'what-map-wants', kind: 'dfa',
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 190, y: 190, treasure: true }, { id: 'B', x: 450, y: 190, treasure: false }],
        routes: [{ from: 'A', to: 'A', color: 'r' }, { from: 'A', to: 'B', color: 'b' }, { from: 'B', to: 'A', color: 'r' }, { from: 'B', to: 'B', color: 'b' }],
      },
      language: 'ε∪(r∪b)*r', // the map's language, checked by the tests
      goal: {
        type: 'words', alphabet: ['r', 'b'],
        rounds: [
          { do: 'sort', set: 'ε∪(r∪b)*r', words: ['', 'r', 'b', 'rb', 'br', 'bbr', 'rrb', 'bbb'] },
          { do: 'choose', text: true, options: ['ends-r', 'ends-r-or-empty', 'has-r', 'more-r'], answer: 1 },
        ],
      },
    },
    // Chapter 7 opens with a lesson (replaces its concept card): clones, the fleet, and "any clone on
    // treasure wins" (F040). Map: an NFA for "ends with rb".
    {
      id: 'clones-lesson', kind: 'lesson',
      goal: { type: 'lesson', questions: [{ type: 'voyage', want: [{ wins: true }], show: 'map' }] },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 130, y: 200, treasure: false }, { id: 'B', x: 320, y: 200, treasure: false }, { id: 'C', x: 510, y: 200, treasure: true }],
        routes: [{ from: 'A', to: 'A', color: 'r' }, { from: 'A', to: 'A', color: 'b' }, { from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: 'b' }],
      },
    },
    // Mid-chapter lesson: sea currents are ε-transitions; they act at once, at the start too, and chain.
    {
      id: 'currents-lesson', kind: 'lesson',
      goal: { type: 'lesson', questions: [
        { type: 'voyage', want: [{ wins: true }], shortest: true, show: 'map' }, // ε
        { type: 'define', parts: [3, 3, 3, 3], answer: [0, 0, 0, 0] }, // Define it (beta 3): the NFA
      ] },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 130, y: 200, treasure: false }, { id: 'B', x: 320, y: 200, treasure: false }, { id: 'C', x: 510, y: 200, treasure: true }],
        routes: [{ from: 'A', to: 'B', color: null }, { from: 'B', to: 'C', color: null }, { from: 'A', to: 'A', color: 'r' }, { from: 'C', to: 'C', color: 'b' }],
      },
    },
    { id: 'predict-clones', kind: 'nfa', textFrom: 'cloning-machine', goal: { type: 'predict', ask: 'fleet', rounds: ['r', 'brr', 'rbb', 'rrbb'] }, map: copy(byId('cloning-machine').map) },
    // Every clone can sink: the fleet becomes empty (∅), and the voyage is lost.
    {
      id: 'clones-sink', kind: 'nfa', goal: { type: 'predict', ask: 'fleet', rounds: ['b', 'rr', 'rbb', 'rbr'] },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 130, y: 200, treasure: false }, { id: 'B', x: 340, y: 90, treasure: false }, { id: 'C', x: 470, y: 280, treasure: true }],
        routes: [
          { from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'C', color: 'r' }, { from: 'B', to: 'A', color: 'b' }, { from: 'C', to: 'C', color: 'r' },
        ],
      },
    },
    {
      id: 'predict-currents', kind: 'nfa', textFrom: 'sea-currents',
      goal: {
        type: 'predict', ask: 'fleet', rounds: ['', 'r', 'rbb', 'rbg'],
        // Proof Blocks (beta 3): the notes' general proof that the fleet is exactly the reachable states.
        questions: [{ type: 'order', steps: 6, wrong: 2 }],
      },
      map: copy(byId('sea-currents').map),
    },

    // ---------------------------------------------------------- 4. Drawing Treasure Maps (notes §4)
    // Chapter 4 opens with a lesson (replaces its concept card and Memory Islands): a state represents
    // a fact about the voyage so far; the design method. Map: "the first parrot is red".
    {
      id: 'design-lesson', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'point', what: 'island', answers: ['D'] }, // "the first parrot was blue"
          { options: 4, answer: 0 }, // "at least one blue": what must the map represent?
        ],
      },
      map: {
        alphabet: ['r', 'b'], start: 'A', // A: no parrots yet, C: the first was red, D: the first was blue
        islands: [{ id: 'A', x: 150, y: 200, treasure: false }, { id: 'C', x: 450, y: 100, treasure: true }, { id: 'D', x: 450, y: 300, treasure: false }],
        routes: [
          { from: 'A', to: 'C', color: 'r' }, { from: 'A', to: 'D', color: 'b' },
          { from: 'C', to: 'C', color: 'r' }, { from: 'C', to: 'C', color: 'b' }, { from: 'D', to: 'D', color: 'r' }, { from: 'D', to: 'D', color: 'b' },
        ],
      },
    },
    // Name the islands (goal type 'name'): no longer played, kept for the tests of the naming engine.
    {
      id: 'memory-islands', retired: true, kind: 'dfa', requireComplete: true,
      goal: { type: 'name', options: 5, answer: { E: 2, W: 4 } },
      map: copy(byId('twin-lagoons').map),
    },
    // Draw levels: the starting island is given; the player designs the rest.
    ...[
      ['chart-rr', '(r∪b)*rr(r∪b)*', [['A', 110, 260, false], ['L', 320, 110, false], ['F', 530, 260, true]],
        [['A', 'L', 'r'], ['A', 'A', 'b'], ['L', 'F', 'r'], ['L', 'A', 'b'], ['F', 'F', 'r'], ['F', 'F', 'b']]],
      ['chart-ends-rb', '(r∪b)*rb', [['A', 110, 260, false], ['B', 320, 110, false], ['C', 530, 260, true]],
        [['A', 'B', 'r'], ['A', 'A', 'b'], ['B', 'B', 'r'], ['B', 'C', 'b'], ['C', 'B', 'r'], ['C', 'A', 'b']]],
      ['chart-owe-blue', '(b∪rb)*', [['A', 140, 140, true], ['W', 470, 140, false], ['S', 300, 300, false]],
        [['A', 'W', 'r'], ['A', 'A', 'b'], ['W', 'A', 'b'], ['W', 'S', 'r'], ['S', 'S', 'r'], ['S', 'S', 'b']]],
    ].map(([id, regex, islands, routes]) => ({
      id, kind: 'dfa', requireComplete: true,
      goal: { type: 'build', target: { regex }, ...(id === 'chart-ends-rb' ? { questions: [{ type: 'number', answer: 4 }] } : {}) }, // ends with rbr: 4 islands
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: islands[0][1], y: islands[0][2], treasure: false, fixed: true }], routes: [] },
      solution: {
        alphabet: ['r', 'b'], start: 'A',
        islands: islands.map(([iid, x, y, treasure]) => ({ id: iid, x, y, treasure })),
        routes: routes.map(([from, to, color]) => ({ from, to, color })),
      },
    })),
    // Binary numbers (r = 1, b = 0) divisible by 3: the remainder r becomes (2r + c) mod 3.
    (() => {
      const at = [[130, 260], [320, 100], [510, 260]];
      const ids = ['A', 'B', 'C']; // remainders 0, 1, 2
      const target = {
        alphabet: ['r', 'b'], start: 'A',
        islands: ids.map((id, q) => ({ id, x: at[q][0], y: at[q][1], treasure: q === 0 })),
        routes: ids.flatMap((id, q) => [['b', 0], ['r', 1]].map(([color, c]) => ({ from: id, to: ids[(2 * q + c) % 3], color }))),
      };
      return {
        id: 'chart-remainders', kind: 'dfa', requireComplete: true,
        goal: { type: 'build', target: { map: target } },
        map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 130, y: 260, treasure: false, fixed: true }], routes: [] },
        solution: copy(target),
      };
    })(),
    // Find the broken route: "contains rr" with one route that breaks its island's sentence.
    {
      id: 'prove-it', kind: 'dfa', requireComplete: true,
      goal: {
        type: 'broken', route: { from: 'L', color: 'b' }, fix: 'A', language: '(r∪b)*rr(r∪b)*',
        // Proof Blocks (F121, beta 3): the general invariant method from the notes, by induction.
        questions: [{ type: 'order', steps: 6, wrong: 2 }],
      },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 120, y: 250, treasure: false }, { id: 'L', x: 320, y: 110, treasure: false }, { id: 'F', x: 520, y: 250, treasure: true }],
        routes: [
          { from: 'A', to: 'L', color: 'r' }, { from: 'A', to: 'A', color: 'b' }, { from: 'L', to: 'F', color: 'r' },
          { from: 'L', to: 'L', color: 'b' }, { from: 'F', to: 'F', color: 'r' }, { from: 'F', to: 'F', color: 'b' },
        ],
      },
    },

    // Find a winning word: every rule is a regex the word must match.

    // Chapter 5 opens with a lesson (replaces its concept card): equivalence, distinguishing words, what
    // proves a difference and what doesn't, and searching in order of length.
    {
      id: 'equiv-lesson', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'pick', options: 5, answers: [0, 1] }, // which facts prove "not equivalent"?
          { type: 'pick', options: 5, answers: [0, 1] }, // which facts prove "equivalent"? (F084)
          { type: 'number', answer: 0 }, // only one starting island has treasure: ε tells them apart
        ],
      },
    },
    // Spot the difference: find a voyage that reaches treasure on exactly one of the two maps.
    {
      id: 'differ-last-red', kind: 'dfa', textFrom: 'red-sky', solutions: ['rb'],
      map: copy(byId('red-sky').map),
      goal: { type: 'differ', other: variant('red-sky', { remove: [['C', 'H', 'b']], add: [{ from: 'C', to: 'C', color: 'b' }] }) },
    },
    {
      // Look-alikes: a pair that looks alike but differs, then a pair that looks different but is the same.
      id: 'differ-lagoons', kind: 'dfa', textFrom: 'twin-lagoons', solutions: ['b', 'rb'],
      map: copy(byId('twin-lagoons').map),
      goal: {
        type: 'differ',
        other: variant('twin-lagoons', { remove: [['E', 'E', 'b'], ['W', 'W', 'b']], add: [{ from: 'E', to: 'W', color: 'b' }, { from: 'W', to: 'E', color: 'b' }] }),
        same: true,
        more: [{ map: 0, other: 1 }],
        maps: [
          copy(byId('red-sky').map), // ends with r: 2 islands
          {
            alphabet: ['r', 'b'], start: 'H',
            islands: [{ id: 'H', x: 130, y: 250, treasure: false }, { id: 'C', x: 330, y: 110, treasure: true }, { id: 'D', x: 520, y: 250, treasure: true }],
            routes: [
              { from: 'H', to: 'C', color: 'r' }, { from: 'H', to: 'H', color: 'b' }, { from: 'C', to: 'D', color: 'r' },
              { from: 'C', to: 'H', color: 'b' }, { from: 'D', to: 'C', color: 'r' }, { from: 'D', to: 'H', color: 'b' },
            ],
          },
        ],
      },
    },
    // Shortest first: the two maps first differ on a voyage of length 4 (rbrb).
    {
      id: 'differ-shortest', kind: 'dfa', textFrom: 'two-steps', solutions: ['rbrb'],
      map: copy(byId('two-steps').map),
      goal: { type: 'differ', shortest: true, other: variant('two-steps', { remove: [['C', 'B', 'r']], add: [{ from: 'C', to: 'A', color: 'r' }] }) },
    },
    // Fix the broken map: find a voyage it gets wrong (step 1), then fix it (step 2).
    {
      id: 'fix-map', kind: 'dfa', requireComplete: true,
      goal: { type: 'build', target: { regex: '(r∪b)*rr(r∪b)*' }, findFirst: true },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 120, y: 250, treasure: false }, { id: 'L', x: 320, y: 110, treasure: false }, { id: 'F', x: 520, y: 250, treasure: true }],
        routes: [
          { from: 'A', to: 'L', color: 'r' }, { from: 'A', to: 'A', color: 'b' }, { from: 'L', to: 'F', color: 'r' },
          { from: 'L', to: 'A', color: 'b' }, { from: 'F', to: 'F', color: 'r' }, { from: 'F', to: 'A', color: 'b' }, // the mistake: F —b→ A
        ],
      },
      solution: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 120, y: 250, treasure: false }, { id: 'L', x: 320, y: 110, treasure: false }, { id: 'F', x: 520, y: 250, treasure: true }],
        routes: [
          { from: 'A', to: 'L', color: 'r' }, { from: 'A', to: 'A', color: 'b' }, { from: 'L', to: 'F', color: 'r' },
          { from: 'L', to: 'A', color: 'b' }, { from: 'F', to: 'F', color: 'r' }, { from: 'F', to: 'F', color: 'b' },
        ],
      },
    },
    // Test voyages: five broken maps of "ends with r"; at most four voyages must catch them all.
    // No longer played (review note F069); kept for the tests of the test-voyages engine.
    (() => {
      const broken = [
        { remove: [['H', 'H', 'b']], add: [{ from: 'H', to: 'C', color: 'b' }] }, // wrong on b
        { remove: [['C', 'H', 'b']], add: [{ from: 'C', to: 'C', color: 'b' }] }, // wrong on rb
        { remove: [['C', 'C', 'r']], add: [{ from: 'C', to: 'H', color: 'r' }] }, // wrong on rr
        { remove: [['H', 'C', 'r']], add: [{ from: 'H', to: 'H', color: 'r' }] }, // never wins: wrong on r
        { remove: [], add: [] }, // the harbor has treasure too: wrong on ε and b
      ].map((v) => variant('red-sky', v));
      broken[4].islands.find((i) => i.id === 'H').treasure = true;
      return { id: 'differ-tests', retired: true, kind: 'dfa', goal: { type: 'tests', language: '(r∪b)*r', maps: broken, max: 4 }, solutions: ['b', 'rb', 'rr', 'r'], map: copy(broken[0]) };
    })(),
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
    // Chapter 6 opens with a lesson on the complement (review note F033: each idea its own explanation).
    {
      id: 'complement-lesson', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'pick', options: ['ε', 'b', 'rb', 'r', 'br'], answers: [0, 1, 2] }, // Lᶜ for "ends with r"
          { type: 'order', steps: 4, wrong: 2 }, // Proof Blocks (beta 3): swapping the treasure gives Lᶜ, so ᶜ keeps regularity
        ],
      },
    },
    // Opposite Day: a complete map; swapping the treasure is enough.
    {
      id: 'captains-swap', kind: 'dfa', requireComplete: true, textFrom: 'two-steps',
      goal: { type: 'build', target: { combine: 'not', charts: [copy(byId('two-steps').map)] } },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: byId('two-steps').map.islands.map((i) => ({ ...i, fixed: true })),
        routes: byId('two-steps').map.routes.map((r) => ({ ...r, fixed: true })),
      },
      solution: { ...copy(byId('two-steps').map), islands: byId('two-steps').map.islands.map((i) => ({ ...i, treasure: !i.treasure })) },
    },
    // Mid-chapter lesson: the product construction, in general (F038).
    {
      id: 'product-lesson', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'number', answer: 12 }, // 3 · 4 pairs: the full product (F115)
          { type: 'define', parts: [3, 3, 3, 4], answer: [0, 0, 0, 0] }, // Define it (beta 3): the product for ∩
        ],
      },
    },
    // Sailing two maps: the pair of islands where each voyage ends (the product construction, by hand; F035).
    {
      id: 'pairs-sail', kind: 'dfa',
      goal: { type: 'pairs', mode: 'predict', maps: [copy(byId('red-sky').map), copy(evenBlues)], rounds: ['rbb', 'brrb', 'rrbbr'] },
      map: copy(byId('red-sky').map),
    },
    {
      id: 'captains-and', kind: 'dfa',
      goal: { type: 'build', target: { combine: 'and', charts: [copy(byId('red-sky').map), copy(evenBlues)] }, par: { islands: 4, routes: 8 }, pairs: true },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 110, y: 120, treasure: false, fixed: true }], routes: [] },
      solution: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [
          { id: 'A', name: '(H, E)', x: 110, y: 120, treasure: false }, { id: 'B', name: '(C, E)', x: 420, y: 120, treasure: true },
          { id: 'C', name: '(H, O)', x: 110, y: 300, treasure: false }, { id: 'D', name: '(C, O)', x: 420, y: 300, treasure: false },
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
      goal: {
        type: 'build', target: { combine: 'or', charts: [copy(byId('red-sky').map), copy(evenBlues)] }, par: { islands: 4, routes: 8 }, pairs: true,
        // Where does the treasure go for ∩, ∪, \ and △? (L₁ △ L₂ leads to the equivalence level)
        questions: [{ type: 'match', left: ['L₁ ∩ L₂', 'L₁ ∪ L₂', 'L₁ \\ L₂', 'L₁ △ L₂'], right: 4, answer: [1, 3, 2, 0] }],
      },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 110, y: 120, treasure: true, fixed: true }], routes: [] },
      solution: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [
          { id: 'A', name: '(H, E)', x: 110, y: 120, treasure: true }, { id: 'B', name: '(C, E)', x: 420, y: 120, treasure: true },
          { id: 'C', name: '(H, O)', x: 110, y: 300, treasure: false }, { id: 'D', name: '(C, O)', x: 420, y: 300, treasure: true },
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
      // The missing route trap: swapping the treasure of a partial map is not enough; add the sink first.
      id: 'captains-not', kind: 'dfa',
      goal: { type: 'build', target: { combine: 'not', charts: [copy(byId('narrow-straits').map)] } },
      map: {
        alphabet: ['r', 'b'], start: 'P',
        islands: byId('narrow-straits').map.islands.map((i) => ({ ...i, fixed: true })),
        routes: byId('narrow-straits').map.routes.map((r) => ({ ...r, fixed: true })),
      },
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
    // Are they the same? Equivalence by the product: visit the reachable pairs of two maps; a pair with
    // treasure on one side only is a difference, and none at all proves the maps equivalent (F070:
    // maps you can't compare by eye). Map 0: even reds; map 1: 0 or 2 reds (they first differ on rrrr);
    // map 2: reds mod 4 in {0, 2} (the same language as map 0).
    (() => {
      const loopB = (ids) => ids.map((id) => ({ from: id, to: id, color: 'b' }));
      const even = {
        alphabet: ['r', 'b'], start: 'E',
        islands: [{ id: 'E', x: 190, y: 190, treasure: true }, { id: 'O', x: 450, y: 190, treasure: false }],
        routes: [{ from: 'E', to: 'O', color: 'r' }, { from: 'O', to: 'E', color: 'r' }, ...loopB(['E', 'O'])],
      };
      const upTo = {
        alphabet: ['r', 'b'], start: 'A',
        islands: [['A', 80, true], ['B', 200, false], ['C', 320, true], ['D', 440, false], ['X', 560, false]].map(([id, x, treasure]) => ({ id, x, y: 200, treasure })),
        routes: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'X'], ['X', 'X']].map(([from, to]) => ({ from, to, color: 'r' })).concat(loopB(['A', 'B', 'C', 'D', 'X'])),
      };
      const mod4 = {
        alphabet: ['r', 'b'], start: 'A',
        islands: [['A', 200, 110, true], ['B', 440, 110, false], ['C', 440, 290, true], ['D', 200, 290, false]].map(([id, x, y, treasure]) => ({ id, x, y, treasure })),
        routes: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].map(([from, to]) => ({ from, to, color: 'r' })).concat(loopB(['A', 'B', 'C', 'D'])),
      };
      return { id: 'pairs-same', kind: 'dfa', goal: { type: 'pairs', mode: 'explore', rounds: [[0, 1], [0, 2]], maps: [even, upTo, mod4] }, map: copy(even) };
    })(),

    // Beta 3 (Ari, 2026-12-14): the product's proof, in the main track; two more treasure rules in the Academy.
    {
      id: 'prove-product', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [{ type: 'order', steps: 6, wrong: 2 }], // Proof Blocks: δ* on pairs by induction ⇒ closure under ∩
      },
    },
    {
      id: 'captains-minus', kind: 'dfa',
      goal: { type: 'build', target: { combine: 'minus', charts: [copy(byId('red-sky').map), copy(evenBlues)] } },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 110, y: 120, treasure: false, fixed: true }], routes: [] },
      // (H, E) and (C, E) behave the same here (neither has treasure, and their routes agree), so 3 islands are enough.
      solution: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [
          { id: 'A', name: '(any, even blues)', x: 110, y: 120, treasure: false }, { id: 'C', name: '(H, O)', x: 110, y: 300, treasure: false },
          { id: 'D', name: '(C, O)', x: 420, y: 300, treasure: true },
        ],
        routes: [
          { from: 'A', to: 'A', color: 'r' }, { from: 'A', to: 'C', color: 'b' },
          { from: 'C', to: 'D', color: 'r' }, { from: 'C', to: 'A', color: 'b' },
          { from: 'D', to: 'D', color: 'r' }, { from: 'D', to: 'A', color: 'b' },
        ],
      },
    },
    {
      id: 'captains-xor', kind: 'dfa',
      goal: {
        type: 'build',
        target: {
          combine: 'xor',
          charts: [
            {
              alphabet: ['r', 'b'], start: 'S',
              islands: [{ id: 'S', x: 130, y: 190, treasure: false }, { id: 'R', x: 330, y: 100, treasure: true }, { id: 'X', x: 330, y: 280, treasure: false }],
              routes: [{ from: 'S', to: 'R', color: 'r' }, { from: 'S', to: 'X', color: 'b' }, { from: 'R', to: 'R', color: 'r' }, { from: 'R', to: 'R', color: 'b' }, { from: 'X', to: 'X', color: 'r' }, { from: 'X', to: 'X', color: 'b' }],
            },
            copy(byId('red-sky').map),
          ],
        },
      },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 110, y: 120, treasure: false, fixed: true }], routes: [] },
      solution: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [
          { id: 'A', name: '(start, not r)', x: 110, y: 190, treasure: false },
          { id: 'B', name: '(starts r, …r)', x: 300, y: 90, treasure: false }, { id: 'C', name: '(starts r, not r)', x: 520, y: 90, treasure: true },
          { id: 'D', name: '(starts b, not r)', x: 300, y: 300, treasure: false }, { id: 'E', name: '(starts b, …r)', x: 520, y: 300, treasure: true },
        ],
        routes: [
          { from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'D', color: 'b' },
          { from: 'B', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: 'b' }, { from: 'C', to: 'B', color: 'r' }, { from: 'C', to: 'C', color: 'b' },
          { from: 'D', to: 'E', color: 'r' }, { from: 'D', to: 'D', color: 'b' }, { from: 'E', to: 'E', color: 'r' }, { from: 'E', to: 'D', color: 'b' },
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

    // Ch 12 opening lesson (F059b): once a voyage is on an island, what came before no longer matters,
    // so a map sorts voyages into at most as many groups as it has islands. Map: "ends with rb".
    {
      id: 'same-island-lesson', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'choose', options: 4, answer: 0, show: 'map' }, // rb and brrb: same island, same results
          { type: 'match', left: ['ε', 'b', 'rr', 'brr', 'rb', 'rrbrb'], right: 3, answer: [0, 0, 1, 1, 2, 2], show: 'map' },
          { type: 'choose', options: 4, answer: 0 }, // u, v on one island: z wins after u ⇒ after v
          { type: 'choose', options: ['n', 'n+1', '2ⁿ', '∞'], answer: 0 }, // at most n groups
        ],
      },
      map: {
        alphabet: ['r', 'b'], start: 'N',
        islands: [{ id: 'N', x: 130, y: 210, treasure: false }, { id: 'R', x: 320, y: 110, treasure: false }, { id: 'T', x: 510, y: 210, treasure: true }],
        routes: [
          { from: 'N', to: 'R', color: 'r' }, { from: 'N', to: 'N', color: 'b' }, { from: 'R', to: 'R', color: 'r' },
          { from: 'R', to: 'T', color: 'b' }, { from: 'T', to: 'R', color: 'r' }, { from: 'T', to: 'N', color: 'b' },
        ],
      },
    },
    // A4 Impossible Treasure: a finite contrast that can be charted, then one that can't (goal.type 'impossible').
    {
      id: 'hoard-small', kind: 'dfa',
      goal: { type: 'build', target: { regex: '(rb∪br)?' } },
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
      id: 'hoard-endless', kind: 'nfa', retired: true, // replaced by runs-out (F059); the designer keeps the type
      goal: { type: 'impossible', letters: ['r', 'b'] },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 110, y: 200, treasure: true, fixed: true }], routes: [] },
    },
  );

  // ------------------------------------------------------------ beta chapters 8–12 and the epilogue
  LEVELS.push(
    // Ch 8 opening lesson: the subset construction on the "second-to-last is red" clone map (A, B, C),
    // ending with the general construction (Define it) and the general proof L(D) = L(N) (Proof Blocks).
    {
      id: 'one-ship-lesson', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'choose', options: ['{A,B}', '{A,C}', '{C}', '{A,B,C}'], answer: 1, show: 'map' }, // the fleet after rb
          { type: 'choose', options: ['{A,B}', '{A,B,C}', '{B,C}', '{A,C}'], answer: 1, show: 'map' },
          { type: 'pick', options: ['{A}', '{A,B}', '{A,C}', '{A,B,C}'], answers: [2, 3], show: 'map' },
          { type: 'define', parts: [3, 3, 3, 3], answer: [0, 0, 0, 0], show: ['map', 'solution'] }, // Define it (beta 3): the subset construction
          { type: 'order', steps: 5, wrong: 2 }, // Proof Blocks (beta 3): L(D) = L(N), from the chapter 7 fleet proof
        ],
      },
      map: copy(byId('chart-cloning').solution),
      solution: copy(byId('one-ship-bet').solution),
    },
    // Ch 8: the 2ⁿ blow-up. One ship for the "third from the end is red" clone map: 8 sets.
    (() => {
      const target = copy(byId('cloning-machine').map);
      const key = (set) => `{${[...set].sort().join(',')}}`;
      const next = (set, c) => {
        const out = new Set(['Q0']);
        if (c === 'r') out.add('Q1');
        if (set.has('Q1')) out.add('Q2');
        if (set.has('Q2')) out.add('Q3');
        return out;
      };
      const ids = ['S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
      const found = [new Set(['Q0'])];
      const routes = [];
      for (let i = 0; i < found.length; i++) {
        for (const c of ['r', 'b']) {
          const n = next(found[i], c);
          let j = found.findIndex((f) => key(f) === key(n));
          if (j < 0) (j = found.length, found.push(n));
          routes.push({ from: ids[i], to: ids[j], color: c });
        }
      }
      const at = (i) => ({ x: 90 + (i % 4) * 150, y: i < 4 ? 95 : 290 });
      return {
        id: 'one-ship-explode', kind: 'dfa',
        goal: {
          type: 'build', labels: true, target: { map: target }, par: { islands: 8, routes: 16 },
          questions: [{ type: 'choose', options: ['n+1', '2n', '2ⁿ', 'n²'], answer: 2 }], // n-th from the end: 2ⁿ sets
        },
        map: { alphabet: ['r', 'b'], start: 'S', islands: [{ id: 'S', ...at(0), treasure: false }], routes: [] },
        solution: { alphabet: ['r', 'b'], start: 'S', islands: found.map((f, i) => ({ id: ids[i], name: key(f), ...at(i), treasure: f.has('Q3') })), routes },
      };
    })(),

  );
  // Ch 9: gluing maps with sea currents (color null). The pieces are fixed; the player adds currents.
  LEVELS.push(...(() => {
      const fix = (islands, routes, start, frames) => ({
        alphabet: ['r', 'b'], start, frames, // frames: the labeled box around each piece (F051)
        islands: islands.map(([id, x, y, treasure]) => ({ id, x, y, treasure, fixed: true })),
        routes: routes.map(([from, to, color]) => ({ from, to, color, fixed: true })),
      });
      const plus = (m, routes, treasure = {}) => ({
        ...copy(m),
        islands: m.islands.map(({ fixed, ...i }) => ({ ...i, treasure: treasure[i.id] ?? i.treasure })),
        routes: m.routes.map(({ fixed, ...r }) => r).concat(routes.map(([from, to, color]) => ({ from, to, color }))),
      });
      const either = fix([['H', 70, 195, false], ['A', 230, 95, false], ['B', 470, 95, true], ['C', 230, 295, false], ['D', 470, 295, true]],
        [['A', 'B', 'r'], ['B', 'B', 'b'], ['C', 'D', 'b'], ['D', 'D', 'r']], 'H', [{ label: 'L', islands: ['A', 'B'] }, { label: 'K', islands: ['C', 'D'] }]);
      const concat = fix([['A', 120, 200, false], ['B', 260, 200, true], ['C', 400, 200, false], ['D', 540, 200, true]],
        [['A', 'A', 'r'], ['A', 'B', 'b'], ['C', 'D', 'r'], ['D', 'D', 'b']], 'A', [{ label: 'L', islands: ['A', 'B'] }, { label: 'K', islands: ['C', 'D'] }]);
      const star = fix([['S', 110, 200, false], ['A', 310, 200, false], ['B', 520, 200, true]], [['A', 'A', 'r'], ['A', 'B', 'b']], 'S', [{ label: 'L', islands: ['A', 'B'] }]);
      // The Shipwright (F074/F075): only the Hub is given; the pieces L, K and M are on the shelf, to copy in.
      const piece = (islands, routes) => ({
        alphabet: ['r', 'b'], start: islands[0][0],
        islands: islands.map(([id, x, y, treasure]) => ({ id, name: '', x, y, treasure })),
        routes: routes.map(([from, to, color]) => ({ from, to, color })),
      });
      const shipL = piece([['A', 130, 70, false], ['B', 320, 70, false], ['C', 510, 70, true]], [['A', 'B', 'r'], ['B', 'C', 'b']]);
      const shipK = piece([['D', 90, 320, false], ['E', 250, 320, true]], [['D', 'E', 'b']]);
      const shipM = piece([['F', 400, 320, false], ['G', 560, 320, true]], [['F', 'G', 'r']]);
      const ship = fix([['S', 320, 205, false]], [], 'S');
      const shipSolution = {
        alphabet: ['r', 'b'], start: 'S',
        islands: [{ id: 'S', x: 320, y: 205, treasure: false }, ...[shipL, shipK, shipM].flatMap((m) => m.islands.map((i) => ({ ...i, treasure: i.treasure && i.id === 'G' })))],
        routes: [...[shipL, shipK, shipM].flatMap((m) => m.routes),
          ...[['S', 'A'], ['S', 'D'], ['C', 'S'], ['E', 'S'], ['S', 'F']].map(([from, to]) => ({ from, to, color: null }))],
      };
      return [
        // Ch 9 opening lesson: L = {r} glued before K = {b}: only rb wins; gluing needs only starts and treasures.
        { id: 'glue-lesson', kind: 'lesson',
          goal: { type: 'lesson', questions: [
            { type: 'pick', options: ['r', 'b', 'rb', 'br', 'rbb'], answers: [2], show: 'map' },
            { type: 'choose', options: 4, answer: 0 },
          ] },
          map: {
            alphabet: ['r', 'b'], start: 'A', frames: [{ label: 'L', islands: ['A', 'B'] }, { label: 'K', islands: ['C', 'D'] }],
            islands: [{ id: 'A', x: 110, y: 200, treasure: false }, { id: 'B', x: 250, y: 200, treasure: false }, { id: 'C', x: 400, y: 200, treasure: false }, { id: 'D', x: 540, y: 200, treasure: true }],
            routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: null }, { from: 'C', to: 'D', color: 'b' }],
          } },
        { id: 'glue-either', kind: 'nfa', goal: { type: 'build', target: { regex: 'rb*∪br*' }, glue: true, par: { islands: 5, routes: 6 },
          questions: [{ type: 'define', parts: [3, 3, 3], answer: [0, 0, 0] }] }, // Define it (beta 3): the union NFA
          map: either, solution: plus(either, [['H', 'A', null], ['H', 'C', null]]) },
        { id: 'glue-concat', kind: 'nfa', goal: { type: 'build', target: { regex: 'r*brb*' }, glue: true, par: { islands: 4, routes: 5 },
          questions: [{ type: 'define', parts: [3, 3, 3], answer: [0, 0, 0] }] }, // Define it (beta 3): the concatenation NFA
          map: concat, solution: plus(concat, [['B', 'C', null]], { B: false }) },
        { id: 'glue-star', kind: 'nfa',
          goal: {
            type: 'build', target: { regex: '(r*b)*' }, glue: true, par: { islands: 3, routes: 4 },
            // Define it (beta 3, F139): the star NFA; its why explains the classic mistake on this level's L.
            questions: [{ type: 'define', parts: [3, 3, 3], answer: [0, 0, 0] }],
          },
          map: star, solution: plus(star, [['S', 'A', null], ['B', 'A', null]], { S: true }) },
        // Proof Blocks (beta 3): L(N) = L(N₁)L(N₂), both directions; ⊆ (lines 0–2) and ⊇ (lines 3–4) in either order.
        { id: 'prove-concat', kind: 'lesson',
          goal: { type: 'lesson', questions: [{ type: 'order', steps: 6, wrong: 2, after: { 3: [], 5: [2, 4] } }] } },
        // Academy (beta 3): reversal, moved out of the quiz. The reference DFA finds "starts with rb".
        { id: 'mirror-map', kind: 'nfa',
          goal: { type: 'build', target: { regex: '(r∪b)*br', charts: [{
            alphabet: ['r', 'b'], start: 'S',
            islands: [{ id: 'S', x: 120, y: 200, treasure: false }, { id: 'X', x: 320, y: 200, treasure: false }, { id: 'T', x: 520, y: 200, treasure: true }],
            routes: [{ from: 'S', to: 'X', color: 'r' }, { from: 'X', to: 'T', color: 'b' }, { from: 'T', to: 'T', color: 'r' }, { from: 'T', to: 'T', color: 'b' }],
          }] }, par: { islands: 3, routes: 4 } },
          map: { alphabet: ['r', 'b'], start: null, islands: [], routes: [] },
          // The recipe, every route turned around and treasure on the old start S. There is one old treasure island (T),
          // so the new start with its current can be skipped: start on T. (With the new start: 4 islands, 5 routes.)
          solution: {
            alphabet: ['r', 'b'], start: 'T',
            islands: [{ id: 'T', x: 150, y: 200, treasure: false }, { id: 'X', x: 340, y: 200, treasure: false }, { id: 'S', x: 530, y: 200, treasure: true }],
            routes: [{ from: 'T', to: 'T', color: 'r' }, { from: 'T', to: 'T', color: 'b' }, { from: 'T', to: 'X', color: 'b' }, { from: 'X', to: 'S', color: 'r' }],
          } },
        { id: 'glue-shipwright', kind: 'nfa',
          goal: { type: 'build', target: { regex: '(rb∪b)*r' }, glue: true, par: { islands: 8, routes: 9 },
            shelf: [{ name: 'L', map: shipL }, { name: 'K', map: shipK }, { name: 'M', map: shipM }] },
          map: ship, solution: shipSolution },
      ];
    })());
  LEVELS.push(
    // Ch 10: read code, which comes first, remove an island, no two reds.
    // Ch 10 opening lesson: reading parrot code (concatenation, ∪, star with zero times).
    {
      id: 'code-lesson', kind: 'lesson',
      goal: { type: 'lesson', questions: [
        { type: 'choose', options: ['(r∪b)(r∪b)', '(r∪b)*', 'rb∪br', '(rb)*'], answer: 0 },
        { type: 'choose', options: 4, answer: 0 },
      ] },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 320, y: 190, treasure: false }], routes: [] },
    },
    {
      id: 'code-read', kind: 'dfa',
      goal: {
        type: 'words', alphabet: ['r', 'b'],
        rounds: [
          { do: 'sort', set: 'r(r∪b)*', words: ['r', 'rbb', 'br', '', 'rrb'] },
          { do: 'sort', set: '(r∪b)*b', words: ['b', 'rb', 'bbr', '', 'rrbb'] },
          { do: 'sort', set: 'b*rb*', words: ['r', 'brb', 'rr', 'bbrb', 'b'] },
        ],
      },
    },
    {
      id: 'code-precedence', kind: 'dfa',
      goal: {
        type: 'words', alphabet: ['r', 'b', 'g'],
        rounds: [
          { do: 'sort', set: 'rb*', words: ['r', 'rb', 'rbb', 'rbrb', ''] },
          { do: 'sort', set: '(rb)*', words: ['', 'rb', 'rbrb', 'rbb', 'r'] },
          { do: 'sort', set: 'r∪bg', words: ['r', 'bg', 'rg', 'b'] },
          { do: 'sort', set: '(r∪b)g', words: ['rg', 'bg', 'r', 'g'] },
        ],
      },
    },
    // Ch 10 (beta 3): code maps and replacing an island, defined before any exercise (Ari, F131–F133),
    // then the replacing lemma as Proof Blocks. Replaces the old elimination lesson and level.
    {
      id: 'code-maps', kind: 'lesson',
      // A code map: routes carry parrot code. Its language is rb*(r∪b).
      map: {
        alphabet: ['r', 'b'], start: 'S',
        islands: [{ id: 'S', x: 110, y: 220, treasure: false }, { id: 'Q', x: 320, y: 220, treasure: false }, { id: 'F', x: 530, y: 220, treasure: true }],
        routes: [{ from: 'S', to: 'Q', color: null, code: 'rb*' }, { from: 'Q', to: 'F', color: null, code: 'r∪b' }],
      },
      goal: {
        type: 'lesson',
        // The notes' example: replace q (in r, loop b, out r) next to an old route p → s (b).
        other: {
          alphabet: ['r', 'b'], start: 'p',
          islands: [{ id: 'p', name: 'p', x: 110, y: 240, treasure: false }, { id: 'q', name: 'q', x: 320, y: 120, treasure: false }, { id: 's', name: 's', x: 530, y: 240, treasure: false }],
          routes: [{ from: 'p', to: 'q', color: 'r' }, { from: 'q', to: 'q', color: 'b' }, { from: 'q', to: 's', color: 'r' }, { from: 'p', to: 's', color: 'b' }],
        },
        questions: [
          { type: 'pick', options: ['rbbr', 'rr', 'rbb', 'r', 'rbrb', 'br'], answers: [0, 1, 2], show: 'map' },
          { type: 'define', parts: [3, 3, 3], answer: [0, 0, 0] },
          { type: 'choose', options: ['rb*r∪b', 'rb*r', 'rbr∪b', '(r∪b)b*r'], answer: 0, show: 'other' },
          { type: 'order', steps: 5, wrong: 2 },
        ],
      },
    },
    {
      id: 'code-no-rr', kind: 'dfa',
      goal: { type: 'regex', answer: '((r∪b)*rr(r∪b)*)ᶜ' },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 190, y: 200, treasure: true }, { id: 'B', x: 450, y: 200, treasure: true }],
        routes: [{ from: 'A', to: 'A', color: 'b' }, { from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'A', color: 'b' }],
      },
    },
    // Ch 10 (beta 3, F135, F137): Kleene's theorem, both directions, then "∩ and ᶜ add no power".
    {
      id: 'kleene-lesson', kind: 'lesson',
      goal: { type: 'lesson', questions: [{ type: 'order', steps: 5, wrong: 2 }, { type: 'order', steps: 5, wrong: 2 }, { type: 'order', steps: 4, wrong: 2 }] },
    },

    // Ch 11: twins, split the groups, witness sets.
    (() => {
      const m = copy(byId('differ-lagoons').goal.maps[1]); // ends with r, 3 islands: H, C (twin) and D (twin)
      m.islands.forEach((i) => { i.name = i.id; });
      const at = (id) => ({ ...copy(m), start: id });
      return { id: 'twins', kind: 'dfa', solutions: [''], map: at('H'), goal: { type: 'differ', other: at('C'), same: true, more: [{ map: 0, other: 1 }], maps: [at('C'), at('D')] } };
    })(),
    (() => {
      // "ends with rb", drawn with 5 islands: A ≡ E and B ≡ D.
      const five = {
        alphabet: ['r', 'b'], start: 'A',
        islands: [
          { id: 'A', name: 'A', x: 110, y: 200, treasure: false }, { id: 'B', name: 'B', x: 300, y: 90, treasure: false },
          { id: 'C', name: 'C', x: 520, y: 200, treasure: true }, { id: 'D', name: 'D', x: 300, y: 310, treasure: false },
          { id: 'E', name: 'E', x: 110, y: 340, treasure: false },
        ],
        routes: [
          { from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'E', color: 'b' }, { from: 'B', to: 'D', color: 'r' }, { from: 'B', to: 'C', color: 'b' },
          { from: 'C', to: 'D', color: 'r' }, { from: 'C', to: 'A', color: 'b' }, { from: 'D', to: 'B', color: 'r' }, { from: 'D', to: 'C', color: 'b' },
          { from: 'E', to: 'D', color: 'r' }, { from: 'E', to: 'A', color: 'b' },
        ],
      };
      // Retired (Ari, 2026-12-09, F056): partition refinement stays in the class notes (§11); kept for the split tests.
      return { id: 'split-groups', kind: 'dfa', retired: true, map: copy(five), goal: { type: 'split', maps: [five, copy(byId('merge-six').map)] } };
    })(),
    // Ch 11 opening lesson: islands that behave the same ("last parrot red", B ≡ C), and one voyage to tell two apart.
    {
      id: 'merge-lesson', kind: 'lesson',
      goal: { type: 'lesson', questions: [
        { type: 'choose', options: 3, answer: 1, show: 'map' }, { type: 'choose', options: ['ε', 'r', 'rr', 'b'], answer: 0, show: 'map' },
        { type: 'define', parts: [3, 3, 3, 3], answer: [0, 0, 0, 0] }, // Define it (beta 3): the merged map
      ] },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 130, y: 210, treasure: false }, { id: 'B', x: 340, y: 100, treasure: true }, { id: 'C', x: 520, y: 250, treasure: true }],
        routes: [
          { from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'A', color: 'b' }, { from: 'B', to: 'C', color: 'r' },
          { from: 'B', to: 'A', color: 'b' }, { from: 'C', to: 'B', color: 'r' }, { from: 'C', to: 'A', color: 'b' },
        ],
      },
    },
    // Mid-chapter lesson (F057): voyages told apart need different islands, so k of them prove a map needs k islands.
    {
      id: 'witness-lesson', kind: 'lesson',
      goal: { type: 'lesson', questions: [{ type: 'choose', options: 4, answer: 0 }, { type: 'number', answer: 2 }, { type: 'order', steps: 5, wrong: 2 }] }, // + Proof Blocks: the lower bound
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 320, y: 190, treasure: false }], routes: [] },
    },
    { id: 'witness-rb', kind: 'dfa', goal: { type: 'witness', language: '(r∪b)*rb', alphabet: ['r', 'b'], need: 3 }, solutions: ['', 'r', 'rb'] },
    // Ch 11 (beta 3, F144): words with the same future, ≡_L, its classes, and the class map (Myhill–Nerode).
    {
      id: 'same-future', kind: 'lesson',
      goal: { type: 'lesson', questions: [
        { type: 'pick', options: ['rr', 'br', 'rbr', 'ε', 'b', 'rb'], answers: [0, 1, 2] }, // ≡_L to r, L = ends with r
        { type: 'choose', options: ['2', '3', '4', 'infinitely many'], answer: 1, ordered: true }, // r's divisible by 3
        { type: 'define', parts: [3, 3, 3, 3], answer: [0, 0, 0, 0] }, // the class map
      ] },
    },
    { id: 'witness-third', kind: 'dfa', goal: { type: 'witness', language: '(r∪b)*r(r∪b)(r∪b)', alphabet: ['r', 'b'], need: 8 }, solutions: ['bbb', 'bbr', 'brb', 'brr', 'rbb', 'rbr', 'rrb', 'rrr'] },

    // Ch 12 (F058–F063): endings that tell rⁱ from rʲ, with numbers and then with letters; every map runs
    // out of islands; the pumping lemma and its classic exercises; regular or not, proved with letters.
    {
      id: 'separate-anbn', kind: 'dfa',
      goal: {
        type: 'separate', language: 'anbn', alphabet: ['r', 'b'], rounds: [['r', 'rr'], ['rr', 'rrrr'], ['rrr', 'rrrrr']],
        questions: [{ type: 'pick', options: ['bⁱ', 'bʲ', 'b', 'bⁱ⁺ʲ', 'rⁱbⁱ'], answers: [0, 1] }], // endings for rⁱ vs rʲ
      },
      solutions: ['b', 'bb', 'bbb'],
    },
    // The pigeonhole proof: a map with 3 islands, then with n (F059a, F063).
    {
      id: 'runs-out', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'choose', options: 4, answer: 0 }, // 4 voyages, 3 islands: two share
          { type: 'choose', options: ['rb, rrrb', 'rb, rrrbbb', 'r, rrrbbb', 'rrr, rrrb'], answer: 0 },
          { type: 'choose', options: 4, answer: 0 }, // n+1 voyages, n islands
          { type: 'pick', options: ['rⁱbⁱ, rʲbⁱ', 'rⁱbʲ, rʲbʲ', 'rⁱbⁱ, rʲbʲ', 'rⁱ, rʲbʲ'], answers: [0, 1] },
          { type: 'choose', options: ['rⁱbⁱ, rʲbⁱ', '(rb)ⁱ, (rb)ʲ', 'rⁱ, rʲ', 'bⁱ, bʲ'], answer: 0 }, // the legend: #r = #b
          { type: 'order', steps: 5, wrong: 2 }, // beta 3: the whole proof as Proof Blocks (the quiz asks it too)
        ],
      },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 320, y: 190, treasure: false }], routes: [] },
    },
    // The pumping lemma (F060): a loop on a concrete winning voyage, then with p, then the proof recipe.
    {
      id: 'pump-lesson', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          // Beta 3 (F151, F152): the statement first, then the example, the proof, and how a pumping proof works.
          { type: 'pick', options: ['2', '3', '4', '5'], answers: [2, 3], ordered: true, show: 'map' }, // pumping lengths of this map's language
          { type: 'point', what: 'island', answers: ['B', 'C'] }, // rbrbb stops twice on B and on C
          { type: 'pick', options: ['rbb', 'rbrbb', 'rbrbrbb', 'rbrb'], answers: [0, 1, 2], show: 'map' }, // xz, xyz, xyyz
          { type: 'order', steps: 5, wrong: 2 }, // Proof Blocks: why the lemma holds
          { type: 'define', parts: [3, 3, 3, 3], answer: [0, 0, 0, 0] }, // Define it: how a pumping proof works
          { type: 'choose', options: 4, answer: 0 }, // a split you can't break proves nothing (F061)
        ],
      },
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [{ id: 'A', x: 100, y: 230, treasure: false }, { id: 'B', x: 260, y: 230, treasure: false }, { id: 'C', x: 420, y: 120, treasure: false }, { id: 'D', x: 570, y: 230, treasure: true }],
        routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: 'b' }, { from: 'C', to: 'B', color: 'r' }, { from: 'C', to: 'D', color: 'b' }],
      },
    },
    // Classic pumping exercises, first with a number p, then with the letter p.
    {
      id: 'pump-anbn', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'pick', options: ['ε | r | rrbbb', 'r | rr | bbb', 'rr | rb | bb', 'ε | rrrb | bb', 'r | ε | rrbbb'], answers: [0, 1] }, // p = 3
          { type: 'choose', options: 4, answer: 0 }, // r | rr | bbb, i = 2: rrrrrbbb
          { type: 'choose', options: ['rᵖbᵖ', '(rb)ᵖ', 'rᵖ', 'r³b³'], answer: 0 },
          { type: 'choose', options: ['rᵐ, 1 ≤ m ≤ p', 'bᵐ, 1 ≤ m ≤ p', 'rᵐbᵐ', 'any part of w'], answer: 0 },
          { type: 'pick', options: ['i = 0', 'i = 1', 'i = 2', 'i = 3'], answers: [0, 2, 3] },
        ],
      },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 320, y: 190, treasure: false }], routes: [] },
    },
    {
      id: 'pump-more-reds', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'choose', options: ['rᵖ⁺¹bᵖ', 'rᵖbᵖ', 'r²ᵖbᵖ', 'rᵖ⁺¹'], answer: 0 },
          { type: 'pick', options: ['i = 0', 'i = 1', 'i = 2', 'i = 3'], answers: [0] }, // p = 3: rrrrbbb, r | r | rrbbb
          { type: 'choose', options: 4, answer: 0 }, // any p: xz = rᵖ⁺¹⁻ᵐbᵖ
        ],
      },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 320, y: 190, treasure: false }], routes: [] },
    },
    // Beta 3 (F158, F162): finite languages are regular, and what a DFA's size says about its language.
    {
      id: 'map-can-tell', kind: 'lesson',
      goal: { type: 'lesson', questions: [{ type: 'choose', options: 4, answer: 0 }, { type: 'order', steps: 4, wrong: 2 }, { type: 'order', steps: 3, wrong: 2 }] },
    },
    // Beta 3: the closure trick as a general lemma, then one use of it.
    {
      id: 'closure-trick', kind: 'lesson',
      goal: { type: 'lesson', questions: [{ type: 'order', steps: 4, wrong: 2 }, { type: 'choose', options: ['r*b*', '(r∪b)*', '(rb)*', 'rb*'], answer: 0 }] },
    },
    {
      id: 'reg-or-not', kind: 'dfa',
      goal: {
        type: 'regornot', alphabet: ['r', 'b'],
        rounds: [
          { language: 'equal', regular: false, proof: [{ options: ['rⁱ', '(rb)ⁱ', 'bⁱrⁱ'], answer: 0 }, { options: ['bⁱ', 'b', 'bⁱ⁺ʲ', 'rⁱ'], answer: 0 }] },
          { language: '(b∪rb*r)*b', regular: true, answer: '(b∪rb*r)*b' },
          { language: 'pal', regular: false, proof: [{ options: ['rⁱ', 'b', 'bⁱ', 'rb'], answer: 0 }] }, // family rⁱb, given
          { language: 'r*b*', regular: true, answer: 'r*b*' },
        ],
      },
      solutions: [null, '(b∪rb*r)*b', null, 'r*b*'],
    },
    // Ch 12 Academy: two more classic pumping exercises.
    {
      id: 'pump-squares', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'choose', options: ['r⁽ᵖ²⁾', 'rᵖ', 'r⁴', 'r²ᵖ'], answer: 0 },
          { type: 'choose', options: 4, answer: 0 }, // p = 2: rrrr, r | r | rr, i = 2: 5 reds
          { type: 'choose', options: 4, answer: 0 }, // p² < p² + m < (p+1)²
        ],
      },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 320, y: 190, treasure: false }], routes: [] },
    },
    {
      id: 'pump-ww', kind: 'lesson',
      goal: {
        type: 'lesson',
        questions: [
          { type: 'choose', options: ['rᵖbrᵖb', 'rᵖrᵖ', '(rb)ᵖ(rb)ᵖ', 'rbrb'], answer: 0 },
          { type: 'choose', options: 4, answer: 0 }, // y = rᵐ inside the first rᵖ
          { type: 'choose', options: 4, answer: 0 }, // each half ends with its one b
        ],
      },
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 320, y: 190, treasure: false }], routes: [] },
    },
    // Retired (F060, F061): the pumping duels. Their mode stays in limitsmode.js.
    { id: 'duel-anbn', kind: 'dfa', retired: true, goal: { type: 'duel', language: 'anbn', alphabet: ['r', 'b'], ps: [3, 4, 5] } },
    { id: 'duel-sigma', kind: 'dfa', retired: true, goal: { type: 'duel', language: '(r∪b)*', alphabet: ['r', 'b'], ps: [3, 4], giveUp: true } },

    // Retired (F079: it fits neither ch 12 nor ch 5). Kept for its tests.
    {
      id: 'any-treasure', kind: 'dfa', retired: true,
      map: {
        alphabet: ['r', 'b'], start: 'A',
        islands: [
          { id: 'A', x: 100, y: 120, treasure: false }, { id: 'B', x: 300, y: 70, treasure: false }, { id: 'C', x: 500, y: 120, treasure: false },
          { id: 'D', x: 540, y: 310, treasure: true }, { id: 'E', x: 110, y: 310, treasure: false }, { id: 'F', x: 320, y: 320, treasure: false },
        ],
        routes: [
          { from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'E', color: 'b' }, { from: 'B', to: 'C', color: 'r' }, { from: 'B', to: 'A', color: 'b' },
          { from: 'C', to: 'C', color: 'r' }, { from: 'C', to: 'D', color: 'b' }, { from: 'D', to: 'D', color: 'r' }, { from: 'D', to: 'D', color: 'b' },
          { from: 'E', to: 'F', color: 'r' }, { from: 'E', to: 'E', color: 'b' }, { from: 'F', to: 'E', color: 'r' }, { from: 'F', to: 'F', color: 'b' },
        ],
      },
      goal: {
        type: 'words', alphabet: ['r', 'b'],
        rounds: [
          { do: 'choose', text: true, options: ['yes', 'no'], answer: 0 },
          { do: 'build', want: { set: '(rb)*rrr*b(r∪b)*', length: 3 } },
          { do: 'choose', text: true, options: ['yes', 'no'], answer: 1 },
        ],
      },
    },
  );

  // ---------------------------------------------------------------- theme I: Academy challenges, ch 2–5
  // Harder practice (F064–F079): each uses only its own chapter's ideas, on a level type that exists.
  LEVELS.push(...(() => {
    const blank = { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 320, y: 190, treasure: false }], routes: [] };
    const make = (start, treasure, at, routes) => ({
      alphabet: ['r', 'b'], start,
      islands: Object.entries(at).map(([id, [x, y]]) => ({ id, x, y, treasure: treasure.includes(id) })),
      routes: routes.map(([from, color, to]) => ({ from, to, color })),
    });
    const ring = (ids, r, b, treasure, cx, cy, rx, ry) => make(ids[0], treasure,
      Object.fromEntries(ids.map((id, i) => [id, [Math.round(cx + rx * Math.sin((2 * Math.PI * i) / ids.length)), Math.round(cy - ry * Math.cos((2 * Math.PI * i) / ids.length))]])),
      ids.flatMap((id, i) => [[id, 'r', ids[(i + r) % ids.length]], [id, 'b', ids[(i + b) % ids.length]]]));
    const any = '(r∪b)';
    // in exactly one of two sets
    const xor = (a, b) => `((${a})∩(${b})ᶜ)∪((${a})ᶜ∩(${b}))`;

    // Ch 5: two rings of 8; in the second, the blue route from Q6 goes to Q3 instead of Q1.
    const q8 = ['Q0', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7'];
    const deep = ring(q8, 1, 3, ['Q0'], 320, 182, 205, 135);
    const deepBug = JSON.parse(JSON.stringify(deep));
    deepBug.routes.find((r) => r.from === 'Q6' && r.color === 'b').to = 'Q3';

    // Ch 5 twins: three pairs.
    const evenB2 = make('E', ['E'], { E: [200, 190], O: [440, 190] },
      [['E', 'r', 'E'], ['E', 'b', 'O'], ['O', 'r', 'O'], ['O', 'b', 'E']]);
    const evenB4 = make('B0', ['B0', 'B2'], { B0: [200, 100], B1: [440, 100], B2: [440, 290], B3: [200, 290] },
      [['B0', 'r', 'B0'], ['B0', 'b', 'B1'], ['B1', 'r', 'B1'], ['B1', 'b', 'B2'], ['B2', 'r', 'B2'], ['B2', 'b', 'B3'], ['B3', 'r', 'B3'], ['B3', 'b', 'B0']]);
    const endsRb = (tb) => make('A', ['T'], { A: [130, 250], R: [330, 110], T: [520, 250] },
      [['A', 'r', 'R'], ['A', 'b', 'A'], ['R', 'r', 'R'], ['R', 'b', 'T'], ['T', 'r', 'R'], ['T', 'b', tb]]);
    const hasRr3 = make('A', ['F'], { A: [130, 250], L: [330, 110], F: [520, 250] },
      [['A', 'r', 'L'], ['A', 'b', 'A'], ['L', 'r', 'F'], ['L', 'b', 'A'], ['F', 'r', 'F'], ['F', 'b', 'F']]);
    const hasRr4 = make('A', ['F', 'G'], { A: [110, 250], L: [270, 110], F: [450, 110], G: [530, 280] },
      [['A', 'r', 'L'], ['A', 'b', 'A'], ['L', 'r', 'F'], ['L', 'b', 'A'], ['F', 'r', 'F'], ['F', 'b', 'G'], ['G', 'r', 'F'], ['G', 'b', 'G']]);

    // Ch 4: reds minus blues stays within −2…2; the sink catches the rest.
    const apart = make('Z', ['M2', 'M1', 'Z', 'P1', 'P2'], { M2: [80, 150], M1: [200, 150], Z: [320, 150], P1: [440, 150], P2: [560, 150], S: [320, 310] },
      [['M2', 'r', 'M1'], ['M2', 'b', 'S'], ['M1', 'r', 'Z'], ['M1', 'b', 'M2'], ['Z', 'r', 'P1'], ['Z', 'b', 'M1'],
        ['P1', 'r', 'P2'], ['P1', 'b', 'Z'], ['P2', 'r', 'S'], ['P2', 'b', 'P1'], ['S', 'r', 'S'], ['S', 'b', 'S']]);

    return [
      // Ch 2: how many words of each length in {r, rb}*: the Fibonacci numbers.
      {
        id: 'words-count', kind: 'lesson',
        goal: {
          type: 'lesson',
          questions: [
            { type: 'number', answer: 5 }, // r r r r, rb r r, r rb r, r r rb, rb rb
            { type: 'number', answer: 13 },
            { type: 'choose', options: ['2ⁿ', 'n + 1', 'count(n − 1) + count(n − 2)', '2 · count(n − 1)'], answer: 2 },
          ],
        },
        map: copy(blank),
      },
      // Ch 2: same language or not? A word in exactly one of the two, when they differ.
      {
        id: 'words-same', kind: 'lesson',
        goal: {
          type: 'lesson',
          questions: [
            { type: 'choose', options: 2, answer: 1 },
            { type: 'voyage', want: [{ set: xor('(rb)*', 'r*b*') }] }, // rrb, rbrb, …
            { type: 'choose', options: 2, answer: 0 }, // both are every word
            { type: 'choose', options: 2, answer: 1 },
            { type: 'voyage', want: [{ set: xor('(rb∪r)*', '(rb)*r*') }] }, // rrb, …
          ],
        },
        map: copy(blank),
      },
      // Ch 3: a tail and a red circle; reason about the circle instead of sailing 100 parrots.
      {
        id: 'long-haul', kind: 'lesson',
        goal: {
          type: 'lesson',
          questions: [
            { type: 'point', what: 'island', endOf: 'r'.repeat(100) }, // E
            { type: 'point', what: 'island', endOf: 'rb'.repeat(50) }, // A
            { type: 'point', what: 'island', endOf: `${'r'.repeat(99)}b` }, // C
          ],
        },
        map: make('A', ['D'], { A: [90, 300], B: [210, 190], C: [340, 110], D: [540, 150], E: [450, 310] },
          [['A', 'r', 'B'], ['B', 'r', 'C'], ['C', 'r', 'D'], ['D', 'r', 'E'], ['E', 'r', 'C'],
            ['A', 'b', 'A'], ['B', 'b', 'A'], ['C', 'b', 'E'], ['D', 'b', 'C'], ['E', 'b', 'D']]),
      },
      // Ch 3: a winning voyage of exactly 9 parrots, never two blues in a row (15 of them: four blues).
      {
        id: 'rules-voyage', kind: 'lesson',
        goal: {
          type: 'lesson',
          questions: [
            { type: 'voyage', want: [{ set: any.repeat(9) }, { set: `(${any}*bb${any}*)ᶜ` }, { wins: true }], show: 'map' },
          ],
        },
        map: ring(['A', 'B', 'C', 'D', 'E'], 1, 2, ['D'], 320, 195, 170, 145),
      },
      // Ch 4: at every point, reds and blues differ by at most 2.
      {
        id: 'chart-apart', kind: 'dfa', requireComplete: true,
        goal: { type: 'build', target: { map: apart }, par: { islands: 6, routes: 12 } },
        map: { alphabet: ['r', 'b'], start: 'Z', islands: [{ id: 'Z', x: 320, y: 150, treasure: false, fixed: true }], routes: [] },
        solution: copy(apart),
      },
      // Ch 5: one wrong route deep inside; the shortest voyage that shows it has 6 parrots (bbbrrb).
      {
        id: 'differ-deep', kind: 'dfa', solutions: ['bbbrrb'],
        map: deep,
        goal: { type: 'differ', shortest: true, other: deepBug },
      },
      // Ch 5: look different but the same; look the same but differ; look different but the same.
      {
        id: 'differ-twins', kind: 'dfa', solutions: [null, 'rbb', null],
        map: evenB2,
        goal: {
          type: 'differ', other: evenB4, same: true,
          more: [{ map: 0, other: 1 }, { map: 2, other: 3 }],
          maps: [endsRb('A'), endsRb('T'), hasRr3, hasRr4],
        },
      },
    ];
  })());

  // ---------------------------------------------------------------- theme I: Academy challenges, ch 7–8
  LEVELS.push(...(() => {
    const blank = { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 320, y: 190, treasure: false }], routes: [] };
    // islands: [id, x, y, treasure?, name?]; routes: [from, color ('e' = a current), to]
    const make = (start, islands, routes) => ({
      alphabet: ['r', 'b'], start,
      islands: islands.map(([id, x, y, treasure = false, name]) => ({ id, x, y, treasure, ...(name ? { name } : {}) })),
      routes: routes.map(([from, color, to]) => ({ from, to, color: color === 'e' ? null : color })),
    });
    const row3 = (n = false) => [['S', 150, 200, false, n && 'S'], ['A', 310, 200, false, n && 'A'], ['T', 470, 200, true, n && 'T']];
    const loopS = [['S', 'r', 'S'], ['S', 'b', 'S']];

    // Ch 7: the 4th parrot from the end is red, and a parrot repeated 3 parrots later.
    const fourth = (n = false) => make('S', [['S', 90, 200, false, n && 'S'], ['A', 210, 200, false, n && 'A'], ['B', 330, 200, false, n && 'B'], ['C', 450, 200, false, n && 'C'], ['D', 570, 200, true, n && 'D']],
      [...loopS, ['S', 'r', 'A'], ['A', 'r', 'B'], ['A', 'b', 'B'], ['B', 'r', 'C'], ['B', 'b', 'C'], ['C', 'r', 'D'], ['C', 'b', 'D']]);
    const echo = make('S', [['S', 90, 190], ['R1', 220, 90], ['R2', 350, 90], ['R3', 480, 90], ['B1', 220, 290], ['B2', 350, 290], ['B3', 480, 290], ['T', 580, 190, true]],
      [...loopS, ['S', 'r', 'R1'], ['R1', 'r', 'R2'], ['R1', 'b', 'R2'], ['R2', 'r', 'R3'], ['R2', 'b', 'R3'], ['R3', 'r', 'T'],
        ['S', 'b', 'B1'], ['B1', 'r', 'B2'], ['B1', 'b', 'B2'], ['B2', 'r', 'B3'], ['B2', 'b', 'B3'], ['B3', 'b', 'T'], ['T', 'r', 'T'], ['T', 'b', 'T']]);
    const startOnly = (x, y) => ({ alphabet: ['r', 'b'], start: 'S', islands: [{ id: 'S', x, y, treasure: false, fixed: true }], routes: [] });

    // Ch 8, Matching Pairs: four clone maps (N) and their one-ship maps (D), shuffled.
    const N = [
      make('S', row3(), [...loopS, ['S', 'r', 'A'], ['A', 'b', 'T']]), // ends with rb
      make('S', row3(), [...loopS, ['S', 'r', 'A'], ['A', 'b', 'T'], ['T', 'r', 'T'], ['T', 'b', 'T']]), // has rb
      make('S', row3(), [['S', 'r', 'A'], ['A', 'r', 'A'], ['A', 'b', 'A'], ['A', 'b', 'T']]), // starts with r, ends with b
      make('S', row3(), [...loopS, ['S', 'r', 'A'], ['A', 'r', 'T'], ['A', 'b', 'T']]), // second-to-last is red
    ];
    const D = [
      make('S', row3(), [['S', 'r', 'A'], ['S', 'b', 'S'], ['A', 'r', 'A'], ['A', 'b', 'T'], ['T', 'r', 'T'], ['T', 'b', 'T']]), // has rb
      make('X', [['X', 170, 130], ['Y', 450, 130], ['Z', 450, 260, true], ['W', 170, 260, true]],
        [['X', 'r', 'Y'], ['X', 'b', 'X'], ['Y', 'r', 'Z'], ['Y', 'b', 'W'], ['Z', 'r', 'Z'], ['Z', 'b', 'W'], ['W', 'r', 'Y'], ['W', 'b', 'X']]), // second-to-last is red
      make('S', row3(), [['S', 'r', 'A'], ['S', 'b', 'S'], ['A', 'r', 'A'], ['A', 'b', 'T'], ['T', 'r', 'A'], ['T', 'b', 'S']]), // ends with rb
      make('S', row3(), [['S', 'r', 'A'], ['A', 'r', 'A'], ['A', 'b', 'T'], ['T', 'r', 'A'], ['T', 'b', 'T']]), // starts with r, ends with b
    ];

    // Ch 8, Explode or Not?: count the sets the one-ship construction reaches.
    const endsRbNamed = make('S', row3(true), [...loopS, ['S', 'r', 'A'], ['A', 'b', 'T']]);
    const evenOr = make('S', [['S', 100, 190, false, 'S'], ['A0', 300, 90, true, 'A0'], ['A1', 520, 90, false, 'A1'], ['B0', 300, 290, true, 'B0'], ['B1', 520, 290, false, 'B1']],
      [['S', 'e', 'A0'], ['S', 'e', 'B0'], ['A0', 'r', 'A1'], ['A1', 'r', 'A0'], ['A0', 'b', 'A0'], ['A1', 'b', 'A1'], ['B0', 'b', 'B1'], ['B1', 'b', 'B0'], ['B0', 'r', 'B0'], ['B1', 'r', 'B1']]);

    // Ch 8, One Ship, Big Map: "ends with rb, or an even number of blues", with a current.
    const big = make('E', [['E', 110, 110, true], ['O', 110, 300], ['P', 320, 205], ['Q', 450, 95], ['T', 560, 280, true]],
      [['E', 'e', 'P'], ['E', 'r', 'E'], ['E', 'b', 'O'], ['O', 'r', 'O'], ['O', 'b', 'E'], ['P', 'r', 'P'], ['P', 'b', 'P'], ['P', 'r', 'Q'], ['Q', 'b', 'T']]);
    const bigOne = make('S0', [['S0', 100, 110, true, '{E,P}'], ['S1', 320, 70, true, '{E,P,Q}'], ['S2', 100, 300, false, '{O,P}'],
      ['S3', 540, 110, true, '{O,P,T}'], ['S4', 320, 320, false, '{O,P,Q}'], ['S5', 540, 300, true, '{E,P,T}']],
    [['S0', 'r', 'S1'], ['S0', 'b', 'S2'], ['S1', 'r', 'S1'], ['S1', 'b', 'S3'], ['S2', 'r', 'S4'], ['S2', 'b', 'S0'],
      ['S3', 'r', 'S4'], ['S3', 'b', 'S0'], ['S4', 'r', 'S4'], ['S4', 'b', 'S5'], ['S5', 'r', 'S1'], ['S5', 'b', 'S2']]);

    return [
      {
        id: 'chart-fourth', kind: 'nfa',
        goal: { type: 'build', target: { regex: '(r∪b)*r(r∪b)(r∪b)(r∪b)' }, par: { islands: 5, routes: 9 } },
        map: startOnly(90, 200),
        solution: fourth(),
      },
      {
        id: 'chart-echo', kind: 'nfa',
        goal: { type: 'build', target: { regex: '(r∪b)*(r(r∪b)(r∪b)r∪b(r∪b)(r∪b)b)(r∪b)*' }, par: { islands: 8, routes: 16 } },
        map: startOnly(90, 190),
        solution: echo,
      },
      {
        id: 'match-pairs', kind: 'lesson',
        goal: {
          type: 'lesson',
          questions: [{
            type: 'match', left: ['N1', 'N2', 'N3', 'N4'], right: ['D1', 'D2', 'D3', 'D4'], answer: [2, 0, 3, 1],
            show: { maps: [...N.map((map, k) => ({ name: `N${k + 1}`, map })), ...D.map((map, k) => ({ name: `D${k + 1}`, map }))] },
          }],
        },
        map: copy(blank),
      },
      {
        id: 'explode-count', kind: 'lesson',
        goal: {
          type: 'lesson',
          questions: [
            { type: 'number', answer: 3, show: { maps: [{ map: endsRbNamed }] } }, // {S}, {S,A}, {S,T}
            { type: 'number', answer: 5, show: { maps: [{ map: evenOr }] } }, // the start set is the only one with S
            { type: 'choose', options: ['m + k + 1', 'm · k', 'm · k + 1', '2ᵐ⁺ᵏ'], answer: 2 }, // the same with m and k
            { type: 'number', answer: 16, show: { maps: [{ map: fourth(true) }] } },
          ],
        },
        map: copy(blank),
      },
      {
        id: 'one-ship-big', kind: 'dfa',
        goal: { type: 'build', labels: true, target: { map: big }, par: { islands: 6, routes: 12 }, questions: [{ type: 'number', answer: 6 }] },
        map: { alphabet: ['r', 'b'], start: 'S0', islands: [{ id: 'S0', x: 100, y: 110, treasure: false }], routes: [] },
        solution: bigOne,
      },
    ];
  })());

  // ---------------------------------------------------------------- theme I: Academy challenges, ch 10 and 12
  LEVELS.push(...(() => {
    const make = (start, islands, routes) => ({
      alphabet: ['r', 'b'], start,
      islands: islands.map(([id, x, y, treasure = false]) => ({ id, x, y, treasure })),
      routes: routes.map(([from, color, to]) => ({ from, to, color })),
    });
    const code2 = make('E', [['E', 150, 210, true], ['W', 430, 110], ['F', 430, 310]],
      [['E', 'r', 'W'], ['W', 'b', 'W'], ['W', 'r', 'E'], ['E', 'b', 'F'], ['F', 'b', 'E']]);
    return [
      // Ch 10: nested stars; reds come in pairs, and blues outside a red pair come in pairs.
      {
        id: 'code-to-chart-2', kind: 'dfa',
        goal: { type: 'build', target: { regex: '(rb*r∪bb)*' }, showRegex: true, par: { islands: 3, routes: 5 } },
        map: { alphabet: ['r', 'b'], start: 'E', islands: [{ id: 'E', x: 150, y: 210, treasure: false, fixed: true }], routes: [] },
        solution: code2,
      },
      // Ch 10: an even number of reds and an even number of blues, in classic code (no ∩, no ᶜ).
      {
        id: 'code-even-even', kind: 'dfa',
        goal: { type: 'regex', answer: '(rr∪bb∪(rb∪br)(rr∪bb)*(rb∪br))*', ops: ['∪', '*', '(', ')', 'ε'] },
        map: make('A', [['A', 170, 110, true], ['B', 470, 110], ['C', 170, 300], ['D', 470, 300]],
          [['A', 'r', 'B'], ['B', 'r', 'A'], ['C', 'r', 'D'], ['D', 'r', 'C'], ['A', 'b', 'C'], ['C', 'b', 'A'], ['B', 'b', 'D'], ['D', 'b', 'B']]),
      },
      // Ch 10: a tangle of loops that is just "ends with rbr".
      {
        id: 'code-tangle', kind: 'dfa',
        goal: { type: 'regex', answer: '(r∪b)*rbr' },
        map: make('A', [['A', 100, 240], ['B', 260, 110], ['C', 420, 260], ['D', 560, 120, true]],
          [['A', 'b', 'A'], ['A', 'r', 'B'], ['B', 'r', 'B'], ['B', 'b', 'C'], ['C', 'r', 'D'], ['C', 'b', 'A'], ['D', 'r', 'B'], ['D', 'b', 'C']]),
      },
      // Ch 12: classic traps. Finite is regular; n ≠ m is not; #rb = #br is.
      {
        id: 'reg-tricky', kind: 'dfa',
        goal: {
          type: 'regornot', alphabet: ['r', 'b'],
          rounds: [
            { language: 'anbn100', regular: true, proof: [{ type: 'choose', options: 4, answer: 1 }, { type: 'number', answer: 101 }] },
            { language: 'neq', regular: false, proof: [{ options: ['rⁱ', '(rb)ⁱ', 'bⁱrⁱ'], answer: 0 }, { options: ['bⁱ', 'b', 'rⁱ', 'bⁱ⁺¹'], answer: 0 }] },
            { language: 'ε∪r∪b∪r(r∪b)*r∪b(r∪b)*b', regular: true, answer: 'ε∪r∪b∪r(r∪b)*r∪b(r∪b)*b' },
          ],
        },
        solutions: [null, null, '(r(r∪b)*r)∪(b(r∪b)*b)∪r∪b∪ε'],
      },
    ];
  })());

  return { PARROTS, LEVELS };
})();

if (typeof module !== 'undefined') module.exports = ArghLevels;
