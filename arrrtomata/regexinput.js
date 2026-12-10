/*
 * Arrrtomata — writing parrot code (regular expressions): buttons and typing, kept in sync.
 *
 *   RegexInput.render(src, alphabet, errorPos)  → an element showing the code as parrot chips
 *   RegexInput.create(box, { alphabet, ops?, onSubmit, onChange })  → { value, valid, focus() }
 *     ops: the only operator symbols allowed (goal.ops); the others get no button, and typing one is an error
 *
 * The code is checked as it is written (Regex.parse); an error underlines the exact spot.
 */
const RegexInput = (() => {
  const U = ArghUI;
  const { t } = U;
  const OPS = ['∪', '∩', 'ᶜ', '*', '+', '?', '(', ')', 'ε'];
  /** Keyboard stand-ins, shown as the mathematical signs as soon as they are typed. */
  const TYPED = { '|': '∪', '&': '∩', "'": 'ᶜ' };

  /** The code as chips (parrots) and symbols (operators); errorPos marks a problem. */
  function render(src, alphabet, errorPos = null) {
    const view = U.htmlEl('span', { class: 'regex-view', dir: 'ltr' });
    const chars = [...src];
    chars.forEach((c, i) => {
      let piece;
      if (alphabet.includes(c)) piece = U.chip(c);
      else if (/\s/.test(c)) piece = U.htmlEl('span', { class: 'regex-space' }, ' ');
      else piece = U.htmlEl('span', { class: `regex-op${c === 'ε' || c === '_' ? ' eps' : ''}` }, c === '_' ? 'ε' : TYPED[c] || c);
      if (i === errorPos) piece.classList.add('regex-error');
      view.appendChild(piece);
    });
    if (errorPos !== null && errorPos >= chars.length) view.appendChild(U.htmlEl('span', { class: 'regex-op regex-error regex-missing' }, '▯'));
    return view;
  }

  function create(box, { alphabet, ops = null, onSubmit = () => {}, onChange = () => {} }) {
    const input = U.htmlEl('input', { type: 'text', class: 'regex-text', dir: 'ltr', autocomplete: 'off', spellcheck: 'false', 'aria-label': t('regex.aria'), placeholder: t('regex.placeholder') });
    const preview = U.htmlEl('div', { class: 'regex-preview' });
    const error = U.htmlEl('p', { class: 'regex-message', 'aria-live': 'polite' });
    let valid = false;

    /** Swap typed stand-ins (| & ') for ∪ ∩ ᶜ, keeping the cursor in place (each is one character). */
    function normalize() {
      if (!/[|&']/.test(input.value)) return;
      const at = input.selectionStart;
      input.value = input.value.replace(/[|&']/g, (c) => TYPED[c]);
      if (at !== null) input.setSelectionRange(at, at);
    }

    function update() {
      normalize();
      const src = input.value;
      let pos = null;
      error.textContent = '';
      valid = false;
      if (src.trim()) {
        const bad = Goals.forbiddenSymbol(src, ops);
        if (bad) {
          pos = bad.pos;
          error.textContent = Goals.onlyOpsMessage(bad, ops);
        } else try {
          Regex.parse(src, alphabet);
          valid = true;
        } catch (e) {
          if (e.name !== 'RegexError') throw e;
          pos = e.pos;
          error.textContent = e.message;
        }
      }
      preview.replaceChildren(U.htmlEl('span', { class: 'muted small-text' }, t('regex.reads')), render(src, alphabet, pos));
      onChange(src, valid);
    }

    function insert(text) {
      const a = input.selectionStart ?? input.value.length;
      const b = input.selectionEnd ?? input.value.length;
      input.value = input.value.slice(0, a) + text + input.value.slice(b);
      const at = a + text.length;
      update();
      input.focus();
      input.setSelectionRange(at, at);
    }
    function backspace() {
      const a = input.selectionStart ?? input.value.length;
      const b = input.selectionEnd ?? input.value.length;
      const chars = [...input.value.slice(0, a)];
      const from = a === b ? chars.slice(0, -1).join('').length : a;
      input.value = input.value.slice(0, from) + input.value.slice(b);
      update();
      input.focus();
      input.setSelectionRange(from, from);
    }

    const parrots = U.htmlEl('div', { class: 'buttons regex-keys' });
    for (const c of alphabet) parrots.appendChild(U.parrotButton(c, () => insert(c)));
    const opKeys = U.htmlEl('div', { class: 'buttons regex-keys' });
    for (const op of OPS.filter((o) => !ops || ops.includes(o))) {
      const b = U.button(op, () => insert(op), { cls: 'op-btn' });
      U.tip(b, t(`regex.op.${op}`));
      opKeys.appendChild(b);
    }
    opKeys.appendChild(U.tip(U.button('⌫', backspace, { cls: 'op-btn' }), t('regex.op.back')));
    opKeys.appendChild(U.tip(U.button('✕', () => { input.value = ''; update(); input.focus(); }, { cls: 'op-btn' }), t('regex.op.clear')));

    input.addEventListener('input', update);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') onSubmit(input.value); });
    const head = U.htmlEl('div', { class: 'deck-head' });
    head.append(preview, U.notationToggle());
    box.replaceChildren(input, parrots, opKeys, U.htmlEl('p', { class: 'muted small-text tip-note' }, t('regex.tipHold')), head, error);
    update();
    // The preview redraws when the parrots/letters switch flips (if this input is still on the page).
    document.addEventListener('arghh:notation', () => { if (box.contains(input)) update(); });

    return {
      get value() { return input.value; },
      set value(v) { input.value = v; update(); },
      get valid() { return valid; },
      focus: () => input.focus(),
    };
  }

  return { render, create };
})();
