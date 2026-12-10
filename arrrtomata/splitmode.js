/*
 * Arrrtomata — split the groups (class notes §11, partition refinement). The islands start in two
 * groups: treasure and no treasure. The player picks a group and a parrot; if that parrot sends
 * the group's islands into different groups, the group splits. When no group can split, every
 * group is one island of the smallest map.
 *
 * Level: { id, kind: 'dfa', goal: { type: 'split', maps: [...] }, map: maps[0] }: one round per map.
 * Text: level.<id>.round.<i> (optional, the round's question), island names level.<id>.map<i>.island.<id>.
 */
const SplitMode = (() => {
  const U = ArghUI;
  const { $, t } = U;
  const L = Limits;
  const state = { level: null, round: 0, groups: [], pick: null, color: null, result: null, done: false };
  const map = () => state.level.goal.maps[state.round];

  function enter(level) {
    state.level = level;
    state.round = 0;
    start();
  }
  function leave() { state.level = null; }

  function start() {
    Object.assign(state, { groups: L.firstGroups(map()), pick: null, color: null, result: null, done: false });
    render();
  }

  const name = (id) => (id === '∅' ? '∅' : U.islandName(map(), id));
  const groupText = (g) => g.map(name).join(', ');

  function split() {
    if (state.pick === null || !state.color) return;
    const before = state.groups[state.pick];
    const res = L.refine(map(), state.groups, state.pick, state.color);
    state.result = { kind: res.split ? 'split' : 'none', group: state.pick + 1, color: state.color, where: res.where, before };
    if (res.split) Object.assign(state, { groups: res.groups, pick: null });
    render();
  }

  function claimStable() {
    const open = L.stable(map(), state.groups);
    state.result = { kind: open ? 'notYet' : 'stable' };
    if (!open) {
      state.done = true;
      const last = state.round === state.level.goal.maps.length - 1;
      if (last) U.markSolved(state.level.id, 0);
    }
    render();
  }

  function render() {
    if (!state.level) return;
    const m = map();
    const number = new Map();
    state.groups.forEach((g, i) => g.forEach((id) => number.set(id, i + 1)));
    MapView.draw($('map'), m, { parrots: U.PARROTS, fleet: [], noShips: true, groups: number, marked: new Set(state.pick === null ? [] : state.groups[state.pick]),
      onIsland: (id) => { if (!state.done) (state.pick = number.get(id) - 1, render()); },
      onIslandMenu: (id, el) => IslandText.edit(state.level, id, el, render) });

    const total = state.level.goal.maps.length;
    const head = U.htmlEl('div', { class: 'rules task' });
    head.append(U.htmlEl('strong', {}, t('words.round', { n: state.round + 1, total })), ` ${I18n.opt(`level.${state.level.id}.round.${state.round}`, t('split.ask'))}`);

    const list = U.htmlEl('div', { class: 'split-groups' });
    state.groups.forEach((g, i) => {
      const b = U.button('', () => { state.pick = i; render(); }, { pressed: state.pick === i, enabled: !state.done, cls: 'split-group' });
      const dot = U.htmlEl('span', { class: 'split-dot', 'aria-hidden': 'true' }, String(i + 1));
      dot.style.background = MapView.GROUP_COLORS[i % MapView.GROUP_COLORS.length];
      b.replaceChildren(dot, U.htmlEl('span', { dir: 'ltr' }, t('split.group', { n: i + 1, islands: groupText(g) })));
      list.appendChild(b);
    });

    const parrots = U.htmlEl('div', { class: 'buttons' });
    for (const c of m.alphabet) parrots.appendChild(U.parrotButton(c, () => { state.color = c; render(); }, !state.done, state.color === c));
    const actions = U.htmlEl('div', { class: 'buttons' });
    actions.append(
      U.button(t('split.button'), split, { primary: true, enabled: !state.done && state.pick !== null && !!state.color }),
      U.button(t('split.stable'), claimStable, { enabled: !state.done }),
      U.button(t('split.restart'), start, { enabled: !state.done }),
    );
    $('split-panel').replaceChildren(head, U.htmlEl('p', { class: 'muted small-text' }, t('split.how')), list,
      U.htmlEl('p', { class: 'muted small-text' }, t('split.pickParrot')), parrots, actions, renderStatus());
  }

  function renderStatus() {
    const box = U.htmlEl('div', { class: 'status', 'aria-live': 'polite' });
    const res = state.result;
    box.hidden = !res;
    if (!res) return box;
    const line = (s) => box.appendChild(U.htmlEl('div', {}, s));
    const color = (c) => I18n.color(c);
    if (res.kind === 'split' || res.kind === 'none') {
      box.classList.add(res.kind === 'split' ? 'win' : 'lose');
      line(t(res.kind === 'split' ? 'split.did' : 'split.none', { group: res.group, color: color(res.color) }));
      const ul = U.htmlEl('ul', { class: 'split-where', dir: 'ltr' });
      for (const w of res.where) ul.appendChild(U.htmlEl('li', {}, w.to === '∅' ? t('split.whereLost', { from: name(w.id) }) : t('split.where', { from: name(w.id), to: name(w.to), g: w.group + 1 })));
      box.appendChild(ul);
    } else if (res.kind === 'notYet') {
      box.classList.add('lose');
      line(t('split.notYet'));
    } else {
      box.classList.add('win');
      line(t('split.doneRound', { n: state.groups.length }));
      const note = I18n.opt(`level.${state.level.id}.roundDone.${state.round}`, '');
      if (note) line(note);
      const last = state.round === state.level.goal.maps.length - 1;
      if (last) line(t('words.allDone'));
      else box.appendChild(U.button(t('words.next'), () => { state.round++; start(); }, { primary: true, cls: 'below' }));
    }
    return box;
  }

  document.addEventListener('arghh:notation', () => { if (state.level && !$('split-panel').hidden) render(); });

  return { enter, leave };
})();
