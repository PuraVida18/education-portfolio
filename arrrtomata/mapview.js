/*
 * Arrrtomata — drawing a map as SVG (shared by every kind of level), and animating a voyage.
 * All pictures come from the art layer (theme.js); this file decides where things go.
 *
 *   MapView.draw(svg, map, options) redraws everything. options:
 *     parrots       color id → { hex }
 *     fleet         island ids with a ship on them
 *     lastStep      the last step record (its moves/currents are drawn bold, sunk ships as bubbles)
 *     selected      island id to outline
 *     group         Set of island ids selected together (outlined like selected)
 *     box           { x0, y0, x1, y1 } a selection box being dragged on the sea
 *     marked        Set of island ids to ring (e.g. a predicted fleet)
 *     groups        Map island id → group number (1, 2, …): a numbered badge (split the groups)
 *     hasNote(isl)  whether to show the ✎ mark
 *     onIsland(id, event)       pointerdown on an island
 *     onIslandKey(id, event)    Enter / Space on a focused island
 *     onRoute(index, event)     pointerdown on a route (index into map.routes)
 *     onIslandMenu(id, element) right-click / press and hold / Context Menu key: rename the island
 *     ghost         { from: {x, y}, to: {x, y}, color } a route being drawn
 *     sea           'b' tints the sea (the second chart of a pair)
 *     frames        [{ label, islands: [id, …] }] a labeled dashed box around each piece of the map
 *                   (gluing levels, review note F051); else map.frames
 *     celebrate     the voyage is over and won: treasure chests with a ship on them open
 *   A formula block (an island with `formula`, blocks.js) is drawn as a box with its formula inside.
 *   Fleets and steps may use the flattened map's ids ("<block>/<state>", Blocks.flatten): a ship
 *   there is drawn on its block.
 *   MapView.animate(svg, map, step, options) → Promise: ships sail the step's routes (clones split,
 *     sunk ships bubble, currents drift), then the map is drawn as with draw(). Skipped when the
 *     player prefers reduced motion. A later draw() or animate() on the same svg cancels it.
 *   MapView.point(svg, event) → {x, y} in map coordinates.
 *   MapView.cancelHold() forgets a pending press and hold (e.g. once the press turned into a drag).
 */
