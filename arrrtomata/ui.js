/*
 * Arrrtomata — small DOM helpers shared by every screen. All text comes from I18n.t.
 */
const ArghUI = (() => {
  const { PARROTS } = ArghLevels;
  const { t } = I18n;
  const $ = (id) => document.getElementById(id);

  function htmlEl(tag, attrs = {}, text) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    return e;
  }

  const LANG_KEY = 'arghhtomata:lang';
  /** Pick the language (?lang=, else the saved choice) and wire up the header's language switch. */
  function setupLanguage() {
    const asked = new URLSearchParams(location.search).get('lang') || localStorage.getItem(LANG_KEY);
    if (asked) I18n.setLang(asked);
    const sel = $('lang');
    if (!sel) return;
    sel.replaceChildren(...I18n.languages().map((l) => htmlEl('option', { value: l }, I18n.nameOf(l))));
    sel.value = I18n.lang;
    sel.onchange = () => {
      // Switch in place: new text everywhere, then each page redraws what it shows ('arghh:lang').
      localStorage.setItem(LANG_KEY, sel.value);
      I18n.setLang(sel.value);
      const url = new URL(location.href);
      if (url.searchParams.has('lang')) (url.searchParams.delete('lang'), history.replaceState(null, '', url));
      applyDom();
      document.dispatchEvent(new CustomEvent('arghh:lang'));
    };
  }

  /** Fill static markup: data-i18n (text), data-i18n-placeholder, data-i18n-aria (aria-label). */
  function applyDom(root = document) {
    for (const e of root.querySelectorAll('[data-i18n]')) e.textContent = t(e.dataset.i18n);
    for (const e of root.querySelectorAll('[data-i18n-placeholder]')) e.placeholder = t(e.dataset.i18nPlaceholder);
    for (const e of root.querySelectorAll('[data-i18n-aria]')) e.setAttribute('aria-label', t(e.dataset.i18nAria));
    document.documentElement.lang = I18n.lang;
    document.documentElement.dir = I18n.dir;
    document.title = t('page.title');
    // The portfolio's contact line (../contact.js), in this page's language. Absent if the game
    // is opened on its own, outside the portfolio folder.
    const contact = document.getElementById('contact-footer');
    if (contact && typeof PortfolioContact !== 'undefined') {
      PortfolioContact.render(contact, {
        project: 'Arrrtomata',
        text: { lead: t('contact.lead'), email: t('contact.email'), linkedin: t('contact.linkedin'), emailAria: t('contact.emailAria'), body: t('contact.body') },
      });
    }
  }

  const parrot = (c) => ({
    name: I18n.color(c),
    hex: c === null ? '#94a3b8' : PARROTS[c]?.hex || '#64748b',
  });
  const word = (w) => (w === '' ? t('word.empty') : w);
  const islandName = (map, id) => map.islands.find((i) => i.id === id)?.name || id;
  const names = (map, ids) => ids.map((id) => islandName(map, id)).join(', ');
  const sizeText = (s) => ({ islands: I18n.plural('count.island', s.islands), routes: I18n.plural('count.route', s.routes) });

  // -- notation: parrots as pictures (with a small letter) or as letter circles (formal)

  const NOTATION_KEY = 'arghhtomata:notation';
  const notation = () => (localStorage.getItem(NOTATION_KEY) === 'letters' ? 'letters' : 'parrots');
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}, text) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    return e;
  };

  /** One parrot of a word: a parrot picture with its letter, or (formal notation) a letter circle. */
  function chip(c, dim = false) {
    const p = parrot(c);
    if (notation() === 'parrots' && c !== null) {
      const e = htmlEl('span', { class: `chip parrot-chip${dim ? ' dim' : ''}`, role: 'img', 'aria-label': `${p.name} (${c})`, title: `${p.name} (${c})` });
      const svg = svgEl('svg', { viewBox: '0 0 28 28', width: 28, height: 28, 'aria-hidden': 'true' });
      svg.appendChild(ArghTheme.parrot(12, 15, p.hex));
      svg.appendChild(svgEl('text', { x: 23, y: 26, 'text-anchor': 'middle', class: 'chip-letter' }, c));
      e.appendChild(svg);
      return e;
    }
    const e = htmlEl('span', { class: `chip${dim ? ' dim' : ''}`, title: p.name }, c === null ? '~' : c);
    e.style.background = p.hex;
    return e;
  }

  /**
   * The parrots of a word: on the deck of the ship (parrot notation), or as a row of letter chips.
   * spoken: parrots already used; waiting: parrots still to speak (faded unless `solidWaiting`).
   */
  function deck(spoken, waiting, { solidWaiting = false } = {}) {
    if (notation() === 'letters') {
      const row = htmlEl('div', { class: 'parrots' });
      for (const c of spoken) row.appendChild(chip(c));
      for (const c of waiting) row.appendChild(chip(c, !solidWaiting));
      return row;
    }
    const svg = svgEl('svg', { viewBox: '0 0 340 130', class: 'deck-ship', role: 'img', dir: 'ltr',
      'aria-label': [...spoken, ...waiting].map((c) => parrot(c).name).join(', ') || t('sail.none') });
    const all = [...spoken].map((c, i) => ({ c, hex: parrot(c).hex, dim: false, squawk: i === spoken.length - 1 }))
      .concat([...waiting].map((c) => ({ c, hex: parrot(c).hex, dim: !solidWaiting, squawk: false })));
    ArghTheme.deckShip(svg, all);
    return svg;
  }

  /**
   * A switch between parrot pictures and letters, shown next to wherever parrots appear.
   * Flipping it fires 'arghh:notation'; each mode redraws its parrots, and every switch updates.
   */
  function notationToggle() {
    const sw = htmlEl('button', { type: 'button', class: 'switch', role: 'switch', title: t('notation.hint') });
    sw.append(htmlEl('span', { class: 'switch-track', 'aria-hidden': 'true' }), htmlEl('span', { class: 'switch-label' }, t('notation.switch')));
    sw.setAttribute('aria-checked', String(notation() === 'parrots'));
    sw.onclick = () => {
      localStorage.setItem(NOTATION_KEY, notation() === 'parrots' ? 'letters' : 'parrots');
      document.dispatchEvent(new CustomEvent('arghh:notation'));
    };
    return sw;
  }
  // One listener keeps every switch on the page in step (and their labels in the current language).
  document.addEventListener('arghh:notation', () => {
    for (const sw of document.querySelectorAll('.switch[role="switch"]')) sw.setAttribute('aria-checked', String(notation() === 'parrots'));
  });
  document.addEventListener('arghh:lang', () => {
    for (const sw of document.querySelectorAll('.switch[role="switch"]')) (sw.title = t('notation.hint'), (sw.querySelector('.switch-label').textContent = t('notation.switch')));
  });

  function button(label, fn, { enabled = true, primary = false, pressed = null, cls = '' } = {}) {
    const b = htmlEl('button', { class: `${primary ? 'primary' : ''} ${cls}`.trim() }, label);
    if (pressed !== null) b.setAttribute('aria-pressed', String(pressed));
    b.disabled = !enabled;
    b.onclick = fn;
    return b;
  }

  function parrotButton(c, onclick, enabled = true, pressed = null) {
    const p = parrot(c);
    const b = htmlEl('button', { class: 'parrot-btn' }, c === null ? p.name : `${p.name} (${c})`);
    b.style.borderColor = p.hex;
    b.style.color = p.hex;
    if (pressed !== null) {
      b.setAttribute('aria-pressed', String(pressed));
      if (pressed) (b.style.background = p.hex), (b.style.color = '#fff');
    }
    b.disabled = !enabled;
    b.onclick = onclick;
    return b;
  }

  /** One line of the voyage log, from a step record. */
  function describeStep(map, rec, i) {
    if (i === 0) {
      const parts = [t('log.setsOut', { island: islandName(map, map.start) })];
      const drifted = rec.set.filter((id) => id !== map.start);
      if (drifted.length) parts.push(t('log.drift', { islands: names(map, drifted) }));
      return parts.join(' ');
    }
    const parts = [];
    const byFrom = new Map();
    for (const m of rec.moves) {
      if (!byFrom.has(m.from)) byFrom.set(m.from, []);
      byFrom.get(m.from).push(m.to);
    }
    for (const [from, tos] of byFrom) {
      parts.push(tos.length > 1
        ? t('log.split', { island: islandName(map, from), islands: names(map, tos) })
        : t('log.move', { from: islandName(map, from), to: islandName(map, tos[0]) }));
    }
    for (const id of rec.sunk) parts.push(t('log.sunk', { color: I18n.color(rec.color, true), island: islandName(map, id) }));
    if (rec.currents.length) {
      parts.push(t('log.currents', { list: rec.currents.map((c) => t('log.currentPair', { from: islandName(map, c.from), to: islandName(map, c.to) })).join(', ') }));
    }
    return t('log.parrot', { color: I18n.color(rec.color), parts: parts.join(' ') });
  }

  function outcomeText(map, outcome, fleet) {
    if (outcome === 'treasure') return t('outcome.treasure', { islands: names(map, fleet.filter((id) => map.islands.find((i) => i.id === id)?.treasure)) });
    if (outcome === 'stranded') return t('outcome.stranded', { islands: names(map, fleet) });
    return t('outcome.lost');
  }

  /** Designer mode (?unlock=all): shows answers that would give a puzzle away. */
  let designer = false;

  /** The "Designer tools" box: what the engine can say about `map`. */
  function designerTools(level, map) {
    const dl = $('tools');
    dl.replaceChildren();
    const row = (term, value) => dl.append(htmlEl('dt', {}, term), htmlEl('dd', {}, value));
    if (Automaton.validate(map).length) {
      row(t('tools.chart'), t('tools.notChart'));
      return;
    }
    const problems = Automaton.validate(map, level.kind, { complete: !!level.requireComplete });
    const missing = Automaton.missingRoutes(map).length;
    const det = Automaton.isDeterministic(map);
    const bits = [level.kind.toUpperCase(), t(det ? 'tools.det' : 'tools.nondet')];
    if (det) bits.push(missing ? t('tools.partial', { n: missing }) : t('tools.complete'));
    if (level.requireComplete) bits.push(t('tools.required'));
    if (problems.length) bits.push(t('tools.problems', { list: problems.join(' ') }));
    row(t('tools.kind'), bits.join(' · '));
    // On a write-the-code level the regex is the answer, so only designers see it.
    if (level.goal.type !== 'regex' || designer) row(t('tools.regex'), Regex.toString(Regex.fromMap(map)));
    const min = Automaton.minimize(map);
    const now = sizeText(Automaton.size(map));
    const best = sizeText(Automaton.size(min));
    row(t('tools.size'), t('tools.sizeText', { ...now, minIslands: best.islands, minRoutes: best.routes }));
    const words = Automaton.acceptedWords(map, 6, 10).map((w) => w || 'ε');
    row(t('tools.words'), words.length ? words.join(', ') : t('tools.none'));
  }

  // -- tips: hover (title) on a mouse; press and hold on touch screens

  let tipBox = null;
  let tipTimer = null;
  function hideTip() {
    clearTimeout(tipTimer);
    if (tipBox) tipBox.hidden = true;
  }
  /** Give `el` an explanatory tip. On touch, holding it shows the tip and cancels the tap. */
  function tip(el, text) {
    el.title = text;
    el.setAttribute('aria-description', text);
    let held = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      held = false;
      clearTimeout(tipTimer);
      tipTimer = setTimeout(() => {
        held = true;
        if (!tipBox) {
          tipBox = htmlEl('div', { class: 'tip', role: 'tooltip' });
          document.body.appendChild(tipBox);
        }
        tipBox.textContent = text;
        tipBox.hidden = false;
        const r = el.getBoundingClientRect();
        tipBox.style.left = `${Math.max(8, r.left + window.scrollX)}px`;
        tipBox.style.top = `${r.top + window.scrollY - 8}px`;
      }, 450);
    });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, () => {
      clearTimeout(tipTimer);
      if (held) setTimeout(hideTip, 1200);
    });
    el.addEventListener('contextmenu', (e) => { if (held) e.preventDefault(); });
    // A hold shows the tip instead of pressing the button.
    el.addEventListener('click', (e) => {
      if (held) { e.stopImmediatePropagation(); e.preventDefault(); held = false; }
    }, true);
    return el;
  }

  // -- progress (stored per level in this browser)

  const progressKey = (id) => `arghhtomata:progress:${id}`;
  function markSolved(levelId, stars = 0) {
    const old = progress(levelId);
    if (old === null || stars > old) {
      localStorage.setItem(progressKey(levelId), String(stars));
      document.dispatchEvent(new CustomEvent('arghh:progress', { detail: { levelId } }));
    }
  }
  function progress(levelId) {
    const v = localStorage.getItem(progressKey(levelId));
    return v === null ? null : Number(v);
  }

  return {
    get designer() { return designer; },
    set designer(v) { designer = !!v; },
    tip, hideTip, setupLanguage, notationToggle, notation, deck, $, t, htmlEl, applyDom, parrot, word, islandName, names, sizeText, chip, button, parrotButton, describeStep, outcomeText, designerTools, markSolved, progress, PARROTS };
})();
