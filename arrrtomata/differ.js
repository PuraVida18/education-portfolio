/*
 * Arrrtomata — spot the difference: two charts of the same islands, side by side. Find a voyage
 * that ends on treasure on exactly one of them (a word in the symmetric difference of the two
 * languages). Checked by Goals.checkDiffer.
 *
 * goal.same: true adds a "They are the same" answer (Goals.checkSame), for pairs that may be equivalent.
 * goal.more: [{ map: i, other: j }] adds rounds after the first pair, on goal.maps[i] and goal.maps[j].
 * goal.shortest: true accepts only a shortest distinguishing voyage.
 */
const DifferMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { level: null, result: null, round: 0 };
  const rounds = () => 1 + ((state.level.goal.more || []).length);
  const pair = () => {
    const g = state.level.goal;
    if (!state.round) return [state.level.map, g.other];
    const r = g.more[state.round - 1];
    return [g.maps[r.map], g.maps[r.other]];
  };

  function enter(level) {
    state.level = level;
    state.result = null;
    state.round = 0;
    const input = $('differ-word');
    input.value = '';
    $('differ-goal').hidden = true; // the goal is in Captain Ada's bubble
    $('differ-buttons').replaceChildren(
      ...level.map.alphabet.map((c) => U.parrotButton(c, () => { input.value += c; })),
      U.button('⌫', () => { input.value = input.value.slice(0, -1); }),
      U.button(t('differ.sail'), () => sail(input.value), { primary: true }),
      ...(level.goal.same ? [U.button(t('differ.sameButton'), same)] : []),
    );
    U.designerTools(level, level.map);
    render();
  }

  function sail(raw) {
    const alphabet = state.level.map.alphabet;
    const word = [...raw].filter((c) => alphabet.includes(c)).join('');
    $('differ-word').value = word;
    const [m1, m2] = pair();
    const a = Automaton.run(m1, word);
    const b = Automaton.run(m2, word);
    const check = Goals.checkDiffer(state.level, word, m1, m2);
    state.result = { word, a, b, check };
    finish(check);
  }

  /** The "They are the same" answer. */
  function same() {
    const check = Goals.checkSame(...pair());
    state.result = { same: true, check };
    finish(check);
  }

  function finish(check) {
    if (check.pass && state.round === rounds() - 1) U.markSolved(state.level.id, 0);
    render();
  }

  function nextRound() {
    state.round++;
    state.result = null;
    $('differ-word').value = '';
    render();
  }

  function render() {
    const r = state.result;
    const draw = (svg, map, run) => MapView.draw(svg, map, {
      sea: svg.id === 'map2' ? 'b' : undefined,
      parrots: U.PARROTS,
      fleet: run ? run.fleet : [],
      lastStep: run ? run.trace[run.trace.length - 1] : null,
      onIslandMenu: (id, el) => IslandText.edit(state.level, id, el, render),
    });
    const [m1, m2] = pair();
    draw($('map'), m1, r && r.a);
    draw($('map2'), m2, r && r.b);
    const head = $('differ-goal');
    head.hidden = rounds() < 2;
    head.textContent = rounds() < 2 ? '' : `${t('words.round', { n: state.round + 1, total: rounds() })} ${t(`level.${state.level.id}.round.${state.round}`)}`;

    const out = $('differ-result');
    out.hidden = !r;
    $('differ-logs').replaceChildren();
    if (!r) return;
    out.className = `status ${U.verdict(r.check)}`;
    const more = r.check.pass && state.round < rounds() - 1 ? [U.button(t('words.next'), nextRound, { primary: true, cls: 'below' })] : [];
    const roundNote = r.check.pass ? I18n.opt(`level.${state.level.id}.roundDone.${state.round}`, '') : '';
    if (r.same) {
      out.replaceChildren(U.htmlEl('div', {}, r.check.message), ...(roundNote ? [U.htmlEl('div', {}, roundNote)] : []), ...more);
      return;
    }
    out.replaceChildren(
      U.htmlEl('div', {}, U.word(r.word)),
      U.htmlEl('div', {}, t('differ.result', { chart: t('differ.chartA'), outcome: U.outcomeText(m1, r.a.outcome, r.a.fleet) })),
      U.htmlEl('div', {}, t('differ.result', { chart: t('differ.chartB'), outcome: U.outcomeText(m2, r.b.outcome, r.b.fleet) })),
      U.htmlEl('div', {}, r.check.message),
      ...(roundNote ? [U.htmlEl('div', {}, roundNote)] : []),
      ...more,
    );
    const log = (chart, map, run) => {
      const sec = U.htmlEl('div', { class: 'differ-log' });
      sec.appendChild(U.htmlEl('h3', { class: 'panel-heading' }, chart));
      const ol = U.htmlEl('ol', { class: 'log' });
      ol.replaceChildren(...run.trace.map((rec, i) => U.htmlEl('li', {}, U.describeStep(map, rec, i))));
      sec.appendChild(ol);
      return sec;
    };
    $('differ-logs').append(log(t('differ.chartA'), m1, r.a), log(t('differ.chartB'), m2, r.b));
  }

  $('differ-word').addEventListener('keydown', (e) => { if (e.key === 'Enter') sail(e.target.value); });

  /** Where the player is, for "Show the answer" (answers.js, review note F054). */
  const where = () => ({ round: state.round });
  return { enter, where };
})();
