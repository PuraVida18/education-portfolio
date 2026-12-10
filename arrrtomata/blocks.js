/*
 * Arrrtomata — formula blocks (theme G3; review notes F071, F074/F075): using a construction the
 * player has proved, without redrawing it (pure, no DOM).
 *
 * A block is an island of the player's map with a formula over whole maps, e.g. (L∩K)ᶜ:
 *
 *   { id: 'B', name: 'B', x, y, treasure: true, formula: '(L∩K)ᶜ', maps: { L: map, K: map } }
 *
 * The block keeps a copy of every map its formula names, so it never depends on the shelf it came
 * from. The formula is written in parrot code (regex.js) with map names as atoms: ∪ ∩ ᶜ * ( ),
 * concatenation by writing side by side, and (once unlocked) parrot letters and ε.
 *
 * What a block means: build() computes the block's map step by step, with the constructions of the
 * notes (product for ∩ and ∪, complement, gluing with sea currents for concatenation and *), and
 * minimizes after every step, so it never blows up: the result is the smallest DFA of the formula's
 * language (without the sink island). flatten() then turns a map with blocks into an ordinary map,
 * by the gluing rules of chapter 9:
 *   - routes and currents into a block go to its start;
 *   - only sea currents leave a block, from its treasure islands (a colored route out is refused);
 *   - the block's treasure counts only while the block's own treasure is on.
 * Every check, test voyage and quiz uses the flattened map (MapEditor.toMap), so no game rule changes.
 *
 *   Blocks.isBlock(isl)                    is this island a block?
 *   Blocks.parse(block, alphabet)          the formula's AST (throws a RegexError)
 *   Blocks.build(block, alphabet)          → { map } the block's smallest map, or { error }
 *   Blocks.flatten(map)                    the same language as an ordinary map (inner ids "<block>/<state>")
 *   Blocks.problems(map, allowed)          what is wrong with the map's blocks (messages)
 *   Blocks.ops(quizPassed)                 the operations the player may use (Set of OPS keys)
 *   Blocks.used(ast)                       the operations a formula uses
 *   Blocks.atomName(name, alphabet, taken) a shelf map's name as a formula atom
 *   Blocks.outer(id)                       the drawn island of a flattened island id
 */
