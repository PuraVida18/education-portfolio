/*
 * Arrrtomata — campaign rules (pure, no DOM): which chapters are open and finished, and the
 * order of levels. `progress(levelId)` returns null for an unsolved level, otherwise a number
 * (stars for chart levels, 0 for others).
 */
const Campaign = (() => {
  /** Problems with the chapter list (unknown levels or chapters, duplicates, unlock cycles). */
  function validate(chapters, levels) {
    const problems = [];
    const levelIds = new Set(levels.map((l) => l.id));
    const chapterIds = new Set(chapters.map((c) => c.id));
    const seen = new Map();
    for (const ch of chapters) {
      if (ch.unlockAfter !== null && !chapterIds.has(ch.unlockAfter)) problems.push(`Chapter ${ch.id} unlocks after unknown chapter ${ch.unlockAfter}.`);
      for (const id of ch.levels) {
        if (!levelIds.has(id)) problems.push(`Chapter ${ch.id} lists unknown level ${id}.`);
        if (seen.has(id)) problems.push(`Level ${id} is in both ${seen.get(id)} and ${ch.id}.`);
        seen.set(id, ch.id);
      }
    }
    for (const l of levels) if (!seen.has(l.id)) problems.push(`Level ${l.id} is in no chapter.`);
    for (const ch of chapters) {
      const path = new Set();
      for (let c = ch; c && c.unlockAfter !== null; c = chapters.find((x) => x.id === c.unlockAfter)) {
        if (path.has(c.id)) { problems.push(`Chapters unlock in a cycle through ${c.id}.`); break; }
        path.add(c.id);
      }
    }
    return problems;
  }

  /** id → { unlocked, complete, done, total, comingSoon }. */
  function status(chapters, progress, { unlockAll = false } = {}) {
    const out = new Map();
    const get = (id) => {
      if (out.has(id)) return out.get(id);
      const ch = chapters.find((c) => c.id === id);
      const done = ch.levels.filter((l) => progress(l) !== null).length;
      const total = ch.levels.length;
      const complete = total > 0 && done === total;
      const unlocked = unlockAll || ch.unlockAfter === null || get(ch.unlockAfter).complete;
      const s = { unlocked, complete, done, total, comingSoon: total === 0 };
      out.set(id, s);
      return s;
    };
    for (const ch of chapters) get(ch.id);
    return out;
  }

  const chapterOf = (chapters, levelId) => chapters.find((c) => c.levels.includes(levelId)) || null;

  /** The level before/after `levelId` in its chapter, or null. */
  function neighbor(chapters, levelId, step) {
    const ch = chapterOf(chapters, levelId);
    if (!ch) return null;
    return ch.levels[ch.levels.indexOf(levelId) + step] || null;
  }

  /**
   * Where to go next: the first unsolved level of an open chapter, main voyage first, then the
   * Academy (in chapter order). Null when every open level is solved. `started` says whether any
   * level has been solved yet (start vs. continue).
   */
  function nextLevel(chapters, progress, opts = {}) {
    const st = status(chapters, progress, opts);
    const playable = (track) => chapters.filter((c) => c.track === track && !c.hidden && st.get(c.id).unlocked);
    const all = [...playable('main'), ...playable('academy')];
    const started = all.some((c) => c.levels.some((id) => progress(id) !== null));
    for (const ch of all) {
      const id = ch.levels.find((l) => progress(l) === null);
      if (id) return { levelId: id, chapterId: ch.id, started };
    }
    return null;
  }

  return { validate, status, chapterOf, neighbor, nextLevel };
})();

if (typeof module !== 'undefined') module.exports = Campaign;
