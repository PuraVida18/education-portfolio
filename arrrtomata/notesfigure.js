/*
 * Arrrtomata — drawn automata in the class notes (review note F004), in the plain textbook style:
 * circles with state names, a double circle for accepting states, an arrow from nowhere for the
 * start, arrows labelled with symbols. The notes write a figure as a fenced block:
 *
 *   ```automaton
 *   start q₀
 *   accept q₁
 *   q₀ -r-> q₁   q₀ -b-> q₀
 *   q₁ -r-> q₁   q₁ -b-> q₀
 *   caption: Ends with r.
 *   check: (r∪b)*r
 *   ```
 *
 * Lines (one statement each, except arrows: several per line):
 *   start S                 the start state
 *   accept S T …            accepting states
 *   states S T …            states to draw even without arrows, or in this order
 *   A -r-> B, A -r,b-> B    an arrow (a label without spaces: symbols, ε, or an expression)
 *   at S col row            where S goes, in grid units (fractions allowed); without it, states go
 *                           left to right by distance from the start
 *   bend A B n              bend the arrow A → B by n pixels (sign: which side)
 *   loop S below            draw S's loop under it (default: above)
 *   group S T …             shade these states together (e.g. the classes of a minimization)
 *   highlight A B           draw the arrow A → B in bold (e.g. the loop of a pumped word)
 *   title: M₁               a name over this automaton
 *   caption: text           under the figure (inline Markdown)
 *   check: expression       the tests check the automaton recognizes exactly this language
 *   ---                     the next automaton, drawn beside the first (one caption for all)
 *
 *   NotesFigure.parse(src)  → { parts: [{ states, start, accept, arrows, at, bends, loops, title, check }],
 *                               caption, errors } (pure; tested in node)
 *   NotesFigure.toMap(part) → the game's map format (for the tests' checks)
 *   NotesFigure.draw(part)  → an <svg> (browser)
 */
