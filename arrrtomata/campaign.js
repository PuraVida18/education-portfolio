/*
 * Arrrtomata — campaign rules (pure, no DOM): which chapters are open and finished, and the
 * order of levels. `progress(levelId)` returns null for an unsolved level, otherwise a number
 * (stars for chart levels, 0 for others).
 *
 * A chapter has `levels` (the main voyage: finishing them finishes the chapter), optional
 * `challenges` (the Captain's Academy: harder practice that opens with the chapter and is never
 * needed to go on), and maybe a quiz (`quiz: true`, quizzes.js): passing it opens the next chapter. A chapter with no levels yet is "coming soon"; it doesn't block the voyage.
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
      for (const id of [...ch.levels, ...(ch.challenges || [])]) {
        if (!levelIds.has(id)) problems.push(`Chapter ${ch.id} lists unknown level ${id}.`);
        if (seen.has(id)) problems.push(`Level ${id} is in both ${seen.get(id)} and ${ch.id}.`);
        seen.set(id, ch.id);
      }
    }
    for (const l of levels) if (!seen.has(l.id) && !l.retired) problems.push(`Level ${l.id} is in no chapter.`);
    for (const ch of chapters) {
      const path = new Set();
      for (let c = ch; c && c.unlockAfter !== null; c = chapters.find((x) => x.id === c.unlockAfter)) {
        if (path.has(c.id)) { problems.push(`Chapters unlock in a cycle through ${c.id}.`); break; }
        path.add(c.id);
      }
    }
    return problems;
  }

  /**
   * id → { unlocked, complete, done, total, comingSoon, challengesDone, challengesTotal, quiz, quizPassed }.
   * A chapter with a quiz (`quiz: true`, review note F026) opens the next one when its quiz is
   * passed (opts.quizPassed(chapterId)); a chapter without one, when its levels are all solved.
   */
  function status(chapters, progress, { unlockAll = false, quizPassed = () => false } = {}) {
    const out = new Map();
    const get = (id) => {
      if (out.has(id)) return out.get(id);
      const ch = chapters.find((c) => c.id === id);
      const done = ch.levels.filter((l) => progress(l) !== null).length;
      const total = ch.levels.length;
      const complete = total > 0 && done === total;
      const before = ch.unlockAfter === null ? null : get(ch.unlockAfter);
      const passedBefore = before && (before.quiz ? before.quizPassed : before.complete);
      // A chapter still being written (no levels) lets the voyage pass on to the next one.
      const unlocked = unlockAll || !before || passedBefore || (before.comingSoon && before.unlocked);
      const ch2 = ch.challenges || [];
      const quiz = !!ch.quiz;
      const s = { unlocked, complete, done, total, comingSoon: total === 0, challengesDone: ch2.filter((l) => progress(l) !== null).length, challengesTotal: ch2.length, quiz, quizPassed: quiz && !!quizPassed(id) };
      out.set(id, s);
      return s;
    };
    for (const ch of chapters) get(ch.id);
    return out;
  }

  /**
   * The level to play next in a list: the first unsolved one, except that levels before the last
   * one the player opened are left behind (they moved on; the level stays unsolved).
   * `opened(levelId)` says whether a level has been opened.
   */
  function firstOpen(list, progress, opened = () => false, locked = () => false) {
    let last = -1;
    list.forEach((id, i) => { if (opened(id)) last = i; });
    return list.find((id, i) => i >= last && progress(id) === null && !locked(id)) || null;
  }

  const inList = (ch, levelId) => ch.levels.includes(levelId) || (ch.challenges || []).includes(levelId);
  const chapterOf = (chapters, levelId) => chapters.find((c) => inList(c, levelId)) || null;
  /** The list `levelId` is in: its chapter's levels, or its chapter's challenges. */
  function listOf(chapters, levelId) {
    const ch = chapterOf(chapters, levelId);
    if (!ch) return [];
    return ch.levels.includes(levelId) ? ch.levels : ch.challenges;
  }
  const isChallenge = (chapters, levelId) => { const ch = chapterOf(chapters, levelId); return !!ch && !ch.levels.includes(levelId); };

  /**
   * Has the player of `levelId` reached chapter `chapterId` (is it the level's chapter or an
   * earlier one)? Used so that no term appears before the chapter that introduces it. Levels
   * outside the voyage (your own, the designer's) know everything.
   */
  function reached(chapters, levelId, chapterId) {
    const ch = chapterOf(chapters, levelId);
    const main = chapters.filter((c) => c.track === 'main');
    if (!ch || ch.track !== 'main' || !main.some((c) => c.id === chapterId)) return true;
    return main.indexOf(ch) >= main.findIndex((c) => c.id === chapterId);
  }

  /** The level before/after `levelId` in its list (the chapter's levels, or its challenges), or null. */
  function neighbor(chapters, levelId, step) {
    const list = listOf(chapters, levelId);
    const at = list.indexOf(levelId);
    return at < 0 ? null : list[at + step] || null;
  }

  /**
   * Where to go next, in this order:
   *   1. in each open chapter (in order): its next level (firstOpen), or else its quiz if it has
   *      one that isn't passed yet;
   *   2. the first challenge to play in an open chapter;
   *   3. a level left behind (unsolved, but the player moved past it).
   * Returns { levelId, chapterId, started, challenge } or { quiz: chapterId, chapterId, started },
   * or null when everything open is done. `started`: anything solved or opened yet (start vs.
   * continue). opts: { unlockAll, quizPassed, opened, locked } (locked(levelId): a challenge
   * waiting for a quiz, skipped).
   */
  function nextLevel(chapters, progress, opts = {}) {
    const st = status(chapters, progress, opts);
    const opened = opts.opened || (() => false);
    const open = chapters.filter((c) => c.track === 'main' && !c.hidden && st.get(c.id).unlocked);
    const started = open.some((c) => [...c.levels, ...(c.challenges || [])].some((id) => progress(id) !== null || opened(id)));
    for (const ch of open) {
      const id = firstOpen(ch.levels, progress, opened);
      if (id) return { levelId: id, chapterId: ch.id, started, challenge: false };
      if (st.get(ch.id).quiz && !st.get(ch.id).quizPassed) return { quiz: ch.id, chapterId: ch.id, started };
    }
    for (const ch of open) {
      const id = firstOpen(ch.challenges || [], progress, opened, opts.locked);
      if (id) return { levelId: id, chapterId: ch.id, started, challenge: true };
    }
    for (const ch of open) {
      const id = ch.levels.find((l) => progress(l) === null);
      if (id) return { levelId: id, chapterId: ch.id, started, challenge: false };
    }
    return null;
  }

  /**
   * Where "Next" leads after `levelId` is won: the next unsolved level later in its list (the
   * chapter's levels, or its challenges); otherwise where nextLevel() points (the chapter's quiz,
   * the next open chapter, or a level left behind); null when nothing is left. In hidden chapters
   * (your own levels) it is simply the next one.
   */
  function after(chapters, progress, levelId, opts = {}) {
    const ch = chapterOf(chapters, levelId);
    if (!ch) return null;
    if (ch.hidden || ch.track === 'custom') {
      const id = neighbor(chapters, levelId, 1);
      return id ? { levelId: id, chapterId: ch.id } : null;
    }
    const list = listOf(chapters, levelId);
    const later = list.slice(list.indexOf(levelId) + 1).find((l) => progress(l) === null && !(opts.locked && opts.locked(l)));
    if (later) return { levelId: later, chapterId: ch.id };
    const n = nextLevel(chapters, progress, opts);
    if (!n || n.levelId === levelId) return null;
    return n.quiz ? { quiz: n.quiz, chapterId: n.chapterId } : { levelId: n.levelId, chapterId: n.chapterId };
  }

  return { validate, status, firstOpen, chapterOf, listOf, isChallenge, reached, neighbor, nextLevel, after };
})();

if (typeof module !== 'undefined') module.exports = Campaign;
