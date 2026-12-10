/*
 * Arrrtomata — levels made by players and teachers: a personal library, practice sets, and sharing
 * by link or file.
 *
 * A *pack* is { v: 1, title, levels: [{ level, strings }] }: one level, or a practice set of several.
 * `level` is the same structure as in levels.js; `strings` holds its text (keys level.<id>.*).
 *
 *   CustomLevels.list() / save(entry) / remove(id)    the library in this browser
 *   CustomLevels.install()                            make the library playable (a hidden 'custom' chapter)
 *   CustomLevels.encode(pack) → Promise<string>       for a link (?pack=…); compressed when possible
 *   CustomLevels.decode(code) → Promise<pack>
 *   CustomLevels.clean(pack) → { pack, rejected }     everything from outside is checked before use
 *   CustomLevels.importPack(pack, source) → ids       add a (cleaned) pack to the library
 *
 * Shared packs are data, never code: they are checked against the game's rules, their ids are made
 * safe, their text is length-limited, and the game only ever shows it as plain text.
 */
// Browser storage keys keep the old name (arghhtomata:*) on purpose, so nobody loses progress or saved levels.
const CustomLevels = (() => {
  const AUT = typeof Automaton !== 'undefined' ? Automaton : require('./automaton.js');
  const LV = typeof ArghLevels !== 'undefined' ? ArghLevels : require('./levels.js');
  const CHAPTERS = typeof ArghChapters !== 'undefined' ? ArghChapters : require('./chapters.js');
  const TXT = typeof I18n !== 'undefined' ? I18n : require('./i18n.js');
  const KEY = 'arghhtomata:library';
  const TYPES = ['sail', 'predict', 'build', 'regex', 'differ', 'merge', 'impossible', 'lesson'];
  const Q = () => (typeof Questions !== 'undefined' ? Questions : require('./questions.js')); // loaded after this file in index.html
  const COLORS = ['r', 'b', 'g', 'y'];
  const MAX_LEVELS = 60;
  const MAX_TEXT = 2000;

  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const write = (list) => localStorage.setItem(KEY, JSON.stringify(list));
  const builtIn = () => new Set(LV.LEVELS.filter((l) => !l.custom).map((l) => l.id));

  function list() { return read(); }
  function save(entry) {
    const all = read().filter((e) => e.id !== entry.id);
    all.unshift({ ...entry, saved: new Date().toISOString() });
    write(all);
  }
  function remove(id) { write(read().filter((e) => e.id !== id)); }

  // ---------------------------------------------------------------- checking what comes from outside

  const okMap = (m) => m && Array.isArray(m.islands) && Array.isArray(m.routes) && Array.isArray(m.alphabet)
    && m.alphabet.every((c) => COLORS.includes(c)) && m.islands.length <= 30 && m.routes.length <= 200
    && !AUT.validate(m).length;
  /** A level's questions, if any: a short list the question engine accepts (it can't crash on them). */
  function okQuestions(lv) {
    const qs = lv.goal.questions;
    if (qs === undefined) return true;
    if (!Array.isArray(qs) || qs.length > 20 || !qs.every((q) => q && typeof q === 'object')) return false;
    const small = (v) => v === undefined || (Array.isArray(v) ? v.length <= 12 && v.every((x) => typeof x === 'string') : Number.isInteger(v) && v >= 0 && v <= 12);
    if (!qs.every((q) => ['options', 'steps', 'left', 'right'].every((f) => small(q[f])))) return false;
    try { return !Q().problems(lv).length; } catch (e) { return false; }
  }

  /** Keep only well-formed levels with safe ids and plain-text strings. */
  function clean(pack) {
    const rejected = [];
    const levels = [];
    if (!pack || pack.v !== 1 || !Array.isArray(pack.levels)) return { pack: { v: 1, title: '', levels: [] }, rejected: ['format'] };
    const taken = builtIn();
    for (const item of pack.levels.slice(0, MAX_LEVELS)) {
      const lv = item && item.level;
      const ok = lv && typeof lv.id === 'string' && /^[a-z0-9-]{1,40}$/.test(lv.id) && lv.goal && TYPES.includes(lv.goal.type)
        && (lv.goal.type === 'lesson' ? lv.kind === 'lesson' && (lv.goal.questions || []).length > 0 : ['dfa', 'nfa'].includes(lv.kind)) && okMap(lv.map)
        && [lv.solution, lv.goal.other, lv.goal.target && lv.goal.target.map, ...((lv.goal.target && lv.goal.target.charts) || [])].every((m) => m === undefined || okMap(m))
        && okQuestions(lv);
      if (!ok) { rejected.push(lv && lv.id ? String(lv.id).slice(0, 40) : '?'); continue; }
      // A shared level never replaces a built-in one: it gets its own id.
      const id = taken.has(lv.id) ? `u-${lv.id}`.slice(0, 40) : lv.id;
      const strings = {};
      for (const [k, v] of Object.entries(item.strings || {})) {
        if (!k.startsWith(`level.${lv.id}.`)) continue;
        const key = `level.${id}.${k.slice(`level.${lv.id}.`.length)}`;
        if (typeof v === 'string') strings[key] = v.slice(0, MAX_TEXT);
        else if (Array.isArray(v)) strings[key] = v.filter((x) => typeof x === 'string').slice(0, 12).map((x) => x.slice(0, MAX_TEXT));
      }
      levels.push({ level: { ...JSON.parse(JSON.stringify(lv)), id, custom: true }, strings });
    }
    return { pack: { v: 1, title: String(pack.title || '').slice(0, 120), levels }, rejected };
  }

  /** Add a cleaned pack's levels to the library (replacing same ids); returns their ids. */
  function importPack(pack, source = 'shared') {
    const ids = [];
    for (const { level, strings } of clean(pack).pack.levels) {
      save({ id: level.id, level, strings, source, packTitle: pack.title || '' });
      ids.push(level.id);
    }
    return ids;
  }

  // ---------------------------------------------------------------- making the library playable

  /** Put every library level into the game (a hidden 'custom' chapter), with its text in every language. */
  function install() {
    const levels = LV.LEVELS;
    for (let i = levels.length - 1; i >= 0; i--) if (levels[i].custom) levels.splice(i, 1);
    const entries = read();
    for (const e of entries) {
      levels.push({ ...e.level, custom: true });
      for (const lang of TXT.languages()) TXT.addStrings(lang, e.strings || {});
    }
    let ch = CHAPTERS.find((c) => c.id === 'custom');
    if (!ch) {
      ch = { id: 'custom', track: 'custom', unlockAfter: null, hidden: true, x: 0, y: 0, levels: [] };
      CHAPTERS.push(ch);
    }
    ch.levels = entries.map((e) => e.id);
    return entries;
  }

  // ---------------------------------------------------------------- links

  const toB64 = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const fromB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  async function pipe(bytes, stream) {
    const out = await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer();
    return new Uint8Array(out);
  }

  async function encode(pack) {
    const bytes = new TextEncoder().encode(JSON.stringify(pack));
    if (typeof CompressionStream !== 'undefined') return `z${toB64(await pipe(bytes, new CompressionStream('deflate-raw')))}`;
    return `j${toB64(bytes)}`;
  }
  async function decode(code) {
    const kind = code[0];
    let bytes = fromB64(code.slice(1));
    if (kind === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
    else if (kind !== 'j') throw new Error('Unknown pack code');
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  /** The pack for some library levels (by id). */
  function packOf(ids, title = '') {
    const all = read();
    return { v: 1, title, levels: ids.map((id) => all.find((e) => e.id === id)).filter(Boolean).map((e) => ({ level: e.level, strings: e.strings })) };
  }

  /** A link that opens the pack in the game. */
  async function link(pack) {
    const base = new URL('index.html', location.href);
    base.search = '';
    base.hash = '';
    return `${base}?pack=${await encode(pack)}`;
  }

  /** Offer the pack as a file to save. */
  function download(pack, name = 'arrrtomata-levels') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' }));
    a.download = `${name.replace(/[^\w\- ]+/g, '').trim() || 'arrrtomata-levels'}.arghh.json`;
    a.click();
  }

  return { list, save, remove, clean, importPack, install, encode, decode, packOf, link, download };
})();

if (typeof module !== 'undefined') module.exports = CustomLevels;
