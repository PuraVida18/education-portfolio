/*
 * Arrrtomata — test voyages (class notes §5, testing): several broken maps of one rule, and at most
 * goal.max voyages to catch them all. A voyage catches a broken map when the map and the rule disagree
 * on it. Checking is Goals.checkTests; this file only draws. One broken map is shown at a time.
 *
 * Level: { id, kind: 'dfa', goal: { type: 'tests', language: regex, maps: [...], max }, map: maps[0] }.
 * Text: level.<id>.rule (the rule in words); island names level.<id>.map<n>.island.<id>.
 */
const TestsMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { level: null, shown: 0, words: [], result: null };

  function enter(level) {
    state.level = level;
    Object.assign(state, { shown: 0, words: [], result: null });
    render();
  }
  function leave() { state.level = null; }

  const alphabet = () => state.level.map.alphabet;

  function add(raw) {
    const w = [...raw].filter((c) => alphabet().includes(c)).join('');
    if (state.words.includes(w) || state.words.length >= state.level.goal.max) return;
    state.words.push(w);
    state.result = null;
    render();
  }

  function check() {
    state.result = Goals.checkTests(state.level.goal, state.words, alphabet());
    render();
    if (state.result.pass) U.markSolved(state.level.id, 0);
  }

  function render() {
    if (!state.level) return;
    const { goal } = state.level;
    const done = state.result && state.result.pass;
    MapView.draw($('map'), goal.maps[state.shown], { parrots: U.PARROTS, fleet: [], noShips: true,
      onIslandMenu: (id, el) => IslandText.edit(state.level, id, el, render) });

    const head = U.htmlEl('div', { class: 'rules task' });
    head.append(U.htmlEl('strong', {}, t('tests.rule')), ` ${t(`level.${state.level.id}.rule`)}`);

    // Which broken map is on the screen (and, after a check, which ones are caught).
    const tabs = U.htmlEl('div', { class: 'buttons tests-tabs', role: 'group', 'aria-label': t('tests.mapsAria') });
    goal.maps.forEach((m, i) => {
      const mark = state.result ? (state.result.caught[i] ? ' ✓' : ' ✗') : '';
      const b = U.button(`${t('tests.map', { n: i + 1 })}${mark}`, () => { state.shown = i; render(); }, { pressed: state.shown === i });
      if (state.result) b.classList.add(state.result.caught[i] ? 'caught' : 'missed');
      tabs.appendChild(b);
    });

    const chosen = U.htmlEl('ul', { class: 'tests-words' });
    state.words.forEach((w, i) => {
      const li = U.htmlEl('li');
      const span = U.htmlEl('span', { class: 'word', dir: 'ltr' });
      if (w === '') span.appendChild(U.htmlEl('span', { class: 'word-empty' }, t('word.empty')));
      for (const c of w) span.appendChild(U.chip(c));
      li.append(span, U.button('✕', () => { state.words.splice(i, 1); state.result = null; render(); }, { enabled: !done, cls: 'tests-remove' }));
      li.lastChild.setAttribute('aria-label', t('tests.remove'));
      chosen.appendChild(li);
    });

    const input = U.htmlEl('input', { type: 'text', dir: 'ltr', autocomplete: 'off', 'aria-label': t('differ.wordAria'), placeholder: t('test.placeholder') });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(input.value); });
    const full = state.words.length >= goal.max;
    const row = U.htmlEl('div', { class: 'buttons' });
    row.append(input, ...alphabet().map((c) => U.parrotButton(c, () => { input.value += c; }, !done && !full)),
      U.button('⌫', () => { input.value = input.value.slice(0, -1); }),
      U.button(t('tests.add'), () => add(input.value), { enabled: !done && !full }));

    const status = U.htmlEl('div', { class: 'status', 'aria-live': 'polite' });
    status.hidden = !state.result;
    if (state.result) {
      status.classList.add(U.verdict(state.result));
      const n = state.result.caught.filter((x) => !x).length;
      status.appendChild(U.htmlEl('div', {}, done ? t('tests.allCaught') : t('tests.missed', { n })));
    }
    $('tests-panel').replaceChildren(head, tabs,
      U.htmlEl('p', { class: 'muted small-text' }, t('tests.chosen', { n: state.words.length, max: goal.max })), chosen, row,
      U.button(t('tests.check'), check, { primary: true, enabled: !done && state.words.length > 0 }), status);
  }

  return { enter, leave };
})();
