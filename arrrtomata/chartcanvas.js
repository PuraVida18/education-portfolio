/*
 * Arrrtomata — an editable chart on an SVG: the tools (select & move, add island, draw route,
 * delete, and for designers lock), the parrot colors to draw with, dragging, route drawing with a
 * ghost line (tap the start island then the end island, or drag from one to the other; ending on
 * the start island makes a loop), selecting several islands (shift + click, "Select several", or a
 * box dragged on the sea) to move, copy, paste or delete them together, and keyboard shortcuts. Every change goes through a MapEditor (editor.js).
 * Used by chart levels (build.js) and by the designer page (designer.js).
 *
 *   const canvas = ChartCanvas.create({
 *     svg, editor: () => mapEditor, alphabet: () => ['r', 'b'], allowCurrents: () => bool,
 *     tools: ['move', 'island', 'route', 'delete'],          // add 'lock' on the designer page
 *     boxes: { tools, colors, hint },                         // elements to render the tool bar into
 *     mapOptions: () => ({ fleet, lastStep, hasNote, ... }),  // extra MapView options
 *     shelf: () => [{ name, map, group: 'level' | 'solved' | 'saved', index }],  // maps to copy in
 *                                                     // (📋 Copy a map); also turns on 💾 Save as a map
 *     blocks: () => ({ allowed }) or null,                // formula blocks (blocks.js): adds 🧩 Add block;
 *                                                     // their formulas name the shelf's maps; allowed = Blocks.ops(...)
 *     onNote(text),                                       // a message that changes nothing on the map
 *     onChange(result), onMoved(), onSelect(id), onRender(),
 *   });
 *   canvas.activate() / deactivate() / reset(color) / draw() / renderTools() / selected
 */
