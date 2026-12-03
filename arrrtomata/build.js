/*
 * Arrrtomata — chart mode: the player draws the map for a build level.
 * Edits go through MapEditor (editor.js); checking goes through Goals.checkChart (goals.js).
 * The player's chart is saved in this browser, per level.
 */
const BuildMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { active: false, level: null, editor: null, message: null, result: null, test: null, attempts: 0 };
  const saveKey = (id) => `arghhtomata:chart:${id}`;
  const ed = () => state.editor;

  function enter(level) {
    state.active = true;
    state.level = level;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(saveKey(level.id))); } catch (e) { saved = null; }
    // Given (fixed) islands take their names and clues from the current language.
    if (saved) {
      for (const isl of saved.islands) {
        const given = level.map.islands.find((g) => g.id === isl.id && g.fixed);
        if (given) Object.assign(isl, { name: given.name, note: given.note });
      }
    }
    state.editor = new MapEditor(level, saved);
    Object.assign(state, { message: null, result: null, test: null, attempts: 0 });
    canvas.reset(level.map.alphabet[0]);
    canvas.activate();
    renderRefs();
    render();
  }
  function leave() {
    state.active = false;
    canvas.deactivate();
  }

  function save() { localStorage.setItem(saveKey(state.level.id), JSON.stringify(ed().map)); }

  /** After an edit: report its message, and if it changed the chart, save and forget old checks. */
  function changed(res) {
    state.message = res?.message ? { text: res.message, error: !res.ok } : null;
    if (res && res.ok) {
      save();
      state.result = null;
      state.test = null;
    }
    render();
  }

  // ---------------------------------------------------------------- the editable chart

  const canvas = ChartCanvas.create({
    svg: $('map'),
    editor: ed,
    alphabet: () => state.level.map.alphabet,
    allowCurrents: () => state.level.kind === 'nfa',
    boxes: { tools: $('build-tools'), colors: $('build-colors'), hint: $('build-hint') },
    mapOptions: () => ({
      fleet: state.test ? state.test.fleet : [],
      lastStep: state.test ? state.test.last : null,
      // Right-click / hold: the island's name and tag, saved in the player's map.
      onIslandMenu: (id, el) => {
        const isl = ed().island(id);
        IslandText.popup(el, {
          name: isl.name, alphabet: state.level.map.alphabet,
          onSave: (value) => { ed().rename(id, value); save(); canvas.draw(); },
        });
      },
    }),
    onChange: changed,
    onMoved: () => (save(), renderPanel()),
    onRender: () => render(),
  });

  // ---------------------------------------------------------------- panel

  const button = U.button;

  function wordChips(words) {
    const span = U.htmlEl('span', { class: 'word-list' });
    for (const w of words) {
      const item = U.htmlEl('span', { class: 'word' });
      if (w === '') item.textContent = 'ε';
      for (const c of w) item.appendChild(U.chip(c));
      span.appendChild(item);
    }
    return span;
  }

  function renderGoal() {
    const { goal, kind, requireComplete } = state.level;
    const box = $('build-goal');
    const impossible = goal.type === 'impossible';
    box.replaceChildren(U.htmlEl('strong', {}, t('build.goal')), document.createTextNode(impossible ? t('impossible.goal') : goal.describe));
    if (goal.labels) box.appendChild(U.htmlEl('p', { class: 'muted small-text' }, t('labels.note')));
    if (goal.target && goal.target.accept) {
      const yes = U.htmlEl('p', { class: 'log-entry' }, t('build.found'));
      yes.appendChild(wordChips(goal.target.accept));
      const no = U.htmlEl('p', { class: 'log-entry' }, t('build.notFound'));
      no.appendChild(wordChips(goal.target.reject || []));
      box.append(yes, no);
    }
    if (goal.showRegex && goal.target && goal.target.regex) {
      const line = U.htmlEl('p', { class: 'code-line' }, t('build.asRegex'));
      line.appendChild(RegexInput.render(goal.target.regex, state.level.map.alphabet));
      box.appendChild(line);
    }
    if (goal.par) box.appendChild(U.htmlEl('p', { class: 'muted' }, t('build.par', U.sizeText(goal.par))));
    $('build-rules').textContent = kind === 'dfa'
      ? `${t('build.rulesDfa')} ${t(requireComplete ? 'build.rulesComplete' : 'build.rulesPartial')}`
      : t('build.rulesNfa');
  }

  function renderTools() {
    canvas.renderTools();
    const msg = $('build-message');
    msg.hidden = !state.message;
    msg.className = `build-message${state.message?.error ? ' error' : ''}`;
    msg.textContent = state.message?.text || '';

    $('build-history').replaceChildren(
      button(t('build.undo'), () => { if (ed().undo()) changed({ ok: true }); }, { enabled: ed().canUndo }),
      button(t('build.redo'), () => { if (ed().redo()) changed({ ok: true }); }, { enabled: ed().canRedo }),
      button(t('build.startOver'), () => { canvas.selected = null; changed(ed().resetToStart()); }),
    );
  }

  function renderIsland() {
    const box = $('build-island');
    const isl = canvas.selected && ed().island(canvas.selected);
    box.hidden = !isl;
    if (!isl) return;
    const id = isl.id;
    const title = U.htmlEl('h3', {}, t('build.islandTitle', { id }) + (isl.fixed ? t('build.fixedTag') : ''));
    const tLabel = U.htmlEl('label', { class: 'inline' });
    const tBox = U.htmlEl('input', { type: 'checkbox' });
    tBox.checked = !!isl.treasure;
    tBox.onchange = () => changed(ed().setTreasure(id, tBox.checked));
    tLabel.append(tBox, document.createTextNode(t('build.treasure')));

    const harbor = ed().map.start === id
      ? U.htmlEl('p', { class: 'muted' }, t('build.isHarbor'))
      : button(t('build.makeHarbor'), () => changed(ed().setStart(id)));

    const parts = [title];
    if (isl.note) parts.push(U.htmlEl('p', { class: 'designer-note' }, t('notes.clue', { note: isl.note })));
    parts.push(U.htmlEl('p', { class: 'muted small-text' }, t('islandtext.renameHint')), tLabel, harbor);
    box.replaceChildren(...parts);
  }

  function renderCheck() {
    const size = Automaton.size(ed().map);
    $('build-size').textContent = t('build.size', U.sizeText(size));
    const check = $('build-check');
    const impossible = state.level.goal.type === 'impossible';
    check.replaceChildren(button(t('build.check'), () => {
      state.result = !ed().map.islands.length ? { pass: false, message: t('build.addFirst') }
        : impossible ? Goals.checkImpossible(state.level, ed().toMap())
        : Goals.checkChart(state.level, ed().toMap());
      state.attempts++;
      if (state.result.pass) U.markSolved(state.level.id, state.result.stars ?? 0);
      render();
    }, { primary: true }));
    if (impossible) {
      // The way to win: realise that no chart can do it (after trying at least once).
      const give = button(t('impossible.giveUp'), () => {
        state.result = { pass: true, message: t('impossible.solved') };
        U.markSolved(state.level.id, 0);
        render();
      }, { enabled: state.attempts > 0 });
      if (!state.attempts) give.title = t('impossible.giveUpNote');
      check.appendChild(give);
    }

    const out = $('build-result');
    const res = state.result;
    out.hidden = !res;
    if (!res) return;
    out.className = `status ${res.pass ? 'win' : 'lose'}`;
    const stars = res.pass && res.stars ? `${'★'.repeat(res.stars)}${'☆'.repeat(3 - res.stars)} ` : '';
    out.replaceChildren(document.createTextNode(stars + res.message));
    if (res.problems && res.problems.length > 1) {
      const ul = U.htmlEl('ul');
      for (const p of res.problems.slice(1)) ul.appendChild(U.htmlEl('li', {}, p));
      out.appendChild(ul);
    }
    if (res.counterexample !== undefined && res.counterexample !== null) {
      const b = button(t('build.sailCounter', { word: t('word.quoted', { w: U.word(res.counterexample) }) }), () => runTest(res.counterexample));
      b.classList.add('below');
      out.appendChild(b);
    }
  }

  // ---------------------------------------------------------------- test voyages

  function runTest(word) {
    const map = ed().toMap();
    const problems = Automaton.validate(map);
    if (problems.length) {
      state.message = { text: t('build.needHarbor'), error: true };
      return render();
    }
    const clean = [...word].filter((c) => map.alphabet.includes(c)).join('');
    const r = Automaton.run(map, clean);
    state.test = { word: clean, trace: r.trace, fleet: r.fleet, outcome: r.outcome, last: r.trace[r.trace.length - 1] };
    $('test-word').value = clean;
    render();
  }

  function renderTest() {
    const input = $('test-word');
    $('test-parrots').replaceChildren(
      ...state.level.map.alphabet.map((c) => U.parrotButton(c, () => { input.value += c; })),
      button('⌫', () => { input.value = input.value.slice(0, -1); }),
      button(t('test.sail'), () => runTest(input.value), { primary: true }),
    );
    const test = state.test;
    const status = $('test-status');
    status.hidden = !test;
    $('test-log').replaceChildren();
    if (!test) return;
    const map = ed().map;
    status.className = `status ${test.outcome === 'treasure' ? 'win' : 'lose'}`;
    status.textContent = t('test.result', { word: U.word(test.word), outcome: U.outcomeText(map, test.outcome, test.fleet) });
    $('test-log').replaceChildren(...test.trace.map((rec, i) => U.htmlEl('li', {}, U.describeStep(map, rec, i))));
  }

  /** Reference charts for the goal (two captains' charts, or the clone chart to redraw). */
  function renderRefs() {
    const target = state.level.goal.target || {};
    const charts = target.charts || (state.level.goal.labels && target.map ? [target.map] : []);
    const box = $('refs');
    box.hidden = !charts.length;
    if (!charts.length) return;
    const title = (n) => (target.combine === 'not' ? t('refs.complement') : target.map ? t('refs.clone') : t('refs.chart', { n: n + 1 }));
    $('refs-grid').replaceChildren(...charts.map((m, n) => {
      const fig = U.htmlEl('figure', { class: 'ref-chart' });
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.id = `ref-${n}`; // the art layer keys its gradients and arrowheads by svg id
      svg.setAttribute('viewBox', '0 0 640 380');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', title(n));
      MapView.draw(svg, m, { parrots: U.PARROTS });
      fig.append(U.htmlEl('figcaption', {}, title(n)), svg);
      return fig;
    }));
  }

  function renderPanel() {
    renderGoal();
    renderTools();
    renderIsland();
    renderCheck();
    renderTest();
  }

  function render() {
    if (!state.active) return;
    canvas.draw();
    renderPanel();
    U.designerTools(state.level, ed().toMap());
  }

  document.addEventListener('arghh:notation', () => { if (state.active) renderPanel(); });
  $('test-word').addEventListener('keydown', (e) => { if (e.key === 'Enter') runTest(e.target.value); });

  return { enter, leave };
})();
