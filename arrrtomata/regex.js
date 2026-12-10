/*
 * Arrrtomata — regular expressions over parrot colors (pure, no DOM).
 *
 * Syntax (whitespace is ignored):
 *   r        one parrot of color r (any letter or digit on the map's alphabet)
 *   AB       A then B
 *   A∪B      A or B (union; also typed |)
 *   A∩B      A and B: words in both (intersection; also typed &)
 *   Aᶜ       not A: every word over the map's colors except A's (complement, postfix like *,
 *            also typed A';
 *            older prefix forms ¬A and ~A are still read)
 *   A*       zero or more A      A+  one or more A      A?  A or nothing
 *   ( )      grouping
 *   ε or _   the empty word (no parrots)
 *   ∅        no word at all
 * Precedence, tightest first: * + ? ᶜ (and prefix ¬), then concatenation, then ∩, then ∪.
 * Printing (toString) always uses the mathematical signs ∪ ∩ ᶜ.
 * ∩ and ᶜ don't add power (regular languages are closed under both), but they are not part of the
 * classic notation, so they are handled with automata (product and complement), not JS RegExp.
 *
 * AST nodes: {type:'sym', c} {type:'eps'} {type:'empty'} {type:'cat', a, b} {type:'alt', a, b}
 *            {type:'and', a, b} {type:'not', a} {type:'star', a} {type:'plus', a} {type:'opt', a}
 *            {type:'map', name}  a whole map by name (formula blocks, blocks.js: parse(src, alphabet, { vars }))
 *
 * Where regexes are used:
 *   - matches(): when a language is *given* as a regex (level goals, word constraints, word
 *     lists), membership is checked by compiling it to a native JS RegExp.
 *   - toMap() / fromMap(): convert between regexes and maps (Thompson construction /
 *     state elimination), so a regex answer can be compared with a map by Automaton.equivalent.
 */
