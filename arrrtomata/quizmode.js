/*
 * Arrrtomata — the quiz screen (#/quiz/<chapter>, review notes F026, F027, F052). The rules are in
 * quiz.js, the quizzes in quizzes.js.
 *
 * Every item is on one page, answered like an exam: in any order, with no verdict, hint or answer
 * until the player hands the quiz in. Answers are kept in this browser while working. Handed in,
 * each item gets ✓ or ✗; a passed quiz also shows every answer. A failed one can be taken again,
 * from blank.
 *
 * Items: the questions of questions.js (Questions.field), "draw a map" (a map editor of its own:
 * ChartCanvas + MapEditor, with test voyages), "write parrot code" (RegexInput) and "write a
 * formula" (only the item's buttons: L, K, ∩, ᶜ, …).
 */
const QuizMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const draftKey = (chapterId) => `arghhtomata:quiz-draft:${chapterId}`;
  const state = { quiz: null, fields: [], graded: null, confirming: false, onDone: null, loading: false };
  const text = (quiz, i, part = '') => t(`quiz.${quiz.chapter}.q.${i}${part}`);

  // ---------------------------------------------------------------- answers kept while working

  const pack = (v) => (v instanceof Set ? { set: [...v] } : v);
  const unpack = (v) => (v && typeof v === 'object' && Array.isArray(v.set) ? new Set(v.set) : v);
  function saveDraft() {
    if (!state.quiz || state.graded || state.loading) return; // not while the fields are being built
    localStorage.setItem(draftKey(state.quiz.chapter), JSON.stringify(state.fields.map((f) => pack(f.answer))));
  }
  function loadDraft(chapterId) {
    try { return (JSON.parse(localStorage.getItem(draftKey(chapterId))) || []).map(unpack); } catch (e) { return []; }
  }

  // ---------------------------------------------------------------- a map to draw

  /** Only one map editor listens to the keyboard at a time: the one being worked on. */
  function activate(field) {
    for (const f of state.fields) if (f.canvas && f !== field) f.canvas.deactivate();
    if (field.canvas && !field.locked) field.canvas.activate();
  }

  function drawField(quiz, i) {
    const item = quiz.items[i];
    const level = Quiz.levelOf(quiz, i);
    const alphabet = Quiz.alphabetOf(quiz, item);
    const kind = item.kind || 'dfa';
    const blank = () => item.start ? JSON.parse(JSON.stringify(item.start)) : { alphabet, start: null, islands: [], routes: [] };
    let editor = new MapEditor({ kind, map: blank() });
    let message = null;
    let test = null;
    const el = U.htmlEl('div', { class: 'q-body quiz-draw' });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = `quiz-map-${i}`; // the art layer keys its arrowheads by the svg's id
    svg.setAttribute('viewBox', '0 0 640 380');
    svg.setAttribute('class', 'quiz-map');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', t('map.aria'));
    const tools = U.htmlEl('div', { class: 'buttons tools-row' });
    const colors = U.htmlEl('div', { class: 'buttons' });
    const hint = U.htmlEl('p', { class: 'hint' });
    const msg = U.htmlEl('p', { class: 'build-message', 'aria-live': 'polite' });
    const island = U.htmlEl('section', { class: 'island-editor' });
    const history = U.htmlEl('div', { class: 'buttons' });
    const testBox = U.htmlEl('div', { class: 'quiz-test' });
    const after = U.htmlEl('div', { class: 'quiz-after' });
    const editing = U.htmlEl('div', { class: 'quiz-editing' });
    const rules = U.htmlEl('p', { class: 'muted small-text' }, t(kind === 'nfa' ? 'build.rulesNfa' : 'build.rulesDfa') + (kind === 'dfa' ? ` ${t(item.requireComplete ? 'build.rulesComplete' : 'build.rulesPartial')}` : '')
      + (item.maxIslands ? ` ${t('quiz.maxIslands', { n: item.maxIslands })}` : ''));
    editing.append(rules, tools, colors, hint, msg, island, history, testBox);
    el.append(...Questions.shown(level, i, `quiz-${i}`), svg, editing, after);

    const field = {
      el, canvas: null, locked: false,
      get answer() { return editor.map.islands.length ? editor.toMap() : null; },
      set answer(m) { editor = new MapEditor({ kind, map: blank() }, m || null); render(); },
      lock(result) {
        field.locked = true;
        canvas.deactivate();
        test = null;
        editing.hidden = true;
        after.replaceChildren();
        if (result && result.reveal && !result.right) {
          // The quiz is passed: a map that works, under the player's own.
          const ref = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          ref.id = `quiz-answer-${i}`;
          ref.setAttribute('viewBox', '0 0 640 380');
          ref.setAttribute('class', 'quiz-map');
          ref.setAttribute('role', 'img');
          ref.setAttribute('aria-label', t('answer.mapAria'));
          MapView.draw(ref, Quiz.answerOf(quiz, i), { parrots: U.PARROTS, fleet: [], noShips: true });
          after.append(U.htmlEl('p', {}, t('answer.map')), ref);
        }
        render();
      },
      unlock() { field.locked = false; editing.hidden = false; after.replaceChildren(); field.answer = null; },
    };

    const changed = (res) => {
      message = res && res.message ? { text: res.message, error: !res.ok } : null;
      if (res && res.ok) { test = null; saveDraft(); }
      render();
    };
    const canvas = ChartCanvas.create({
      svg,
      editor: () => editor,
      alphabet: () => alphabet,
      allowCurrents: () => kind === 'nfa',
      boxes: { tools, colors, hint },
      mapOptions: () => ({
        fleet: test ? test.fleet : [],
        lastStep: test ? test.last : null,
        onIslandMenu: field.locked ? undefined : (id, anchor) => {
          const isl = editor.island(id);
          IslandText.popup(anchor, { name: isl.name, alphabet, onSave: (v) => { editor.rename(id, v); saveDraft(); canvas.draw(); } });
        },
      }),
      onChange: changed,
      onMoved: () => saveDraft(),
      onRender: () => render(),
    });
    field.canvas = canvas;
    canvas.reset(alphabet[0]);
    el.addEventListener('pointerdown', () => activate(field), true);
    el.addEventListener('focusin', () => activate(field));

    function renderIsland() {
      const isl = canvas.selected && editor.island(canvas.selected);
      island.hidden = !isl || field.locked;
      if (!isl || field.locked) return;
      const id = isl.id;
      const box = U.htmlEl('input', { type: 'checkbox' });
      box.checked = !!isl.treasure;
      box.onchange = () => changed(editor.setTreasure(id, box.checked));
      const label = U.htmlEl('label', { class: 'inline' });
      label.append(box, document.createTextNode(t('build.treasure')));
      const start = editor.map.start === id
        ? U.htmlEl('p', { class: 'muted' }, t('build.isHarbor'))
        : U.button(t('build.makeHarbor'), () => changed(editor.setStart(id)));
      island.replaceChildren(U.htmlEl('h3', {}, t('build.islandTitle', { id })), U.htmlEl('p', { class: 'muted small-text' }, t('islandtext.renameHint')), label, start);
    }

    function renderTest() {
      const input = U.htmlEl('input', { type: 'text', dir: 'ltr', autocomplete: 'off', placeholder: t('test.placeholder'), 'aria-label': t('quiz.testAria') });
      if (test) input.value = test.word;
      const sail = () => {
        const map = editor.toMap();
        if (Automaton.validate(map).length) { message = { text: t('build.needHarbor'), error: true }; return render(); }
        const w = [...input.value].filter((c) => alphabet.includes(c)).join('');
        const r = Automaton.run(map, w);
        test = { word: w, fleet: r.fleet, outcome: r.outcome, last: r.trace[r.trace.length - 1] };
        render();
      };
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sail(); });
      const row = U.htmlEl('div', { class: 'buttons' });
      row.append(input, ...alphabet.map((c) => U.parrotButton(c, () => { input.value += c; })),
        U.button('⌫', () => { input.value = input.value.slice(0, -1); }), U.button(t('test.sail'), sail));
      const parts = [U.htmlEl('p', { class: 'muted small-text' }, t('quiz.test')), row];
      // Where the voyage ends, never whether that is right: that waits until the quiz is handed in.
      if (test) parts.push(U.htmlEl('p', { class: 'log-entry' }, t('test.result', { word: U.word(test.word), outcome: U.outcomeText(editor.map, test.outcome, test.fleet) })));
      testBox.replaceChildren(...parts);
    }

    function render() {
      canvas.draw();
      if (field.locked) return;
      canvas.renderTools();
      msg.hidden = !message;
      msg.className = `build-message${message && message.error ? ' error' : ''}`;
      msg.textContent = message ? message.text : '';
      renderIsland();
      history.replaceChildren(
        U.button(t('build.undo'), () => { if (editor.undo()) changed({ ok: true }); }, { enabled: editor.canUndo }),
        U.button(t('build.redo'), () => { if (editor.redo()) changed({ ok: true }); }, { enabled: editor.canRedo }),
        U.button(t('build.startOver'), () => { canvas.selected = null; changed(editor.resetToStart()); }),
      );
      renderTest();
    }
    render();
    return field;
  }

  // ---------------------------------------------------------------- parrot code to write

  function codeField(quiz, i) {
    const item = quiz.items[i];
    const level = Quiz.levelOf(quiz, i);
    const alphabet = Quiz.alphabetOf(quiz, item);
    const el = U.htmlEl('div', { class: 'q-body quiz-code' });
    const box = U.htmlEl('div', { class: 'quiz-code-input' });
    const after = U.htmlEl('div', { class: 'quiz-after' });
    const parts = [...Questions.shown(level, i, `quiz-${i}`)];
    if (item.map && !item.show) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.id = `quiz-map-${i}`;
      svg.setAttribute('viewBox', '0 0 640 380');
      svg.setAttribute('class', 'quiz-map');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', t('map.aria'));
      MapView.draw(svg, item.map, { parrots: U.PARROTS, fleet: [], noShips: true });
      parts.push(svg);
    }
    el.append(...parts, box, after);
    const input = RegexInput.create(box, { alphabet, onChange: () => saveDraft() });
    const field = {
      el,
      get answer() { return input.value.trim() ? input.value : null; },
      set answer(v) { input.value = v || ''; },
      lock(result) {
        for (const c of box.querySelectorAll('input, button')) c.disabled = true;
        after.replaceChildren();
        if (result && result.reveal && !result.right) {
          const p = U.htmlEl('p', {}, t('answer.code'));
          p.append(' ', U.htmlEl('code', { class: 'answer-code', dir: 'ltr' }, Quiz.answerOf(quiz, i)));
          after.appendChild(p);
          if (input.value.includes('+')) after.appendChild(U.htmlEl('p', { class: 'muted' }, t('code.plusNote')));
        }
      },
      unlock() { for (const c of box.querySelectorAll('input, button')) c.disabled = false; after.replaceChildren(); input.value = ''; },
    };
    return field;
  }

  // ---------------------------------------------------------------- a formula, with the item's buttons only

  function formulaField(quiz, i) {
    const item = quiz.items[i];
    let value = '';
    let locked = false;
    const el = U.htmlEl('div', { class: 'q-body quiz-formula' });
    const view = U.htmlEl('div', { class: 'formula-view', dir: 'ltr', 'aria-live': 'polite' });
    const note = U.htmlEl('p', { class: 'muted small-text' });
    const keys = U.htmlEl('div', { class: 'buttons regex-keys' });
    const after = U.htmlEl('div', { class: 'quiz-after' });
    el.append(view, note, keys, after);
    const set = (v) => { value = v; draw(); saveDraft(); };
    function draw() {
      // ᶜ is drawn as a superscript c: the modifier glyph is spaced too wide in most fonts.
      view.replaceChildren(...(value ? [...value].map((s) => (s === 'ᶜ' ? U.htmlEl('sup', {}, 'c') : s)) : ['…']));
      view.classList.toggle('empty', !value);
      let ok = true;
      try { Quiz.formula(value, item.symbols); } catch (e) { ok = false; }
      // Whether it reads as a formula, never whether it is the right one.
      note.textContent = !value ? t('quiz.formulaHelp') : ok ? '' : t('quiz.formulaUnfinished');
      const named = (b, label) => { b.title = label; b.setAttribute('aria-label', label); return b; };
      keys.replaceChildren(
        ...item.symbols.map((s) => {
          const b = U.button(s, () => set(value + s), { enabled: !locked, cls: 'op-btn formula-key' });
          b.dataset.symbol = s;
          if (s === 'ᶜ') { b.replaceChildren(U.htmlEl('sup', {}, 'c')); named(b, t('quiz.formulaComplement')); }
          return b;
        }),
        named(U.button('⌫', () => set([...value].slice(0, -1).join('')), { enabled: !locked && !!value, cls: 'op-btn formula-key formula-del' }), t('quiz.formulaDelete')),
        named(U.button('✕', () => set(''), { enabled: !locked && !!value, cls: 'op-btn formula-key' }), t('quiz.formulaClear')),
      );
    }
    draw();
    return {
      el,
      get answer() { return value || null; },
      set answer(v) { value = v || ''; draw(); },
      lock(result) {
        locked = true;
        draw();
        after.replaceChildren();
        if (result && result.reveal && !result.right) {
          const p = U.htmlEl('p', {}, t('quiz.formulaAnswer'));
          p.append(' ', U.htmlEl('code', { class: 'answer-code', dir: 'ltr' }, Quiz.answerOf(quiz, i)));
          after.appendChild(p);
        }
      },
      unlock() { locked = false; value = ''; after.replaceChildren(); draw(); },
    };
  }

  // ---------------------------------------------------------------- a question

  function questionField(quiz, i) {
    const level = Quiz.levelOf(quiz, i);
    const f = Questions.field(level, i, { onChange: () => saveDraft(), idBase: `quiz-${i}` });
    return {
      el: f.el,
      get answer() { return f.answer; },
      set answer(v) { f.answer = v === undefined || v === null ? Questions.blankAnswer(level, i) : v; },
      lock(result) {
        // A passed quiz shows the right answer in place of a wrong one.
        if (result && result.reveal && !result.right) f.answer = Quiz.answerOf(quiz, i);
        f.lock(result && result.reveal ? { pass: true } : null);
      },
      unlock() { f.unlock(); f.answer = Questions.blankAnswer(level, i); },
    };
  }

  // ---------------------------------------------------------------- the screen

  /** Open the quiz of a chapter. onDone(next) leads on: { chapter } (its card) or { levelId }. */
  function enter(quiz, { onDone }) {
    state.quiz = quiz;
    state.graded = null;
    state.confirming = false;
    state.onDone = onDone;
    const ch = ArghChapters.find((c) => c.id === quiz.chapter);
    $('quiz-chapter').textContent = `${HomeScreen.badge(ch)}. ${t(`chapter.${ch.id}.title`)}`;
    $('quiz-title').textContent = t('quiz.title', { chapter: t(`chapter.${ch.id}.title`) });
    $('quiz-nav').replaceChildren(U.button(t('level.back'), () => onDone({ chapter: ch.id })));
    const draft = loadDraft(quiz.chapter);
    state.loading = true;
    state.fields = quiz.items.map((item, i) => {
      const type = Quiz.typeOf(item);
      return type === 'draw' ? drawField(quiz, i) : type === 'code' ? codeField(quiz, i) : type === 'formula' ? formulaField(quiz, i) : questionField(quiz, i);
    });
    state.fields.forEach((f, i) => { if (draft[i] !== undefined && draft[i] !== null) f.answer = draft[i]; });
    state.loading = false;
    renderIntro();
    $('quiz-items').replaceChildren(...quiz.items.map((item, i) => {
      const li = U.htmlEl('li', { class: 'quiz-item', id: `quiz-item-${i}` });
      const head = U.htmlEl('div', { class: 'quiz-item-head' });
      head.append(U.htmlEl('span', { class: 'quiz-num' }, t('quiz.item', { n: i + 1, total: quiz.items.length })));
      if (item.construction) head.appendChild(U.htmlEl('span', { class: 'quiz-tag' }, t('quiz.construction')));
      head.appendChild(U.htmlEl('span', { class: 'quiz-mark', 'aria-live': 'polite' }));
      li.append(head, U.htmlEl('p', { class: 'q-text' }, text(quiz, i)), state.fields[i].el, U.htmlEl('div', { class: 'quiz-why' }));
      return li;
    }));
    renderSubmit();
  }
  function leave() {
    for (const f of state.fields) if (f.canvas) f.canvas.deactivate();
    state.quiz = null;
    state.fields = [];
  }

  function renderIntro() {
    const quiz = state.quiz;
    const rec = U.quizRecord(quiz.chapter);
    const builds = quiz.items.some((it) => it.construction);
    const parts = [
      U.htmlEl('p', {}, t('quiz.intro', { total: quiz.items.length })),
      U.htmlEl('p', { class: 'quiz-rule' }, t(builds ? 'quiz.ruleBuild' : 'quiz.rule', { need: Quiz.need(quiz), total: quiz.items.length })),
    ];
    if (rec && rec.passed) parts.push(U.htmlEl('p', { class: 'quiz-record passed' }, t('quiz.passedBefore')));
    else if (rec) parts.push(U.htmlEl('p', { class: 'quiz-record' }, t('quiz.best', { n: rec.best, total: quiz.items.length })));
    $('quiz-intro').replaceChildren(...parts);
  }

  function renderSubmit() {
    const box = $('quiz-submit');
    const quiz = state.quiz;
    if (state.graded) return renderResult();
    const answers = state.fields.map((f) => f.answer);
    const blank = quiz.items.filter((item, i) => !answeredItem(quiz, i, answers[i])).length;
    const parts = [];
    if (state.confirming) {
      const ask = U.htmlEl('div', { class: 'answer-confirm' });
      ask.append(U.htmlEl('p', {}, I18n.plural('quiz.blank', blank)));
      const row = U.htmlEl('div', { class: 'buttons' });
      row.append(U.button(t('quiz.handInAnyway'), handIn, { primary: true }), U.button(t('quiz.keepWorking'), () => { state.confirming = false; renderSubmit(); }));
      ask.appendChild(row);
      parts.push(ask);
    } else {
      parts.push(U.button(t('quiz.handIn'), () => {
        const left = quiz.items.filter((item, i) => !answeredItem(quiz, i, state.fields[i].answer)).length;
        if (left) { state.confirming = true; renderSubmit(); } else handIn();
      }, { primary: true, cls: 'quiz-hand-in' }));
      parts.push(U.htmlEl('p', { class: 'muted small-text' }, t('quiz.handInNote')));
    }
    box.replaceChildren(...parts);
  }

  /** Has item i an answer at all (blank ones count as wrong, and the player is asked first)? */
  function answeredItem(quiz, i, answer) {
    if (answer === null || answer === undefined) return false;
    if (!Quiz.isQuestion(quiz.items[i])) return true;
    return Questions.answered(Quiz.levelOf(quiz, i), i, answer);
  }

  function handIn() {
    const quiz = state.quiz;
    const answers = state.fields.map((f, i) => (answeredItem(quiz, i, f.answer) ? f.answer : null));
    const grade = Quiz.grade(quiz, answers);
    const before = Campaign.status(ArghChapters, U.progress, { quizPassed: U.quizPassed });
    U.recordQuiz(quiz.chapter, grade);
    localStorage.removeItem(draftKey(quiz.chapter));
    const after = Campaign.status(ArghChapters, U.progress, { quizPassed: U.quizPassed });
    state.graded = { ...grade, opened: ArghChapters.filter((c) => !c.hidden && after.get(c.id).unlocked && !before.get(c.id).unlocked).map((c) => c.id) };
    state.confirming = false;
    state.fields.forEach((f, i) => {
      const right = grade.results[i].pass;
      f.lock({ right, reveal: grade.passed });
      const li = $(`quiz-item-${i}`);
      li.classList.add(right ? 'right' : 'wrong');
      li.querySelector('.quiz-mark').textContent = right ? t('quiz.right') : t('quiz.wrong');
      // Once passed, every item says why (when it has a why).
      const why = grade.passed ? I18n.opt(`quiz.${quiz.chapter}.q.${i}.why`, '') : '';
      li.querySelector('.quiz-why').replaceChildren(...(why ? [U.htmlEl('p', { class: 'muted' }, why)] : []));
    });
    renderIntro();
    renderSubmit();
    $('quiz-result').focus({ preventScroll: true });
    $('quiz-submit').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function renderResult() {
    const g = state.graded;
    const quiz = state.quiz;
    const ch = ArghChapters.find((c) => c.id === quiz.chapter);
    const box = U.htmlEl('div', { class: `status quiz-result ${g.passed ? 'win' : 'lose'}`, id: 'quiz-result', tabindex: '-1' });
    box.appendChild(U.htmlEl('p', { class: 'quiz-score' }, t(g.passed ? 'quiz.passed' : 'quiz.notYet', { n: g.right, total: g.total })));
    if (!g.passed) {
      const short = g.right < g.need;
      box.appendChild(U.htmlEl('p', {}, t(short && g.constructionsMissed.length ? 'quiz.needBoth' : short ? 'quiz.needMore' : 'quiz.needBuild', { need: g.need })));
      box.appendChild(U.htmlEl('p', {}, t('quiz.again')));
    } else {
      for (const id of g.opened) box.appendChild(U.htmlEl('p', {}, t('won.unlocked', { chapter: t(`chapter.${id}.title`) })));
      box.appendChild(U.htmlEl('p', {}, t('quiz.answersShown')));
    }
    const row = U.htmlEl('div', { class: 'buttons' });
    if (g.passed) {
      const next = ArghChapters.find((c) => c.unlockAfter === ch.id && !c.hidden && c.levels.length);
      if (next) row.appendChild(U.button(t('quiz.nextChapter', { chapter: t(`chapter.${next.id}.title`) }), () => state.onDone({ levelId: Campaign.firstOpen(next.levels, U.progress, U.levelOpened) || next.levels[0] }), { primary: true }));
      const challenge = (ch.challenges || []).find((id) => U.progress(id) === null);
      if (challenge) row.appendChild(U.button(t('won.academy'), () => state.onDone({ levelId: challenge })));
    } else {
      row.appendChild(U.button(t('quiz.retake'), retake, { primary: true }));
    }
    row.appendChild(U.button(t('quiz.toChapter'), () => state.onDone({ chapter: ch.id })));
    box.appendChild(row);
    $('quiz-submit').replaceChildren(box);
  }

  /** Take it again, from blank. */
  function retake() {
    state.graded = null;
    state.fields.forEach((f, i) => {
      f.unlock();
      const li = $(`quiz-item-${i}`);
      li.classList.remove('right', 'wrong');
      li.querySelector('.quiz-mark').textContent = '';
      li.querySelector('.quiz-why').replaceChildren();
    });
    localStorage.removeItem(draftKey(state.quiz.chapter));
    renderSubmit();
    window.scrollTo(0, 0);
  }

  return { enter, leave };
})();
