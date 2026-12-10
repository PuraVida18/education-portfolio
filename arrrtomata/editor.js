/*
 * Arrrtomata — editing a map (pure, no DOM).
 *
 * A MapEditor holds the player's map for a build level and every change they can make to it,
 * with undo/redo. Parts of the level's starting map marked `fixed: true` (islands or routes)
 * can't be deleted or changed, only moved around (islands), so a level can hand the player a
 * partly drawn chart.
 *
 * Each change returns { ok, message }. message explains a refusal, or a side effect worth saying
 * (for example a DFA route that replaced an older one).
 */
const MapEditor = (() => {
  const A = typeof Automaton !== 'undefined' ? Automaton : require('./automaton.js');
  const T = typeof I18n !== 'undefined' ? I18n : require('./i18n.js');
  const B = typeof Blocks !== 'undefined' ? Blocks : require('./blocks.js');

  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const ok = (message = '') => ({ ok: true, message });
  const no = (message) => ({ ok: false, message });
  const clampX = (x) => Math.round(Math.min(615, Math.max(25, x)));
  const clampY = (y) => Math.round(Math.min(345, Math.max(30, y)));
  const sameRoute = (r, from, to, color) => r.from === from && r.to === to && (r.color ?? null) === color;

  class MapEditor {
    /**
     * level: { kind, map } (the starting map). saved: an earlier map of the player's, if any.
     * options.designer: the level designer's editor. Fixed parts can be changed (they are what the
     * designer is deciding), notes go to the island's clue (`note`), and setFixed is available.
     */
    constructor(level, saved = null, { designer = false } = {}) {
      this.designer = designer;
      this.kind = level.kind || 'nfa';
      this.start = A.clone(level.map);
      this.map = A.clone(saved || level.map);
      this.history = [];
      this.future = [];
    }

    // -- history

    snapshot() {
      this.history.push(JSON.stringify(this.map));
      if (this.history.length > 200) this.history.shift();
      this.future = [];
    }
    /** Call once before a drag, so the whole drag is one undo step. */
    beginMove() { this.snapshot(); }
    get canUndo() { return this.history.length > 0; }
    get canRedo() { return this.future.length > 0; }
    undo() {
      if (!this.canUndo) return false;
      this.future.push(JSON.stringify(this.map));
      this.map = JSON.parse(this.history.pop());
      return true;
    }
    redo() {
      if (!this.canRedo) return false;
      this.history.push(JSON.stringify(this.map));
      this.map = JSON.parse(this.future.pop());
      return true;
    }
    /** Back to the level's starting map (undoable). */
    resetToStart() {
      this.snapshot();
      this.map = A.clone(this.start);
      return ok();
    }

    // -- lookups

    island(id) { return this.map.islands.find((i) => i.id === id); }
    /** Is this island or route locked for this editor? (Never for the designer.) */
    locked(part) { return !this.designer && !!part.fixed; }
    name(id) { const isl = this.island(id); return isl ? isl.name || isl.id : id; }
    nextId() {
      const used = new Set(this.map.islands.map((i) => i.id));
      for (let n = 0; ; n++) {
        const id = LETTERS[n % 26] + (n >= 26 ? Math.floor(n / 26) : '');
        if (!used.has(id)) return id;
      }
    }

    // -- islands

    addIsland(x, y) {
      this.snapshot();
      const id = this.nextId();
      this.map.islands.push({ id, name: id, x: clampX(x), y: clampY(y), treasure: false });
      if (!this.island(this.map.start)) this.map.start = id; // first island becomes the harbor
      return { ...ok(), id };
    }

    /**
     * Add a formula block (blocks.js): a box whose language is a formula over whole maps. It starts
     * with no formula and its treasure on (the block's words count, until it is switched off).
     */
    addBlock(x, y, formula = '', maps = {}) {
      this.snapshot();
      const id = this.nextId();
      this.map.islands.push({ id, name: id, x: clampX(x), y: clampY(y), treasure: true, formula, maps: A.clone(maps) });
      if (!this.island(this.map.start)) this.map.start = id;
      return { ...ok(), id };
    }

    /** A block's new formula, with a copy of each map it names. */
    setFormula(id, formula, maps = {}) {
      const isl = this.island(id);
      if (!B.isBlock(isl)) return no(T.t('editor.noIsland'));
      if (this.locked(isl)) return no(T.t('editor.fixedRemove', { island: isl.name || isl.id }));
      if (isl.formula === formula && JSON.stringify(isl.maps || {}) === JSON.stringify(maps)) return ok();
      this.snapshot();
      isl.formula = formula;
      isl.maps = A.clone(maps);
      return ok();
    }

    /**
     * Open a block up into its islands (its smallest map, without the sink island), as one undo
     * step: placed near the block in a free spot, in a frame labeled with the formula. Routes and
     * currents into the block now go to its start, and currents out of it leave from its treasure
     * islands. From then on they are ordinary islands: every kind of route is allowed.
     * Returns { ok, message, ids }.
     */
    openBlock(id) {
      const block = this.island(id);
      if (!B.isBlock(block)) return no(T.t('editor.noIsland'));
      if (this.locked(block)) return no(T.t('editor.fixedRemove', { island: block.name || block.id }));
      const built = B.build(block, this.map.alphabet);
      if (built.error) return no(T.t('blocks.cantOpen'));
      const outside = this.map.routes.filter((r) => r.from === id || r.to === id);
      const opened = { block: A.clone(block), outside: A.clone(outside), wasStart: this.map.start === id };
      this.snapshot();
      this.map.islands = this.map.islands.filter((i) => i !== block);
      this.map.routes = this.map.routes.filter((r) => r.from !== id && r.to !== id);
      this.dropFromFrames(new Set([id]));
      // The inner map, made to fit and centered on the block, then moved to the nearest free spot.
      const fitted = MapEditor.fit({ alphabet: this.map.alphabet, islands: built.map.islands.map((s) => ({ ...s })), routes: [] });
      const cx = fitted.islands.reduce((a, s) => a + s.x, 0) / fitted.islands.length, cy = fitted.islands.reduce((a, s) => a + s.y, 0) / fitted.islands.length;
      fitted.islands.forEach((s) => { s.x += block.x - cx; s.y += block.y - cy; });
      const { dx, dy } = this.freeShift(fitted.islands, 90, { framed: true });
      const newId = new Map();
      for (const s of fitted.islands) {
        const nid = this.nextId();
        newId.set(s.id, nid);
        this.map.islands.push({ id: nid, name: nid, x: clampX(s.x + dx), y: clampY(s.y + dy), treasure: !!block.treasure && !!s.treasure });
      }
      const start = newId.get(built.map.start);
      const treasures = built.map.islands.filter((s) => s.treasure).map((s) => newId.get(s.id));
      for (const r of built.map.routes) this.map.routes.push({ from: newId.get(r.from), to: newId.get(r.to), color: r.color });
      for (const r of outside) {
        const to = r.to === id ? start : r.to;
        if (r.from !== id) this.map.routes.push({ ...r, to });
        else for (const from of treasures) this.map.routes.push({ from, to, color: null });
      }
      if (opened.wasStart) this.map.start = start;
      const ids = [...newId.values()];
      opened.sig = this.groupSig(ids);
      this.map.frames = [...(this.map.frames || []), { label: block.formula, islands: ids, opened }];
      return { ...ok(), ids };
    }

    /** What a group of islands is, apart from where it sits: names, treasure, routes touching it, the start. */
    groupSig(ids) {
      const set = new Set(ids);
      const routes = this.map.routes.filter((r) => set.has(r.from) || set.has(r.to)).map((r) => `${r.from}>${r.to}:${r.color ?? '~'}`).sort();
      return JSON.stringify([ids.map((i) => { const isl = this.island(i); return isl ? [isl.name, !!isl.treasure] : null; }), routes, ids.indexOf(this.map.start)]);
    }

    /** The opened-up block an island belongs to (its frame), if any. */
    openedFrame(id) { return (this.map.frames || []).find((f) => f.opened && f.islands.includes(id)) || null; }
    /** Can that group still close back into its block (nothing in it has changed but its place)? */
    canClose(id) { const f = this.openedFrame(id); return !!f && f.islands.length && this.groupSig(f.islands) === f.opened.sig; }

    /** Close an opened-up block again (only while its islands are unchanged), as one undo step. */
    closeBlock(id) {
      const f = this.openedFrame(id);
      if (!f) return no(T.t('editor.noIsland'));
      if (!this.canClose(id)) return no(T.t('blocks.cantClose'));
      const set = new Set(f.islands);
      const group = this.map.islands.filter((i) => set.has(i.id));
      this.snapshot();
      const block = { ...A.clone(f.opened.block),
        x: clampX(group.reduce((a, i) => a + i.x, 0) / group.length), y: clampY(group.reduce((a, i) => a + i.y, 0) / group.length) };
      this.map.islands = [...this.map.islands.filter((i) => !set.has(i.id)), block];
      this.map.routes = [...this.map.routes.filter((r) => !set.has(r.from) && !set.has(r.to)), ...A.clone(f.opened.outside)];
      if (f.opened.wasStart || set.has(this.map.start)) this.map.start = block.id;
      this.map.frames = this.map.frames.filter((x) => x !== f);
      if (!this.map.frames.length) delete this.map.frames;
      return { ...ok(), id: block.id };
    }

    /** Move without a history entry (call beginMove() when the drag starts). */
    moveIsland(id, x, y) {
      const isl = this.island(id);
      if (!isl) return no(T.t('editor.noIsland'));
      isl.x = clampX(x);
      isl.y = clampY(y);
      return ok();
    }

    removeIsland(id) {
      const isl = this.island(id);
      if (!isl) return no(T.t('editor.noIsland'));
      if (this.locked(isl)) return no(T.t('editor.fixedRemove', { island: isl.name || isl.id }));
      if (this.map.start === id && this.map.islands.length > 1) return no(T.t('editor.harborRemove'));
      this.snapshot();
      this.map.islands = this.map.islands.filter((i) => i.id !== id);
      this.map.routes = this.map.routes.filter((r) => r.from !== id && r.to !== id);
      this.dropFromFrames(new Set([id]));
      if (!this.map.islands.length) this.map.start = null;
      return ok();
    }

    /** Take removed islands out of the map's frames; a frame left empty goes too. */
    dropFromFrames(gone) {
      if (!this.map.frames) return;
      this.map.frames = this.map.frames.map((f) => ({ ...f, islands: f.islands.filter((id) => !gone.has(id)) })).filter((f) => f.islands.length);
      if (!this.map.frames.length) delete this.map.frames;
    }

    // -- groups of islands (review notes F051, F074/F075: reusing maps)

    /**
     * Move several islands together by (dx, dy), without a history entry (call beginMove() when the
     * drag starts). The move is cut short at the map's edge so the group keeps its shape.
     * Returns the move actually made: { dx, dy }.
     */
    moveIslands(ids, dx, dy) {
      const isl = ids.map((id) => this.island(id)).filter(Boolean);
      if (!isl.length) return { dx: 0, dy: 0 };
      const xs = isl.map((i) => i.x), ys = isl.map((i) => i.y);
      dx = Math.round(Math.min(clampX(615) - Math.max(...xs), Math.max(clampX(25) - Math.min(...xs), dx)));
      dy = Math.round(Math.min(clampY(345) - Math.max(...ys), Math.max(clampY(30) - Math.min(...ys), dy)));
      for (const i of isl) (i.x += dx), (i.y += dy);
      return { dx, dy };
    }

    /** Remove several islands (and their routes) as one undo step; nothing is removed if one can't be. */
    removeIslands(ids) {
      const gone = new Set(ids.filter((id) => this.island(id)));
      if (!gone.size) return no(T.t('editor.noIsland'));
      const fixed = [...gone].map((id) => this.island(id)).find((isl) => this.locked(isl));
      if (fixed) return no(T.t('editor.fixedRemove', { island: fixed.name || fixed.id }));
      if (gone.has(this.map.start) && gone.size < this.map.islands.length) return no(T.t('editor.harborRemove'));
      this.snapshot();
      this.map.islands = this.map.islands.filter((i) => !gone.has(i.id));
      this.map.routes = this.map.routes.filter((r) => !gone.has(r.from) && !gone.has(r.to));
      this.dropFromFrames(gone);
      if (!this.map.islands.length) this.map.start = null;
      return ok();
    }

    /**
     * A copy of some islands and the routes between them, to paste later (into this map or another):
     * { alphabet, start (if it is one of them), islands: [{ id, name, x, y, treasure }], routes }.
     */
    copyGroup(ids) {
      const keep = new Set(ids.filter((id) => this.island(id)));
      return {
        alphabet: [...this.map.alphabet],
        start: keep.has(this.map.start) ? this.map.start : null,
        islands: this.map.islands.filter((i) => keep.has(i.id)).map(({ id, name, x, y, treasure, formula, maps }) => ({
          id, name: name ?? id, x, y, treasure: !!treasure, ...(B.isBlock({ formula }) ? { formula, maps: A.clone(maps || {}) } : {}) })),
        routes: this.map.routes.filter((r) => keep.has(r.from) && keep.has(r.to)).map(({ from, to, color, code }) => ({ from, to, color: color ?? null, ...(code ? { code } : {}) })),
      };
    }

    /**
     * Paste a copied group (copyGroup) as new islands, as one undo step: shifted by (dx, dy), or,
     * without them, at the free spot nearest to where the copy came from (freeShift).
     * A name already on the map gets a ′. Its start becomes the map's start only if
     * the map has none. Routes this map can't hold (a current or a second route of one color in a
     * DFA, a parrot it doesn't have) are left out, and the message says so. With `frame` (a whole
     * map copied from the shelf), the new islands get a labeled dashed frame. Returns { ok, message, ids }.
     */
    pasteGroup(clip, dx, dy, { frame = null } = {}) {
      if (!clip || !clip.islands || !clip.islands.length) return no(T.t('editor.noIsland'));
      if (dx === undefined) ({ dx, dy } = this.freeShift(clip.islands, 90, { framed: frame !== null }));
      this.snapshot();
      const names = new Set(this.map.islands.map((i) => i.name ?? i.id));
      const newId = new Map();
      for (const isl of clip.islands) {
        const id = this.nextId();
        newId.set(isl.id, id);
        let name = isl.name ?? isl.id;
        while (name && names.has(name)) name += '′';
        names.add(name);
        this.map.islands.push({ id, name, x: clampX(isl.x), y: clampY(isl.y), treasure: !!isl.treasure,
          ...(B.isBlock(isl) ? { formula: isl.formula, maps: A.clone(isl.maps || {}) } : {}) });
      }
      const ids = [...newId.values()];
      this.moveIslands(ids, dx, dy);
      let skipped = 0;
      for (const r of clip.routes || []) {
        const from = newId.get(r.from), to = newId.get(r.to);
        const color = r.color ?? null;
        const clash = this.kind === 'dfa' && (color === null || this.map.routes.some((x) => x.from === from && x.color === color));
        if (!from || !to || clash || (color !== null && !this.map.alphabet.includes(color))) { skipped++; continue; }
        this.map.routes.push({ from, to, color, ...(r.code ? { code: r.code } : {}) });
      }
      if (!this.island(this.map.start) && clip.start && newId.has(clip.start)) this.map.start = newId.get(clip.start);
      if (!this.island(this.map.start)) this.map.start = ids[0];
      if (frame) this.map.frames = [...(this.map.frames || []), { label: frame, islands: ids }];
      return { ...ok(skipped ? T.t('editor.pasteSkipped', { n: skipped }) : ''), ids };
    }

    /**
     * A copied group made smaller if it is too big to sit beside other islands: its positions are
     * scaled toward its top left corner so it fits in maxW × maxH, but never so much that two of
     * its islands come closer than minGap (when they were that far apart).
     */
    static fit(clip, { maxW = 380, maxH = 230, minGap = 80 } = {}) {
      const isl = clip.islands;
      if (isl.length < 2) return clip;
      const xs = isl.map((i) => i.x), ys = isl.map((i) => i.y);
      const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
      const [w, h] = [Math.max(...xs) - x0, Math.max(...ys) - y0];
      let s = Math.min(1, w ? maxW / w : 1, h ? maxH / h : 1);
      let closest = Infinity;
      for (const a of isl) for (const b of isl) if (a !== b) closest = Math.min(closest, Math.hypot(a.x - b.x, a.y - b.y));
      if (closest * s < minGap) s = Math.min(1, minGap / closest);
      if (s === 1) return clip;
      return { ...clip, islands: isl.map((i) => ({ ...i, x: Math.round(x0 + (i.x - x0) * s), y: Math.round(y0 + (i.y - y0) * s) })) };
    }

    /**
     * Where islands at these positions can go: the shift (dx, dy) to the nearest spot, scanning
     * the map in steps, where they are at least `gap` from every island and their box (the frame
     * MapView draws around a group, when `framed`) stays on the map, holds none of the map's
     * islands and meets no other frame. If there is no such spot, the one farthest from the
     * map's islands.
     */
    freeShift(islands, gap = 90, { framed = false } = {}) {
      const xs = islands.map((i) => i.x), ys = islands.map((i) => i.y);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      // A group's box: its frame (as MapView draws it), or just its islands.
      const box = (a, b, c, d) => (framed ? [a - 48, b + 48, c - 60, d + 56] : [a - 30, b + 30, c - 30, d + 30]);
      const pos = new Map(this.map.islands.map((i) => [i.id, i]));
      const frames = (this.map.frames || []).map((f) => f.islands.map((id) => pos.get(id)).filter(Boolean)).filter((g) => g.length)
        .map((g) => [Math.min(...g.map((i) => i.x)) - 48, Math.max(...g.map((i) => i.x)) + 48, Math.min(...g.map((i) => i.y)) - 60, Math.max(...g.map((i) => i.y)) + 56]);
      const meets = (a, b) => a[0] < b[1] + 8 && b[0] < a[1] + 8 && a[2] < b[3] + 8 && b[2] < a[3] + 8;
      let best = null, fallback = null;
      for (let left = 25; left + (x1 - x0) <= 615; left += 15) {
        for (let top = 30; top + (y1 - y0) <= 345; top += 15) {
          const dx = left - x0, dy = top - y0;
          // How close the copy comes to the map's islands (no more than `gap` counts).
          let room = gap;
          for (const p of islands) for (const q of this.map.islands) room = Math.min(room, Math.hypot(p.x + dx - q.x, p.y + dy - q.y));
          const near = (s) => Math.hypot(dx, dy) < Math.hypot(s.dx, s.dy);
          if (!fallback || room > fallback.room || (room === fallback.room && near(fallback))) fallback = { dx, dy, room };
          const b = box(x0 + dx, x1 + dx, y0 + dy, y1 + dy);
          const fits = room >= gap && b[0] >= 0 && b[1] <= 640 && b[2] >= 0 && b[3] <= 380
            && !this.map.islands.some((q) => q.x > b[0] - 30 && q.x < b[1] + 30 && q.y > b[2] - 30 && q.y < b[3] + 30)
            && !frames.some((f) => meets(f, b));
          if (fits && (!best || near(best))) best = { dx, dy };
        }
      }
      const pick = best || fallback;
      return pick ? { dx: pick.dx, dy: pick.dy } : { dx: 30, dy: 30 };
    }

    setStart(id) {
      if (!this.island(id)) return no(T.t('editor.noIsland'));
      const current = this.island(this.map.start);
      if (current && this.locked(current) && current.id !== id) return no(T.t('editor.fixedHarbor', { island: current.name || current.id }));
      this.snapshot();
      this.map.start = id;
      return ok();
    }

    setTreasure(id, treasure) {
      const isl = this.island(id);
      if (!isl) return no(T.t('editor.noIsland'));
      this.snapshot(); // treasure is never locked: it isn't a restriction on what a map can be
      isl.treasure = !!treasure;
      return ok();
    }

    rename(id, name) {
      const isl = this.island(id);
      if (!isl) return no(T.t('editor.noIsland'));
      this.snapshot(); // names are only text, so even locked islands can be renamed
      isl.name = String(name).trim() || isl.id;
      return ok();
    }

    /** A note on an island: the player's own (playerNote), or for the designer the island's clue (note). */
    setNote(id, text) {
      const isl = this.island(id);
      if (!isl) return no(T.t('editor.noIsland'));
      this.snapshot();
      const field = this.designer ? 'note' : 'playerNote';
      if (text) isl[field] = String(text);
      else delete isl[field];
      return ok();
    }

    // -- designer only

    /** Lock or unlock an island (players can't change locked parts). */
    setFixed(id, fixed) {
      const isl = this.island(id);
      if (!isl || !this.designer) return no(T.t('editor.noIsland'));
      this.snapshot();
      if (fixed) isl.fixed = true;
      else delete isl.fixed;
      return ok();
    }

    setRouteFixed(index, fixed) {
      const r = this.map.routes[index];
      if (!r || !this.designer) return no(T.t('editor.noRoute'));
      this.snapshot();
      if (fixed) r.fixed = true;
      else delete r.fixed;
      return ok();
    }

    /** Change the parrot colors; routes of removed colors are removed too. */
    setAlphabet(colors) {
      if (!this.designer || !colors.length) return no(T.t('editor.noParrot', { c: '' }));
      this.snapshot();
      this.map.alphabet = [...colors];
      this.map.routes = this.map.routes.filter((r) => r.color === null || colors.includes(r.color));
      return ok();
    }

    /** Change the rules (DFA / NFA) new routes are checked against. */
    setKind(kind) {
      this.kind = kind;
      return ok();
    }

    // -- routes

    /** color null = sea current (NFA maps only). In a DFA a new route replaces one of the same color. */
    addRoute(from, to, color) {
      if (!this.island(from) || !this.island(to)) return no(T.t('editor.routeEnds'));
      // Gluing rules (notes §9): only sea currents leave a block, from its treasure islands.
      if (color !== null && B.isBlock(this.island(from))) return no(T.t('blocks.onlyCurrentsOut'));
      if (color === null && this.kind === 'dfa') return no(T.t('editor.noCurrentDfa'));
      if (color !== null && !this.map.alphabet.includes(color)) return no(T.t('editor.noParrot', { c: color }));
      if (this.map.routes.some((r) => sameRoute(r, from, to, color))) return no(T.t('editor.duplicate'));
      let message = '';
      let replaced = -1;
      if (this.kind === 'dfa') {
        replaced = this.map.routes.findIndex((r) => r.from === from && r.color === color);
        if (replaced >= 0) {
          const old = this.map.routes[replaced];
          if (this.locked(old)) return no(T.t('editor.fixedSameColor', { island: this.name(from), color: T.color(color, true) }));
          message = T.t('editor.replaced', { color: T.color(color, true), from: this.name(from), to: this.name(old.to) });
        }
      }
      this.snapshot();
      if (replaced >= 0) this.map.routes.splice(replaced, 1);
      this.map.routes.push({ from, to, color });
      return ok(message);
    }

    removeRoute(index) {
      const r = this.map.routes[index];
      if (!r) return no(T.t('editor.noRoute'));
      if (this.locked(r)) return no(T.t('editor.fixedRoute'));
      this.snapshot();
      this.map.routes.splice(index, 1);
      return ok();
    }

    // -- output

    /** The map to check: editor-only fields removed, and blocks opened up into islands (Blocks.flatten). */
    toMap() {
      const m = A.clone(this.map);
      for (const isl of m.islands) delete isl.playerNote;
      return B.flatten(m);
    }
  }

  return MapEditor;
})();

if (typeof module !== 'undefined') module.exports = MapEditor;
