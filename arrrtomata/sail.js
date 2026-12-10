/*
 * Arrrtomata — sail mode: play a voyage on a level's map, one parrot at a time or
 * with the whole word chosen first. Draws what the engine says; holds no game rules.
 * `level` is a localized level (I18n.localizeLevel + IslandText.apply), so island names and texts are filled in.
 */
const SailMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { level: null, voyage: null, wholeWord: false, plan: '', selected: null };

  const map = () => state.level.map;

  function enter(level, { parrots = '' } = {}) {
    state.level = level;
    state.selected = null;
    state.voyage = null;
    state.task = 0;
    state.prevWord = null;
    state.won = false;
    U.designerTools(level, level.map);
    newVoyage();
    for (const c of parrots) {
      if (!state.voyage.isOver && level.map.alphabet.includes(c)) state.voyage.addParrot(c);
    }
    render();
  }

  function newVoyage() {
    state.voyage = new Voyage(state.level, { wholeWord: state.wholeWord });
    state.plan = '';
    render();
  }

  function pressParrot(c) {
    const v = state.voyage;
    if (state.wholeWord) {
      if (v.plan === null) state.plan += c;
    } else if (!v.isOver) {
      v.addParrot(c);
      state.animate = true;
    }
    render();
  }

  /** "Sail to the end": one parrot at a time, each one animated. */
  async function sailToEnd() {
    const v = state.voyage;
    while (!v.isOver && state.voyage === v) {
      v.next();
      renderPanel();
      await MapView.animate($('map'), map(), v.lastStep, mapOptions());
    }
    if (state.voyage === v) render();
  }

  function select(id) {
    state.selected = id;
    drawMap();
  }

  function mapOptions() {
    const v = state.voyage;
    return {
      parrots: U.PARROTS,
      fleet: v.fleet,
      lastStep: v.lastStep,
      celebrate: v.isOver && v.status === 'treasure',
      selected: state.selected,
      onIsland: (id) => select(id),
      onIslandKey: (id) => select(id),
      onIslandMenu: (id, el) => IslandText.edit(state.level, id, el, () => { drawMap(); renderPanel(); }),
    };
  }

  /**
   * goal.beside: a second map (goal.maps[i]) whose own ship sails the same voyage, for comparison.
   * With goal.besideAfterWin it appears only once the level is won (review note F039).
   */
  function drawBeside() {
    const v = state.voyage;
    const beside = state.level.goal.beside;
    if (!v || beside === undefined) return;
    const shown = !state.level.goal.besideAfterWin || state.won || U.progress(state.level.id) !== null;
    for (const id of ['map-label-a', 'map-label-b', 'map2', 'map2-text-box']) $(id).toggleAttribute('hidden', !shown);
    if (!shown) return;
    const other = state.level.goal.maps[beside];
    MapView.draw($('map2'), other, { sea: 'b', parrots: U.PARROTS, fleet: Automaton.run(other, v.word).fleet,
      onIslandMenu: (id, el) => IslandText.edit(state.level, id, el, drawBeside) });
  }

  /** Draw the map; right after a parrot, sail the step instead. */
  function drawMap() {
    const v = state.voyage;
    if (!v) return;
    drawBeside();
    if (state.animate) {
      state.animate = false;
      MapView.animate($('map'), map(), v.lastStep, mapOptions());
    } else MapView.draw($('map'), map(), mapOptions());
  }

  function renderPanel() {
    const v = state.voyage;
    const composing = state.wholeWord && v.plan === null;

    $('deck-label').textContent = t(composing ? 'sail.deckLoad' : 'sail.deck');
    const waiting = composing ? state.plan : v.remaining;
    // The parrots on deck: spoken ones solid, waiting ones faded (all solid while loading them).
    const deck = U.deck(composing ? '' : v.word, waiting, { solidWaiting: composing });
    $('deck').replaceChildren(deck, ...(!v.word && !waiting && U.notation() === 'letters' ? [U.htmlEl('span', { class: 'empty' }, t('sail.none'))] : []));

    const canAdd = state.wholeWord ? composing : !v.isOver;
    $('parrot-buttons').replaceChildren(...map().alphabet.map((c) => U.parrotButton(c, () => pressParrot(c), canAdd)));

    const act = (fn) => () => { fn(); render(); };
    const controls = state.wholeWord
      ? composing
        ? [
          U.button(t('sail.removeLast'), act(() => (state.plan = state.plan.slice(0, -1))), { enabled: state.plan.length > 0 }),
          U.button(t('sail.setSail'), act(() => v.commit(state.plan)), { primary: true }),
        ]
        : [
          U.button(t('sail.next'), act(() => { v.next(); state.animate = true; }), { enabled: !v.isOver, primary: true }),
          U.button(t('sail.toEnd'), sailToEnd, { enabled: !v.isOver }),
          U.button(t('sail.newVoyage'), newVoyage),
        ]
      : [
        U.button(t('sail.undo'), act(() => v.undo()), { enabled: v.word.length > 0 }),
        U.button(t('sail.anchor'), act(() => v.anchor()), { enabled: !v.isOver, primary: true }),
        U.button(t('sail.restart'), newVoyage),
      ];
    $('controls').replaceChildren(...controls);

    const status = $('status');
    status.className = 'status';
    const tasks = state.level.goal.tasks || [];
    const labelling = currentTask() === 'labelAll'; // done by naming islands, not by a voyage
    if (v.isOver && tasks.length && !labelling) {
      // A quest: check this voyage against the current task.
      const res = Goals.checkTask(state.level, v.word, currentTask());
      const last = state.task === tasks.length - 1;
      status.classList.add(res.pass ? 'win' : 'lose');
      const lines = [U.outcomeText(map(), res.outcome, v.fleet)];
      if (res.outcome === 'treasure' || !res.patternOk || (typeof currentTask() === 'object' && currentTask().lose)) lines.push(res.message);
      if (res.pass && last) lines.push(t('task.allDone'));
      status.replaceChildren(...lines.map((l) => U.htmlEl('div', {}, l)));
      if (res.pass && !last) status.appendChild(U.button(t('task.next'), () => { state.prevWord = v.word; state.task++; newVoyage(); }, { primary: true, cls: 'below' }));
      if (res.pass && last && !v.reported) { v.reported = true; U.markSolved(state.level.id); }
    } else if (v.isOver && labelling) {
      status.classList.add(v.status === 'treasure' ? 'win' : 'lose');
      status.textContent = U.outcomeText(map(), v.status, v.fleet);
    } else if (v.isOver) {
      const res = Goals.checkSail(state.level, v.word);
      status.classList.add(res.pass ? 'win' : 'lose');
      const text = U.outcomeText(map(), res.outcome, v.fleet);
      status.textContent = res.patternOk ? text : `${text} ${res.message}`;
      if (res.pass && !v.reported) { v.reported = true; state.won = true; drawBeside(); U.markSolved(state.level.id); } // once per voyage (render runs again)
    } else if (composing) {
      status.textContent = t('sail.composing');
    } else {
      const fleet = v.fleet;
      const where = fleet.length > 1
        ? t('sail.fleetMany', { n: fleet.length, islands: U.names(map(), fleet) })
        : t('sail.fleetOne', { islands: U.names(map(), fleet) });
      status.textContent = t('sail.ifEnded', { where, outcome: U.outcomeText(map(), v.status, fleet) });
    }

    $('log').replaceChildren(...v.trace.map((rec, i) => U.htmlEl('li', {}, U.describeStep(map(), rec, i))));
    renderRules(composing ? state.plan : v.plan !== null ? v.plan : v.word);
    renderTask();
  }

  /** The current task's kind; a task can fork on the previous answer ({ ifEmpty, otherwise }). */
  function currentTask() {
    const task = (state.level.goal.tasks || [])[state.task];
    if (typeof task === 'string' || !task || task.pattern !== undefined) return task;
    return state.prevWord === '' ? task.ifEmpty : task.otherwise;
  }

  /** A task's text: the level's own (always for a task with a rule; level.<id>.task.<kind> may replace a shared one). */
  const taskText = (task) => (typeof task === 'object'
    ? t(`level.${state.level.id}.task.${task.id}`)
    : I18n.opt(`level.${state.level.id}.task.${task}`, t(`task.${task}`)));

  /** The current task of a quest level ("Task 1 of 2: …"). */
  function renderTask() {
    const box = $('sail-task');
    const tasks = state.level.goal.tasks || [];
    // No quest: the goal ("end on treasure") is in Captain Ada's bubble, and there is no task box.
    box.hidden = !tasks.length;
    if (!tasks.length) return;
    box.replaceChildren(
      U.htmlEl('strong', {}, t('task.label', { n: state.task + 1, total: tasks.length })),
      document.createTextNode(` ${taskText(currentTask())}`),
    );
    if (currentTask() === 'labelAll' && IslandText.allLabelled(state.level)) {
      box.append(U.htmlEl('div', { class: 'task-done' }, t('task.labelDone')),
        U.button(t('task.next'), () => { state.task++; IslandText.close(); newVoyage(); }, { primary: true, cls: 'below' }));
    }
  }

  /** The level's rules for the word, each with a live ✓ / ✗ for the parrots chosen so far. */
  function renderRules(word) {
    const box = $('sail-rules');
    const rules = Goals.rulesOf(state.level);
    box.hidden = !rules.length;
    if (!rules.length) return;
    const ok = Goals.ruleChecks(state.level, word);
    const list = U.htmlEl('ul', { class: 'rule-list' });
    rules.forEach((r, i) => {
      const li = U.htmlEl('li', { class: ok[i] ? 'ok' : 'no' });
      li.append(U.htmlEl('span', { class: 'rule-mark', 'aria-hidden': 'true' }, t(ok[i] ? 'rules.ok' : 'rules.no')), document.createTextNode(` ${r.hint || r.pattern}`));
      list.appendChild(li);
    });
    box.replaceChildren(U.htmlEl('strong', {}, t('rules.title')), list);
  }

  function render() {
    if (!state.voyage) return;
    drawMap();
    renderPanel();
  }

  document.addEventListener('arghh:notation', () => { if (state.voyage && !$('sail-panel').hidden) renderPanel(); });

  // Keyboard: a parrot's letter sends that parrot (when a sail level is on screen).
  document.addEventListener('keydown', (e) => {
    if (!state.voyage || $('sail-panel').hidden || $('level-screen').hidden) return;
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (document.getElementById('concept').open) return;
    const c = e.key.toLowerCase();
    if (map().alphabet.includes(c)) {
      e.preventDefault();
      pressParrot(c);
    }
  });

  for (const radio of document.querySelectorAll('input[name="mode"]')) {
    radio.onchange = () => { state.wholeWord = radio.value === 'whole' && radio.checked; newVoyage(); };
  }

  /** Where the player is, for "Show the answer" (answers.js, review note F054). */
  const where = () => ({ task: state.task || 0, prevWord: state.prevWord });
  return { enter, where };
})();
