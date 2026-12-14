/*
 * Arrrtomata — chart mode: the player draws the map for a build level.
 * Edits go through MapEditor (editor.js); checking goes through Goals.checkChart (goals.js).
 * The player's chart is saved in this browser, per level.
 */
const BuildMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { active: false, level: null, editor: null, message: null, result: null, test: null, attempts: 0, found: null, tried: null };
  const saveKey = (id) => `arghhtomata:chart:${id}`;
  const foundKey = (id) => `arghhtomata:found:${id}`; // "fix the map": the wrong voyage the player found (step 1)
  const locked = () => !!state.level.goal.findFirst && state.found === null;
  const ed = () => state.editor;

  // A solved level opened again starts from its own map, not the saved solution (review notes F104,
  // F105). Only a reload of the page keeps the map on it; an unsolved level keeps its draft.
  let firstEnter = true;
  const reloaded = () => { try { return performance.getEntriesByType('navigation')[0]?.type === 'reload'; } catch (e) { return false; } };

  function enter(level) {
    state.active = true;
    state.level = level;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(saveKey(level.id))); } catch (e) { saved = null; }
    const keep = firstEnter && reloaded();
    firstEnter = false;
    if (U.progress(level.id) !== null && !keep) saved = null;
    // Given (fixed) islands take their names and clues from the current language.
    if (saved) {
      for (const isl of saved.islands) {
        const given = level.map.islands.find((g) => g.id === isl.id && g.fixed);
        if (given) Object.assign(isl, { name: given.name, note: given.note });
      }
    }
    state.editor = new MapEditor(level, saved);
    Object.assign(state, { message: null, result: null, test: null, attempts: 0, tried: null, found: localStorage.getItem(foundKey(level.id)) });
    canvas.reset(level.map.alphabet[0]);
    if (locked()) canvas.deactivate();
    else canvas.activate();
    floatState.big = null;
    renderRefs();
    render();
  }
  function leave() {
    state.active = false;
    canvas.deactivate();
    const float = document.getElementById('ref-float');
    if (float) float.remove();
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

  /**
   * The maps the player can copy into this chart (theme G): the level's own (goal.shelf entries
   * { name, map }), the player's maps from solved chart levels (when goal.shelf has 'solved'), and
   * the maps they saved. Only maps whose parrots this level has.
   */
  function shelf() {
    const level = state.level;
    const offer = level.goal.shelf || [];
    const fits = (m) => m && m.islands && m.islands.length && m.alphabet.every((c) => level.map.alphabet.includes(c));
    const own = offer.filter((e) => typeof e === 'object').map((e) => ({ name: e.name, map: e.map, group: 'level' }));
    const solved = !offer.includes('solved') ? [] : ArghLevels.LEVELS
      .filter((l) => l.id !== level.id && l.goal && l.goal.type === 'build' && U.progress(l.id) !== null)
      .map((l) => {
        let map = null;
        try { map = JSON.parse(localStorage.getItem(saveKey(l.id))); } catch (e) { map = null; }
        return { name: t(`level.${l.id}.title`), map, group: 'solved' };
      });
    const saved = U.savedMaps().map((s, index) => ({ name: s.name, map: s.map, group: 'saved', index }));
    return [...own, ...solved, ...saved].filter((e) => fits(e.map));
  }
  /** The level's frames (also on a map saved before they existed) and those of maps pasted in. */
  function frames() {
    const all = [...(state.level.map.frames || []), ...(ed().map.frames || [])];
    const seen = new Set();
    return all.filter((f) => { const k = JSON.stringify([f.label, f.islands]); return !seen.has(k) && seen.add(k); });
  }

  const canvas = ChartCanvas.create({
    svg: $('map'),
    editor: ed,
    alphabet: () => state.level.map.alphabet,
    allowCurrents: () => state.level.kind === 'nfa',
    boxes: { tools: $('build-tools'), colors: $('build-colors'), hint: $('build-hint') },
    mapOptions: () => ({
      frames: frames(),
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
    shelf,
    onNote: (text) => { state.message = { text, error: false }; render(); },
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
    // The goal itself is in Captain Ada's bubble (play.js); this box holds what the goal refers to.
    box.replaceChildren();
    if (goal.labels) box.appendChild(U.htmlEl('p', { class: 'muted small-text' }, t('labels.note')));
    if (goal.pairs) box.appendChild(U.htmlEl('p', { class: 'muted small-text' }, t('pairs.note')));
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
    if (goal.showTable && goal.target && goal.target.map) {
      // "Draw the map from its table": the target DFA as M = (Q, Σ, δ, q₀, F).
      const wrap = U.htmlEl('div', { class: 'cs-table-wrap' });
      wrap.appendChild(CsView.table(goal.target.map));
      box.append(U.htmlEl('p', { class: 'log-entry' }, t('build.fromTable')), wrap, U.htmlEl('p', { class: 'muted small-text' }, t('csview.legend')));
    }
    if (goal.findFirst) box.appendChild(findStep());
    if (goal.par) box.appendChild(U.htmlEl('p', { class: 'muted' }, t('build.par', U.sizeText(goal.par))));
    box.hidden = !box.childNodes.length;
    // Terms appear only from the chapter that introduces them (DFA in First Voyages; NFAs and sea currents in The Cloning Machine).
    const knows = (chapterId) => Campaign.reached(ArghChapters, state.level.id, chapterId);
    $('build-rules').textContent = kind === 'dfa'
      ? [t(knows('first-voyages') ? 'build.rulesDfa' : 'build.rulesOne'), ...(knows('cloning-machine') ? [t('build.rulesNoCurrents')] : []), t(requireComplete ? 'build.rulesComplete' : 'build.rulesPartial')].join(' ')
      : t('build.rulesNfa');
  }

  /**
   * "Fix the map", step 1: before editing, find a voyage that the given (broken) map gets wrong:
   * the map and the rule (goal.target.regex) disagree on it. Always checked against the map as given.
   */
  function findStep() {
    const level = state.level;
    const alphabet = level.map.alphabet;
    const says = (yes) => t(yes ? 'build.find.win' : 'build.find.lose');
    const verdict = (w) => {
      const map = Automaton.accepts(level.map, w);
      const rule = Regex.matches(level.goal.target.regex, w, alphabet);
      return { map, rule, wrong: map !== rule };
    };
    const wrap = U.htmlEl('div', { class: 'find-step' });
    if (state.found !== null) {
      const v = verdict(state.found);
      wrap.append(
        U.htmlEl('p', { class: 'log-entry' }, t('build.find.found', { word: t('word.quoted', { w: U.word(state.found) }), map: says(v.map), rule: says(v.rule) })),
        U.htmlEl('p', { class: 'log-entry' }, t('build.find.step2')),
      );
      return wrap;
    }
    const input = U.htmlEl('input', { type: 'text', dir: 'ltr', autocomplete: 'off', 'aria-label': t('differ.wordAria'), placeholder: t('test.placeholder') });
    const tryIt = () => {
      const w = [...input.value].filter((c) => alphabet.includes(c)).join('');
      const v = verdict(w);
      if (v.wrong) {
        state.found = w;
        localStorage.setItem(foundKey(level.id), w);
        canvas.activate();
      } else state.tried = t('build.find.agree', { word: t('word.quoted', { w: U.word(w) }), map: says(v.map) });
      render();
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryIt(); });
    const row = U.htmlEl('div', { class: 'buttons' });
    row.append(input, ...alphabet.map((c) => U.parrotButton(c, () => { input.value += c; })),
      U.button('⌫', () => { input.value = input.value.slice(0, -1); }), U.button(t('build.find.try'), tryIt, { primary: true }));
    wrap.append(U.htmlEl('p', { class: 'log-entry' }, t('build.find.step1')), row);
    if (state.tried) wrap.appendChild(U.htmlEl('p', { class: 'status lose' }, state.tried));
    return wrap;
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
    parts.push(U.htmlEl('p', { class: 'muted small-text' }, t('islandtext.renameHint')));
    parts.push(tLabel, harbor);
    box.replaceChildren(...parts);
  }

  function renderCheck() {
    // Counted like the stars.
    const size = Automaton.size(ed().toMap());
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
    const map = ed().toMap();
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
      const cap = U.htmlEl('figcaption', {}, title(n));
      cap.append(ChartCanvas.copyButton(m, title(n)));
      fig.append(cap, svg);
      return fig;
    }));
    renderFloat(charts, title);
  }

  // The reference maps also float beside the chart, small (review note F126): a click on one makes it
  // big, ✕ folds them into a tab, and the tab brings them back. On wide screens they replace the
  // reference maps under the level; on narrow ones the float is hidden and the grid stays.
  const floatState = { big: null, hidden: false };
  function renderFloat(charts, title) {
    const old = document.getElementById('ref-float');
    if (old) old.remove();
    $('refs').classList.toggle('floated', !!charts.length);
    if (!charts.length) return;
    const wrap = $('map').closest('.map-wrap');
    const float = U.htmlEl('div', { class: 'ref-float', id: 'ref-float' });
    const draw = (svg, m, id) => {
      svg.id = id;
      svg.setAttribute('viewBox', '0 0 640 380');
      svg.setAttribute('role', 'img');
      MapView.draw(svg, m, { parrots: U.PARROTS, fleet: [], noShips: true });
      // Cropped to the islands, so a small map still shows them large enough to read.
      const xs = m.islands.map((x) => x.x), ys = m.islands.map((x) => x.y);
      const x0 = Math.max(0, Math.min(...xs) - 90), x1 = Math.min(640, Math.max(...xs) + 70);
      const y0 = Math.max(0, Math.min(...ys) - 75), y1 = Math.min(380, Math.max(...ys) + 85);
      svg.setAttribute('viewBox', `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
      return svg;
    };
    const svgEl = () => document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const redraw = () => renderFloat(charts, title);
    const closeBtn = (fn) => {
      const b = U.button('✕', fn, { cls: 'small-btn' });
      b.setAttribute('aria-label', t('refs.hide'));
      b.title = t('refs.hide');
      return b;
    };
    if (floatState.hidden) {
      float.classList.add('folded');
      float.append(U.button(t('refs.show', { n: charts.length }), () => { floatState.hidden = false; redraw(); }, { cls: 'small-btn ref-tab' }));
    } else if (floatState.big !== null && charts[floatState.big]) {
      const n = floatState.big;
      float.classList.add('big');
      const head = U.htmlEl('div', { class: 'ref-float-head' });
      head.append(U.htmlEl('strong', {}, title(n)), ChartCanvas.copyButton(charts[n], title(n)),
        U.button(t('refs.smaller'), () => { floatState.big = null; redraw(); }, { cls: 'small-btn' }),
        closeBtn(() => { floatState.hidden = true; floatState.big = null; redraw(); }));
      const svg = draw(svgEl(), charts[n], 'ref-float-big');
      svg.setAttribute('aria-label', title(n));
      svg.addEventListener('click', () => { floatState.big = null; redraw(); });
      float.append(head, svg);
    } else {
      const head = U.htmlEl('div', { class: 'ref-float-head' });
      head.append(U.htmlEl('strong', {}, t('refs.title')), closeBtn(() => { floatState.hidden = true; redraw(); }));
      float.append(head);
      charts.forEach((m, n) => {
        const b = U.htmlEl('button', { type: 'button', class: 'ref-mini', title: t('refs.bigger') });
        const svg = draw(svgEl(), m, `ref-mini-${n}`);
        svg.setAttribute('aria-hidden', 'true');
        b.append(U.htmlEl('span', { class: 'ref-mini-name' }, title(n)), svg);
        b.setAttribute('aria-label', `${title(n)}: ${t('refs.bigger')}`);
        b.onclick = () => { floatState.big = n; redraw(); };
        float.append(b);
      });
    }
    wrap.append(float);
    placeFloat();
  }
  /** Keep the float on the chart's top right corner (the chart's place moves with the panel above it). */
  function placeFloat() {
    const float = document.getElementById('ref-float');
    if (!float) return;
    const wrap = float.parentElement;
    float.style.top = `${$('map').getBoundingClientRect().top - wrap.getBoundingClientRect().top + 8}px`;
  }
  window.addEventListener('resize', placeFloat);

  function renderPanel() {
    renderGoal();
    renderTools();
    renderIsland();
    renderCheck();
    renderTest();
    // "Fix the map": the drawing tools and the check appear once a wrong voyage is found.
    const lock = locked();
    for (const id of ['build-tools', 'build-colors', 'build-hint', 'build-history', 'build-size', 'build-check']) $(id).hidden = lock;
    if (lock) ($('build-island').hidden = true, $('build-result').hidden = true);
    $('build-extra').hidden = lock;
  }

  function render() {
    if (!state.active) return;
    canvas.draw();
    renderPanel();
    U.designerTools(state.level, ed().toMap());
  }

  document.addEventListener('arghh:notation', () => { if (state.active) renderPanel(); });
  $('test-word').addEventListener('keydown', (e) => { if (e.key === 'Enter') runTest(e.target.value); });

  /** The map the player has drawn (for the debrief). */
  const map = () => (state.active ? ed().toMap() : null);

  return { enter, leave, map };
})();
