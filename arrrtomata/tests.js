/*
 * Arrrtomata — self-tests. Run with `node arrrtomata/tests.js`, or open tests.html.
 * Returns a list of [name, ok, detail].
 */
const ArghTests = (() => {
  const node = typeof module !== 'undefined' && typeof window === 'undefined';
  const A = node ? require('./automaton.js') : Automaton;
  const R = node ? require('./regex.js') : Regex;
  const V = node ? require('./voyage.js') : Voyage;
  const G = node ? require('./goals.js') : Goals;
  const L = node ? require('./levels.js') : ArghLevels;
  const E = node ? require('./editor.js') : MapEditor;
  const I = node ? require('./i18n.js') : I18n;
  const CH = node ? require('./chapters.js') : ArghChapters;
  const C = node ? require('./campaign.js') : Campaign;
  const LC = node ? require('./levelcheck.js') : LevelCheck;
  const RT = node ? require('./routing.js') : Routing;
  const CL = node ? require('./custom.js') : CustomLevels;

  // Seeded PRNG so failures are reproducible.
  function mulberry32(seed) {
    return () => {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function allWords(alphabet, maxLen) {
    const out = [''];
    let layer = [''];
    for (let n = 1; n <= maxLen; n++) {
      layer = layer.flatMap((w) => alphabet.map((c) => w + c));
      out.push(...layer);
    }
    return out;
  }

  function randomMap(rand, { states = 1 + Math.floor(rand() * 5), alphabet = ['a', 'b'], epsilon = true } = {}) {
    const islands = Array.from({ length: states }, (_, i) => ({ id: `s${i}`, name: `s${i}`, treasure: rand() < 0.35 }));
    const routes = [];
    for (let i = 0; i < states; i++) {
      for (const c of [...alphabet, ...(epsilon ? [null] : [])]) {
        for (let j = 0; j < states; j++) {
          const p = c === null ? 0.12 : 0.3;
          if (rand() < p) routes.push({ from: `s${i}`, to: `s${j}`, color: c });
        }
      }
    }
    return { alphabet, islands, start: 's0', routes };
  }

  function randomRegex(rand, depth, alphabet = ['a', 'b']) {
    const r = rand();
    if (depth === 0 || r < 0.25) {
      const k = rand();
      if (k < 0.08) return 'ε';
      if (k < 0.12) return '∅';
      return alphabet[Math.floor(rand() * alphabet.length)];
    }
    const sub = () => randomRegex(rand, depth - 1, alphabet);
    if (r < 0.5) return `${sub()}${sub()}`;
    if (r < 0.7) return `(${sub()}|${sub()})`;
    const op = ['*', '+', '?'][Math.floor(rand() * 3)];
    return `(${sub()})${op}`;
  }

  /** Same language on every word up to maxLen? Returns the first word where they differ, or null. */
  function firstDifference(f, g, alphabet, maxLen) {
    for (const w of allWords(alphabet, maxLen)) if (f(w) !== g(w)) return w;
    return null;
  }

  function run() {
    const out = [];
    const check = (name, ok, detail = '') => out.push([name, !!ok, detail]);
    const RULE_LEVEL = {
      id: 'rule-clones', kind: 'nfa', textFrom: 'cloning-machine', solutions: ['brbb'],
      goal: { type: 'sail', rules: [{ pattern: '(r|b)(r|b)(r|b)(r|b)', hint: 'exactly 4 parrots' }, { pattern: 'b*rb*', hint: 'exactly one red parrot' }] },
      map: L.LEVELS.find((l) => l.id === 'cloning-machine').map,
    };
    const level = (id) => (id === 'rule-clones' ? RULE_LEVEL : L.LEVELS.find((l) => l.id === id));
    const W = 6;

    // ---------------------------------------------------------------- sample levels
    for (const lv of L.LEVELS.filter((l) => l.goal.type === 'sail')) {
      const problems = A.validate(lv.map, lv.kind, { complete: !!lv.requireComplete });
      check(`level "${lv.id}" is a valid ${lv.kind.toUpperCase()} map`, !problems.length, problems.join(' '));
      for (const w of lv.solutions) check(`level "${lv.id}": "${w}" wins`, G.checkSail(lv, w).pass, G.checkSail(lv, w).message);
    }
    for (const lv of L.LEVELS.filter((l) => l.goal.type === 'build')) {
      const startProblems = A.validate(lv.map, lv.kind);
      check(`chart "${lv.id}": the starting chart follows the ${lv.kind.toUpperCase()} rules`, !startProblems.length, startProblems.join(' '));
      check(`chart "${lv.id}": the starting chart is not already a solution`, !G.checkChart(lv, lv.map).pass);
      const res = G.checkChart(lv, lv.solution);
      check(`chart "${lv.id}": the reference solution passes with 3 stars`, res.pass && res.stars === 3, JSON.stringify(res));
      const keeps = lv.map.islands.filter((i) => i.fixed).every((i) => lv.solution.islands.some((j) => j.id === i.id))
        && lv.map.routes.filter((r) => r.fixed).every((r) => lv.solution.routes.some((q) => q.from === r.from && q.to === r.to && q.color === r.color))
        && lv.solution.start === lv.map.start;
      check(`chart "${lv.id}": the solution keeps every fixed part of the starting chart`, keeps);
      if (lv.goal.target.regex && lv.goal.par) {
        const dfaBest = A.size(A.minimize(R.toMap(lv.goal.target.regex, lv.map.alphabet)));
        check(`chart "${lv.id}": the par is no harder than the smallest DFA`, lv.goal.par.islands <= dfaBest.islands && lv.goal.par.routes <= dfaBest.routes);
      }
    }
    check('Twin Lagoons: no parrots at all is a valid voyage, and it wins (ε is in the language)', G.checkSail(level('twin-lagoons'), '').pass);
    {
      const lv = level('twin-lagoons');
      const t1e = G.checkTask(lv, '', 'nonEmpty'), t1 = G.checkTask(lv, 'rr', 'nonEmpty');
      const t2b = G.checkTask(lv, 'b', 'shortest'), t2 = G.checkTask(lv, '', 'shortest');
      check('quest tasks: winning with ε first gets a nudge to find a non-empty voyage', !t1e.pass && /empty word/.test(t1e.message) && t1.pass, t1e.message);
      check('quest tasks: the shortest voyage is ε, and a longer win is not accepted', !t2b.pass && t2.pass && /length 0/.test(t2.message), t2b.message);
      check('quest tasks: a voyage that misses the treasure fails any task', !G.checkTask(lv, 'r', 'nonEmpty').pass && !G.checkTask(lv, 'r', 'shortest').pass);
      check('quest tasks: "win" accepts ε too, and says so', G.checkTask(lv, '', 'win').pass && /empty word/.test(G.checkTask(lv, '', 'win').message));
      check('quest tasks: "win" accepts any winning voyage', G.checkTask(level('label-memory'), 'rbrrrr', 'win').pass && !G.checkTask(level('label-memory'), 'rr', 'win').pass);
    }
    check('Narrow Straits: "b" is lost at sea', A.run(level('narrow-straits').map, 'b').outcome === 'lost');
    check('Narrow Straits: "rbr" is stranded', A.run(level('narrow-straits').map, 'rbr').outcome === 'stranded');
    check('Narrow Straits: a lost ship uses no more parrots', A.run(level('narrow-straits').map, 'bbbb').parrotsUsed === 1);
    check('Red, then Blue: "rbr" and "bb" do not win', !A.accepts(level('two-steps').map, 'rbr') && !A.accepts(level('two-steps').map, 'bb'));

    // ---------------------------------------------------------------- stepping details
    {
      const m = level('cloning-machine').map;
      const rec = A.step(m, ['Q0'], 'r');
      check('cloning machine: a red parrot at Old Harbor splits the ship in two',
        rec.moves.length === 2 && rec.set.join() === 'Q0,Q1', JSON.stringify(rec));
      const rec2 = A.step(m, ['Q0', 'Q3'], 'b');
      check('cloning machine: a ship on Treasure Key with a parrot left sinks', rec2.sunk.join() === 'Q3', JSON.stringify(rec2));
    }
    {
      const m = level('sea-currents').map;
      const rec = A.step(m, ['P'], 'r');
      check('sea currents: landing on the Fork drifts clones to both reefs',
        rec.set.join() === 'F,B,G' && rec.currents.length === 2, JSON.stringify(rec));
      check('sea currents: "rbg" sinks every clone', A.run(m, 'rbg').outcome === 'lost');
    }

    // ---------------------------------------------------------------- validation
    {
      const bad = A.clone(level('cloning-machine').map);
      const p = A.validate(bad, 'dfa');
      check('validate: an NFA map fails DFA rules, naming the island', p.some((s) => s.includes('Island Q0 has 2 red routes')), p.join(' '));
      check('validate: a current fails DFA rules', A.validate(level('sea-currents').map, 'dfa').some((s) => s.includes('sea current')));
      check('validate: the same map is a fine NFA', !A.validate(bad, 'nfa').length);
      const broken = { alphabet: ['r', '|'], islands: [{ id: 'A' }], start: 'Z', routes: [{ from: 'A', to: 'B', color: 'g' }] };
      check('validate: bad color, missing start, unknown island and color are all reported', A.validate(broken).length === 4, A.validate(broken).join(' | '));
      check('isDeterministic', A.isDeterministic(level('two-steps').map) && !A.isDeterministic(level('cloning-machine').map) && !A.isDeterministic(level('sea-currents').map));
    }

    // ---------------------------------------------------------------- complete DFAs
    {
      const straits = level('narrow-straits').map;
      const p = A.validate(straits, 'dfa', { complete: true });
      check('complete: Narrow Straits misses 3 routes, each named', p.length === 3
        && p.includes('Island P has no blue route. On this map every island needs a route of every color.'), p.join(' | '));
      check('complete: Red, then Blue has every route', !A.validate(level('two-steps').map, 'dfa', { complete: true }).length);
      check('complete: the option is ignored for NFA maps', !A.validate(level('cloning-machine').map, 'nfa', { complete: true }).length);
      check('complete: without the option, missing routes are fine', !A.validate(straits, 'dfa').length);
      check('isComplete: levels 1, 2 and 4, and complete(Narrow Straits)',
        ['red-sky', 'twin-lagoons', 'two-steps'].every((id) => A.isComplete(level(id).map)) && A.isComplete(A.complete(straits)));
      check('isComplete: not Narrow Straits, not the NFA levels',
        !A.isComplete(straits) && !A.isComplete(level('cloning-machine').map) && !A.isComplete(level('sea-currents').map));
    }

    // ---------------------------------------------------------------- known minimal sizes
    const minIslands = (m) => A.minimize(m).islands.length;
    check('minimal DFA, "even reds": 2 islands', minIslands(level('twin-lagoons').map) === 2);
    check('minimal DFA, "ends with rb": 3 islands', minIslands(level('two-steps').map) === 3);
    check('minimal DFA, "third-to-last is red": 8 islands', minIslands(level('cloning-machine').map) === 8, minIslands(level('cloning-machine').map));
    check('minimal DFA, "r(b*|g*)": 4 islands (sink not counted)', minIslands(level('sea-currents').map) === 4, minIslands(level('sea-currents').map));
    check('complete() adds Davy Jones\' Locker to Narrow Straits',
      (() => { const c = A.complete(level('narrow-straits').map); return c.islands.length === 4 && c.routes.length === 8 && c.islands.some((i) => i.sink); })());
    {
      const redundant = {
        alphabet: ['r'], start: 'A',
        islands: [{ id: 'A', treasure: true }, { id: 'B', treasure: false }, { id: 'C', treasure: true }, { id: 'D', treasure: false }],
        routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: 'r' }, { from: 'C', to: 'D', color: 'r' }, { from: 'D', to: 'A', color: 'r' }],
      };
      check('minimize: a 4-island loop for "even length" shrinks to 2', minIslands(redundant) === 2);
      const empty = { alphabet: ['r'], start: 'A', islands: [{ id: 'A', treasure: false }, { id: 'B', treasure: true }], routes: [{ from: 'A', to: 'A', color: 'r' }] };
      check('empty language: minimize leaves one bare island; isEmpty; regex ∅',
        minIslands(empty) === 1 && A.minimize(empty).routes.length === 0 && A.isEmpty(empty) && R.toString(R.fromMap(empty)) === '∅');
    }

    // ---------------------------------------------------------------- language queries
    check('acceptedWords: "ends with rb" up to length 3', A.acceptedWords(level('two-steps').map, 3).join() === 'rb,rrb,brb');
    check('shortestAccepted: cloning machine → "rrr" (the map\'s color order breaks ties)', A.shortestAccepted(level('cloning-machine').map) === 'rrr');

    // ---------------------------------------------------------------- regex basics
    check('parse/print round trip', ['r(b|g)*', 'rb*|g+', '(rb)?r', 'ε|r', '(r|b)(r|b)'].every((s) => R.toString(R.parse(s)) === s),
      ['r(b|g)*', 'rb*|g+', '(rb)?r', 'ε|r', '(r|b)(r|b)'].map((s) => R.toString(R.parse(s))).join(' '));
    {
      let msg = '';
      try { R.parse('r(b|g', ['r', 'b', 'g']); } catch (e) { msg = e.message; }
      check('parse error: missing ")"', msg.startsWith("Missing ')'"), msg);
      msg = '';
      try { R.parse('ry', ['r', 'b']); } catch (e) { msg = e.message; }
      check('parse error: color not on the map', msg.includes("'y' is not a parrot color on this map"), msg);
      msg = '';
      try { R.parse('*r'); } catch (e) { msg = e.message; }
      check('parse error: dangling *', msg.includes('needs something before it'), msg);
    }
    check('matches: ε, ∅, + and ?', R.matches('ε', '') && !R.matches('∅', '') && !R.matches('r+', '') && R.matches('r+', 'rrr') && R.matches('rb?', 'r'));
    check('fromMap: even reds = (b|rb*r)* in some form',
      !firstDifference((w) => R.matches(R.fromMap(level('twin-lagoons').map), w), (w) => /^(b|rb*r)*$/.test(w), ['r', 'b'], 8),
      R.toString(R.fromMap(level('twin-lagoons').map)));

    // ---------------------------------------------------------------- randomized cross-checks
    const rand = mulberry32(20261203);
    let nfaFail = null, minFail = null, sizeFail = null, fixFail = null, regexMapFail = null, thompsonFail = null;
    let eqFail = null, cexFail = null;
    for (let t = 0; t < 200; t++) {
      const m = randomMap(rand);
      const d = A.determinize(m);
      const mn = A.minimize(m);
      const words = allWords(m.alphabet, W);
      for (const w of words) {
        const a = A.accepts(m, w);
        if (!nfaFail && a !== A.accepts(d, w)) nfaFail = `map #${t}, word "${w}"`;
        if (!minFail && a !== A.accepts(mn, w)) minFail = `map #${t}, word "${w}"`;
      }
      if (!sizeFail && (mn.islands.length > Math.max(1, d.islands.length) || !A.isDeterministic(d) || !A.isDeterministic(mn))) sizeFail = `map #${t}`;
      const mn2 = A.minimize(mn);
      if (!fixFail && (mn2.islands.length !== mn.islands.length || mn2.routes.length !== mn.routes.length)) fixFail = `map #${t}`;

      const re = R.fromMap(m);
      const reStr = R.toString(re);
      const diff = firstDifference((w) => A.accepts(m, w), (w) => R.matches(re, w), m.alphabet, W);
      if (!regexMapFail && diff !== null) regexMapFail = `map #${t}, regex ${reStr}, word "${diff}"`;
      const back = R.toMap(reStr, m.alphabet);
      const diff2 = firstDifference((w) => A.accepts(m, w), (w) => A.accepts(back, w), m.alphabet, W);
      if (!thompsonFail && diff2 !== null) thompsonFail = `map #${t}, regex ${reStr}, word "${diff2}"`;

      // Equivalence against another random map, and against itself after minimizing.
      const m2 = randomMap(rand);
      const eq = A.equivalent(m, m2);
      const brute = firstDifference((w) => A.accepts(m, w), (w) => A.accepts(m2, w), m.alphabet, W);
      if (!eqFail && (brute === null) !== eq.equal) {
        // A difference may only appear in longer words; then brute force must not have found one.
        if (!(eq.equal === false && brute === null && eq.counterexample.length > W)) eqFail = `pair #${t}`;
      }
      if (!eq.equal) {
        const w = eq.counterexample;
        const okSide = (eq.acceptedBy === 'first') === A.accepts(m, w) && A.accepts(m, w) !== A.accepts(m2, w);
        const shortest = brute === null || brute.length === w.length;
        if (!cexFail && !(okSide && shortest)) cexFail = `pair #${t}, word "${w}", brute "${brute}"`;
      }
      if (!eqFail && !A.equivalent(m, mn).equal) eqFail = `map #${t} vs its minimal DFA`;
    }
    check('200 random NFAs (with currents): determinize gives the same words (length ≤ 6)', !nfaFail, nfaFail || '');
    check('… minimize gives the same words', !minFail, minFail || '');
    check('… minimal DFA is deterministic and no bigger than the subset DFA', !sizeFail, sizeFail || '');
    check('… minimizing twice changes nothing', !fixFail, fixFail || '');
    check('… Regex.fromMap matches exactly the accepted words', !regexMapFail, regexMapFail || '');
    check('… Regex.toMap(Regex.fromMap(map)) accepts the same words', !thompsonFail, thompsonFail || '');
    check('… equivalent() agrees with brute force', !eqFail, eqFail || '');
    check('… counterexamples are shortest and accepted by exactly the side reported', !cexFail, cexFail || '');

    let rxFail = null, simpFail = null;
    for (let t = 0; t < 300; t++) {
      const src = randomRegex(rand, 4);
      const map = R.toMap(src, ['a', 'b']);
      const d = firstDifference((w) => A.accepts(map, w), (w) => R.matches(src, w), ['a', 'b'], W);
      if (!rxFail && d !== null) rxFail = `${src}, word "${d}"`;
      const simple = R.toString(R.simplify(R.parse(src)));
      const d2 = firstDifference((w) => R.matches(simple, w), (w) => R.matches(src, w), ['a', 'b'], W);
      if (!simpFail && d2 !== null) simpFail = `${src} → ${simple}, word "${d2}"`;
    }
    check('300 random regexes: Thompson map accepts exactly what the regex matches', !rxFail, rxFail || '');
    check('… simplify never changes the language', !simpFail, simpFail || '');

    // ---------------------------------------------------------------- voyages
    {
      const lv = level('cloning-machine');
      const word = 'rbrbbr';
      const a = new V(lv);
      for (const c of word) a.addParrot(c);
      const b = new V(lv, { wholeWord: true });
      b.commit(word);
      b.finish();
      const ref = A.run(lv.map, word);
      const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
      check('voyage: one-at-a-time and whole-word give the same trace as run()', same(a.trace, ref.trace) && same(b.trace, ref.trace));
      check('voyage: whole-word outcome after finish()', b.isOver && b.outcome === ref.outcome);
      check('voyage: one-at-a-time is not over until anchored', !a.isOver && a.outcome === null && a.anchor() === ref.outcome && a.isOver);
      a.undo();
      check('voyage: undo after anchoring removes one parrot and reopens the voyage', a.word === word.slice(0, -1) && !a.isOver
        && same(a.fleet, A.run(lv.map, word.slice(0, -1)).fleet));
      let threw = false;
      try { a.addParrot('g'); } catch (e) { threw = true; }
      check('voyage: unknown parrot colors are refused', threw);
      const c = new V(level('narrow-straits'), { wholeWord: true });
      c.commit('brb');
      c.next();
      check('voyage: whole-word voyage ends as soon as every ship is lost', c.isOver && c.outcome === 'lost' && c.remaining === 'rb' && c.next() === null);
    }

    // ---------------------------------------------------------------- goal checkers
    {
      const target = 'r(b*|g*)';
      const good = level('sea-currents').map;
      const r1 = G.checkBuild(good, { regex: target });
      check('checkBuild: Sea Currents map passes for r(b*|g*)', r1.pass, r1.message);
      check('checkBuild: but it is rejected as a DFA', !G.checkBuild(good, { regex: target, kind: 'dfa' }).pass);
      const mn = A.minimize(good);
      const r2 = G.checkBuild(mn, { regex: target, kind: 'dfa' });
      check('checkBuild: the minimal DFA passes with 3 stars', r2.pass && r2.stars === 3, JSON.stringify(r2));
      const r3 = G.checkBuild(level('twin-lagoons').map, { regex: target });
      check('checkBuild: a wrong map gets a shortest counterexample', !r3.pass && r3.counterexample === '' && r3.shouldAccept === false, r3.message);
      const r4 = G.checkBuild(level('two-steps').map, { accept: ['rb', 'brb'], reject: ['r', 'rbr'] });
      check('checkBuild: accept/reject word lists', r4.pass, r4.message);
      const r5 = G.checkRegex('(r|b)*r(r|b)(r|b)', level('cloning-machine').map);
      check('checkRegex: correct regex for the cloning machine', r5.pass, r5.message);
      const r6 = G.checkRegex('(r|b)*r(r|b)', level('cloning-machine').map);
      check('checkRegex: off-by-one regex gets a counterexample', !r6.pass && r6.counterexample === 'rb' && r6.regexMatches, r6.message);
      const r7 = G.checkRegex('r(b', level('cloning-machine').map);
      check('checkRegex: syntax errors are reported, not thrown', !r7.pass && r7.error, r7.message);

      const spec = { regex: '(rb)+', kind: 'dfa', requireComplete: true };
      const partial = A.minimize(R.toMap('(rb)+', ['r', 'b']));
      const r8 = G.checkBuild(partial, spec);
      check('checkBuild requireComplete: the partial minimal DFA is rejected', !r8.pass && r8.message.includes('has no blue route'), r8.message);
      const full = A.complete(partial);
      const r9 = G.checkBuild(full, spec);
      check('checkBuild requireComplete: the minimal complete DFA (with sink) gets 3 stars',
        r9.pass && r9.stars === 3 && r9.best.islands === 4 && r9.best.routes === 8, JSON.stringify(r9));
      const r10 = G.checkBuild(partial, { regex: '(rb)+', kind: 'dfa' });
      check('checkBuild without requireComplete: the partial map gets 3 stars', r10.pass && r10.stars === 3, JSON.stringify(r10));
      const none = { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', treasure: false }], routes: [{ from: 'A', to: 'A', color: 'r' }, { from: 'A', to: 'A', color: 'b' }] };
      const r11 = G.checkBuild(none, { regex: '∅', kind: 'dfa', requireComplete: true });
      check('checkBuild requireComplete: empty language is one island looping on every color', r11.pass && r11.stars === 3, JSON.stringify(r11));
    }

    // ---------------------------------------------------------------- map editor
    {
      const lv = level('chart-three-lagoons');
      const ed = new E(lv);
      const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
      check('editor: fixed islands can\'t be removed, but their name and treasure can change',
        !ed.removeIsland('Z').ok && ed.rename('Z', 'x').ok && ed.setTreasure('Z', false).ok && ed.setTreasure('Z', true).ok && ed.map.islands.length === 3);
      check('editor: a fixed route can\'t be removed', !ed.removeRoute(0).ok);
      check('editor: a fixed harbor can\'t be moved elsewhere', !ed.setStart('O').ok);
      check('editor: no sea currents on a DFA chart', !ed.addRoute('Z', 'O', null).ok);
      check('editor: a DFA can\'t replace a fixed route of the same color', !ed.addRoute('Z', 'T', 'r').ok);
      for (const [f, t, c] of [['O', 'T', 'r'], ['T', 'Z', 'r'], ['Z', 'Z', 'b'], ['O', 'O', 'b'], ['T', 'T', 'b']]) ed.addRoute(f, t, c);
      check('editor: drawing the five missing routes solves Three Lagoons', G.checkChart(lv, ed.toMap()).pass, G.checkChart(lv, ed.toMap()).message);
      const r = ed.addRoute('O', 'Z', 'r');
      check('editor: a second red route from a DFA island replaces the first, and says so',
        r.ok && r.message.includes('replaced') && ed.map.routes.filter((q) => q.from === 'O' && q.color === 'r').length === 1);
      ed.undo();
      check('editor: undo brings the replaced route back', G.checkChart(lv, ed.toMap()).pass);
      const before = JSON.stringify(ed.map);
      ed.redo();
      ed.undo();
      check('editor: redo then undo is a round trip', JSON.stringify(ed.map) === before);
      check('editor: a duplicate route is refused', !ed.addRoute('Z', 'Z', 'b').ok);

      const free = new E(level('chart-cloning'));
      const b = free.addIsland(300, 190).id;
      const c = free.addIsland(500, 190).id;
      check('editor: new islands get fresh ids', b === 'B' && c === 'C');
      for (const [f, t, col] of [['A', 'A', 'r'], ['A', 'A', 'b'], ['A', b, 'r'], [b, c, 'r'], [b, c, 'b']]) free.addRoute(f, t, col);
      free.setTreasure(c, true);
      free.setNote(c, 'Second-to-last was red');
      const res = G.checkChart(level('chart-cloning'), free.toMap());
      check('editor: an NFA chart with a cloning machine meets par', res.pass && res.stars === 3, JSON.stringify(res));
      check('editor: player notes stay out of the checked map', !free.toMap().islands.some((i) => 'playerNote' in i) && free.island(c).playerNote);
      check('editor: currents are allowed on NFA charts', free.addRoute(b, c, null).ok);
      check('editor: removing an island removes its routes', free.removeIsland(c).ok && !free.map.routes.some((q) => q.from === c || q.to === c));
      check('editor: the harbor can\'t be removed while other islands exist', !free.removeIsland('A').ok);
      free.resetToStart();
      check('editor: reset goes back to the starting chart, and can be undone', same(free.map, level('chart-cloning').map) && free.undo() && free.map.islands.length === 2);
      free.beginMove();
      free.moveIsland(b, 9999, -5);
      check('editor: moves stay on the map and a drag is one undo step', free.island(b).x === 615 && free.island(b).y === 30 && free.undo() && free.island(b).x === 300);
    }
    {
      const log = level('chart-captains-log');
      const two = { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', treasure: false }, { id: 'B', treasure: true }], routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'A', color: 'b' }] };
      const res = G.checkChart(log, two);
      check('word-list chart: a wrong chart is caught with a log entry', !res.pass && res.counterexample === 'rb' && res.shouldAccept === true, res.message);
      const big = A.clone(log.solution);
      big.islands.push({ id: 'X', treasure: false });
      big.routes.push({ from: 'X', to: 'X', color: 'r' });
      const res2 = G.checkChart(log, big);
      check('word-list chart: extra islands and routes cost stars against par', res2.pass && res2.stars === 2, JSON.stringify(res2));
    }

    // ---------------------------------------------------------------- parrot code (regex) levels
    for (const lv of L.LEVELS.filter((l) => l.goal.type === 'regex')) {
      const problems = A.validate(lv.map, lv.kind);
      check(`code "${lv.id}": the chart follows the ${lv.kind.toUpperCase()} rules`, !problems.length, problems.join(' '));
      const res = G.checkRegex(lv.goal.answer, lv.map);
      check(`code "${lv.id}": the reference answer ${lv.goal.answer} is accepted`, res.pass, res.message);
      const derived = R.toString(R.fromMap(lv.map));
      check(`code "${lv.id}": the engine's own regex (${derived}) is accepted too`, G.checkRegex(derived, lv.map).pass);
      check(`code "${lv.id}": ε alone is not an answer`, !G.checkRegex('ε', lv.map).pass);
    }
    for (const lv of L.LEVELS.filter((l) => l.goal.type === 'build' && l.goal.showRegex)) {
      check(`code "${lv.id}": the target regex reads with the chart's colors`, (() => { try { R.parse(lv.goal.target.regex, lv.map.alphabet); return true; } catch (e) { return false; } })());
    }
    {
      const lv = level('code-star');
      const a = G.checkRegex('b*b*r', lv.map);
      const b = G.checkRegex('b*', lv.map);
      check('checkRegex: any equivalent regex wins (b*b*r for b*r)', a.pass);
      check('checkRegex: a wrong regex gets a shortest voyage and says which side is wrong',
        !b.pass && b.counterexample === '' && b.regexMatches === true && b.message.includes('no parrots at all'), b.message);
    }

    // ---------------------------------------------------------------- puzzles: predict, rules, spot the difference
    {
      const inter = A.intersect(level('twin-lagoons').map, level('two-steps').map);
      check('intersect: even reds AND ends with rb, shortest word rrb', A.shortestAccepted(inter) === 'rrb', A.shortestAccepted(inter));
      const uni = A.product(level('red-sky').map, level('narrow-straits').map, 'or');
      check('product (or): accepts words of either map', A.accepts(uni, 'br') && A.accepts(uni, 'rb') && !A.accepts(uni, 'bb'));
      const rand2 = mulberry32(42);
      let bad = null;
      for (let t = 0; t < 80 && !bad; t++) {
        const m1 = randomMap(rand2), m2 = randomMap(rand2);
        const i = A.intersect(m1, m2), u = A.product(m1, m2, 'or');
        for (const w of allWords(['a', 'b'], 5)) {
          const a = A.accepts(m1, w), b = A.accepts(m2, w);
          if (A.accepts(i, w) !== (a && b) || A.accepts(u, w) !== (a || b)) { bad = `pair #${t}, word "${w}"`; break; }
        }
      }
      check('80 random NFA pairs: intersection and union accept the right words (length ≤ 5)', !bad, bad || '');
    }
    for (const lv of L.LEVELS.filter((l) => l.goal.type === 'predict')) {
      check(`predict "${lv.id}": the map follows the ${lv.kind.toUpperCase()} rules`, !A.validate(lv.map, lv.kind).length);
      const outcomes = lv.goal.rounds.map((w) => A.run(lv.map, w).outcome);
      check(`predict "${lv.id}": the voyages don't all end the same way`, new Set(outcomes).size >= 2, outcomes.join());
      const w = lv.goal.rounds[1];
      const truth = A.run(lv.map, w);
      const right = lv.goal.ask === 'fleet' ? { fleet: [...truth.fleet].reverse() } : { outcome: truth.outcome };
      const wrong = lv.goal.ask === 'fleet' ? { fleet: truth.fleet.slice(1) } : { outcome: truth.outcome === 'lost' ? 'treasure' : 'lost' };
      check(`predict "${lv.id}": a right guess passes (in any order), a wrong one doesn't`, G.checkPredict(lv, w, right).pass && !G.checkPredict(lv, w, wrong).pass);
      // "Lost at sea" is offered only on maps with a missing route (predict.js choices), so every
      // round must end in a way the player can choose.
      if (lv.goal.ask !== 'fleet') {
        const offered = ['treasure', 'stranded', ...(A.missingRoutes(lv.map).length ? ['lost'] : [])];
        check(`predict "${lv.id}": every voyage ends in an offered choice (${offered.join(', ')})`, outcomes.every((o) => offered.includes(o)), outcomes.join());
      }
    }
    {
      const complete = L.LEVELS.find((l) => l.id === 'predict-red-sky');
      const partial = L.LEVELS.find((l) => l.id === 'predict-straits');
      check('predict: "lost at sea" is not offered on Last Parrot Standing (complete map), and is on Lost at Sea', !A.missingRoutes(complete.map).length && A.missingRoutes(partial.map).length > 0);
    }
    for (const lv of [...L.LEVELS.filter((l) => l.goal.rules), RULE_LEVEL]) {
      let both = lv.map;
      for (const r of lv.goal.rules) both = A.intersect(both, R.toMap(r.pattern, lv.map.alphabet));
      check(`rules "${lv.id}": some voyage wins and follows every rule (shortest: ${A.shortestAccepted(both)})`, !A.isEmpty(both));
      const winsButBreaks = A.acceptedWords(lv.map, 6).find((w) => !G.checkSail(lv, w).patternOk);
      const res = G.checkSail(lv, winsButBreaks);
      check(`rules "${lv.id}": a winning voyage that breaks a rule doesn't pass`, winsButBreaks !== undefined && !res.pass && res.rulesOk.includes(false), winsButBreaks);
    }
    {
      const res = G.checkSail(level('rule-clones'), 'rbrb');
      check('rules: each rule is reported separately', res.rulesOk.join() === 'true,false');
    }
    for (const lv of L.LEVELS.filter((l) => l.goal.type === 'differ')) {
      const eq = A.equivalent(lv.map, lv.goal.other);
      check(`differ "${lv.id}": both charts follow the ${lv.kind.toUpperCase()} rules, and they differ (shortest: ${eq.counterexample})`,
        !A.validate(lv.map, lv.kind).length && !A.validate(lv.goal.other, lv.kind).length && !eq.equal);
      for (const w of lv.solutions) check(`differ "${lv.id}": "${w}" tells them apart`, G.checkDiffer(lv, w).pass);
      const agree = A.acceptedWords(lv.map, 5).find((w) => A.accepts(lv.goal.other, w));
      check(`differ "${lv.id}": a voyage on which they agree doesn't pass`, agree === undefined || !G.checkDiffer(lv, agree).pass);
    }
    {
      const loc = I.localizeLevel(level('differ-lagoons'));
      check('text: borrowed island names, and no clues on chart B', loc.map.islands[0].name === 'Island 0' && loc.map.islands[0].note
        && loc.goal.other.islands[0].name === 'Island 0' && !loc.goal.other.islands[0].note);
      check('text: rule hints keep their wording when the level has no text for them', I.localizeLevel(level('rule-clones')).goal.rules[1].hint === 'exactly one red parrot');
    }

    // ---------------------------------------------------------------- Captain's Academy
    {
      // Merging: two islands merge exactly when minimization puts them together.
      const rand3 = mulberry32(7);
      let bad = null;
      for (let t = 0; t < 120 && !bad; t++) {
        const d = A.complete(A.determinize(randomMap(rand3, { epsilon: false })));
        const ids = d.islands.map((i) => i.id);
        for (const p of ids) for (const q of ids) {
          if (p >= q || bad) continue;
          const diff = A.distinguish(d, p, q);
          if (diff) {
            // The word really tells them apart.
            if (A.accepts(A.startAt(d, p), diff.word) === A.accepts(A.startAt(d, q), diff.word)) bad = `map #${t}: ${p},${q} word "${diff.word}"`;
          } else if (!A.equivalent(A.merge(d, p, q), d).equal) bad = `map #${t}: merging ${p},${q} changed the language`;
        }
        // Merging every equivalent pair reaches the minimal size (minimize trims the dead island; complete adds it back).
        let m = d;
        for (let changed = true; changed;) {
          changed = false;
          const cur = m.islands.map((i) => i.id);
          outer: for (const p of cur) for (const q of cur) {
            if (p !== q && !A.distinguish(m, p, q)) { m = A.merge(m, p === m.start ? p : q === m.start ? q : p, p === m.start ? q : q === m.start ? p : q); changed = true; break outer; }
          }
        }
        const smallest = A.isEmpty(d) ? 1 : A.complete(A.minimize(d)).islands.length; // accepting nothing: one bare island
        if (!bad && m.islands.length !== smallest) bad = `map #${t}: merging left ${m.islands.length} islands, smallest is ${smallest}`;
      }
      check('120 random DFAs: distinguish finds a real difference, merging equal islands keeps the language, and merging reaches the minimal size', !bad, bad || '');
      for (const lv of L.LEVELS.filter((l) => l.goal.type === 'merge')) {
        const min = A.minimize(lv.map).islands.length;
        check(`merge "${lv.id}": a complete DFA with no dead island, ${lv.map.islands.length} islands down to ${min}`,
          !A.validate(lv.map, 'dfa', { complete: true }).length && min === A.complete(A.minimize(lv.map)).islands.length && min < lv.map.islands.length);
      }

      // Complement and the pigeonhole attack.
      let badC = null;
      let badP = null;
      const rand4 = mulberry32(99);
      const equalRB = (w) => [...w].filter((c) => c === 'r').length === [...w].filter((c) => c === 'b').length;
      for (let t = 0; t < 120; t++) {
        const m = randomMap(rand4, { alphabet: ['r', 'b'] });
        const c = A.complement(m);
        const w = allWords(['r', 'b'], 5).find((x) => A.accepts(c, x) === A.accepts(m, x));
        if (!badC && w !== undefined) badC = `map #${t}, word "${w}"`;
        const atk = A.pumpAttack(m);
        if (!badP && (A.accepts(m, atk.counterexample) === equalRB(atk.counterexample) || A.accepts(m, atk.inL) !== A.accepts(m, atk.notInL))) badP = `map #${t}`;
      }
      check('120 random NFAs: the complement accepts exactly the other words', !badC, badC || '');
      check('120 random NFAs: the pigeonhole attack always finds a voyage the chart gets wrong', !badP, badP || '');
      const hoard = level('hoard-endless');
      // A chart that counts correctly from −4 to +4: right on every voyage of up to 8 parrots.
      const counter = { alphabet: ['r', 'b'], start: 'd0', islands: [], routes: [] };
      for (let d = -4; d <= 4; d++) counter.islands.push({ id: `d${d}`, treasure: d === 0 });
      counter.islands.push({ id: 'far', treasure: false });
      counter.routes.push({ from: 'far', to: 'far', color: 'r' }, { from: 'far', to: 'far', color: 'b' });
      for (let d = -4; d <= 4; d++) {
        counter.routes.push({ from: `d${d}`, to: d < 4 ? `d${d + 1}` : 'far', color: 'r' });
        counter.routes.push({ from: `d${d}`, to: d > -4 ? `d${d - 1}` : 'far', color: 'b' });
      }
      const res = G.checkImpossible(hoard, counter);
      check('impossible: a chart right up to 8 parrots is beaten by the pigeonhole attack (rrrrrbbbbb)',
        !res.pass && res.reason === 'pigeonhole' && res.counterexample === 'rrrrrbbbbb' && res.message.includes('after 5 reds and after 6 reds'), res.message);
      const res2 = G.checkImpossible(hoard, hoard.map);
      check('impossible: a small chart is beaten by a short voyage first', !res2.pass && res2.reason === 'short' && res2.counterexample === 'rb', res2.message);

      // Set labels (subset construction).
      const one = level('one-ship-bet');
      const wrong = A.clone(one.solution);
      wrong.islands[1].name = '{A,C}';
      const unnamed = A.clone(one.solution);
      unnamed.islands[0].name = 'Harbor';
      check('labels: a wrong set label is caught, with the voyage that shows it', /after the voyage “r”.*\{A, B\}/.test(G.checkChart(one, wrong).message), G.checkChart(one, wrong).message);
      check('labels: an island without a set label is caught', !G.checkChart(one, unnamed).pass && G.checkChart(one, unnamed).message.includes('Harbor'));
      check('labels: island names work as well as ids', !G.subsetLabelProblems(
        { ...one.solution, islands: one.solution.islands.map((i) => ({ ...i, name: i.name.replace('A', 'Old Harbor') })) },
        { ...one.goal.target.map, islands: one.goal.target.map.islands.map((i) => (i.id === 'A' ? { ...i, name: 'Old Harbor' } : i)) }).length);
      const sub = A.determinize(one.goal.target.map);
      check('labels: the subset DFA the engine builds has the same size as the reference', sub.islands.length === one.solution.islands.length);
      // Combined targets.
      const and = level('captains-and');
      check('two captains: the combined target is the intersection of the two charts',
        A.equivalent(G.combined(G.buildSpec(and)), A.intersect(and.goal.target.charts[0], and.goal.target.charts[1])).equal);
    }

    // ---------------------------------------------------------------- level checker (designer)
    {
      const shippable = L.LEVELS.filter((l) => !l.custom);
      const failures = shippable.map((lv) => [lv.id, LC.check(lv, LC.textOf(lv))]).filter(([, r]) => !r.ok);
      check(`level checker: all ${shippable.length} levels in the game pass`, !failures.length,
        failures.map(([id, r]) => `${id}: ${r.items.filter((i) => i.status === 'error').map((i) => i.message).join(' / ')}`).join(' | '));
      const errorsOf = (lv, text = LC.textOf(lv)) => LC.check(lv, text, { existingIds: [] }).items.filter((i) => i.status === 'error').map((i) => i.message).join(' ');
      const sol = A.clone(level('chart-three-lagoons'));
      sol.solution.routes = sol.solution.routes.map((r) => (r.from === 'Z' && r.color === 'b' ? { ...r, to: 'O' } : r));
      check('level checker: a reference solution that fails is reported', /does not pass/.test(errorsOf(sol)), errorsOf(sol));
      const done = A.clone(level('chart-last-red'));
      done.map = A.clone(done.solution);
      check('level checker: a starting chart that already passes is reported', /already passes/.test(errorsOf(done)), errorsOf(done));
      const lost = A.clone(level('chart-three-lagoons'));
      // Redirect the locked route Z -r-> O to Z -r-> T: the map stays complete, but the locked part is gone.
      lost.solution.routes = lost.solution.routes.map((r) => (r.from === 'Z' && r.to === 'O' && r.color === 'r' ? { ...r, to: 'T' } : r));
      check('level checker: losing a locked part is reported', /locked part/.test(errorsOf(lost)), errorsOf(lost));
      const same = A.clone(level('differ-last-red'));
      same.goal.other = A.clone(same.map);
      check('level checker: two identical charts are reported', /exactly the same voyages/.test(errorsOf(same)), errorsOf(same));
      const wrong = A.clone(level('code-star'));
      wrong.goal.answer = 'b*';
      check('level checker: a wrong reference code is reported', /does not match the map/.test(errorsOf(wrong)), errorsOf(wrong));
      const noWin = A.clone(level('rule-clones'));
      noWin.goal.rules.push({ pattern: 'b*' });
      check('level checker: rules that no winning voyage can follow are reported', /follows every rule/.test(errorsOf(noWin)), errorsOf(noWin));
      const flat = A.clone(level('merge-even'));
      flat.map = A.minimize(flat.map);
      check('level checker: a merge chart that is already minimal is reported', /nothing to merge/.test(errorsOf(flat)), errorsOf(flat));
      const bad = A.clone(level('red-sky'));
      bad.id = 'Red Sky';
      const text = { ...LC.textOf(level('red-sky')), title: '', hints: [] };
      const res = LC.check(bad, text);
      check('level checker: a bad id and a missing title are errors, missing hints a warning',
        !res.ok && /lowercase/.test(res.items[0].message) && res.items.some((i) => /needs a title/.test(i.message)) && res.items.some((i) => i.status === 'warn' && /no hints/.test(i.message)));
      check('level checker: an existing id is a warning, not an error', LC.check(level('red-sky'), LC.textOf(level('red-sky')), { existingIds: ['red-sky'] }).items[0].status === 'warn');
    }
    {
      // The designer's editor can change locked parts and set locks.
      const ed = new E(level('chart-three-lagoons'), null, { designer: true });
      check('designer editor: locked parts can be changed and unlocked', ed.removeRoute(0).ok && ed.setFixed('Z', false).ok && ed.removeIsland('O').ok && !ed.island('Z').fixed);
      ed.setNote('Z', 'A clue');
      check('designer editor: notes are clues (note), not player notes', ed.island('Z').note === 'A clue' && !('playerNote' in ed.island('Z')));
      ed.addRoute('Z', 'T', 'r');
      ed.setAlphabet(['b', 'g']);
      check('designer editor: removing a color removes its routes', ed.map.routes.every((r) => r.color !== 'r') && ed.map.alphabet.join() === 'b,g');
      const player = new E(level('chart-three-lagoons'));
      check('player editor: setFixed is refused', !player.setFixed('Z', false).ok && player.island('Z').fixed);
    }

    // ---------------------------------------------------------------- extended regexes (& and ¬)
    {
      // The definition, by brute force: which words of length ≤ 5 does an AST describe?
      const sem = (n, w) => {
        switch (n.type) {
          case 'sym': return w === n.c;
          case 'eps': return w === '';
          case 'empty': return false;
          case 'alt': return sem(n.a, w) || sem(n.b, w);
          case 'and': return sem(n.a, w) && sem(n.b, w);
          case 'not': return !sem(n.a, w);
          case 'cat': return [...Array(w.length + 1).keys()].some((k) => sem(n.a, w.slice(0, k)) && sem(n.b, w.slice(k)));
          case 'opt': return w === '' || sem(n.a, w);
          case 'star': return w === '' || [...Array(w.length).keys()].some((k) => sem(n.a, w.slice(0, k + 1)) && sem(n, w.slice(k + 1)));
          case 'plus': return sem({ type: 'cat', a: n.a, b: { type: 'star', a: n.a } }, w);
          default: throw new Error(n.type);
        }
      };
      const rand5 = mulberry32(123);
      const gen = (d) => {
        const x = rand5();
        if (d === 0 || x < 0.2) return ['a', 'b', 'ε'][Math.floor(rand5() * 3)];
        const sub = () => gen(d - 1);
        if (x < 0.4) return `${sub()}${sub()}`;
        if (x < 0.55) return `(${sub()}|${sub()})`;
        if (x < 0.7) return `(${sub()}&${sub()})`;
        if (x < 0.85) return `¬(${sub()})`;
        return `(${sub()})${['*', '+', '?'][Math.floor(rand5() * 3)]}`;
      };
      let bad = null;
      for (let t = 0; t < 200 && !bad; t++) {
        const src = gen(3);
        const ast = R.parse(src);
        const m = R.toMap(ast, ['a', 'b']);
        for (const w of allWords(['a', 'b'], 5)) {
          const want = sem(ast, w);
          if (A.accepts(m, w) !== want || R.matches(ast, w, ['a', 'b']) !== want) { bad = `${src}, word "${w}"`; break; }
        }
        if (!bad && R.toString(R.parse(R.toString(ast))) !== R.toString(ast)) bad = `printing ${src}`;
      }
      check('200 random regexes with & and ¬: maps and matching agree with the definition (length ≤ 5)', !bad, bad || '');
      check('extended regex: precedence ¬ > concatenation > & > |', R.toString(R.parse('¬ab&c|d')) === '¬ab&c|d'
        && R.parse('¬ab').a.type === 'not' && R.parse('a&b|c').type === 'alt' && R.parse('a|b&c').b.type === 'and');
      check('extended regex: ∩, ∪ and ~ are accepted as aliases', R.toString(R.parse('a∩b∪~c')) === 'a&b|¬c');
      const lv = level('two-steps');
      check('checkRegex: an answer using & and ¬ is judged by meaning', G.checkRegex('(r|b)*b&¬((r|b)*bb)&¬b', lv.map).pass,
        G.checkRegex('(r|b)*b&¬((r|b)*bb)&¬b', lv.map).message);
    }

    // ---------------------------------------------------------------- routing
    {
      const all = [];
      for (const raw of L.LEVELS) {
        const lv = I.localizeLevel(raw); // with the real island names, which routes must avoid
        for (const m of [lv.map, lv.solution, lv.goal.other, ...((lv.goal.target && lv.goal.target.charts) || []), lv.goal.target && lv.goal.target.map]) if (m) all.push([lv.id, m]);
      }
      const found = all.flatMap(([id, m]) => RT.problems(m).map((p) => `${id}: ${p}`));
      check(`routing: in all ${all.length} maps of the game, no route crosses another island or an island's name, or runs along another route`, !found.length, found.slice(0, 5).join(' | '));
      const rand6 = mulberry32(77);
      let clean = 0;
      const N = 150;
      for (let t = 0; t < N; t++) {
        const isl = [];
        for (let tries = 0; isl.length < 3 + Math.floor(t % 4) && tries < 500; tries++) {
          const x = 60 + rand6() * 520, y = 60 + rand6() * 270;
          if (isl.every((i) => Math.hypot(i.x - x, i.y - y) >= 110)) isl.push({ id: `I${isl.length}`, x, y });
        }
        const routes = [];
        for (const a of isl) for (const c of ['r', 'b']) if (rand6() < 0.7) routes.push({ from: a.id, to: isl[Math.floor(rand6() * isl.length)].id, color: c });
        if (!RT.problems({ islands: isl, routes, start: 'I0', alphabet: ['r', 'b'] }).length) clean++;
      }
      check(`routing: random player maps (islands ≥ 110 apart) are clean at least 97% of the time (${clean}/${N})`, clean >= 0.97 * N);
    }

    // ---------------------------------------------------------------- your levels (shared packs)
    {
      const good = { level: A.clone(level('code-star')), strings: { 'level.code-star.title': 'Mine', 'level.code-star.intro': 'x'.repeat(5000), 'level.other.title': 'sneaky', 'chapter.first-voyages.title': 'hijack' } };
      const bad = { level: { id: 'Bad Id!', kind: 'dfa', goal: { type: 'sail' }, map: level('red-sky').map } };
      const broken = { level: { ...A.clone(level('red-sky')), id: 'broken', map: { alphabet: ['r', 'q'], islands: [], routes: [], start: 'Z' } } };
      const { pack, rejected } = CL.clean({ v: 1, title: 'Set', levels: [good, bad, broken] });
      const lv = pack.levels[0];
      check('shared packs: a level with a built-in id gets its own id, and its text keys follow', lv && lv.level.id === 'u-code-star' && lv.strings['level.u-code-star.title'] === 'Mine' && lv.level.custom);
      check('shared packs: only the level\'s own text is kept, length-limited', lv && !Object.keys(lv.strings).some((k) => !k.startsWith('level.u-code-star.')) && lv.strings['level.u-code-star.intro'].length === 2000);
      check('shared packs: bad ids and broken maps are rejected', pack.levels.length === 1 && rejected.length === 2, rejected.join());
      check('shared packs: anything that is not a pack is rejected', CL.clean({ hello: 1 }).pack.levels.length === 0 && CL.clean(null).rejected.length === 1);
    }

    // ---------------------------------------------------------------- campaign
    {
      const problems = C.validate(CH, L.LEVELS);
      check('campaign: every level is in exactly one chapter, and chapters unlock without cycles', !problems.length, problems.join(' '));
      const solved = new Set();
      const progress = (id) => (solved.has(id) ? 0 : null);
      let st = C.status(CH, progress);
      const open = () => CH.filter((c) => st.get(c.id).unlocked).map((c) => c.id).join();
      check('campaign: at the start only First Voyages is open', open() === 'first-voyages', open());
      CH[0].levels.slice(0, -1).forEach((id) => solved.add(id));
      st = C.status(CH, progress);
      check('campaign: a chapter opens only when the previous one is finished', open() === 'first-voyages');
      solved.add(CH[0].levels[CH[0].levels.length - 1]);
      for (const id of CH[1].levels) solved.add(id);
      st = C.status(CH, progress);
      check('campaign: finishing Drawing Charts opens chapter 3 and two Academy chapters',
        open() === 'first-voyages,drawing-charts,cloning-machine,merge-islands,two-captains', open());
      check('campaign: ?unlock=all opens everything', [...C.status(CH, () => null, { unlockAll: true }).values()].every((x) => x.unlocked));
      const soon = C.status([{ id: 'x', track: 'main', unlockAfter: null, levels: [] }], () => 0).get('x');
      check('campaign: chapters with no levels are "coming soon", never complete', soon.comingSoon && !soon.complete);
      check('campaign: next and previous levels stay inside a chapter',
        C.neighbor(CH, 'red-sky', 1) === 'predict-red-sky' && C.neighbor(CH, 'red-sky', -1) === null && C.neighbor(CH, 'label-memory', 1) === null);
      {
        // Where the landing page's start button goes.
        const done = new Set();
        const prog = (id) => (done.has(id) ? 0 : null);
        const n0 = C.nextLevel(CH, prog);
        done.add('red-sky');
        const n1 = C.nextLevel(CH, prog);
        for (const id of CH[0].levels) done.add(id);
        const n2 = C.nextLevel(CH, prog);
        for (const ch of CH) for (const id of ch.levels) done.add(id);
        check('campaign: next level starts at the first level, then continues; a finished chapter moves on; all solved → null',
          n0.levelId === 'red-sky' && !n0.started && n1.levelId === 'predict-red-sky' && n1.started
          && n2.levelId === CH[1].levels[0] && C.nextLevel(CH, prog) === null, JSON.stringify([n0, n1, n2]));
        done.clear();
        for (const ch of CH.filter((c) => c.track === 'main')) for (const id of ch.levels) done.add(id);
        check('campaign: after the main voyage, next level is in the Academy', CH.find((c) => c.id === C.nextLevel(CH, prog).chapterId).track === 'academy');
      }
      const cyc = [{ id: 'a', track: 'main', unlockAfter: 'b', levels: [] }, { id: 'b', track: 'main', unlockAfter: 'a', levels: [] }];
      check('campaign: an unlock cycle is reported', C.validate(cyc, []).some((p) => p.includes('cycle')));
    }

    // ---------------------------------------------------------------- text (i18n)
    {
      const missing = [];
      const need = (key) => { if (!I.has(key, 'en')) missing.push(key); };
      for (const lv of L.LEVELS) {
        for (const part of ['title', 'intro', 'hints']) need(`level.${lv.id}.${part}`);
        if (lv.goal.type === 'build') need(`level.${lv.id}.describe`);
        if (lv.goal.wordPattern) need(`level.${lv.id}.patternHint`);
        for (const isl of lv.map.islands) if (!I.has(`level.${lv.id}.island.${isl.id}`, 'en')) need(`level.${lv.textFrom || lv.id}.island.${isl.id}`);
        (lv.goal.rules || []).forEach((_, i) => need(`level.${lv.id}.rule.${i}`));
      }
      for (const ch of CH) for (const part of ['title', 'story', 'conceptTitle', 'concept', 'cs']) need(`chapter.${ch.id}.${part}`);
      for (const c of Object.keys(L.PARROTS)) need(`parrot.${c}`);
      // Keys built from parts at run time.
      for (const tool of ['move', 'island', 'route', 'delete']) need(`build.tool.${tool}`);
      for (const h of ['move', 'island', 'routeStart', 'routeEnd', 'delete']) need(`build.hint.${h}`);
      for (const o of ['treasure', 'stranded', 'lost']) (need(`goal.sail.${o}`), need(`outcome.${o}`));
      for (const task of ['nonEmpty', 'shortest', 'labelAll', 'win']) need(`task.${task}`);
      for (const op of ['|', '&', '¬', '*', '+', '?', '(', ')', 'ε', 'back', 'clear']) need(`regex.op.${op}`);
      for (const ty of ['sail', 'predict', 'build', 'regex', 'differ', 'merge', 'impossible']) need(`designer.type.${ty}`);
      for (const q of ['none', 'parity', 'name', 'nonEmpty', 'shortest']) need(`designer.quest.${q}`);
      for (const m of ['regex', 'lists', 'solution', 'and', 'or', 'not', 'subset']) need(`designer.target.${m}`);
      for (const k of ['tabChart1', 'tabChart2', 'tabClone', 'tabHelpChart', 'tabHelpClone']) need(`designer.${k}`);
      for (const k of ['ask.outcome', 'ask.fleet', 'target.regex', 'target.lists', 'target.solution', 'tabMap', 'tabMapBuild', 'tabSolution', 'tabOther', 'tabHelpMap', 'tabHelpSolution', 'tabHelpOther']) need(`designer.${k}`);
      need('build.tool.lock'); need('build.hint.lock');
      for (const k of ['home.levelSail', 'home.levelChart', 'home.levelCode', 'home.levelPredict', 'home.levelDiffer', 'home.levelRules', 'home.levelMerge', 'home.levelImpossible',
        'sail.legend', 'build.legend', 'code.legend', 'predict.legend', 'differ.legend', 'merge.legend', 'refs.complement', 'refs.clone', 'refs.chart']) need(k);
      if (node) {
        // Every literal key in the code and markup exists.
        const fs = require('fs');
        const path = require('path');
        const dir = __dirname;
        for (const f of fs.readdirSync(dir).filter((x) => /\.(js|html)$/.test(x) && x !== 'tests.js')) {
          const src = fs.readFileSync(path.join(dir, f), 'utf8');
          for (const m of src.matchAll(/\bt\(\s*'([\w.-]+)'/g)) need(m[1]);
          for (const m of src.matchAll(/data-i18n(?:-placeholder|-aria)?="([\w.-]+)"/g)) need(m[1]);
        }
      }
      check('text: every key the game uses exists in English', !missing.length, [...new Set(missing)].join(', '));
      check('text: every level has at least one hint', L.LEVELS.every((lv) => I.t(`level.${lv.id}.hints`).length > 0));
      const loc = I.localizeLevel(L.LEVELS.find((l) => l.id === 'twin-lagoons'));
      check('text: localizeLevel fills in names, clues and hints', loc.map.islands[0].name === 'Island 0'
        && loc.map.islands[0].note.startsWith('An even') && loc.hints.length === 3
        && !('name' in L.LEVELS.find((l) => l.id === 'twin-lagoons').map.islands[0]));
      check('text: plurals', I.plural('count.island', 1) === '1 island' && I.plural('count.route', 3) === '3 routes');
      check('text: color names', I.color('r') === 'Red' && I.color('b', true) === 'blue' && I.color(null) === 'Sea current');
      check('text: no key was looked up that does not exist', !I.missing.size, [...I.missing].join(', '));

      // Every language has the same keys (plural forms aside), the same kind of value, and the same {placeholders}.
      const langs = I.languages();
      const en = I.keys('en');
      const holes = (v) => [...[].concat(v).join(' ').matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
      const plural = (k) => /^count\./.test(k);
      for (const l of langs.filter((x) => x !== 'en')) {
        const keys = I.keys(l);
        const missingIn = en.filter((k) => !keys.includes(k) && !plural(k));
        const extra = keys.filter((k) => !en.includes(k) && !plural(k));
        check(`text (${l}): the same keys as English`, !missingIn.length && !extra.length, `missing: ${missingIn.slice(0, 12).join(', ')} | extra: ${extra.slice(0, 12).join(', ')}`);
        I.setLang(l);
        const bad = en.filter((k) => keys.includes(k) && !plural(k)).filter((k) => {
          I.setLang('en'); const a = I.t(k); I.setLang(l); const b = I.t(k);
          return Array.isArray(a) !== Array.isArray(b) || holes(a) !== holes(b) || (String(b).trim() === '' && String(a).trim() !== '');
        });
        check(`text (${l}): every string has the same {placeholders} and form as English`, !bad.length, bad.slice(0, 12).join(', '));
        I.setLang('en');
      }
      I.setLang('he');
      check('text (he): right-to-left, Hebrew plurals, parrot letters stay Latin',
        I.dir === 'rtl' && I.plural('count.island', 2) === 'שני איים' && I.plural('count.route', 5) === '5 נתיבים' && I.color('r') === 'אדום'
        && I.localizeLevel(level('red-sky')).map.islands[1].name === 'המפרץ האדום');
      const heMsg = G.checkRegex('b*', level('code-star').map).message;
      I.setLang('en');
      check('text (he): engine messages are translated too', /הקוד שלכם/.test(heMsg) && I.dir === 'ltr', heMsg);
    }

    return out;
  }

  return { run, allWords, randomMap, randomRegex };
})();

if (typeof module !== 'undefined' && typeof window === 'undefined') {
  module.exports = ArghTests;
  if (require.main === module) {
    const results = ArghTests.run();
    let failed = 0;
    for (const [name, ok, detail] of results) {
      if (!ok) failed++;
      console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${!ok && detail ? `\n      ${detail}` : ''}`);
    }
    console.log(`\n${results.length - failed}/${results.length} passed`);
    process.exit(failed ? 1 : 0);
  }
}
