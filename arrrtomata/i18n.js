/*
 * Arrrtomata — text lookup for every language (pure, no DOM).
 *
 * All text players see lives in strings/<lang>.js as flat keys:
 *   I18n.t('outcome.treasure', { islands: 'Red Cove' })   → "Treasure! The voyage ends on Red Cove."
 * A string may be an array (paragraphs, hints); t() then returns the array.
 * Missing keys fall back to English, then to the key itself (and are recorded in `missing`).
 *
 * Level text is not stored in levels.js: localizeLevel(level) returns a copy of a level with its
 * title, intro, hints, goal text and island names/notes filled in from the strings.
 */
const I18n = (() => {
  const STRINGS = typeof ArghStrings !== 'undefined' ? ArghStrings : (() => {
    const all = require('./strings/en.js');
    require('./strings/he.js'); // adds .he to the same object
    return all;
  })();
  const RTL = new Set(['he', 'ar']);
  let lang = 'en';
  const missing = new Set();

  const table = (l) => STRINGS[l] || {};
  const has = (key, l = lang) => Object.prototype.hasOwnProperty.call(table(l), key);
  // On a touch screen a key's ".touch" copy is used when there is one: "press and hold" there,
  // "right-click" on a computer (review note F103).
  const touch = () => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
  const pick = (key) => (has(key) ? table(lang)[key] : has(key, 'en') ? table('en')[key] : undefined);
  const raw = (key) => (touch() && pick(`${key}.touch`) !== undefined ? pick(`${key}.touch`) : pick(key));

  const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m));

  function t(key, vars = {}) {
    const s = raw(key);
    if (s === undefined) {
      missing.add(key);
      return key;
    }
    return Array.isArray(s) ? s.map((x) => fill(x, vars)) : fill(s, vars);
  }

  /** t(key) if the key exists, otherwise `fallback`. */
  const opt = (key, fallback, vars = {}) => (raw(key) === undefined ? fallback : t(key, vars));

  /** Plural-aware: uses keys like 'count.island.one' / 'count.island.other' with {n}. */
  function plural(base, n) {
    const rule = new Intl.PluralRules(lang).select(n);
    return raw(`${base}.${rule}`) !== undefined ? t(`${base}.${rule}`, { n }) : t(`${base}.other`, { n });
  }

  /** A parrot color's name, e.g. 'Red' (lower = true → 'red' for use mid-sentence). */
  function color(c, lower = false) {
    const name = c === null || c === undefined ? t('parrot.current') : opt(`parrot.${c}`, `"${c}"`);
    return lower && lang === 'en' ? name.toLowerCase() : name;
  }

  /** A copy of the level with its text filled in from the strings. */
  function localizeLevel(level) {
    const L = JSON.parse(JSON.stringify(level));
    const k = (part) => `level.${level.id}.${part}`;
    L.title = opt(k('title'), level.id);
    L.intro = opt(k('intro'), '');
    L.hints = opt(k('hints'), []);
    if (L.goal) {
      L.goal.describe = opt(k('describe'), L.goal.describe || '');
      const hint = opt(k('patternHint'), null);
      if (hint) L.goal.patternHint = hint;
    }
    // Island names and clues: the level's own keys, else those of the level it borrows its map from.
    const from = level.textFrom ? (part) => `level.${level.textFrom}.${part}` : null;
    const pick = (part, fallback) => opt(k(part), from ? opt(from(part), fallback) : fallback);
    const named = (map, withNotes = true) => {
      if (!map) return;
      for (const isl of map.islands) {
        isl.name = pick(`island.${isl.id}`, isl.name || isl.id);
        const note = withNotes ? pick(`note.${isl.id}`, null) : null;
        if (note) isl.note = note;
      }
    };
    named(L.map);
    named(L.solution);
    // The second chart of a spot-the-difference pair gets names only: the first chart's clues would be wrong there.
    if (L.goal && L.goal.other) named(L.goal.other, false);
    // Reference charts of a build target: names from level.<id>.chart<n>.<islandId>, else the island id
    // (clone charts keep their ids, so set labels like {A,B} match what the player sees).
    const target = L.goal && L.goal.target;
    if (target && target.charts) target.charts.forEach((m, n) => m.islands.forEach((isl) => { isl.name = opt(k(`chart${n}.${isl.id}`), isl.name || isl.id); }));
    if (target && target.map) target.map.islands.forEach((isl) => { isl.name = isl.name || isl.id; });
    // Several maps in one level (predict rounds on different maps): names from level.<id>.map<n>.island.<islandId>.
    if (L.goal && L.goal.maps) L.goal.maps.forEach((m, n) => m.islands.forEach((isl) => { isl.name = opt(k(`map${n}.island.${isl.id}`), isl.name || ''); }));
    if (L.goal && L.goal.rules) L.goal.rules.forEach((r, i) => { r.hint = opt(k(`rule.${i}`), r.hint || ''); });
    return L;
  }

  return {
    t, opt, plural, color, has, localizeLevel, missing,
    get lang() { return lang; },
    setLang(l) { if (STRINGS[l]) lang = l; return lang; },
    get dir() { return RTL.has(lang) ? 'rtl' : 'ltr'; },
    languages: () => Object.keys(STRINGS),
    /** A language's own name, e.g. 'עברית'. */
    nameOf: (l) => (STRINGS[l] && STRINGS[l]['lang.name']) || l,
    /** Add or replace strings at run time (the designer's play-test uses this). */
    addStrings(l, entries) { STRINGS[l] = Object.assign(STRINGS[l] || {}, entries); },
    keys: (l = 'en') => Object.keys(table(l)),
  };
})();

if (typeof module !== 'undefined') module.exports = I18n;
