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
  const BL = node ? require('./blocks.js') : Blocks;
  const CL = node ? require('./custom.js') : CustomLevels;
  const NM = node ? require('./notes.js') : NotesMd;
  /** A file next to tests.js, as text (node: fs; browser: a synchronous request, fine for a test page). */
  const readText = (rel) => {
    if (node) return require('fs').readFileSync(require('path').join(__dirname, rel), 'utf8');
    const x = new XMLHttpRequest();
    x.open('GET', rel, false);
    x.send();
    return x.status === 200 ? x.responseText : '';
  };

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
      // A chart may start empty (formula-block challenges: the first block becomes the start).
      const startProblems = lv.map.islands.length ? A.validate(lv.map, lv.kind) : [];
      check(`chart "${lv.id}": the starting chart follows the ${lv.kind.toUpperCase()} rules`, !startProblems.length, startProblems.join(' '));
      check(`chart "${lv.id}": the starting chart is not already a solution`, !G.checkChart(lv, lv.map).pass);
      const res = G.checkChart(lv, lv.solution);
      check(`chart "${lv.id}": the reference solution passes with 3 stars`, res.pass && res.stars === 3, JSON.stringify(res));
      const keeps = lv.map.islands.filter((i) => i.fixed).every((i) => lv.solution.islands.some((j) => j.id === i.id))
        && lv.map.routes.filter((r) => r.fixed).every((r) => lv.solution.routes.some((q) => q.from === r.from && q.to === r.to && q.color === r.color))
        && (lv.map.start === null || lv.solution.start === lv.map.start);
      check(`chart "${lv.id}": the solution keeps every fixed part of the starting chart`, keeps);
      // Gluing levels (goal.glue) give fixed pieces: their par is the glued NFA, bigger than the smallest DFA on purpose.
      if (lv.goal.target.regex && lv.goal.par && !lv.goal.glue) {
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
      check('quest tasks: "win" accepts any winning voyage', G.checkTask(lv, 'rbrb', 'win').pass && !G.checkTask(lv, 'rbb', 'win').pass);
      {
        const gate = level('gate');
        const [, twice, waste] = gate.goal.tasks;
        check('quest tasks with a rule: the voyage must win and match the rule',
          G.checkTask(gate, 'rbrbr', twice).pass && !G.checkTask(gate, 'rbrb', twice).pass && G.checkTask(gate, 'rr', waste).pass && G.checkTask(gate, 'brbr', waste).pass === false);
        const pass = level('red-sky').goal.tasks[1];
        check('lose task (red-sky): pass over the treasure but end elsewhere; a win or a voyage that never passes fails',
          G.checkTask(level('red-sky'), 'rb', pass).pass && !G.checkTask(level('red-sky'), 'br', pass).pass && !G.checkTask(level('red-sky'), 'bb', pass).pass
          && /ends somewhere else/.test(G.checkTask(level('red-sky'), 'br', pass).message));
        check('quest tasks with a rule: a win that breaks the rule says what is missing', /fewer than two ships/.test(G.checkTask(gate, 'r', twice).message), G.checkTask(gate, 'r', twice).message);
        check('quest tasks with a rule: every task of the gate has its text', gate.goal.tasks.every((tk) => I.opt(`level.gate.task.${tk.id}`, null) !== null));
      }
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
    {
      const [even, upTo, mod4] = level('pairs-same').goal.maps;
      const differ = (m1, m2) => firstDifference((w) => A.accepts(m1, w), (w) => A.accepts(m2, w), ['r', 'b'], 8);
      check('pairs-same: the first maps first differ on rrrr, the second maps are equivalent (minimal DFAs alike)',
        differ(even, upTo) === 'rrrr' && differ(even, mod4) === null && A.minimize(mod4).islands.length === 2);
    }
    check('chart-ends-rb question: the smallest map for "ends with rbr" has 4 islands',
      minIslands(R.toMap('(r∪b)*rbr', ['r', 'b'])) === level('chart-ends-rb').goal.questions[0].answer);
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
    check('parse/print round trip', ['r(b∪g)*', 'rb*∪g+', '(rb)?r', 'ε∪r', '(r∪b)(r∪b)', 'r∩bᶜ', '(rb)ᶜ', '(r*)ᶜ∪b'].every((s) => R.toString(R.parse(s)) === s),
      ['r(b∪g)*', 'rb*∪g+', '(rb)?r', 'ε∪r', '(r∪b)(r∪b)', 'r∩bᶜ', '(rb)ᶜ', '(r*)ᶜ∪b'].map((s) => R.toString(R.parse(s))).join(' '));
    check('typed stand-ins and old forms read the same: | & \' ¬ ~',
      [['r|b', 'r∪b'], ['r&b*', 'r∩b*'], ["(rb)'", '(rb)ᶜ'], ['¬(rb)', '(rb)ᶜ'], ['~r', 'rᶜ'], ['¬((r|b)*rr(r|b)*)', '((r∪b)*rr(r∪b)*)ᶜ']]
        .every(([a, b]) => R.toString(R.parse(a)) === b),
      ['r|b', 'r&b*', "(rb)'", '¬(rb)', '~r'].map((s) => R.toString(R.parse(s))).join(' '));
    check('postfix ᶜ binds like *: rbᶜ is r(bᶜ), (rb)ᶜ is everything but rb',
      R.toString(R.parse('rbᶜ')) === 'rbᶜ' && R.parse('rbᶜ').type === 'cat' && R.parse('(rb)ᶜ').type === 'not');
    check('ᶜ with nothing before it is an error', (() => { try { R.parse('ᶜr'); return false; } catch (e) { return e.name === 'RegexError'; } })());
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

      // Groups (theme G): move, copy, paste and remove several islands at once.
      const g = new E({ kind: 'nfa', map: { alphabet: ['r', 'b'], start: 'A', islands: [], routes: [] } });
      for (const [x, y] of [[100, 100], [200, 100], [300, 100]]) g.addIsland(x, y);
      g.addRoute('A', 'B', 'r'); g.addRoute('B', 'C', null); g.addRoute('C', 'A', 'b'); g.setTreasure('C', true);
      g.beginMove();
      const m = g.moveIslands(['A', 'B'], -500, 10);
      check('editor: a group moves together, stops at the edge with its shape, and is one undo step',
        m.dx === -75 && g.island('A').x === 25 && g.island('B').x === 125 && g.island('C').x === 300 && g.undo() && g.island('A').x === 100);
      const clip = g.copyGroup(['B', 'C']);
      check('editor: a copy keeps the routes between the copied islands only', clip.islands.length === 2 && clip.routes.length === 1 && clip.start === null);
      const steps = g.history.length;
      const p = g.pasteGroup(clip, 30, 30);
      check('editor: pasting adds new islands with new ids, names marked ′, treasure kept, as one undo step',
        p.ok && p.ids.length === 2 && g.map.islands.length === 5 && g.island(p.ids[0]).name === 'B′' && g.island(p.ids[1]).treasure
        && g.map.routes.some((q) => q.from === p.ids[0] && q.to === p.ids[1] && q.color === null) && g.history.length === steps + 1);
      const dfa = new E({ kind: 'dfa', map: { alphabet: ['r', 'b'], start: null, islands: [], routes: [] } });
      const pd = dfa.pasteGroup(g.copyGroup(['A', 'B', 'C']));
      check('editor: pasting into an empty DFA map leaves out the current, says so, and keeps the copied start',
        pd.ok && /left out/.test(pd.message) && dfa.map.routes.length === 2 && dfa.map.start === dfa.map.islands[0].id);
      check('editor: removing a group that holds the start (but not everything) is refused', !g.removeIslands(['A', 'B']).ok && g.map.islands.length === 5);
      const before5 = g.history.length;
      check('editor: removing a group removes its islands and routes in one undo step',
        g.removeIslands(p.ids).ok && g.map.islands.length === 3 && !g.map.routes.some((q) => p.ids.includes(q.from) || p.ids.includes(q.to)) && g.history.length === before5 + 1);
      const spot = g.pasteGroup(g.copyGroup(['A', 'B']));
      check('editor: a paste without a shift goes to a free spot, away from every island',
        spot.ok && spot.ids.every((id) => g.map.islands.filter((q) => q.id !== id).every((q) => Math.hypot(q.x - g.island(id).x, q.y - g.island(id).y) >= 90)));
      // The shelf (theme G2): a whole map pasted in its own frame, made smaller when it is big.
      const wide = { alphabet: ['r', 'b'], start: 'P', islands: [{ id: 'P', name: 'P', x: 40, y: 40, treasure: false }, { id: 'Q', name: 'Q', x: 600, y: 340, treasure: true }, { id: 'S', name: 'S', x: 320, y: 40, treasure: false }], routes: [{ from: 'P', to: 'Q', color: 'r' }] };
      const fitted = E.fit(new E({ kind: 'nfa', map: wide }).copyGroup(['P', 'Q', 'S']));
      const fx = fitted.islands.map((i) => i.x), fy = fitted.islands.map((i) => i.y);
      check('editor: a big map is made smaller to fit, but its islands stay apart',
        Math.max(...fx) - Math.min(...fx) <= 380 && Math.max(...fy) - Math.min(...fy) <= 230
        && fitted.islands.every((a) => fitted.islands.every((b) => a === b || Math.hypot(a.x - b.x, a.y - b.y) >= 80)));
      const sh = new E({ kind: 'nfa', map: { alphabet: ['r', 'b'], start: null, islands: [], routes: [] } });
      const pf = sh.pasteGroup(fitted, undefined, undefined, { frame: 'L' });
      check('editor: a map pasted from the shelf gets a frame with its label, and its start becomes the start',
        pf.ok && sh.map.frames.length === 1 && sh.map.frames[0].label === 'L' && sh.map.frames[0].islands.length === 3 && sh.map.start === pf.ids[0]);
      const two = { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', name: 'A', x: 100, y: 190, treasure: false }, { id: 'B', name: 'B', x: 300, y: 190, treasure: true }], routes: [{ from: 'A', to: 'B', color: 'r' }] };
      const placed = new E({ kind: 'nfa', map: { alphabet: ['r', 'b'], start: 'S', islands: [{ id: 'S', name: 'S', x: 130, y: 210, treasure: false }], routes: [] } });
      placed.pasteGroup(E.fit(two), undefined, undefined, { frame: 'L' });
      placed.pasteGroup(E.fit(two), undefined, undefined, { frame: 'K' });
      const fbox = (f) => { const g = f.islands.map((id) => placed.island(id)); return [Math.min(...g.map((i) => i.x)) - 48, Math.max(...g.map((i) => i.x)) + 48, Math.min(...g.map((i) => i.y)) - 60, Math.max(...g.map((i) => i.y)) + 56]; };
      const [bl, bk] = placed.map.frames.map(fbox);
      const inside = (b, i) => i.x > b[0] && i.x < b[1] && i.y > b[2] && i.y < b[3];
      check('editor: maps pasted from the shelf get frames that stay on the map, apart, and clear of the other islands',
        [bl, bk].every((b) => b[0] >= 0 && b[1] <= 640 && b[2] >= 0 && b[3] <= 380 && !inside(b, placed.island('S')))
        && !(bl[0] < bk[1] && bk[0] < bl[1] && bl[2] < bk[3] && bk[2] < bl[3]));
      sh.removeIsland(pf.ids[1]);
      check('editor: removing an island takes it out of its frame', sh.map.frames[0].islands.length === 2);
      sh.removeIslands(sh.map.islands.map((i) => i.id));
      check('editor: a frame left empty goes too', !sh.map.frames);
      const fixedEd = new E(lv);
      check('editor: a group with a fixed island can\'t be removed', !fixedEd.removeIslands(fixedEd.map.islands.map((i) => i.id)).ok);
    }
    {
      // Formula blocks (theme G3).
      const sig = ['r', 'b'];
      const Lm = R.toMap('rb*', sig), Km = R.toMap('br*', sig);
      const ast = R.parse('(L∩Kb)ᶜ*r', sig, { vars: ['L', 'K', 'Kb'] });
      check('regex: map names are atoms, the longest name first', R.toString(ast) === '((L∩Kb)ᶜ)*r' && JSON.stringify(ast).includes('"name":"Kb"'));
      const cases = [['L∪K', 'rb*∪br*'], ['LK', 'rb*br*'], ['L*', '(rb*)*'], ['(L∪K)ᶜ', '(rb*∪br*)ᶜ'], ['L∩K', '∅'], ['Lr', 'rb*r'], ['(LᶜK)*∪ε', '((rb*)ᶜbr*)*'], ['L∩(r∪b)*b', 'rb*b']];
      const wrong = cases.filter(([f, re]) => {
        const out = BL.build({ formula: f, maps: { L: Lm, K: Km } }, sig);
        return out.error || !A.equivalent(out.map, R.toMap(re, sig)).equal || out.map.islands.length !== A.minimize(R.toMap(re, sig)).islands.length;
      });
      check('blocks: a formula gives its language as the smallest map', !wrong.length, wrong.map((c) => c[0]).join(', '));
      check('blocks: an unfinished formula is an error, not a map', !!BL.build({ formula: '(L∩', maps: { L: Lm } }, sig).error && !!BL.build({ formula: '', maps: {} }, sig).error);
      const glued = { alphabet: sig, start: 'P', islands: [
        { id: 'P', name: 'P', x: 100, y: 190, treasure: false, formula: 'L', maps: { L: Lm } },
        { id: 'Q', name: 'Q', x: 400, y: 190, treasure: true, formula: 'K', maps: { K: Km } }], routes: [{ from: 'P', to: 'Q', color: null }] };
      check('blocks: a current from block L to block K glues them (L then K)', A.equivalent(BL.flatten(glued), R.toMap('rb*br*', sig)).equal);
      const into = { alphabet: sig, start: 'S', islands: [{ id: 'S', x: 60, y: 190, treasure: false }, { ...glued.islands[1] }], routes: [{ from: 'S', to: 'Q', color: 'b' }] };
      check('blocks: a route into a block goes to its start', A.equivalent(BL.flatten(into), R.toMap('bbr*', sig)).equal);
      const off = { alphabet: sig, start: 'Q', islands: [{ ...glued.islands[1], treasure: false }], routes: [] };
      check('blocks: with its treasure off, a block\'s treasure islands don\'t count', A.isEmpty(BL.flatten(off)));
      check('blocks: a map without blocks is left as it is', BL.flatten(Lm) === Lm);
      const colored = { ...glued, routes: [{ from: 'P', to: 'Q', color: 'r' }] };
      check('blocks: a colored route out of a block is a problem', BL.problems(colored).length === 1);
      const both = { alphabet: sig, start: 'P', islands: [{ id: 'P', x: 100, y: 190, treasure: true, formula: 'L∩K', maps: { L: Lm, K: Km } }], routes: [] };
      check('blocks: an operation not unlocked yet is a problem', BL.problems(both, new Set(['or'])).length === 1 && !BL.problems(both, new Set(['and'])).length);
      const passed = new Set(['two-captains']);
      const open = BL.ops((ch) => passed.has(ch));
      check('blocks: ∩ ∪ ᶜ open with the Two Captains quiz, the rest later', open.has('and') && open.has('or') && open.has('not') && !open.has('concat') && !open.has('star') && !open.has('letters'));
      check('blocks: a shelf map\'s name as an atom avoids parrot letters, operators and names taken', BL.atomName('r', sig) === 'r′' && BL.atomName('L∪K', sig) === 'LK' && BL.atomName('L', sig, ['L']) === 'L′');

      const be = new E({ kind: 'nfa', map: { alphabet: sig, start: null, islands: [], routes: [] } });
      const nb = be.addBlock(100, 190);
      be.setFormula(nb.id, 'L∪K', { L: Lm, K: Km });
      check('editor: a new block becomes the start, and its formula is one undo step', be.map.start === nb.id && be.undo() && be.island(nb.id).formula === '' && be.redo());
      const t2 = be.addIsland(400, 190).id;
      check('editor: only sea currents leave a block', !be.addRoute(nb.id, t2, 'r').ok && be.addRoute(nb.id, t2, null).ok && be.addRoute(t2, nb.id, 'r').ok);
      be.setTreasure(t2, true);
      check('editor: the map to check has the blocks opened up', A.equivalent(be.toMap(), R.toMap('(rb*∪br*)(r(rb*∪br*))*', sig)).equal && !be.toMap().islands.some(BL.isBlock));
      const bc = be.copyGroup([nb.id]);
      be.pasteGroup(bc, 0, 120);
      check('editor: a copied block keeps its formula and maps', be.map.islands.filter(BL.isBlock).length === 2 && be.map.islands.filter(BL.isBlock)[1].maps.K !== undefined);
      const oe = new E({ kind: 'nfa', map: { alphabet: sig, start: 'S', islands: [{ id: 'S', name: 'S', x: 60, y: 190, treasure: false }], routes: [] } });
      const ob = oe.addBlock(300, 190, 'L∪K', { L: Lm, K: Km }).id;
      oe.addRoute('S', ob, 'r');
      const ot = oe.addIsland(560, 300).id;
      oe.setTreasure(ot, true);
      oe.addRoute(ob, ot, null);
      const lang = oe.toMap();
      const op = oe.openBlock(ob);
      check('editor: opening a block up gives ordinary islands in a frame, with the same language',
        op.ok && !oe.map.islands.some(BL.isBlock) && oe.map.frames[0].label === 'L∪K' && A.equivalent(lang, oe.toMap()).equal);
      check('editor: an opened block closes back while unchanged', oe.canClose(op.ids[0]) && oe.closeBlock(op.ids[0]).ok && oe.map.islands.some(BL.isBlock) && A.equivalent(lang, oe.toMap()).equal);
      const op2 = oe.openBlock(oe.map.islands.find(BL.isBlock).id);
      oe.addRoute(op2.ids[0], op2.ids[0], 'b');
      check('editor: once its islands change, an opened block can\'t close back, but undo still works',
        !oe.canClose(op2.ids[0]) && !oe.closeBlock(op2.ids[0]).ok && oe.undo() && oe.undo() && oe.map.islands.some(BL.isBlock));
      const de = new E({ kind: 'dfa', map: { alphabet: sig, start: null, islands: [], routes: [] } });
      const db = de.addBlock(300, 190).id;
      check('editor: in a DFA map nothing leaves a block', !de.addRoute(db, de.addIsland(500, 190).id, 'r').ok);

      const many = (n, extra = []) => ({ alphabet: sig, start: 'I0', islands: [...Array.from({ length: n }, (_, k) => ({ id: `I${k}`, x: 0, y: 0 })), ...extra], routes: [] });
      check('routing: islands keep their size up to a load of 16, then shrink to 22 and 19 (never below)',
        RT.radius(many(16)) === 26 && RT.radius(many(17)) === 22 && RT.radius(many(22)) === 22 && RT.radius(many(23)) === 19 && RT.radius(many(60)) === 19);
      check('routing: a block counts by its width', RT.load(many(14, [{ id: 'B', x: 0, y: 0, formula: '(L∩K)ᶜ∪(L∪K)*∩L' }])) === 18 && RT.radius(many(14, [{ id: 'B', x: 0, y: 0, formula: 'L∩K' }])) === 26);
      const bmap = { alphabet: sig, start: 'A', islands: [{ id: 'A', name: 'A', x: 100, y: 190, treasure: false }, { id: 'B', name: 'B', x: 330, y: 190, treasure: true, formula: '(L∩K)ᶜ∪L', maps: {} }, { id: 'C', name: 'C', x: 560, y: 190, treasure: true }],
        routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: null }, { from: 'B', to: 'B', color: null }] };
      const hw = RT.blockHalf(bmap.islands[1], 26);
      const shapes = RT.layout(bmap, 26);
      const end = shapes[0].d.match(/-?\d+(\.\d+)?/g).map(Number).slice(-2);
      check('routing: a block is as wide as its formula, and a route into it ends at its edge',
        hw > 26 && hw <= 3.5 * 26 && Math.abs(end[0] - (330 - hw - 4)) < 3 && !RT.problems(bmap, 26).length, `${hw} ${end} ${RT.problems(bmap, 26)}`);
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
    {
      // Table levels: the right table passes; each wrong cell is reported by name.
      const tl = L.LEVELS.find((l) => l.id === 'captains-table');
      for (const [k, m] of tl.goal.maps.entries()) {
        const right = { start: m.start, accept: m.islands.filter((x) => x.treasure).map((x) => x.id), delta: {} };
        for (const isl of m.islands) for (const c of m.alphabet) {
          const r = m.routes.find((x) => x.from === isl.id && x.color === c);
          right.delta[`${isl.id}|${c}`] = r ? r.to : null;
        }
        const res = G.checkTable(m, right);
        const other = m.islands.find((x) => x.id !== m.start).id;
        const bad = G.checkTable(m, { ...right, start: other, accept: [], delta: { ...right.delta, [`${m.start}|r`]: undefined } });
        check(`table "${tl.id}" map ${k + 1}: the right table passes, and wrong cells are named`, res.pass && !bad.pass
          && bad.wrong.includes('start') && bad.wrong.includes(`${m.start}|r`) && m.islands.filter((x) => x.treasure).every((x) => bad.wrong.includes(`accept:${x.id}`)), bad.wrong.join());
      }
      check('table "captains-table": the second map has missing routes (written as —)', A.missingRoutes(tl.goal.maps[1]).length > 0);
      // Name the islands: right sentences pass; a wrong or missing one is reported.
      const mi = L.LEVELS.find((l) => l.id === 'memory-islands');
      const nm = (ans) => G.checkNames(mi.goal, ans);
      check('name the islands: the right sentences pass, a wrong one is named, a missing one is "open"',
        nm({ E: 2, W: 4 }).pass && nm({ E: 2, W: 0 }).wrong.join() === 'W' && nm({ E: 2 }).open && !nm({ E: 2 }).pass);
      // Find the broken route: only that route passes, and fixing it gives the map it should be.
      const pv = L.LEVELS.find((l) => l.id === 'prove-it');
      const br = pv.goal.route;
      check('broken route: only the broken route is accepted', pv.map.routes.filter((r) => G.checkBroken(pv.goal, r).pass).length === 1);
      const fixed = { ...pv.map, routes: pv.map.routes.map((r) => (r.from === br.from && r.color === br.color ? { ...r, to: pv.goal.fix } : r)) };
      const want = R.toMap(pv.goal.language, ['r', 'b']);
      check('broken route (prove-it): the map is wrong, and fixing that one route makes it right',
        !A.equivalent(pv.map, want).equal && A.equivalent(fixed, want).equal);
      // Spot the difference, chapter 5: "They are the same", shortest only, and test voyages.
      const la = L.LEVELS.find((l) => l.id === 'differ-lagoons');
      const [m0, m1] = la.goal.maps;
      check('look-alikes: the first pair differs and "same" is wrong; the second pair is equivalent and "same" is right',
        !G.checkSame(la.map, la.goal.other).pass && G.checkSame(m0, m1).pass && la.goal.more.length === 1);
      const sf = L.LEVELS.find((l) => l.id === 'differ-shortest');
      check('shortest first: the maps agree on every voyage up to length 3; rbrb passes, a longer difference does not',
        allWords(['r', 'b'], 3).every((w) => A.accepts(sf.map, w) === A.accepts(sf.goal.other, w))
        && G.checkDiffer(sf, 'rbrb').pass && !G.checkDiffer(sf, 'brbrb').pass && G.checkDiffer(sf, 'brbrb').longer);
      const dt = L.LEVELS.find((l) => l.id === 'differ-tests');
      const tr = (ws) => G.checkTests(dt.goal, ws, ['r', 'b']);
      check('test voyages: b, rb, rr catch all five broken maps; b alone does not; five voyages are too many',
        tr(['b', 'rb', 'rr']).pass && !tr(['b']).pass && tr(['b']).caught.filter(Boolean).length === 2 && tr(['', 'b', 'r', 'rb', 'rr']).tooMany);
      check('test voyages: every broken map really is broken', dt.goal.maps.every((m) => !A.equivalent(m, R.toMap(dt.goal.language, ['r', 'b'])).equal));
      const fx = L.LEVELS.find((l) => l.id === 'fix-map');
      check('fix the map: the given map gets rrb wrong, and agrees with the rule on rr and b',
        !A.accepts(fx.map, 'rrb') && R.matches(fx.goal.target.regex, 'rrb', ['r', 'b']) && A.accepts(fx.map, 'rr') && !A.accepts(fx.map, 'b'));
      // Two captains, chapter 6: names are the player's own (F036, F037); any right map passes.
      const ca = L.LEVELS.find((l) => l.id === 'captains-and');
      const caBare = { ...A.clone(ca.solution), islands: ca.solution.islands.map((i) => ({ ...i, name: i.id })) };
      const caOdd = { ...A.clone(ca.solution), islands: ca.solution.islands.map((i, k) => ({ ...i, name: k === 1 ? '(H, E)' : 'anything' })) };
      check('pairs: a right map passes whatever its islands are called', G.checkChart(ca, caBare).pass && G.checkChart(ca, caOdd).pass);
      check('pairs: what each island stands for matches the reference names', G.islandMeanings(ca, caBare).every((m, i) => m.meaning.replace(/\s/g, '') === ca.solution.islands[i].name.replace(/\s/g, '')),
        G.islandMeanings(ca, caBare).map((m) => m.meaning).join(' '));
      const ps = L.LEVELS.find((l) => l.id === 'pairs-same');
      const eqOf = ([i, j]) => A.equivalent(ps.goal.maps[i], ps.goal.maps[j]).equal;
      check('are they the same: the first pair differs, the second is equivalent', !eqOf(ps.goal.rounds[0]) && eqOf(ps.goal.rounds[1]));
      const sw = L.LEVELS.find((l) => l.id === 'captains-swap');
      check('opposite day: the starting map is complete, so swapping the treasure is the whole answer',
        !A.validate(sw.map, 'dfa', { complete: true }).length && G.checkChart(sw, sw.solution).pass);
      const cn = L.LEVELS.find((l) => l.id === 'captains-not');
      const swapOnly = { ...A.clone(cn.map), islands: cn.map.islands.map((i) => ({ ...i, treasure: !i.treasure })) };
      check('missing route trap: swapping the treasure alone fails', !G.checkChart(cn, swapOnly).pass);
      // The cloning machine, chapter 7: map B is the one-ship map for the same voyages; clones can all sink.
      const cm = L.LEVELS.find((l) => l.id === 'cloning-machine');
      const one = cm.goal.maps[cm.goal.beside];
      check('cloning machine: map B has no clones, 8 islands, and finds treasure on exactly the same voyages',
        !A.validate(one, 'dfa', { complete: true }).length && one.islands.length === 8 && A.equivalent(cm.map, one).equal && A.minimize(one).islands.length === 8);
      const cs = L.LEVELS.find((l) => l.id === 'clones-sink');
      check('clones sink: some voyages end with no ship at all, and some still win',
        cs.goal.rounds.some((w) => !A.run(cs.map, w).fleet.length) && cs.goal.rounds.some((w) => A.accepts(cs.map, w)));
      // A words level beside a map: its sort set is the map's language.
      const wm = L.LEVELS.find((l) => l.id === 'what-map-wants');
      const set = wm.goal.rounds[0].set;
      check('what-map-wants: the sorted set is exactly the language of the map (length ≤ 6)',
        allWords(['r', 'b'], 6).every((w) => A.accepts(wm.map, w) === R.matches(set, w, ['r', 'b'])) && set === wm.language);
      // The empty voyage wins exactly when the harbor has treasure.
      const ev = L.LEVELS.find((l) => l.id === 'empty-voyage');
      check('empty-voyage: on every map, ε wins exactly when the harbor has treasure, and both happen',
        ev.goal.maps.every((m) => A.accepts(m, '') === !!m.islands.find((x) => x.id === m.start).treasure)
        && new Set(ev.goal.maps.map((m) => A.accepts(m, ''))).size === 2);
    }
    for (const lv of L.LEVELS.filter((l) => l.goal.type === 'predict')) {
      // A round is a word on the level's map, or { word, map: k } on goal.maps[k].
      const wordOf = (r) => (typeof r === 'object' ? r.word : r);
      const mapOf = (r) => (typeof r === 'object' && r.map !== undefined ? lv.goal.maps[r.map] : lv.map);
      const maps = [lv.map, ...(lv.goal.maps || [])];
      check(`predict "${lv.id}": every map follows the ${lv.kind.toUpperCase()} rules`, maps.every((m) => !A.validate(m, lv.kind).length));
      const outcomes = lv.goal.rounds.map((r) => A.run(mapOf(r), wordOf(r)).outcome);
      check(`predict "${lv.id}": the voyages don't all end the same way`, new Set(outcomes).size >= 2, outcomes.join());
      const r1 = lv.goal.rounds[1];
      const w = wordOf(r1);
      const truth = A.run(mapOf(r1), w);
      const right = lv.goal.ask === 'fleet' ? { fleet: [...truth.fleet].reverse() } : { outcome: truth.outcome };
      const wrong = lv.goal.ask === 'fleet' ? { fleet: truth.fleet.slice(1) } : { outcome: truth.outcome === 'lost' ? 'treasure' : 'lost' };
      check(`predict "${lv.id}": a right guess passes (in any order), a wrong one doesn't`, G.checkPredict(lv, w, right, mapOf(r1)).pass && !G.checkPredict(lv, w, wrong, mapOf(r1)).pass);
      // "Lost at sea" is offered only on maps with a missing route (predict.js choices), so every
      // round must end in a way the player can choose.
      if (lv.goal.ask !== 'fleet') {
        const ok = lv.goal.rounds.every((r, i) => ['treasure', 'stranded', ...(A.missingRoutes(mapOf(r)).length ? ['lost'] : [])].includes(outcomes[i]));
        check(`predict "${lv.id}": every voyage ends in a choice its map offers`, ok, outcomes.join());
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
    for (const lv of L.LEVELS.filter((l) => l.goal.type === 'differ' && l.solutions.includes(null))) {
      // one solution per round: a voyage, or null for a pair that is the same
      const pairs = [[lv.map, lv.goal.other], ...lv.goal.more.map((r) => [lv.goal.maps[r.map], lv.goal.maps[r.other]])];
      check(`differ "${lv.id}": one answer per round`, pairs.length === lv.solutions.length);
      pairs.forEach(([m1, m2], i) => {
        const w = lv.solutions[i];
        check(`differ "${lv.id}" round ${i + 1}: ${w === null ? 'the maps are the same' : `"${w}" tells them apart`}`,
          !A.validate(m1, lv.kind).length && !A.validate(m2, lv.kind).length
          && (w === null ? G.checkSame(m1, m2).pass : A.accepts(m1, w) !== A.accepts(m2, w)));
      });
    }
    for (const lv of L.LEVELS.filter((l) => l.goal.type === 'differ' && !l.solutions.includes(null))) {
      const eq = A.equivalent(lv.map, lv.goal.other);
      check(`differ "${lv.id}": both charts follow the ${lv.kind.toUpperCase()} rules, and they differ (shortest: ${eq.counterexample})`,
        !A.validate(lv.map, lv.kind).length && !A.validate(lv.goal.other, lv.kind).length && !eq.equal);
      for (const w of lv.solutions) check(`differ "${lv.id}": "${w}" tells them apart`, G.checkDiffer(lv, w).pass);
      const agree = A.acceptedWords(lv.map, 5).find((w) => A.accepts(lv.goal.other, w));
      check(`differ "${lv.id}": a voyage on which they agree doesn't pass`, agree === undefined || !G.checkDiffer(lv, agree).pass);
    }
    {
      const loc = I.localizeLevel(level('differ-clones'));
      check('text: borrowed island names, and no clues on chart B', loc.map.islands[0].name === 'Cloning Dock' && loc.map.islands[0].note
        && loc.goal.other.islands[0].name === 'Cloning Dock' && !loc.goal.other.islands[0].note);
      check('text: rule hints keep their wording when the level has no text for them', I.localizeLevel(level('rule-clones')).goal.rules[1].hint === 'exactly one red parrot');
    }

    // Theme I, ch 2–5 Academy: the answers Ari approved (2026-12-10).
    {
      const QI = node ? require('./questions.js') : Questions;
      const WI = node ? require('./words.js') : WordGoals;
      const qs = (id) => level(id).goal.questions;
      const pass = (id, i, a) => QI.check(level(id), qs(id)[i], a).pass;
      const inStar = (n) => WI.allWords(['r', 'b'], n).filter((w) => w.length === n && R.matches('(r∪rb)*', w, ['r', 'b'])).length;
      check('words-count: 5 words of length 4 and 13 of length 6 in {r, rb}*; count(n) = count(n−1) + count(n−2)',
        inStar(4) === 5 && inStar(6) === 13 && [2, 3, 4, 5, 6, 7].every((n) => inStar(n) === inStar(n - 1) + inStar(n - 2))
        && pass('words-count', 0, '5') && pass('words-count', 1, '13') && pass('words-count', 2, 2));
      check('words-same: rrb and rbrb are in exactly one of (LK)*, L*K*; rrb in exactly one of (L∪K)*, L*K*; ε and rb are not',
        pass('words-same', 1, 'rrb') && pass('words-same', 1, 'rbrb') && !pass('words-same', 1, '') && !pass('words-same', 1, 'rb')
        && pass('words-same', 4, 'rrb') && !pass('words-same', 4, 'rbr'));
      check('words-same: (L∪K)* and (L*K*)* are both every word', A.equivalent(R.toMap('(r∪b)*', ['r', 'b']), R.toMap('(r*b*)*', ['r', 'b'])).equal);
      check('long-haul: r¹⁰⁰ ends on E, (rb)⁵⁰ on A, r⁹⁹b on C',
        pass('long-haul', 0, 'E') && pass('long-haul', 1, 'A') && pass('long-haul', 2, 'C') && !pass('long-haul', 0, 'C'));
      const nine = WI.allWords(['r', 'b'], 9).filter((w) => w.length === 9 && A.accepts(level('rules-voyage').map, w));
      check('rules-voyage: 127 winning voyages of 9 parrots, 15 of them without bb, all with 4 blues',
        nine.length === 127 && nine.filter((w) => !w.includes('bb')).length === 15 && nine.filter((w) => !w.includes('bb')).every((w) => w.split('b').length === 5)
        && pass('rules-voyage', 0, 'rrbrbrbrb') && !pass('rules-voyage', 0, 'rrrbbrbrb') && !pass('rules-voyage', 0, 'rbrbrbrb'));
      const apart = (w) => [...w].every((_, k) => Math.abs([...w.slice(0, k + 1)].reduce((d, c) => d + (c === 'r' ? 1 : -1), 0)) <= 2);
      check('chart-apart: the solution is "reds and blues within 2 at every point", in 6 islands',
        WI.allWords(['r', 'b'], 8).every((w) => A.accepts(level('chart-apart').solution, w) === apart(w)) && A.minimize(level('chart-apart').solution).islands.length >= 5);
      const dd = level('differ-deep');
      const eqd = A.equivalent(dd.map, dd.goal.other);
      check('differ-deep: the shortest voyage that tells the maps apart has 6 parrots (bbbrrb)', eqd.counterexample.length === 6 && G.checkDiffer(dd, 'bbbrrb').pass);
    }

    // Theme I, ch 7–8 Academy: the answers Ari approved (2026-12-10).
    {
      const QI = node ? require('./questions.js') : Questions;
      const fleets = (m) => { // the sets of islands the one-ship construction reaches (non-empty)
        const key = (f) => [...f].sort().join(',');
        const seen = new Set([key(A.run(m, '').fleet)]);
        const todo = [''];
        while (todo.length) {
          const w = todo.shift();
          for (const c of m.alphabet) { const f = A.run(m, w + c).fleet; if (f.length && !seen.has(key(f))) { seen.add(key(f)); todo.push(w + c); } }
        }
        return seen.size;
      };
      const min = (m) => A.minimize(A.determinize(m)).islands.length;
      check('chart-fourth: the 5-island clone map is right, and one ship needs 16 islands',
        level('chart-fourth').solution.islands.length === 5 && min(level('chart-fourth').solution) === 16);
      check('chart-echo: the 8-island clone map is right, and one ship needs 16 islands',
        level('chart-echo').solution.islands.length === 8 && min(level('chart-echo').solution) === 16);
      const mq = level('match-pairs').goal.questions[0];
      const own = mq.show.maps;
      check('match-pairs: each clone map N goes with exactly its D, and no other D',
        mq.answer.every((k, i) => own.slice(4).every((d, j) => A.equivalent(own[i].map, d.map).equal === (j === k))) && QI.check(level('match-pairs'), mq, [2, 0, 3, 1]).pass);
      const eq = level('explode-count').goal.questions;
      check('explode-count: 3, 5 and 16 sets', fleets(eq[0].show.maps[0].map) === 3 && fleets(eq[1].show.maps[0].map) === 5 && fleets(eq[3].show.maps[0].map) === 16);
      const counters = (m, k) => { // reds around m islands, or blues around k islands, from a start with two currents
        const isl = [{ id: 'S', x: 0, y: 0, treasure: false }, ...[...Array(m).keys()].map((i) => ({ id: `A${i}`, x: 0, y: 0, treasure: i === 0 })), ...[...Array(k).keys()].map((i) => ({ id: `B${i}`, x: 0, y: 0, treasure: i === 0 }))];
        const routes = [{ from: 'S', to: 'A0', color: null }, { from: 'S', to: 'B0', color: null },
          ...[...Array(m).keys()].flatMap((i) => [{ from: `A${i}`, to: `A${(i + 1) % m}`, color: 'r' }, { from: `A${i}`, to: `A${i}`, color: 'b' }]),
          ...[...Array(k).keys()].flatMap((i) => [{ from: `B${i}`, to: `B${(i + 1) % k}`, color: 'b' }, { from: `B${i}`, to: `B${i}`, color: 'r' }])];
        return fleets({ alphabet: ['r', 'b'], start: 'S', islands: isl, routes });
      };
      check('explode-count: counters of m and k give m · k + 1 sets', [[2, 2], [2, 3], [3, 4], [5, 2]].every(([m, k]) => counters(m, k) === m * k + 1));
      const big = level('one-ship-big');
      check('one-ship-big: the construction reaches 6 sets; the 6-island answer is right; 4 islands are enough',
        fleets(big.goal.target.map) === 6 && A.equivalent(big.solution, big.goal.target.map).equal && min(big.goal.target.map) === 4 && G.checkChart(big, big.solution).stars === 3);
    }

    // Theme I, ch 10 and 12 Academy: the answers Ari approved (2026-12-10).
    {
      const LMI = node ? require('./limits.js') : Limits;
      const ab = ['r', 'b'];
      const WI = node ? require('./words.js') : WordGoals;
      const c2 = level('code-to-chart-2');
      check('code-to-chart-2: the 3-island answer is (rb*r∪bb)*', A.equivalent(c2.solution, R.toMap('(rb*r∪bb)*', ab)).equal && A.minimize(c2.solution).islands.length === 3);
      const ee = level('code-even-even');
      const both = R.toMap('((b*rb*r)*b*)∩((r*br*b)*r*)', ab);
      check('code-even-even: the map is "even reds and even blues", and the classic answer passes with only ∪ * ( ) ε',
        A.equivalent(ee.map, both).equal && G.checkRegex(ee.goal.answer, ee.map, ee.goal.ops).pass);
      check('code-even-even: ∩ and ᶜ are refused, with where they are', !G.checkRegex('((b*rb*r)*b*)∩((r*br*b)*r*)', ee.map, ee.goal.ops).pass
        && G.forbiddenSymbol('(rr)ᶜ', ee.goal.ops).pos === 4 && G.forbiddenSymbol("rr'", ee.goal.ops).symbol === 'ᶜ' && G.forbiddenSymbol('(rr∪b)*', ee.goal.ops) === null);
      check('code-tangle: the tangle is "ends with rbr"', G.checkRegex('(r∪b)*rbr', level('code-tangle').map).pass);
      const tr = level('reg-tricky').goal.rounds;
      const rb = (i, j) => 'r'.repeat(i) + 'b'.repeat(j);
      check('reg-tricky round 1: rⁿbⁿ with n ≤ 100 has 101 voyages and about 200 islands', LMI.member('anbn100', rb(100, 100), ab) && !LMI.member('anbn100', rb(101, 101), ab)
        && !LMI.isNonregular('anbn100') && (() => { // the smallest map: rⁱ (101), "i more blues to go" (100), and the sink
          const cls = new Set();
          for (let i = 0; i <= 100; i++) { cls.add(`r${i}`); for (let j = 1; j <= i; j++) cls.add(`need${i - j}`); }
          return cls.size === 201;
        })());
      check('reg-tricky round 2: n ≠ m is not regular; rⁱ and rʲ are told apart by bⁱ', LMI.isNonregular('neq') && tr[1].regular === false
        && [[0, 1], [1, 3], [2, 5]].every(([i, j]) => LMI.separates('neq', 'r'.repeat(i), 'r'.repeat(j), 'b'.repeat(i), ab)));
      const cnt = (w, s) => [...w].filter((_, i) => w.slice(i, i + 2) === s).length;
      check('reg-tricky round 3: "as many rb as br" is exactly "starts and ends with the same parrot"',
        WI.allWords(ab, 9).every((w) => (cnt(w, 'rb') === cnt(w, 'br')) === R.matches(tr[2].answer, w, ab)));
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
      const odd = { ...A.clone(one.solution), islands: one.solution.islands.map((i, k) => ({ ...i, name: k === 1 ? '{A,C}' : 'Harbor' })) };
      check('labels: names are the player\'s own: a right map passes whatever its islands are called', G.checkChart(one, odd).pass);
      const bare = { ...A.clone(one.solution), islands: one.solution.islands.map((i) => ({ ...i, name: i.id })) };
      check('labels: what each island stands for is its set of clone islands', G.islandMeanings(one, bare).map((m) => m.meaning.replace(/\s/g, '')).sort().join(' ') === one.solution.islands.map((i) => i.name.replace(/\s/g, '')).sort().join(' '),
        G.islandMeanings(one, bare).map((m) => m.meaning).join(' '));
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
      const gameNotes = NM.gameText(readText('notes/levels.en.md')).levels;
      const learnLine = (lv) => !!(gameNotes[lv.id] && gameNotes[lv.id].during.length);
      const failures = shippable.map((lv) => [lv.id, LC.check(lv, LC.textOf(lv), { learnLine: learnLine(lv) })]).filter(([, r]) => !r.ok);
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
      // Questions after the task (questions.js): an answer that is not an option, or a question with no text.
      const askBad = A.clone(level('sink'));
      askBad.goal.questions = [{ options: 4, answer: 4 }, { options: ['0', '1'], answer: 1 }, { options: 1, answer: 0 }];
      check('level checker: a question whose answer is not an option is an error', /question 1: the answer is not one of the options/.test(errorsOf(askBad)) && /question 3: fewer than two options/.test(errorsOf(askBad)) && !/question 2/.test(errorsOf(askBad)), errorsOf(askBad));
      const askBlank = A.clone(level('sink'));
      check('level checker: a question with no text is an error', /no text/.test(errorsOf(askBlank, { ...LC.textOf(askBlank), questions: ['', 'x'] })));
    }
    {
      // Questions: the keys a level needs (math options need no strings), and the levels that use them.
      const QS = node ? require('./questions.js') : Questions;
      const Wd = node ? require('./words.js') : WordGoals;
      check('questions: keys for text options, none for math options',
        QS.keys({ id: 'x', goal: { questions: [{ options: 2, answer: 0 }, { options: ['0', '1'], answer: 1 }] } }).join() === 'level.x.q.0,level.x.q.0.option.0,level.x.q.0.option.1,level.x.q.1');
      // Every type of question, checked on The Sink's maps (map: partial, solution: with the sink D).
      const sk = level('sink');
      const lv = (q) => ({ ...sk, goal: { ...sk.goal, questions: [q] } });
      const chk = (q, a) => QS.check(sk, q, a);
      const pick = { type: 'pick', options: 4, answers: [0, 2] };
      check('questions (pick): all right passes; some right is partial; only wrong is not',
        chk(pick, new Set([0, 2])).pass && chk(pick, new Set([0])).partial && chk(pick, new Set([0])).missing === 1
        && chk(pick, new Set([0, 1])).wrong.join() === '1' && chk(pick, new Set([0, 1])).partial && !chk(pick, new Set([1])).partial);
      check('questions (number): the number, not an empty answer', chk({ type: 'number', answer: 1 }, '1').pass && !chk({ type: 'number', answer: 0 }, '').pass && !chk({ type: 'number', answer: 1 }, '2').pass);
      const wins = { type: 'voyage', want: [{ on: 'solution', wins: true }], shortest: true };
      check('questions (voyage): any voyage that fits; "shortest" refuses a longer one; a failed condition is named',
        chk(wins, 'rb').pass && chk(wins, 'rbrb').problem.kind === 'longer' && chk(wins, 'b').problem.kind === 'wins'
        && chk({ type: 'voyage', want: [{ on: 'solution', ends: 'D' }] }, 'bb').pass && chk({ type: 'voyage', want: [{ set: 'r*b' }] }, 'rrb').pass
        && chk({ type: 'voyage', want: [{ on: 'solution', wins: false }] }, 'rb').problem.kind === 'loses');
      const end = A.run(sk.map, 'rb').fleet[0];
      check('questions (point): the island where a voyage ends, or listed islands and routes',
        chk({ type: 'point', what: 'island', endOf: 'rb' }, end).pass && !chk({ type: 'point', what: 'island', endOf: 'rb' }, 'P').pass
        && chk({ type: 'point', what: 'route', answers: [1] }, 1).pass && !chk({ type: 'point', what: 'route', answers: [1] }, 0).pass);
      const sh = QS.shuffled(4, 'x:0');
      check('questions (order): shown shuffled (never already right); partly in place is partial',
        sh.slice().sort().join() === '0,1,2,3' && sh.join() !== '0,1,2,3' && QS.shuffled(4, 'x:0').join() === sh.join()
        && chk({ type: 'order', steps: 3 }, [0, 1, 2]).pass && chk({ type: 'order', steps: 3 }, [0, 2, 1]).placed === 1 && chk({ type: 'order', steps: 3 }, [0, 2, 1]).partial);
      const match = { type: 'match', left: 2, right: 3, answer: [1, 0] };
      check('questions (match): every pair right; some right is partial',
        chk(match, [1, 0]).pass && chk(match, [1, 1]).wrong.join() === '1' && chk(match, [1, 1]).partial && !chk(match, [null, null]).partial);
      const probs = (q) => QS.problems(lv(q)).join(' | ');
      check('questions: bad questions are reported',
        /unknown type/.test(probs({ type: 'essay' })) && /no voyage/.test(probs({ type: 'voyage', want: [{ on: 'solution', wins: true }, { set: 'b*' }] }))
        && /not an island/.test(probs({ type: 'point', what: 'island', answers: ['Z'] })) && /every left item/.test(probs({ ...match, answer: [1] }))
        && /answers are not options/.test(probs({ type: 'pick', options: 2, answers: [] })) && /no island "Q"/.test(probs({ type: 'voyage', want: [{ on: 'solution', ends: 'Q' }] }))
        && !probs(wins) && !probs(match) && !probs({ type: 'point', what: 'island', endOf: 'rb' }), probs({ type: 'voyage', want: [{ on: 'solution', wins: true }, { set: 'b*' }] }));
      check('questions: keys for steps and both sides of a match',
        QS.keys(lv({ type: 'order', steps: 2 })).join() === 'level.sink.q.0,level.sink.q.0.step.0,level.sink.q.0.step.1'
        && QS.keys(lv({ type: 'match', left: ['a', 'b'], right: 2, answer: [0, 1] })).join() === 'level.sink.q.0,level.sink.q.0.right.0,level.sink.q.0.right.1');
      // Partly right answers (yellow, review note F031).
      const ds = level('differ-shortest');
      const best = A.equivalent(ds.map, ds.goal.other).counterexample;
      const longer = Wd.allWords(['r', 'b'], best.length + 4).find((w) => w.length > best.length && G.checkDiffer(ds, w).longer);
      check('partial: a voyage that differs but is not the shortest is partly right', longer !== undefined && G.checkDiffer(ds, longer).partial && !G.checkDiffer(ds, best).partial);
      const ws = level('words-sort').goal.rounds.find((r) => r.do === 'sort');
      const ans = Wd.answerOf(ws, ['r', 'b']);
      const oneWrong = new Map(ans);
      oneWrong.set(ws.words[0], !ans.get(ws.words[0]));
      check('partial: a sort with one wrong answer is partly right; all wrong is not', Wd.check(ws, oneWrong, ['r', 'b']).partial
        && !Wd.check(ws, new Map([...ans].map(([w, v]) => [w, !v])), ['r', 'b']).partial);
      const tl = L.LEVELS.find((l) => l.goal.type === 'tests');
      const tw = Wd.allWords(['r', 'b'], 3);
      const catchOne = tw.find((w) => G.checkTests(tl.goal, [w], ['r', 'b']).caught.some(Boolean) && !G.checkTests(tl.goal, [w], ['r', 'b']).pass);
      check('partial: test voyages that catch some broken maps are partly right', G.checkTests(tl.goal, [catchOne], ['r', 'b']).partial && !G.checkTests(tl.goal, [], ['r', 'b']).partial);
      const nl = L.LEVELS.find((l) => l.goal.type === 'name');
      const ids = Object.keys(nl.goal.answer);
      const half = { [ids[0]]: nl.goal.answer[ids[0]] };
      check('partial: naming some islands right is partly right', G.checkNames(nl.goal, half).partial && !G.checkNames(nl.goal, {}).partial);
      const tm = L.LEVELS.find((l) => l.goal.type === 'table').goal.maps[0];
      const delta = {};
      for (const isl of tm.islands) for (const c of tm.alphabet) delta[`${isl.id}|${c}`] = (tm.routes.find((r) => r.from === isl.id && r.color === c) || {}).to ?? null;
      const tabAns = { start: tm.start, accept: tm.islands.filter((i) => i.treasure).map((i) => i.id), delta };
      check('partial: a table with one wrong cell is partly right', G.checkTable(tm, tabAns).pass && G.checkTable(tm, { ...tabAns, start: 'nowhere' }).partial);
      check('questions: two maps side by side (F039c), each with a caption key; three, or a missing map, are reported',
        !probs({ type: 'order', steps: 2, show: ['map', 'solution'] }) && /side by side/.test(probs({ type: 'order', steps: 2, show: ['map', 'solution', 'map'] }))
        && /side by side/.test(probs({ type: 'order', steps: 2, show: ['map', 'other'] }))
        && QS.keys(lv({ type: 'choose', options: ['x'], answer: 0, show: ['map', 'solution'] })).join() === 'level.sink.q.0,level.sink.q.0.map.0,level.sink.q.0.map.1');
      const osl = level('one-ship-lesson');
      check('one-ship lesson: the fleet after rb is {A,C}, and the one-ship map has the same language as the clone map',
        A.run(osl.map, 'rb').fleet.slice().sort().join() === 'A,C' && A.equivalent(osl.map, osl.solution).equal);
      check('questions: the sink asks the fewest islands that always complete a map (F024): one', level('sink').goal.questions[0].answer === 2 && /One, whatever/.test(I.t('level.sink.q.0.option.2')));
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
      check('extended regex: precedence ᶜ > concatenation > ∩ > ∪', R.toString(R.parse('abᶜ∩c∪d')) === 'abᶜ∩c∪d'
        && R.parse('aᶜb').a.type === 'not' && R.parse('a∩b∪c').type === 'alt' && R.parse('a∪b∩c').b.type === 'and'
        && R.toString(R.parse('¬ab&c|d')) === 'aᶜb∩c∪d');
      check('extended regex: |, & and ~ are accepted as aliases', R.toString(R.parse('a&b|~c')) === 'a∩b∪cᶜ');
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
      // Questions and lessons from the designer travel in packs; broken ones are refused.
      const withQ = (questions, extra = {}) => ({ level: { ...A.clone(level('code-star')), id: 'q-test', ...extra, goal: { ...A.clone(level('code-star').goal), questions } } });
      const lessonLv = { level: { ...A.clone(level('pump-lesson')), id: 'my-lesson' } };
      const ok = CL.clean({ v: 1, levels: [withQ([{ type: 'number', answer: 2 }]), lessonLv] });
      const refused = CL.clean({ v: 1, levels: [withQ([{ type: 'choose', options: 3, answer: 7 }]), withQ([{ type: 'voyage', want: 'wins' }]), withQ([{ type: 'choose', options: 999, answer: 0 }]),
        { level: { ...A.clone(level('pump-lesson')), id: 'no-qs', goal: { type: 'lesson', questions: [] } } }] });
      check('shared packs: levels with good questions and lessons are kept; broken questions and empty lessons are refused',
        ok.pack.levels.length === 2 && refused.pack.levels.length === 0 && refused.rejected.length === 4, `${ok.pack.levels.length} kept, ${refused.rejected.length} refused`);
    }

    // ---------------------------------------------------------------- word levels (chapter 2)
    {
      const WG = node ? require('./words.js') : WordGoals;
      check('words: all voyages up to a length, shortest first', WG.allWords(['r', 'b'], 2).join(',') === ',r,b,rr,rb,br,bb' && WG.allWords(['r', 'b'], 2, 2).length === 4);
      const b3 = { do: 'build', want: { length: 3 } };
      check('words: build checks the length, the exact voyage, and ε', WG.check(b3, 'rbb', ['r', 'b']).pass && WG.check(b3, 'rb', ['r', 'b']).problem === 'length'
        && WG.check({ do: 'build', want: { word: '' } }, '', ['r', 'b']).pass && WG.check({ do: 'build', want: { word: 'rbbr' } }, 'rbrb', ['r', 'b']).problem === 'word');
      const so = { do: 'sort', set: 'b*(rb*rb*)*', words: ['', 'r', 'rr'] };
      const sr = WG.check(so, new Map([['', false], ['r', false]]), ['r', 'b']);
      check('words: sort finds wrong and unanswered voyages (ε has an even number of reds)', !sr.pass && sr.wrong.join() === '' && sr.wrong.length === 1 && sr.open.join() === 'rr', JSON.stringify(sr));
      const co = { do: 'collect', set: '(r∪rb∪bb)ᶜ', maxLen: 2 };
      check('words: collect knows the complement (ε, b, rr, br up to length 2)', WG.answerOf(co, ['r', 'b']).join(',') === ',b,rr,br' && WG.check(co, new Set(['', 'b', 'rr', 'br']), ['r', 'b']).pass);
      const cr = WG.check(co, new Set(['b', 'rr', 'br', 'r']), ['r', 'b']);
      check('words: collect reports missing and extra voyages', cr.missing.join() === '' && cr.missing.length === 1 && cr.extra.join() === 'r');
      check('words: L* up to length 3 for L = {r, rb}', WG.answerOf({ do: 'collect', set: '(r∪rb)*', maxLen: 3 }, ['r', 'b']).join(',') === ',r,rr,rb,rrr,rrb,rbr');
      for (const lv of L.LEVELS.filter((l) => l.goal.type === 'words')) check(`words level "${lv.id}" has valid rounds`, !WG.problems(lv.goal).length, WG.problems(lv.goal).join('; '));
      check('words: a broken round is reported', WG.problems({ alphabet: ['r'], rounds: [{ do: 'sort', set: 'r(', words: ['x'] }, { do: 'choose', options: ['a'], answer: 2 }] }).length === 3);
    }

    // ---------------------------------------------------------------- campaign
    {
      const problems = C.validate(CH, L.LEVELS);
      check('campaign: every level is in exactly one chapter, and chapters unlock without cycles', !problems.length, problems.join(' '));
      // The rules, on a small made-up voyage: chapter b is still being written (no levels).
      const T = [
        { id: 'a', track: 'main', unlockAfter: null, levels: ['a1', 'a2', 'a3', 'a4'], challenges: ['ax', 'ay'] },
        { id: 'b', track: 'main', unlockAfter: 'a', levels: [], challenges: [] },
        { id: 'c', track: 'main', unlockAfter: 'b', levels: ['c1', 'c2'], challenges: ['cx'] },
        { id: 'd', track: 'main', unlockAfter: 'c', levels: ['d1'], challenges: [] },
      ];
      const done = new Set();
      const prog = (id) => (done.has(id) ? 0 : null);
      const open = () => [...C.status(T, prog).entries()].filter(([, x]) => x.unlocked).map(([id]) => id).join();
      check('campaign: at the start only the first chapter is open', open() === 'a', open());
      ['a1', 'a2', 'a3'].forEach((id) => done.add(id));
      check('campaign: a chapter opens only when the previous one is finished', open() === 'a');
      done.add('a4');
      check('campaign: a chapter with no levels yet ("coming soon") doesn\'t block the voyage', open() === 'a,b,c', open());
      check('campaign: challenges are never needed to finish a chapter', C.status(T, prog).get('a').complete && C.status(T, prog).get('a').challengesDone === 0);
      check('campaign: ?unlock=all opens everything', [...C.status(CH, () => null, { unlockAll: true }).values()].every((x) => x.unlocked));
      const soon = C.status([{ id: 'x', track: 'main', unlockAfter: null, levels: [] }], () => 0).get('x');
      check('campaign: chapters with no levels are "coming soon", never complete', soon.comingSoon && !soon.complete);
      check('campaign: next and previous levels stay inside their list (levels, or challenges)',
        C.neighbor(T, 'a1', 1) === 'a2' && C.neighbor(T, 'a1', -1) === null && C.neighbor(T, 'a4', 1) === null
        && C.neighbor(T, 'ax', 1) === 'ay' && C.neighbor(T, 'ax', -1) === null && C.chapterOf(T, 'ay').id === 'a' && C.isChallenge(T, 'ay') && !C.isChallenge(T, 'a1'));
      {
        // Where the landing page's start button goes.
        done.clear();
        const n0 = C.nextLevel(T, prog);
        done.add('a1');
        const n1 = C.nextLevel(T, prog);
        ['a2', 'a3', 'a4'].forEach((id) => done.add(id));
        const n2 = C.nextLevel(T, prog);
        ['c1', 'c2', 'd1'].forEach((id) => done.add(id));
        const n3 = C.nextLevel(T, prog);
        ['ax', 'ay', 'cx'].forEach((id) => done.add(id));
        check('campaign: next level starts at the first level, continues, skips a chapter being written, then the challenges; all solved → null',
          n0.levelId === 'a1' && !n0.started && n1.levelId === 'a2' && n1.started && n2.levelId === 'c1' && n2.chapterId === 'c'
          && n3.levelId === 'ax' && n3.challenge && C.nextLevel(T, prog) === null, JSON.stringify([n0, n1, n2, n3]));
        // Where "Next" goes after a win.
        done.clear();
        done.add('a1');
        const a1 = C.after(T, prog, 'a1');
        done.add('a3'); // the player skipped ahead: level 2 is still unsolved
        const a2 = C.after(T, prog, 'a2'); // replaying level 2 jumps past the solved level 3
        ['a1', 'a2', 'a3', 'a4'].forEach((id) => done.add(id));
        const a3 = C.after(T, prog, 'a4');
        done.delete('a2');
        const a4 = C.after(T, prog, 'a4');
        const a5 = C.after(T, prog, 'ax'); // a challenge: the next challenge
        ['a2', 'c1', 'c2', 'd1', 'ax', 'ay', 'cx'].forEach((id) => done.add(id));
        check('campaign: after a win, Next is the next unsolved level, then the next chapter, then an earlier level left unsolved, then nothing',
          a1.levelId === 'a2' && a2.levelId === 'a4' && a3.chapterId === 'c' && a3.levelId === 'c1'
          && a4.levelId === 'a2' && a5.levelId === 'ay' && C.after(T, prog, 'a1') === null, JSON.stringify([a1, a2, a3, a4, a5]));
        // Chapter quizzes (F026): a chapter with a quiz opens the next one when the quiz is passed,
        // not when its levels are done; Continue points to the quiz once the levels are done.
        {
          done.clear();
          const TQ = T.map((c) => (c.id === 'a' ? { ...c, quiz: true } : c));
          const passed = new Set();
          const opts = { quizPassed: (id) => passed.has(id) };
          ['a1', 'a2', 'a3', 'a4'].forEach((id) => done.add(id));
          const levelsOnly = C.status(TQ, prog, opts);
          const toQuiz = C.nextLevel(TQ, prog, opts);
          const afterLast = C.after(TQ, prog, 'a4', opts);
          done.clear();
          passed.add('a');
          const quizOnly = C.status(TQ, prog, opts);
          check('campaign: a chapter with a quiz opens the next one only once the quiz is passed (any time, even before its levels)',
            levelsOnly.get('a').complete && !levelsOnly.get('c').unlocked && toQuiz.quiz === 'a' && afterLast.quiz === 'a'
            && quizOnly.get('c').unlocked && quizOnly.get('a').quizPassed && !quizOnly.get('a').complete
            && C.status(T, prog).get('a').quiz === false, JSON.stringify([toQuiz, afterLast]));
          // Moving on (the skip button is gone): a level left unsolved is passed by once a later
          // level of its list has been opened, and Continue comes back to it at the end.
          const opened = new Set(['a1', 'a3']);
          done.add('a1');
          const o = { ...opts, opened: (id) => opened.has(id) };
          const n1 = C.nextLevel(TQ, prog, o); // a2 is left behind: a3 (opened, unsolved) is next
          done.add('a3');
          const n2 = C.nextLevel(TQ, prog, o);
          done.add('a4');
          ['c1', 'c2'].forEach((id) => done.add(id));
          const n3 = C.nextLevel(TQ, prog, o); // chapter c has no quiz: d is open, then d1
          done.add('d1');
          ['ax', 'ay', 'cx'].forEach((id) => done.add(id));
          const n4 = C.nextLevel(TQ, prog, o); // only a2 is left: Continue comes back to it
          check('campaign: Continue passes by a level the player moved past, and comes back to it last',
            n1.levelId === 'a3' && n2.levelId === 'a4' && n3.levelId === 'd1' && n4.levelId === 'a2'
            && C.firstOpen(['x', 'y', 'z'], () => null, (id) => id === 'y') === 'y' && C.firstOpen(['x', 'y'], () => null) === 'x',
            JSON.stringify([n1, n2, n3, n4]));
          done.clear();
        }
        const own = [{ id: 'custom', track: 'custom', hidden: true, unlockAfter: null, levels: ['x1', 'x2'] }];
        check('campaign: your own levels just go one by one', C.after(own, () => null, 'x1').levelId === 'x2' && C.after(own, () => null, 'x2') === null);
      }
      check('campaign: "reached" says whether a level is at or past a chapter',
        C.reached(CH, 'welcome', 'harbor-gate') && !C.reached(CH, 'welcome', 'first-voyages') && C.reached(CH, 'predict-red-sky', 'first-voyages') && !C.reached(CH, 'predict-red-sky', 'cloning-machine') && C.reached(CH, 'not-a-level', 'cloning-machine'));
      {
        // Never a term before the chapter that introduces it: the text of every level and chapter.
        const TERMS = [
          [/\bDFA/, 'first-voyages'], [/\bNFA/, 'cloning-machine'], [/\bclones?\b|cloning/i, 'cloning-machine'], [/sea currents?/i, 'cloning-machine'],
          [/ε|empty word/, 'parrot-words'], [/parrot code/i, 'parrot-code'], [/\blanguage\b/i, 'parrot-words'], [/\bregular languages?\b/i, 'first-voyages'], // F085
        ];
        const text = (k) => { const v = I.opt(k, ''); return Array.isArray(v) ? v.join(' ') : String(v); };
        const early = [];
        for (const ch of CH) {
          const keys = [...['title', 'story', 'conceptTitle', 'concept'].map((p) => `chapter.${ch.id}.${p}`)];
          for (const id of [...ch.levels, ...ch.challenges]) {
            const lv = level(id);
            keys.push(`level.${id}.intro`, `level.${id}.goal`, `level.${id}.hints`, `level.${id}.describe`);
            for (const tk of (lv.goal.tasks || [])) {
              if (typeof tk === 'object' && tk.id) keys.push(`level.${id}.task.${tk.id}`, `level.${id}.taskMiss.${tk.id}`);
              if (typeof tk === 'string') keys.push(`level.${id}.task.${tk}`);
            }
            // Lesson steps and every question's text
            (lv.goal.questions || []).forEach((_, i) => keys.push(`level.${id}.step.${i}`, `level.${id}.q.${i}.why`));
            keys.push(...(node ? require('./questions.js') : Questions).keys(lv));
          }
          for (const k of keys) for (const [re, from] of TERMS) {
            const at = CH.findIndex((c) => c.id === from);
            if (CH.indexOf(ch) < at && re.test(text(k))) early.push(`${k} uses ${re} before "${from}"`);
          }
        }
        check('levels: no term appears before the chapter that introduces it', !early.length, early.join('; '));
      }
      check('campaign: the voyage is one line of chapters, in the order of the class notes', CH.every((c, i) => c.track === 'main' && c.unlockAfter === (i ? CH[i - 1].id : null)));
      const cyc = [{ id: 'a', track: 'main', unlockAfter: 'b', levels: [] }, { id: 'b', track: 'main', unlockAfter: 'a', levels: [] }];
      check('campaign: an unlock cycle is reported', C.validate(cyc, []).some((p) => p.includes('cycle')));
    }

    // ---------------------------------------------------------------- drawn automata in the notes (F004)
    {
      const NF = node ? require('./notesfigure.js') : NotesFigure;
      const f = NF.parse('start q₀\naccept q₁\nq₀ -r-> q₁   q₀ -b-> q₁\nq₁ -r,b-> q₁\nat q₁ 1.5 0\nbend q₀ q₁ -20\ncaption: Hi *there*\n---\ntitle: M₂\nstart x\nx -ε-> y');
      const [p, q] = f.parts;
      check('notes figures: states, start, accepting, arrows (same two states share one arrow), at, bend, title, caption, ---',
        !f.errors.length && p.states.join() === 'q₀,q₁' && p.start === 'q₀' && p.accept.has('q₁') && p.arrows.length === 2 && p.arrows[0].labels.join() === 'r,b'
        && JSON.stringify(p.at.get('q₁')) === '[1.5,0]' && p.bends.get('q₀→q₁') === -20 && f.caption === 'Hi *there*' && q.title === 'M₂' && q.arrows[0].labels[0] === 'ε', JSON.stringify(f.errors));
      check('notes figures: mistakes are reported, not drawn wrong',
        NF.parse('accept q₁\nq₀ -r-> q₁').errors.some((e) => /no start/.test(e)) && NF.parse('start a\na --> b').errors.length === 1 && NF.parse('start a\nbend a b 3').errors.length === 1
        && NF.parse('start a\nat a x 0').errors.length === 1);
      const gh = NF.parse('start a\na -r-> b   b -b-> a\ngroup a b\nhighlight b a');
      check('notes figures: shaded groups and highlighted arrows, and their mistakes',
        !gh.errors.length && gh.parts[0].groups[0].join() === 'a,b' && gh.parts[0].highlight.has('b→a')
        && NF.parse('start a\na -r-> b\nhighlight b a').errors.length === 1 && NF.parse('start a\ngroup a z').errors.length === 1);
      const m = NF.toMap(q);
      check('notes figures: ε arrows become sea currents for the checks', m.routes[0].current === true && !m.alphabet.length);
      check('notes figures: unreached states go in a column after the rest', JSON.stringify([...NF.positions(NF.parse('start a\nstates a z\na -r-> b').parts[0])]) === '[["a",[0,0]],["z",[2,0]],["b",[1,0]]]');
      const md = readText('notes/automata-notes.en.md');
      if (md) {
        const walk = (bs) => bs.flatMap((b) => [b, ...(b.blocks ? walk(b.blocks) : []), ...(b.items ? b.items.flatMap(walk) : [])]);
        const figs = walk(NM.parse(md)).filter((b) => b.lang === 'automaton').map((b) => NF.parse(b.v));
        const broken = figs.flatMap((x, k) => x.errors.map((e) => `figure ${k + 1}: ${e}`));
        check(`notes figures: all ${figs.length} drawn automata in the notes parse`, figs.length >= 3 && !broken.length, broken.join('; '));
        // A figure with check: recognizes exactly that language, so the drawing never disagrees with its text.
        const wrong = [];
        figs.forEach((x, k) => x.parts.forEach((part, j) => {
          if (!part.check) return;
          const map = NF.toMap(part);
          let eq;
          try { eq = A.equivalent(map, R.toMap(part.check, map.alphabet)); } catch (e) { return wrong.push(`figure ${k + 1}.${j + 1}: ${e.message}`); }
          if (!eq.equal) wrong.push(`figure ${k + 1}.${j + 1}: ${part.check} vs the drawing, e.g. ${eq.counterexample || 'ε'}`);
        }));
        check('notes figures: every check: line matches its drawing', !wrong.length, wrong.join('; '));
      }
    }

    // ---------------------------------------------------------------- class notes (Markdown)
    {
      const P = NM.plain;
      const i1 = NM.inline('a **b** *c* `d*e` [f](#g) L\\* x\\|y δ\\*(q₀, w)');
      check('notes markdown: inline bold, italic, code, link and escapes',
        i1.map((p) => p.t).join(',') === 'text,b,text,i,text,code,text,a,text' && P(i1) === 'a b c d*e f L* x|y δ*(q₀, w)' && i1[7].href === '#g', JSON.stringify(i1));
      check('notes markdown: a lone * or a ** without a pair stays text', P(NM.inline('2 * 3 and **x')) === '2 * 3 and **x');
      const doc = NM.parse([
        '<!-- hidden -->', '<a id="s1"></a>', '## 1. Title', '', 'One', 'line.', '',
        '- item **a**', '  more of a', '  - sub', '- item b', '', '1. q1', '2. q2', '',
        '| A | B |', '|---|---|', '| x \\| y | z |', '', '```', 'code *x*', '```', '',
        '<details><summary>Answers</summary>', '', '1. a1', '2. a2', '</details>', '', '> quote', '', '---',
      ].join('\n'));
      check('notes markdown: blocks (anchor, heading, paragraph, nested list, table, code, details, quote, rule)',
        doc.map((b) => b.t).join(',') === 'anchor,h,p,ul,ol,table,code,details,quote,hr'
        && P(doc[2].c) === 'One line.' && doc[3].items.length === 2 && doc[3].items[0].map((b) => b.t).join(',') === 'p,ul'
        && P(doc[3].items[0][0].c) === 'item a more of a' && P(doc[5].rows[0][0]) === 'x | y' && doc[6].v === 'code *x*'
        && doc[7].blocks[0].items.length === 2, JSON.stringify(doc.map((b) => b.t)));
      const notesMd = readText('notes/automata-notes.en.md');
      const levelsMd = readText('notes/levels.en.md');
      if (notesMd && levelsMd) {
        const blocks = NM.parse(notesMd);
        const ids = new Set(NM.anchors(blocks));
        const game = NM.gameText(levelsMd);
        const played = CH.filter((c) => !c.hidden);
        const missing = [];
        for (const ch of played) {
          const cb = game.chapters[ch.id];
          if (!cb || !P(cb.summary) || !cb.exam.length) missing.push(`chapter ${ch.id}`);
          for (const id of [...ch.levels, ...ch.challenges]) {
            const b = game.levels[id];
            if (!b || !P(b.during) || !P(b.after) || !P(b.usedFor) || !b.see.length) missing.push(`level ${id}`);
          }
        }
        check('class notes: every chapter has a Summary and an Exam, every level has During, After, Used for and See', !missing.length, missing.join(', '));
        const badLinks = [];
        for (const [id, b] of Object.entries(game.levels)) for (const a of b.see) if (!ids.has(a)) badLinks.push(`${id} → #${a}`);
        for (const [id, b] of Object.entries(game.chapters)) for (const a of b.exam) if (!ids.has(a)) badLinks.push(`${id} → #${a}`);
        check('class notes: every See and Exam link points to a section of the notes', !badLinks.length, badLinks.join(', '));
        const noQs = [];
        for (const [id, b] of Object.entries(game.chapters)) for (const a of b.exam) {
          const qs = NM.checks(blocks, a);
          if (!qs.length || qs.some((q) => !q.a.length)) noQs.push(`${id} → #${a}`);
        }
        check('class notes: every exam section has Check yourself questions, each with an answer', !noQs.length, noQs.join(', '));
        // Never ahead of the game: a level links only to sections of its own chapter's exam or of
        // chapters that must be finished before it.
        const ahead = [];
        for (const ch of played) {
          const known = new Set();
          for (let c = ch; c; c = CH.find((x) => x.id === c.unlockAfter)) for (const a of (game.chapters[c.id] || { exam: [] }).exam) known.add(a);
          for (const id of [...ch.levels, ...ch.challenges]) for (const a of (game.levels[id] || { see: [] }).see) if (!known.has(a)) ahead.push(`${id} → #${a}`);
        }
        check('class notes: no level links to a section the game has not reached yet', !ahead.length, ahead.join(', '));
      }
    }

    // ---------------------------------------------------------------- chapters 8–12 (beta): new mechanics
    {
      const LM = node ? require('./limits.js') : Limits;
      const ab = ['r', 'b'];
      // Ch 8: the exploding map has 8 sets, all reachable, and is the same language as the clone map.
      const ex = level('one-ship-explode');
      check('one-ship-explode: 8 sets, same voyages as the 4-island clone map', ex.solution.islands.length === 8 && A.equivalent(ex.solution, ex.goal.target.map).equal && A.minimize(ex.goal.target.map).islands.length === 8);
      // Ch 9: glue levels keep their pieces fixed; only currents are new in the solution.
      for (const id of ['glue-either', 'glue-concat', 'glue-star']) {
        const lv = level(id);
        const added = lv.solution.routes.filter((r) => !lv.map.routes.some((q) => q.from === r.from && q.to === r.to && q.color === r.color));
        check(`glue "${id}": the solution only adds sea currents`, added.length > 0 && added.every((r) => r.color === null));
      }
      const star = A.clone(level('glue-star').solution);
      star.islands.find((i) => i.id === 'S').treasure = false;
      star.islands.find((i) => i.id === 'A').treasure = true;
      check('glue-star: making the old start a treasure is caught by r', !G.checkChart(level('glue-star'), star).pass && A.accepts(star, 'r'));
      const wrong = level('glue-star').goal.other;
      check('glue-star question: the classic mistake (treasure on L’s own start) lets r win, and the right map does not',
        A.accepts(wrong, 'r') && !A.accepts(level('glue-star').solution, 'r') && !(node ? require('./questions.js') : Questions).problems(level('glue-star')).length);
      check('glue-lesson: on L = {r} glued before K = {b}, only rb wins', ['r', 'b', 'rb', 'br', 'rbb'].filter((w) => A.accepts(level('glue-lesson').map, w)).join() === 'rb');
      // F051: every frame names islands of its map, and every gluing map has frames.
      const framed = L.LEVELS.flatMap((l) => [l.map, l.solution, l.goal.other].filter((m) => m && m.frames).map((m) => [l.id, m]));
      check('frames: every frame lists islands of its own map', framed.length > 0 && framed.every(([, m]) => m.frames.every((f) => f.label && f.islands.length && f.islands.every((id) => m.islands.some((i) => i.id === id)))));
      check('frames: every gluing level frames its pieces', ['glue-lesson', 'glue-either', 'glue-concat', 'glue-star'].every((id) => (level(id).map.frames || []).length));
      {
        // Challenges that wait for a quiz (needsQuiz) are skipped by Continue and by Next until it is passed.
        const chs = [{ id: 'c1', track: 'main', unlockAfter: null, levels: ['m1'], challenges: ['x1', 'x2'] }];
        const prog = (id) => (id === 'm1' ? 3 : null);
        const lockX1 = { locked: (id) => id === 'x1' };
        check('campaign: a locked challenge is skipped by Continue and by Next',
          C.nextLevel(chs, prog, lockX1).levelId === 'x2' && C.nextLevel(chs, prog).levelId === 'x1' && C.after(chs, prog, 'm1', lockX1).levelId === 'x2');
        const needs = L.LEVELS.filter((l) => l.needsQuiz);
        check('blocks: every block challenge waits for the quiz that opens its operations, and sits in that chapter\'s Academy',
          needs.length === 5 && needs.every((l) => l.goal.blocks && (CH.find((c) => c.id === l.needsQuiz).challenges || []).includes(l.id)
            && [...BL.used(BL.build(l.solution.islands.find(BL.isBlock), ['r', 'b']).ast)].every((op) => BL.OPS[op] === 'two-captains' || (l.needsQuiz === 'gluing-maps' && BL.OPS[op] === 'gluing-maps'))));
      }
      const sw = level('glue-shipwright');
      check('glue-shipwright: only the Hub is given; L, K and M are on the shelf, and the solution uses them with sea currents',
        sw.map.islands.length === 1 && sw.goal.shelf.map((s) => s.name).join() === 'L,K,M'
        && sw.solution.routes.filter((r) => r.color !== null).length === sw.goal.shelf.reduce((n, s) => n + s.map.routes.length, 0));
      // Parrot code is taught in chapter 10: no level before it shows a target as code.
      const codeAt = CH.findIndex((c) => c.id === 'parrot-code');
      const early = CH.slice(0, codeAt).flatMap((c) => [...c.levels, ...c.challenges]).filter((id) => level(id).goal.showRegex);
      check('no level before chapter 10 shows its target in parrot code', !early.length, early.join(', '));
      // F083: the best partial map and the best complete map both get 3 stars; a bigger complete map doesn't.
      {
        const lv = level('chart-captains-log');
        const comp = A.complete(lv.solution);
        const big = A.clone(comp);
        big.islands.push({ id: 'ZZ', x: 1, y: 1, treasure: false });
        for (const c of big.alphabet) big.routes.push({ from: 'ZZ', to: 'ZZ', color: c });
        check('stars (F083): best partial and best complete maps both get 3 stars, a bigger complete map fewer',
          G.checkChart(lv, lv.solution).stars === 3 && G.checkChart(lv, comp).stars === 3 && G.checkChart(lv, big).stars < 3);
        const lr = level('chart-last-red');
        check('stars (F083): on a level without par, the best complete map gets 3 stars too', G.checkChart(lr, A.complete(A.minimize(lr.solution))).stars === 3);
      }
      check('equiv-lesson (F084): asks what proves "not equivalent" and what proves "equivalent"', level('equiv-lesson').goal.questions.length === 3
        && /are equivalent\?/.test(I.t('level.equiv-lesson.q.1')) && level('equiv-lesson').goal.questions[1].answers.join() === '0,1');
      // Ch 11: the merge lesson's map (B ≡ C; of ε, r, rr, b only ε tells A from B); witness endings exist for every pair.
      const ml = level('merge-lesson');
      const from = (id, w) => A.accepts({ ...ml.map, start: id }, w);
      check('merge-lesson: B and C behave the same, A and B do not, and only ε tells A and B apart among the options',
        !A.distinguish(ml.map, 'B', 'C') && !!A.distinguish(ml.map, 'A', 'B') && ['', 'r', 'rr', 'b'].filter((w) => from('A', w) !== from('B', w)).join() === '');
      for (const id of ['witness-rb', 'witness-third']) {
        const lv = level(id);
        const ws = lv.solutions;
        const ok = ws.every((u, i) => ws.slice(i + 1).every((v) => { const z = LM.ending(lv.goal.language, u, v, lv.goal.alphabet); return z !== null && LM.separates(lv.goal.language, u, v, z, lv.goal.alphabet); }));
        check(`${id}: every two voyages of the solution have an ending that tells them apart`, ok);
      }
      check('split-groups is retired (Ari, F056) and in no chapter', level('split-groups').retired && !CH.some((c) => [...c.levels, ...c.challenges].includes('split-groups')));
      // Ch 10: remove an island; the answers read and match.
      const el = level('code-eliminate');
      for (const [i, r] of el.goal.rounds.entries()) {
        // The answer is exactly the voyages from P to Q (Q has no way out, P no way in).
        const m = el.goal.maps[r.map];
        const pq = { ...m, start: r.from, islands: m.islands.map((isl) => ({ ...isl, treasure: isl.id === r.to })) };
        check(`code-eliminate round ${i + 1}: the answer is the P → Q voyages, and forgetting the loop's star is wrong`,
          G.checkRegex(r.answer, pq).pass && !G.checkCode(r.answer.replace('*', ''), r.answer, m.alphabet).pass);
      }
      check('code-eliminate: the round 1 answer without ∪r misses r', G.checkCode('br*b', 'br*b∪r', ab).message.includes('r'));
      const lessonEl = level('elim-lesson');
      const pqBefore = { ...lessonEl.map, islands: lessonEl.map.islands.map((isl) => ({ ...isl, treasure: isl.id === 'Q' })) };
      check('elim-lesson: the worked example is right (rb*r), and the after map carries that code', G.checkRegex('rb*r', pqBefore).pass
        && lessonEl.goal.other.routes.length === 1 && lessonEl.goal.other.routes[0].code === 'rb*r' && !lessonEl.goal.other.islands.some((i) => i.id === 'X'));
      check('code-concat: three rounds (rb, rb∪g, b*r) on three maps', level('code-concat').goal.maps.length === 2
        && G.checkRegex('rb∪g', level('code-concat').goal.maps[0]).pass && G.checkRegex('b*r', level('code-concat').goal.maps[1]).pass);
      check('code-no-rr: the code without ᶜ is right too', G.checkRegex('(b∪rb)*(ε∪r)', level('code-no-rr').map).pass);
      // Ch 11: twins, split the groups, witness sets.
      const tw = level('twins');
      check('twins: ε tells H from C, and C and D are twins', !A.equivalent(tw.map, tw.goal.other).equal && A.equivalent(tw.goal.maps[0], tw.goal.maps[1]).equal);
      for (const m of level('split-groups').goal.maps) {
        let groups = LM.firstGroups(m);
        for (let n = 0; n < 20; n++) { const st = LM.stable(m, groups); if (!st) break; groups = LM.refine(m, groups, st.group, st.color).groups; }
        check(`split the groups: refinement ends with as many groups as the smallest map (${groups.length})`, groups.length === A.complete(A.minimize(m)).islands.length);
      }
      const five = level('split-groups').goal.maps[0];
      check('split the groups: a parrot that doesn\'t split is reported', !LM.refine(five, LM.firstGroups(five), 1, 'r').split && LM.refine(five, LM.firstGroups(five), 1, 'b').split);
      for (const id of ['witness-rb', 'witness-third']) {
        const lv = level(id);
        check(`witness "${id}": the example voyages are told apart, and no more than ${lv.goal.need} can be`, LM.witness(lv.goal.language, lv.solutions, ab).ok && lv.solutions.length === lv.goal.need && LM.maxWitnesses(lv.goal.language, ab) === lv.goal.need);
      }
      check('witness: voyages that can\'t be told apart are reported', !LM.witness('(r∪b)*rb', ['', 'b'], ab).ok);
      // Ch 12 (F058–F063): the claims the questions make, checked with numbers.
      const sameIsland = level('same-island-lesson');
      const ends = (m, w) => A.run(m, w).fleet[0];
      check('same-island-lesson: each voyage of the match question ends on its island, and rb, brrb share one',
        sameIsland.goal.questions[1].left.every((w, i) => ends(sameIsland.map, w === 'ε' ? '' : w) === ['N', 'R', 'T'][sameIsland.goal.questions[1].answer[i]]) && ends(sameIsland.map, 'rb') === ends(sameIsland.map, 'brrb'));
      const r = (n) => 'r'.repeat(n);
      const b = (n) => 'b'.repeat(n);
      const pairs = [];
      for (let i = 0; i <= 5; i++) for (let j = 0; j <= 5; j++) if (i !== j) pairs.push([i, j]);
      check('separate-anbn: bⁱ and bʲ tell rⁱ from rʲ for every i ≠ j; b, bⁱ⁺ʲ and rⁱbⁱ don\'t always',
        pairs.every(([i, j]) => LM.separates('anbn', r(i), r(j), b(i), ab) && LM.separates('anbn', r(i), r(j), b(j), ab))
        && !LM.separates('anbn', r(2), r(3), 'b', ab) && !LM.separates('anbn', r(2), r(3), b(5), ab) && !LM.separates('anbn', r(2), r(3), r(2) + b(2), ab));
      // Pumping: every split w = xyz with |xy| ≤ p and y ≠ ε; "i breaks w" when no split survives i.
      const splits = (w, p) => {
        const out = [];
        for (let e = 1; e <= Math.min(p, w.length); e++) for (let s = 0; s < e; s++) out.push({ x: w.slice(0, s), y: w.slice(s, e), z: w.slice(e) });
        return out;
      };
      const breaks = (lang, w, p, i) => splits(w, p).every(({ x, y, z }) => !LM.member(lang, LM.pump(x, y, z, i), ab));
      const survives = (lang, w, p) => splits(w, p).some(({ x, y, z }) => [0, 1, 2, 3, 4].every((i) => LM.member(lang, LM.pump(x, y, z, i), ab)));
      const ps = [1, 2, 3, 4, 5, 6];
      const pl = level('pump-lesson');
      const stops = A.run(pl.map, 'rbrbb');
      check('pump-lesson: rbrbb, rbb and rbrbrbb win on the map, rbrb doesn\'t',
        stops.outcome === 'treasure' && ['rbb', 'rbrbrbb'].every((w) => A.run(pl.map, w).outcome === 'treasure') && A.run(pl.map, 'rbrb').outcome !== 'treasure');
      const pa = level('pump-anbn');
      const allowed = pa.goal.questions[0].options.map((o) => o.split(' | ').map((s) => (s === 'ε' ? '' : s)))
        .map(([x, y, z], k) => x + y + z === 'rrrbbb' && (x + y).length <= 3 && y.length >= 1 ? k : -1).filter((k) => k >= 0);
      check('pump-anbn: the allowed splits of rrrbbb (p = 3) are the answers', allowed.join() === pa.goal.questions[0].answers.join());
      check('pump-anbn: for rᵖbᵖ, i = 0, 2, 3 break every split and i = 1 doesn\'t',
        ps.every((p) => [0, 2, 3].every((i) => breaks('anbn', r(p) + b(p), p, i)) && !breaks('anbn', r(p) + b(p), p, 1)));
      check('pump-more-reds: rᵖ⁺¹bᵖ breaks at i = 0 only; r²ᵖbᵖ and rᵖ⁺¹ have a split that survives',
        ps.every((p) => breaks('more', r(p + 1) + b(p), p, 0) && LM.member('more', r(p + 1) + b(p), ab)) && [2, 3, 4].every((p) => survives('more', r(2 * p) + b(p), p) && survives('more', r(p + 1), p))
        && [0, 1, 2, 3].filter((i) => !LM.member('more', LM.pump('r', 'r', 'rrbbb', i), ab)).join() === '0');
      check('pump-squares: r⁽ᵖ²⁾ breaks at i = 2; p = 2, r | r | rr gives 5 reds',
        ps.every((p) => breaks('square', r(p * p), p, 2)) && LM.pump('r', 'r', 'rr', 2) === r(5));
      check('pump-ww: rᵖbrᵖb breaks at i = 2; rᵖrᵖ and (rb)ᵖ(rb)ᵖ have a split that survives',
        ps.every((p) => breaks('ww', r(p) + 'b' + r(p) + 'b', p, 2)) && [4, 5].every((p) => survives('ww', r(2 * p), p) && survives('ww', 'rb'.repeat(2 * p), p)));
      check('ch 12: the pumping duels and the old Greedy Guard are retired', ['duel-anbn', 'duel-sigma', 'hoard-endless'].every((id) => level(id).retired));
      const sep = level('separate-anbn');
      check('separate-anbn: every example ending tells its pair apart', sep.goal.rounds.every(([u, v], i) => LM.separates('anbn', u, v, sep.solutions[i], ab)));
      check('separate-anbn: an ending of reds tells nothing apart', !LM.separates('anbn', 'r', 'rr', 'r', ab));
      const sp = LM.mooreSplit('anbn', 'rrrbbb', 3, ab);
      check('duel: on rⁿbⁿ Moore\'s split keeps y in the reds, and pumping it twice wins the duel', /^r+$/.test(sp.y) && !LM.member('anbn', LM.pump(sp.x, sp.y, sp.z, 2), ab) && LM.member('anbn', LM.pump(sp.x, sp.y, sp.z, 1), ab));
      check('duel: on (r∪b)* Moore always has a safe split', LM.mooreSplit('(r∪b)*', 'rbrb', 3, ab).safe && LM.fairVoyage('anbn', 'rrb', 2, ab) === 'notIn' && LM.fairVoyage('anbn', 'rb', 3, ab) === 'short');
      const rn = level('reg-or-not');
      rn.goal.rounds.forEach((rd, i) => {
        const sol = rn.solutions[i];
        check(`reg-or-not round ${i + 1}: ${rd.regular ? 'the code is right' : 'the proof\'s questions are well formed'}`, rd.regular
          ? G.checkCode(sol, rd.answer, ab).pass && rd.answer === rd.language
          : LM.isNonregular(rd.language) && !(node ? require('./questions.js') : Questions).problems({ id: `reg-or-not.round.${i}`, goal: { questions: rd.proof } }).length);
      });
      check('reg-or-not: rⁱ and rʲ are told apart by bⁱ (equal), rⁱb and rʲb by rⁱ (palindromes)',
        pairs.every(([i, j]) => LM.separates('equal', r(i), r(j), b(i), ab) && LM.separates('pal', r(i) + 'b', r(j) + 'b', r(i), ab)));
      const at = level('any-treasure');
      check('any-treasure: the map has treasure, its shortest win is rrb, and without C —b→ D it has none',
        A.shortestAccepted(at.map) === 'rrb' && A.isEmpty({ ...at.map, routes: at.map.routes.filter((r) => !(r.from === 'C' && r.color === 'b')) }));
    }

    // Every level says what to do there (F015): its own goal, never the type's generic line.
    {
      const en = (node ? require('./strings/en.js') : ArghStrings).en;
      const generic = CH.flatMap((c) => c.levels.concat(c.challenges || [])).filter((id) => !en[`level.${id}.goal`]);
      check('text: every level has its own goal (F015)', !generic.length, generic.join(', '));
    }

    // Chapter 1 is the intro (theme J; F001, F005, F006): pages to read, then every chapter teaches itself.
    {
      const en = (node ? require('./strings/en.js') : ArghStrings).en;
      const QQ = node ? require('./questions.js') : Questions;
      const w = level('welcome');
      check('intro: chapter 1 is the intro alone, five pages to read, each with a title and its text',
        JSON.stringify(CH[0].levels) === '["welcome"]' && !(CH[0].challenges || []).length && QQ.reading(w) && w.goal.questions.length === 5
        && w.goal.questions.every((_, i) => en[`level.welcome.q.${i}`] && en[`level.welcome.step.${i}`]) && !QQ.problems(w).length);
      check('intro: the old chapter 1 levels are retired', ['gate', 'predict-gate', 'toll-booth'].every((id) => level(id).retired));
      check('intro: a page to read is always "right", and belongs only in a lesson',
        QQ.check(w, { type: 'read' }, null).pass && QQ.problems({ id: 'x', goal: { type: 'sail', questions: [{ type: 'read' }] } }).length === 1 && !QQ.reading(level('words-lesson')));
      check('intro: no chapter has a concept card any more (only the epilogue keeps its card)',
        !Object.keys(en).some((k) => /^chapter\.(?!epilogue\.|custom\.)[^.]+\.(conceptTitle|concept|cs)$/.test(k)) && !('home.concept' in en) && !('level.concept' in en));
      // No term before its chapter: the intro names only what chapter 1 may (no language, no DFA, no ε).
      const pages = w.goal.questions.map((_, i) => [].concat(en[`level.welcome.step.${i}`]).join(' ')).join(' ');
      check('intro: no later term in the pages (language, DFA, NFA, ε, minimal)', !/\blanguage|\bDFA|\bNFA|ε|minimal/i.test(pages), pages.match(/\blanguage|\bDFA|\bNFA|ε|minimal/i));
    }

    // The designer's question cards (questions.js toCards / fromCards): every question in the game, with
    // its text, survives the round trip card → level data and strings.
    {
      const QQ = node ? require('./questions.js') : Questions;
      const en = (node ? require('./strings/en.js') : ArghStrings).en;
      const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
      const norm = (q) => {
        const o = { type: 'choose', ...q };
        if (o.type === 'point') o.on = o.on || 'map';
        if (o.want) o.want = o.want.map((c) => (c.set !== undefined ? c : { on: 'map', ...c }));
        return canon(o);
      };
      const same = (a, b) => JSON.stringify([].concat(a)) === JSON.stringify([].concat(b)); // a one-paragraph step may be a list of one
      const bad = [];
      let n = 0;
      for (const lv of L.LEVELS.filter((l) => (l.goal.questions || []).length)) {
        n++;
        const lesson = lv.goal.type === 'lesson';
        const back = QQ.fromCards(QQ.toCards(lv, (k) => (en[k] === undefined ? '' : en[k])), lv.id, lesson);
        if (JSON.stringify(lv.goal.questions.map(norm)) !== JSON.stringify(back.questions.map(norm))) bad.push(`${lv.id}: questions`);
        const mine = Object.keys(en).filter((k) => k.startsWith(`level.${lv.id}.q.`) || (lesson && k.startsWith(`level.${lv.id}.step.`)));
        if (mine.some((k) => !(k in back.strings) || !same(en[k], back.strings[k])) || Object.keys(back.strings).some((k) => !(k in en))) bad.push(`${lv.id}: text`);
      }
      check(`designer: the questions of all ${n} levels that have them survive card → level → card`, n > 30 && !bad.length, bad.join(', '));
      const fresh = QQ.fromCards(['choose', 'pick', 'number', 'voyage', 'point', 'order', 'match'].map((ty) => QQ.blankCard(ty)), 'x', true);
      check('designer: a new card of every type makes a question of that type, with a step and its text keys', fresh.questions.map((q) => q.type).join() === QQ.TYPES.join() && 'level.x.step.6' in fresh.strings && 'level.x.q.6.left.1' in fresh.strings);
    }

    // Getting unstuck (F054): for every level of the voyage and the Academy, the answer "Show the
    // answer" gives for each step passes the level's own check, and so does every question's.
    {
      const AN = node ? require('./answers.js') : Answers;
      const QQ = node ? require('./questions.js') : Questions;
      const WG = node ? require('./words.js') : WordGoals;
      const LM = node ? require('./limits.js') : Limits;
      const bad = [];
      const fail = (id, what) => bad.push(`${id}: ${what}`);
      const ids = CH.flatMap((c) => c.levels.concat(c.challenges || []));
      for (const id of ids) {
        const lv = level(id);
        const g = lv.goal;
        const ab = g.alphabet || (lv.map && lv.map.alphabet);
        const each = (n, fn) => { for (let i = 0; i < n; i++) fn(i); };
        if (g.type === 'sail') {
          let prev;
          (g.tasks || [null]).forEach((task, i) => {
            const a = AN.of(lv, { task: i, prevWord: prev });
            if (a.kind === 'labelAll') return;
            const resolved = task && typeof task === 'object' && task.pattern === undefined && !task.lose ? (prev === '' ? task.ifEmpty : task.otherwise) : task;
            if (!(task === null ? G.checkSail(lv, a.word) : G.checkTask(lv, a.word, resolved)).pass) fail(id, `task ${i + 1}`);
            prev = a.word;
          });
        } else if (g.type === 'predict') {
          each(g.rounds.length, (i) => { const a = AN.of(lv, { round: i }); if (!G.checkPredict(lv, a.word, a.kind === 'fleet' ? { fleet: a.fleet } : { outcome: a.outcome }, a.map).pass) fail(id, `voyage ${i + 1}`); });
        } else if (g.type === 'build') {
          const res = G.checkChart(lv, AN.of(lv).map);
          if (!res.pass || (res.stars !== undefined && res.stars < 3)) fail(id, `map (${res.message})`);
        } else if (g.type === 'regex') {
          each(1 + (g.more || []).length, (i) => { const a = AN.of(lv, { round: i }); const m = i ? g.maps[g.more[i - 1].map] : lv.map; if (!G.checkRegex(a.code, m).pass) fail(id, `round ${i + 1}`); });
        } else if (g.type === 'differ') {
          each(1 + (g.more || []).length, (i) => {
            const a = AN.of(lv, { round: i });
            const [m1, m2] = AN.differMaps(lv, i);
            if (!(a.kind === 'same' ? G.checkSame(m1, m2) : G.checkDiffer(lv, a.word, m1, m2)).pass) fail(id, `round ${i + 1}`);
          });
        } else if (g.type === 'merge') {
          let m = lv.map;
          for (let a = AN.of(lv, { map: m }); a; a = AN.of(lv, { map: m })) m = A.merge(m, a.a, a.b);
          if (m.islands.length !== A.minimize(lv.map).islands.length) fail(id, 'merging does not reach the smallest map');
        } else if (g.type === 'words') {
          g.rounds.forEach((r, i) => {
            const a = AN.of(lv, { round: i });
            const ok = r.do === 'sort' ? WG.check(r, new Map([...a.yes.map((w) => [w, true]), ...a.no.map((w) => [w, false])]), ab).pass
              : r.do === 'collect' ? WG.check(r, new Set(a.words), ab).pass
              : r.do === 'choose' ? WG.check(r, a.k, ab).pass
              : r.do === 'give' ? a.words.length === r.count && a.words.every((w, k) => WG.give(r, a.words.slice(0, k), w, ab).ok)
              : WG.check(r, a.word, ab).pass;
            if (!ok) fail(id, `round ${i + 1}`);
          });
        } else if (g.type === 'broken') {
          const a = AN.of(lv);
          if (!G.checkBroken(g, { from: a.from, color: a.color }).pass) fail(id, 'route');
        } else if (g.type === 'pairs') {
          each(g.rounds.length, (i) => {
            const a = AN.of(lv, { round: i });
            if (g.mode === 'explore') {
              const [m1, m2] = g.rounds[i].map((k) => g.maps[k]);
              const eq = A.equivalent(m1, m2).equal;
              if (a.kind === 'same' ? !eq : A.accepts(m1, a.word) === A.accepts(m2, a.word)) fail(id, `round ${i + 1}`);
            } else if (a.pair.join() !== [A.run(g.maps[0], a.word).fleet[0], A.run(g.maps[1], a.word).fleet[0]].join()) fail(id, `round ${i + 1}`);
          });
        } else if (g.type === 'eliminate') {
          each(g.rounds.length, (i) => { if (!G.checkCode(AN.of(lv, { round: i }).code, g.rounds[i].answer, g.maps[g.rounds[i].map].alphabet).pass) fail(id, `round ${i + 1}`); });
        } else if (g.type === 'witness') {
          if (!LM.witness(g.language, AN.of(lv).words, ab).ok) fail(id, 'voyages');
        } else if (g.type === 'separate') {
          each(g.rounds.length, (i) => { const [u, v] = g.rounds[i]; if (!LM.separates(g.language, u, v, AN.of(lv, { round: i }).word, ab)) fail(id, `round ${i + 1}`); });
        } else if (g.type === 'regornot') {
          g.rounds.forEach((r, i) => { const a = AN.of(lv, { round: i }); if (r.regular ? !(a.kind === 'regular' && (r.proof ? a.code === null : G.checkCode(a.code, r.answer, ab).pass)) : a.kind !== 'notRegular') fail(id, `round ${i + 1}`); });
        } else if (!['lesson', 'table'].includes(g.type)) fail(id, `no answers for type ${g.type}`);
        (g.questions || []).forEach((q, i) => { if (!QQ.check(lv, q, QQ.answerOf(lv, q)).pass) fail(id, `question ${i + 1}`); });
        if (g.type === 'regornot') g.rounds.forEach((r, i) => (r.proof || []).forEach((q, k) => { if (!QQ.check(lv, q, QQ.answerOf(lv, q)).pass) fail(id, `round ${i + 1} proof ${k + 1}`); }));
      }
      check(`unstuck: every answer "Show the answer" gives passes its level's check (${ids.length} levels)`, !bad.length, bad.join('; '));
    }

    // Islands are states, never "bets" (review note F042): the word doesn't appear in the game's English text.
    {
      const en = (node ? require('./strings/en.js') : ArghStrings).en;
      const bet = Object.entries(en).filter(([, v]) => /\bbet(s|ting)?\b/i.test([].concat(v).join(' '))).map(([k]) => k);
      check('text: no "bet" in the English strings', !bet.length, bet.join(', '));
    }

    // ---------------------------------------------------------------- chapter quizzes (F026, F052)
    {
      const QZ = node ? require('./quizzes.js') : ArghQuizzes;
      const QM = node ? require('./quiz.js') : Quiz;
      const probs = QZ.flatMap((qz) => QM.problems(qz));
      check('quizzes: every item is well formed (questions, maps to draw, code to write)', !probs.length, probs.join('; '));
      const flags = CH.filter((c) => c.quiz).map((c) => c.id).sort().join();
      check('quizzes: a chapter has quiz: true exactly when quizzes.js has its quiz, one each',
        flags === QZ.map((q) => q.chapter).sort().join() && new Set(QZ.map((q) => q.chapter)).size === QZ.length, flags);
      const bad = [];
      for (const qz of QZ) qz.items.forEach((_, i) => { if (!QM.check(qz, i, QM.answerOf(qz, i)).pass) bad.push(`${qz.chapter} ${i + 1}`); });
      check('quizzes: every answer the quiz shows once passed is right', !bad.length, bad.join(', '));
      // The pass rule (Ari, 2026-12-09): at least 70% right, and every construction item right.
      const QS2 = node ? require('./questions.js') : Questions;
      const fake = {
        chapter: 'test', alphabet: ['r', 'b'],
        items: [
          ...Array(8).fill(0).map(() => ({ type: 'number', answer: 1 })),
          { type: 'draw', kind: 'dfa', target: { regex: '(r∪b)*r' }, construction: true },
          { type: 'code', answer: 'r*b' },
        ],
      };
      const ans = (n, map, code) => [...Array(8).fill(0).map((_, i) => (i < n ? 1 : 2)), map, code];
      const ends = { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', x: 100, y: 100, treasure: false }, { id: 'B', x: 300, y: 100, treasure: true }],
        routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'A', to: 'A', color: 'b' }, { from: 'B', to: 'B', color: 'r' }, { from: 'B', to: 'A', color: 'b' }] };
      const g1 = QM.grade(fake, ans(8, ends, 'r*b'));
      const g2 = QM.grade(fake, ans(5, ends, 'b∪r*b')); // 7 of 10: exactly 70%
      const g3 = QM.grade(fake, ans(4, ends, 'r*b')); // 6 of 10
      const g4 = QM.grade(fake, ans(8, null, 'r*b')); // 9 of 10, the construction left blank
      const g5 = QM.grade(fake, ans(8, { ...ends, start: 'B' }, '(r*b')); // a wrong map, broken code
      check('quizzes: pass = at least 70% right and every construction right; blank and broken answers are wrong',
        g1.passed && g1.right === 10 && g1.need === 7 && g2.passed && g2.right === 7 && !g3.passed && !g4.passed && g4.right === 9
        && g4.constructionsMissed.join() === '8' && !g5.results[8].pass && !g5.results[9].pass && QM.need({ items: Array(8) }) === 6,
        JSON.stringify([g1.right, g2.right, g3.right, g4.right]));
      const blankQ = QM.grade(QZ[0], QZ[0].items.map((_, i) => QS2.blankAnswer(QM.levelOf(QZ[0], i), i)));
      check('quizzes: an untouched quiz passes nothing (no item is right by its blank answer)', blankQ.right === 0, blankQ.results.map((r) => r.pass).join());
    }

    // ---------------------------------------------------------------- text (i18n)
    {
      const levelNotes = NM.gameText(readText('notes/levels.en.md')).levels;
      const missing = [];
      const need = (key) => { if (!I.has(key, 'en')) missing.push(key); };
      for (const lv of L.LEVELS) {
        for (const part of ['title', 'hints']) need(`level.${lv.id}.${part}`);
        // A reworked level has no intro: its bubble is its "You'll learn" line in the class notes.
        if (!I.has(`level.${lv.id}.intro`, 'en') && !(levelNotes[lv.id] && levelNotes[lv.id].during.length)) missing.push(`level.${lv.id}.intro (or a During line in notes/levels.en.md)`);
        if (lv.goal.type === 'build') need(`level.${lv.id}.describe`);
        if (lv.goal.wordPattern) need(`level.${lv.id}.patternHint`);
        for (const isl of (lv.map ? lv.map.islands : [])) if (!I.has(`level.${lv.id}.island.${isl.id}`, 'en')) need(`level.${lv.textFrom || lv.id}.island.${isl.id}`);
        if (lv.goal.type === 'words') lv.goal.rounds.forEach((_, i) => need(`level.${lv.id}.round.${i}`));
        for (const k of (node ? require('./questions.js') : Questions).keys(lv)) need(k);
        // Regular or Not? proves "not regular" with questions of its own, under level.<id>.round.<i>.
        if (lv.goal.type === 'regornot') lv.goal.rounds.forEach((rd, i) => { if (rd.proof) for (const k of (node ? require('./questions.js') : Questions).keys({ id: `${lv.id}.round.${i}`, goal: { questions: rd.proof } })) need(k); });
        (lv.goal.rules || []).forEach((_, i) => need(`level.${lv.id}.rule.${i}`));
      }
      // A chapter that opens with a lesson level has no concept card.
      const opensWithLesson = (ch) => (L.LEVELS.find((l) => l.id === ch.levels[0]) || { goal: {} }).goal.type === 'lesson';
      for (const ch of CH) for (const part of ['title', 'story', ...(opensWithLesson(ch) ? [] : ['conceptTitle', 'concept', 'cs'])]) need(`chapter.${ch.id}.${part}`);
      for (const c of Object.keys(L.PARROTS)) need(`parrot.${c}`);
      for (const qz of (node ? require('./quizzes.js') : ArghQuizzes)) for (const k of (node ? require('./quiz.js') : Quiz).keys(qz)) need(k);
      for (const k of ['quiz.rule', 'quiz.ruleBuild', 'quiz.passed', 'quiz.notYet', 'quiz.needBoth', 'quiz.needMore', 'quiz.needBuild', 'quiz.blank.one', 'quiz.blank.other', 'won.quizAgain', 'home.quiz', 'home.quizAgain']) need(k);
      // Keys built from parts at run time.
      for (const tool of ['move', 'island', 'route', 'delete']) need(`build.tool.${tool}`);
      for (const h of ['move', 'island', 'routeStart', 'routeEnd', 'delete']) need(`build.hint.${h}`);
      for (const o of ['treasure', 'stranded', 'lost']) (need(`goal.sail.${o}`), need(`outcome.${o}`));
      for (const task of ['nonEmpty', 'shortest', 'labelAll', 'win']) need(`task.${task}`);
      for (const op of ['∪', '∩', 'ᶜ', '*', '+', '?', '(', ')', 'ε', 'back', 'clear']) need(`regex.op.${op}`);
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
      const loc = I.localizeLevel(L.LEVELS.find((l) => l.id === 'cloning-machine'));
      check('text: localizeLevel fills in names, clues and hints', loc.map.islands[0].name === 'Cloning Dock'
        && loc.map.islands[0].note.startsWith('One clone') && loc.hints.length > 0
        && !('name' in L.LEVELS.find((l) => l.id === 'cloning-machine').map.islands[0]));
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