const Regex = (() => {
  const A = typeof Automaton !== 'undefined' ? Automaton : require('./automaton.js');
  const T = typeof I18n !== 'undefined' ? I18n : require('./i18n.js');

  const EPS = Object.freeze({ type: 'eps' });
  const EMPTY = Object.freeze({ type: 'empty' });

  class RegexError extends Error {
    constructor(message, pos) {
      super(message);
      this.name = 'RegexError';
      this.pos = pos;
    }
  }

  // ---------------------------------------------------------------- parsing

  /**
   * Parse a regex string. With `alphabet`, only those colors are allowed. With `vars` (names of
   * maps, for formula blocks), each name is an atom { type: 'map', name }: the longest name that
   * fits is read first, before parrot letters. Throws RegexError.
   */
  function parse(src, alphabet = null, { vars = [] } = {}) {
    const names = [...vars].sort((a, b) => [...b].length - [...a].length);
    const chars = [...String(src)];
    let i = 0;
    const peek = () => {
      while (i < chars.length && /\s/.test(chars[i])) i++;
      return chars[i];
    };
    const fail = (msg) => {
      throw new RegexError(T.t('regex.at', { msg, pos: i + 1 }), i);
    };

    function parseAlt() {
      let left = parseAnd();
      while (peek() === '|' || peek() === '∪') {
        i++;
        left = { type: 'alt', a: left, b: parseAnd() };
      }
      return left;
    }
    function parseAnd() {
      let left = parseCat();
      while (peek() === '&' || peek() === '∩') {
        i++;
        left = { type: 'and', a: left, b: parseCat() };
      }
      return left;
    }
    function parseCat() {
      let node = null;
      for (;;) {
        const c = peek();
        if (c === undefined || c === '|' || c === '∪' || c === '&' || c === '∩' || c === ')') break;
        const r = parseUnary();
        node = node ? { type: 'cat', a: node, b: r } : r;
      }
      return node || EPS;
    }
    function parseUnary() {
      const c = peek();
      if (c === '¬' || c === '~') {
        i++;
        return { type: 'not', a: parseUnary() };
      }
      return parseRepeat();
    }
    function parseRepeat() {
      let a = parseAtom();
      for (;;) {
        const c = peek();
        if (c === '*') a = { type: 'star', a };
        else if (c === '+') a = { type: 'plus', a };
        else if (c === '?') a = { type: 'opt', a };
        else if (c === 'ᶜ' || c === "'") a = { type: 'not', a };
        else break;
        i++;
      }
      return a;
    }
    function parseAtom() {
      const c = peek();
      if (c === '(') {
        i++;
        const inner = parseAlt();
        if (peek() !== ')') fail(T.t('regex.missingParen'));
        i++;
        return inner;
      }
      if (c === 'ε' || c === '_') return i++, EPS;
      if (c === '∅') return i++, EMPTY;
      if (c === '*' || c === '+' || c === '?' || c === 'ᶜ' || c === "'") fail(T.t('regex.needsBefore', { c }));
      const name = names.find((v) => chars.slice(i, i + [...v].length).join('') === v);
      if (name) return (i += [...name].length), { type: 'map', name };
      const ok = alphabet ? alphabet.includes(c) : /^[A-Za-z0-9]$/.test(c);
      if (!ok) {
        fail(alphabet ? T.t('regex.notColorOnMap', { c, colors: alphabet.join(', ') }) : T.t('regex.notColor', { c }));
      }
      i++;
      return { type: 'sym', c };
    }

    const ast = parseAlt();
    if (peek() !== undefined) fail(T.t('regex.unexpected', { c: peek() }));
    return ast;
  }

  const toAst = (regex, alphabet) => (typeof regex === 'string' ? parse(regex, alphabet) : regex);

  // ---------------------------------------------------------------- printing

  const PREC = { alt: 0, and: 1, cat: 2, not: 4, star: 4, plus: 4, opt: 4, sym: 5, eps: 5, empty: 5, map: 5 };

  function toString(n) {
    const wrap = (x, min) => (PREC[x.type] < min ? `(${toString(x)})` : toString(x));
    switch (n.type) {
      case 'sym': return n.c;
      case 'map': return n.name;
      case 'eps': return 'ε';
      case 'empty': return '∅';
      case 'alt': return `${wrap(n.a, 0)}∪${wrap(n.b, 0)}`;
      case 'and': return `${wrap(n.a, 1)}∩${wrap(n.b, 1)}`;
      case 'cat': return `${wrap(n.a, 2)}${wrap(n.b, 2)}`;
      case 'not': return `${wrap(n.a, 5)}ᶜ`;
      case 'star': return `${wrap(n.a, 5)}*`;
      case 'plus': return `${wrap(n.a, 5)}+`;
      case 'opt': return `${wrap(n.a, 5)}?`;
      default: throw new Error(`Unknown regex node ${n.type}`);
    }
  }

  /** JS RegExp source for an AST. Every piece is self-contained, so it can be quantified. */
  function toJS(n) {
    switch (n.type) {
      case 'sym': return n.c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      case 'eps': return '(?:)';
      case 'empty': return '(?!)';
      case 'cat': return `(?:${toJS(n.a)}${toJS(n.b)})`;
      case 'alt': return `(?:${toJS(n.a)}|${toJS(n.b)})`;
      case 'star': return `(?:${toJS(n.a)})*`;
      case 'plus': return `(?:${toJS(n.a)})+`;
      case 'opt': return `(?:${toJS(n.a)})?`;
      default: throw new Error(`No JS RegExp for regex node ${n.type}`); // & and ¬ go through automata
    }
  }

  /** Does the regex use & or ¬ (beyond the classic notation)? */
  function extended(n) {
    if (n.type === 'and' || n.type === 'not') return true;
    return !!((n.a && extended(n.a)) || (n.b && extended(n.b)));
  }

  // ---------------------------------------------------------------- membership

  const cache = new Map();

  /** A native RegExp that matches exactly the words of the regex (cached). */
  function compile(regex) {
    const key = typeof regex === 'string' ? regex : toString(regex);
    if (!cache.has(key)) cache.set(key, new RegExp(`^${toJS(toAst(regex))}$`));
    return cache.get(key);
  }

  const automata = new Map();
  /**
   * Is `word` (a string of parrot colors) in the language of `regex`? Classic regexes use a native
   * RegExp; with & or ¬ the regex is turned into a map. ¬ is relative to `alphabet` (by default the
   * colors in the regex and the word).
   */
  function matches(regex, word, alphabet = null) {
    const ast = toAst(regex);
    if (!extended(ast)) return compile(regex).test(word);
    const sigma = alphabet || [...new Set([...symbols(ast), ...word])].sort();
    const key = `${toString(ast)}\u0000${sigma.join('')}`;
    if (!automata.has(key)) automata.set(key, toMap(ast, sigma));
    return A.accepts(automata.get(key), word);
  }

  // ---------------------------------------------------------------- simplification

  function nullable(n) {
    switch (n.type) {
      case 'eps': case 'star': case 'opt': return true;
      case 'sym': case 'empty': return false;
      case 'cat': case 'and': return nullable(n.a) && nullable(n.b);
      case 'alt': return nullable(n.a) || nullable(n.b);
      case 'not': return !nullable(n.a);
      case 'plus': return nullable(n.a);
      default: throw new Error(`Unknown regex node ${n.type}`);
    }
  }

  const same = (a, b) => toString(a) === toString(b);

  function mkOpt(a) {
    if (a.type === 'empty') return EPS;
    if (nullable(a)) return a;
    if (a.type === 'plus') return { type: 'star', a: a.a };
    return { type: 'opt', a };
  }

  function mkStar(a) {
    if (a.type === 'empty' || a.type === 'eps') return EPS;
    if (a.type === 'star') return a;
    if (a.type === 'plus' || a.type === 'opt') return mkStar(a.a);
    return { type: 'star', a };
  }

  function mkPlus(a) {
    if (a.type === 'empty' || a.type === 'eps') return a;
    if (a.type === 'star' || a.type === 'plus') return a;
    if (nullable(a)) return mkStar(a);
    return { type: 'plus', a };
  }

  /** A|B with ∅ removed, duplicates removed, and ε folded into ? when possible. */
  function mkAlt(a, b) {
    const terms = [];
    const seen = new Set();
    const add = (t) => {
      if (t.type === 'alt') return add(t.a), add(t.b);
      if (t.type === 'empty') return;
      const k = toString(t);
      if (!seen.has(k)) (seen.add(k), terms.push(t));
    };
    add(a);
    add(b);
    if (!terms.length) return EMPTY;
    const hasEps = terms.some((t) => t.type === 'eps');
    const rest = terms.filter((t) => t.type !== 'eps');
    if (!rest.length) return EPS;
    const node = rest.reduce((x, y) => ({ type: 'alt', a: x, b: y }));
    return hasEps ? mkOpt(node) : node;
  }

  function mkCat(a, b) {
    if (a.type === 'empty' || b.type === 'empty') return EMPTY;
    if (a.type === 'eps') return b;
    if (b.type === 'eps') return a;
    if (a.type === 'star' && same(a.a, b)) return mkPlus(b); // x*x = x+
    if (b.type === 'star' && same(b.a, a)) return mkPlus(a); // xx* = x+
    return { type: 'cat', a, b };
  }

  /** Light, always-correct clean-up (never changes the language). */
  function simplify(n) {
    switch (n.type) {
      case 'sym': case 'eps': case 'empty': return n;
      case 'cat': return mkCat(simplify(n.a), simplify(n.b));
      case 'alt': return mkAlt(simplify(n.a), simplify(n.b));
      case 'star': return mkStar(simplify(n.a));
      case 'plus': return mkPlus(simplify(n.a));
      case 'opt': return mkOpt(simplify(n.a));
      case 'and': return { type: 'and', a: simplify(n.a), b: simplify(n.b) };
      case 'not': return { type: 'not', a: simplify(n.a) };
      default: throw new Error(`Unknown regex node ${n.type}`);
    }
  }

  // ---------------------------------------------------------------- regex → map

  /**
   * Thompson construction: a regex → an NFA map with sea currents and one treasure island.
   * `alphabet` defaults to the colors the regex uses.
   */
  function toMap(regex, alphabet = null) {
    const ast = toAst(regex, alphabet);
    const sigma = alphabet ? [...alphabet] : symbols(ast);
    return extended(ast) ? tidy(compose(ast, sigma), sigma) : thompson(ast, sigma);
  }

  /** Rename a map's islands q0, q1, … and lay it out (after composing maps). */
  function tidy(map, sigma) {
    const ids = new Map(map.islands.map((isl, i) => [isl.id, `q${i}`]));
    return A.autoLayout({
      alphabet: [...sigma],
      start: ids.get(map.start),
      islands: map.islands.map((isl) => ({ id: ids.get(isl.id), name: ids.get(isl.id), treasure: !!isl.treasure })),
      routes: map.routes.map((r) => ({ from: ids.get(r.from), to: ids.get(r.to), color: r.color ?? null })),
    });
  }

  /** A copy of a map with every island id prefixed (so two maps can be combined). */
  function prefixed(map, p) {
    return {
      alphabet: [...map.alphabet], start: p + map.start,
      islands: map.islands.map((i) => ({ id: p + i.id, treasure: !!i.treasure })),
      routes: map.routes.map((r) => ({ from: p + r.from, to: p + r.to, color: r.color ?? null })),
    };
  }

  /** Build a map for a regex that uses & or ¬: classic parts by Thompson, the rest with map operations. */
  function compose(node, sigma) {
    if (!extended(node)) return thompson(node, sigma);
    const withSigma = (m) => ({ ...m, alphabet: [...sigma] });
    switch (node.type) {
      case 'and': return withSigma(A.intersect(withSigma(compose(node.a, sigma)), withSigma(compose(node.b, sigma))));
      case 'not': return A.complement(withSigma(compose(node.a, sigma)));
      case 'alt': {
        const x = prefixed(compose(node.a, sigma), 'x'), y = prefixed(compose(node.b, sigma), 'y');
        return { alphabet: [...sigma], start: 'S', islands: [{ id: 'S', treasure: false }, ...x.islands, ...y.islands],
          routes: [{ from: 'S', to: x.start, color: null }, { from: 'S', to: y.start, color: null }, ...x.routes, ...y.routes] };
      }
      case 'cat': {
        const x = prefixed(compose(node.a, sigma), 'x'), y = prefixed(compose(node.b, sigma), 'y');
        const links = x.islands.filter((i) => i.treasure).map((i) => ({ from: i.id, to: y.start, color: null }));
        return { alphabet: [...sigma], start: x.start, islands: [...x.islands.map((i) => ({ ...i, treasure: false })), ...y.islands],
          routes: [...x.routes, ...y.routes, ...links] };
      }
      case 'star': case 'plus': case 'opt': {
        const x = prefixed(compose(node.a, sigma), 'x');
        const back = node.type === 'opt' ? [] : x.islands.filter((i) => i.treasure).map((i) => ({ from: i.id, to: 'S', color: null }));
        // S is the new start: it accepts (zero times) unless this is +; its treasure-free copy runs x.
        const start = { id: 'S', treasure: node.type !== 'plus' };
        return { alphabet: [...sigma], start: 'S', islands: [start, ...x.islands],
          routes: [{ from: 'S', to: x.start, color: null }, ...x.routes, ...back] };
      }
      default: throw new Error(`Unknown regex node ${node.type}`);
    }
  }

  /** Thompson construction (classic regexes): one treasure island, sea currents between pieces. */
  function thompson(ast, sigma) {
    let n = 0;
    const routes = [];
    const fresh = () => `q${n++}`;
    const route = (from, to, color = null) => routes.push({ from, to, color });

    function build(node) {
      switch (node.type) {
        case 'sym': { const s = fresh(), f = fresh(); route(s, f, node.c); return { s, f }; }
        case 'eps': { const s = fresh(), f = fresh(); route(s, f); return { s, f }; }
        case 'empty': { const s = fresh(), f = fresh(); return { s, f }; }
        case 'cat': {
          const x = build(node.a), y = build(node.b);
          route(x.f, y.s);
          return { s: x.s, f: y.f };
        }
        case 'alt': {
          const s = fresh(), x = build(node.a), y = build(node.b), f = fresh();
          route(s, x.s); route(s, y.s); route(x.f, f); route(y.f, f);
          return { s, f };
        }
        case 'star': case 'plus': case 'opt': {
          const s = fresh(), x = build(node.a), f = fresh();
          route(s, x.s); route(x.f, f);
          if (node.type !== 'opt') route(x.f, x.s); // repeat
          if (node.type !== 'plus') route(s, f);   // skip
          return { s, f };
        }
        default: throw new Error(`Unknown regex node ${node.type}`);
      }
    }

    const { s, f } = build(ast);
    const islands = Array.from({ length: n }, (_, i) => ({ id: `q${i}`, name: `q${i}`, treasure: `q${i}` === f }));
    return A.autoLayout({ alphabet: [...sigma], islands, start: s, routes });
  }

  // ---------------------------------------------------------------- map → regex

  /**
   * State elimination: a map → a regex for the words it accepts.
   * Adds a new start and a single new treasure, then removes the original islands one by one
   * (fewest in×out routes first), relabelling routes with regexes. Result is simplified.
   */
  function fromMap(map) {
    const S = '\u0000start';
    const F = '\u0000treasure';
    const R = new Map(); // from → Map(to → ast)
    const get = (p, q) => R.get(p)?.get(q) || null;
    const put = (p, q, ast) => {
      if (!R.has(p)) R.set(p, new Map());
      R.get(p).set(q, mkAlt(get(p, q) || EMPTY, ast));
    };
    put(S, map.start, EPS);
    for (const isl of map.islands) if (isl.treasure) put(isl.id, F, EPS);
    for (const r of map.routes) put(r.from, r.to, r.color === null || r.color === undefined ? EPS : { type: 'sym', c: r.color });

    const remaining = new Set(map.islands.map((i) => i.id));
    const preds = (q) => [...R].filter(([p, m]) => p !== q && m.has(q)).map(([p]) => p);
    const succs = (q) => [...(R.get(q)?.keys() || [])].filter((r) => r !== q);

    while (remaining.size) {
      let best = null;
      let bestCost = Infinity;
      for (const q of remaining) {
        const cost = preds(q).length * succs(q).length;
        if (cost < bestCost) (best = q), (bestCost = cost);
      }
      const q = best;
      const loop = get(q, q);
      const middle = loop ? mkStar(loop) : EPS;
      const ins = preds(q);
      const outs = succs(q);
      for (const p of ins) for (const r of outs) put(p, r, mkCat(mkCat(get(p, q), middle), get(q, r)));
      for (const p of ins) R.get(p).delete(q);
      R.delete(q);
      remaining.delete(q);
    }
    return simplify(get(S, F) || EMPTY);
  }

  /** Colors used in a regex. */
  function symbols(regex) {
    const out = new Set();
    const walk = (n) => {
      if (n.type === 'sym') out.add(n.c);
      if (n.a) walk(n.a);
      if (n.b) walk(n.b);
    };
    walk(toAst(regex));
    return [...out].sort();
  }

  return { parse, toString, toJS, compile, matches, extended, nullable, simplify, toMap, fromMap, symbols, RegexError, EPS, EMPTY };
})();

if (typeof module !== 'undefined') module.exports = Regex;
