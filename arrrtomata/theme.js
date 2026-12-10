/*
 * Arrrtomata — the art layer. Every visual piece of a map is drawn by one named slot here, so the
 * look can change without touching the game. Today every slot is drawn in code (placeholder art).
 *
 * HUMAN ARTWORK: the intention is to replace this placeholder art with illustrations made by a
 * human artist. To use an artist's file for a slot, put it in assets/ and list it in ASSETS below,
 * e.g. ASSETS.ship = 'assets/ship.svg'. The slot then draws that image (scaled to the slot's box)
 * instead of the code-drawn version. Slot names and boxes are listed in assets/README.md.
 */
const ArghTheme = (() => {
  const NS = 'http://www.w3.org/2000/svg';

  /** Artist files by slot name. Empty = use the code-drawn placeholders. */
  const ASSETS = {
    // sea: 'assets/sea.png',            box: the whole map
    // island: 'assets/island.svg',      box: 2R × 2R around the island's centre
    // treasureIsland: 'assets/treasure-island.svg',
    // ship: 'assets/ship.svg',          box: 34 × 34, centred
    // parrot: 'assets/parrot.svg',      box: 18 × 18 (tinted by color is up to the file)
    // compass: 'assets/compass.svg',    box: 56 × 56
    // mark: 'assets/x-mark.svg',        box: 24 × 24 (the red X that marks the spot on treasure islands)
    // chest: 'assets/chest.svg',        box: 30 × 26 (a closed treasure chest; not used at the moment)
    // chestOpen: 'assets/chest-open.svg', box: 34 × 30 (open, with gold: a voyage won there)
    // pirate: 'assets/captain-ada.svg', box: 64 × 64 (Captain Ada, head and shoulders)
    // deckShip: 'assets/deck-ship.svg', box: 340 × 120 (the ship the parrots stand on; parrots are drawn on top)
  };

  const INK = '#5b4636';
  const PAPER = '#f3e3bd';
  const SAND = '#ecd29b';
  const GRASS = '#a9c27a';

  function el(tag, attrs = {}, text) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    return e;
  }

  /** An artist's image for `slot`, centred at (cx, cy) in a w × h box, or null if none is listed. */
  function asset(slot, cx, cy, w, h) {
    if (!ASSETS[slot]) return null;
    return el('image', { href: ASSETS[slot], x: cx - w / 2, y: cy - h / 2, width: w, height: h, preserveAspectRatio: 'xMidYMid meet' });
  }

  // A small deterministic random generator, so each island keeps its own shape.
  function seeded(str) {
    let h = 2166136261;
    for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => {
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }

  /** A closed, wobbly "hand-drawn" blob path around (cx, cy). */
  function blob(cx, cy, r, seed, wobble = 0.14, points = 11) {
    const rand = seeded(seed);
    const pts = Array.from({ length: points }, (_, i) => {
      const a = (2 * Math.PI * i) / points + rand() * 0.25;
      const rr = r * (1 + (rand() - 0.5) * 2 * wobble);
      return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
    });
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let d = `M${mid(pts[points - 1], pts[0]).join(',')}`;
    for (let i = 0; i < points; i++) d += ` Q${pts[i].join(',')} ${mid(pts[i], pts[(i + 1) % points]).join(',')}`;
    return `${d} Z`;
  }

  // ---------------------------------------------------------------- slots

  /** Defs shared by a map: paper texture and wave marks. Call once per svg. */
  function defs(svg, variant) {
    const d = el('defs');
    const id = svg.id || 'chart';
    const grad = el('radialGradient', { id: `paper-${id}`, cx: '50%', cy: '45%', r: '75%' });
    const tint = variant === 'b' ? ['#f6e7c1', '#e4cf9c'] : [PAPER, '#dfc690'];
    grad.append(el('stop', { offset: '60%', 'stop-color': tint[0] }), el('stop', { offset: '100%', 'stop-color': tint[1] }));
    const waves = el('pattern', { id: `waves-${id}`, width: 90, height: 60, patternUnits: 'userSpaceOnUse' });
    waves.append(
      el('path', { d: 'M8,18 q6,-5 12,0 t12,0', fill: 'none', stroke: '#7aa3b5', 'stroke-width': 1.1, opacity: 0.45 }),
      el('path', { d: 'M52,46 q6,-5 12,0 t12,0', fill: 'none', stroke: '#7aa3b5', 'stroke-width': 1.1, opacity: 0.35 }),
    );
    d.append(grad, waves);
    svg.appendChild(d);
  }

  /** The sea under everything. variant 'b' tints the second chart of a pair. */
  function sea(svg, w, h, variant) {
    defs(svg, variant);
    const g = el('g', { class: 'theme-sea', 'pointer-events': 'none' });
    const img = asset('sea', w / 2, h / 2, w, h);
    if (img) g.appendChild(img);
    else {
      const id = svg.id || 'chart';
      g.append(
        el('rect', { x: 0, y: 0, width: w, height: h, fill: `url(#paper-${id})` }),
        el('rect', { x: 0, y: 0, width: w, height: h, fill: `url(#waves-${id})` }),
        el('rect', { x: 5, y: 5, width: w - 10, height: h - 10, fill: 'none', stroke: INK, 'stroke-width': 1.2, opacity: 0.35, rx: 6 }),
      );
    }
    return g;
  }

  /** A small compass rose, tucked in a corner. */
  function compass(x, y) {
    const g = el('g', { class: 'theme-compass', 'pointer-events': 'none', opacity: 0.55 });
    const img = asset('compass', x, y, 56, 56);
    if (img) return (g.appendChild(img), g);
    g.append(
      el('circle', { cx: x, cy: y, r: 20, fill: 'none', stroke: INK, 'stroke-width': 1 }),
      el('path', { d: `M${x},${y - 26} L${x + 5},${y} L${x},${y + 26} L${x - 5},${y} Z`, fill: INK, opacity: 0.8 }),
      el('path', { d: `M${x - 26},${y} L${x},${y - 5} L${x + 26},${y} L${x},${y + 5} Z`, fill: INK, opacity: 0.45 }),
      el('text', { x, y: y - 29, 'text-anchor': 'middle', class: 'compass-n' }, 'N'),
    );
    return g;
  }

  /**
   * An island's picture (no labels; MapView adds those). state: { treasure, fleet, selected, start, id }.
   * The returned group is drawn in a 2R box around (x, y).
   */
  function island(x, y, R, state) {
    const g = el('g', { class: 'theme-island' });
    const img = asset(state.treasure ? 'treasureIsland' : 'island', x, y, 2 * R + 8, 2 * R + 8);
    if (state.fleet) g.appendChild(el('circle', { cx: x, cy: y, r: R + 9, fill: '#fde68a', opacity: 0.75 }));
    if (img) g.appendChild(img);
    else {
      g.append(
        el('path', { d: blob(x, y + 2, R + 3, `${state.id}-beach`), fill: SAND, stroke: INK, 'stroke-width': 1.6 }),
        el('path', { d: blob(x - 1, y - 1, R - 6, `${state.id}-grass`, 0.2, 9), fill: GRASS, opacity: 0.9 }),
      );
    }
    if (state.treasure) g.appendChild(el('path', { d: blob(x, y, R + 8, `${state.id}-ring`, 0.05, 14), fill: 'none', stroke: '#b45309', 'stroke-width': 2.6, 'stroke-dasharray': '1 5', 'stroke-linecap': 'round' }));
    if (state.selected) g.appendChild(el('circle', { cx: x, cy: y, r: R + 4, fill: 'none', stroke: '#0f172a', 'stroke-width': 2.5 }));
    return g;
  }

  /**
   * A formula block (blocks.js): a sandy box, half width hw and half height R, with the same
   * treasure ring, ship glow and selection outline as an island; `broken` (a formula that doesn't
   * work yet) draws it dashed red.
   */
  function block(x, y, hw, R, state) {
    const g = el('g', { class: 'theme-block' });
    const box = (pad, attrs) => el('rect', { x: x - hw - pad, y: y - R - pad, width: 2 * (hw + pad), height: 2 * (R + pad), rx: 14 + pad, ...attrs });
    if (state.fleet) g.appendChild(box(9, { fill: '#fde68a', opacity: 0.75 }));
    g.appendChild(box(0, { fill: SAND, stroke: state.broken ? '#b91c1c' : INK, 'stroke-width': 1.8, ...(state.broken ? { 'stroke-dasharray': '6 4' } : {}) }));
    g.appendChild(box(-5, { fill: 'none', stroke: GRASS, 'stroke-width': 2, opacity: 0.55 }));
    if (state.treasure) g.appendChild(box(7, { fill: 'none', stroke: '#b45309', 'stroke-width': 2.6, 'stroke-dasharray': '1 5', 'stroke-linecap': 'round' }));
    if (state.selected) g.appendChild(box(3.5, { fill: 'none', stroke: '#0f172a', 'stroke-width': 2.5 }));
    return g;
  }

  /** A ship centred at (x, y). */
  function ship(x, y, { faded = false } = {}) {
    const g = el('g', { class: 'theme-ship', 'pointer-events': 'none', opacity: faded ? 0.5 : 1 });
    const img = asset('ship', x, y, 34, 34);
    if (img) return (g.appendChild(img), g);
    g.append(
      el('path', { d: `M${x - 13},${y + 4} L${x + 13},${y + 4} L${x + 8},${y + 12} L${x - 8},${y + 12} Z`, fill: '#8b5a2b', stroke: INK, 'stroke-width': 1.2 }),
      el('line', { x1: x, y1: y + 4, x2: x, y2: y - 14, stroke: INK, 'stroke-width': 1.4 }),
      el('path', { d: `M${x + 1},${y - 13} Q${x + 12},${y - 5} ${x + 1},${y + 2} Z`, fill: '#fffaf0', stroke: INK, 'stroke-width': 1 }),
      el('path', { d: `M${x - 1},${y - 11} Q${x - 9},${y - 4} ${x - 1},${y + 1} Z`, fill: '#fffaf0', stroke: INK, 'stroke-width': 1 }),
      el('path', { d: `M${x},${y - 14} L${x + 6},${y - 12} L${x},${y - 10} Z`, fill: '#111827' }),
    );
    return g;
  }

  /** A parrot of a color (the one that just squawked), centred at (x, y). */
  function parrot(x, y, hex) {
    const g = el('g', { class: 'theme-parrot', 'pointer-events': 'none' });
    const img = asset('parrot', x, y, 18, 18);
    if (img) return (g.appendChild(img), g);
    g.append(
      el('ellipse', { cx: x, cy: y, rx: 6, ry: 7.5, fill: hex, stroke: INK, 'stroke-width': 1 }),
      el('circle', { cx: x + 3, cy: y - 7, r: 4.2, fill: hex, stroke: INK, 'stroke-width': 1 }),
      el('path', { d: `M${x + 6.5},${y - 8} L${x + 10},${y - 6} L${x + 6.5},${y - 4.5} Z`, fill: '#f59e0b', stroke: INK, 'stroke-width': 0.8 }),
      el('circle', { cx: x + 4, cy: y - 8, r: 0.9, fill: '#111827' }),
      el('path', { d: `M${x - 4},${y + 5} L${x - 8},${y + 12} L${x - 1},${y + 7} Z`, fill: hex, stroke: INK, 'stroke-width': 0.8 }),
    );
    return g;
  }

  /** The red cartoon X that marks the spot on a treasure island, centred at (x, y); `size` = half-width. */
  function mark(x, y, size = 9) {
    const g = el('g', { class: 'theme-mark', 'pointer-events': 'none' });
    const img = asset('mark', x, y, 2 * size + 6, 2 * size + 6);
    if (img) return (g.appendChild(img), g);
    const d = `M${x - size},${y - size} Q${x},${y - 1} ${x + size},${y + size} M${x + size},${y - size} Q${x + 1},${y} ${x - size},${y + size}`;
    g.append(
      el('path', { d, stroke: '#7f1d1d', 'stroke-width': size * 0.62 + 2, 'stroke-linecap': 'round', fill: 'none' }),
      el('path', { d, stroke: '#dc2626', 'stroke-width': size * 0.62, 'stroke-linecap': 'round', fill: 'none' }),
    );
    return g;
  }

  /** A treasure chest centred at (x, y); open (with gold) when a voyage has won there. */
  function chest(x, y, open = false) {
    const g = el('g', { class: 'theme-chest', 'pointer-events': 'none' });
    const img = asset(open ? 'chestOpen' : 'chest', x, y, open ? 34 : 30, open ? 30 : 26);
    if (img) return (g.appendChild(img), g);
    const wood = '#8b5a2b', band = '#d4a017';
    if (open) {
      g.append(
        el('path', { d: `M${x - 12},${y - 4} L${x - 9},${y - 17} L${x + 9},${y - 17} L${x + 12},${y - 4} Z`, fill: wood, stroke: INK, 'stroke-width': 1 }),
        el('ellipse', { cx: x, cy: y - 3, rx: 12, ry: 4, fill: '#facc15', stroke: '#a16207', 'stroke-width': 0.8 }),
        el('circle', { cx: x - 5, cy: y - 6, r: 2.6, fill: '#fde047', stroke: '#a16207', 'stroke-width': 0.6 }),
        el('circle', { cx: x + 4, cy: y - 7, r: 2.6, fill: '#fde047', stroke: '#a16207', 'stroke-width': 0.6 }),
      );
    } else {
      g.append(el('path', { d: `M${x - 12},${y - 3} Q${x},${y - 14} ${x + 12},${y - 3} Z`, fill: wood, stroke: INK, 'stroke-width': 1 }));
    }
    g.append(
      el('rect', { x: x - 12, y: y - 3, width: 24, height: 13, rx: 2, fill: wood, stroke: INK, 'stroke-width': 1 }),
      el('rect', { x: x - 12, y: y + 1, width: 24, height: 2.4, fill: band }),
      el('rect', { x: x - 2.5, y: y - 1, width: 5, height: 6, rx: 1, fill: band, stroke: INK, 'stroke-width': 0.6 }),
    );
    return g;
  }

  /**
   * Captain Ada (placeholder art), head and shoulders, centred at (x, y), about 64 × 64 at size 1.
   * Returns a group; scale with a transform if needed.
   */
  function pirate(x, y) {
    const g = el('g', { class: 'theme-pirate', 'pointer-events': 'none' });
    const img = asset('pirate', x, y, 64, 64);
    if (img) return (g.appendChild(img), g);
    g.append(
      el('path', { d: `M${x - 20},${y + 30} Q${x - 20},${y + 6} ${x},${y + 6} Q${x + 20},${y + 6} ${x + 20},${y + 30} Z`, fill: '#7f1d1d', stroke: INK, 'stroke-width': 1.2 }), // coat
      el('path', { d: `M${x - 4},${y + 7} L${x},${y + 16} L${x + 4},${y + 7} Z`, fill: '#fffaf0' }),
      el('path', { d: `M${x - 13},${y - 6} Q${x - 18},${y + 10} ${x - 10},${y + 12} L${x + 10},${y + 12} Q${x + 18},${y + 10} ${x + 13},${y - 6} Z`, fill: '#3f2d1f' }), // hair
      el('circle', { cx: x, cy: y - 4, r: 11, fill: '#e0ac69', stroke: INK, 'stroke-width': 1 }), // face
      el('path', { d: `M${x - 12},${y - 7} L${x + 12},${y - 4}`, stroke: '#111827', 'stroke-width': 1.2 }), // eye-patch band
      el('ellipse', { cx: x + 4, cy: y - 5, rx: 3.4, ry: 2.8, fill: '#111827' }), // eye patch
      el('circle', { cx: x - 4, cy: y - 5, r: 1.3, fill: '#111827' }),
      el('path', { d: `M${x - 4},${y + 1} Q${x},${y + 3.5} ${x + 4},${y + 1}`, fill: 'none', stroke: '#7c2d12', 'stroke-width': 1.2 }), // smile
      el('path', { d: `M${x - 20},${y - 12} Q${x},${y - 30} ${x + 20},${y - 12} Q${x},${y - 17} ${x - 20},${y - 12} Z`, fill: '#111827', stroke: INK, 'stroke-width': 1 }), // tricorn hat
      el('circle', { cx: x, cy: y - 19, r: 2.4, fill: '#f8fafc' }), // skull badge
    );
    return g;
  }

  /**
   * The ship in the panel, with the parrots standing on deck in order (left to right = the word).
   * parrots: [{ c, hex, dim, squawk }]. Captain Ada stands at the stern. viewBox 0 0 340 130.
   */
  function deckShip(svg, parrots) {
    const g = el('g', { class: 'theme-deck' });
    const img = asset('deckShip', 170, 70, 340, 120);
    if (img) g.appendChild(img);
    else {
      g.append(
        el('path', { d: 'M4,112 q18,-7 36,0 t36,0 t36,0 t36,0 t36,0 t36,0 t36,0 t36,0 t36,0', fill: 'none', stroke: '#7aa3b5', 'stroke-width': 2 }),
        el('line', { x1: 52, y1: 84, x2: 52, y2: 8, stroke: INK, 'stroke-width': 3 }),
        el('path', { d: 'M55,12 Q86,36 55,70 Z', fill: '#fffaf0', stroke: INK, 'stroke-width': 1.2 }),
        el('path', { d: 'M52,8 L68,12 L52,16 Z', fill: '#111827' }),
        el('path', { d: 'M14,84 L326,84 L300,116 L40,116 Z', fill: '#8b5a2b', stroke: INK, 'stroke-width': 1.5 }),
        el('line', { x1: 14, y1: 84, x2: 326, y2: 84, stroke: '#5b3a1a', 'stroke-width': 4 }),
        el('line', { x1: 30, y1: 97, x2: 312, y2: 97, stroke: '#a0703f', 'stroke-width': 1.2 }),
      );
    }
    // Captain Ada at the stern (right).
    const ada = pirate(0, 0);
    ada.setAttribute('transform', 'translate(304,58) scale(0.62)');
    g.appendChild(ada);
    // Parrots on the rail.
    const n = parrots.length;
    const x0 = 82, x1 = 270;
    const step = n > 1 ? Math.min(30, (x1 - x0) / (n - 1)) : 0;
    const scale = n > 8 ? Math.max(0.6, 8 / n) : 1;
    parrots.forEach((p, i) => {
      const x = x0 + i * step;
      const bird = el('g', { opacity: p.dim ? 0.3 : 1 });
      const pg = parrot(0, 0, p.hex);
      pg.setAttribute('transform', `translate(${x},70) scale(${scale * 1.35})`);
      bird.appendChild(pg);
      bird.appendChild(el('text', { x, y: 106, 'text-anchor': 'middle', class: 'deck-letter' }, p.c));
      if (p.squawk) {
        bird.appendChild(el('path', { d: `M${x + 10},${y0(scale)} q6,-4 0,-8 M${x + 14},${y0(scale) + 2} q9,-6 0,-12`, fill: 'none', stroke: p.hex, 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
      }
      g.appendChild(bird);
    });
    svg.appendChild(g);
    function y0(sc) { return 60 - 6 * sc; }
  }

  /** Bubbles where a ship went down. */
  function bubbles(x, y) {
    const g = el('g', { class: 'theme-bubbles', 'pointer-events': 'none' });
    for (const [dx, dy, r] of [[0, 0, 4], [7, -7, 3], [-6, -10, 2.5], [2, -15, 2]]) {
      g.appendChild(el('circle', { cx: x + dx, cy: y + dy, r, fill: '#e0f2fe', stroke: '#0369a1', 'stroke-width': 1 }));
    }
    return g;
  }

  /** Route ink: colored dotted line (parrot routes) or a wavy grey line (sea currents). */
  const routeStyle = (isCurrent) => (isCurrent
    ? { 'stroke-dasharray': '10 3 2 3', 'stroke-linecap': 'round' }
    : { 'stroke-dasharray': '2 6', 'stroke-linecap': 'round' });

  /** A chapter's island on the chapter map. status: 'complete' | 'open' | 'locked'. */
  function chapterIsle(x, y, seed, status, academy) {
    const g = el('g', { class: 'theme-chapter' });
    const fill = status === 'locked' ? '#d6d3d1' : status === 'complete' ? '#f2c94c' : SAND;
    g.append(
      el('path', { d: blob(x, y + 2, 34, `${seed}-beach`), fill, stroke: INK, 'stroke-width': 1.8, 'stroke-dasharray': academy ? '5 3' : '' }),
      el('path', { d: blob(x - 2, y - 2, 22, `${seed}-grass`, 0.2, 9), fill: status === 'locked' ? '#a8a29e' : GRASS, opacity: 0.85 }),
    );
    return g;
  }

  return { ASSETS, INK, sea, compass, island, block, mark, chest, pirate, deckShip, ship, parrot, bubbles, routeStyle, chapterIsle, blob };
})();
