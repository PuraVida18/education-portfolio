/*
 * Arrrtomata — where each route is drawn (pure, no DOM). Used by MapView for every map in the
 * game, the map editor and the designer, and by the tests.
 *
 *   Routing.layout(map, R) → [{ index, from, to, color, d, label: {x, y}, loop }]
 *
 * Rules: a route never passes through an island other than its two ends, never runs along another
 * route, and avoids islands' names. Routes between the same two islands fan out (both directions on their own side),
 * and a route that would clip an island or another route is bent further until it is clear. Loops
 * (routes from an island to itself) point up, nested when there are several, and turn only if up is blocked.
 * A formula block (blocks.js) is a box, not a circle: as tall as an island and as wide as its formula
 * (Routing.blockHalf); routes end at its edge and keep clear of the whole box.
 *
 * Island size (Routing.radius): islands keep R = 26 until the map is crowded, then shrink in fixed
 * steps, chosen by the size experiment of 2026-12-10 (contact sheets, Ari's choice): R 26 up to a
 * load of 16, R 22 up to 22, R 19 beyond. The load counts an island as 1 and a block by its width
 * in island widths (at full size). Labels, names and formulas shrink with R (MapView).
 */
const Routing = (() => {
  const CLEAR = 9;       // extra space around an island a route must keep (beyond its radius)
  const NEAR = 6;        // two routes closer than this along a stretch count as overlapping
  const LABEL = 11;      // route label circles must not cover another island

  const towards = (p, q, d) => {
    const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    return { x: p.x + ((q.x - p.x) / l) * d, y: p.y + ((q.y - p.y) / l) * d };
  };
  const quad = (a, c, b, t) => ({ x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t * t * b.x, y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t * t * b.y });
  const cubic = (p0, p1, p2, p3, t) => {
    const u = 1 - t;
    return { x: u ** 3 * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t ** 3 * p3.x, y: u ** 3 * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t ** 3 * p3.y };
  };
  const SAMPLES = Array.from({ length: 25 }, (_, i) => (i + 1) / 26);

  // Formula blocks: a box R high on each side of the center, and as wide as the formula (at most 3½ islands).
  const isBlock = (isl) => typeof isl.formula === 'string';
  const BLOCK_CHAR = 9.5;            // width of one formula character (at full size)
  const blockMax = (R) => 3.5 * R;    // half width at most: 3½ island widths in all
  /** Half the width of an island's box: R for an island, more for a block (by its formula's length). */
  function blockHalf(isl, R = 26) {
    if (!isBlock(isl)) return R;
    const chars = [...(isl.formula || '?')].length;
    const ch = BLOCK_CHAR * Math.max(11 / 16, R / 26); // the formula's font shrinks with R, never below 11px
    const mark = isl.treasure ? 18 * Math.max(0.8, R / 26) : 0; // room for the treasure X at the right end
    return Math.min(blockMax(R), Math.max(R + 8, (chars * ch + 30 + mark) / 2));
  }
  /** How crowded a map is: an island counts 1, a block its width in island widths (at full size). */
  const load = (map) => map.islands.reduce((n, isl) => n + (isBlock(isl) ? Math.ceil((2 * blockHalf(isl, 26)) / 52) : 1), 0);
  /** The island radius for this map: 26, then 22 and 19 as it fills up. */
  const radius = (map) => { const n = load(map); return n <= 16 ? 26 : n <= 22 ? 22 : 19; };
  /** How many of a formula's characters fit in its block (the rest is cut with "…"). */
  const blockChars = (R = 26) => Math.floor((2 * blockMax(R) - 30) / (BLOCK_CHAR * Math.max(11 / 16, R / 26)));
  /** Is p within `pad` of the island (its circle, or a block's box)? */
  function near(p, isl, R, pad) {
    if (!isBlock(isl)) return Math.hypot(p.x - isl.x, p.y - isl.y) < R + pad;
    return Math.abs(p.x - isl.x) < blockHalf(isl, R) + pad && Math.abs(p.y - isl.y) < R + pad;
  }
  /** Where a line from the island's center toward q leaves it, `pad` beyond its edge. */
  function edge(u, q, R, pad) {
    if (!isBlock(u)) return towards(u, q, R + pad);
    const dx = q.x - u.x, dy = q.y - u.y;
    const hw = blockHalf(u, R) + pad, hh = R + pad;
    const s = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
    return Number.isFinite(s) ? { x: u.x + dx * s, y: u.y + dy * s } : { x: u.x, y: u.y - hh };
  }

  /** A route between two different islands, bent by `curve` (perpendicular offset of the control point). */
  function arc(u, w, curve, R) {
    const dx = w.x - u.x, dy = w.y - u.y, len = Math.hypot(dx, dy) || 1;
    const c = { x: (u.x + w.x) / 2 - (dy / len) * curve, y: (u.y + w.y) / 2 + (dx / len) * curve };
    const a = edge(u, c, R, 2), b = edge(w, c, R, 4);
    return { d: `M${a.x},${a.y} Q${c.x},${c.y} ${b.x},${b.y}`, label: quad(a, c, b, 0.5), points: SAMPLES.map((t) => quad(a, c, b, t)) };
  }

  /** A loop on island u pointing in direction `angle`; `stack` nests several loops on one island (as before). */
  function loop(u, angle, stack, R) {
    const dir = (a, r) => ({ x: u.x + r * Math.cos(a), y: u.y + r * Math.sin(a) });
    const L = 82 + stack * 34;
    const p0 = dir(angle - 0.42, R - 2), p3 = dir(angle + 0.42, R - 2);
    const c1 = dir(angle - 0.78, L), c2 = dir(angle + 0.78, L);
    const f = (n) => Math.round(n * 10) / 10;
    return {
      d: `M${f(p0.x)},${f(p0.y)} C${f(c1.x)},${f(c1.y)} ${f(c2.x)},${f(c2.y)} ${f(p3.x)},${f(p3.y)}`,
      label: cubic(p0, c1, c2, p3, 0.5),
      points: SAMPLES.map((t) => cubic(p0, c1, c2, p3, t)),
    };
  }

  /** How badly a drawn shape clashes with the map: islands it crosses, and placed routes it runs along. */
  /** The box an island's name takes up below it (names wrap at about 16 characters). */
  function nameBox(isl, R) {
    if (isBlock(isl)) return null; // a block shows its formula inside, and no name below
    const name = isl.name ?? isl.id ?? '';
    const chars = Math.min([...name].length, 16);
    const lines = [...name].length > 16 ? 2 : 1;
    const f = Math.max(10.5, 13 * (R / 26)) / 13; // names shrink with the islands (MapView)
    return chars ? { x0: isl.x - chars * 3.8 * f - 4, x1: isl.x + chars * 3.8 * f + 4, y0: isl.y + R + 6, y1: isl.y + R + 12 + lines * 13 * f } : null;
  }
  const inBox = (p, b) => b && p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1;

  function clash(shape, ends, islands, placed, R) {
    let cost = 0;
    for (const isl of islands) {
      // No route or route letter on an island's name (not even its own island's).
      const box = nameBox(isl, R);
      if (shape.points.some((p) => inBox(p, box))) cost += 60;
      if (inBox(shape.label, box) || (box && shape.label.x > box.x0 - 9 && shape.label.x < box.x1 + 9 && shape.label.y > box.y0 - 9 && shape.label.y < box.y1 + 9)) cost += 60;
      if (ends.includes(isl.id)) continue;
      if (shape.points.some((p) => near(p, isl, R, CLEAR))) cost += 100;
      if (near(shape.label, isl, R, LABEL)) cost += 20;
    }
    for (const other of placed) {
      let run = 0;
      let worst = 0;
      for (const p of shape.points) {
        const close = other.points.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < NEAR);
        run = close ? run + 1 : 0;
        worst = Math.max(worst, run);
      }
      if (worst >= 3) cost += 30 + worst;
      if (Math.hypot(shape.label.x - other.label.x, shape.label.y - other.label.y) < 16) cost += 5;
    }
    return cost;
  }

  function layout(map, R = 26) {
    const pos = new Map(map.islands.map((i) => [i.id, i]));
    const routes = map.routes.map((r, index) => ({ ...r, index })).filter((r) => pos.has(r.from) && pos.has(r.to));
    const pairs = new Map();
    for (const r of routes) {
      const k = `${r.from}\u0000${r.to}`;
      if (!pairs.has(k)) pairs.set(k, []);
      pairs.get(k).push(r);
    }
    const placed = [];
    const out = [];

    // Loops first: they keep pointing up (turning only if an island is in the way); other routes bend around them.
    const loops = [...pairs.entries()].filter(([k]) => { const [a, b] = k.split('\u0000'); return a === b; });
    const UP = -Math.PI / 2;
    const ANGLES = [UP, UP - 0.6, UP + 0.6, UP - 1.2, UP + 1.2, 0, Math.PI, Math.PI / 2 - 0.6, Math.PI / 2 + 0.6, Math.PI / 2];
    for (const [k, list] of loops) {
      const id = k.split('\u0000')[0];
      const u = pos.get(id);
      let best = null;
      for (const [rank, angle] of ANGLES.entries()) {
        const shapes = list.map((_, k) => loop(u, angle, k, R));
        // Prefer up (rank 0); below the island is where its name is written.
        const below = Math.sin(angle) > 0.3 ? 15 : 0;
        const cost = shapes.reduce((sum, sh) => sum + clash(sh, [id], map.islands, placed, R), 0) + rank * 0.5 + below
          + (id === map.start && Math.cos(angle) < -0.5 ? 25 : 0); // the start arrow comes from the left
        if (!best || cost < best.cost) best = { shapes, cost };
        if (cost === 0) break;
      }
      list.forEach((r, s) => {
        placed.push(best.shapes[s]);
        out.push({ index: r.index, from: id, to: id, color: r.color, d: best.shapes[s].d, label: best.shapes[s].label, loop: true });
      });
    }
    // Then routes between two islands (longest first: they have the most to avoid), bending around islands and loops.
    const between = [...pairs.entries()].filter(([k]) => { const [a, b] = k.split('\u0000'); return a !== b; });
    between.sort((x, y) => {
      const len = ([k]) => { const [a, b] = k.split('\u0000'); return Math.hypot(pos.get(a).x - pos.get(b).x, pos.get(a).y - pos.get(b).y); };
      return len(y) - len(x);
    });
    for (const [k, list] of between) {
      const [from, to] = k.split('\u0000');
      const reverse = pairs.has(`${to}\u0000${from}`);
      const u = pos.get(from), w = pos.get(to);
      list.forEach((r, i) => {
        const base = reverse ? 24 + i * 34 : (i - (list.length - 1) / 2) * 34;
        // Candidates: the base bend, then more bend; routes with a reverse partner keep to their side.
        const steps = [0, 26, 52, 80, 110, 145, 185];
        const candidates = reverse ? steps.map((s) => base + s)
          : steps.flatMap((s) => (s === 0 ? [base] : [base + Math.sign(base || 1) * s, base - Math.sign(base || 1) * s]));
        let best = null;
        for (const curve of candidates) {
          const shape = arc(u, w, curve, R);
          const cost = clash(shape, [from, to], map.islands, placed, R);
          if (!best || cost < best.cost) best = { shape, cost };
          if (cost === 0) break;
        }
        placed.push(best.shape);
        out.push({ index: r.index, from, to, color: r.color, d: best.shape.d, label: best.shape.label, loop: false });
      });
    }

    return out.sort((a, b) => a.index - b.index);
  }

  /** For tests: does any route of the layout cross an island other than its ends, or run along another route? */
  function problems(map, R = 26) {
    const shapes = layout(map, R).map((r) => {
      const pts = [];
      const nums = r.d.match(/-?\d+(\.\d+)?/g).map(Number);
      if (r.loop) {
        const [x0, y0, x1, y1, x2, y2, x3, y3] = nums;
        for (const t of SAMPLES) pts.push(cubic({ x: x0, y: y0 }, { x: x1, y: y1 }, { x: x2, y: y2 }, { x: x3, y: y3 }, t));
      } else {
        const [x0, y0, cx, cy, x1, y1] = nums;
        for (const t of SAMPLES) pts.push(quad({ x: x0, y: y0 }, { x: cx, y: cy }, { x: x1, y: y1 }, t));
      }
      return { r, pts };
    });
    const found = [];
    for (const { r, pts } of shapes) {
      for (const isl of map.islands) {
        if (isl.id === r.from || isl.id === r.to) continue;
        if (pts.some((p) => near(p, isl, R, 2))) found.push(`route ${r.from}→${r.to} (${r.color ?? '~'}) crosses ${isl.id}`);
        if (pts.some((p) => inBox(p, nameBox(isl, R)))) found.push(`route ${r.from}→${r.to} (${r.color ?? '~'}) crosses ${isl.id}'s name`);
      }
      for (const isl of map.islands) if (inBox(r.label, nameBox(isl, R))) found.push(`the letter of ${r.from}→${r.to} sits on ${isl.id}'s name`);
    }
    for (let i = 0; i < shapes.length; i++) {
      for (let j = i + 1; j < shapes.length; j++) {
        let run = 0, worst = 0;
        for (const p of shapes[i].pts) {
          run = shapes[j].pts.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 4) ? run + 1 : 0;
          worst = Math.max(worst, run);
        }
        if (worst >= 4 && !(shapes[i].r.loop && shapes[j].r.loop && shapes[i].r.from === shapes[j].r.from)) found.push(`routes ${shapes[i].r.from}→${shapes[i].r.to} and ${shapes[j].r.from}→${shapes[j].r.to} overlap`);
      }
    }
    return found;
  }

  return { layout, problems, blockHalf, blockChars, isBlock, load, radius };
})();

if (typeof module !== 'undefined') module.exports = Routing;
