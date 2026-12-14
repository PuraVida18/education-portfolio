/*
 * Arrrtomata — the level designer page (designer.html).
 *
 * The designer edits a *draft*: the level's settings, its text, its questions (questions.js cards:
 * any of the 7 types, asked after the win, or the steps of a lesson), and up to three charts (the level
 * map, a reference solution, map B; a question can use the last two in any level type). The draft is
 * saved in this browser as you work. From it the page builds:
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
  const TYPES = ['sail', 'predict', 'build', 'regex', 'differ', 'merge', 'impossible', 'lesson'];
  const Q = Questions;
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
      title: '', intro: '', hints: '', goalLine: '', questions: [],
      rules: [], rounds: 'rb, rr, b', ask: 'outcome',
      describe: '', targetMode: 'regex', targetRegex: '', accept: '', reject: '', showRegex: false, parIslands: '', parRoutes: '',
      answer: '', classicOps: false,
      map: { alphabet: ['r', 'b'], start: 'A', islands: [{ id: 'A', name: 'Harbor', x: 140, y: 190, treasure: false }], routes: [] },
      solution: null, other: null, chart1: null, chart2: null, clone: null, quest: 'none', loadedFrom: null,
    };
  }

  /** Every level type can be opened in the designer (but not the intro: its pages have nothing to ask). */
  const editable = (lv) => TYPES.includes(lv.goal.type) && !Q.reading(lv);
  const chapterOf = (id) => ArghChapters.find((c) => c.levels.includes(id))?.id;
  const wordsOf = (list) => (list || []).map((w) => w || 'ε').join(', ');

  function draftFromLevel(raw) {
    const lv = I18n.localizeLevel(raw);
    const g = raw.goal;
    const target = g.target || {};
    return {
      ...blankDraft(),
      id: raw.id, chapter: chapterOf(raw.id) || ArghChapters[0].id, type: g.type, kind: raw.kind === 'lesson' ? 'dfa' : raw.kind,
      requireComplete: !!raw.requireComplete, alphabet: [...raw.map.alphabet],
      title: lv.title, intro: lv.intro, hints: lv.hints.join('\n'), goalLine: I18n.opt(`level.${raw.id}.goal`, ''),
      questions: Q.toCards(raw, (k) => I18n.opt(k, '')),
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
      answer: g.answer || '', classicOps: !!g.ops,
      map: lv.map, solution: lv.solution || null, other: lv.goal.other || null, loadedFrom: raw.id,
    };
  }

  let d = (() => {
    try { return { ...blankDraft(), ...(JSON.parse(localStorage.getItem(DRAFT_KEY)) || {}) }; } catch (e) { return blankDraft(); }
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

  /** The level's questions and their text (questions.js cards), or null when it has none. */
  const questionsOf = () => (d.questions.length ? Q.fromCards(d.questions, d.id, d.type === 'lesson') : null);

  function buildLevel() {
    const goal = { type: d.type };
    const qs = questionsOf();
    if (qs) goal.questions = qs.questions;
    if (d.type === 'sail' && d.rules.length) goal.rules = d.rules.map((r) => ({ pattern: r.pattern }));
    if (d.type === 'sail' && QUESTS[d.quest]) goal.tasks = QUESTS[d.quest];
    if (d.type === 'impossible') goal.letters = d.alphabet.slice(0, 2);
    if (d.type === 'predict') Object.assign(goal, { ask: d.ask, rounds: words(d.rounds) });
    if (d.type === 'build') {
      const m = d.targetMode;
      goal.target = m === 'regex' ? { regex: d.targetRegex }
        : m === 'lists' ? { accept: words(d.accept), reject: words(d.reject) }
        : ['and', 'or', 'minus', 'xor'].includes(m) ? { combine: m, charts: [strip(d.chart1 || d.map), strip(d.chart2 || d.map)] }
        : m === 'not' ? { combine: 'not', charts: [strip(d.chart1 || d.map)] }
        : m === 'subset' ? { map: strip(d.clone || d.map) }
        : { map: strip(d.solution || d.map) };
      if (m === 'subset') goal.labels = true;
      if (d.showRegex && d.targetMode === 'regex') goal.showRegex = true;
      if (d.parIslands !== '' && d.parRoutes !== '') goal.par = { islands: Number(d.parIslands), routes: Number(d.parRoutes) };
    }
    if (d.type === 'regex') goal.answer = d.answer;
    if (d.type === 'regex' && d.classicOps) goal.ops = [...Goals.CLASSIC_OPS];
    if (charts().includes('other') && d.other) goal.other = strip(d.other); // spot the difference, or a question's map B
    const kind = d.type === 'lesson' ? 'lesson' : d.kind;
    const level = { id: d.id, kind, ...(d.requireComplete && kind !== 'lesson' ? { requireComplete: true } : {}), goal, map: strip(d.map) };
    if (d.type !== 'build' && charts().includes('solution') && d.solution) level.solution = strip(d.solution); // a question's reference map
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
    const s = stringsFor();
    const questions = Q.keys(buildLevel()).map((key) => (key in s ? s[key] : ''));
    return { title: d.title, intro: d.intro, hints: hintLines(), describe: d.describe, patternHint: '', rules: d.rules.map((r) => r.wording), islands, questions };
  }

  function stringsFor() {
    const k = (p) => `level.${d.id}.${p}`;
    const out = { [k('title')]: d.title, [k('intro')]: d.intro, [k('hints')]: hintLines() };
    if (d.goalLine.trim()) out[k('goal')] = d.goalLine.trim();
    const qs = questionsOf();
    if (qs) Object.assign(out, qs.strings);
    if (d.type === 'build') out[k('describe')] = d.describe;
    if (d.type === 'sail') d.rules.forEach((r, i) => { out[k(`rule.${i}`)] = r.wording; });
    // Island names are shared by every chart of the level (same id, same name); clues only on the level map.
    for (const chart of [d.map, charts().includes('solution') ? d.solution : null, charts().includes('other') ? d.other : null].filter(Boolean)) {
      for (const isl of chart.islands) if (isl.name && !(k(`island.${isl.id}`) in out)) out[k(`island.${isl.id}`)] = isl.name;
    }
    for (const isl of d.map.islands) if (isl.note) out[k(`note.${isl.id}`)] = isl.note;
    if (d.type === 'build') {
      [d.chart1, d.chart2].forEach((m, n) => { if (m && charts().includes(`chart${n + 1}`)) for (const isl of m.islands) if (isl.name) out[k(`chart${n}.${isl.id}`)] = isl.name; });
    }
    return out;
  }

  // ---------------------------------------------------------------- charts and the canvas

  /** The maps the questions use (beyond the level map they may show a reference solution or map B). */
  function usedMaps() {
    const used = new Set();
    for (const c of d.questions) {
      if (c.type === 'point') used.add(c.onMap);
      else if (c.show === 'two') c.two.forEach((m) => used.add(m));
      else if (c.show !== 'none' && c.show !== 'own') used.add(c.show);
      if (c.type === 'voyage') for (const w of c.want) if (w.on !== 'set') used.add(w.on);
    }
    return used;
  }
  const charts = () => {
    const extra = d.type !== 'build' ? [] : ['and', 'or', 'minus', 'xor'].includes(d.targetMode) ? ['chart1', 'chart2'] : d.targetMode === 'not' ? ['chart1'] : d.targetMode === 'subset' ? ['clone'] : [];
    const used = usedMaps();
    return ['map', ...(d.type === 'build' || used.has('solution') ? ['solution'] : []), ...extra, ...(d.type === 'differ' || used.has('other') ? ['other'] : [])];
  };
  let tab = 'map';
  let editors = {};
  let message = null;

  function makeEditors() {
    for (const c of ['solution', 'other', 'chart1', 'chart2', 'clone']) if (charts().includes(c) && !d[c]) d[c] = A.clone(d.map);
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
    // Saved maps (💾 Save as a map): copy one in, or show it above a question (a grid of maps).
    shelf: () => U.savedMaps().map((s, index) => ({ name: s.name, map: s.map, group: 'saved', index })),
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
    const forQuestions = (tab === 'solution' && d.type !== 'build') || (tab === 'other' && d.type !== 'differ');
    $('d-tab-help').textContent = t(forQuestions ? 'designer.tabHelpQuestionMap' : { map: 'designer.tabHelpMap', solution: 'designer.tabHelpSolution', other: 'designer.tabHelpOther', chart1: 'designer.tabHelpChart', chart2: 'designer.tabHelpChart', clone: 'designer.tabHelpClone' }[tab]);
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
    $('d-type').replaceChildren(...TYPES.map((ty) => U.htmlEl('option', { value: ty }, t(`designer.type.${ty}`))));
    bind('d-id', 'id');
    const typeHelp = () => { $('d-type-help').textContent = t(`designer.typeHelp.${d.type}`); };
    const completeLabel = () => { $('d-complete-label').textContent = t('designer.complete', { kind: d.kind.toUpperCase() }); };
    const lessonOnly = () => { for (const id of ['d-kind', 'd-complete']) $(id).closest('label').hidden = d.type === 'lesson'; };
    bind('d-type', 'type', { onChange: () => { typeHelp(); lessonOnly(); makeEditors(); renderGoal(); renderQuestions(); renderChart(); } });
    lessonOnly();
    bind('d-kind', 'kind', { onChange: () => { completeLabel(); for (const e of Object.values(editors)) e.setKind(d.kind); renderChart(); } });
    typeHelp();
    completeLabel();
    bind('d-complete', 'requireComplete', { checkbox: true });
    bind('d-title', 'title');
    bind('d-intro', 'intro');
    bind('d-hints', 'hints');
    bind('d-goal-line', 'goalLine');
    renderAlphabet();
    renderGoal();
    renderQuestions();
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
      for (const m of ['regex', 'lists', 'solution', 'and', 'or', 'minus', 'xor', 'not', 'subset']) {
        const l = U.htmlEl('label', { class: 'inline' });
        const r = U.htmlEl('input', { type: 'radio', name: 'd-target', value: m });
        r.checked = d.targetMode === m;
        r.onchange = () => { d.targetMode = m; makeEditors(); save(); staleChecks(); renderGoal(); renderChart(); };
        l.append(r, document.createTextNode(` ${t(`designer.target.${m}`)}`));
        parts.push(l);
      }
      if (d.targetMode === 'regex') {
        parts.push(labelled('designer.targetRegex', input('targetRegex', { placeholder: 'r(b∪g)*', cls: 'mono' })));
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
      const classic = U.htmlEl('label', { class: 'inline' });
      const box2 = U.htmlEl('input', { type: 'checkbox' });
      box2.checked = !!d.classicOps;
      box2.onchange = () => { d.classicOps = box2.checked; save(); staleChecks(); };
      classic.append(box2, document.createTextNode(` ${t('designer.classicOps')}`));
      parts.push(classic);
    } else if (d.type === 'lesson') {
      parts.push(U.htmlEl('p', { class: 'muted' }, t('designer.lessonNote')));
    } else {
      parts.push(U.htmlEl('p', { class: 'muted' }, t('designer.noGoalFields')));
    }
    box.replaceChildren(...parts);
  }

  // ---------------------------------------------------------------- questions (questions.js cards)

  const MAPS = ['map', 'solution', 'other'];
  const mapName = (m) => t({ map: 'designer.tabMap', solution: 'designer.tabSolution', other: 'designer.tabOther' }[m]);
  const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);
  const chartOf = (m) => d[m] || d.map;
  const islandLabel = (isl) => (isl.name && isl.name !== isl.id ? `${isl.id} (${isl.name})` : isl.id);
  const routeLabel = (r) => `${r.from} —${r.color || 'ε'}→ ${r.to}`;
  let radios = 0; // unique names for each card's radio buttons
  function qChanged() { save(); staleChecks(); }
  /** A question now uses (or stops using) the solution or map B: show its tab, or hide it. */
  function mapsMayHaveChanged() {
    const now = charts().join();
    if (now === shownCharts) return;
    shownCharts = now;
    makeEditors();
    renderChart();
  }
  let shownCharts = '';

  function select(pairs, value, onchange) {
    const s = U.htmlEl('select');
    for (const [v, label] of pairs) s.appendChild(U.htmlEl('option', { value: v }, label));
    s.value = value;
    s.onchange = () => onchange(s.value);
    return s;
  }
  function area(value, rows, oninput, attrs = {}) {
    const e = U.htmlEl('textarea', { rows, ...attrs });
    e.value = value;
    e.oninput = () => { oninput(e.value); qChanged(); };
    return e;
  }
  function text(value, oninput, attrs = {}) {
    const e = U.htmlEl('input', { type: 'text', ...attrs });
    e.value = value;
    e.oninput = () => { oninput(e.value); qChanged(); };
    return e;
  }
  const field = (key, el) => { const l = U.htmlEl('label', {}, t(key)); l.appendChild(el); return l; };
  function tick(key, on, onchange, type = 'checkbox', name = '') {
    const l = U.htmlEl('label', { class: 'inline' });
    const c = U.htmlEl('input', { type, ...(name ? { name } : {}) });
    c.checked = on;
    c.onchange = () => { onchange(c.checked); qChanged(); };
    l.append(c, document.createTextNode(` ${key.startsWith('designer.') ? t(key) : key}`));
    return l;
  }

  /** A list of items (one per line) with its "math" switch; `after` redraws what depends on the list. */
  function listField(c, name, key, after = () => {}) {
    const wrap = U.htmlEl('div');
    wrap.append(
      field(key, area(c[name].join('\n'), Math.max(3, c[name].length + 1), (v) => { c[name] = lines(v); after(); })),
      tick('designer.q.math', c.math[name], (on) => { c.math[name] = on; }),
    );
    return wrap;
  }
  const label = (c, name, k) => c[name][k] || `${k + 1}`;

  /** The fields of each question type. */
  const EDIT = {
    choose(c) {
      const ans = U.htmlEl('div', { class: 'q-answers' });
      const name = `q-right-${++radios}`;
      const draw = () => {
        if (c.answer >= c.options.length) c.answer = 0;
        ans.replaceChildren(U.htmlEl('p', { class: 'muted small-text' }, t('designer.q.rightOne')),
          ...c.options.map((_, k) => tick(label(c, 'options', k), c.answer === k, (on) => { if (on) c.answer = k; }, 'radio', name)));
      };
      draw();
      return [listField(c, 'options', 'designer.q.options', draw), ans];
    },
    pick(c) {
      const ans = U.htmlEl('div', { class: 'q-answers' });
      const draw = () => {
        c.answers = c.answers.filter((k) => k < c.options.length);
        ans.replaceChildren(U.htmlEl('p', { class: 'muted small-text' }, t('designer.q.rightMany')),
          ...c.options.map((_, k) => tick(label(c, 'options', k), c.answers.includes(k), (on) => { c.answers = on ? [...c.answers, k].sort((a, b) => a - b) : c.answers.filter((x) => x !== k); })));
      };
      draw();
      return [listField(c, 'options', 'designer.q.options', draw), ans];
    },
    number(c) {
      const e = U.htmlEl('input', { type: 'number', step: '1' });
      e.value = c.answer;
      e.oninput = () => { c.answer = e.value === '' ? '' : Number(e.value); qChanged(); };
      return [field('designer.q.answerNumber', e)];
    },
    order(c) {
      return [listField(c, 'steps', 'designer.q.steps')];
    },
    match(c) {
      const ans = U.htmlEl('div', { class: 'q-answers' });
      const draw = () => {
        c.match = c.left.map((_, i) => (c.match[i] !== undefined && c.match[i] < c.right.length ? c.match[i] : 0));
        ans.replaceChildren(U.htmlEl('p', { class: 'muted small-text' }, t('designer.q.pairs')), ...c.left.map((_, i) => {
          const row = U.htmlEl('label', { class: 'q-pair' }, label(c, 'left', i));
          row.appendChild(select(c.right.map((_, k) => [String(k), label(c, 'right', k)]), String(c.match[i]), (v) => { c.match[i] = Number(v); qChanged(); }));
          return row;
        }));
      };
      draw();
      return [listField(c, 'left', 'designer.q.left', draw), listField(c, 'right', 'designer.q.rightItems', draw), ans];
    },
    voyage(c) {
      const box = U.htmlEl('div', { class: 'q-answers' });
      const draw = () => {
        const rows = c.want.map((w, i) => {
          const row = U.htmlEl('div', { class: 'q-want' });
          row.appendChild(select([...MAPS.map((m) => [m, mapName(m)]), ['set', t('designer.q.inCode')]], w.on, (v) => { w.on = v; qChanged(); draw(); mapsMayHaveChanged(); }));
          if (w.on === 'set') row.append(text(w.set, (v) => { w.set = v; }, { class: 'mono', dir: 'ltr', placeholder: t('designer.q.codePlaceholder') }),
            text(w.wrong || '', (v) => { w.wrong = v; }, { placeholder: t('designer.q.setWrong') }));
          else {
            row.appendChild(select(['wins', 'loses', 'ends', 'treasure', 'stranded', 'lost'].map((x) => [x, t(`designer.q.want.${x}`)]), w.test, (v) => { w.test = v; qChanged(); draw(); }));
            if (w.test === 'ends') {
              const isl = chartOf(w.on).islands;
              if (!isl.some((x) => x.id === w.island)) w.island = isl[0] ? isl[0].id : '';
              row.appendChild(select(isl.map((x) => [x.id, islandLabel(x)]), w.island, (v) => { w.island = v; qChanged(); }));
            }
          }
          if (c.want.length > 1) row.appendChild(U.button('✕', () => { c.want.splice(i, 1); qChanged(); draw(); mapsMayHaveChanged(); }, { cls: 'q-move' }));
          return row;
        });
        box.replaceChildren(U.htmlEl('p', { class: 'muted small-text' }, t('designer.q.want')), ...rows,
          U.button(t('designer.q.addCondition'), () => { c.want.push({ on: 'map', test: 'wins', island: '', set: '' }); qChanged(); draw(); }),
          tick('designer.q.shortest', c.shortest, (on) => { c.shortest = on; }));
      };
      draw();
      return [box];
    },
    point(c) {
      const box = U.htmlEl('div', { class: 'q-answers' });
      const draw = () => {
        const parts = [
          field('designer.q.what', select(['island', 'route'].map((x) => [x, t(`designer.q.what.${x}`)]), c.what, (v) => { c.what = v; c.points = []; if (v === 'route') c.from = 'answers'; qChanged(); draw(); })),
          field('designer.q.onMap', select(MAPS.map((m) => [m, mapName(m)]), c.onMap, (v) => { c.onMap = v; c.points = []; qChanged(); draw(); mapsMayHaveChanged(); })),
        ];
        if (c.what === 'island') parts.push(field('designer.q.from', select(['answers', 'endOf'].map((x) => [x, t(`designer.q.from.${x}`)]), c.from, (v) => { c.from = v; qChanged(); draw(); })));
        const m = chartOf(c.onMap);
        if (c.from === 'endOf' && c.what === 'island') {
          parts.push(field('designer.q.endOf', text(c.endOf || 'ε', (v) => { c.endOf = v.trim() === 'ε' ? '' : v.trim(); }, { class: 'mono', dir: 'ltr' })));
        } else {
          const items = c.what === 'island' ? m.islands.map((x) => [x.id, islandLabel(x)]) : m.routes.map((r, k) => [k, routeLabel(r)]);
          parts.push(U.htmlEl('p', { class: 'muted small-text' }, t('designer.q.rightMany')),
            ...items.map(([v, l]) => tick(l, c.points.includes(v), (on) => { c.points = on ? [...c.points, v] : c.points.filter((x) => x !== v); })));
        }
        box.replaceChildren(...parts);
      };
      draw();
      return [box];
    },
  };

  /** Which map(s) a question shows above it (point questions draw their own). */
  function showEditor(c) {
    const box = U.htmlEl('div');
    const draw = () => {
      const parts = [field('designer.q.show', select([['none', t('designer.q.showNone')], ...MAPS.map((m) => [m, mapName(m)]), ['two', t('designer.q.showTwo')], ['own', t('designer.q.showOwn')]], c.show, (v) => { c.show = v; qChanged(); draw(); mapsMayHaveChanged(); }))];
      if (c.show === 'own') {
        // Maps of the question's own, copied from the saved maps: each with a short name (N1, D3, …).
        const saved = U.savedMaps();
        c.own = c.own || [];
        parts.push(U.htmlEl('p', { class: 'muted small-text' }, t(saved.length ? 'designer.q.ownHelp' : 'designer.q.ownNone')));
        c.own.forEach((e, n) => {
          const row = U.htmlEl('div', { class: 'q-two' });
          const names = saved.map((s, k) => [String(k), s.name]);
          const at = saved.findIndex((s) => JSON.stringify(s.map) === JSON.stringify(e.map));
          row.append(text(e.name, (v) => { e.name = v; }, { placeholder: t('designer.q.ownName'), dir: 'ltr' }),
            select([['', t('designer.q.ownPick')], ...names], at < 0 ? '' : String(at), (v) => { if (v !== '') { e.map = JSON.parse(JSON.stringify(saved[Number(v)].map)); qChanged(); } }),
            U.button(t('designer.remove'), () => { c.own.splice(n, 1); qChanged(); draw(); }, { cls: 'small-btn' }));
          parts.push(row);
        });
        if (saved.length) parts.push(U.button(t('designer.q.ownAdd'), () => { c.own.push({ name: '', map: JSON.parse(JSON.stringify(saved[0].map)) }); qChanged(); draw(); }, { cls: 'small-btn' }));
      }
      if (c.show === 'two') {
        c.two.forEach((m, n) => {
          const row = U.htmlEl('div', { class: 'q-two' });
          row.append(select(MAPS.map((x) => [x, mapName(x)]), m, (v) => { c.two[n] = v; qChanged(); mapsMayHaveChanged(); }),
            text(c.captions[n], (v) => { c.captions[n] = v; }, { placeholder: t('designer.q.caption') }));
          parts.push(row);
        });
      }
      box.replaceChildren(...parts);
    };
    draw();
    return box;
  }

  /** Ask the question right here, with the real engine (questions.js). */
  function preview(c, box) {
    const id = 'designer-preview';
    const lesson = d.type === 'lesson';
    const { questions, strings } = Q.fromCards([c], id, lesson);
    const level = { id, goal: { type: lesson ? 'lesson' : 'preview', questions, ...(d.other ? { other: d.other } : {}) }, map: d.map, ...(d.solution ? { solution: d.solution } : {}) };
    box.hidden = false;
    const problems = Q.problems(level);
    if (problems.length) {
      box.replaceChildren(U.htmlEl('div', { class: 'status lose' }, `${t('designer.q.previewProblems')} ${problems.join('; ')}`));
      return;
    }
    I18n.addStrings(I18n.lang, strings);
    Q.ask(box, level, () => box.appendChild(U.htmlEl('div', { class: 'status win' }, t('designer.q.previewDone'))), { steps: lesson });
  }

  function questionCard(c, i) {
    const card = U.htmlEl('section', { class: 'q-card' });
    const head = U.htmlEl('div', { class: 'q-card-head' });
    const move = (to) => { const [x] = d.questions.splice(i, 1); d.questions.splice(to, 0, x); qChanged(); renderQuestions(); };
    head.append(U.htmlEl('strong', {}, t('designer.q.title', { n: i + 1, type: t(`designer.q.type.${c.type}`) })),
      U.button('↑', () => move(i - 1), { enabled: i > 0, cls: 'q-move' }),
      U.button('↓', () => move(i + 1), { enabled: i < d.questions.length - 1, cls: 'q-move' }),
      U.button(t('designer.remove'), () => { d.questions.splice(i, 1); qChanged(); renderQuestions(); mapsMayHaveChanged(); }));
    head.querySelectorAll('.q-move')[0].setAttribute('aria-label', t('designer.q.up', { n: i + 1 }));
    head.querySelectorAll('.q-move')[1].setAttribute('aria-label', t('designer.q.down', { n: i + 1 }));
    card.appendChild(head);
    if (d.type === 'lesson') card.appendChild(field('designer.q.step', area(c.step, 3, (v) => { c.step = v; })));
    card.appendChild(field('designer.q.recap', area(c.recap || '', 1, (v) => { c.recap = v; })));
    card.appendChild(field('designer.q.text', area(c.text, 2, (v) => { c.text = v; })));
    card.append(...EDIT[c.type](c));
    if (c.type !== 'point') card.appendChild(showEditor(c));
    card.appendChild(field('designer.q.why', area(c.why, 2, (v) => { c.why = v; })));
    const box = U.htmlEl('div', { class: 'q-preview' });
    box.hidden = true;
    card.append(U.button(t('designer.q.preview'), () => preview(c, box)), box);
    return card;
  }

  function renderQuestions() {
    const type = select(Q.TYPES.map((ty) => [ty, t(`designer.q.type.${ty}`)]), 'choose', () => {});
    const add = U.htmlEl('div', { class: 'buttons q-add' });
    add.append(type, U.button(t('designer.q.add'), () => { d.questions.push(Q.blankCard(type.value)); qChanged(); renderQuestions(); mapsMayHaveChanged(); }));
    $('d-questions-help').textContent = t(d.type === 'lesson' ? 'designer.questionsHelpLesson' : 'designer.questionsHelp');
    $('d-questions').replaceChildren(...d.questions.map(questionCard), add);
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
    // A game level reworked after the review has no intro: its "You'll learn" line is in the class notes.
    const learnLine = ArghLevels.LEVELS.some((l) => l.id === level.id && !l.custom) && !I18n.has(`level.${level.id}.intro`, 'en');
    lastCheck = LevelCheck.check(level, textForCheck(), { existingIds, learnLine });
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
    shownCharts = charts().join();
    makeEditors();
    canvas.reset(d.alphabet[0]);
    canvas.activate();
    renderForm();
    renderChart();
    staleChecks();
  }
  start();
})();
