/*
 * Arrrtomata — spot the difference: two charts of the same islands, side by side. Find a voyage
 * that ends on treasure on exactly one of them (a word in the symmetric difference of the two
 * languages). Checked by Goals.checkDiffer.
 */
const DifferMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { level: null, result: null };

  function enter(level) {
    state.level = level;
    state.result = null;
    const input = $('differ-word');
    input.value = '';
    $('differ-goal').replaceChildren(U.htmlEl('strong', {}, t('build.goal')), document.createTextNode(t('differ.goal')));
    $('differ-buttons').replaceChildren(
      ...level.map.alphabet.map((c) => U.parrotButton(c, () => { input.value += c; })),
      U.button('⌫', () => { input.value = input.value.slice(0, -1); }),
      U.button(t('differ.sail'), () => sail(input.value), { primary: true }),
    );
    U.designerTools(level, level.map);
    render();
  }

  function sail(raw) {
    const alphabet = state.level.map.alphabet;
    const word = [...raw].filter((c) => alphabet.includes(c)).join('');
    $('differ-word').value = word;
    const a = Automaton.run(state.level.map, word);
    const b = Automaton.run(state.level.goal.other, word);
    const check = Goals.checkDiffer(state.level, word);
    state.result = { word, a, b, check };
    if (check.pass) U.markSolved(state.level.id, 0);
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
    draw($('map'), state.level.map, r && r.a);
    draw($('map2'), state.level.goal.other, r && r.b);

    const out = $('differ-result');
    out.hidden = !r;
    $('differ-logs').replaceChildren();
    if (!r) return;
    out.className = `status ${r.check.pass ? 'win' : 'lose'}`;
    out.replaceChildren(
      U.htmlEl('div', {}, U.word(r.word)),
      U.htmlEl('div', {}, t('differ.result', { chart: t('differ.chartA'), outcome: U.outcomeText(state.level.map, r.a.outcome, r.a.fleet) })),
      U.htmlEl('div', {}, t('differ.result', { chart: t('differ.chartB'), outcome: U.outcomeText(state.level.goal.other, r.b.outcome, r.b.fleet) })),
      U.htmlEl('div', {}, r.check.message),
    );
    const log = (chart, map, run) => {
      const sec = U.htmlEl('div', { class: 'differ-log' });
      sec.appendChild(U.htmlEl('h3', { class: 'panel-heading' }, chart));
      const ol = U.htmlEl('ol', { class: 'log' });
      ol.replaceChildren(...run.trace.map((rec, i) => U.htmlEl('li', {}, U.describeStep(map, rec, i))));
      sec.appendChild(ol);
      return sec;
    };
    $('differ-logs').append(log(t('differ.chartA'), state.level.map, r.a), log(t('differ.chartB'), state.level.goal.other, r.b));
  }

  $('differ-word').addEventListener('keydown', (e) => { if (e.key === 'Enter') sail(e.target.value); });

  return { enter };
})();
