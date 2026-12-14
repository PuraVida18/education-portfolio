/*
 * Arrrtomata — lesson levels (review notes F005, F007, F019): a chapter opens with a short lesson
 * instead of a concept card. Each step explains one idea in a few lines and ends with one question
 * (questions.js, any of its types). The lesson is solved when the last question is answered right.
 *
 *   { id, kind: 'lesson', goal: { type: 'lesson', questions: [question, …] } }
 *   Text: level.<id>.step.<i> before question i, then level.<id>.q.<i> as for any question.
 */
const LessonMode = (() => {
  const U = ArghUI;
  let level = null;
  let asking = null;

  function enter(lv) {
    level = lv;
    const panel = U.$('lesson-panel');
    asking = Questions.ask(panel, lv, () => { if (level === lv) U.markSolved(lv.id); }, { steps: true, onReveal: () => U.useHelp(lv.id), finish: typeof ArghChapters !== 'undefined' && Campaign.isChallenge(ArghChapters, lv.id) ? 'lesson.finishChallenge' : 'lesson.finish' });
  }
  function leave() { level = null; asking = null; }
  /** "Show the answer" (review note F054): the answer of the step on screen. */
  function reveal() { if (asking) asking.reveal(); }
  /** The step on screen (its hints, review note F163). */
  const where = () => ({ step: asking ? asking.at() : 0 });

  return { enter, leave, reveal, where };
})();
