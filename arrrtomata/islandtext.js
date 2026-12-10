/*
 * Arrrtomata — the player's own island names. Players rename islands on every level by right-clicking
 * them (press and hold on touch screens; Context Menu key or Shift+F10 on a keyboard), in a small popup
 * with buttons for parrot letters and parrot-code symbols, so a name can say what the island remembers
 * (e.g. "…rb" or "1 red (mod 5)"). Saved in this browser per level; build levels keep them in the map.
 *
 *   IslandText.apply(level)                     overlay the saved texts on a localized level's maps
 *   IslandText.edit(level, id, anchor, onChange) the popup for a level's island (saves per level)
 *   IslandText.popup(anchor, { name, alphabet, onSave(name), onReset })  the bare popup
 *   IslandText.symbols(input, alphabet)         buttons that type parrot letters and regex symbols
 */
const IslandText = (() => {
  const U = ArghUI;
  const { t } = U;
  const MAX_NAME = 20;
  const SYMBOLS = ['∪', '∩', 'ᶜ', '*', '+', '?', '(', ')', 'ε', '∅', '{', '}', ',', '…', '≡'];
  const key = (levelId) => `arghhtomata:islandtext:${levelId}`;
  const load = (levelId) => { try { return JSON.parse(localStorage.getItem(key(levelId))) || {}; } catch (e) { return {}; } };
  const store = (levelId, all) => localStorage.setItem(key(levelId), JSON.stringify(all));
  const maps = (level) => [level.map, level.goal && level.goal.other, ...((level.goal && level.goal.maps) || [])].filter(Boolean);

  /** The level's maps with the player's texts; remembers the defaults for "reset". */
  function apply(level) {
    const saved = load(level.id);
    for (const map of maps(level)) {
      for (const isl of map.islands) {
        isl.defaultName = isl.defaultName ?? isl.name;
        const mine = saved[isl.id] || {};
        isl.name = mine.name ?? isl.defaultName;
      }
    }
    return level;
  }

  /** Buttons that type parrot letters and regex symbols into `input` at the cursor. */
  function symbols(input, alphabet) {
    const row = U.htmlEl('div', { class: 'buttons symbol-keys' });
    const insert = (s) => {
      const a = input.selectionStart ?? input.value.length;
      const b = input.selectionEnd ?? input.value.length;
      const max = Number(input.maxLength) > 0 ? Number(input.maxLength) : Infinity;
      const next = (input.value.slice(0, a) + s + input.value.slice(b)).slice(0, max);
      input.value = next;
      input.focus();
      const at = Math.min(a + s.length, next.length);
      input.setSelectionRange(at, at);
      input.dispatchEvent(new Event('input'));
    };
    for (const c of alphabet) row.appendChild(U.button(c, () => insert(c), { cls: 'op-btn' }));
    for (const s of SYMBOLS) row.appendChild(U.button(s, () => insert(s), { cls: 'op-btn' }));
    return row;
  }

  // ---------------------------------------------------------------- the popup

  let pop = null;
  function close() {
    if (!pop) return;
    pop.remove();
    pop = null;
    document.removeEventListener('pointerdown', outside, true);
  }
  function outside(e) { if (pop && !pop.contains(e.target)) close(); }

  /** A small popup next to `anchor` (an element) to rename an island. Changes save live. */
  function popup(anchor, { name, alphabet, onSave, onReset }) {
    close();
    const r = anchor.getBoundingClientRect();
    pop = U.htmlEl('div', { class: 'island-pop', role: 'dialog', 'aria-label': t('islandtext.edit') });
    const input = U.htmlEl('input', { type: 'text', maxlength: MAX_NAME, dir: 'auto' });
    input.value = name || '';
    input.oninput = () => onSave(input.value);
    const l = U.htmlEl('label', {}, t('islandtext.name', { max: MAX_NAME }));
    l.appendChild(input);
    const row = U.htmlEl('div', { class: 'buttons' });
    row.append(U.button(t('islandtext.done'), close, { primary: true }));
    if (onReset) row.append(U.button(t('islandtext.reset'), () => { onReset(); close(); }));
    pop.append(l, symbols(input, alphabet), row);
    pop.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); close(); } });
    document.body.appendChild(pop);
    const w = pop.offsetWidth;
    const left = Math.min(window.scrollX + r.right + 8, window.scrollX + document.documentElement.clientWidth - w - 8);
    pop.style.left = `${Math.max(8, left)}px`;
    pop.style.top = `${window.scrollY + r.top - 8}px`;
    setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
    input.focus();
    input.select();
  }

  /** The popup for an island of a (non-build) level: names are saved per level in this browser. */
  function edit(level, id, anchor, onChange) {
    const isl = maps(level).map((m) => m.islands.find((i) => i.id === id)).find(Boolean);
    if (!isl) return;
    const set = (value) => {
      for (const map of maps(level)) {
        const same = map.islands.find((i) => i.id === id);
        if (same) same.name = value;
      }
    };
    popup(anchor, {
      name: isl.name, alphabet: level.map.alphabet,
      onSave: (value) => {
        const all = load(level.id);
        all[id] = { name: value };
        store(level.id, all);
        set(value);
        onChange();
      },
      onReset: () => {
        const all = load(level.id);
        delete all[id];
        store(level.id, all);
        set(isl.defaultName);
        onChange();
      },
    });
  }

  /** Has every island a name of its own (not just its id)? (the naming task) */
  const allLabelled = (level) => level.map.islands.every((i) => (i.name || '').trim() && i.name !== i.id);

  return { apply, edit, popup, close, symbols, allLabelled, MAX_NAME };
})();
