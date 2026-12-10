/*
 * Arrrtomata — the chapter map (home screen) and the concept-card dialog.
 * Chapters are islands on one voyage route; each chapter's card lists its levels and its
 * Captain's Academy challenges.
 * Placeholder look: Phase 5 (art) replaces the drawing, not the logic.
 */
const HomeScreen = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const NS = 'http://www.w3.org/2000/svg';
  const levelById = (id) => ArghLevels.LEVELS.find((l) => l.id === id);

  // ---------------------------------------------------------------- the class notes
  // Loaded by play.js (Notes.load); null until they arrive, or if they can't be loaded.
  let notes = null;
  const setNotes = (n) => { notes = n; };
  /** "#dfa" in the notes' text → a link to that section of the notes page. */
  const notesHref = (h) => (h.startsWith('#') ? `notes.html${h}` : h);
  /** Inline Markdown pieces from the notes, as nodes to append. */
  const csNodes = (pieces) => [...NotesMd.toDom([{ t: 'p', c: pieces }], { link: notesHref })[0].childNodes];
  const notesLink = (anchor, label = t('cs.readMore')) => U.htmlEl('a', { class: 'notes-link', href: notesHref(`#${anchor}`) }, label);
  const chapterNotes = (id) => (notes && notes.game.chapters[id]) || null;

  function svgEl(tag, attrs = {}, text) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    return e;
  }

  /** Number shown on a chapter's island: 1, 2, … on the voyage; ★ for your own levels. */
  function badge(chapter) {
    if (chapter.track !== 'main') return '★';
    return String(ArghChapters.filter((c) => c.track === 'main').indexOf(chapter) + 1);
  }

  /** A chapter title in one line, or two (split at the space nearest the middle) when it is long. */
  function titleLines(title, max = 16) {
    if (title.length <= max || !title.includes(' ')) return [title];
    let best = -1;
    for (let i = title.indexOf(' '); i >= 0; i = title.indexOf(' ', i + 1)) if (best < 0 || Math.abs(i - title.length / 2) < Math.abs(best - title.length / 2)) best = i;
    return [title.slice(0, best), title.slice(best + 1)];
  }

  /** Room above the chapters (in map units) for the "Play" callout over the top row. */
  const TOP = 44;

  /**
   * Draw the chapter map. options: { status, selected, onSelect(chapterId), next, onNext(next), isNew(chapterId) }.
   * `next` (Campaign.nextLevel: a level, or a chapter's quiz) gets a ship, a pulsing ring and a
   * "▶ Play" callout over its chapter.
   */
  function drawMap(rootSvg, { status, selected, onSelect, next = null, onNext = () => {}, isNew = () => false }) {
    rootSvg.replaceChildren();
    rootSvg.appendChild(ArghTheme.sea(rootSvg, 900, 380 + TOP));
    // Everything else is drawn in the chapters' own 900 × 380 box, shifted down to leave the top free.
    const svg = svgEl('g', { transform: `translate(0,${TOP})` });
    rootSvg.appendChild(svg);
    svg.appendChild(ArghTheme.compass(450, 196));
    const main = ArghChapters.filter((c) => c.track === 'main');
    const byId = (id) => ArghChapters.find((c) => c.id === id);

    svg.appendChild(svgEl('text', { x: 20, y: 22 - TOP, class: 'track-label' }, t('home.main')));

    // The voyage route: waves along each row, and a wide turn where it changes rows.
    const d = main.map((c, i) => {
      if (i === 0) return `M${c.x},${c.y}`;
      const p = main[i - 1];
      if (p.y !== c.y) return `Q${p.x + 70},${(p.y + c.y) / 2} ${c.x},${c.y}`;
      return `Q${(p.x + c.x) / 2},${(p.y + c.y) / 2 + (i % 2 ? -40 : 40)} ${c.x},${c.y}`;
    }).join(' ');
    svg.appendChild(svgEl('path', { d, class: 'voyage-route' }));

    for (const ch of ArghChapters.filter((c) => !c.hidden)) {
      const s = status.get(ch.id);
      const cls = ['chapter-isle', ch.track, s.complete ? 'complete' : s.unlocked ? 'open' : 'locked', selected === ch.id ? 'selected' : ''].join(' ');
      const g = svgEl('g', { class: cls, tabindex: 0, role: 'button', 'aria-label': t(`chapter.${ch.id}.title`) });
      g.addEventListener('click', () => onSelect(ch.id));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(ch.id); } });
      const look = s.complete ? 'complete' : s.unlocked ? 'open' : 'locked';
      g.appendChild(ArghTheme.chapterIsle(ch.x, ch.y, ch.id, look, false));
      g.appendChild(svgEl('circle', { cx: ch.x, cy: ch.y, r: 40, class: 'chapter-ring' }));
      g.appendChild(svgEl('text', { x: ch.x, y: ch.y + 6, 'text-anchor': 'middle', class: 'chapter-num' }, badge(ch)));
      // Islands sit close together: a long title takes two lines.
      const lines = titleLines(t(`chapter.${ch.id}.title`));
      const title = svgEl('text', { x: ch.x, y: ch.y + 52, 'text-anchor': 'middle', class: 'chapter-title' });
      lines.forEach((line, k) => title.appendChild(svgEl('tspan', { x: ch.x, dy: k ? 16 : 0 }, line)));
      g.appendChild(title);
      // Three separate counts (F027): main levels, the Academy, and a passed quiz.
      const sub = !s.unlocked ? '🔒' : s.comingSoon ? t('home.comingSoon')
        : `${s.done}/${s.total}${s.complete ? ' ✓' : ''}${s.challengesTotal ? ` · ⚓ ${s.challengesDone}/${s.challengesTotal}` : ''}${s.quizPassed ? ' · 🎓 ✓' : ''}`;
      g.appendChild(svgEl('text', { x: ch.x, y: ch.y + 52 + 16 * lines.length, 'text-anchor': 'middle', class: 'chapter-sub' }, sub));
      if (s.unlocked && !s.complete && !s.comingSoon && isNew(ch.id)) {
        // A chapter that has just opened and hasn't been looked at yet.
        g.appendChild(svgEl('rect', { x: ch.x + 16, y: ch.y - 46, width: 46, height: 20, rx: 10, class: 'new-pill' }));
        g.appendChild(svgEl('text', { x: ch.x + 39, y: ch.y - 32, 'text-anchor': 'middle', class: 'new-pill-text' }, t('home.new')));
      }
      svg.appendChild(g);
    }

    // Where to go next: a ship at the chapter, a pulsing ring, and a real button above it.
    const nextCh = next && byId(next.chapterId);
    if (nextCh && !nextCh.hidden) {
      svg.appendChild(svgEl('circle', { cx: nextCh.x, cy: nextCh.y, r: 46, class: 'next-ring' }));
      svg.appendChild(ArghTheme.ship(nextCh.x - 44, nextCh.y - 30));
      const W = 400;
      const H = 44;
      const cx = Math.min(900 - W / 2, Math.max(W / 2, nextCh.x));
      const fo = svgEl('foreignObject', { x: cx - W / 2, y: nextCh.y - 50 - H, width: W, height: H, class: 'next-callout' });
      const box = document.createElement('div');
      box.className = 'next-callout-box';
      const title = next.quiz ? t('home.quizCallout', { chapter: t(`chapter.${next.quiz}.title`) }) : t(`level.${next.levelId}.title`);
      const go = U.button(next.started ? t('home.continue', { level: title }) : t('home.start', { level: title }), () => onNext(next), { primary: true, cls: 'next-callout-btn' });
      box.appendChild(go);
      fo.appendChild(box);
      svg.appendChild(fo);
    }

    // On narrow screens the map scrolls sideways: bring the selected chapter into view.
    const wrap = rootSvg.parentElement;
    const sel = byId(selected);
    if (sel && wrap && wrap.scrollWidth > wrap.clientWidth) {
      wrap.scrollLeft = Math.max(0, (sel.x / 900) * wrap.scrollWidth - wrap.clientWidth / 2);
    }
  }

  /**
   * The line above the chapter map. The way on is the "▶ Play" callout on the map itself; this
   * box only welcomes a newcomer, or says when every open level is solved.
   */
  function renderStart(box, next) {
    const note = !next ? 'home.allDone' : !next.started ? 'home.startNote' : null; // a word of welcome before the first level
    box.hidden = !note;
    box.replaceChildren(...(note ? [U.htmlEl('p', { class: 'start-note' }, t(note))] : []));
  }

  /** The panel under the map for the selected chapter. */
  function renderDetail(box, chapterId, { status, onPlay, onQuiz = () => {}, opened = () => false }) {
    const ch = ArghChapters.find((c) => c.id === chapterId);
    const s = status.get(chapterId);
    const parts = [
      U.htmlEl('h2', {}, `${badge(ch)}. ${t(`chapter.${ch.id}.title`)}`),
      U.htmlEl('p', { class: 'story' }, t(`chapter.${ch.id}.story`)),
    ];
    if (!s.unlocked) {
      const after = ArghChapters.find((c) => c.id === ch.unlockAfter);
      parts.push(U.htmlEl('p', { class: 'locked-note' }, t('home.locked', { chapter: t(`chapter.${after.id}.title`) })));
    } else if (s.comingSoon) {
      parts.push(U.htmlEl('p', { class: 'locked-note' }, t('home.comingSoon')));
    } else {
      parts.push(U.htmlEl('p', { class: 'muted' }, t('home.progress', { done: s.done, total: s.total })));
      const row = U.htmlEl('div', { class: 'buttons' });
      // A chapter without a quiz yet keeps the self-checked exam, once its levels are done.
      if (!s.quiz && chapterNotes(ch.id) && s.complete) row.appendChild(U.button(t('exam.button'), () => showExam(ch.id)));
      if (row.childNodes.length) parts.push(row);
      const nextId = Campaign.firstOpen(ch.levels, U.progress, opened); // the chapter's next level to play
      parts.push(levelList(ch.levels, nextId, onPlay));
      if (s.quiz) {
        // The chapter's quiz (F026): any time; passing it opens the next chapter.
        const rec = U.quizRecord(ch.id);
        const next = ArghChapters.find((c) => c.unlockAfter === ch.id && !c.hidden);
        const quiz = ArghQuizzes.find((q) => q.chapter === ch.id);
        const line = rec && rec.passed ? t('home.quizPassed')
          : `${next ? t('home.quizOpens', { chapter: t(`chapter.${next.id}.title`) }) : ''}${rec ? ` ${t('quiz.best', { n: rec.best, total: quiz.items.length })}` : ''}`;
        const qrow = U.htmlEl('div', { class: 'buttons' });
        qrow.appendChild(U.button(t(rec && rec.passed ? 'home.quizAgain' : 'home.quiz'), () => onQuiz(ch.id), { primary: !nextId && !(rec && rec.passed) }));
        parts.push(U.htmlEl('h3', { class: 'panel-heading quiz-heading' }, t('home.quizHeading')), U.htmlEl('p', { class: 'muted small-text' }, line.trim()), qrow);
      }
      if ((ch.challenges || []).length) {
        // The Captain's Academy: optional, harder practice; never needed to go on.
        parts.push(
          U.htmlEl('h3', { class: 'panel-heading challenges-heading' }, `⚓ ${t('home.challenges')} (${s.challengesDone}/${s.challengesTotal})`),
          U.htmlEl('p', { class: 'muted small-text' }, t('home.challengesNote')),
          levelList(ch.challenges, null, onPlay, 'challenge-list'),
        );
      }
    }
    box.replaceChildren(...parts);
  }

  /** A list of level buttons; `nextId` is marked as the one to play next. */
  function levelList(ids, nextId, onPlay, cls = '') {
    const list = U.htmlEl('ol', { class: `level-list ${cls}`.trim() });
    for (const id of ids) {
      const lv = levelById(id);
      const p = U.progress(id);
      const rules = lv.goal.type === 'sail' && (lv.goal.rules || lv.goal.wordPattern);
      const kind = t(rules ? 'home.levelRules' : { sail: 'home.levelSail', build: 'home.levelChart', regex: 'home.levelCode', predict: 'home.levelPredict', differ: 'home.levelDiffer', merge: 'home.levelMerge', impossible: 'home.levelImpossible', words: 'home.levelWords', lesson: cls === 'challenge-list' ? 'home.levelQuestions' : 'home.levelLesson', table: 'home.levelTable', name: 'home.levelName', broken: 'home.levelBroken', tests: 'home.levelTests', pairs: 'home.levelPairs', eliminate: 'home.levelElim', split: 'home.levelSplit', witness: 'home.levelWitness', separate: 'home.levelWitness', duel: 'home.levelDuel', regornot: 'home.levelRegOrNot' }[lv.goal.type]);
      const mark = p === null ? '' : `${lv.goal.type === 'build' && p > 0 ? ` ${'★'.repeat(p)}` : ' ✓'}${U.helped(id) ? ` ${t('level.withHelp')}` : ''}`;
      const li = U.htmlEl('li');
      const isNext = id === nextId;
      const locked = U.levelLocked(id);
      const b = U.button(`${locked ? '🔒 ' : isNext ? '▶ ' : ''}${t(`level.${id}.title`)}${mark}`, () => onPlay(id), { cls: `level-btn${locked ? ' locked' : ''}`, primary: isNext, enabled: !locked });
      li.append(b);
      if (locked) li.appendChild(U.htmlEl('span', { class: 'muted small-text locked-tag' }, t('home.lockedByQuiz', { chapter: t(`chapter.${lv.needsQuiz}.title`) })));
      if (isNext) li.appendChild(U.htmlEl('span', { class: 'next-tag' }, t('home.next')));
      // DFA / NFA only once the voyage has introduced the term.
      const named = Campaign.reached(ArghChapters, id, lv.kind === 'nfa' ? 'cloning-machine' : 'first-voyages');
      li.appendChild(U.htmlEl('span', { class: 'level-kind' }, named && ['dfa', 'nfa'].includes(lv.kind) ? `${kind} · ${lv.kind.toUpperCase()}` : kind));
      list.appendChild(li);
    }
    return list;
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

  /**
   * A card in the dialog: the epilogue's, after the last chapter. (Chapters had concept cards; every
   * chapter now opens with a lesson instead, and chapter 1 is the intro: review notes F005, F006.)
   */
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
    const fromNotes = chapterNotes(chapterId);
    if (fromNotes) {
      // The chapter's summary from the class notes, with a link to its first section.
      const p = U.htmlEl('p');
      p.append(...csNodes(fromNotes.summary));
      cs.append(p, notesLink(fromNotes.exam[0]));
    } else for (const p of [].concat(t(k('cs')))) cs.appendChild(U.htmlEl('p', {}, p));
    body.push(cs);
    const opener = document.activeElement;
    dlg.addEventListener('close', () => { if (opener && document.contains(opener)) opener.focus(); }, { once: true });
    const close = U.button(t('concept.close'), () => dlg.close(), { primary: true });
    $('concept-body').replaceChildren(...body, close);
    if (!dlg.open) dlg.showModal();
    close.focus();
  }

  /**
   * The Captain's exam of a chapter: the "Check yourself" questions of its sections in the class
   * notes. Each answer is hidden until asked for; the player marks it "had it" or "not yet".
   */
  function showExam(chapterId) {
    const cn = chapterNotes(chapterId);
    if (!cn) return;
    const dlg = $('concept');
    const questions = cn.exam.flatMap((a) => NotesMd.checks(notes.blocks, a).map((c) => ({ ...c, anchor: a })));
    const marks = new Array(questions.length).fill(null);
    const score = U.htmlEl('p', { class: 'exam-score', 'aria-live': 'polite' });
    const updateScore = () => {
      const done = marks.filter((m) => m !== null).length;
      score.textContent = done < marks.length ? t('exam.progress', { done, total: marks.length }) : t('exam.score', { n: marks.filter(Boolean).length, total: marks.length });
    };
    const list = U.htmlEl('ol', { class: 'exam-list' });
    let lastSection = null;
    questions.forEach((qa, k) => {
      const li = U.htmlEl('li', { class: 'exam-q' });
      if (qa.anchor !== lastSection) {
        lastSection = qa.anchor;
        li.appendChild(U.htmlEl('p', { class: 'exam-from' }, t('exam.from', { section: NotesMd.title(notes.blocks, qa.anchor) })));
      }
      li.append(...NotesMd.toDom(qa.q, { link: notesHref }));
      const answer = U.htmlEl('div', { class: 'exam-answer', hidden: '' });
      answer.append(...NotesMd.toDom(qa.a, { link: notesHref }));
      const mark = U.htmlEl('div', { class: 'buttons exam-mark', hidden: '' });
      const set = (v) => { marks[k] = v; li.classList.toggle('had', v); li.classList.toggle('not-yet', !v); updateScore(); };
      mark.append(U.button(t('exam.got'), () => set(true)), U.button(t('exam.notYet'), () => set(false)));
      const show = U.button(t('exam.show'), () => { answer.hidden = false; mark.hidden = false; show.remove(); });
      li.append(show, answer, mark);
      list.appendChild(li);
    });
    updateScore();
    const opener = document.activeElement;
    dlg.addEventListener('close', () => { if (opener && document.contains(opener)) opener.focus(); }, { once: true });
    const close = U.button(t('concept.close'), () => dlg.close(), { primary: true });
    $('concept-body').replaceChildren(
      U.htmlEl('p', { class: 'concept-chapter' }, t(`chapter.${chapterId}.title`)),
      U.htmlEl('h2', {}, t('exam.title')),
      U.htmlEl('p', { class: 'muted' }, t('exam.intro')),
      list, score, close,
    );
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    list.querySelector('button').focus();
  }

  /**
   * "How to play" for a level type (sail, predict, build, differ, regex, merge): which buttons to
   * press, in what order. Lines depend on the level's map, so the steps never mention something
   * the level doesn't have (e.g. "lost at sea" on a map where it can't happen). Shown, always
   * open, in Captain Ada's bubble. Returns the nodes to show.
   */
  function howTo(type, level) {
    // Button names are filled in from their own strings, so the steps always match the screen.
    const L = {
      anchor: t('sail.anchor'), undo: t('sail.undo'), restart: t('sail.restart'), whole: t('sail.modeWhole'), setSail: t('sail.setSail'),
      lock: t('predict.lock'), island: t('build.tool.island'), route: t('build.tool.route'), move: t('build.tool.move'), del: t('build.tool.delete'),
      test: t('test.title'), check: t('build.check'), current: t('parrot.current'), differSail: t('differ.sail'), mapA: t('differ.chartA'),
      mapB: t('differ.chartB'), compare: t('code.compare'), codeCheck: t('code.check'), merge: t('merge.button'),
      done: t('words.done'), wordsCheck: t('words.check'), wordsNext: t('words.next'), wordsUndo: t('words.undo'), yes: t('words.yes'), no: t('words.no'), add: t('words.add'), lessonNext: t('lesson.next'), tableCheck: t('words.check'), same: t('differ.sameButton'), testsAdd: t('tests.add'), testsCheck: t('tests.check'), harbors: t('pairs.restart'),
      split: t('split.button'), stable: t('split.stable'), witnessAdd: t('witness.add'), offer: t('duel.offer'), regular: t('reg.regular'), notRegular: t('reg.not'),
    };
    const steps = U.htmlEl('ol', { class: 'howto-steps' });
    const item = (text) => { const li = U.htmlEl('li', {}, text); steps.appendChild(li); return li; };
    if (type === 'predict') {
      item(t('howto.predict.read'));
      if ((level.goal.ask || (level.kind === 'nfa' ? 'fleet' : 'outcome')) === 'fleet') item(t('howto.predict.fleet', L));
      else {
        const li = item(t('howto.predict.outcome'));
        const options = U.htmlEl('ul', { class: 'howto-options' });
        const all = new Set(((level.goal.maps) || [level.map]).flatMap((m) => PredictMode.choices(m)));
        for (const o of ['treasure', 'stranded', 'lost'].filter((x) => all.has(x))) {
          const row = U.htmlEl('li');
          row.append(U.htmlEl('strong', {}, t(`predict.choice.${o}`)), `: ${t(`howto.option.${o}`)}`);
          options.appendChild(row);
        }
        li.appendChild(options);
      }
      item(t('howto.predict.watch'));
    } else if (type === 'words') {
      // Only the kinds of round this level has, in the order they come.
      const kinds = [...new Set(level.goal.rounds.map((r) => r.do))];
      item(t('howto.words.rounds', L));
      for (const k of kinds) item(t(`howto.words.${k}`, L));
      item(t('howto.words.next', L));
    } else {
      const key = type === 'pairs' && level.goal.mode === 'explore' ? 'pairsExplore' : type === 'limits' ? level.goal.type : type;
      for (const s of [].concat(t(`howto.${key}`, L))) item(s);
      if (type === 'build' && level.kind === 'nfa') item(t('howto.buildClones', L));
      if (type === 'differ' && level.goal.same) item(t('howto.differSame', L));
    }
    if (type === 'words' || type === 'limits' || type === 'lesson') return [steps]; // no islands to name
    return [steps, U.htmlEl('p', { class: 'muted small-text howto-rename' }, t('howto.rename'))];
  }

  return { drawMap, renderStart, renderDetail, renderCustom, showConcept, showExam, howTo, badge, setNotes, csNodes, notesLink, chapterNotes };
})();
