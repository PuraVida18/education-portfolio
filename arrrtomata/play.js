/*
 * Arrrtomata — page shell: the chapter map, the level screen, hints and concept cards,
 * and switching between sail mode (sail.js) and chart mode (build.js).
 *
 * Addresses (in the URL hash):  #/  chapter map   #/chapter/<id>   #/level/<id>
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
  const status = () => Campaign.status(ArghChapters, U.progress, { unlockAll });
  const seenKey = (chapterId) => `arghhtomata:concept-seen:${chapterId}`;
  const howToKey = (type) => `arghhtomata:howto-seen:${type}`;
  /** The level's play type: impossible levels are played in the map editor. */
  const playType = (level) => (level.goal.type === 'impossible' ? 'build' : level.goal.type);
  const state = { chapter: null, level: null, hintsShown: 0 };

  function show(screen) {
    U.hideTip();
    $('home-screen').hidden = screen !== 'home';
    $('level-screen').hidden = screen !== 'level';
    if (screen === 'home') (BuildMode.leave(), PredictMode.leave());
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- chapter map

  function defaultChapter(st) {
    const open = ArghChapters.filter((c) => c.track === 'main' && !c.hidden && st.get(c.id).unlocked && !st.get(c.id).comingSoon);
    return (open.find((c) => !st.get(c.id).complete) || open[open.length - 1] || ArghChapters[0]).id;
  }

  function renderHome(chapterId) {
    const st = status();
    state.chapter = chapterId || state.chapter || defaultChapter(st);
    show('home');
    const select = (id) => { location.hash = `#/chapter/${id}`; };
    HomeScreen.renderStart($('start-box'), Campaign.nextLevel(ArghChapters, U.progress, { unlockAll }), { onPlay: (id) => { location.hash = `#/level/${id}`; } });
    HomeScreen.drawMap($('chapter-map'), { status: st, selected: state.chapter, onSelect: select });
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
      onConcept: HomeScreen.showConcept,
    });
  }

  // ---------------------------------------------------------------- level screen

  function renderHints() {
    const box = $('hints');
    const hints = state.level.hints;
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
    box.replaceChildren(ask, ...(note ? [U.htmlEl('span', { class: 'muted small-text' }, ` ${note}`)] : []), ...(shown.length ? [list] : []));
  }

  function renderLevelHeader() {
    const lv = state.level;
    const ch = Campaign.chapterOf(ArghChapters, lv.id);
    const n = ch.levels.indexOf(lv.id) + 1;
    const solved = U.progress(lv.id) !== null;
    $('level-chapter').textContent = `${HomeScreen.badge(ch)}. ${t(`chapter.${ch.id}.title`)} · ${t('level.count', { n, total: ch.levels.length })}`;
    $('level-title').textContent = `${lv.title}${solved ? ' ✓' : ''}`;
    const prev = Campaign.neighbor(ArghChapters, lv.id, -1);
    const next = Campaign.neighbor(ArghChapters, lv.id, 1);
    $('level-nav').replaceChildren(
      U.button(t('level.back'), () => { location.hash = ch.track === 'custom' ? '#/' : `#/chapter/${ch.id}`; }),
      ...(ch.track === 'custom' ? [] : [U.button(t('level.concept'), () => HomeScreen.showConcept(ch.id))]),
      U.button(t('level.howto'), () => HomeScreen.showHowTo(playType(lv), lv)),
      U.button(t('level.prev'), () => { location.hash = `#/level/${prev}`; }, { enabled: !!prev }),
      // On a chapter's last level there is no next level; "Chapter map" is already the first button.
      ...(next ? [U.button(t('level.next'), () => { location.hash = `#/level/${next}`; }, { primary: solved })] : []),
    );
  }

  function openLevel(id, options = {}) {
    const raw = levelById(id);
    const ch = raw && Campaign.chapterOf(ArghChapters, id);
    if (!raw || !ch || !status().get(ch.id).unlocked) { location.hash = ch ? `#/chapter/${ch.id}` : '#/'; return; }
    const level = IslandText.apply(I18n.localizeLevel(raw)); // with the player's own island texts
    IslandText.close();
    state.level = level;
    state.chapter = ch.id;
    state.hintsShown = 0;
    show('level');
    const type = playType(level);
    $('intro').textContent = level.intro;
    const panels = { sail: 'sail-panel', build: 'build-panel', regex: 'regex-panel', predict: 'predict-panel', differ: 'differ-panel', merge: 'merge-panel' };
    for (const [k, id] of Object.entries(panels)) $(id).hidden = k !== type;
    $('sail-options').hidden = type !== 'sail';
    $('build-extra').hidden = type !== 'build';
    // toggleAttribute, not .hidden: SVG elements have no `hidden` property.
    for (const id of ['map-label-a', 'map-label-b', 'map2', 'map2-text-box']) $(id).toggleAttribute('hidden', type !== 'differ');
    if (type !== 'build') $('refs').hidden = true;
    $('legend').textContent = t({ sail: 'sail.legend', build: 'build.legend', regex: 'code.legend', predict: 'predict.legend', differ: 'differ.legend', merge: 'merge.legend' }[type]);
    renderLevelHeader();
    renderHints();
    if (type !== 'build') BuildMode.leave();
    if (type !== 'predict') PredictMode.leave();
    ({
      build: () => BuildMode.enter(level),
      regex: () => RegexMode.enter(level),
      predict: () => { PredictMode.enter(level); U.designerTools(level, level.map); },
      differ: () => DifferMode.enter(level),
      merge: () => MergeMode.enter(level),
      sail: () => SailMode.enter(level, options),
    })[type]();
    // First time in a chapter: its concept card. First time with a level type: how to play it
    // (after the concept card, if both are due).
    const howTo = !localStorage.getItem(howToKey(type));
    if (howTo) localStorage.setItem(howToKey(type), '1');
    const showHowTo = () => HomeScreen.showHowTo(type, level);
    if (ch.track !== 'custom' && !localStorage.getItem(seenKey(ch.id))) {
      localStorage.setItem(seenKey(ch.id), '1');
      HomeScreen.showConcept(ch.id);
      if (howTo) $('concept').addEventListener('close', () => setTimeout(showHowTo, 0), { once: true });
    } else if (howTo) showHowTo();
  }

  // ---------------------------------------------------------------- routing

  function route(options = {}) {
    const [, kind, id] = location.hash.match(/^#\/(\w+)\/([\w-]+)/) || [];
    if (kind === 'level') openLevel(id, options);
    else renderHome(kind === 'chapter' && ArghChapters.some((c) => c.id === id) ? id : null);
  }

  window.addEventListener('hashchange', () => route());
  // A new language: redraw the current screen (a level restarts its voyage in the new language).
  document.addEventListener('arghh:lang', () => route());
  document.addEventListener('arghh:progress', () => {
    if (!$('level-screen').hidden && state.level) renderLevelHeader();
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
