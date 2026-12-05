/*
 * Arrrtomata — the chapter map (home screen) and the concept-card dialog.
 * Chapters are islands on a voyage route; the Captain's Academy sits below the main voyage.
 * Placeholder look: Phase 5 (art) replaces the drawing, not the logic.
 */
const HomeScreen = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const NS = 'http://www.w3.org/2000/svg';
  const levelById = (id) => ArghLevels.LEVELS.find((l) => l.id === id);

  function svgEl(tag, attrs = {}, text) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    return e;
  }

  /** Number shown on a chapter's island: 1, 2, … on the main voyage; A1, A2, … in the Academy; ★ for your own levels. */
  function badge(chapter) {
    if (chapter.track === 'custom') return '★';
    const same = ArghChapters.filter((c) => c.track === chapter.track);
    const n = same.indexOf(chapter) + 1;
    return chapter.track === 'main' ? String(n) : `A${n}`;
  }

  /** Draw the chapter map. options: { status, selected, onSelect(chapterId) } */
  function drawMap(svg, { status, selected, onSelect }) {
    svg.replaceChildren();
    svg.appendChild(ArghTheme.sea(svg, 900, 380));
    svg.appendChild(ArghTheme.compass(862, 50));
    const main = ArghChapters.filter((c) => c.track === 'main');
    const byId = (id) => ArghChapters.find((c) => c.id === id);

    svg.appendChild(svgEl('text', { x: 20, y: 28, class: 'track-label' }, t('home.main')));
    svg.appendChild(svgEl('text', { x: 20, y: 250, class: 'track-label' }, t('home.academy')));

    // The main voyage route, then dotted paths down to the Academy.
    const d = main.map((c, i) => {
      if (i === 0) return `M${c.x},${c.y}`;
      const p = main[i - 1];
      return `Q${(p.x + c.x) / 2},${(p.y + c.y) / 2 + (i % 2 ? -50 : 50)} ${c.x},${c.y}`;
    }).join(' ');
    svg.appendChild(svgEl('path', { d, class: 'voyage-route' }));
    for (const c of ArghChapters.filter((x) => x.track === 'academy')) {
      const p = byId(c.unlockAfter);
      svg.appendChild(svgEl('path', { d: `M${p.x},${p.y} L${c.x},${c.y}`, class: 'academy-route' }));
    }

    for (const ch of ArghChapters.filter((c) => !c.hidden)) {
      const s = status.get(ch.id);
      const cls = ['chapter-isle', ch.track, s.complete ? 'complete' : s.unlocked ? 'open' : 'locked', selected === ch.id ? 'selected' : ''].join(' ');
      const g = svgEl('g', { class: cls, tabindex: 0, role: 'button', 'aria-label': t(`chapter.${ch.id}.title`) });
      g.addEventListener('click', () => onSelect(ch.id));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(ch.id); } });
      const look = s.complete ? 'complete' : s.unlocked ? 'open' : 'locked';
      g.appendChild(ArghTheme.chapterIsle(ch.x, ch.y, ch.id, look, ch.track === 'academy'));
      g.appendChild(svgEl('circle', { cx: ch.x, cy: ch.y, r: 40, class: 'chapter-ring' }));
      g.appendChild(svgEl('text', { x: ch.x, y: ch.y + 6, 'text-anchor': 'middle', class: 'chapter-num' }, badge(ch)));
      g.appendChild(svgEl('text', { x: ch.x, y: ch.y + 52, 'text-anchor': 'middle', class: 'chapter-title' }, t(`chapter.${ch.id}.title`)));
      const sub = !s.unlocked ? '🔒' : s.comingSoon ? t('home.comingSoon') : `${s.done}/${s.total}${s.complete ? ' ✓' : ''}`;
      g.appendChild(svgEl('text', { x: ch.x, y: ch.y + 68, 'text-anchor': 'middle', class: 'chapter-sub' }, sub));
      svg.appendChild(g);
    }
    // On narrow screens the map scrolls sideways: bring the selected chapter into view.
    const wrap = svg.parentElement;
    const sel = byId(selected);
    if (sel && wrap && wrap.scrollWidth > wrap.clientWidth) {
      wrap.scrollLeft = Math.max(0, (sel.x / 900) * wrap.scrollWidth - wrap.clientWidth / 2);
    }
  }

  /**
   * The start box at the top of the chapter map: one big button to the next level to play
   * ("Start the voyage" before any level is solved, then "Continue"), so a newcomer knows where to go.
   */
  function renderStart(box, next, { onPlay }) {
    if (!next) {
      box.replaceChildren(U.htmlEl('p', { class: 'start-note' }, t('home.allDone')));
      return;
    }
    const title = t(`level.${next.levelId}.title`);
    const go = U.button(next.started ? t('home.continue', { level: title }) : t('home.start', { level: title }), () => onPlay(next.levelId), { primary: true, cls: 'start-btn' });
    box.replaceChildren(go, U.htmlEl('p', { class: 'start-note' }, t(next.started ? 'home.continueNote' : 'home.startNote')));
  }

  /** The panel under the map for the selected chapter. */
  function renderDetail(box, chapterId, { status, onPlay, onConcept }) {
    const ch = ArghChapters.find((c) => c.id === chapterId);
    const s = status.get(chapterId);
    const parts = [
      U.htmlEl('h2', {}, `${badge(ch)}. ${t(`chapter.${ch.id}.title`)}`),
      U.htmlEl('p', { class: 'story' }, t(`chapter.${ch.id}.story`)),
    ];
    if (ch.track === 'academy') parts.push(U.htmlEl('p', { class: 'muted small-text' }, t('home.academyNote')));
    if (!s.unlocked) {
      const after = ArghChapters.find((c) => c.id === ch.unlockAfter);
      parts.push(U.htmlEl('p', { class: 'locked-note' }, t('home.locked', { chapter: t(`chapter.${after.id}.title`) })));
    } else if (s.comingSoon) {
      parts.push(U.htmlEl('p', { class: 'locked-note' }, t('home.comingSoon')));
    } else {
      parts.push(U.htmlEl('p', { class: 'muted' }, t('home.progress', { done: s.done, total: s.total })));
      parts.push(U.button(t('home.concept'), () => onConcept(ch.id)));
      const list = U.htmlEl('ol', { class: 'level-list' });
      const nextId = ch.levels.find((l) => U.progress(l) === null); // the chapter's next level to play
      for (const id of ch.levels) {
        const lv = levelById(id);
        const p = U.progress(id);
        const rules = lv.goal.type === 'sail' && (lv.goal.rules || lv.goal.wordPattern);
        const kind = t(rules ? 'home.levelRules' : { sail: 'home.levelSail', build: 'home.levelChart', regex: 'home.levelCode', predict: 'home.levelPredict', differ: 'home.levelDiffer', merge: 'home.levelMerge', impossible: 'home.levelImpossible' }[lv.goal.type]);
        const mark = p === null ? '' : lv.goal.type === 'build' && p > 0 ? ` ${'★'.repeat(p)}` : ' ✓';
        const li = U.htmlEl('li');
        const isNext = id === nextId;
        const b = U.button(`${isNext ? '▶ ' : ''}${t(`level.${id}.title`)}${mark}`, () => onPlay(id), { cls: 'level-btn', primary: isNext });
        li.append(b);
        if (isNext) li.appendChild(U.htmlEl('span', { class: 'next-tag' }, t('home.next')));
        li.appendChild(U.htmlEl('span', { class: 'level-kind' }, `${kind} · ${lv.kind.toUpperCase()}`));
        list.appendChild(li);
      }
      parts.push(list);
    }
    box.replaceChildren(...parts);
  }

  /**
   * "Your levels": make a level (designer), open a level file, play or share your levels, and share
   * several as a practice set (a link or a file). `notice` is a message to show (e.g. after an import).
   */
  function renderCustom(box, { onPlay, notice, onChange }) {
    const entries = CustomLevels.list();
    const head = U.htmlEl('div', { class: 'custom-head' });
    head.append(U.htmlEl('h2', {}, t('custom.title')), U.htmlEl('p', { class: 'muted small-text' }, t('custom.intro')));
    const actions = U.htmlEl('div', { class: 'buttons' });
    const create = U.htmlEl('a', { class: 'button-link', href: 'designer.html' }, t('custom.create'));
    const file = U.htmlEl('input', { type: 'file', accept: '.json,application/json', hidden: '' });
    file.onchange = async () => {
      const f = file.files[0];
      if (!f) return;
      try {
        const pack = JSON.parse(await f.text());
        const { rejected } = CustomLevels.clean(pack);
        const ids = CustomLevels.importPack(pack, 'shared');
        onChange(t('custom.imported', { n: ids.length }) + (rejected.length ? ` ${t('custom.rejected', { n: rejected.length })}` : ''));
      } catch (e) {
        onChange(t('custom.badFile'));
      }
    };
    actions.append(create, U.button(t('custom.open'), () => file.click()), file);
    head.appendChild(actions);
    const parts = [head];
    if (notice) parts.push(U.htmlEl('p', { class: 'status win', 'aria-live': 'polite' }, notice));
    if (!entries.length) parts.push(U.htmlEl('p', { class: 'muted' }, t('custom.empty')));
    else {
      const list = U.htmlEl('ul', { class: 'custom-list' });
      const picked = new Set();
      const shareBox = U.htmlEl('div', { class: 'share-box' });
      const showLink = (url) => {
        const input = U.htmlEl('input', { type: 'text', readonly: '', value: url, class: 'share-link', 'aria-label': t('custom.linkAria') });
        shareBox.replaceChildren(U.htmlEl('p', { class: 'muted small-text' }, t('custom.linkReady')), input);
        input.select();
        navigator.clipboard?.writeText(url).catch(() => {});
      };
      for (const e of entries) {
        const lv = e.level;
        const p = U.progress(lv.id);
        const li = U.htmlEl('li');
        const pick = U.htmlEl('input', { type: 'checkbox', 'aria-label': t('custom.pickAria') });
        pick.onchange = () => { if (pick.checked) picked.add(e.id); else picked.delete(e.id); };
        const title = I18n.opt(`level.${lv.id}.title`, lv.id) + (p === null ? '' : lv.goal.type === 'build' && p > 0 ? ` ${'★'.repeat(p)}` : ' ✓');
        const kind = t({ sail: 'home.levelSail', build: 'home.levelChart', regex: 'home.levelCode', predict: 'home.levelPredict', differ: 'home.levelDiffer', merge: 'home.levelMerge', impossible: 'home.levelImpossible' }[lv.goal.type]);
        const row = U.htmlEl('div', { class: 'buttons custom-actions' });
        row.append(
          U.button(t('custom.play'), () => onPlay(lv.id), { primary: true }),
          U.button(t('custom.link'), async () => showLink(await CustomLevels.link(CustomLevels.packOf([e.id], title)))),
          U.button(t('custom.file'), () => CustomLevels.download(CustomLevels.packOf([e.id], title), title)),
          U.button(t('custom.delete'), () => { if (confirm(t('custom.deleteConfirm', { title }))) { CustomLevels.remove(e.id); onChange(); } }),
        );
        li.append(pick, U.htmlEl('span', { class: 'custom-title' }, title), U.htmlEl('span', { class: 'level-kind' }, `${kind} · ${lv.kind.toUpperCase()}${e.source === 'shared' ? ` · ${t('custom.shared')}` : ''}`), row);
        list.appendChild(li);
      }
      const setTitle = U.htmlEl('input', { type: 'text', placeholder: t('custom.setTitle'), class: 'set-title', 'aria-label': t('custom.setTitle') });
      const setRow = U.htmlEl('div', { class: 'buttons' });
      const chosen = () => [...picked];
      setRow.append(
        setTitle,
        U.button(t('custom.setLink'), async () => { if (!picked.size) return shareBox.replaceChildren(U.htmlEl('p', { class: 'muted' }, t('custom.pickFirst'))); showLink(await CustomLevels.link(CustomLevels.packOf(chosen(), setTitle.value))); }),
        U.button(t('custom.setFile'), () => { if (!picked.size) return shareBox.replaceChildren(U.htmlEl('p', { class: 'muted' }, t('custom.pickFirst'))); CustomLevels.download(CustomLevels.packOf(chosen(), setTitle.value), setTitle.value || 'practice-set'); }),
      );
      parts.push(list, U.htmlEl('h3', { class: 'panel-heading' }, t('custom.setHeading')), U.htmlEl('p', { class: 'muted small-text' }, t('custom.setHelp')), setRow, shareBox);
    }
    box.replaceChildren(...parts);
  }

  /** Open the concept card of a chapter in the dialog. */
  function showConcept(chapterId) {
    const dlg = $('concept');
    const k = (part) => `chapter.${chapterId}.${part}`;
    const body = [
      U.htmlEl('p', { class: 'concept-chapter' }, t(k('title'))),
      U.htmlEl('h2', {}, t(k('conceptTitle'))),
      ...[].concat(t(k('concept'))).map((p) => U.htmlEl('p', {}, p)),
    ];
    const cs = U.htmlEl('div', { class: 'concept-cs' });
    cs.appendChild(U.htmlEl('h3', {}, t('concept.inCs')));
    for (const p of [].concat(t(k('cs')))) cs.appendChild(U.htmlEl('p', {}, p));
    body.push(cs);
    const opener = document.activeElement;
    dlg.addEventListener('close', () => { if (opener && document.contains(opener)) opener.focus(); }, { once: true });
    const close = U.button(t('concept.close'), () => dlg.close(), { primary: true });
    $('concept-body').replaceChildren(...body, close);
    if (!dlg.open) dlg.showModal();
    close.focus();
  }

  /**
   * The "How to play" card for a level type (sail, predict, build, differ, regex, merge): which
   * buttons to press, in what order. Lines depend on the level's map, so the card never mentions
   * something the level doesn't have (e.g. "lost at sea" on a map where it can't happen).
   */
  function showHowTo(type, level) {
    const dlg = $('concept');
    // Button names are filled in from their own strings, so the card always matches the screen.
    const L = {
      anchor: t('sail.anchor'), undo: t('sail.undo'), restart: t('sail.restart'), whole: t('sail.modeWhole'), setSail: t('sail.setSail'),
      lock: t('predict.lock'), island: t('build.tool.island'), route: t('build.tool.route'), move: t('build.tool.move'), del: t('build.tool.delete'),
      test: t('test.title'), check: t('build.check'), current: t('parrot.current'), differSail: t('differ.sail'), mapA: t('differ.chartA'),
      mapB: t('differ.chartB'), compare: t('code.compare'), codeCheck: t('code.check'), merge: t('merge.button'),
    };
    const steps = U.htmlEl('ol', { class: 'howto-steps' });
    const item = (text) => { const li = U.htmlEl('li', {}, text); steps.appendChild(li); return li; };
    if (type === 'predict') {
      item(t('howto.predict.read'));
      if ((level.goal.ask || (level.kind === 'nfa' ? 'fleet' : 'outcome')) === 'fleet') item(t('howto.predict.fleet', L));
      else {
        const li = item(t('howto.predict.outcome'));
        const options = U.htmlEl('ul', { class: 'howto-options' });
        for (const o of PredictMode.choices(level.map)) {
          const row = U.htmlEl('li');
          row.append(U.htmlEl('strong', {}, t(`predict.choice.${o}`)), `: ${t(`howto.option.${o}`)}`);
          options.appendChild(row);
        }
        li.appendChild(options);
      }
      item(t('howto.predict.watch'));
    } else {
      for (const s of [].concat(t(`howto.${type}`, L))) item(s);
      if (type === 'build' && level.kind === 'nfa') item(t('howto.buildClones', L));
    }
    const opener = document.activeElement;
    dlg.addEventListener('close', () => { if (opener && document.contains(opener)) opener.focus(); }, { once: true });
    const close = U.button(t('concept.close'), () => dlg.close(), { primary: true });
    $('concept-body').replaceChildren(
      U.htmlEl('p', { class: 'concept-chapter' }, t('level.howto')),
      U.htmlEl('h2', {}, t(`designer.type.${type}`)),
      steps,
      U.htmlEl('p', { class: 'muted small-text' }, t('howto.rename')),
      close,
    );
    if (!dlg.open) dlg.showModal();
    close.focus();
  }

  return { drawMap, renderStart, renderDetail, renderCustom, showConcept, showHowTo, badge };
})();