const NotesFigure = (() => {
  const ARROW = /(\S+)\s+-(\S+?)->\s+(\S+)/g;

  function parse(src) {
    const parts = [];
    const errors = [];
    let caption = '';
    let p = null;
    const fresh = () => ({ states: [], start: null, accept: new Set(), arrows: [], at: new Map(), bends: new Map(), loops: new Map(), groups: [], highlight: new Set(), title: '', check: null });
    const add = (s) => { if (!p.states.includes(s)) p.states.push(s); };
    p = fresh();
    parts.push(p);
    src.split('\n').forEach((raw, n) => {
      const line = raw.trim();
      const bad = (msg) => errors.push(`line ${n + 1}: ${msg}`);
      if (!line) return;
      if (/^---+$/.test(line)) { p = fresh(); parts.push(p); return; }
      let m;
      if ((m = line.match(/^caption:\s*(.*)$/))) { caption = m[1]; return; }
      if ((m = line.match(/^title:\s*(.*)$/))) { p.title = m[1]; return; }
      if ((m = line.match(/^check:\s*(.*)$/))) { p.check = m[1]; return; }
      const words = line.split(/\s+/);
      if (words[0] === 'start') {
        if (words.length !== 2) return bad('start needs one state');
        p.start = words[1]; add(words[1]); return;
      }
      if (words[0] === 'accept' || words[0] === 'states') {
        if (words.length < 2) return bad(`${words[0]} needs states`);
        for (const s of words.slice(1)) { add(s); if (words[0] === 'accept') p.accept.add(s); }
        return;
      }
      if (words[0] === 'at') {
        if (words.length !== 4 || !Number.isFinite(+words[2]) || !Number.isFinite(+words[3])) return bad('at needs a state, a column and a row');
        add(words[1]); p.at.set(words[1], [+words[2], +words[3]]); return;
      }
      if (words[0] === 'bend') {
        if (words.length !== 4 || !Number.isFinite(+words[3])) return bad('bend needs two states and a number');
        p.bends.set(`${words[1]}→${words[2]}`, +words[3]); return;
      }
      if (words[0] === 'group') {
        if (words.length < 2) return bad('group needs states');
        p.groups.push(words.slice(1)); return;
      }
      if (words[0] === 'highlight') {
        if (words.length !== 3) return bad('highlight needs two states');
        p.highlight.add(`${words[1]}→${words[2]}`); return;
      }
      if (words[0] === 'loop') {
        if (words.length !== 3 || !['above', 'below'].includes(words[2])) return bad('loop needs a state and above or below');
        p.loops.set(words[1], words[2]); return;
      }
      ARROW.lastIndex = 0;
      const found = [...line.matchAll(ARROW)];
      if (!found.length || line.replace(ARROW, '').trim()) return bad(`not understood: ${line}`);
      for (const [, from, label, to] of found) {
        add(from); add(to);
        // Arrows between the same two states share one line, their labels joined.
        const same = p.arrows.find((a) => a.from === from && a.to === to);
        const labels = label.split(',').filter(Boolean);
        if (same) same.labels.push(...labels.filter((l) => !same.labels.includes(l)));
        else p.arrows.push({ from, to, labels });
      }
    });
    parts.forEach((q, k) => {
      const name = parts.length > 1 ? `automaton ${k + 1}: ` : '';
      if (!q.states.length) errors.push(`${name}no states`);
      else if (!q.start) errors.push(`${name}no start state`);
      for (const s of q.at.keys()) if (!q.states.includes(s)) errors.push(`${name}at: no state ${s}`);
      for (const k2 of q.bends.keys()) if (!q.arrows.some((a) => `${a.from}→${a.to}` === k2)) errors.push(`${name}bend: no arrow ${k2}`);
      for (const k2 of q.highlight) if (!q.arrows.some((a) => `${a.from}→${a.to}` === k2)) errors.push(`${name}highlight: no arrow ${k2}`);
      for (const gr of q.groups) for (const s of gr) if (!q.states.includes(s)) errors.push(`${name}group: no state ${s}`);
    });
    return { parts, caption, errors };
  }

  /** The game's map format, for the tests: labels are symbols (ε a sea current). */
  function toMap(part) {
    const symbols = [...new Set(part.arrows.flatMap((a) => a.labels).filter((l) => l !== 'ε'))].sort();
    return {
      alphabet: symbols,
      start: part.start,
      islands: part.states.map((id) => ({ id, treasure: part.accept.has(id) })),
      routes: part.arrows.flatMap((a) => a.labels.map((l) => (l === 'ε' ? { from: a.from, to: a.to, current: true } : { from: a.from, to: a.to, color: l }))),
    };
  }

  // ---------------------------------------------------------------- layout

  const COL = 150;
  const ROW = 110;
  /** Grid positions: given by `at`, or columns by distance from the start (rows in order). */
  function positions(part) {
    const pos = new Map(part.at);
    const dist = new Map([[part.start, 0]]);
    const queue = [part.start];
    while (queue.length) {
      const u = queue.shift();
      for (const a of part.arrows) if (a.from === u && !dist.has(a.to)) { dist.set(a.to, dist.get(u) + 1); queue.push(a.to); }
    }
    const far = Math.max(0, ...dist.values()) + 1;
    const rows = new Map();
    for (const s of part.states) {
      if (pos.has(s)) continue;
      const c = dist.has(s) ? dist.get(s) : far;
      const r = rows.get(c) || 0;
      rows.set(c, r + 1);
      pos.set(s, [c, r]);
    }
    return pos;
  }

  // ---------------------------------------------------------------- drawing (browser)

  const NS = 'http://www.w3.org/2000/svg';
  const textWidth = (s) => [...s].length * 8.6; // 15px text, close enough for sizing
  const radius = (s) => Math.max(22, textWidth(s) / 2 + 9);

  function draw(part) {
    const svgEl = (tag, attrs = {}, text) => {
      const e = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
      if (text !== undefined) e.textContent = text;
      return e;
    };
    const grid = positions(part);
    const at = new Map([...grid].map(([s, [c, r]]) => [s, { x: c * COL, y: r * ROW, r: radius(s) }]));
    const g = svgEl('g');
    const bounds = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    const grow = (x, y, pad = 0) => {
      bounds.x0 = Math.min(bounds.x0, x - pad); bounds.x1 = Math.max(bounds.x1, x + pad);
      bounds.y0 = Math.min(bounds.y0, y - pad); bounds.y1 = Math.max(bounds.y1, y + pad);
    };
    let hi = ''; // ' nf-hi' while drawing a highlighted arrow
    const head = (x, y, ux, uy) => {
      // A filled arrowhead with its tip at (x, y), pointing along (ux, uy).
      const L = hi ? 12 : 10, W = hi ? 5.5 : 4.5;
      const bx = x - ux * L, by = y - uy * L;
      return svgEl('path', { d: `M${x},${y} L${bx - uy * W},${by + ux * W} L${bx + uy * W},${by - ux * W} Z`, class: `nf-head${hi}` });
    };
    const label = (x, y, text, anchor = 'middle') => {
      grow(x - (anchor === 'end' ? textWidth(text) : anchor === 'start' ? 0 : textWidth(text) / 2), y - 14);
      grow(x + (anchor === 'start' ? textWidth(text) : anchor === 'end' ? 0 : textWidth(text) / 2), y + 6);
      return svgEl('text', { x, y, 'text-anchor': anchor, class: `nf-label${hi}` }, text);
    };
    // Shaded groups, behind everything: a rounded box around their circles.
    const shades = svgEl('g', { class: 'nf-groups' });
    for (const gr of part.groups) {
      const ps = gr.map((s) => at.get(s));
      const x0 = Math.min(...ps.map((P) => P.x - P.r)) - 9, x1 = Math.max(...ps.map((P) => P.x + P.r)) + 9;
      const y0 = Math.min(...ps.map((P) => P.y - P.r)) - 9, y1 = Math.max(...ps.map((P) => P.y + P.r)) + 9;
      shades.appendChild(svgEl('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 18, class: 'nf-group' }));
      grow(x0, y0); grow(x1, y1);
    }
    const edges = svgEl('g', { class: 'nf-edges' });
    const labels = svgEl('g', { class: 'nf-labels' });
    for (const a of part.arrows) {
      const A = at.get(a.from), B = at.get(a.to);
      const text = a.labels.join(', ');
      hi = part.highlight.has(`${a.from}→${a.to}`) ? ' nf-hi' : '';
      if (a.from === a.to) {
        // A loop over (or under) the state.
        const dir = part.loops.get(a.from) === 'below' ? 1 : -1;
        const ang = (deg) => (deg * Math.PI) / 180;
        // Its ends are 30° either side of the top, and it widens with the circle.
        const p1 = { x: A.x + A.r * Math.cos(ang(-120)), y: A.y + dir * -A.r * Math.sin(ang(-120)) };
        const p2 = { x: A.x + A.r * Math.cos(ang(-60)), y: A.y + dir * -A.r * Math.sin(ang(-60)) };
        const h = A.r + 36;
        const wide = 0.55 * A.r + 14;
        const c1 = { x: A.x - wide, y: A.y + dir * h }, c2 = { x: A.x + wide, y: A.y + dir * h };
        edges.appendChild(svgEl('path', { d: `M${p1.x},${p1.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${p2.x},${p2.y}`, class: `nf-edge${hi}` }));
        const ux = p2.x - c2.x, uy = p2.y - c2.y, n = Math.hypot(ux, uy);
        edges.appendChild(head(p2.x, p2.y, ux / n, uy / n));
        const apex = 0.25 * A.r * 0.866 + 0.75 * h; // how far the loop's top is from the center
        labels.appendChild(label(A.x, dir < 0 ? A.y - apex - 5 : A.y + apex + 16, text));
        grow(A.x, A.y + dir * apex, 30);
        continue;
      }
      // Two arrows between the same states bend apart; a `bend` line bends one on purpose.
      const back = part.arrows.some((o) => o.from === a.to && o.to === a.from);
      const bend = part.bends.has(`${a.from}→${a.to}`) ? part.bends.get(`${a.from}→${a.to}`) : back ? 22 : 0;
      const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
      const ux = dx / d, uy = dy / d;
      const nx = uy, ny = -ux; // the left-hand normal (on screen, y down): "above" for a left-to-right arrow
      const mid = { x: (A.x + B.x) / 2 + nx * bend * 2, y: (A.y + B.y) / 2 + ny * bend * 2 }; // control point
      // Leave and enter each circle toward the control point.
      const towards = (P, Q, r) => { const vx = Q.x - P.x, vy = Q.y - P.y, n = Math.hypot(vx, vy); return { x: P.x + (vx / n) * r, y: P.y + (vy / n) * r }; };
      const s = towards(A, bend ? mid : B, A.r);
      const e = towards(B, bend ? mid : A, B.r + 1);
      edges.appendChild(svgEl('path', { d: bend ? `M${s.x},${s.y} Q${mid.x},${mid.y} ${e.x},${e.y}` : `M${s.x},${s.y} L${e.x},${e.y}`, class: `nf-edge${hi}` }));
      const tx = e.x - (bend ? mid.x : s.x), ty = e.y - (bend ? mid.y : s.y), tn = Math.hypot(tx, ty);
      edges.appendChild(head(e.x, e.y, tx / tn, ty / tn));
      // The label beside the middle of the arrow, on its outer side.
      const side = bend >= 0 ? 1 : -1;
      const top = { x: (s.x + e.x) / 4 + mid.x / 2, y: (s.y + e.y) / 4 + mid.y / 2 }; // the curve's middle
      const off = 10;
      const lx = top.x + nx * side * off, ly = top.y + ny * side * off;
      const anchor = Math.abs(nx * side) < 0.35 ? 'middle' : nx * side > 0 ? 'start' : 'end';
      labels.appendChild(label(lx, ly + (ny * side > 0.35 ? 12 : ny * side < -0.35 ? -2 : 5), text, anchor));
      grow(mid.x, mid.y);
    }
    hi = '';
    const nodes = svgEl('g', { class: 'nf-states' });
    for (const s of part.states) {
      const P = at.get(s);
      nodes.appendChild(svgEl('circle', { cx: P.x, cy: P.y, r: P.r, class: 'nf-state' }));
      if (part.accept.has(s)) nodes.appendChild(svgEl('circle', { cx: P.x, cy: P.y, r: P.r - 4.5, class: 'nf-state nf-inner' }));
      nodes.appendChild(svgEl('text', { x: P.x, y: P.y + 5, 'text-anchor': 'middle', class: 'nf-name' }, s));
      grow(P.x, P.y, P.r + 2);
    }
    // The start arrow comes in from the left.
    const S = at.get(part.start);
    const sx = S.x - S.r - 1;
    edges.appendChild(svgEl('path', { d: `M${sx - 34},${S.y} L${sx},${S.y}`, class: 'nf-edge' }));
    edges.appendChild(head(sx, S.y, 1, 0));
    grow(sx - 36, S.y);
    g.append(shades, edges, nodes, labels);
    const pad = 8;
    let top = bounds.y0 - pad;
    const svg = svgEl('svg', { class: 'nf-svg', role: 'img', 'aria-label': describe(part) });
    if (part.title) {
      top -= 24;
      svg.appendChild(svgEl('text', { x: (bounds.x0 + bounds.x1) / 2, y: top + 16, 'text-anchor': 'middle', class: 'nf-title' }, part.title));
    }
    svg.appendChild(g);
    const w = bounds.x1 - bounds.x0 + 2 * pad, h = bounds.y1 - top + pad;
    svg.setAttribute('viewBox', `${bounds.x0 - pad} ${top} ${w} ${h}`);
    svg.setAttribute('width', Math.round(w));
    svg.style.maxWidth = '100%';
    svg.style.height = 'auto';
    return svg;
  }

  /** The figure in words, for screen readers. */
  function describe(part) {
    const acc = [...part.accept];
    return [
      part.title,
      `States ${part.states.join(', ')}; start ${part.start}`,
      acc.length ? `accepting ${acc.join(', ')}` : 'no accepting state',
      `arrows: ${part.arrows.map((a) => `${a.from} on ${a.labels.join(' or ')} to ${a.to}`).join('; ')}`,
    ].filter(Boolean).join('. ') + '.';
  }

  return { parse, toMap, positions, draw, describe };
})();

if (typeof module !== 'undefined') module.exports = NotesFigure;