const Blocks = (() => {
  const A = typeof Automaton !== 'undefined' ? Automaton : require('./automaton.js');
  const R = typeof Regex !== 'undefined' ? Regex : require('./regex.js');
  const T = typeof I18n !== 'undefined' ? I18n : require('./i18n.js');

  /** Each operation, and the chapter whose quiz proves its construction (it unlocks there). */
  const OPS = {
    and: 'two-captains', or: 'two-captains', not: 'two-captains',  // ∩ ∪ ᶜ
    concat: 'gluing-maps', star: 'gluing-maps',                     // side by side, *
    letters: 'parrot-code',                                          // parrot letters and ε as atoms
  };
  /** The button each operation has in the formula editor (concatenation has none: write side by side). */
  const KEYS = { and: '∩', or: '∪', not: 'ᶜ', star: '*' };
  const SEP = '/';

  const isBlock = (isl) => !!isl && typeof isl.formula === 'string';
  const outer = (id) => String(id).split(SEP)[0];

  function parse(block, alphabet) {
    return R.parse(block.formula, alphabet, { vars: Object.keys(block.maps || {}) });
  }

  /** The operations a formula uses (keys of OPS). */
  function used(ast) {
    const out = new Set();
    const walk = (n) => {
      const op = { and: 'and', alt: 'or', not: 'not', cat: 'concat', star: 'star', plus: 'star', opt: 'star', sym: 'letters', eps: 'letters', empty: 'letters' }[n.type];
      if (op) out.add(op);
      if (n.a) walk(n.a);
      if (n.b) walk(n.b);
    };
    walk(ast);
    return out;
  }

  /** The operations whose quiz is passed. */
  const ops = (quizPassed) => new Set(Object.keys(OPS).filter((op) => quizPassed(OPS[op])));

  /** A shelf map's name as a formula atom: no operator signs or spaces at the ends, never a parrot letter, never taken twice. */
  function atomName(name, alphabet = [], taken = []) {
    let n = String(name).replace(/[∪∩ᶜ*+?()|&'¬~ε_∅]/g, '').trim() || 'M';
    while (alphabet.includes(n) || taken.includes(n)) n += '′';
    return n;
  }

  // ---------------------------------------------------------------- building a block's map

  const over = (m, sigma) => ({ ...m, alphabet: [...sigma] });
  const tiny = (sigma, treasure, routes = []) => ({
    alphabet: [...sigma], start: 'S',
    islands: [{ id: 'S', treasure }, ...(routes.length ? [{ id: 'F', treasure: true }] : [])], routes,
  });
  /** A copy of a map with every island id prefixed (so two maps can be glued). */
  const prefixed = (m, p) => ({
    alphabet: [...m.alphabet], start: p + m.start,
    islands: m.islands.map((i) => ({ id: p + i.id, treasure: !!i.treasure })),
    routes: m.routes.map((r) => ({ from: p + r.from, to: p + r.to, color: r.color ?? null })),
  });

  /** One construction step on minimal maps, then minimize again. */
  function step(n, kids, sigma, leaf) {
    const [x, y] = kids;
    switch (n.type) {
      case 'map': return leaf(n.name);
      case 'sym': return tiny(sigma, false, [{ from: 'S', to: 'F', color: n.c }]);
      case 'eps': return tiny(sigma, true);
      case 'empty': return tiny(sigma, false);
      case 'and': return A.product(x, y, 'and');
      case 'alt': return A.product(x, y, 'or');
      case 'not': return A.complement(x);
      case 'cat': {
        // Gluing: sea currents from L's treasure islands to K's start.
        const a = prefixed(x, 'x'), b = prefixed(y, 'y');
        return { alphabet: [...sigma], start: a.start,
          islands: [...a.islands.map((i) => ({ ...i, treasure: false })), ...b.islands],
          routes: [...a.routes, ...b.routes, ...a.islands.filter((i) => i.treasure).map((i) => ({ from: i.id, to: b.start, color: null }))] };
      }
      case 'star': case 'plus': case 'opt': {
        // A new start (treasure, except for +) with a current into L, and currents back from L's treasure.
        const a = prefixed(x, 'x');
        const back = n.type === 'opt' ? [] : a.islands.filter((i) => i.treasure).map((i) => ({ from: i.id, to: 'S', color: null }));
        return { alphabet: [...sigma], start: 'S', islands: [{ id: 'S', treasure: n.type !== 'plus' }, ...a.islands],
          routes: [{ from: 'S', to: a.start, color: null }, ...a.routes, ...back] };
      }
      default: throw new Error(`Unknown formula node ${n.type}`);
    }
  }

  /** The smallest map of an AST, minimized after every construction step. */
  function compute(ast, sigma, leaf) {
    const kids = [ast.a, ast.b].filter(Boolean).map((k) => compute(k, sigma, leaf));
    return A.minimize(over(step(ast, kids, sigma, leaf), sigma));
  }

  const cache = new Map();
  /** → { map } the block's smallest map over `alphabet` (no sink island), or { error } (a message). */
  function build(block, alphabet) {
    const key = JSON.stringify([block.formula, block.maps || {}, alphabet]);
    if (cache.has(key)) return cache.get(key);
    let out;
    if (!block.formula.trim()) out = { error: T.t('blocks.empty') };
    else {
      try {
        const ast = parse(block, alphabet);
        const leaf = (name) => over(block.maps[name], alphabet);
        out = { map: compute(ast, alphabet, leaf), ast };
      } catch (e) {
        out = { error: e instanceof R.RegexError ? e.message : T.t('blocks.unfinished') };
      }
    }
    if (cache.size > 300) cache.clear();
    cache.set(key, out);
    return out;
  }

  // ---------------------------------------------------------------- the map with its blocks opened

  /**
   * An ordinary map with the same language: each block becomes its inner islands ("<block>/<state>",
   * drawn at the block's place, all named after the block: the inner islands' own names mean
   * nothing to the player), by the gluing rules. A block whose formula
   * doesn't work yet becomes one island without treasure. A map without blocks is returned as it is.
   */
  function flatten(map) {
    if (!map.islands.some(isBlock)) return map;
    const inner = new Map();
    for (const b of map.islands.filter(isBlock)) {
      const built = build(b, map.alphabet);
      inner.set(b.id, built.map || { alphabet: [...map.alphabet], start: 'X', islands: [{ id: 'X', treasure: false }], routes: [] });
    }
    const entry = (id) => (inner.has(id) ? `${id}${SEP}${inner.get(id).start}` : id);
    const islands = [];
    const routes = [];
    for (const isl of map.islands) {
      if (!inner.has(isl.id)) { islands.push(A.clone(isl)); continue; }
      const m = inner.get(isl.id);
      for (const s of m.islands) {
        islands.push({ id: `${isl.id}${SEP}${s.id}`, name: T.t('blocks.aria', { formula: isl.formula || '…' }), x: isl.x, y: isl.y, treasure: !!isl.treasure && !!s.treasure, block: isl.id });
      }
      for (const r of m.routes) routes.push({ from: `${isl.id}${SEP}${r.from}`, to: `${isl.id}${SEP}${r.to}`, color: r.color });
    }
    for (const r of map.routes) {
      const to = entry(r.to);
      if (!inner.has(r.from)) { routes.push({ ...r, to }); continue; }
      if (r.color !== null && r.color !== undefined) continue; // refused: only currents leave a block
      for (const s of inner.get(r.from).islands.filter((i) => i.treasure)) routes.push({ from: `${r.from}${SEP}${s.id}`, to, color: null });
    }
    const out = { alphabet: [...map.alphabet], start: map.start === null || map.start === undefined ? map.start : entry(map.start), islands, routes };
    return out;
  }

  /** What is wrong with the map's blocks: an unfinished formula, an operation not unlocked yet, a colored route out. */
  function problems(map, allowed = null) {
    const out = [];
    for (const b of map.islands.filter(isBlock)) {
      const name = b.formula || '…';
      const built = build(b, map.alphabet);
      if (built.error) out.push(T.t('blocks.problem.formula', { formula: name, error: built.error }));
      else if (allowed) {
        const locked = [...used(built.ast)].filter((op) => !allowed.has(op));
        if (locked.length) out.push(T.t('blocks.problem.locked', { formula: name, ops: locked.map((op) => T.t(`blocks.op.${op}`)).join(', ') }));
      }
      if (map.routes.some((r) => r.from === b.id && r.color !== null && r.color !== undefined)) out.push(T.t('blocks.problem.colorOut', { formula: name }));
    }
    return out;
  }

  return { isBlock, parse, build, flatten, problems, ops, used, atomName, outer, OPS, KEYS, SEP };
})();

if (typeof module !== 'undefined') module.exports = Blocks;