const ChartCanvas = (() => {
  // What Copy took, shared by every chart on the page (so a group can be pasted into another one).
  let clipboard = null;

  function create(o) {
    const U = ArghUI;
    const { t } = U;
    const svg = o.svg;
    const baseTools = o.tools || ['move', 'island', 'route', 'delete'];
    // 🧩 Add block comes after 🏝 Add island, in charts whose level allows formula blocks.
    const toolList = () => {
      if (!o.blocks || !o.blocks()) return baseTools;
      const at = baseTools.indexOf('island') + 1;
      return [...baseTools.slice(0, at), 'block', ...baseTools.slice(at)];
    };
    const st = { active: false, tool: 'move', color: null, selected: null, routeFrom: null, pointer: null, drag: null, routeDrag: null,
      group: new Set(), multi: false, box: null, shelfOpen: false, saving: false, renaming: null, replace: null };
    const ed = () => o.editor();
    const changed = (res) => o.onChange(res);
    const rerender = () => (o.onRender ? o.onRender() : draw());
    const select = (id) => {
      st.selected = id;
      if (o.onSelect) o.onSelect(id);
    };
    /** The islands a group action works on: the selected group, or the one selected island. */
    const chosen = () => (st.group.size ? [...st.group] : st.selected ? [st.selected] : []);
    /** Select exactly these islands: one is an ordinary selection, more make a group. */
    function choose(ids) {
      const live = ids.filter((id) => ed().island(id));
      st.group = new Set(live.length > 1 ? live : []);
      select(live.length === 1 ? live[0] : null);
    }
    function copy() {
      const ids = chosen();
      if (ids.length) clipboard = ed().copyGroup(ids);
    }
    function paste() {
      if (!clipboard) return;
      const res = ed().pasteGroup(clipboard);
      if (res.ok) choose(res.ids);
      changed(res);
    }
    /** Paste a whole map from the shelf, made smaller if needed, in its own labeled frame. */
    function pasteFrom(entry) {
      const clip = MapEditor.fit(new MapEditor({ kind: 'nfa', map: entry.map }).copyGroup(entry.map.islands.map((i) => i.id)));
      const res = ed().pasteGroup(clip, undefined, undefined, { frame: entry.name });
      st.shelfOpen = false;
      if (res.ok) {
        st.tool = 'move';
        choose(res.ids);
        // A saved map, copied in to be changed: saving its islands again offers its own name.
        const frame = (ed().map.frames || []).find((f) => f.islands.join() === res.ids.join());
        if (frame && entry.group === 'saved') frame.saved = true;
        if (!res.message) res.message = t(entry.group === 'saved' ? 'shelf.pastedSaved' : 'shelf.pasted', { name: entry.name });
      }
      changed(res);
    }
    function saveChosen(name) {
      const ids = chosen();
      st.saving = false;
      if (!ids.length) return rerender();
      const label = name.trim() || t('shelf.defaultName', { n: U.savedMaps().length + 1 });
      const clip = ed().copyGroup(ids);
      // A saved map needs a start: the map's own start if it was chosen, else an island no route
      // in the selection leads into (the first one if every island has one).
      if (!clip.start) {
        const entered = new Set(clip.routes.filter((r) => r.from !== r.to).map((r) => r.to));
        clip.start = (clip.islands.find((i) => !entered.has(i.id)) || clip.islands[0]).id;
      }
      // The name is taken: ask before replacing that map (this is how a saved map is edited).
      const same = U.savedMaps().findIndex((s) => s.name === label);
      if (same >= 0) {
        st.replace = { index: same, label, clip };
        return rerender();
      }
      U.saveMap(label, clip);
      note(t('shelf.savedNote', { name: label }));
    }
    const note = (text) => (o.onNote ? o.onNote(text) : rerender());
    /** The name to offer when saving: a copied-in saved map's own name, if exactly its islands are chosen. */
    function suggestedName() {
      const ids = chosen().slice().sort().join();
      const f = (ed().map.frames || []).find((x) => x.saved && x.islands.slice().sort().join() === ids);
      return f ? f.label : '';
    }
    function renameSaved(index, name) {
      const label = name.trim();
      st.renaming = null;
      if (!label || label === U.savedMaps()[index]?.name) return rerender();
      if (U.savedMaps().some((s, i) => i !== index && s.name === label)) return note(t('shelf.nameTaken', { name: label }));
      U.renameMap(index, label);
      note(t('shelf.renamedNote', { name: label }));
    }
    /** A small name field: Enter keeps it, Escape (or Cancel) leaves it. */
    function nameForm(value, placeholder, onOk, onCancel, okText) {
      const form = U.htmlEl('div', { class: 'buttons group-actions' });
      const input = U.htmlEl('input', { type: 'text', class: 'shelf-name-input', maxlength: '40', placeholder, 'aria-label': t('shelf.nameLabel') });
      input.value = value;
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') (e.preventDefault(), onOk(input.value));
        else if (e.key === 'Escape') (e.stopPropagation(), onCancel());
      });
      form.append(input, U.button(okText, () => onOk(input.value), { primary: true, cls: 'small-btn' }), U.button(t('shelf.cancel'), onCancel, { cls: 'small-btn' }));
      setTimeout(() => (input.focus(), input.select()), 0);
      return form;
    }
    /** A picture's frame around the map's islands (with room for the start arrow, loops and names), in the picture's shape. */
    function thumbBox(map) {
      const xs = map.islands.map((i) => i.x), ys = map.islands.map((i) => i.y);
      let x0 = Math.min(...xs) - 85, x1 = Math.max(...xs) + 50, y0 = Math.min(...ys) - 60, y1 = Math.max(...ys) + 55;
      const ratio = 640 / 380, w = x1 - x0, h = y1 - y0;
      if (w / h < ratio) { const d = (h * ratio - w) / 2; x0 -= d; x1 += d; } else { const d = (w / ratio - h) / 2; y0 -= d; y1 += d; }
      return `${x0} ${y0} ${x1 - x0} ${y1 - y0}`;
    }
    /** The maps on the shelf, with a small picture of each, grouped by where they come from. */
    function shelfPanel(entries) {
      const panel = U.htmlEl('div', { class: 'shelf-panel', role: 'group', 'aria-label': t('shelf.title') });
      panel.appendChild(U.htmlEl('p', { class: 'shelf-title' }, t('shelf.title')));
      entries.forEach((entry, k) => {
        const g = entry.group || 'level';
        if (!k || (entries[k - 1].group || 'level') !== g) panel.appendChild(U.htmlEl('p', { class: 'muted small-text shelf-group' }, t(`shelf.group.${g}`)));
        const card = U.htmlEl('div', { class: 'shelf-card' });
        const pick = U.htmlEl('button', { type: 'button', class: 'shelf-pick' });
        const thumb = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        thumb.id = `${svg.id || 'chart'}-shelf-${k}`;
        thumb.setAttribute('viewBox', '0 0 640 380');
        thumb.setAttribute('class', 'shelf-thumb');
        thumb.setAttribute('aria-hidden', 'true');
        MapView.draw(thumb, entry.map, { parrots: U.PARROTS, fleet: [], noShips: true });
        thumb.setAttribute('viewBox', thumbBox(entry.map));
        pick.append(thumb, U.htmlEl('span', { class: 'shelf-name' }, entry.name));
        pick.onclick = () => pasteFrom(entry);
        card.appendChild(pick);
        if (g === 'saved') {
          const forget = U.button('✕', () => { U.forgetMap(entry.index); rerender(); }, { cls: 'small-btn shelf-forget' });
          forget.title = t('shelf.forget', { name: entry.name });
          forget.setAttribute('aria-label', forget.title);
          const rename = U.button('✎', () => { st.renaming = entry.index; rerender(); }, { cls: 'small-btn shelf-rename' });
          rename.title = t('shelf.rename', { name: entry.name });
          rename.setAttribute('aria-label', rename.title);
          card.append(rename, forget);
        }
        panel.appendChild(card);
        // Renaming: the name field on its own line under the cards.
        if (g === 'saved' && st.renaming === entry.index) {
          const form = nameForm(entry.name, entry.name, (v) => renameSaved(entry.index, v), () => { st.renaming = null; rerender(); }, t('shelf.renameButton'));
          form.classList.add('shelf-rename-form');
          panel.appendChild(form);
        }
      });
      return panel;
    }

    function removeChosen() {
      const ids = chosen();
      if (!ids.length) return;
      const res = ids.length > 1 ? ed().removeIslands(ids) : ed().removeIsland(ids[0]);
      if (res.ok) choose([]);
      changed(res);
    }

    /** The maps a block's formula may name: the block's own, then the shelf's, each under its atom name. */
    function blockMaps(block) {
      const alphabet = o.alphabet();
      const out = Object.entries(block.maps || {}).map(([name, map]) => ({ name, map }));
      for (const entry of o.shelf ? o.shelf() : []) {
        const name = Blocks.atomName(entry.name, alphabet, []);
        const same = out.find((m) => m.name === name);
        if (same) same.map = entry.map; // the shelf has the newest copy
        else out.push({ name: Blocks.atomName(entry.name, alphabet, out.map((m) => m.name)), map: entry.map });
      }
      return out;
    }
    /** Open the formula editor of a block, next to it. */
    function editFormula(id) {
      const block = ed().island(id);
      if (!Blocks.isBlock(block) || !o.blocks || !o.blocks()) return;
      const anchor = svg.querySelector(`[data-focus-key="i:${id}"]`) || svg;
      BlockEdit.open(anchor, {
        formula: block.formula, alphabet: o.alphabet(), maps: blockMaps(block), allowed: o.blocks().allowed,
        onSave: (formula, maps) => changed(ed().setFormula(id, formula, maps)),
      });
    }

    /** A block's menu: its formula, a look inside, opening it up, its treasure. */
    function blockMenu(id) {
      const block = ed().island(id);
      const anchor = svg.querySelector(`[data-focus-key="i:${id}"]`) || svg;
      const built = Blocks.build(block, o.alphabet());
      const items = [];
      if (o.blocks && o.blocks()) items.push({ label: t('blocks.editButton'), action: () => editFormula(id) });
      if (!built.error) {
        items.push({ label: t('blocks.menu.peek'), action: () => peekInside(id) });
        items.push({ label: t('blocks.menu.open'), action: () => openUp(id) });
      }
      items.push({ label: t(block.treasure ? 'blocks.menu.treasureOff' : 'blocks.menu.treasureOn'), action: () => changed(ed().setTreasure(id, !block.treasure)) });
      BlockEdit.menu(anchor, items);
    }
    /** The block's smallest map, with the ships of the voyage on its islands. */
    function peekInside(id) {
      const block = ed().island(id);
      const built = Blocks.build(block, o.alphabet());
      if (built.error) return;
      const fleet = ((o.mapOptions ? o.mapOptions() : {}).fleet || []).filter((f) => Blocks.outer(f) === id).map((f) => String(f).slice(id.length + 1));
      BlockEdit.peek(svg.querySelector(`[data-focus-key="i:${id}"]`) || svg, { formula: block.formula, map: built.map, fleet });
    }
    /** Open the block up into its islands: they end up selected. */
    function openUp(id) {
      const formula = ed().island(id).formula;
      const res = ed().openBlock(id);
      if (res.ok) {
        st.tool = 'move';
        choose(res.ids);
        res.message = t('blocks.opened', { formula });
      }
      changed(res);
    }

    function draw() {
      const from = st.routeFrom && ed().island(st.routeFrom);
      const extra = o.mapOptions ? o.mapOptions() : {};
      // Right-click (or press and hold) on a block opens its menu; on an island, the level's menu.
      const menu = (id, element) => {
        if (Blocks.isBlock(ed().island(id))) blockMenu(id);
        else if (extra.onIslandMenu) extra.onIslandMenu(id, element);
      };
      MapView.draw(svg, ed().map, {
        parrots: U.PARROTS,
        selected: st.selected,
        onIsland,
        onIslandKey,
        onRoute,
        group: st.group,
        box: st.box,
        ghost: from && st.pointer ? { from, to: st.pointer, color: st.color } : null,
        ...extra,
        // Opening an island's menu (a press and hold) cancels whatever that press started.
        ...(extra.onIslandMenu || ed().map.islands.some(Blocks.isBlock) ? {
          onIslandMenu: (id, element) => {
            const pending = st.routeFrom || st.drag;
            Object.assign(st, { drag: null, routeDrag: null, routeFrom: null, pointer: null });
            if (pending) draw();
            menu(id, (element.isConnected ? element : svg.querySelector(`[data-focus-key="i:${id}"]`)) || element);
          },
        } : {}),
      });
    }

    /** The island under a point of the map (within its click target), or null. */
    function islandAt(p) {
      const R = Routing.radius(ed().map); // islands shrink on crowded maps; a finger's target doesn't
      const reach = window.matchMedia?.('(pointer: coarse)').matches ? Math.max(R + 12, MapView.FINGER) : R;
      let best = null;
      let bestD = Infinity;
      for (const isl of ed().map.islands) {
        // A block is a box: the distance is from its edge (0 inside).
        const hw = Routing.isBlock(isl) ? Routing.blockHalf(isl, R) : 0;
        const d = Math.hypot(Math.max(0, Math.abs(isl.x - p.x) - hw), isl.y - p.y);
        if (d <= reach && d < bestD) (best = isl), (bestD = d);
      }
      return best ? best.id : null;
    }

    function onIsland(id, e) {
      e.stopPropagation();
      if (e.button > 0) return; // right-click: the island's rename menu, not a tool
      switch (st.tool) {
        case 'move': {
          if (e.shiftKey || st.multi) {
            // Add the island to the selection, or take it out.
            const ids = new Set(chosen());
            if (ids.has(id)) ids.delete(id);
            else ids.add(id);
            choose([...ids]);
            rerender();
            break;
          }
          if (!st.group.has(id)) choose([id]);
          const p = MapView.point(svg, e);
          st.drag = { id, ids: st.group.size ? [...st.group] : null, moved: false, x0: e.clientX, y0: e.clientY, px: p.x, py: p.y, slop: e.pointerType === 'mouse' ? 4 : 8 };
          if (e.pointerId !== undefined) svg.setPointerCapture(e.pointerId);
          rerender();
          break;
        }
        case 'island':
          select(id);
          rerender();
          break;
        case 'block':
          select(id);
          rerender();
          if (Blocks.isBlock(ed().island(id))) editFormula(id);
          break;
        case 'route':
          if (!st.routeFrom) {
            // Start a route: finish it by tapping the end island, or by dragging there and letting go.
            st.routeFrom = id;
            select(id);
            st.pointer = MapView.point(svg, e);
            if (e.pointerId !== undefined) {
              st.routeDrag = { pointerId: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false, slop: e.pointerType === 'mouse' ? 4 : 8 };
              svg.setPointerCapture(e.pointerId);
            }
            rerender();
          } else {
            const from = st.routeFrom;
            st.routeFrom = null;
            changed(ed().addRoute(from, id, st.color));
          }
          break;
        case 'delete': {
          if (st.group.has(id)) { removeChosen(); break; } // a selected group goes as a whole
          const res = ed().removeIsland(id);
          if (res.ok && st.selected === id) select(null);
          changed(res);
          break;
        }
        case 'lock':
          changed(ed().setFixed(id, !ed().island(id).fixed));
          break;
        default:
      }
    }

    /** Enter or Space on a focused island: the same as a click with the current tool (no dragging). */
    function onIslandKey(id) {
      if (st.tool === 'move' || st.tool === 'island' || st.tool === 'block') {
        select(id);
        rerender();
        if (st.tool === 'block') editFormula(id);
      } else if (st.tool === 'route') {
        if (!st.routeFrom) {
          st.routeFrom = id;
          select(id);
          st.pointer = null;
          rerender();
        } else {
          const from = st.routeFrom;
          st.routeFrom = null;
          changed(ed().addRoute(from, id, st.color));
        }
      } else onIsland(id, { stopPropagation() {}, clientX: 0, clientY: 0 });
    }

    /** A free spot for an island added from the keyboard. */
    function freeSpot() {
      const taken = ed().map.islands;
      for (let y = 80; y <= 320; y += 80) {
        for (let x = 90; x <= 560; x += 80) {
          if (taken.every((i) => Math.hypot(i.x - x, i.y - y) >= 95)) return { x, y };
        }
      }
      return { x: 320, y: 190 };
    }

    function onRoute(index, e) {
      if (e.button > 0) return;
      if (st.tool === 'delete') {
        e.stopPropagation();
        changed(ed().removeRoute(index));
      } else if (st.tool === 'lock') {
        e.stopPropagation();
        changed(ed().setRouteFixed(index, !ed().map.routes[index].fixed));
      }
    }

    svg.addEventListener('pointerdown', (e) => {
      if (!st.active || e.button > 0) return;
      if (st.tool === 'island') {
        const p = MapView.point(svg, e);
        const res = ed().addIsland(p.x, p.y);
        select(res.id);
        changed(res);
      } else if (st.tool === 'block') {
        // A new block, then straight to its formula.
        const p = MapView.point(svg, e);
        const res = ed().addBlock(p.x, p.y);
        select(res.id);
        changed(res);
        editFormula(res.id);
      } else if (st.routeFrom) {
        st.routeFrom = null;
        rerender();
      } else if (st.tool === 'move') {
        // On the open sea: drag a box to select the islands inside it (adding to the selection
        // with shift or "Select several"); a plain click clears the selection.
        const p = MapView.point(svg, e);
        const add = e.shiftKey || st.multi;
        st.box = { x0: p.x, y0: p.y, x1: p.x, y1: p.y, add, before: add ? chosen() : [], pointerId: e.pointerId };
        if (e.pointerId !== undefined) svg.setPointerCapture(e.pointerId);
        if (!add && (st.selected || st.group.size)) choose([]);
        rerender();
      } else if (st.selected) {
        select(null);
        rerender();
      }
    });
    svg.addEventListener('pointermove', (e) => {
      if (!st.active) return;
      const d = st.drag;
      const rd = st.routeDrag;
      if (rd && e.pointerId === rd.pointerId && !rd.moved && Math.hypot(e.clientX - rd.x0, e.clientY - rd.y0) >= rd.slop) {
        rd.moved = true;
        MapView.cancelHold(); // a drag, not a press and hold
      }
      if (st.box) {
        const p = MapView.point(svg, e);
        Object.assign(st.box, { x1: p.x, y1: p.y });
        draw();
      } else if (d) {
        if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < d.slop) return;
        if (!d.moved) (ed().beginMove(), (d.moved = true), MapView.cancelHold());
        const p = MapView.point(svg, e);
        if (d.ids) {
          // The whole group follows the pointer (stopping at the map's edge).
          const m = ed().moveIslands(d.ids, p.x - d.px, p.y - d.py);
          d.px += m.dx;
          d.py += m.dy;
        } else ed().moveIsland(d.id, p.x, p.y);
        draw();
      } else if (st.routeFrom) {
        st.pointer = MapView.point(svg, e);
        draw();
      }
    });
    svg.addEventListener('pointerup', (e) => {
      if (!st.active) return;
      if (st.box) {
        const b = st.box;
        st.box = null;
        const [x0, x1] = [Math.min(b.x0, b.x1), Math.max(b.x0, b.x1)], [y0, y1] = [Math.min(b.y0, b.y1), Math.max(b.y0, b.y1)];
        if (x1 - x0 >= 6 || y1 - y0 >= 6) {
          const inside = ed().map.islands.filter((i) => i.x >= x0 && i.x <= x1 && i.y >= y0 && i.y <= y1).map((i) => i.id);
          choose([...new Set([...b.before, ...inside])]);
        }
        rerender();
        return;
      }
      const rd = st.routeDrag;
      if (rd && e.pointerId === rd.pointerId) {
        st.routeDrag = null;
        // A tap leaves the route waiting for its end island; a drag ends where the finger lifts.
        if (rd.moved && st.routeFrom) {
          const from = st.routeFrom;
          const to = islandAt(MapView.point(svg, e));
          st.routeFrom = null;
          st.pointer = null;
          if (to) changed(ed().addRoute(from, to, st.color));
          else rerender(); // let go on the open sea: no route
        }
        return;
      }
      if (!st.drag) return;
      const moved = st.drag.moved;
      st.drag = null;
      if (moved && o.onMoved) o.onMoved(); // moving never changes which voyages win
    });
    svg.addEventListener('pointercancel', (e) => {
      if (!st.active) return;
      if (st.box) (st.box = null), rerender();
      if (st.routeDrag && e.pointerId === st.routeDrag.pointerId) {
        Object.assign(st, { routeDrag: null, routeFrom: null, pointer: null });
        rerender();
      }
    });
    svg.addEventListener('keydown', (e) => {
      // Enter on the chart itself (not on an island) with the add-island tool: add one in a free spot.
      if (!st.active || e.target !== svg || st.tool !== 'island' || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      const p = freeSpot();
      const res = ed().addIsland(p.x, p.y);
      select(res.id);
      changed(res);
    });
    const ARROWS = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
    document.addEventListener('keydown', (e) => {
      if (!st.active || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      const here = svg.contains(e.target) || e.target === document.body;
      if (ARROWS[e.key] && chosen().length && st.tool === 'move' && svg.contains(e.target)) {
        e.preventDefault();
        ed().beginMove();
        ed().moveIslands(chosen(), ARROWS[e.key][0], ARROWS[e.key][1]);
        draw();
        if (o.onMoved) o.onMoved();
        return;
      }
      const mod = e.metaKey || e.ctrlKey;
      if (e.key === 'Escape' && st.routeFrom) (st.routeFrom = null), rerender();
      else if (e.key === 'Escape' && st.group.size) choose([]), rerender();
      else if ((e.key === 'Delete' || e.key === 'Backspace') && chosen().length) removeChosen();
      else if (mod && here && e.key.toLowerCase() === 'c' && chosen().length) (e.preventDefault(), copy(), rerender());
      else if (mod && here && e.key.toLowerCase() === 'v' && clipboard) (e.preventDefault(), paste());
      else if (mod && here && e.key.toLowerCase() === 'a' && st.tool === 'move') (e.preventDefault(), choose(ed().map.islands.map((i) => i.id)), rerender());
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey ? ed().redo() : ed().undo()) changed({ ok: true });
      }
    });

    /** The tool buttons, the colors (while drawing routes) and a hint line. */
    function renderTools() {
      const { boxes } = o;
      boxes.tools.replaceChildren(...toolList().map((id) => U.button(t(`build.tool.${id}`), () => {
        st.tool = id;
        st.routeFrom = null;
        rerender();
      }, { pressed: st.tool === id })));
      // Selecting several islands: the toggle (for touch screens, where there is no shift key) and
      // what can be done with the selection.
      if (st.tool === 'move') {
        const n = chosen().length;
        const row = U.htmlEl('div', { class: 'buttons group-actions' });
        row.append(U.button(t('build.multi'), () => { st.multi = !st.multi; rerender(); }, { pressed: st.multi, cls: 'small-btn' }));
        if (st.group.size) row.append(U.htmlEl('span', { class: 'muted small-text' }, t('build.group.count', { n })));
        if (n) row.append(U.button(t('build.group.copy'), () => { copy(); rerender(); }, { cls: 'small-btn' }));
        if (clipboard) row.append(U.button(t('build.group.paste', { n: clipboard.islands.length }), paste, { cls: 'small-btn' }));
        if (st.group.size) row.append(U.button(t('build.group.delete'), removeChosen, { cls: 'small-btn' }));
        if (o.shelf && n) row.append(U.button(t('shelf.save'), () => { st.saving = !st.saving; st.shelfOpen = false; rerender(); }, { pressed: st.saving, cls: 'small-btn' }));
        boxes.tools.append(row);
        if (st.saving && n) {
          // Name the map, then save it (Enter saves, Escape cancels). A copied-in saved map offers its own name.
          boxes.tools.append(nameForm(suggestedName(), t('shelf.defaultName', { n: U.savedMaps().length + 1 }),
            saveChosen, () => { st.saving = false; rerender(); }, t('shelf.saveButton')));
        }
      }
      if (st.replace) {
        // Saving under a name already used: replace that saved map (this is how one is edited)?
        const { index, label, clip } = st.replace;
        const row = U.htmlEl('div', { class: 'buttons group-actions shelf-replace', role: 'alert' });
        row.append(U.htmlEl('span', { class: 'small-text' }, t('shelf.replaceAsk', { name: label })),
          U.button(t('shelf.replaceButton'), () => { st.replace = null; U.replaceMap(index, clip); note(t('shelf.replacedNote', { name: label })); }, { primary: true, cls: 'small-btn' }),
          U.button(t('shelf.cancel'), () => { st.replace = null; st.saving = true; rerender(); }, { cls: 'small-btn' }));
        boxes.tools.append(row);
      }
      const shelf = o.shelf ? o.shelf() : [];
      if (shelf.length) {
        const row = U.htmlEl('div', { class: 'buttons group-actions' });
        row.append(U.button(t('shelf.copy'), () => { st.shelfOpen = !st.shelfOpen; st.saving = false; rerender(); }, { pressed: st.shelfOpen, cls: 'small-btn' }));
        boxes.tools.append(row);
        if (st.shelfOpen) boxes.tools.append(shelfPanel(shelf));
      }
      const colors = [...o.alphabet(), ...(o.allowCurrents() ? [null] : [])];
      if (!colors.includes(st.color)) st.color = colors[0];
      // The colors are always shown: choosing one also picks the "Draw route" tool.
      boxes.colors.hidden = false;
      boxes.colors.replaceChildren(...colors.map((c) => U.parrotButton(c, () => {
        if (st.tool !== 'route') (st.tool = 'route', st.routeFrom = null);
        st.color = c;
        rerender();
      }, true, st.tool === 'route' && st.color === c)));
      const color = I18n.color(st.color, true);
      boxes.hint.textContent = st.tool !== 'route' ? t(`build.hint.${st.tool}`)
        : st.routeFrom ? t('build.hint.routeEnd', { island: U.islandName(ed().map, st.routeFrom), color })
        : t('build.hint.routeStart', { color });
    }

    return {
      draw,
      renderTools,
      editFormula,
      closeBlock(id) {
        const res = ed().closeBlock(id);
        if (res.ok) choose([res.id]);
        changed(res);
      },
      activate() {
        st.active = true;
        svg.classList.add('editing');
        svg.setAttribute('tabindex', '0');
        svg.setAttribute('aria-label', t('map.editAria'));
      },
      deactivate() {
        st.active = false;
        st.drag = null;
        st.routeDrag = null;
        svg.classList.remove('editing');
        svg.removeAttribute('tabindex');
        svg.setAttribute('aria-label', t('map.aria'));
      },
      reset(color) { Object.assign(st, { tool: 'move', color, selected: null, routeFrom: null, pointer: null, drag: null, routeDrag: null, group: new Set(), multi: false, box: null, shelfOpen: false, saving: false, renaming: null, replace: null }); },
      get selected() { return st.selected; },
      set selected(id) { st.selected = id; },
    };
  }

  return { create };
})();
