/*
 * Arrrtomata — "name the islands" (class notes §4, a state represents a fact): for each island of a map,
 * choose the sentence that says what it remembers about the voyage so far. The map shows the state
 * names q₀, q₁, …; checking is Goals.checkNames. When all are right, the sentences go on the map.
 *
 * Level: { id, kind: 'dfa', goal: { type: 'name', options: n, answer: { islandId: optionIndex } }, map }.
 * Text: level.<id>.option.<k> (the sentences), level.<id>.found (optional, after a right answer).
 */
const NameMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const state = { level: null, answer: {}, result: null };

  function enter(level) {
    state.level = level;
    state.answer = {};
    state.result = null;
    render();
  }
  function leave() { state.level = null; }

  const sentence = (k) => t(`level.${state.level.id}.option.${k}`);

  function check() {
    state.result = Goals.checkNames(state.level.goal, state.answer);
    render();
    if (state.result.pass) U.markSolved(state.level.id);
  }

  function render() {
    if (!state.level) return;
    const level = state.level;
    const done = state.result && state.result.pass;
    // Once right, each island shows its sentence.
    const map = done ? { ...level.map, islands: level.map.islands.map((i) => ({ ...i, name: sentence(state.answer[i.id]) })) } : level.map;
    MapView.draw($('map'), map, { parrots: U.PARROTS, fleet: [], noShips: true, qNames: true,
      onIslandMenu: (id, el) => IslandText.edit(level, id, el, render) });

    const q = CsView.names(level.map);
    const wrong = new Set(state.result ? state.result.wrong : []);
    const list = U.htmlEl('div', { class: 'name-list' });
    for (const id of q.keys()) {
      const row = U.htmlEl('label', { class: `name-row${wrong.has(id) ? ' wrong' : ''}` });
      const sel = U.htmlEl('select', {});
      sel.appendChild(U.htmlEl('option', { value: '' }, t('name.choose')));
      for (let k = 0; k < level.goal.options; k++) sel.appendChild(U.htmlEl('option', { value: String(k) }, sentence(k)));
      sel.value = state.answer[id] === undefined ? '' : String(state.answer[id]);
      sel.disabled = done;
      sel.onchange = () => {
        if (sel.value === '') delete state.answer[id];
        else state.answer[id] = Number(sel.value);
        state.result = null;
        render();
      };
      row.append(U.htmlEl('span', { class: 'name-q', dir: 'ltr' }, t('name.means', { q: q.get(id) })), sel);
      list.appendChild(row);
    }
    const status = U.htmlEl('div', { class: 'status', 'aria-live': 'polite' });
    status.hidden = !state.result;
    if (state.result) {
      status.classList.add(U.verdict(state.result));
      status.appendChild(U.htmlEl('div', {}, done ? t('words.right') : t(state.result.open ? 'name.open' : 'name.wrong')));
      const note = done ? I18n.opt(`level.${level.id}.found`, '') : '';
      if (note) status.appendChild(U.htmlEl('div', {}, note));
    }
    const head = U.htmlEl('div', { class: 'rules task' }, t('name.task'));
    $('name-panel').replaceChildren(head, list, U.button(t('words.check'), check, { primary: true, enabled: !done }), status);
  }

  return { enter, leave };
})();
