/*
 * Arrrtomata — automata engine (pure, no DOM).
 *
 * A "map" is a finite automaton written in pirate words:
 *
 *   {
 *     alphabet: ['r', 'b'],                 // parrot colors (single letters or digits)
 *     islands:  [{ id: 'A', name: 'Harbor', x: 100, y: 200, treasure: false, note: '...' }, ...],
 *     start:    'A',                        // starting harbor
 *     routes:   [{ from: 'A', to: 'B', color: 'r' },     // dotted route of a color
 *                { from: 'B', to: 'C', color: null }],   // sea current (ε-move): no parrot used
 *   }
 *
 * Game          ↔ CS
 *   island        state
 *   treasure      accepting state
 *   parrot color  input symbol; the parrots on deck, in order, form the word
 *   lost at sea   no transition for the symbol (implicit dead state)
 *   fleet         set of current states (one ship in a DFA, clones in an NFA)
 *
 * The voyage is won when, after the last parrot, some ship of the fleet is on a treasure island.
 * Maps are plain JSON; every function here returns new objects and never mutates its input.
 */
const Automaton = (() => {
  const T = typeof I18n !== 'undefined' ? I18n : require('./i18n.js');
  const RESERVED = new Set([...'|*+?()ε_∅ ']);

  const clone = (x) => JSON.parse(JSON.stringify(x));
  const isCurrent = (route) => route.color === null || route.color === undefined;

  /** Per-island adjacency: id → { byColor: Map(color → [to]), eps: [to] }. */
  function index(map) {
    const out = new Map();
    for (const isl of map.islands) out.set(isl.id, { byColor: new Map(), eps: [] });
    for (const r of map.routes) {
      const e = out.get(r.from);
      if (!e) continue;
      if (isCurrent(r)) e.eps.push(r.to);
      else {
        if (!e.byColor.has(r.color)) e.byColor.set(r.color, []);
        e.byColor.get(r.color).push(r.to);
      }
    }
    return out;
  }

  /** Sort island ids in the order the map lists them, so fleets print the same way every time. */
  function sortIds(map, ids) {
    const order = new Map(map.islands.map((isl, i) => [isl.id, i]));
    return [...new Set(ids)].sort((a, b) => order.get(a) - order.get(b));
  }

  const treasureSet = (map) => new Set(map.islands.filter((i) => i.treasure).map((i) => i.id));
  const islandById = (map, id) => map.islands.find((i) => i.id === id);

  // ---------------------------------------------------------------- validation

  /** [islandId, color] pairs with no route of that color (in a DFA: where the ship is lost at sea). */
  function missingRoutes(map) {
    const has = new Set(map.routes.filter((r) => !isCurrent(r)).map((r) => `${r.from}\u0000${r.color}`));
    const missing = [];
    for (const isl of map.islands) {
      for (const c of map.alphabet) if (!has.has(`${isl.id}\u0000${c}`)) missing.push([isl.id, c]);
    }
    return missing;
  }

  /** A complete DFA: deterministic, and every island has a route of every color. */
  const isComplete = (map) => isDeterministic(map) && !missingRoutes(map).length;

  /**
   * Problems with a map, as sentences a player can read. Empty list = valid.
   * kind 'dfa' also requires: no sea currents, at most one route of each color per island.
   * Missing routes are allowed in both kinds (the ship is lost at sea), unless
   * options.complete is set for a DFA: then every island needs a route of every color.
   */
  function validate(map, kind = 'nfa', { complete = false } = {}) {
    const problems = [];
    if (!map || !Array.isArray(map.islands) || !Array.isArray(map.routes) || !Array.isArray(map.alphabet)) {
      return ['A map needs alphabet, islands and routes lists.'];
    }
    const label = (id) => map.islands.find((i) => i.id === id)?.name || id;
    const colors = new Set();
    for (const c of map.alphabet) {
      if (typeof c !== 'string' || [...c].length !== 1 || RESERVED.has(c) || !/^[A-Za-z0-9]$/.test(c)) {
        problems.push(T.t('validate.badColor', { c }));
      } else if (colors.has(c)) problems.push(T.t('validate.colorTwice', { c }));
      colors.add(c);
    }
    if (!map.islands.length) problems.push(T.t('validate.noIslands'));
    const ids = new Set();
    for (const isl of map.islands) {
      if (ids.has(isl.id)) problems.push(T.t('validate.sameId', { id: isl.id }));
      ids.add(isl.id);
    }
    if (map.start === null || map.start === undefined) problems.push(T.t('validate.noHarbor'));
    else if (!ids.has(map.start)) problems.push(T.t('validate.badStart', { id: map.start }));
    const seen = new Map();
    for (const r of map.routes) {
      if (!ids.has(r.from)) problems.push(T.t('validate.routeFrom', { id: r.from }));
      if (!ids.has(r.to)) problems.push(T.t('validate.routeTo', { id: r.to }));
      if (isCurrent(r)) {
        if (kind === 'dfa') problems.push(T.t('validate.currentInDfa', { from: label(r.from), to: label(r.to) }));
        continue;
      }
      if (!colors.has(r.color)) problems.push(T.t('validate.unknownColor', { from: label(r.from), to: label(r.to), c: r.color }));
      const key = `${r.from}\u0000${r.color}`;
      seen.set(key, (seen.get(key) || 0) + 1);
    }
    if (kind === 'dfa') {
      for (const [key, n] of seen) {
        if (n > 1) {
          const [from, color] = key.split('\u0000');
          problems.push(T.t('validate.twoRoutes', { island: label(from), n, color: T.color(color, true) }));
        }
      }
      if (complete) {
        for (const [id, c] of missingRoutes(map)) {
          problems.push(T.t('validate.missingRoute', { island: label(id), color: T.color(c, true) }));
        }
      }
    }
    return problems;
  }

  /** True when no island has a sea current or two routes of the same color. */
  function isDeterministic(map) {
    const seen = new Set();
    for (const r of map.routes) {
      if (isCurrent(r)) return false;
      const key = `${r.from}\u0000${r.color}`;
      if (seen.has(key)) return false;
      seen.add(key);
    }
    return true;
  }

  // ---------------------------------------------------------------- sailing

  function closureDetail(map, ids, idx = index(map)) {
    const seen = new Set(ids);
    const stack = [...ids];
    const currents = [];
    while (stack.length) {
      const u = stack.pop();
      for (const v of idx.get(u)?.eps || []) {
        currents.push({ from: u, to: v });
        if (!seen.has(v)) {
          seen.add(v);
          stack.push(v);
        }
      }
    }
    return { set: sortIds(map, [...seen]), currents };
  }

  /** Every island a fleet on `ids` can drift to with sea currents alone (ε-closure). */
  const epsilonClosure = (map, ids) => closureDetail(map, ids).set;

  /** The voyage's first record: the ship at the harbor, plus wherever currents carry clones. */
  function start(map) {
    const { set, currents } = closureDetail(map, [map.start]);
    return { color: null, before: [], set, moves: [], currents, sunk: [] };
  }

  /**
   * One parrot. `set` is the fleet (island ids). Returns the step record:
   *   set      the new fleet (after currents)
   *   moves    [{from, to, color}] every ship that followed a route (several from one island = cloning)
   *   currents [{from, to}] ε-moves taken after landing
   *   sunk     islands whose ship had no route of this color (lost at sea)
   */
  function step(map, set, color, idx = index(map)) {
    const moves = [];
    const sunk = [];
    const targets = [];
    for (const u of set) {
      const tos = idx.get(u)?.byColor.get(color) || [];
      if (!tos.length) sunk.push(u);
      for (const v of tos) {
        moves.push({ from: u, to: v, color });
        targets.push(v);
      }
    }
    const { set: next, currents } = closureDetail(map, targets, idx);
    return { color, before: set, set: next, moves, currents, sunk };
  }

  /** 'treasure' | 'stranded' (afloat, no treasure) | 'lost' (no ship left). */
  function outcomeOf(map, set) {
    if (!set.length) return 'lost';
    const t = treasureSet(map);
    return set.some((id) => t.has(id)) ? 'treasure' : 'stranded';
  }

  /** Sail a whole word. Stops early if every ship is lost. */
  function run(map, word) {
    const idx = index(map);
    const trace = [start(map)];
    for (const c of word) {
      const last = trace[trace.length - 1];
      if (!last.set.length) break;
      trace.push(step(map, last.set, c, idx));
    }
    const fleet = trace[trace.length - 1].set;
    return { trace, fleet, outcome: outcomeOf(map, fleet), parrotsUsed: trace.length - 1 };
  }

  const accepts = (map, word) => run(map, word).outcome === 'treasure';

  // ---------------------------------------------------------------- layout

  /** Simple left-to-right layout by distance from the harbor (for maps the engine builds). */
  function autoLayout(map) {
    const m = clone(map);
    const idx = index(m);
    const level = new Map([[m.start, 0]]);
    const queue = [m.start];
    while (queue.length) {
      const u = queue.shift();
      const e = idx.get(u);
      if (!e) continue;
      for (const v of [...[...e.byColor.values()].flat(), ...e.eps]) {
        if (!level.has(v)) {
          level.set(v, level.get(u) + 1);
          queue.push(v);
        }
      }
    }
    const maxLevel = Math.max(0, ...level.values());
    const columns = new Map();
    for (const isl of m.islands) {
      const l = level.has(isl.id) ? level.get(isl.id) : maxLevel + 1;
      if (!columns.has(l)) columns.set(l, []);
      columns.get(l).push(isl);
    }
    for (const [l, col] of columns) {
      col.forEach((isl, i) => {
        isl.x = 70 + 130 * l;
        isl.y = 200 + (i - (col.length - 1) / 2) * 100;
      });
    }
    return m;
  }

  // ---------------------------------------------------------------- constructions

  /**
   * Subset construction: an NFA map → an equivalent DFA map (partial: an empty fleet is
   * left out, i.e. lost at sea). Each new island's `members` lists the islands of the subset.
   */
  function determinize(map) {
    const idx = index(map);
    const t = treasureSet(map);
    const key = (s) => s.join(',');
    const first = closureDetail(map, [map.start], idx).set;
    const subsets = [first];
    const ids = new Map([[key(first), 'D0']]);
    const routes = [];
    for (let i = 0; i < subsets.length; i++) {
      for (const c of map.alphabet) {
        const next = step(map, subsets[i], c, idx).set;
        if (!next.length) continue;
        const k = key(next);
        if (!ids.has(k)) {
          ids.set(k, `D${subsets.length}`);
          subsets.push(next);
        }
        routes.push({ from: `D${i}`, to: ids.get(k), color: c });
      }
    }
    const islands = subsets.map((s, i) => ({
      id: `D${i}`,
      name: `{${s.join(',')}}`,
      treasure: s.some((id) => t.has(id)),
      members: s,
    }));
    return autoLayout({ alphabet: [...map.alphabet], islands, start: 'D0', routes });
  }

  /** Add an explicit sink ("Davy Jones' Locker") so every island has a route of every color. */
  function complete(map) {
    const d = isDeterministic(map) ? clone(map) : determinize(map);
    const missing = missingRoutes(d);
    if (!missing.length) return d;
    let sink = 'X';
    while (d.islands.some((i) => i.id === sink)) sink += "'";
    d.islands.push({ id: sink, name: T.t('sink.name'), treasure: false, sink: true, x: 70, y: 360 });
    for (const [from, color] of missing) d.routes.push({ from, to: sink, color });
    for (const c of d.alphabet) d.routes.push({ from: sink, to: sink, color: c });
    return d;
  }

  /** Remove islands the ship can't reach, and islands from which no treasure can be reached. */
  function trim(map) {
    const fwd = new Map(map.islands.map((i) => [i.id, []]));
    const back = new Map(map.islands.map((i) => [i.id, []]));
    for (const r of map.routes) {
      fwd.get(r.from)?.push(r.to);
      back.get(r.to)?.push(r.from);
    }
    const reach = (seeds, adj) => {
      const seen = new Set(seeds);
      const stack = [...seeds];
      while (stack.length) for (const v of adj.get(stack.pop()) || []) if (!seen.has(v)) (seen.add(v), stack.push(v));
      return seen;
    };
    const reachable = reach([map.start], fwd);
    const useful = reach([...treasureSet(map)], back);
    const keep = new Set([...reachable].filter((id) => useful.has(id)));
    keep.add(map.start);
    const m = clone(map);
    m.islands = m.islands.filter((i) => keep.has(i.id));
    m.routes = m.routes.filter((r) => keep.has(r.from) && keep.has(r.to) && (useful.has(r.to)));
    return m;
  }

  /**
   * The smallest DFA map for the same language (partial: no sink island).
   * Moore's partition refinement on the completed DFA, then the dead class is trimmed.
   * Islands get canonical ids M0, M1, … in breadth-first order from the harbor.
   */
  function minimize(map) {
    const d = complete(determinize(map));
    const delta = new Map(d.routes.map((r) => [`${r.from}\u0000${r.color}`, r.to]));
    let cls = new Map(d.islands.map((i) => [i.id, i.treasure ? 1 : 0]));
    let count = new Set(cls.values()).size;
    for (;;) {
      const sigIds = new Map();
      const next = new Map();
      for (const isl of d.islands) {
        const sig = [cls.get(isl.id), ...d.alphabet.map((c) => cls.get(delta.get(`${isl.id}\u0000${c}`)))].join(',');
        if (!sigIds.has(sig)) sigIds.set(sig, sigIds.size);
        next.set(isl.id, sigIds.get(sig));
      }
      cls = next;
      if (sigIds.size === count) break;
      count = sigIds.size;
    }
    // Canonical numbering: BFS from the start class, colors in alphabet order.
    const rep = new Map();
    for (const isl of d.islands) if (!rep.has(cls.get(isl.id))) rep.set(cls.get(isl.id), isl.id);
    const order = new Map([[cls.get(d.start), 0]]);
    const queue = [cls.get(d.start)];
    const routes = [];
    while (queue.length) {
      const k = queue.shift();
      for (const c of d.alphabet) {
        const k2 = cls.get(delta.get(`${rep.get(k)}\u0000${c}`));
        if (!order.has(k2)) {
          order.set(k2, order.size);
          queue.push(k2);
        }
        routes.push({ from: `M${order.get(k)}`, to: `M${order.get(k2)}`, color: c });
      }
    }
    const members = new Map();
    for (const isl of d.islands) {
      const k = cls.get(isl.id);
      if (!members.has(k)) members.set(k, []);
      members.get(k).push(isl.name);
    }
    const islands = [...order].sort((a, b) => a[1] - b[1]).map(([k, n]) => ({
      id: `M${n}`,
      name: `M${n}`,
      treasure: islandById(d, rep.get(k)).treasure,
      members: members.get(k),
    }));
    const t = trim({ alphabet: [...d.alphabet], islands, start: 'M0', routes });
    // Renumber so the ids have no gap where the dead island was removed.
    const rename = new Map(t.islands.map((isl, i) => [isl.id, `M${i}`]));
    t.islands.forEach((isl) => (isl.id = isl.name = rename.get(isl.id)));
    t.routes.forEach((r) => ((r.from = rename.get(r.from)), (r.to = rename.get(r.to))));
    t.start = rename.get(t.start);
    return autoLayout(t);
  }

  // ---------------------------------------------------------------- language questions

  function dfaTables(map) {
    const d = determinize(map);
    const delta = new Map(d.routes.map((r) => [`${r.from}\u0000${r.color}`, r.to]));
    return { d, delta, acc: treasureSet(d) };
  }

  /**
   * Product construction: a DFA map whose ship sails both maps at once. With mode 'and' it
   * accepts the words both maps accept (intersection); with 'or', the words either accepts
   * (union). Islands are named "a × b" after the pair of islands they stand for.
   */
  function product(m1, m2, mode = 'and') {
    const A = dfaTables(m1);
    const B = dfaTables(m2);
    const alphabet = [...new Set([...m1.alphabet, ...m2.alphabet])].sort();
    const key = (a, b) => `${a}|${b}`;
    const name = (tables, id) => (id === null ? '∅' : tables.d.islands.find((i) => i.id === id).name);
    const pairs = [[A.d.start, B.d.start]];
    const ids = new Map([[key(A.d.start, B.d.start), 'P0']]);
    const routes = [];
    for (let i = 0; i < pairs.length; i++) {
      const [a, b] = pairs[i];
      for (const c of alphabet) {
        const a2 = a === null ? null : A.delta.get(`${a}\u0000${c}`) ?? null;
        const b2 = b === null ? null : B.delta.get(`${b}\u0000${c}`) ?? null;
        // A lost half can't come back: 'and' needs both, 'minus' (L₁ \\ L₂) needs the first, 'or' and 'xor' either.
        if (mode === 'and' ? a2 === null || b2 === null : mode === 'minus' ? a2 === null : a2 === null && b2 === null) continue;
        const k = key(a2, b2);
        if (!ids.has(k)) {
          ids.set(k, `P${pairs.length}`);
          pairs.push([a2, b2]);
        }
        routes.push({ from: `P${i}`, to: ids.get(k), color: c });
      }
    }
    const islands = pairs.map(([a, b], i) => {
      const inA = a !== null && A.acc.has(a);
      const inB = b !== null && B.acc.has(b);
      const treasure = mode === 'and' ? inA && inB : mode === 'minus' ? inA && !inB : mode === 'xor' ? inA !== inB : inA || inB;
      return { id: `P${i}`, name: `${name(A, a)} × ${name(B, b)}`, treasure };
    });
    return autoLayout({ alphabet, islands, start: 'P0', routes });
  }
  const intersect = (m1, m2) => product(m1, m2, 'and');

  /**
   * Do two maps accept exactly the same words? If not, `counterexample` is a shortest word
   * that exactly one of them accepts, and `acceptedBy` says which ('first' or 'second').
   */
  function equivalent(m1, m2) {
    const A = dfaTables(m1);
    const B = dfaTables(m2);
    const alphabet = [...new Set([...m1.alphabet, ...m2.alphabet])].sort();
    const seen = new Set();
    const queue = [[A.d.start, B.d.start, '']];
    seen.add(`${A.d.start}|${B.d.start}`);
    while (queue.length) {
      const [a, b, w] = queue.shift();
      const inA = a !== null && A.acc.has(a);
      const inB = b !== null && B.acc.has(b);
      if (inA !== inB) return { equal: false, counterexample: w, acceptedBy: inA ? 'first' : 'second' };
      for (const c of alphabet) {
        const a2 = a === null ? null : A.delta.get(`${a}\u0000${c}`) ?? null;
        const b2 = b === null ? null : B.delta.get(`${b}\u0000${c}`) ?? null;
        if (a2 === null && b2 === null) continue;
        const k = `${a2}|${b2}`;
        if (!seen.has(k)) {
          seen.add(k);
          queue.push([a2, b2, w + c]);
        }
      }
    }
    return { equal: true, counterexample: null, acceptedBy: null };
  }

  // ---------------------------------------------------------------- Academy tools

  /** The same map with the voyage starting at `id`. */
  function startAt(map, id) {
    const m = clone(map);
    m.start = id;
    return m;
  }

  /**
   * Do islands p and q behave the same on every voyage? null if they do; otherwise a shortest
   * voyage that tells them apart, and the island from which it ends on treasure.
   */
  function distinguish(map, p, q) {
    const eq = equivalent(startAt(map, p), startAt(map, q));
    return eq.equal ? null : { word: eq.counterexample, treasureFrom: eq.acceptedBy === 'first' ? p : q };
  }

  /** Merge island `drop` into island `keep`: routes into `drop` now go to `keep`. (For equivalent DFA islands.) */
  function merge(map, keep, drop) {
    const m = clone(map);
    m.routes = m.routes.filter((r) => r.from !== drop).map((r) => (r.to === drop ? { ...r, to: keep } : r));
    const seen = new Set();
    m.routes = m.routes.filter((r) => {
      const k = `${r.from}\u0000${r.to}\u0000${r.color}`;
      return seen.has(k) ? false : (seen.add(k), true);
    });
    m.islands = m.islands.filter((i) => i.id !== drop);
    if (m.start === drop) m.start = keep;
    return m;
  }

  /** The complement: complete the DFA (adding the sink), then swap treasure and no treasure. */
  function complement(map) {
    const c = complete(determinize(map));
    for (const isl of c.islands) isl.treasure = !isl.treasure;
    return c;
  }

  /**
   * The pigeonhole attack on "as many a's as b's". Sail a, aa, aaa, … : the chart has finitely
   * many fleets, so two counts i < j end on the same fleet. Then aⁱbⁱ (as many of each) and aʲbⁱ
   * (more a's) end the same way on this chart, so the chart is wrong about one of them.
   */
  function pumpAttack(map, a = 'r', b = 'b') {
    const { d, delta } = dfaTables(map);
    const seen = new Map();
    let s = d.start;
    for (let i = 0; ; i++) {
      const key = s === null ? '∅' : s;
      if (seen.has(key)) {
        const i0 = seen.get(key);
        const inL = a.repeat(i0) + b.repeat(i0);
        const notInL = a.repeat(i) + b.repeat(i0);
        const accepted = accepts(map, inL);
        return { i: i0, j: i, inL, notInL, accepted, counterexample: accepted ? notInL : inL };
      }
      seen.set(key, i);
      s = s === null ? null : delta.get(`${s}\u0000${a}`) ?? null;
    }
  }

  /** Accepted words of length ≤ maxLen, shortest first, then in alphabet order. */
  function acceptedWords(map, maxLen, limit = Infinity) {
    const { d, delta, acc } = dfaTables(map);
    const out = [];
    let frontier = [[d.start, '']];
    for (let len = 0; len <= maxLen && frontier.length; len++) {
      for (const [s, w] of frontier) {
        if (acc.has(s)) {
          out.push(w);
          if (out.length >= limit) return out;
        }
      }
      if (len === maxLen) break;
      const next = [];
      for (const [s, w] of frontier) {
        for (const c of d.alphabet) {
          const s2 = delta.get(`${s}\u0000${c}`);
          if (s2 !== undefined) next.push([s2, w + c]);
        }
      }
      frontier = next;
    }
    return out;
  }

  /** A shortest accepted word (alphabet order breaks ties), or null if the map accepts nothing. */
  function shortestAccepted(map) {
    const { d, delta, acc } = dfaTables(map);
    const seen = new Set([d.start]);
    const queue = [[d.start, '']];
    while (queue.length) {
      const [s, w] = queue.shift();
      if (acc.has(s)) return w;
      for (const c of d.alphabet) {
        const s2 = delta.get(`${s}\u0000${c}`);
        if (s2 !== undefined && !seen.has(s2)) {
          seen.add(s2);
          queue.push([s2, w + c]);
        }
      }
    }
    return null;
  }

  const isEmpty = (map) => shortestAccepted(map) === null;

  /** Resources a map uses (for scoring "build the map" levels). */
  const size = (map) => ({ islands: map.islands.length, routes: map.routes.length });

  return {
    validate, isDeterministic, isComplete, missingRoutes,
    epsilonClosure, start, step, run, accepts, outcomeOf,
    determinize, complete, trim, minimize,
    equivalent, product, intersect, startAt, distinguish, merge, complement, pumpAttack, acceptedWords, shortestAccepted, isEmpty, size,
    autoLayout, clone,
  };
})();

if (typeof module !== 'undefined') module.exports = Automaton;
