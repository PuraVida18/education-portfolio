/*
 * Arrrtomata — word levels on screen (class notes §2): rounds of build, sort, collect, choose and give,
 * with no map, or beside a map (level.map: "what does this map want?"). The rules and checks are
 * in words.js (WordGoals); this file only draws them.
 */
const WordsMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { level: null, round: 0, answer: null, result: null, given: [], refused: null };

  const alphabet = () => state.level.goal.alphabet;
  const round = () => state.level.goal.rounds[state.round];
  const key = (part) => `level.${state.level.id}.${part}.${state.round}`;

  /** A voyage as parrot chips (ε for the empty voyage). */
  function voyage(w, cls = '') {
    const span = U.htmlEl('span', { class: `word ${cls}`.trim(), dir: 'ltr' });
    if (w === '') span.appendChild(U.htmlEl('span', { class: 'word-empty' }, t('word.empty')));
    for (const c of w) span.appendChild(U.chip(c));
    return span;
  }

  function enter(level) {
    state.level = level;
    state.round = 0;
    fresh();
    render();
  }
  function leave() { state.level = null; }

  /** A new, empty answer for the current round. */
  function fresh() {
    const r = round();
    state.answer = r.do === 'build' || r.do === 'give' ? '' : r.do === 'sort' ? new Map() : r.do === 'collect' ? new Set() : null;
    state.result = null;
    state.given = [];
    state.refused = null;
  }

  function check() {
    // Click the words: every voyage left unclicked is answered "not in the set".
    if (round().do === 'sort') for (const w of round().words) if (!state.answer.has(w)) state.answer.set(w, false);
    state.result = WordGoals.check(round(), round().do === 'give' ? state.given : state.answer, alphabet());
    render();
    const last = state.round === state.level.goal.rounds.length - 1;
    if (state.result.pass && last) U.markSolved(state.level.id);
  }

  /** Change the answer; any earlier verdict no longer applies. */
  function change(fn) {
    if (state.result && state.result.pass) return; // a solved round stays as it is
    fn();
    state.result = null;
    state.refused = null;
    render();
  }

  /** A give round: add the voyage being made to the voyages given (or say why it can't be). */
  function addGiven() {
    if (state.result && state.result.pass) return;
    const w = state.answer;
    const res = WordGoals.give(round(), state.given, w, alphabet());
    if (!res.ok) {
      state.refused = { word: w, problem: res.problem };
      return render();
    }
    state.given.push(w);
    state.answer = '';
    state.refused = null;
    if (WordGoals.check(round(), state.given, alphabet()).pass) return check();
    render();
  }

  function render() {
    if (!state.level) return;
    if (state.level.map) MapView.draw($('map'), state.level.map, { parrots: U.PARROTS, fleet: [], noShips: true, onIslandMenu: (id, el) => IslandText.edit(state.level, id, el, render) });
    const r = round();
    const total = state.level.goal.rounds.length;
    const head = U.htmlEl('div', { class: 'rules task words-question', 'aria-live': 'polite' });
    head.append(U.htmlEl('strong', {}, t('words.round', { n: state.round + 1, total })), ` ${t(key('round'))}`);
    const notation = U.htmlEl('div', { class: 'deck-head' });
    notation.append(U.htmlEl('span'), U.notationToggle());
    const body = U.htmlEl('div', { class: `words-body words-${r.do}` });
    ({ build: renderBuild, sort: renderSort, collect: renderCollect, choose: renderChoose, give: renderGive })[r.do](body, r);
    $('words-panel').replaceChildren(head, notation, body, renderStatus(r));
  }

  // ---------------------------------------------------------------- the four kinds of round

  function renderBuild(body, r) {
    const w = state.answer;
    const done = state.result && state.result.pass;
    const row = U.htmlEl('div', { class: 'words-current' });
    row.append(U.htmlEl('span', { class: 'muted' }, t('words.yourVoyage')), voyage(w, 'big'));
    body.append(row, U.htmlEl('p', { class: 'muted small-text', dir: 'ltr' }, t('words.length', { n: w.length })));
    const parrots = U.htmlEl('div', { class: 'buttons' });
    for (const c of alphabet()) parrots.appendChild(U.parrotButton(c, () => change(() => { state.answer += c; }), !done));
    const controls = U.htmlEl('div', { class: 'buttons' });
    controls.append(
      U.button(t('words.undo'), () => change(() => { state.answer = state.answer.slice(0, -1); }), { enabled: !done && w.length > 0 }),
      U.button(t('words.clear'), () => change(() => { state.answer = ''; }), { enabled: !done && w.length > 0 }),
      U.button(t('words.done'), check, { primary: true, enabled: !done }),
    );
    body.append(parrots, U.htmlEl('p', { class: 'kbd-note' }, t('words.keys')), controls);
  }

  function renderGive(body, r) {
    const w = state.answer;
    const done = state.result && state.result.pass;
    const row = U.htmlEl('div', { class: 'words-current' });
    row.append(U.htmlEl('span', { class: 'muted' }, t('words.yourVoyage')), voyage(w, 'big'));
    const parrots = U.htmlEl('div', { class: 'buttons' });
    for (const c of alphabet()) parrots.appendChild(U.parrotButton(c, () => change(() => { state.answer += c; }), !done));
    const controls = U.htmlEl('div', { class: 'buttons' });
    controls.append(
      U.button(t('words.undo'), () => change(() => { state.answer = state.answer.slice(0, -1); }), { enabled: !done && w.length > 0 }),
      U.button(t('words.clear'), () => change(() => { state.answer = ''; }), { enabled: !done && w.length > 0 }),
      U.button(t('words.add'), addGiven, { primary: true, enabled: !done }),
    );
    const list = U.htmlEl('div', { class: 'words-given', 'aria-live': 'polite' });
    list.appendChild(U.htmlEl('span', { class: 'muted small-text' }, t('words.given', { n: state.given.length, total: r.count })));
    for (const g of state.given) list.appendChild(voyage(g));
    body.append(row, parrots, U.htmlEl('p', { class: 'kbd-note' }, t('words.keysGive')), controls, list);
  }

  /** Click every voyage in the set (review note F130): a voyage not clicked is "not in the set". */
  function renderSort(body, r) {
    const done = state.result && state.result.pass;
    const wrong = new Set(state.result ? state.result.wrong : []);
    const row = U.htmlEl('div', { class: 'words-group words-sort' });
    for (const w of r.words) {
      const on = state.answer.get(w) === true;
      const b = U.htmlEl('button', { type: 'button', class: `words-pick${wrong.has(w) ? ' wrong' : ''}`, 'aria-pressed': String(on) });
      b.appendChild(voyage(w));
      b.disabled = done;
      b.onclick = () => change(() => state.answer.set(w, !on));
      row.appendChild(b);
    }
    body.append(row, U.button(t('words.check'), check, { primary: true, enabled: !done }));
  }

  function renderCollect(body, r) {
    const done = state.result && state.result.pass;
    const extra = new Set(state.result ? state.result.extra : []);
    const words = WordGoals.allWords(alphabet(), r.maxLen);
    for (let n = 0; n <= r.maxLen; n++) {
      const group = U.htmlEl('div', { class: 'words-group' });
      group.appendChild(U.htmlEl('span', { class: 'words-group-label muted small-text' }, t('words.lengthGroup', { n })));
      for (const w of words.filter((x) => x.length === n)) {
        const on = state.answer.has(w);
        const b = U.htmlEl('button', { type: 'button', class: `words-pick${extra.has(w) ? ' wrong' : ''}`, 'aria-pressed': String(on) });
        b.appendChild(voyage(w));
        b.disabled = done;
        b.onclick = () => change(() => (on ? state.answer.delete(w) : state.answer.add(w)));
        group.appendChild(b);
      }
      body.appendChild(group);
    }
    body.appendChild(U.button(t('words.check'), check, { primary: true, enabled: !done }));
  }

  function renderChoose(body, r) {
    const done = state.result && state.result.pass;
    const row = U.htmlEl('div', { class: 'buttons words-options', dir: 'ltr' });
    if (r.text) row.classList.add('words-options-text'); // options in words, one per line
    r.options.forEach((o, i) => {
      const label = r.text ? t(`${key('round')}.option.${i}`) : o;
      row.appendChild(U.button(label, () => { state.answer = i; check(); }, { pressed: state.answer === i, enabled: !done, cls: r.text ? 'words-option-text' : 'words-option' }));
    });
    body.appendChild(row);
  }

  // ---------------------------------------------------------------- the verdict

  function renderStatus(r) {
    const box = U.htmlEl('div', { class: 'status', 'aria-live': 'polite' });
    const res = state.result || (state.refused && { pass: false });
    box.hidden = !res;
    if (!res) return box;
    box.classList.add(U.verdict(res));
    const lines = [];
    if (res.pass) {
      lines.push(t('words.right'));
      const note = I18n.opt(key('roundDone'), '');
      if (note) lines.push(note);
    } else if (r.do === 'build') {
      lines.push(res.problem === 'length' ? t('words.build.length', { have: state.answer.length, want: r.want.length })
        : res.problem === 'word' && r.want.word === '' ? t('words.build.empty') : t(`words.build.${res.problem}`));
    } else if (r.do === 'sort') {
      lines.push(res.open.length ? t('words.sort.open', { n: res.open.length }) : t('words.sort.wrong', { n: res.wrong.length }));
    } else if (r.do === 'give') {
      const { word, problem } = state.refused;
      const shown = word === '' ? t('word.empty') : word;
      lines.push(problem === 'notIn' ? I18n.opt(`${key('round')}.no`, t('words.give.notIn', { word: shown }), { word: shown }) : t(`words.give.${problem}`, { word: shown }));
    } else if (r.do === 'collect') {
      if (res.extra.length) lines.push(t('words.collect.extra'));
      if (res.missing.length) lines.push(t('words.collect.missing', { n: res.missing.length }));
    } else lines.push(t('words.choose.wrong'));
    for (const l of lines) box.appendChild(U.htmlEl('div', {}, l));
    const last = state.round === state.level.goal.rounds.length - 1;
    if (res.pass && last) box.appendChild(U.htmlEl('div', {}, t('words.allDone')));
    if (res.pass && !last) box.appendChild(U.button(t('words.next'), () => { state.round++; fresh(); render(); }, { primary: true, cls: 'below' }));
    return box;
  }

  // Keyboard in a build round: a parrot's letter adds it, Backspace takes one back, Enter is Done.
  document.addEventListener('keydown', (e) => {
    if (!state.level || $('words-panel').hidden || $('level-screen').hidden || !['build', 'give'].includes(round().do)) return;
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === 'Enter' && e.target.tagName === 'BUTTON') return; // Enter presses the focused button
    if (document.getElementById('concept').open) return;
    if (state.result && state.result.pass) return;
    const c = e.key.toLowerCase();
    if (alphabet().includes(c)) (e.preventDefault(), change(() => { state.answer += c; }));
    else if (e.key === 'Backspace') (e.preventDefault(), change(() => { state.answer = state.answer.slice(0, -1); }));
    else if (e.key === 'Enter') (e.preventDefault(), round().do === 'give' ? addGiven() : check());
  });
  document.addEventListener('arghh:notation', render);

  /** Where the player is, for "Show the answer" (answers.js, review note F054). */
  const where = () => ({ round: state.round });
  return { enter, leave, where };
})();
