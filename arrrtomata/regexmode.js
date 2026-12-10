/*
 * Arrrtomata — code mode: read a chart, write the parrot code (regular expression) for exactly
 * the voyages that end on treasure. Checked by Goals.checkRegex; any equivalent code wins.
 * A wrong answer comes with a shortest voyage on which the chart and the code disagree, and the
 * player can sail it, or compare any voyage of their own.
 *
 * goal.more: [{ map: i }] adds rounds after the first map, on goal.maps[i] (one code per map).
 */
const RegexMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { level: null, input: null, result: null, voyage: null, selected: null, round: 0 };
  const rounds = () => 1 + (state.level.goal.more || []).length;
  const map = () => (state.round ? state.level.goal.maps[state.level.goal.more[state.round - 1].map] : state.level.map);

  function enter(level) {
    Object.assign(state, { level, round: 0 });
    startRound();
  }

  function startRound() {
    const level = state.level;
    Object.assign(state, { result: null, voyage: null, selected: null });
    // The goal is in Captain Ada's bubble; with several rounds, this box says which one.
    const head = $('code-goal');
    head.hidden = rounds() < 2;
    head.textContent = rounds() < 2 ? '' : `${t('words.round', { n: state.round + 1, total: rounds() })} ${I18n.opt(`level.${level.id}.round.${state.round}`, '')}`;
    state.input = null;
    state.input = RegexInput.create($('code-input'), {
      alphabet: map().alphabet,
      ops: level.goal.ops || null,
      onSubmit: check,
      // Editing the code makes the last check stale, and re-reads the compared voyage.
      onChange: () => {
        if (!state.input) return;
        state.result = null;
        renderResult();
        renderVoyage();
      },
    });
    $('code-check').replaceChildren(U.button(t('code.check'), () => check(), { primary: true }));
    const word = $('code-word');
    word.value = '';
    $('code-compare').replaceChildren(
      ...map().alphabet.map((c) => U.parrotButton(c, () => { word.value += c; })),
      U.button('⌫', () => { word.value = word.value.slice(0, -1); }),
      U.button(t('code.compareSail'), () => sail(word.value), { primary: true }),
    );
    U.designerTools(level, map());
    render();
  }

  function check() {
    const src = state.input.value;
    if (!src.trim()) state.result = { pass: false, message: t('code.empty') };
    else {
      state.result = Goals.checkRegex(src, map(), state.level.goal.ops || null);
      if (state.result.pass && state.round === rounds() - 1) U.markSolved(state.level.id, 0);
    }
    render();
  }

  /** Sail `word` on the chart and say what the player's code does with it. */
  function sail(word) {
    const clean = [...word].filter((c) => map().alphabet.includes(c)).join('');
    const r = Automaton.run(map(), clean);
    state.voyage = { word: clean, ...r, last: r.trace[r.trace.length - 1] };
    $('code-word').value = clean;
    render();
  }

  function drawMap() {
    const v = state.voyage;
    MapView.draw($('map'), map(), {
      parrots: U.PARROTS,
      fleet: v ? v.fleet : [],
      lastStep: v ? v.last : null,
      selected: state.selected,
      onIsland: (id) => { state.selected = id; render(); },
      onIslandKey: (id) => { state.selected = id; render(); },
      onIslandMenu: (id, el) => IslandText.edit(state.level, id, el, render),
    });
  }

  function renderResult() {
    const out = $('code-result');
    const res = state.result;
    out.hidden = !res;
    if (!res) return;
    out.className = `status ${res.pass ? 'win' : 'lose'}`;
    out.replaceChildren(document.createTextNode(res.message));
    const note = res.pass ? I18n.opt(`level.${state.level.id}.roundDone.${state.round}`, '') : '';
    if (note) out.appendChild(U.htmlEl('div', {}, note));
    if (res.pass && state.round < rounds() - 1) out.appendChild(U.button(t('words.next'), () => { state.round++; startRound(); }, { primary: true, cls: 'below' }));
    if (res.counterexample !== undefined && res.counterexample !== null) {
      const w = res.counterexample;
      const b = U.button(t('code.sailCounter', { word: t('word.quoted', { w: U.word(w) }) }), () => sail(w), { cls: 'below' });
      out.appendChild(b);
    }
  }

  function renderVoyage() {
    const v = state.voyage;
    const box = $('code-voyage');
    box.hidden = !v;
    $('code-log').replaceChildren();
    if (!v) return;
    const word = t('word.quoted', { w: U.word(v.word) });
    const mapWins = v.outcome === 'treasure';
    let codeLine;
    let agree = null;
    const src = state.input.value;
    if (!src.trim()) codeLine = t('code.empty');
    else {
      try {
        const matches = Regex.matches(Regex.parse(src, map().alphabet), v.word);
        codeLine = t(matches ? 'code.codeMatches' : 'code.codeNoMatch', { word });
        agree = matches === mapWins;
      } catch (e) {
        if (e.name !== 'RegexError') throw e;
        codeLine = t('code.codeInvalid', { error: e.message });
      }
    }
    box.className = `status ${agree === null ? '' : agree ? 'win' : 'lose'}`;
    const lines = [t('code.mapSays', { outcome: U.outcomeText(map(), v.outcome, v.fleet) }), codeLine];
    if (agree !== null) lines.push(t(agree ? 'code.agree' : 'code.disagree'));
    box.replaceChildren(...lines.map((l) => U.htmlEl('div', {}, l)));
    $('code-log').replaceChildren(...v.trace.map((rec, i) => U.htmlEl('li', {}, U.describeStep(map(), rec, i))));
  }

  function render() {
    drawMap();
    renderResult();
    renderVoyage();
  }

  $('code-word').addEventListener('keydown', (e) => { if (e.key === 'Enter') sail(e.target.value); });

  /** Where the player is, for "Show the answer" (answers.js, review note F054). */
  const where = () => ({ round: state.round });
  return { enter, where };
})();
