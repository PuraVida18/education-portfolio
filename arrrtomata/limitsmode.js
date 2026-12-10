/*
 * Arrrtomata — levels about what maps can't do (class notes §11–§12). No map is shown: the player
 * works with voyages only. The rules are in limits.js (Limits); this file draws four kinds of level:
 *
 *   witness   { language, alphabet, need }        find `need` voyages, every two told apart
 *   separate  { language, alphabet, rounds: [[u, v], …] }  an ending that wins after exactly one of u, v
 *   duel      { language, alphabet, ps: [p, …], giveUp? }  the pumping duel against Captain Moore
 *   regornot  { alphabet, rounds: [{ language, regular: true, answer } | { language, regular: false, proof }] }
 *             a regular round may have proof (questions) instead of answer: for a language too long to write
 *             say whether a map can find the treasure, then prove it: parrot code, or (F062) a proof with
 *             letters, asked as questions (questions.js): proof is a list of questions, with their text
 *             under level.<id>.round.<i>.q.<k> (the family of voyages, then the ending that tells two apart)
 *
 * `language` is parrot code, or a name from Limits.NONREGULAR. Text: level.<id>.round.<i> (the round's
 * question or the treasure in words), level.<id>.roundDone.<i> (optional, after a round).
 */
const LimitsMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const L = Limits;
  const state = { level: null };
  const goal = () => state.level.goal;
  const alphabet = () => goal().alphabet;
  const show = (w) => (w === '' ? 'ε' : w);
  const last = () => state.round === (goal().rounds || []).length - 1;

  function enter(level) {
    Object.keys(state).forEach((k) => delete state[k]);
    Object.assign(state, { level, round: 0, word: '', result: null, words: [], step: null, duels: 0, losses: 0 });
    if (goal().type === 'duel') newDuel();
    if (goal().type === 'regornot') state.step = 'choose';
    render();
  }
  function leave() { state.level = null; }

  /** A voyage as parrot chips (ε for the empty voyage). */
  function voyage(w, cls = '') {
    const span = U.htmlEl('span', { class: `word ${cls}`.trim(), dir: 'ltr' });
    if (w === '') span.appendChild(U.htmlEl('span', { class: 'word-empty' }, t('word.empty')));
    for (const c of w) span.appendChild(U.chip(c));
    return span;
  }

  /** The voyage being written: chips, parrot buttons, Undo and Clear. */
  function builder(label, enabled = true) {
    const box = U.htmlEl('div', { class: 'limits-builder' });
    const row = U.htmlEl('div', { class: 'words-current' });
    row.append(U.htmlEl('span', { class: 'muted' }, label), voyage(state.word, 'big'));
    const parrots = U.htmlEl('div', { class: 'buttons' });
    const edit = (fn) => { fn(); state.result = null; render(); };
    for (const c of alphabet()) parrots.appendChild(U.parrotButton(c, () => edit(() => { state.word += c; }), enabled));
    parrots.append(
      U.button(t('words.undo'), () => edit(() => { state.word = state.word.slice(0, -1); }), { enabled: enabled && state.word.length > 0 }),
      U.button(t('words.clear'), () => edit(() => { state.word = ''; }), { enabled: enabled && state.word.length > 0 }),
    );
    box.append(row, parrots);
    return box;
  }

  function statusBox(kind, lines) {
    const box = U.htmlEl('div', { class: `status ${kind}`, 'aria-live': 'polite' });
    for (const l of lines) box.appendChild(typeof l === 'string' ? U.htmlEl('div', {}, l) : l);
    return box;
  }
  const roundNote = () => I18n.opt(`level.${state.level.id}.roundDone.${state.round}`, '');
  const nextButton = (fn) => U.button(t('words.next'), fn, { primary: true, cls: 'below' });

  function render() {
    if (!state.level) return;
    const panel = $('limits-panel');
    const parts = ({ witness: renderWitness, separate: renderSeparate, duel: renderDuel, regornot: renderRegOrNot })[goal().type]();
    panel.replaceChildren(...parts);
  }

  // ---------------------------------------------------------------- witness: voyages told apart, two by two

  function addWitness() {
    const w = state.word;
    if (state.words.includes(w)) state.result = { pass: false, text: t('witness.dup', { word: show(w) }) };
    else {
      const res = L.witness(goal().language, state.words.concat(w), alphabet());
      if (!res.ok) state.result = { pass: false, text: t('witness.clash', { a: show(res.clash[0]), b: show(res.clash[1]) }) };
      else {
        state.words.push(w);
        state.word = '';
        const done = state.words.length >= goal().need;
        state.result = { pass: true, text: done ? t('witness.done', { n: state.words.length }) : t('witness.added', { word: show(w) }) };
        if (done) U.markSolved(state.level.id, 0);
      }
    }
    render();
  }

  function renderWitness() {
    const g = goal();
    const done = state.words.length >= g.need;
    const head = U.htmlEl('div', { class: 'rules task' }, t('witness.count', { have: state.words.length, need: g.need }));
    const list = U.htmlEl('ul', { class: 'words-sort-list witness-list' });
    state.words.forEach((w, i) => {
      const li = U.htmlEl('li');
      li.append(voyage(w), U.button('✕', () => { state.words.splice(i, 1); state.result = null; render(); }, { enabled: !done, cls: 'tests-remove' }));
      list.appendChild(li);
    });
    const parts = [head, list, builder(t('words.yourVoyage'), !done), U.button(t('witness.add'), addWitness, { primary: true, enabled: !done })];
    if (state.result) parts.push(statusBox(state.result.pass ? 'win' : 'lose', [state.result.text]));
    parts.push(...whyApart());
    return parts;
  }

  /** For every two voyages on the list, the ending that tells them apart (review note F078). */
  function whyApart() {
    const ws = state.words;
    if (ws.length < 2) return [];
    const lang = goal().language;
    const lines = [];
    for (let i = 0; i < ws.length; i++) {
      for (let j = i + 1; j < ws.length; j++) {
        const z = L.ending(lang, ws[i], ws[j], alphabet());
        if (z === null) continue;
        const iWins = L.member(lang, ws[i] + z, alphabet());
        const [win, lose] = iWins ? [ws[i] + z, ws[j] + z] : [ws[j] + z, ws[i] + z];
        lines.push(t(z === '' ? 'witness.pairNow' : 'witness.pair', { a: show(ws[i]), b: show(ws[j]), z: show(z), win: show(win), lose: show(lose) }));
      }
    }
    const box = U.htmlEl('details', { class: 'witness-why' });
    if (lines.length <= 6) box.open = true;
    box.appendChild(U.htmlEl('summary', {}, t('witness.whyTitle', { n: lines.length })));
    const ul = U.htmlEl('ul', { class: 'small-text' });
    for (const l of lines) ul.appendChild(U.htmlEl('li', {}, l));
    box.appendChild(ul);
    return [box];
  }

  // ---------------------------------------------------------------- separate: an ending that tells two voyages apart

  /** The pair [u, v] being separated: the separate level's round. */
  const pairNow = () => goal().rounds[state.round];
  const languageNow = () => goal().language;

  function checkEnding() {
    const [u, v] = pairNow();
    const z = state.word;
    const lang = languageNow();
    const wins = (w) => t(L.member(lang, w, alphabet()) ? 'sep.wins' : 'sep.loses', { word: show(w) });
    state.result = { pass: L.separates(lang, u, v, z, alphabet()), lines: [wins(u + z), wins(v + z)] };
    render();
  }

  function separateParts(onNext, isLast, doneLine) {
    const [u, v] = pairNow();
    const solved = state.result && state.result.pass;
    const ask = U.htmlEl('div', { class: 'sep-pair' });
    ask.append(voyage(u), U.htmlEl('span', { class: 'muted' }, t('sep.and')), voyage(v));
    const parts = [U.htmlEl('p', {}, t('sep.ask')), ask, builder(t('sep.ending'), !solved), U.button(t('words.check'), checkEnding, { primary: true, enabled: !solved })];
    if (state.result) {
      const lines = state.result.lines.concat(t(solved ? 'sep.right' : 'sep.wrong'));
      if (solved && isLast && doneLine) lines.push(doneLine);
      const box = statusBox(solved ? 'win' : 'lose', lines);
      if (solved && !isLast) box.appendChild(U.button(t('words.next'), onNext, { primary: true, cls: 'below' }));
      parts.push(box);
    }
    return parts;
  }

  function renderSeparate() {
    const total = goal().rounds.length;
    const head = U.htmlEl('div', { class: 'rules task' });
    head.append(U.htmlEl('strong', {}, t('words.round', { n: state.round + 1, total })), ` ${I18n.opt(`level.${state.level.id}.round.${state.round}`, '')}`);
    if (state.result && state.result.pass && last() && !state.marked) (state.marked = true, U.markSolved(state.level.id, 0));
    const note = roundNote();
    const parts = separateParts(() => { state.round++; state.word = ''; state.result = null; render(); }, last(), [note, last() ? t('words.allDone') : ''].filter(Boolean).join(' '));
    if (state.result && state.result.pass && !last() && note) parts[parts.length - 1].insertBefore(U.htmlEl('div', {}, note), parts[parts.length - 1].lastChild);
    return [head, ...parts];
  }

  // ---------------------------------------------------------------- duel: the pumping lemma as a game

  function newDuel() {
    const ps = goal().ps || [3];
    Object.assign(state, { p: ps[state.duels % ps.length], step: 'word', word: '', split: null, result: null });
    state.duels++;
  }

  function offer() {
    const why = L.fairVoyage(goal().language, state.word, state.p, alphabet());
    if (why) state.result = { pass: false, text: t(`duel.${why}`, { p: state.p, word: show(state.word) }) };
    else Object.assign(state, { step: 'pick', split: L.mooreSplit(goal().language, state.word, state.p, alphabet()), result: null });
    render();
  }

  function pumpIt(i) {
    const { x, y, z } = state.split;
    const w = L.pump(x, y, z, i);
    const inL = L.member(goal().language, w, alphabet());
    state.step = 'over';
    state.result = { pass: !inL, text: t(inL ? 'duel.lost' : 'duel.won', { word: show(w), i }) };
    if (inL) state.losses++;
    else U.markSolved(state.level.id, 0);
    render();
  }

  function giveUp() {
    state.step = 'gaveUp';
    state.result = { pass: true, text: t('duel.gaveUp') };
    U.markSolved(state.level.id, 0);
    render();
  }

  function renderDuel() {
    const parts = [U.htmlEl('div', { class: 'rules task' }, t('duel.p', { p: state.p }))];
    if (state.step === 'word') {
      parts.push(U.htmlEl('p', {}, t('duel.yourMove', { p: state.p })), builder(t('words.yourVoyage')), U.button(t('duel.offer'), offer, { primary: true }));
    } else {
      const { x, y, z } = state.split;
      const row = U.htmlEl('div', { class: 'duel-split', dir: 'ltr' });
      for (const [k, part] of [['x', x], ['y', y], ['z', z]]) {
        const cell = U.htmlEl('span', { class: `duel-part duel-${k}` });
        cell.append(U.htmlEl('span', { class: 'duel-label' }, k), voyage(part));
        row.appendChild(cell);
      }
      parts.push(U.htmlEl('p', {}, t('duel.split', { word: show(state.word) })), row);
      if (state.step === 'pick') {
        parts.push(U.htmlEl('p', {}, t('duel.pick')));
        const buttons = U.htmlEl('div', { class: 'buttons' });
        for (const i of [0, 1, 2, 3, 4]) buttons.appendChild(U.button(t('duel.times', { i }), () => pumpIt(i), { cls: 'duel-i' }));
        parts.push(buttons);
      }
    }
    if (state.result) {
      const lines = [state.result.text];
      const box = statusBox(state.result.pass ? 'win' : 'lose', lines);
      if (state.step === 'over' && !state.result.pass) {
        const again = U.htmlEl('div', { class: 'buttons below' });
        again.appendChild(U.button(t('duel.again'), () => { newDuel(); render(); }, { primary: true }));
        if (goal().giveUp && state.losses >= 1) again.appendChild(U.button(t('duel.giveUp'), giveUp));
        box.appendChild(again);
      }
      parts.push(box);
    }
    return parts;
  }

  // ---------------------------------------------------------------- regular or not: decide, then prove

  function choose(regular) {
    const r = goal().rounds[state.round];
    if (regular !== r.regular) {
      // A round may have its own nudge: level.<id>.round.<i>.wrong.
      state.result = { pass: false, text: I18n.opt(`level.${state.level.id}.round.${state.round}.wrong`, t(regular ? 'reg.wrongRegular' : 'reg.wrongNot')) };
    } else {
      Object.assign(state, { step: 'prove', result: null, word: '' });
      if (!r.regular || r.proof) {
        const box = U.htmlEl('div', { class: 'reg-proof' });
        const level = { id: `${state.level.id}.round.${state.round}`, goal: { questions: r.proof } };
        Questions.ask(box, level, () => {
          box.querySelectorAll('.debrief-buttons').forEach((b) => b.remove());
          state.step = 'done';
          render();
        }, { heading: false });
        state.proofBox = box;
      } else {
        const box = U.htmlEl('div', { class: 'regex-input' });
        state.input = RegexInput.create(box, { alphabet: alphabet(), onSubmit: checkCodeRound, onChange: () => { if (state.result && !state.result.pass) (state.result = null, render()); } });
        state.codeBox = box;
      }
    }
    render();
  }

  function checkCodeRound() {
    const r = goal().rounds[state.round];
    const res = Goals.checkCode(state.input.value, r.answer, alphabet());
    state.result = { pass: res.pass, text: res.message };
    if (res.pass) state.step = 'done';
    render();
  }

  function nextRound() {
    Object.assign(state, { round: state.round + 1, step: 'choose', result: null, word: '', proofBox: null });
    render();
  }

  function renderRegOrNot() {
    const g = goal();
    const r = g.rounds[state.round];
    const head = U.htmlEl('div', { class: 'rules task' });
    head.append(U.htmlEl('strong', {}, t('words.round', { n: state.round + 1, total: g.rounds.length })), ` ${t(`level.${state.level.id}.round.${state.round}`)}`);
    const parts = [head];
    const finish = () => {
      if (last() && !state.marked) (state.marked = true, U.markSolved(state.level.id, 0));
      const lines = [roundNote(), last() ? t('words.allDone') : ''].filter(Boolean);
      const box = statusBox('win', lines);
      if (!last()) box.appendChild(nextButton(nextRound));
      return box;
    };
    if (state.step === 'choose') {
      parts.push(U.htmlEl('p', {}, t('reg.choose')));
      const row = U.htmlEl('div', { class: 'buttons' });
      row.append(U.button(t('reg.regular'), () => choose(true)), U.button(t('reg.not'), () => choose(false)));
      parts.push(row);
      if (state.result) parts.push(statusBox('lose', [state.result.text]));
      return parts;
    }
    if (r.regular && !r.proof) {
      parts.push(U.htmlEl('p', {}, t('reg.proveRegular')), state.codeBox, U.button(t('code.check'), checkCodeRound, { primary: true, enabled: state.step !== 'done' }));
      if (state.result) parts.push(statusBox(state.result.pass ? 'win' : 'lose', [state.result.text]));
      if (state.step === 'done') parts.push(finish());
      return parts;
    }
    // Not regular: a family of voyages, every two told apart, and the ending that does it, with letters.
    parts.push(U.htmlEl('p', {}, t(r.regular ? 'reg.proveRegularWhy' : 'reg.proveNot')), state.proofBox);
    if (state.step === 'done') parts.push(finish());
    return parts;
  }

  document.addEventListener('arghh:notation', () => { if (state.level && !$('limits-panel').hidden) render(); });

  /** Where the player is, for "Show the answer" (answers.js, review note F054). */
  const where = () => ({ round: state.round });
  return { enter, leave, where };
})();
