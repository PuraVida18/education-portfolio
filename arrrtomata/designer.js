/*
 * Arrrtomata — the level designer page (designer.html).
 *
 * The designer edits a *draft*: the level's settings, its text, and up to three charts (the level
 * map, a reference solution for chart levels, chart B for spot-the-difference). The draft is saved
 * in this browser as you work. From it the page builds:
 *   - the level structure (what goes in levels.js: no text, islands without names or clues),
 *   - the level's strings (what goes in strings/en.js),
 * and runs LevelCheck on them, opens a play-test in the real game, or exports both as code.
 */
(() => {
  const U = ArghUI;
  const { $, t } = U;
  const A = Automaton;
  const DRAFT_KEY = 'arghhtomata:designer:draft';
  const TEST_KEY = 'arghhtomata:designer:test';
  const TYPES = ['sail', 'predict', 'build', 'regex', 'differ', 'merge', 'impossible'];
  // Ready-made quests for sail levels (see Goals.checkTask).
  const QUESTS = {
    none: null,
    parity: ['win', { ifEmpty: 'nonEmpty', otherwise: 'shortest' }],
    name: ['labelAll', 'win'],
    nonEmpty: ['nonEmpty'],
    shortest: ['shortest'],
  };
  const COLORS = Object.keys(U.PARROTS);

  U.setupLanguage();
  U.applyDom();
  document.addEventListener('arghh:lang', () => { fillLoad(); start(); }); // redraw everything in the new language
  document.title = t('designer.pageTitle');

  // ---------------------------------------------------------------- the draft

  function blankDraft() {
    return {
      id: 'my-level', chapter: ArghChapters[0].id, type: 'sail', kind: 'dfa', requireComplete: false, alphabet: ['r', 'b'],
      title: '', intro: '', hints: '',
      rules: [], rounds: 'rb, rr, b', ask: 'outcome',
      describe: '', targetMode: 'regex', targetRegex: '', accept: '', reject: '', showRegex: false, parIslands: '', parRoutes: '',
      answer: '',
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', name: 'Harbor', x: 140, y: 190, treasure: false }], routes: [] },
      solution: null, other: null, chart1: null, chart2: null, clone: null, quest: 'none', loadedFrom: null,
    };
  }

  /** Every level type can be opened in the designer. */
  const editable = (lv) => TYPES.includes(lv.goal.type);
  const chapterOf = (id) => ArghChapters.find((c) => c.levels.includes(id))?.id;
  const wordsOf = (list) => (list || []).map((w) => w || 'ε').join(', ');

  function draftFromLevel(raw) {
    const lv = I18n.localizeLevel(raw);
    const g = raw.goal;
    const target = g.target || {};
    return {
      ...blankDraft(),
      id: raw.id, chapter: chapterOf(raw.id) || ArghChapters[0].id, type: g.type, kind: raw.kind,
      requireComplete: !!raw.requireComplete, alphabet: [...raw.map.alphabet],
      title: lv.title, intro: lv.intro, hints: lv.hints.join('\n'),
      rules: g.rules ? g.rules.map((r, i) => ({ pattern: r.pattern, wording: lv.goal.rules[i].hint || '' }))
        : g.wordPattern ? [{ pattern: g.wordPattern, wording: lv.goal.patternHint || '' }] : [],
      rounds: wordsOf(g.rounds), ask: g.ask || (raw.kind === 'nfa' ? 'fleet' : 'outcome'),
      describe: lv.goal.describe || '',
      targetMode: target.regex !== undefined ? 'regex' : target.accept ? 'lists' : target.combine ? target.combine : g.labels ? 'subset' : 'solution',
      chart1: target.charts ? lv.goal.target.charts[0] : null, chart2: target.charts && target.charts[1] ? lv.goal.target.charts[1] : null,
      clone: g.labels && target.map ? lv.goal.target.map : null,
      quest: Object.keys(QUESTS).find((k) => JSON.stringify(QUESTS[k]) === JSON.stringify(g.tasks || null)) || 'none',
      targetRegex: target.regex || '', accept: wordsOf(target.accept), reject: wordsOf(target.reject),
      showRegex: !!g.showRegex, parIslands: g.par ? String(g.par.islands) : '', parRoutes: g.par ? String(g.par.routes) : '',
      answer: g.answer || '',
      map: lv.map, solution: lv.solution || null, other: lv.goal.other || null, loadedFrom: raw.id,
    };
  }

  let d = (() => {
    try { return JSON.parse(localStorage.getItem(DRAFT_KEY)) || blankDraft(); } catch (e) { return blankDraft(); }
  })();
  const save = () => localStorage.setItem(DRAFT_KEY, JSON.stringify(d));

  // ---------------------------------------------------------------- draft → level + strings

  const words = (s) => String(s).split(',').map((w) => w.trim()).filter((w) => w.length).map((w) => (w === 'ε' || w === '_' ? '' : w));
  /** A chart without text (names and clues go to the strings), keeping locks. */
  function strip(map) {
    const m = A.clone(map);
    m.islands = m.islands.map(({ name, note, playerNote, ...rest }) => rest);
    return m;
  }

  function buildLevel() {
    const goal = { type: d.type };
    if (d.type === 'sail' && d.rules.length) goal.rules = d.rules.map((r) => ({ pattern: r.pattern }));
    if (d.type === 'sail' && QUESTS[d.quest]) goal.tasks = QUESTS[d.quest];
    if (d.type === 'impossible') goal.letters = d.alphabet.slice(0, 2);
    if (d.type === 'predict') Object.assign(goal, { ask: d.ask, rounds: words(d.rounds) });
    if (d.type === 'build') {
      const m = d.targetMode;
      goal.target = m === 'regex' ? { regex: d.targetRegex }
        : m === 'lists' ? { accept: words(d.accept), reject: words(d.reject) }
        : m === 'and' || m === 'or' ? { combine: m, charts: [strip(d.chart1 || d.map), strip(d.chart2 || d.map)] }
        : m === 'not' ? { combine: 'not', charts: [strip(d.chart1 || d.map)] }
        : m === 'subset' ? { map: strip(d.clone || d.map) }
        : { map: strip(d.solution || d.map) };
      if (m === 'subset') goal.labels = true;
      if (d.showRegex && d.targetMode === 'regex') goal.showRegex = true;
      if (d.parIslands !== '' && d.parRoutes !== '') goal.par = { islands: Number(d.parIslands), routes: Number(d.parRoutes) };
    }
    if (d.type === 'regex') goal.answer = d.answer;
    if (d.type === 'differ' && d.other) goal.other = strip(d.other);
    const level = { id: d.id, kind: d.kind, ...(d.requireComplete ? { requireComplete: true } : {}), goal, map: strip(d.map) };
    if (d.type === 'build' && d.solution) {
      // In a set-label level the solution's names ({A,B}, …) are part of the answer, so they stay in the structure.
      level.solution = goal.labels ? (({ islands, ...rest }) => ({ ...rest, islands: islands.map(({ note, playerNote, ...i }) => i) }))(A.clone(d.solution)) : strip(d.solution);
    }
    if (d.type === 'sail' || d.type === 'differ') level.solutions = exampleSolutions(level);
    return level;
  }

  /** A few winning words, for the tests (sail: wins and follows the rules; differ: only one chart wins). */
  function exampleSolutions(level) {
    try {
      if (level.goal.type === 'sail') {
        let both = level.map;
        for (const r of level.goal.rules || []) both = A.intersect(both, Regex.toMap(r.pattern, level.map.alphabet));
        return A.acceptedWords(both, 8, 3);
      }
      if (!level.goal.other) return [];
      return A.acceptedWords(A.product(level.map, level.goal.other, 'or'), 8).filter((w) => Goals.checkDiffer(level, w).pass).slice(0, 3);
    } catch (e) {
      return []; // invalid rules or charts: the checks report them
    }
  }

  const hintLines = () => d.hints.split('\n').map((h) => h.trim()).filter(Boolean);

  function textForCheck() {
    const islands = {};
    for (const isl of d.map.islands) islands[isl.id] = isl.name && isl.name !== isl.id ? isl.name : '';
    return { title: d.title, intro: d.intro, hints: hintLines(), describe: d.describe, patternHint: '', rules: d.rules.map((r) => r.wording), islands };
  }

  function stringsFor() {
    const k = (p) => `level.${d.id}.${p}`;
    const out = { [k('title')]: d.title, [k('intro')]: d.intro, [k('hints')]: hintLines() };
    if (d.type === 'build') out[k('describe')] = d.describe;
    if (d.type === 'sail') d.rules.forEach((r, i) => { out[k(`rule.${i}`)] = r.wording; });
    // Island names are shared by every chart of the level (same id, same name); clues only on the level map.
    for (const chart of [d.map, d.type === 'build' ? d.solution : null, d.type === 'differ' ? d.other : null].filter(Boolean)) {
      for (const isl of chart.islands) if (isl.name && !(k(`island.${isl.id}`) in out)) out[k(`island.${isl.id}`)] = isl.name;
    }
    for (const isl of d.map.islands) if (isl.note) out[k(`note.${isl.id}`)] = isl.note;
    if (d.type === 'build') {
      [d.chart1, d.chart2].forEach((m, n) => { if (m && charts().includes(`chart${n + 1}`)) for (const isl of m.islands) if (isl.name) out[k(`chart${n}.${isl.id}`)] = isl.name; });
    }
    return out;
  }

  // ---------------------------------------------------------------- charts and the canvas

  const charts = () => {
    const extra = d.type !== 'build' ? [] : d.targetMode === 'and' || d.targetMode === 'or' ? ['chart1', 'chart2'] : d.targetMode === 'not' ? ['chart1'] : d.targetMode === 'subset' ? ['clone'] : [];
    return ['map', ...(d.type === 'build' ? ['solution'] : []), ...extra, ...(d.type === 'differ' ? ['other'] : [])];
  };
  let tab = 'map';
  let editors = {};
  let message = null;

  function makeEditors() {
    if (d.type === 'build' && !d.solution) d.solution = A.clone(d.map);
    if (d.type === 'differ' && !d.other) d.other = A.clone(d.map);
    for (const c of ['chart1', 'chart2', 'clone']) if (charts().includes(c) && !d[c]) d[c] = A.clone(d.map);
    editors = {};
    for (const c of charts()) editors[c] = new MapEditor({ kind: d.kind, map: d[c] }, null, { designer: true });
    if (!charts().includes(tab)) tab = 'map';
  }

  const canvas = ChartCanvas.create({
    svg: $('dmap'),
    editor: () => editors[tab],
    alphabet: () => d.alphabet,
    allowCurrents: () => d.kind === 'nfa',
    tools: ['move', 'island', 'route', 'delete', 'lock'],
    boxes: { tools: $('d-tools'), colors: $('d-colors'), hint: $('d-hint') },
    mapOptions: () => ({
      sea: tab === 'other' ? 'b' : undefined,
      // Right-click / hold an island to name it (names can use parrot-code symbols).
      onIslandMenu: (id, el) => {
        const ed = editors[tab];
        IslandText.popup(el, { name: ed.island(id).name, alphabet: d.alphabet, onSave: (v) => { ed.rename(id, v); chartChanged(); canvas.draw(); renderIsland(); } });
      },
    }),
    onChange: (res) => {
      message = res?.message ? { text: res.message, error: !res.ok } : null;
      if (res && res.ok) chartChanged();
      renderChart();
    },
    onMoved: () => chartChanged(),
    onRender: () => renderChart(),
  });

  function chartChanged() {
    d[tab] = A.clone(editors[tab].map);
    save();
    staleChecks();
  }

  function renderChart() {
    const labels = { map: d.type === 'build' ? 'designer.tabMapBuild' : 'designer.tabMap', solution: 'designer.tabSolution', other: 'designer.tabOther', chart1: 'designer.tabChart1', chart2: 'designer.tabChart2', clone: 'designer.tabClone' };
    $('d-tabs').replaceChildren(...charts().map((c) => U.button(t(labels[c]), () => { tab = c; canvas.selected = null; message = null; renderChart(); }, { pressed: tab === c })));
    $('d-tab-help').textContent = t({ map: 'designer.tabHelpMap', solution: 'designer.tabHelpSolution', other: 'designer.tabHelpOther', chart1: 'designer.tabHelpChart', chart2: 'designer.tabHelpChart', clone: 'designer.tabHelpClone' }[tab]);
    canvas.draw();
    canvas.renderTools();
    const msg = $('d-message');
    msg.hidden = !message;
    msg.className = `build-message${message?.error ? ' error' : ''}`;
    msg.textContent = message?.text || '';
    const ed = editors[tab];
    $('d-history').replaceChildren(
      U.button(t('build.undo'), () => { if (ed.undo()) (chartChanged(), renderChart()); }, { enabled: ed.canUndo }),
      U.button(t('build.redo'), () => { if (ed.redo()) (chartChanged(), renderChart()); }, { enabled: ed.canRedo }),
    );
    renderIsland();
  }

  function renderIsland() {
    const box = $('d-island');
    const ed = editors[tab];
    const isl = canvas.selected && ed.island(canvas.selected);
    box.hidden = !isl;
    if (!isl) return;
    const id = isl.id;
    const act = (res) => { if (res.ok) chartChanged(); renderChart(); };
    const field = (labelKey, input) => { const l = U.htmlEl('label', {}, t(labelKey)); l.appendChild(input); return l; };
    const clue = U.htmlEl('textarea', { rows: 2 });
    clue.value = isl.note || '';
    clue.onchange = () => act(ed.setNote(id, clue.value));
    const check = (labelText, checked, fn) => {
      const l = U.htmlEl('label', { class: 'inline' });
      const c = U.htmlEl('input', { type: 'checkbox' });
      c.checked = checked;
      c.onchange = () => act(fn(c.checked));
      l.append(c, document.createTextNode(` ${labelText}`));
      return l;
    };
    box.replaceChildren(
      U.htmlEl('h3', {}, t('designer.island', { id })),
      U.htmlEl('p', { class: 'muted small-text' }, `${isl.name || id} · ${t('islandtext.renameHint')}`),
      check(t('build.treasure').trim(), !!isl.treasure, (v) => ed.setTreasure(id, v)),
      ed.map.start === id ? U.htmlEl('p', { class: 'muted' }, t('build.isHarbor')) : U.button(t('build.makeHarbor'), () => act(ed.setStart(id))),
      field('designer.islandClue', clue),
      check(t('designer.islandLocked'), !!isl.fixed, (v) => ed.setFixed(id, v)),
    );
  }

  // ---------------------------------------------------------------- the form

  const bind = (id, key, { onChange, checkbox = false } = {}) => {
    const e = $(id);
    if (checkbox) e.checked = !!d[key];
    else e.value = d[key];
    e.oninput = e.onchange = () => {
      d[key] = checkbox ? e.checked : e.value;
      save();
      staleChecks();
      if (onChange) onChange();
    };
  };

  function renderForm() {
    $('d-chapter').replaceChildren(...ArghChapters.filter((c) => !c.hidden).map((c) => U.htmlEl('option', { value: c.id }, t(`chapter.${c.id}.title`))));
    $('d-type').replaceChildren(...TYPES.map((ty) => U.htmlEl('option', { value: ty }, t(`designer.type.${ty}`))));
    bind('d-id', 'id');
    bind('d-chapter', 'chapter');
    bind('d-type', 'type', { onChange: () => { makeEditors(); renderGoal(); renderChart(); } });
    bind('d-kind', 'kind', { onChange: () => { for (const e of Object.values(editors)) e.setKind(d.kind); renderChart(); } });
    bind('d-complete', 'requireComplete', { checkbox: true });
    bind('d-title', 'title');
    bind('d-intro', 'intro');
    bind('d-hints', 'hints');
    renderAlphabet();
    renderGoal();
  }

  function renderAlphabet() {
    $('d-alphabet').replaceChildren(...COLORS.map((c) => U.parrotButton(c, () => {
      const next = d.alphabet.includes(c) ? d.alphabet.filter((x) => x !== c) : COLORS.filter((x) => x === c || d.alphabet.includes(x));
      if (!next.length) return;
      d.alphabet = next;
      for (const ch of charts()) {
        editors[ch].setAlphabet(next);
        d[ch] = A.clone(editors[ch].map);
      }
      save();
      staleChecks();
      renderAlphabet();
      renderChart();
    }, true, d.alphabet.includes(c))));
  }

  function input(key, { placeholder = '', type = 'text', cls = '' } = {}) {
    const e = U.htmlEl('input', { type, placeholder, class: cls, dir: 'ltr' });
    e.value = d[key];
    e.oninput = () => { d[key] = e.value; save(); staleChecks(); };
    return e;
  }
  const labelled = (key, el) => { const l = U.htmlEl('label', {}, t(key)); l.appendChild(el); return l; };

  function renderGoal() {
    const box = $('d-goal');
    const parts = [];
    if (d.type === 'sail') {
      parts.push(U.htmlEl('p', { class: 'muted small-text' }, t('designer.rules')));
      d.rules.forEach((r, i) => {
        const row = U.htmlEl('div', { class: 'rule-row' });
        const pat = U.htmlEl('input', { type: 'text', placeholder: t('designer.rulePattern'), dir: 'ltr' });
        pat.value = r.pattern;
        pat.oninput = () => { r.pattern = pat.value; save(); staleChecks(); };
        const word = U.htmlEl('input', { type: 'text', placeholder: t('designer.ruleWording') });
        word.value = r.wording;
        word.oninput = () => { r.wording = word.value; save(); staleChecks(); };
        row.append(pat, word, U.button(t('designer.remove'), () => { d.rules.splice(i, 1); save(); renderGoal(); }));
        parts.push(row);
      });
      parts.push(U.button(t('designer.addRule'), () => { d.rules.push({ pattern: '', wording: '' }); save(); renderGoal(); }));
      const quest = U.htmlEl('select');
      for (const q of Object.keys(QUESTS)) quest.appendChild(U.htmlEl('option', { value: q }, t(`designer.quest.${q}`)));
      quest.value = d.quest || 'none';
      quest.onchange = () => { d.quest = quest.value; save(); staleChecks(); };
      parts.push(labelled('designer.quest', quest));
    } else if (d.type === 'predict') {
      parts.push(labelled('designer.rounds', input('rounds')));
      const ask = U.htmlEl('select');
      for (const a of ['outcome', 'fleet']) ask.appendChild(U.htmlEl('option', { value: a }, t(`designer.ask.${a}`)));
      ask.value = d.ask;
      ask.onchange = () => { d.ask = ask.value; save(); staleChecks(); };
      parts.push(labelled('designer.ask', ask));
    } else if (d.type === 'build') {
      parts.push(labelled('designer.describe', input('describe')));
      parts.push(U.htmlEl('p', { class: 'muted small-text' }, t('designer.target')));
      for (const m of ['regex', 'lists', 'solution', 'and', 'or', 'not', 'subset']) {
        const l = U.htmlEl('label', { class: 'inline' });
        const r = U.htmlEl('input', { type: 'radio', name: 'd-target', value: m });
        r.checked = d.targetMode === m;
        r.onchange = () => { d.targetMode = m; makeEditors(); save(); staleChecks(); renderGoal(); renderChart(); };
        l.append(r, document.createTextNode(` ${t(`designer.target.${m}`)}`));
        parts.push(l);
      }
      if (d.targetMode === 'regex') {
        parts.push(labelled('designer.targetRegex', input('targetRegex', { placeholder: 'r(b|g)*', cls: 'mono' })));
        const show = U.htmlEl('label', { class: 'inline' });
        const c = U.htmlEl('input', { type: 'checkbox' });
        c.checked = d.showRegex;
        c.onchange = () => { d.showRegex = c.checked; save(); staleChecks(); };
        show.append(c, document.createTextNode(` ${t('designer.showRegex')}`));
        parts.push(show);
      } else if (d.targetMode === 'lists') {
        parts.push(labelled('designer.accept', input('accept', { cls: 'mono' })), labelled('designer.reject', input('reject', { cls: 'mono' })));
      }
      const par = U.htmlEl('div', { class: 'par-row' });
      par.append(input('parIslands', { type: 'number' }), document.createTextNode(` ${t('designer.parIslands')} `), input('parRoutes', { type: 'number' }), document.createTextNode(` ${t('designer.parRoutes')}`));
      parts.push(U.htmlEl('p', { class: 'muted small-text' }, t('designer.par')), par);
    } else if (d.type === 'impossible') {
      parts.push(U.htmlEl('p', { class: 'muted' }, t('designer.impossibleNote', { a: d.alphabet[0], b: d.alphabet[1] || '?' })));
    } else if (d.type === 'regex') {
      parts.push(labelled('designer.answer', input('answer', { placeholder: 'b*r', cls: 'mono' })));
    } else {
      parts.push(U.htmlEl('p', { class: 'muted' }, t('designer.noGoalFields')));
    }
    box.replaceChildren(...parts);
  }

  // ---------------------------------------------------------------- check, play-test, export

  let lastCheck = null;
  function staleChecks() {
    lastCheck = null;
    $('d-checks').replaceChildren(U.htmlEl('li', { class: 'muted' }, t('designer.checksNone')));
    $('d-export-box').hidden = true;
  }

  function runChecks() {
    const level = buildLevel();
    const existingIds = ArghLevels.LEVELS.map((l) => l.id);
    lastCheck = LevelCheck.check(level, textForCheck(), { existingIds });
    const icon = { ok: '✓', warn: '⚠', error: '✗' };
    $('d-checks').replaceChildren(
      U.htmlEl('li', { class: `check-summary ${lastCheck.ok ? 'ok' : 'error'}` }, t(lastCheck.ok ? 'designer.checksPass' : 'designer.checksFail')),
      ...lastCheck.items.map((i) => {
        const li = U.htmlEl('li', { class: i.status });
        li.append(U.htmlEl('span', { class: 'check-icon', 'aria-hidden': 'true' }, icon[i.status]), document.createTextNode(` ${i.message}`));
        return li;
      }),
    );
    return lastCheck;
  }

  function playtest() {
    if (!runChecks().ok) return;
    const strings = {
      ...stringsFor(),
      'chapter.designer-test.title': t('designer.playtestChapter'),
      'chapter.designer-test.story': '', 'chapter.designer-test.conceptTitle': t('designer.playtestChapter'),
      'chapter.designer-test.concept': [], 'chapter.designer-test.cs': [],
    };
    localStorage.setItem(TEST_KEY, JSON.stringify({ level: buildLevel(), strings }));
    window.open('index.html?test=designer', '_blank');
  }

  function exportLevel() {
    const box = $('d-export-box');
    box.hidden = false;
    const blocks = $('d-export-blocks');
    if (!runChecks().ok) {
      blocks.replaceChildren(U.htmlEl('p', { class: 'status lose' }, t('designer.exportBlocked')));
      return;
    }
    const level = buildLevel();
    const indent = (s) => s.split('\n').map((l) => `    ${l}`).join('\n');
    const strings = Object.entries(stringsFor()).map(([k, v]) => `  '${k}': ${JSON.stringify(v)},`).join('\n');
    const texts = [
      `// levels.js: add to LEVELS (or to a LEVELS.push(...) call)\n${indent(JSON.stringify(level, null, 2))},`,
      `// strings/${I18n.lang}.js: add before the closing };\n${strings}`,
      `// ${t('designer.chapterNote', { id: d.id, chapter: d.chapter })}`,
    ];
    blocks.replaceChildren(...texts.map((text) => {
      const wrap = U.htmlEl('div', { class: 'export-block' });
      const pre = U.htmlEl('pre', {}, text);
      const copy = U.button(t('designer.copy'), async () => {
        try { await navigator.clipboard.writeText(text); copy.textContent = t('designer.copied'); } catch (e) { /* clipboard unavailable: select the text */ }
        const range = document.createRange();
        range.selectNodeContents(pre);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
      });
      wrap.append(copy, pre);
      return wrap;
    }));
    box.scrollIntoView({ behavior: 'smooth' });
  }

  /** Save the level to "Your levels" (blocked while there are errors); returns the saved entry. */
  function saveMine() {
    if (!runChecks().ok) return null;
    const { pack } = CustomLevels.clean({ v: 1, levels: [{ level: buildLevel(), strings: stringsFor() }] });
    const item = pack.levels[0];
    if (!item) return null;
    CustomLevels.save({ id: item.level.id, level: item.level, strings: item.strings, draft: d, source: 'mine' });
    message = { text: t('designer.saved', { title: d.title || d.id }) };
    renderChart();
    fillLoad();
    return item;
  }
  $('d-save').onclick = saveMine;
  $('d-share').onclick = async () => {
    const item = saveMine();
    if (!item) return;
    const url = await CustomLevels.link({ v: 1, title: d.title, levels: [item] });
    const box = $('d-export-box');
    box.hidden = false;
    const input = U.htmlEl('input', { type: 'text', readonly: '', value: url, class: 'share-link', 'aria-label': t('custom.linkAria') });
    $('d-export-blocks').replaceChildren(U.htmlEl('p', { class: 'muted small-text' }, t('custom.linkReady')), input);
    input.select();
    navigator.clipboard?.writeText(url).catch(() => {});
  };
  $('d-check').onclick = runChecks;
  $('d-playtest').onclick = playtest;
  $('d-export').onclick = exportLevel;
  $('d-download').onclick = () => {
    const a = U.htmlEl('a', { href: URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })), download: `${d.id}.json` });
    a.click();
  };

  // ---------------------------------------------------------------- loading

  const load = $('d-load');
  function fillLoad() {
    CustomLevels.install();
    const mine = U.htmlEl('optgroup', { label: t('designer.mine') });
    for (const e of CustomLevels.list()) mine.appendChild(U.htmlEl('option', { value: `mine:${e.id}` }, I18n.opt(`level.${e.id}.title`, e.id)));
    const game = U.htmlEl('optgroup', { label: t('designer.gameLevels') });
    for (const lv of ArghLevels.LEVELS.filter((l) => !l.custom && editable(l))) game.appendChild(U.htmlEl('option', { value: lv.id }, `${I18n.opt(`level.${lv.id}.title`, lv.id)} (${lv.id})`));
    load.replaceChildren(U.htmlEl('option', { value: '' }, '—'), U.htmlEl('option', { value: '__new' }, t('designer.loadNew')), ...(mine.children.length ? [mine] : []), game);
  }
  fillLoad();
  load.onchange = () => {
    const v = load.value;
    load.value = '';
    if (!v) return;
    if (v === '__new') {
      if (!confirm(t('designer.newConfirm'))) return;
      d = blankDraft();
    } else if (v.startsWith('mine:')) {
      const e = CustomLevels.list().find((x) => x.id === v.slice(5));
      d = e.draft ? { ...blankDraft(), ...JSON.parse(JSON.stringify(e.draft)) } : draftFromLevel(ArghLevels.LEVELS.find((l) => l.id === e.id));
    } else d = draftFromLevel(ArghLevels.LEVELS.find((l) => l.id === v));
    save();
    start();
  };

  function start() {
    tab = 'map';
    message = null;
    makeEditors();
    canvas.reset(d.alphabet[0]);
    canvas.activate();
    renderForm();
    renderChart();
    staleChecks();
  }
  start();
})();