const MapView = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  // The island radius and the scale of what goes with it (labels, names, marks), set for each map
  // by how crowded it is (Routing.radius: 26, 22 or 19). A finger's target never shrinks.
  let R = 26;
  let S = 1;
  const FINGER = 26 + 12;
  const W = 640;
  const H = 380;
  const CURRENT = '#94a3b8';
  const MOVE_MS = 620;
  const DRIFT_MS = 420;
  const T = ArghTheme;

  function el(tag, attrs = {}, text) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    return e;
  }

  const towards = (p, q, d) => {
    const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    return { x: p.x + ((q.x - p.x) / l) * d, y: p.y + ((q.y - p.y) / l) * d };
  };
  const shipSpot = (isl) => ({ x: isl.x + halfW(isl) - 1, y: isl.y - R + 2 });
  const routeKey = (from, to, color) => `${from}|${to}|${color ?? '~'}`;
  // A flattened map's island ids ("<block>/<state>") → the drawn island (the block).
  const outer = (id) => String(id).split('/')[0];
  const isBlock = (isl) => typeof isl.formula === 'string';
  const halfW = (isl) => Routing.blockHalf(isl, R);
  const flat = (map) => (typeof Blocks !== 'undefined' && map.islands.some(isBlock) ? Blocks.flatten(map) : map);
  const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function cancel(svg) {
    if (svg.__anim) svg.__anim.cancelled = true;
    svg.__anim = null;
  }

  /** Colors of the numbered group badges (split the groups); MapView.GROUP_COLORS for the panel. */
  const GROUP_COLORS = ['#2563eb', '#d97706', '#059669', '#db2777', '#7c3aed', '#0891b2', '#65a30d', '#b45309'];

  const coarse = () => !!window.matchMedia?.('(pointer: coarse)').matches;

  // The last map and options drawn on each svg, so a switch (CS view) can redraw them.
  const lastDraw = new Map();

  function draw(svg, map, opts = {}) {
    cancel(svg);
    R = Routing.radius(map);
    S = R / 26;
    lastDraw.set(svg, [map, opts]);
    const qNames = typeof CsView !== 'undefined' && (CsView.on() || opts.qNames) ? CsView.names(map) : null;
    // Keep keyboard focus on the same island or route across the redraw.
    const active = document.activeElement;
    const focusKey = active && svg.contains(active) ? active.getAttribute('data-focus-key') : null;
    svg.setAttribute('dir', 'ltr'); // maps read left to right in every language
    const parrots = opts.parrots || {};
    const hex = (c) => (c === null || c === undefined ? CURRENT : parrots[c]?.hex || '#64748b');
    const fleet = new Set(opts.fleet || []);
    const last = opts.lastStep || { moves: [], currents: [], sunk: [] };
    const pos = new Map(map.islands.map((i) => [i.id, i]));
    const used = (r) => (r.color === null || r.color === undefined
      ? last.currents.some((m) => outer(m.from) === r.from && outer(m.to) === r.to && m.from !== m.to)
      : last.moves.some((m) => outer(m.from) === r.from && outer(m.to) === r.to && m.color === r.color));
    // Ships inside a block: the inner islands of the fleet, by block.
    const inside = new Map();
    for (const id of fleet) if (outer(id) !== String(id)) inside.set(outer(id), [...(inside.get(outer(id)) || []), String(id).slice(outer(id).length + 1)]);
    const hasShip = (id) => fleet.has(id) || inside.has(id);

    svg.replaceChildren();
    svg.appendChild(T.sea(svg, W, H, opts.sea));
    svg.appendChild(T.compass(W - 42, H - 42));
    const defs = el('defs');
    for (const c of [...map.alphabet, 'eps', 'ink']) {
      const fill = c === 'eps' ? CURRENT : c === 'ink' ? T.INK : hex(c);
      const marker = el('marker', { id: `arrow-${svg.id}-${c}`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 10, markerHeight: 10, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' });
      marker.appendChild(el('path', { d: 'M0,0 L10,5 L0,10 z', fill }));
      defs.appendChild(marker);
    }
    svg.appendChild(defs);
    const arrow = (c) => `url(#arrow-${svg.id}-${c})`;

    // Frames: a dashed box around each named piece (e.g. the maps for L and K), drawn under everything.
    for (const f of opts.frames || map.frames || []) {
      const isl = f.islands.map((id) => pos.get(id)).filter(Boolean);
      if (!isl.length) continue;
      const x0 = Math.min(...isl.map((i) => i.x)) - R - 22, x1 = Math.max(...isl.map((i) => i.x)) + R + 22;
      const y0 = Math.min(...isl.map((i) => i.y)) - R - 34, y1 = Math.max(...isl.map((i) => i.y)) + R + 30;
      const g = el('g', { class: 'map-frame', 'aria-hidden': 'true' });
      g.append(
        el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 14, fill: 'rgba(255,255,255,0.18)', stroke: T.INK, 'stroke-width': 1.6, 'stroke-dasharray': '7 5', opacity: 0.75 }),
        el('text', { x: x0 + 10, y: y0 + 18, class: 'frame-label' }, f.label),
      );
      svg.appendChild(g);
    }

    // Routes: Routing decides each route's shape (no route crosses another island or runs along another route).
    const routeEls = new Map();
    const routeLayer = el('g');
    const labelLayer = el('g');
    for (const shape of Routing.layout(map, R)) {
      const r = map.routes[shape.index];
      const index = shape.index;
      // A route may carry parrot code instead of one parrot (removing an island, notes §10): { from, to, color: null, code }.
      const isCode = typeof r.code === 'string';
      const isCurrent = !isCode && (r.color === null || r.color === undefined);
      const color = isCode ? T.INK : hex(r.color);
      const bold = used(r);
      const { d, label } = shape;
      const path = el('path', {
        d, fill: 'none', stroke: color, 'stroke-width': bold ? 4.2 : 2.6, opacity: bold ? 1 : 0.9,
        ...(isCode ? { 'stroke-linecap': 'round' } : T.routeStyle(isCurrent)), 'marker-end': arrow(isCode ? 'ink' : isCurrent ? 'eps' : r.color),
      });
      routeLayer.appendChild(path);
      routeEls.set(routeKey(r.from, r.to, isCurrent ? null : r.color), path);
      const g = el('g', { class: opts.onRoute ? 'route clickable focusable' : 'route' });
      if (opts.onRoute) {
        const name = (id) => pos.get(id).name || id;
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('data-focus-key', `r:${index}`);
        g.setAttribute('aria-label', I18n.t('map.routeAria', { color: I18n.color(isCurrent ? null : r.color), from: name(r.from), to: name(r.to) }));
        g.appendChild(el('path', { d, fill: 'none', stroke: 'transparent', 'stroke-width': coarse() ? 26 : 14 }));
        g.addEventListener('pointerdown', (e) => opts.onRoute(index, e));
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); opts.onRoute(index, e); } });
      }
      if (opts.onRoute && coarse()) g.appendChild(el('circle', { cx: label.x, cy: label.y, r: 18, fill: 'transparent' }));
      if (isCode) {
        const w = 12 + 8.4 * [...r.code].length;
        g.appendChild(el('rect', { x: label.x - w / 2, y: label.y - 11, width: w, height: 22, rx: 11, fill: '#fffaf0', stroke: color, 'stroke-width': 1.5 }));
        g.appendChild(el('text', { x: label.x, y: label.y + 5, 'text-anchor': 'middle', class: 'route-code', fill: color }, r.code));
      } else {
        g.appendChild(el('circle', { cx: label.x, cy: label.y, r: Math.max(7, 9 * S), fill: '#fffaf0', stroke: color, 'stroke-width': 1.5 }));
        g.appendChild(el('text', { x: label.x, y: label.y + 4 * Math.max(0.8, S), 'text-anchor': 'middle', class: 'route-label', fill: color, style: `font-size:${Math.max(10, 12 * S)}px` }, isCurrent ? '~' : r.color));
      }
      labelLayer.appendChild(g);
    }
    svg.__routes = routeEls;
    svg.append(routeLayer, labelLayer);

    if (opts.ghost) {
      const { from, to, color } = opts.ghost;
      svg.appendChild(el('path', {
        d: `M${from.x},${from.y} L${to.x},${to.y}`, stroke: hex(color), 'stroke-width': 2.6,
        ...T.routeStyle(color === null), 'marker-end': arrow(color === null ? 'eps' : color), 'pointer-events': 'none',
      }));
    }

    const s = pos.get(map.start);
    if (s) {
      const hw = halfW(s) + (isBlock(s) && s.treasure ? 8 : 0); // clear of a block's treasure ring
      svg.appendChild(el('path', { d: `M${s.x - hw - 36},${s.y} L${s.x - hw - 6},${s.y}`, stroke: T.INK, 'stroke-width': 2, 'marker-end': arrow('ink') }));
      svg.appendChild(el('text', { x: s.x - hw - 21, y: s.y - 8, 'text-anchor': 'middle', class: 'small' }, I18n.t('map.start')));
    }

    const shipLayer = el('g');
    for (const isl of map.islands) {
      if (isBlock(isl)) {
        drawBlock(svg, isl, opts, { ship: hasShip(isl.id), sunk: last.sunk.some((id) => outer(id) === isl.id), shipLayer, alphabet: map.alphabet });
        continue;
      }
      const label = isl.name ?? isl.id; // an empty name shows nothing (e.g. an island left for the player to name)
      const g = el('g', { class: 'island', tabindex: 0, role: 'button', 'data-focus-key': `i:${isl.id}`, 'aria-label': isl.treasure ? I18n.t('map.treasureAria', { island: label || isl.id }) : label || isl.id });
      if (opts.onIsland) g.addEventListener('pointerdown', (e) => opts.onIsland(isl.id, e));
      if (opts.onIslandKey) g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); opts.onIslandKey(isl.id, e); } });
      // The map may be redrawn during the press, so the menu anchors to the island's live element.
      if (opts.onIslandMenu) islandMenu(g, () => opts.onIslandMenu(isl.id, (g.isConnected ? g : svg.querySelector(`[data-focus-key="i:${isl.id}"]`)) || g));
      if (opts.marked?.has(isl.id)) g.appendChild(el('circle', { cx: isl.x, cy: isl.y, r: R + 13, fill: 'none', stroke: '#7c3aed', 'stroke-width': 3, 'stroke-dasharray': '6 4' }));
      g.appendChild(T.island(isl.x, isl.y, R, { id: isl.id, treasure: !!isl.treasure, fleet: fleet.has(isl.id), selected: opts.selected === isl.id || !!opts.group?.has(isl.id) }));
      g.appendChild(el('circle', { cx: isl.x, cy: isl.y, r: coarse() ? Math.max(R + 12, FINGER) : R, fill: 'transparent', class: 'island-hit' })); // stable click target (bigger for fingers)
      // Nothing is written inside an island: treasure islands show a red X, or the dug-up chest once a voyage has won there.
      if (isl.treasure) g.appendChild(!!opts.celebrate && fleet.has(isl.id) ? T.chest(isl.x, isl.y + 3, true) : T.mark(isl.x, isl.y + 1, Math.max(7, 10 * S)));
      for (const [i, line] of nameLines(label).entries()) {
        const size = Math.max(10.5, 13 * S);
        g.appendChild(el('text', { x: isl.x, y: isl.y + R + 7 + size + i * size, 'text-anchor': 'middle', class: 'island-name', style: `font-size:${size}px` }, line));
      }
      // Split the groups: a numbered badge in the group's color, at the island's bottom right.
      if (opts.groups?.has(isl.id)) {
        const n = opts.groups.get(isl.id);
        const bx = isl.x + R - 1, by = isl.y + R - 4;
        g.appendChild(el('circle', { cx: bx, cy: by, r: 11, fill: GROUP_COLORS[(n - 1) % GROUP_COLORS.length], stroke: '#fff', 'stroke-width': 2 }));
        g.appendChild(el('text', { x: bx, y: by + 4.5, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: '#fff', 'aria-hidden': 'true' }, String(n)));
      }
      if (isl.fixed) g.appendChild(el('text', { x: isl.x - R - 6, y: isl.y + R + 2, class: 'small', 'aria-hidden': 'true' }, '🔒'));
      // CS view: the island's state name, at its top left.
      if (qNames) g.appendChild(el('text', { x: isl.x - R - 2, y: isl.y - R + 4, 'text-anchor': 'end', class: 'cs-state' }, qNames.get(isl.id)));
      svg.appendChild(g);
      const spot = shipSpot(isl);
      if (fleet.has(isl.id) && !opts.noShips) shipLayer.appendChild(T.ship(spot.x, spot.y));
      else if (last.sunk.includes(isl.id) && !fleet.has(isl.id)) shipLayer.appendChild(T.bubbles(spot.x, spot.y + 6));
    }
    svg.appendChild(shipLayer);
    if (opts.box) {
      const b = opts.box;
      svg.appendChild(el('rect', { x: Math.min(b.x0, b.x1), y: Math.min(b.y0, b.y1), width: Math.abs(b.x1 - b.x0), height: Math.abs(b.y1 - b.y0),
        class: 'select-box', fill: 'rgba(37, 99, 235, 0.08)', stroke: '#2563eb', 'stroke-width': 1.5, 'stroke-dasharray': '5 4', 'pointer-events': 'none' }));
    }

    if (focusKey) svg.querySelector(`[data-focus-key="${focusKey}"]`)?.focus();
    // The same map as text, for screen readers and anyone who prefers it.
    const textBox = svg.dataset.textTarget && document.getElementById(svg.dataset.textTarget);
    if (textBox) textBox.replaceChildren(...describe(map, opts.noShips ? [] : [...fleet]).map((line) => el2('li', line)));
    // The CS view describes the map a voyage really sails: blocks opened up into their islands.
    // CS view: the 5-tuple and transition table under the map (when the page has a box for it).
    const csBox = svg.dataset.csTarget && document.getElementById(svg.dataset.csTarget);
    // The current state(s) only during a voyage (an empty fleet before any parrot just means none yet).
    const running = !opts.noShips && opts.fleet && (fleet.size > 0 || opts.lastStep);
    if (csBox && typeof CsView !== 'undefined') CsView.render(csBox, flat(map), running ? fleet : null);
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('arghh:csview', () => {
      for (const [svg, args] of lastDraw) if (svg.isConnected && !svg.hasAttribute('hidden')) draw(svg, ...args);
    });
  }

  /**
   * The island's menu (edit its name and tag): right-click, press and hold on touch screens,
   * or the Context Menu key / Shift+F10 on a focused island.
   */
  function islandMenu(g, open) {
    g.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      // A touch long-press also fires contextmenu: our own hold handles that (and only while still).
      if (hold.recent && performance.now() - hold.recent < 1500) return;
      if (hold.timer) return;
      open();
    });
    g.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      cancelHold();
      hold.id = e.pointerId;
      hold.x = e.clientX;
      hold.y = e.clientY;
      hold.timer = setTimeout(() => {
        hold.timer = null;
        hold.recent = performance.now();
        open();
      }, HOLD_MS);
    });
    g.addEventListener('keydown', (e) => { if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) { e.preventDefault(); open(); } });
  }

  /**
   * The pending press and hold (one at a time). Its end is watched on the window, not on the island:
   * a tap often redraws the map (replacing the island's element) or captures the pointer elsewhere,
   * and then the island itself never hears the finger lift.
   */
  const HOLD_MS = 550;
  const HOLD_SLOP = 10; // px: moving further means a drag, not a hold
  const hold = { id: null, x: 0, y: 0, timer: null, recent: 0 };
  function cancelHold() {
    if (hold.timer) clearTimeout(hold.timer);
    hold.timer = null;
    hold.id = null;
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', (e) => {
      if (hold.timer && e.pointerId === hold.id && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > HOLD_SLOP) cancelHold();
    }, true);
    for (const ev of ['pointerup', 'pointercancel']) {
      window.addEventListener(ev, (e) => { if (e.pointerId === hold.id) cancelHold(); }, true);
    }
  }

  /**
   * A formula block: a box with its formula (cut with "…" if long; the whole formula is in its
   * label and tooltip), a treasure ring, and a ship when one is on any of its inner islands.
   */
  function drawBlock(svg, isl, opts, { ship, sunk, shipLayer, alphabet }) {
    const hw = halfW(isl);
    const formula = isl.formula || '';
    const broken = typeof Blocks !== 'undefined' && !!Blocks.build(isl, alphabet).error;
    const label = I18n.t(isl.treasure ? 'blocks.ariaTreasure' : 'blocks.aria', { formula: formula || '…' });
    const g = el('g', { class: 'island block', tabindex: 0, role: 'button', 'data-focus-key': `i:${isl.id}`, 'aria-label': label });
    if (opts.onIsland) g.addEventListener('pointerdown', (e) => opts.onIsland(isl.id, e));
    if (opts.onIslandKey) g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); opts.onIslandKey(isl.id, e); } });
    if (opts.onIslandMenu) islandMenu(g, () => opts.onIslandMenu(isl.id, (g.isConnected ? g : svg.querySelector(`[data-focus-key="i:${isl.id}"]`)) || g));
    g.appendChild(el('title', {}, formula || '…'));
    g.appendChild(T.block(isl.x, isl.y, hw, R, { treasure: !!isl.treasure, fleet: ship, selected: opts.selected === isl.id || !!opts.group?.has(isl.id), broken }));
    const pad = coarse() ? Math.max(12, FINGER - R) : 0;
    g.appendChild(el('rect', { x: isl.x - hw - pad, y: isl.y - R - pad, width: 2 * (hw + pad), height: 2 * (R + pad), fill: 'transparent', class: 'island-hit' }));
    // The formula: ᶜ as a raised c (the modifier letter is spaced too wide in most fonts).
    const max = Routing.blockChars(R);
    const chars = [...(formula || '…')];
    const shown = chars.length > max ? [...chars.slice(0, max - 1), '…'] : chars;
    const text = el('text', { x: isl.x - (isl.treasure ? 9 * Math.max(0.8, S) : 0), y: isl.y + 6, 'text-anchor': 'middle', class: 'block-formula', 'aria-hidden': 'true', style: `font-size:${Math.max(11, 16 * S)}px` });
    let run = '';
    const flush = () => { if (run) text.appendChild(el('tspan', {}, run)); run = ''; };
    for (const c of shown) {
      if (c === 'ᶜ') { flush(); text.appendChild(el('tspan', { 'baseline-shift': 'super', 'font-size': '0.7em' }, 'c')); } else run += c;
    }
    flush();
    g.appendChild(text);
    if (isl.treasure) g.appendChild(T.mark(isl.x + hw - 13 * Math.max(0.8, S), isl.y + 1, Math.max(6, 7 * S)));
    if (isl.fixed) g.appendChild(el('text', { x: isl.x - hw - 6, y: isl.y + R + 2, class: 'small', 'aria-hidden': 'true' }, '🔒'));
    svg.appendChild(g);
    const spot = shipSpot(isl);
    if (ship && !opts.noShips) {
      shipLayer.appendChild(T.ship(spot.x, spot.y));
    } else if (sunk) shipLayer.appendChild(T.bubbles(spot.x, spot.y + 6));
  }

  /** An island's name on one line, or two if it is long (split at a space near the middle). */
  function nameLines(name) {
    if ([...name].length <= 16) return [name];
    const mid = Math.floor(name.length / 2);
    const spaces = [...name.matchAll(/ /g)].map((m) => m.index);
    if (!spaces.length) return [name];
    const cut = spaces.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a));
    return [name.slice(0, cut), name.slice(cut + 1)];
  }

  const el2 = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e; };

  /** The map in words: where the voyage starts, where the treasure is, every route, and where the ships are. */
  function describe(map, fleet = []) {
    const t = I18n.t;
    const name = (id) => {
      const isl = map.islands.find((i) => i.id === outer(id));
      if (isl && isBlock(isl)) return I18n.t('blocks.aria', { formula: isl.formula || '…' });
      return isl?.name || id;
    };
    const lines = [];
    if (map.islands.some((i) => i.id === map.start)) lines.push(t('map.text.start', { island: name(map.start) }));
    const treasure = map.islands.filter((i) => i.treasure).map((i) => name(i.id));
    lines.push(treasure.length ? t('map.text.treasure', { islands: treasure.join(', ') }) : t('map.text.noTreasure'));
    for (const isl of map.islands) {
      const routes = map.routes.filter((r) => r.from === isl.id).map((r) => (typeof r.code === 'string'
        ? t('map.text.codeRoute', { code: r.code, to: name(r.to) }) : t('map.text.route', { color: I18n.color(r.color ?? null, true), to: name(r.to) })));
      lines.push(routes.length ? t('map.text.island', { island: name(isl.id), routes: routes.join('; ') }) : t('map.text.noRoutes', { island: name(isl.id) }));
    }
    if (fleet.length) lines.push(t('map.text.fleet', { islands: [...new Set(fleet.map(name))].join(', ') }));
    return lines;
  }

  // ---------------------------------------------------------------- animation

  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

  function tween(anim, ms, frame) {
    return new Promise((resolve) => {
      const t0 = performance.now();
      const tick = (now) => {
        if (anim.cancelled) return resolve(false);
        const t = Math.min(1, (now - t0) / ms);
        frame(ease(t));
        if (t < 1) requestAnimationFrame(tick);
        else resolve(true);
      };
      requestAnimationFrame(tick);
    });
  }

  /** A ship (with the squawking parrot on board, if any) that can be moved with .place(x, y). */
  function sailer(layer, hexColor) {
    const g = el('g', { class: 'anim-ship' });
    g.appendChild(T.ship(0, 0));
    if (hexColor) g.appendChild(T.parrot(-4, -24, hexColor));
    layer.appendChild(g);
    g.place = (x, y, extra = '') => g.setAttribute('transform', `translate(${x},${y}) ${extra}`);
    return g;
  }

  async function animate(svg, map, rec, opts = {}) {
    if (!rec || rec.color === null || reducedMotion()) return draw(svg, map, opts);
    const parrotHex = opts.parrots?.[rec.color]?.hex || '#64748b';
    const pos = new Map(map.islands.map((i) => [i.id, i]));

    // The map as it was before this parrot, without ships: the animation supplies them.
    draw(svg, map, { ...opts, fleet: rec.before, lastStep: null, noShips: true });
    const anim = { cancelled: false };
    svg.__anim = anim;
    const layer = el('g', { class: 'anim-layer', 'pointer-events': 'none' });
    svg.appendChild(layer);

    // 1. Every ship follows its route of the parrot's color (several from one island = clones).
    const movers = rec.moves.map((m) => {
      const path = svg.__routes?.get(routeKey(outer(m.from), outer(m.to), m.color));
      return { path, len: path ? path.getTotalLength() : 0, ship: sailer(layer, parrotHex) };
    });
    const sinkers = [...new Set(rec.sunk.map(outer))].filter((id) => pos.has(id)).map((id) => ({ at: shipSpot(pos.get(id)), ship: sailer(layer, parrotHex) }));
    const ok = await tween(anim, MOVE_MS, (t) => {
      for (const m of movers) {
        if (!m.path) continue;
        const p = m.path.getPointAtLength(t * m.len);
        m.ship.place(p.x, p.y - 6);
      }
      for (const s of sinkers) {
        s.ship.place(s.at.x, s.at.y + 14 * t, `rotate(${22 * t})`);
        s.ship.setAttribute('opacity', String(1 - t));
      }
    });
    if (!ok) return;
    for (const s of sinkers) layer.appendChild(T.bubbles(s.at.x, s.at.y + 6));

    // 2. Sea currents carry clones on, without a parrot.
    if (rec.currents.length) {
      const drifters = rec.currents.map((c) => {
        const path = svg.__routes?.get(routeKey(outer(c.from), outer(c.to), null));
        return { path, len: path ? path.getTotalLength() : 0, ship: sailer(layer, null) };
      });
      if (!(await tween(anim, DRIFT_MS, (t) => {
        for (const d of drifters) {
          if (!d.path) continue;
          const p = d.path.getPointAtLength(t * d.len);
          d.ship.place(p.x, p.y - 6);
        }
      }))) return;
    }
    svg.__anim = null;
    draw(svg, map, opts);
  }

  function point(svg, event) {
    const p = svg.createSVGPoint();
    p.x = event.clientX;
    p.y = event.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    return { x: q.x, y: q.y };
  }

  return { draw, animate, describe, point, cancelHold, RADIUS: 26, FINGER, GROUP_COLORS };
})();
