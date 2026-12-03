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
      if (!this.map.islands.length) this.map.start = null;
      return ok();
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

    /** The map to check: editor-only fields removed. */
    toMap() {
      const m = A.clone(this.map);
      for (const isl of m.islands) delete isl.playerNote;
      return m;
    }
  }

  return MapEditor;
})();

if (typeof module !== 'undefined') module.exports = MapEditor;
