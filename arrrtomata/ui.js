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
  // Each name once: the inner islands of a formula block all carry the block's name.
  const names = (map, ids) => [...new Set(ids.map((id) => islandName(map, id)))].join(', ');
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
    for (const sw of document.querySelectorAll('.switch[role="switch"]:not(.cs-switch)')) sw.setAttribute('aria-checked', String(notation() === 'parrots'));
  });
  document.addEventListener('arghh:lang', () => {
    for (const sw of document.querySelectorAll('.switch[role="switch"]:not(.cs-switch)')) (sw.title = t('notation.hint'), (sw.querySelector('.switch-label').textContent = t('notation.switch')));
    for (const sw of document.querySelectorAll('.cs-switch')) (sw.title = t('csview.hint'), (sw.querySelector('.switch-label').textContent = t('csview.switch')));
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
    const b = htmlEl('button', { class: 'parrot-btn' }, c === null ? `${p.name} (ε)` : `${p.name} (${c})`);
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
      const drifted = rec.set.filter((id) => islandName(map, id) !== islandName(map, map.start));
      if (drifted.length) parts.push(t('log.drift', { islands: names(map, drifted) }));
      return parts.join(' ');
    }
    const parts = [];
    const byFrom = new Map();
    // By name, so ships moving inside one formula block read as one move.
    for (const m of rec.moves) {
      const from = islandName(map, m.from);
      if (!byFrom.has(from)) byFrom.set(from, new Set());
      byFrom.get(from).add(islandName(map, m.to));
    }
    for (const [from, tos] of byFrom) {
      parts.push(tos.size > 1
        ? t('log.split', { island: from, islands: [...tos].join(', ') })
        : t('log.move', { from, to: [...tos][0] }));
    }
    for (const island of new Set(rec.sunk.map((id) => islandName(map, id)))) parts.push(t('log.sunk', { color: I18n.color(rec.color, true), island }));
    if (rec.currents.length) {
      const pairs = [...new Set(rec.currents.map((c) => t('log.currentPair', { from: islandName(map, c.from), to: islandName(map, c.to) })))];
      parts.push(t('log.currents', { list: pairs.join(', ') }));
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

  /** The color of a verdict: green (right), yellow (partly right, review note F031) or red. */
  const verdict = (res) => (res.pass ? 'win' : res.partial ? 'partial' : 'lose');

  // -- progress (stored per level in this browser)

  const progressKey = (id) => `arghhtomata:progress:${id}`;
  // play.js can step in before a win is recorded (the level's questions, questions.js): it returns
  // true when it takes over, and calls finish() once the player is done.
  let beforeWin = null;
  function markSolved(levelId, stars = 0) {
    if (beforeWin && beforeWin(levelId, stars, () => record(levelId, stars))) return;
    record(levelId, stars);
  }
  // -- getting unstuck (review note F054). A level whose answer was shown in this visit is won "with
  // help": at most 1 star, and marked. Winning it again without help clears the mark.
  const helpedKey = (id) => `arghhtomata:helped:${id}`;
  const helpNow = new Set();
  function record(levelId, stars) {
    const old = progress(levelId);
    const withHelp = helpNow.has(levelId);
    const better = withHelp ? old === null : old === null || stars > old || helped(levelId);
    if (better) {
      localStorage.setItem(progressKey(levelId), String(withHelp ? Math.min(stars, 1) : Math.max(stars, old === null || helped(levelId) ? 0 : old)));
      if (withHelp) localStorage.setItem(helpedKey(levelId), '1');
      else localStorage.removeItem(helpedKey(levelId));
    }
    if (better) document.dispatchEvent(new CustomEvent('arghh:progress', { detail: { levelId } }));
    // Every win, not only the first: the level screen shows its debrief and the way on.
    document.dispatchEvent(new CustomEvent('arghh:won', { detail: { levelId, stars, first: old === null } }));
  }
  // Maps the player saved (theme G: "Save as a map"), to copy into any chart: [{ name, map }].
  const SHELF_KEY = 'arghhtomata:shelf';
  function savedMaps() {
    try { return JSON.parse(localStorage.getItem(SHELF_KEY)) || []; } catch (e) { return []; }
  }
  function saveMap(name, map) { localStorage.setItem(SHELF_KEY, JSON.stringify([...savedMaps(), { name, map }])); }
  /**
   * A challenge that needs a quiz passed first (`needsQuiz: '<chapter>'`, e.g. one built from
   * constructions the quiz proves): locked until then, except in designer mode (?unlock=all).
   */
  function levelLocked(id) {
    const lv = typeof ArghLevels !== 'undefined' && ArghLevels.LEVELS.find((l) => l.id === id);
    return !designer && !!lv && !!lv.needsQuiz && !quizPassed(lv.needsQuiz);
  }
  function forgetMap(index) { localStorage.setItem(SHELF_KEY, JSON.stringify(savedMaps().filter((_, i) => i !== index))); }
  /** Change a saved map's name, or its map (saving an edited copy under the same name). */
  function renameMap(index, name) { localStorage.setItem(SHELF_KEY, JSON.stringify(savedMaps().map((s, i) => (i === index ? { ...s, name } : s)))); }
  function replaceMap(index, map) { localStorage.setItem(SHELF_KEY, JSON.stringify(savedMaps().map((s, i) => (i === index ? { ...s, map } : s)))); }

  function progress(levelId) {
    const v = localStorage.getItem(progressKey(levelId));
    return v === null ? null : Number(v);
  }
  const helped = (levelId) => localStorage.getItem(helpedKey(levelId)) !== null;
  /** The answer of this level was shown in this visit (its next win is "with help"). */
  function useHelp(levelId) { helpNow.add(levelId); }
  const usedHelp = (levelId) => helpNow.has(levelId);
  /** A new visit to a level: no help used yet. */
  function freshVisit(levelId) { helpNow.delete(levelId); }
  /** Levels the player has opened: Continue moves past an unsolved level once a later one is opened. */
  const openedKey = (id) => `arghhtomata:level-opened:${id}`;
  const markLevelOpened = (levelId) => localStorage.setItem(openedKey(levelId), '1');
  const levelOpened = (levelId) => localStorage.getItem(openedKey(levelId)) !== null;

  // -- chapter quizzes (review note F026): { passed, best, total } per chapter, best = most right.
  const quizKey = (chapterId) => `arghhtomata:quiz:${chapterId}`;
  function quizRecord(chapterId) {
    try { return JSON.parse(localStorage.getItem(quizKey(chapterId))) || null; } catch (e) { return null; }
  }
  const quizPassed = (chapterId) => !!(quizRecord(chapterId) || {}).passed;
  /** Keep a handed-in quiz: passed stays passed; best is the most right answers so far. */
  function recordQuiz(chapterId, grade) {
    const old = quizRecord(chapterId) || { passed: false, best: 0 };
    localStorage.setItem(quizKey(chapterId), JSON.stringify({ passed: old.passed || grade.passed, best: Math.max(old.best, grade.right), total: grade.total }));
    document.dispatchEvent(new CustomEvent('arghh:progress', { detail: { quiz: chapterId } }));
  }

  return {
    get designer() { return designer; },
    set designer(v) { designer = !!v; },
    set beforeWin(fn) { beforeWin = fn; },
    verdict, tip, hideTip, setupLanguage, notationToggle, notation, deck, $, t, htmlEl, applyDom, parrot, word, islandName, names, sizeText, chip, button, parrotButton, describeStep, outcomeText, designerTools, markSolved, progress,
    helped, useHelp, usedHelp, freshVisit, markLevelOpened, levelOpened, quizRecord, quizPassed, recordQuiz, savedMaps, saveMap, forgetMap, renameMap, replaceMap, levelLocked, PARROTS };
})();
