/*
 * Arrrtomata — an editable chart on an SVG: the tools (select & move, add island, draw route,
 * delete, and for designers lock), the parrot colors to draw with, dragging, route drawing with a
 * ghost line (tap the start island then the end island, or drag from one to the other; ending on
 * the start island makes a loop), and keyboard shortcuts. Every change goes through a MapEditor (editor.js).
 * Used by chart levels (build.js) and by the designer page (designer.js).
 *
 *   const canvas = ChartCanvas.create({
 *     svg, editor: () => mapEditor, alphabet: () => ['r', 'b'], allowCurrents: () => bool,
 *     tools: ['move', 'island', 'route', 'delete'],          // add 'lock' on the designer page
 *     boxes: { tools, colors, hint },                         // elements to render the tool bar into
 *     mapOptions: () => ({ fleet, lastStep, hasNote, ... }),  // extra MapView options
 *     onChange(result), onMoved(), onSelect(id), onRender(),
 *   });
 *   canvas.activate() / deactivate() / reset(color) / draw() / renderTools() / selected
 */
const ChartCanvas = (() => {
  function create(o) {
    const U = ArghUI;
    const { t } = U;
    const svg = o.svg;
    const tools = o.tools || ['move', 'island', 'route', 'delete'];
    const st = { active: false, tool: 'move', color: null, selected: null, routeFrom: null, pointer: null, drag: null, routeDrag: null };
    const ed = () => o.editor();
    const changed = (res) => o.onChange(res);
    const rerender = () => (o.onRender ? o.onRender() : draw());
    const select = (id) => {
      st.selected = id;
      if (o.onSelect) o.onSelect(id);
    };

    function draw() {
      const from = st.routeFrom && ed().island(st.routeFrom);
      const extra = o.mapOptions ? o.mapOptions() : {};
      const menu = extra.onIslandMenu;
      MapView.draw(svg, ed().map, {
        parrots: U.PARROTS,
        selected: st.selected,
        onIsland,
        onIslandKey,
        onRoute,
        ghost: from && st.pointer ? { from, to: st.pointer, color: st.color } : null,
        ...extra,
        // Opening an island's menu (a press and hold) cancels whatever that press started.
        ...(menu ? {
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
      const reach = MapView.RADIUS + (window.matchMedia?.('(pointer: coarse)').matches ? 12 : 0);
      let best = null;
      let bestD = Infinity;
      for (const isl of ed().map.islands) {
        const d = Math.hypot(isl.x - p.x, isl.y - p.y);
        if (d <= reach && d < bestD) (best = isl), (bestD = d);
      }
      return best ? best.id : null;
    }

    function onIsland(id, e) {
      e.stopPropagation();
      if (e.button > 0) return; // right-click: the island's rename menu, not a tool
      switch (st.tool) {
        case 'move':
          select(id);
          st.drag = { id, moved: false, x0: e.clientX, y0: e.clientY, slop: e.pointerType === 'mouse' ? 4 : 8 };
          svg.setPointerCapture(e.pointerId);
          rerender();
          break;
        case 'island':
          select(id);
          rerender();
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
      if (st.tool === 'move' || st.tool === 'island') {
        select(id);
        rerender();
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
      } else if (st.routeFrom) {
        st.routeFrom = null;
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
      if (d) {
        if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < d.slop) return;
        if (!d.moved) (ed().beginMove(), (d.moved = true), MapView.cancelHold());
        const p = MapView.point(svg, e);
        ed().moveIsland(d.id, p.x, p.y);
        draw();
      } else if (st.routeFrom) {
        st.pointer = MapView.point(svg, e);
        draw();
      }
    });
    svg.addEventListener('pointerup', (e) => {
      if (!st.active) return;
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
      if (ARROWS[e.key] && st.selected && st.tool === 'move' && svg.contains(e.target)) {
        e.preventDefault();
        const isl = ed().island(st.selected);
        ed().beginMove();
        ed().moveIsland(isl.id, isl.x + ARROWS[e.key][0], isl.y + ARROWS[e.key][1]);
        draw();
        if (o.onMoved) o.onMoved();
        return;
      }
      if (e.key === 'Escape' && st.routeFrom) (st.routeFrom = null), rerender();
      else if ((e.key === 'Delete' || e.key === 'Backspace') && st.selected) {
        const res = ed().removeIsland(st.selected);
        if (res.ok) select(null);
        changed(res);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey ? ed().redo() : ed().undo()) changed({ ok: true });
      }
    });

    /** The tool buttons, the colors (while drawing routes) and a hint line. */
    function renderTools() {
      const { boxes } = o;
      boxes.tools.replaceChildren(...tools.map((id) => U.button(t(`build.tool.${id}`), () => {
        st.tool = id;
        st.routeFrom = null;
        rerender();
      }, { pressed: st.tool === id })));
      const colors = [...o.alphabet(), ...(o.allowCurrents() ? [null] : [])];
      if (!colors.includes(st.color)) st.color = colors[0];
      boxes.colors.hidden = st.tool !== 'route';
      boxes.colors.replaceChildren(...colors.map((c) => U.parrotButton(c, () => { st.color = c; rerender(); }, true, st.color === c)));
      const color = I18n.color(st.color, true);
      boxes.hint.textContent = st.tool !== 'route' ? t(`build.hint.${st.tool}`)
        : st.routeFrom ? t('build.hint.routeEnd', { island: U.islandName(ed().map, st.routeFrom), color })
        : t('build.hint.routeStart', { color });
    }

    return {
      draw,
      renderTools,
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
      reset(color) { Object.assign(st, { tool: 'move', color, selected: null, routeFrom: null, pointer: null, drag: null, routeDrag: null }); },
      get selected() { return st.selected; },
      set selected(id) { st.selected = id; },
    };
  }

  return { create };
})();
