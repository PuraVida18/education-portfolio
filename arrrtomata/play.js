/*
 * Arrrtomata — page shell: the chapter map, the level screen, hints and concept cards,
 * and switching between sail mode (sail.js) and chart mode (build.js).
 *
 * Addresses (in the URL hash):  #/  chapter map   #/chapter/<id>   #/level/<id>   #/quiz/<chapter id>
 * Query options:  ?level=<id>&parrots=<word>  (open a level, play those parrots)
 *                 ?unlock=all                 (open every chapter: for designers and teachers)
 *                 ?lang=<code>                (language, when more than one exists)
 */
(() => {
  const U = ArghUI;
  const { $, t } = U;
  const params = new URLSearchParams(location.search);
  const unlockAll = params.get('unlock') === 'all';
  U.setupLanguage();
  U.designer = unlockAll;
  U.applyDom();
  $('sail-notation').appendChild(U.notationToggle());
  $('intro-pirate').appendChild(ArghTheme.pirate(0, 0)); // Captain Ada tells each level's story
  $('map-head').appendChild(CsView.toggle()); // the map as a formal automaton (q₀, δ, …)

  // Play-test from the designer page: ?test=designer loads the draft level into a hidden chapter.
  if (params.get('test') === 'designer') {
    try {
      const draft = JSON.parse(localStorage.getItem('arghhtomata:designer:test'));
      I18n.addStrings('en', draft.strings);
      const levels = ArghLevels.LEVELS;
      const at = levels.findIndex((l) => l.id === draft.level.id);
      if (at >= 0) levels.splice(at, 1);
      levels.push(draft.level);
      for (const ch of ArghChapters) ch.levels = ch.levels.filter((id) => id !== draft.level.id);
      ArghChapters.push({ id: 'designer-test', track: 'custom', unlockAfter: null, hidden: true, x: 0, y: 0, levels: [draft.level.id] });
      localStorage.setItem('arghhtomata:concept-seen:designer-test', '1');
      history.replaceState(null, '', `?test=designer#/level/${draft.level.id}`);
    } catch (e) {
      console.warn('No designer draft to play-test.', e);
    }
  }

  CustomLevels.install(); // your own and shared levels: a hidden 'custom' chapter
  let notice = null;

  const levelById = (id) => ArghLevels.LEVELS.find((l) => l.id === id);
  const campaignOpts = () => ({ unlockAll, quizPassed: U.quizPassed, opened: U.levelOpened, locked: U.levelLocked });
  const status = () => Campaign.status(ArghChapters, U.progress, campaignOpts());
  /** Where a Campaign answer leads: a level, or a chapter's quiz. */
  const goTo = (nx) => { location.hash = nx.quiz ? `#/quiz/${nx.quiz}` : `#/level/${nx.levelId}`; };
  const openedKey = (chapterId) => `arghhtomata:chapter-opened:${chapterId}`;
  const markOpened = (chapterId) => localStorage.setItem(openedKey(chapterId), '1');
  // "New!" on the map: an open chapter the player hasn't looked at. The first chapter never is.
  const isNew = (chapterId) => !localStorage.getItem(openedKey(chapterId)) && ArghChapters.find((c) => c.id === chapterId).unlockAfter !== null;
  /** The level's play type: impossible levels are played in the map editor. */
  const LIMITS = ['witness', 'separate', 'duel', 'regornot']; // voyages only, no map (limitsmode.js)
  const playType = (level) => (level.goal.type === 'impossible' ? 'build' : LIMITS.includes(level.goal.type) ? 'limits' : level.goal.type); // … 'lesson' (lessonmode.js)
  const state = { chapter: null, level: null, hintsShown: 0, unlockedAtOpen: new Set(), notes: null, asked: null, answer: null, confirming: false };

  /** The class notes (and each level's CS text) arrive in the background; then the open screen shows them. */
  function loadNotes() {
    Notes.load(I18n.lang).then((n) => {
      state.notes = n;
      HomeScreen.setNotes(n);
      if (!n) return;
      if (!$('level-screen').hidden && state.level) renderCsLine();
      else if (!$('home-screen').hidden) route();
    });
  }
  const levelNotes = (id) => (state.notes && state.notes.game.levels[id]) || null;

  function show(screen) {
    U.hideTip();
    $('home-screen').hidden = screen !== 'home';
    $('level-screen').hidden = screen !== 'level';
    $('quiz-screen').hidden = screen !== 'quiz';
    if (screen !== 'level') (BuildMode.leave(), PredictMode.leave());
    if (screen !== 'quiz') QuizMode.leave();
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- chapter map

  function defaultChapter(st) {
    const open = ArghChapters.filter((c) => c.track === 'main' && !c.hidden && st.get(c.id).unlocked && !st.get(c.id).comingSoon);
    return (open.find((c) => !st.get(c.id).complete) || open[open.length - 1] || ArghChapters[0]).id;
  }

  function renderHome(chapterId) {
    const st = status();
    const next = Campaign.nextLevel(ArghChapters, U.progress, campaignOpts());
    state.chapter = chapterId || state.chapter || (next && next.chapterId) || defaultChapter(st);
    if (chapterId) markOpened(chapterId);
    show('home');
    const select = (id) => { markOpened(id); location.hash = `#/chapter/${id}`; };
    const play = (id) => { location.hash = `#/level/${id}`; };
    HomeScreen.renderStart($('start-box'), next);
    HomeScreen.drawMap($('chapter-map'), { status: st, selected: state.chapter, onSelect: select, next, onPlay: play, onNext: goTo, isNew });
    HomeScreen.renderCustom($('my-levels'), {
      notice,
      onPlay: (id) => { location.hash = `#/level/${id}`; },
      onChange: (message) => { notice = message || null; CustomLevels.install(); renderHome(state.chapter); },
    });
    notice = null;
    if (chapterId === 'custom') { state.chapter = defaultChapter(st); $('my-levels').scrollIntoView(); }
    HomeScreen.renderDetail($('chapter-detail'), state.chapter, {
      status: st,
      onPlay: (id) => { location.hash = `#/level/${id}`; },
      onQuiz: (id) => { location.hash = `#/quiz/${id}`; },
      opened: U.levelOpened,
    });
  }

  // ---------------------------------------------------------------- level screen

  /**
   * Hints follow the step on screen (review note F163): level.<id>.hints are for every step, and
   * level.<id>.hints.<k> only for step k (the round, task or lesson step the mode reports). When the
   * step changes, the hints shown so far (and a shown answer) are put away.
   */
  const stepOf = () => { const w = where(); return w.round ?? w.task ?? w.step ?? 0; };
  const hintsNow = () => [...state.level.hints, ...[].concat(I18n.opt(`level.${state.level.id}.hints.${stepOf()}`, []))];
  function renderHints() {
    const box = $('hints');
    state.hintStep = stepOf();
    const hints = hintsNow();
    const shown = hints.slice(0, state.hintsShown);
    const list = U.htmlEl('ol', { class: 'hint-list' });
    shown.forEach((h, i) => {
      const li = U.htmlEl('li', {}, h);
      li.prepend(U.htmlEl('span', { class: 'hint-count' }, `${t('level.hintCount', { n: i + 1, total: hints.length })}: `));
      list.appendChild(li);
    });
    const more = state.hintsShown < hints.length;
    const ask = U.button(t('level.hint'), () => { state.hintsShown++; renderHints(); }, { enabled: more });
    const note = !hints.length ? t('level.noHints') : !more ? t('level.allHints') : '';
    const howto = $('level-howto');
    const howBtn = U.button(t('level.howtoButton'), () => { state.howtoOpen = !state.howtoOpen; renderHints(); }, { pressed: !!state.howtoOpen, cls: 'howto-btn' });
    howBtn.setAttribute('aria-expanded', String(!!state.howtoOpen));
    howBtn.setAttribute('aria-controls', 'level-howto');
    howto.hidden = !state.howtoOpen;
    const row = U.htmlEl('div', { class: 'buttons hint-row' });
    row.append(howBtn, ask, ...(note ? [U.htmlEl('span', { class: 'muted small-text' }, ` ${note}`)] : []));
    box.replaceChildren(row, howto, ...(shown.length ? [list] : []), ...(more ? [] : answerPart()));
  }

  // A new step (round, task, lesson step) on screen: its own hints start over.
  if (typeof MutationObserver !== 'undefined') {
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      queueMicrotask(() => {
        queued = false;
        if (!state.level || $('level-screen').hidden || state.hintStep === undefined || stepOf() === state.hintStep) return;
        Object.assign(state, { hintsShown: 0, confirming: false, answer: null });
        renderHints();
      });
    }).observe($('side'), { childList: true, subtree: true });
  }

  // ---------------------------------------------------------------- getting unstuck (review note F054)

  /** Where the player is in the level, as its mode reports it (the round, task or voyage on screen). */
  function where() {
    const modes = { sail: SailMode, predict: PredictMode, differ: DifferMode, words: WordsMode, table: TableMode, pairs: PairsMode, eliminate: ElimMode, limits: LimitsMode, regex: RegexMode, merge: MergeMode, lesson: LessonMode };
    const m = modes[playType(state.level)];
    return (m && m.where && m.where()) || {};
  }

  /** After the last hint: "Show the answer" (once confirmed, the level counts as solved with help). */
  function answerPart() {
    const lv = state.level;
    const id = lv.id;
    const reveal = () => {
      U.useHelp(id);
      state.confirming = false;
      if (playType(lv) === 'lesson') { LessonMode.reveal(); state.answer = null; } else state.answer = Answers.of(lv, where());
      renderHints();
    };
    const parts = [];
    if (state.confirming) {
      const ask = U.htmlEl('div', { class: 'answer-confirm' });
      ask.append(U.htmlEl('p', {}, t('answer.confirm')));
      const row = U.htmlEl('div', { class: 'buttons' });
      row.append(U.button(t('answer.yes'), reveal, { primary: true }), U.button(t('answer.cancel'), () => { state.confirming = false; renderHints(); }));
      ask.appendChild(row);
      parts.push(ask);
    } else {
      parts.push(U.htmlEl('div', { class: 'buttons answer-row' }));
      parts[0].appendChild(U.button(t(U.usedHelp(id) ? 'answer.again' : 'answer.show'), () => {
        if (U.usedHelp(id)) reveal();
        else { state.confirming = true; renderHints(); }
      }, { cls: 'answer-btn' }));
    }
    if (state.answer) parts.push(answerBox(state.answer, lv));
    return parts;
  }

  /** An answer from answers.js, for players. */
  function answerBox(a, lv) {
    const box = U.htmlEl('div', { class: 'answer-box', 'aria-live': 'polite' });
    const line = (key, vars = {}) => U.htmlEl('p', {}, t(key, vars));
    const chips = (w) => {
      const s = U.htmlEl('span', { class: 'word', dir: 'ltr' });
      if (w === '') s.appendChild(U.htmlEl('span', { class: 'word-empty' }, t('word.empty')));
      for (const c of w) s.appendChild(U.chip(c));
      return s;
    };
    const withVoyage = (key, w, vars = {}) => { const p = line(key, vars); p.append(' ', chips(w)); return p; };
    const list = (ws) => { const p = U.htmlEl('p', { class: 'answer-words' }); ws.forEach((w) => p.append(chips(w), ' ')); return p; };
    const name = (m, id) => U.islandName(m, id);
    const drawMap = (m) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 640 380');
      svg.setAttribute('class', 'answer-map');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', t('answer.mapAria'));
      MapView.draw(svg, m, { parrots: U.PARROTS, fleet: [], noShips: true });
      return svg;
    };
    const color = (c) => (c === null ? t('answer.current') : I18n.color(c, true));
    switch (a && a.kind) {
      case 'voyage': box.append(withVoyage('answer.voyage', a.word)); break;
      case 'labelAll': {
        // The islands may have no names yet: on a copy of the map, each shows its first voyages.
        const word = (w) => (w === '' ? 'ε' : w);
        const m = { ...a.map, islands: a.map.islands.map((i) => ({ ...i, name: `${a.ends.find((e) => e.id === i.id).words.map(word).join(', ')}, …` })) };
        box.append(line('answer.labelAll'), drawMap(m));
        break;
      }
      case 'outcome': box.append(withVoyage('answer.outcomeOf', a.word), line('answer.outcome', { outcome: U.outcomeText(a.map, a.outcome, a.fleet) })); break;
      case 'fleet': box.append(withVoyage('answer.outcomeOf', a.word), line(a.fleet.length ? 'answer.fleet' : 'answer.fleetLost', { islands: U.names(a.map, a.fleet) }), line(a.wins ? 'answer.wins' : 'answer.loses')); break;
      case 'map': box.append(line('answer.map'), drawMap(a.map)); break;
      case 'code': { const p = line('answer.code'); p.append(' ', U.htmlEl('code', { class: 'answer-code', dir: 'ltr' }, a.code)); box.append(p); break; }
      case 'same': box.append(line('answer.same')); break;
      case 'merge': box.append(line('answer.merge', { a: name(a.map, a.a), b: name(a.map, a.b) })); break;
      case 'sort': box.append(line('answer.sortYes'), list(a.yes), line('answer.sortNo'), list(a.no)); break;
      case 'words': box.append(line('answer.words'), list(a.words)); break;
      case 'choice': box.append(line('answer.choice', { option: a.option !== null ? a.option : t(`level.${lv.id}.round.${where().round || 0}.option.${a.k}`) })); break;
      case 'table': {
        const m = a.map;
        const rows = m.islands.map((isl) => `${name(m, isl.id)}: ${m.alphabet.map((c) => { const r = m.routes.find((x) => x.from === isl.id && x.color === c); return `${c} → ${r ? name(m, r.to) : '∅'}`; }).join(', ')}`);
        box.append(line('answer.tableStart', { start: name(m, m.start), accept: U.names(m, m.islands.filter((i) => i.treasure).map((i) => i.id)) || '∅' }));
        const ul = U.htmlEl('ul', { class: 'answer-table', dir: 'ltr' });
        for (const r of rows) ul.appendChild(U.htmlEl('li', {}, r));
        box.append(ul);
        break;
      }
      case 'route': box.append(line('answer.route', { from: name(a.map, a.from), to: name(a.map, a.to), color: color(a.color) })); break;
      case 'pair': box.append(withVoyage('answer.outcomeOf', a.word), line('answer.pair', { pair: `(${name(a.maps[0], a.pair[0])}, ${name(a.maps[1], a.pair[1])})` })); break;
      case 'regular': { const p = line(a.code ? 'answer.regular' : 'answer.regularProof'); if (a.code) p.append(' ', U.htmlEl('code', { class: 'answer-code', dir: 'ltr' }, a.code)); box.append(p); break; }
      case 'notRegular': box.append(line('answer.notRegular')); break;
      default: box.append(line('answer.none'));
    }
    return box;
  }

  function renderLevelHeader() {
    const lv = state.level;
    const ch = Campaign.chapterOf(ArghChapters, lv.id);
    const list = Campaign.listOf(ArghChapters, lv.id); // the chapter's levels, or its challenges
    const n = list.indexOf(lv.id) + 1;
    const solved = U.progress(lv.id) !== null;
    const custom = ch.track === 'custom';
    const challenge = Campaign.isChallenge(ArghChapters, lv.id);
    $('level-chapter').textContent = custom ? `${HomeScreen.badge(ch)} ${t(`chapter.${ch.id}.title`)}` : `${HomeScreen.badge(ch)}. ${t(`chapter.${ch.id}.title`)}${challenge ? ` · ⚓ ${t('home.challenges')}` : ''}`;
    $('level-title').textContent = `${lv.title}${solved ? ` ✓${U.helped(lv.id) ? ` ${t('level.withHelp')}` : ''}` : ''}`;
    // One dot per level of the chapter: solved, this one, not yet. Each opens its level.
    const dots = $('level-dots');
    dots.hidden = custom;
    dots.setAttribute('aria-label', t('level.count', { n, total: list.length }));
    dots.replaceChildren(...(custom ? [] : list.map((id, i) => {
      const done = U.progress(id) !== null;
      const helped = done && U.helped(id);
      const here = id === lv.id;
      const title = t(`level.${id}.title`);
      const b = U.htmlEl('button', { type: 'button', class: `level-dot${done ? ' solved' : ''}${helped ? ' helped' : ''}${here ? ' current' : ''}`, 'aria-label': t(helped ? 'level.dotHelped' : done ? 'level.dotSolved' : 'level.dot', { n: i + 1, level: title }), title });
      if (here) b.setAttribute('aria-current', 'step');
      b.textContent = done ? '✓' : String(i + 1);
      b.addEventListener('click', () => { if (!here) location.hash = `#/level/${id}`; });
      return b;
    })));
    const prev = Campaign.neighbor(ArghChapters, lv.id, -1);
    const next = Campaign.neighbor(ArghChapters, lv.id, 1);
    $('level-nav').replaceChildren(
      U.button(t('level.back'), () => { location.hash = custom ? '#/' : `#/chapter/${ch.id}`; }),
      U.button(t('level.prev'), () => { location.hash = `#/level/${prev}`; }, { enabled: !!prev }),
      // On a chapter's last level there is no next level; after a win the debrief points on.
      ...(next ? [U.button(t('level.next'), () => { location.hash = `#/level/${next}`; }, { primary: solved, cls: 'nav-next' })] : []),
    );
  }

  /** The level's goal in one line (the same for every level of a type, or the level's own). */
  function goalText(level, type) {
    const g = level.goal;
    if (type === 'sail') return (g.tasks || []).length ? t('goal.quest') : t('task.win');
    if (type === 'predict') return t((g.ask || (level.kind === 'nfa' ? 'fleet' : 'outcome')) === 'fleet' ? 'predict.goalFleet' : 'predict.goal');
    if (type === 'build') return g.type === 'impossible' ? t('impossible.goal') : g.describe;
    return t({ lesson: 'lesson.goal', differ: 'differ.goal', regex: 'code.goal', merge: 'merge.goal', words: 'words.goal', table: 'table.goal', name: 'name.goal', broken: 'broken.goal', tests: 'tests.goal', pairs: g.mode === 'explore' ? 'pairs.goalExplore' : 'pairs.goal', eliminate: 'elim.goal', split: 'split.goal', limits: { witness: 'witness.goal', separate: 'sep.goal', duel: 'duel.goal', regornot: 'reg.goal' }[g.type] }[type]);
  }

  /**
   * Captain Ada's bubble while playing. A level reworked after the review has no intro: the bubble
   * says what it teaches ("You'll learn", the level's line in the class notes). Older levels still
   * show their intro and the same line as "In CS terms".
   */
  function renderBubble(level) {
    $('bubble-won').hidden = true;
    $('bubble-play').hidden = false;
    $('intro').textContent = level.intro;
    $('intro').hidden = !level.intro;
    renderCsLine();
  }

  /**
   * Next to the map: the goal (the level's own, level.<id>.goal, or its type's). How to play is a
   * framed box under the panel's Check, opened with "❓ How to play" (review notes F092, F093): open
   * by itself the first time a kind of level is met, closed after that.
   */
  const howtoSeen = (type) => `arghhtomata:howto-seen:${type}`;
  function renderTask(level, type) {
    const goal = I18n.opt(`level.${level.id}.goal`, null) || goalText(level, type);
    $('level-goal').replaceChildren(U.htmlEl('strong', {}, t('build.goal')), document.createTextNode(goal));
    let seen = false;
    try { seen = !!(localStorage.getItem(howtoSeen(type)) || localStorage.getItem(`arghhtomata:howto-closed:${type}`)); localStorage.setItem(howtoSeen(type), '1'); } catch (e) { seen = false; }
    state.howtoOpen = !seen;
    $('level-howto-body').replaceChildren(...HomeScreen.howTo(type, level));
  }

  /** The hints go right under the panel's Check (and its verdict), or after the whole panel. */
  const HINTS_AFTER = { sail: 'status', build: 'build-result', differ: 'differ-result', regex: 'code-result' };
  function placeHints(type, panelId) {
    const anchor = $(HINTS_AFTER[type] || panelId);
    if (anchor.nextElementSibling !== $('hints')) anchor.after($('hints'));
  }

  /** "In CS terms": the level's line from the class notes, with a link to read more. */
  function renderCsLine() {
    const box = $('level-cs');
    const ln = levelNotes(state.level.id);
    box.hidden = !ln;
    if (!ln) return;
    box.classList.toggle('learn-line', !state.level.intro);
    box.replaceChildren(U.htmlEl('strong', {}, t(state.level.intro ? 'cs.during' : 'level.learn')), ' ', ...HomeScreen.csNodes(ln.during), ' ', HomeScreen.notesLink(ln.see[0]));
  }

  /** After a win: the bubble turns into the debrief, with a big button on to what comes next. */
  function renderWon({ stars }) {
    const lv = state.level;
    const helped = U.usedHelp(lv.id);
    if (helped) stars = Math.min(stars, 1);
    const ch = Campaign.chapterOf(ArghChapters, lv.id);
    const st = status();
    const nx = Campaign.after(ArghChapters, U.progress, lv.id, campaignOpts());
    const parts = [U.htmlEl('h3', { class: 'debrief-title' }, t('won.title'))];
    if (lv.goal.type === 'build' && stars > 0) parts.push(U.htmlEl('p', {}, t('won.stars', { stars: '★'.repeat(stars) + '☆'.repeat(Math.max(0, 3 - stars)) })));
    if (helped) parts.push(U.htmlEl('p', { class: 'debrief-helped' }, t('won.withHelp')));
    if (ch.track !== 'custom' && st.get(ch.id).complete) parts.push(U.htmlEl('p', { class: 'debrief-chapter' }, t('won.chapterDone', { chapter: t(`chapter.${ch.id}.title`) })));
    // What was just done, in CS terms (from the class notes).
    const ln = levelNotes(lv.id);
    if (ln) {
      const cs = U.htmlEl('div', { class: 'debrief-cs' });
      const after = U.htmlEl('p');
      after.append(U.htmlEl('strong', {}, t('cs.after')), ...HomeScreen.csNodes(ln.after));
      const used = U.htmlEl('p');
      used.append(U.htmlEl('strong', {}, t('cs.usedFor')), ...HomeScreen.csNodes(ln.usedFor));
      cs.append(after, used, HomeScreen.notesLink(ln.see[0]));
      parts.push(cs);
    }
    // A product or subset map: what each of the player's islands stands for (names are optional).
    const drawn = (lv.goal.pairs || lv.goal.labels) && BuildMode.map();
    if (drawn) {
      const list = U.htmlEl('ul', { class: 'meanings', dir: 'ltr' });
      for (const m of Goals.islandMeanings(lv, drawn)) {
        list.appendChild(U.htmlEl('li', {}, `${m.name || m.id} → ${m.meaning ?? t('won.unreachable')}`));
      }
      parts.push(U.htmlEl('p', { class: 'debrief-meanings' }, t(lv.goal.pairs ? 'won.meaningsPairs' : 'won.meaningsSets')), list);
    }
    const chapterDone = ch.track !== 'custom' && st.get(ch.id).complete;
    const cn = chapterDone && HomeScreen.chapterNotes(ch.id);
    if (cn) {
      // The chapter is finished: what it was about.
      const sum = U.htmlEl('p', { class: 'debrief-summary' });
      sum.append(U.htmlEl('strong', {}, t('cs.chapterSummary')), ...HomeScreen.csNodes(cn.summary));
      parts.push(sum);
    }
    for (const c of ArghChapters) {
      if (!c.hidden && st.get(c.id).unlocked && !state.unlockedAtOpen.has(c.id)) parts.push(U.htmlEl('p', { class: 'debrief-unlocked' }, t('won.unlocked', { chapter: t(`chapter.${c.id}.title`) })));
    }
    const go = !nx
      ? U.button(t('won.map'), () => { location.hash = ch.track === 'custom' ? '#/' : `#/chapter/${ch.id}`; }, { primary: true, cls: 'debrief-next' })
      : U.button(nx.quiz ? t('won.quiz', { chapter: t(`chapter.${nx.quiz}.title`) })
        : nx.chapterId === ch.id ? t('won.next', { level: t(`level.${nx.levelId}.title`) })
        : t('won.nextChapter', { chapter: t(`chapter.${nx.chapterId}.title`), level: t(`level.${nx.levelId}.title`) }),
      () => goTo(nx), { primary: true, cls: 'debrief-next' });
    // After the chapter's last main level (F027): its quiz and its Academy, besides the way on.
    const lastMain = ch.track === 'main' && (ch.levels[ch.levels.length - 1] === lv.id || chapterDone);
    const offers = [];
    if (lastMain && st.get(ch.id).quiz && !(nx && nx.quiz === ch.id)) offers.push(U.button(t(st.get(ch.id).quizPassed ? 'won.quizAgain' : 'won.quiz', { chapter: t(`chapter.${ch.id}.title`) }), () => { location.hash = `#/quiz/${ch.id}`; }));
    const challenge = lastMain && (ch.challenges || []).find((id) => U.progress(id) === null && !U.levelLocked(id));
    if (challenge && !(nx && nx.levelId === challenge)) offers.push(U.button(t('won.academy'), () => { location.hash = `#/level/${challenge}`; }));
    const stay = U.button(t('won.stay'), () => {
      $('bubble-won').hidden = true;
      $('bubble-play').hidden = false;
    }, { cls: 'debrief-stay' });
    const row = U.htmlEl('div', { class: 'buttons debrief-buttons' });
    row.append(go, ...offers);
    // The whole voyage is done: the epilogue card (strings chapter.epilogue.*, notes "## chapter: epilogue").
    const main = ArghChapters.filter((c) => c.track === 'main');
    if (chapterDone && ch === main[main.length - 1]) row.appendChild(U.button(t('won.epilogue'), () => HomeScreen.showConcept('epilogue')));
    row.append(stay);
    parts.push(row);
    const box = $('bubble-won');
    const fresh = box.hidden || !box.querySelector('.debrief-stay'); // first debrief (maybe after questions)
    box.replaceChildren(...parts);
    $('bubble-play').hidden = true;
    box.hidden = false;
    if (fresh) {
      const nav = document.querySelector('#level-nav .nav-next');
      if (nav) nav.classList.add('pulse');
      $('ada').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      go.focus({ preventScroll: true });
    }
  }

  /**
   * The level's questions (questions.js), after its task and before the debrief, on every win:
   * they are part of the level. While they are on screen, another win (e.g. a second Check) only
   * raises the stars.
   */
  U.beforeWin = (levelId, stars, finish) => {
    const lv = state.level;
    if (!lv || lv.id !== levelId || $('level-screen').hidden || !(lv.goal.questions || []).length || lv.goal.type === 'lesson') return false;
    if (state.asked === 'finishing') return false; // the questions are answered: record the win
    if (state.asked) { state.asked.stars = Math.max(state.asked.stars, stars); return true; }
    const asking = { stars };
    state.asked = asking;
    const box = $('bubble-won');
    Questions.ask(box, lv, () => {
      if (state.asked !== asking) return; // the level was left or reopened meanwhile
      state.asked = 'finishing';
      U.markSolved(levelId, asking.stars);
      state.asked = null;
    }, { onReveal: () => U.useHelp(levelId) });
    $('bubble-play').hidden = true;
    box.hidden = false;
    $('ada').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    return true;
  };

  function openLevel(id, options = {}) {
    const raw = levelById(id);
    const ch = raw && Campaign.chapterOf(ArghChapters, id);
    if (!raw || !ch || !status().get(ch.id).unlocked) { location.hash = ch ? `#/chapter/${ch.id}` : '#/'; return; }
    const level = IslandText.apply(I18n.localizeLevel(raw)); // with the player's own island texts
    IslandText.close();
    state.level = level;
    state.chapter = ch.id;
    state.hintsShown = 0;
    state.asked = null;
    state.answer = null;
    state.confirming = false;
    U.freshVisit(id);
    U.markLevelOpened(id);
    show('level');
    const type = playType(level);
    markOpened(ch.id);
    const st0 = status();
    state.unlockedAtOpen = new Set(ArghChapters.filter((c) => st0.get(c.id).unlocked).map((c) => c.id));
    renderBubble(level);
    renderTask(level, type);
    const panels = { sail: 'sail-panel', build: 'build-panel', regex: 'regex-panel', predict: 'predict-panel', differ: 'differ-panel', merge: 'merge-panel', words: 'words-panel', table: 'table-panel', name: 'name-panel', broken: 'broken-panel', tests: 'tests-panel', pairs: 'pairs-panel', eliminate: 'elim-panel', split: 'split-panel', limits: 'limits-panel', lesson: 'lesson-panel' };
    for (const id of Object.values(panels)) $(id).hidden = id !== panels[type];
    placeHints(type, panels[type]);
    // Word levels (chapter 2) have no map: the panel takes the whole width.
    document.querySelector('#level-screen .layout').classList.toggle('no-map', (type === 'words' && !level.map) || type === 'limits' || type === 'lesson');
    // The CS view (q₀, δ, "DFA") only from the chapter that introduces DFAs.
    CsView.allow(Campaign.reached(ArghChapters, level.id, 'first-voyages'));
    $('map-head').hidden = !Campaign.reached(ArghChapters, level.id, 'first-voyages');
    $('tools-box').hidden = type === 'words' || type === 'limits' || type === 'lesson'; // the designer tools describe a map
    $('sail-options').hidden = type !== 'sail';
    $('build-extra').hidden = type !== 'build';
    // toggleAttribute, not .hidden: SVG elements have no `hidden` property.
    const twoMaps = type === 'differ' || type === 'pairs' || (type === 'sail' && level.goal.beside !== undefined); // two maps side by side
    for (const id of ['map-label-a', 'map-label-b', 'map2', 'map2-text-box']) $(id).toggleAttribute('hidden', !twoMaps);
    if (!twoMaps) ($('cs-view2').hidden = true, $('cs-view2').replaceChildren());
    if (type !== 'build') $('refs').hidden = true;
    $('legend').textContent = t({ sail: 'sail.legend', build: 'build.legend', regex: 'code.legend', predict: 'predict.legend', differ: 'differ.legend', merge: 'merge.legend', words: 'words.legend', table: 'table.legend', name: 'name.legend', broken: 'broken.legend', tests: 'tests.legend', pairs: 'pairs.legend', eliminate: 'elim.legend', split: 'split.legend', limits: 'words.legend', lesson: 'words.legend' }[type]);
    renderLevelHeader();
    renderHints();
    // The intro (chapter 1) is pages to read: nothing to hint, no buttons to explain.
    const reading = type === 'lesson' && Questions.reading(level);
    $('hints').hidden = reading; // How to play lives in the hints row, so it goes too
    $('level-goal').hidden = reading; // F086: pages to read have no goal to reach
    if (type !== 'build') BuildMode.leave();
    if (type !== 'predict') PredictMode.leave();
    if (type !== 'words') WordsMode.leave();
    if (type !== 'table') TableMode.leave();
    if (type !== 'name') NameMode.leave();
    if (type !== 'broken') BrokenMode.leave();
    if (type !== 'tests') TestsMode.leave();
    if (type !== 'pairs') PairsMode.leave();
    if (type !== 'eliminate') ElimMode.leave();
    if (type !== 'split') SplitMode.leave();
    if (type !== 'limits') LimitsMode.leave();
    if (type !== 'lesson') LessonMode.leave();
    ({
      build: () => BuildMode.enter(level),
      regex: () => RegexMode.enter(level),
      predict: () => { PredictMode.enter(level); U.designerTools(level, level.map); },
      differ: () => DifferMode.enter(level),
      merge: () => MergeMode.enter(level),
      sail: () => SailMode.enter(level, options),
      words: () => WordsMode.enter(level),
      table: () => TableMode.enter(level),
      name: () => NameMode.enter(level),
      broken: () => BrokenMode.enter(level),
      tests: () => TestsMode.enter(level),
      pairs: () => PairsMode.enter(level),
      eliminate: () => ElimMode.enter(level),
      split: () => SplitMode.enter(level),
      limits: () => LimitsMode.enter(level),
      lesson: () => LessonMode.enter(level),
    })[type]();
  }

  // ---------------------------------------------------------------- chapter quizzes

  /** A chapter's quiz (quizmode.js): open once the chapter is open; the player can take it any time. */
  function openQuiz(chapterId) {
    const quiz = ArghQuizzes.find((q) => q.chapter === chapterId);
    const ch = ArghChapters.find((c) => c.id === chapterId);
    if (!quiz || !ch || !status().get(ch.id).unlocked) { location.hash = ch ? `#/chapter/${ch.id}` : '#/'; return; }
    state.level = null;
    state.chapter = ch.id;
    show('quiz');
    markOpened(ch.id);
    QuizMode.enter(quiz, {
      onDone: (to) => { location.hash = to.levelId ? `#/level/${to.levelId}` : `#/chapter/${to.chapter}`; },
    });
  }

  // ---------------------------------------------------------------- routing

  function route(options = {}) {
    const [, kind, id] = location.hash.match(/^#\/(\w+)\/([\w-]+)/) || [];
    // A challenge waiting for its quiz: its chapter, where the lock says which quiz opens it.
    if (kind === 'level' && U.levelLocked(id)) location.replace(`#/chapter/${(Campaign.chapterOf(ArghChapters, id) || {}).id || ''}`);
    else if (kind === 'level') openLevel(id, options);
    else if (kind === 'quiz') openQuiz(id);
    else renderHome(kind === 'chapter' && ArghChapters.some((c) => c.id === id) ? id : null);
  }

  window.addEventListener('hashchange', () => route());
  // A new language: redraw the current screen (a level restarts its voyage in the new language).
  document.addEventListener('arghh:lang', () => { route(); loadNotes(); });
  loadNotes();
  document.addEventListener('arghh:progress', () => {
    if (!$('level-screen').hidden && state.level) renderLevelHeader();
  });
  document.addEventListener('arghh:won', (e) => {
    if ($('level-screen').hidden || !state.level || e.detail.levelId !== state.level.id) return;
    // The intro's Finish (chapter 1, pages to read) goes back to the chapter map, where the next
    // chapter is now open (review note F091): there is nothing to debrief.
    if (playType(state.level) === 'lesson' && Questions.reading(state.level)) location.hash = '#/';
    else renderWon(e.detail);
  });

  // A shared pack (?pack=…): add its levels to "Your levels", then show them.
  if (params.get('pack')) {
    CustomLevels.decode(params.get('pack')).then((pack) => {
      const { rejected } = CustomLevels.clean(pack);
      const ids = CustomLevels.importPack(pack, 'shared');
      CustomLevels.install();
      notice = (pack.title ? `“${String(pack.title).slice(0, 120)}”: ` : '') + t('custom.imported', { n: ids.length }) + (rejected.length ? ` ${t('custom.rejected', { n: rejected.length })}` : '');
    }).catch(() => { notice = t('custom.badLink'); }).finally(() => {
      const url = new URL(location.href);
      url.searchParams.delete('pack');
      history.replaceState(null, '', `${url.pathname}${url.search}#/chapter/custom`);
      route();
    });
  }

  // Old-style deep link ?level=<id>&parrots=<word>.
  if (params.get('level') && levelById(params.get('level'))) {
    history.replaceState(null, '', `#/level/${params.get('level')}`);
    route({ parrots: params.get('parrots') || '' });
  } else route();
})();
