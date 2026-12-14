/*
 * Arrrtomata — questions inside a level (review notes F021, F022, F024, F041, F044, F057), and the
 * engine that lesson levels and chapter quizzes will reuse. After the level's task is done, Captain
 * Ada asks the level's questions in her bubble, every time the level is won. The level counts as
 * solved, and its debrief appears, once every question is answered right. A wrong answer only says
 * so (partly right turns yellow): the player tries again.
 *
 * A question asks something the task itself doesn't (see the memory rule): never the task again.
 *
 *   level.goal.questions: [question, …], each one of
 *     { type: 'choose', options, answer: k }           one option is right (type may be left out)
 *     { type: 'pick', options, answers: [k, …] }       every right option, and no other
 *     { type: 'number', answer: 3 }                    a whole number (or Infinity: answered with the
 *                                                      ∞ key, which every number question of a quiz has)
 *     { type: 'voyage', want: [condition, …], shortest?: true }
 *                                                      any voyage that meets every condition:
 *        { on: 'map' | 'solution' | 'other', wins: true | false }   it wins (or not) on that map
 *        { on, ends: islandId }                                     its ship ends on that island
 *        { on, outcome: 'treasure' | 'stranded' | 'lost' }          how the voyage ends: on treasure,
 *                                                                   afloat without treasure, or lost at sea
 *        { set: 'parrot code' }                                     it is in that set
 *        { differ: ['map', 'other'] }                               the two maps disagree on it:
 *                                                                   it wins on one and not the other
 *        shortest: no shorter voyage meets them all
 *     { type: 'point', what: 'island' | 'route', on?: 'map', answers: [id or route index, …] }
 *     { type: 'point', what: 'island', on?, endOf: 'rbr' }   the island where that voyage ends
 *                                                      click it on the map, drawn in the question
 *     { type: 'order', steps, wrong?, after? }         Proof Blocks (review note F121): build the
 *                                                      proof from shuffled lines. steps are the right
 *                                                      lines, in a right order; wrong (a count or math
 *                                                      texts) are lines that don't belong and must be
 *                                                      left out (text .step.<n>, .step.<n+1>, …).
 *                                                      after: { k: [j, …] } says line k needs lines j
 *                                                      before it, and nothing else; then any order that
 *                                                      keeps these is right. Without it, the order of
 *                                                      steps is the only right one.
 *     { type: 'define', parts: [options, …], answer: [k, …] }   "Define it" (F121): a construction
 *                                                      as a definition, one choice per part (text
 *                                                      .part.<p> and .part.<p>.option.<k>, or math
 *                                                      texts as written)
 *     { type: 'match', left, right, answer: [k, …] }   for each left item, its right item
 *     { type: 'read' }                                 nothing to answer: a page to read (the intro,
 *                                                      chapter 1, theme J). Lessons only; its text
 *                                                      level.<id>.q.<i> is the page's title.
 *
 *   Any question but point may have show: 'map' | 'solution' | 'other': that map is drawn above it,
 *   or show: [two of them], drawn side by side, each with its caption level.<id>.q.<i>.map.<k>,
 *   or show: { maps: [{ name, map }, …] }: maps of the question's own, drawn in a grid, each captioned
 *   by its name as written (e.g. N1, D3); one map alone is drawn full size.
 *
 *   options / steps / left / right are either a count (the text comes from the strings) or an
 *   array of short math texts shown as written (e.g. ['0', '1', '2ⁿ']).
 *
 * Text:  level.<id>.q.<i>                 the question
 *        level.<id>.q.<i>.option.<k>      choose / pick options      (when given as a count)
 *        level.<id>.q.<i>.step.<k>        order: the steps, in the right order
 *        level.<id>.q.<i>.left.<k>, .right.<k>   match
 *        level.<id>.q.<i>.why             optional: shown after the right answer
 *        level.<id>.q.<i>.on.<map>        optional: how a voyage verdict names that map (" on her map")
 *        level.<id>.q.<i>.want.<k>        optional: what a voyage outside the k-th set condition gets wrong
 *
 * A lesson level (goal.type 'lesson', lessonmode.js) is made of the same questions, each one after
 * a short step of explanation: level.<id>.step.<i> (a paragraph, or a list of them).
 *
 * The checks (problems, keys, check) are pure and run in the tests; ask() draws the questions.
 */
const Questions = (() => {
  const A = typeof Automaton !== 'undefined' ? Automaton : require('./automaton.js');
  const R = typeof Regex !== 'undefined' ? Regex : require('./regex.js');
  const W = typeof WordGoals !== 'undefined' ? WordGoals : require('./words.js');

  const TYPES = ['choose', 'pick', 'number', 'voyage', 'point', 'order', 'match']; // the designer offers these
  const MORE = ['define']; // also known, not (yet) in the designer
  const READ = 'read'; // a page with nothing to answer (lessons only)
  /** Is the level only pages to read (the intro)? */
  const reading = (level) => { const l = listOf(level); return l.length > 0 && l.every((q) => typeOf(q) === READ); };
  /** A number answer as typed: '∞' is Infinity. */
  const numberOf = (a) => (a !== null && a !== undefined && String(a).trim() === '∞' ? Infinity : Number(a));
  const PARTS = { choose: [['options', 'option']], pick: [['options', 'option']], order: [['steps', 'step']], match: [['left', 'left'], ['right', 'right']] };
  const listOf = (level) => (level.goal && level.goal.questions) || [];
  const typeOf = (q) => q.type || 'choose';
  const count = (items) => (Array.isArray(items) ? items.length : Number(items) || 0);
  // A quiz keeps its text under its own name (textBase: quiz.<chapter>), a level under level.<id>.
  const key = (level, i, part = '') => `${level.textBase || `level.${level.id}`}.q.${i}${part}`;
  const MAX_LEN = 10; // voyages longer than this are never needed in a question

  /** The map a question is about: the level's map, its reference solution, or its second map. */
  function mapOf(level, on = 'map') {
    if (on === 'solution') return level.solution || null;
    if (on === 'other') return (level.goal && level.goal.other) || null;
    return level.map || null;
  }
  /** A question's maps of its own (show: { maps }), or null. */
  function ownMaps(q) { return q.show && typeof q.show === 'object' && !Array.isArray(q.show) ? q.show.maps || [] : null; }
  function alphabetOf(level, q) {
    const m = mapOf(level, ((q.want || []).find((c) => c.on) || {}).on);
    return (level.goal && level.goal.alphabet) || (m && m.alphabet) || ['r', 'b'];
  }

  // ---------------------------------------------------------------- voyages

  /** The first condition a voyage fails ({ kind, on }), or null when it meets them all. */
  function failedCondition(level, q, w) {
    const alphabet = alphabetOf(level, q);
    for (const [k, c] of (q.want || []).entries()) {
      if (c.set !== undefined) { if (!R.matches(c.set, w, alphabet)) return { kind: 'set', at: k }; continue; }
      if (c.differ) { if (A.accepts(mapOf(level, c.differ[0]), w) === A.accepts(mapOf(level, c.differ[1]), w)) return { kind: 'same' }; continue; }
      const m = mapOf(level, c.on);
      const res = A.run(m, w);
      if (c.wins !== undefined && (res.outcome === 'treasure') !== c.wins) return { kind: c.wins ? 'wins' : 'loses', on: c.on || 'map' };
      if (c.ends !== undefined && !res.fleet.includes(c.ends)) return { kind: 'ends', on: c.on || 'map' };
      if (c.outcome !== undefined && res.outcome !== c.outcome) return { kind: `got.${res.outcome}`, on: c.on || 'map' };
    }
    return null;
  }
  /** The shortest voyages that meet every condition (none when none of length ≤ MAX_LEN does). */
  function shortestVoyages(level, q) {
    const words = W.allWords(alphabetOf(level, q), MAX_LEN);
    const fits = words.filter((w) => !failedCondition(level, q, w));
    return fits.length ? fits.filter((w) => w.length === fits[0].length) : [];
  }

  // ---------------------------------------------------------------- checking

  /** The lines that line k of an order question needs before it. */
  const needs = (q, k) => (q.after ? (q.after[k] || []) : k > 0 ? [k - 1] : []);

  /** The island a voyage ends on (point questions with endOf), on a DFA. */
  const endOf = (level, q) => A.run(mapOf(level, q.on), q.endOf).fleet;

  /**
   * Check an answer:
   *   choose  k                 → { pass }
   *   pick    Set of k          → { pass, partial, wrong: [k picked but not right], missing: n }
   *   number  a number          → { pass }
   *   voyage  a word            → { pass, problem: { kind, on } | null }   kind: set, wins, loses, ends, longer,
 *                                                                         got.treasure|stranded|lost
   *   point   island id / route index → { pass }
   *   order   [line index, …]   → { pass, partial, extra: wrong lines used, missing: right lines left out,
   *                                 late: lines placed before a line they need }
   *   define  [k or null, …]    → { pass, partial, wrong: [parts answered wrongly or not at all] }
   *   match   [k or null, …]    → { pass, partial, wrong: [left indices answered wrongly or not at all] }
   */
  function check(level, q, answer) {
    const type = typeOf(q);
    if (type === READ) return { pass: true };
    if (type === 'choose') return { pass: answer === q.answer };
    if (type === 'number') return { pass: numberOf(answer) === q.answer && String(answer).trim() !== '' };
    if (type === 'pick') {
      const right = new Set(q.answers);
      const wrong = [...answer].filter((k) => !right.has(k));
      const missing = q.answers.filter((k) => !answer.has(k)).length;
      const pass = !wrong.length && !missing;
      return { pass, partial: !pass && [...answer].some((k) => right.has(k)), wrong, missing };
    }
    if (type === 'voyage') {
      const bad = failedCondition(level, q, answer);
      if (bad) return { pass: false, problem: bad };
      if (q.shortest && answer.length > shortestVoyages(level, q)[0].length) return { pass: false, problem: { kind: 'longer' } };
      return { pass: true, problem: null };
    }
    if (type === 'point') {
      const right = q.endOf !== undefined ? endOf(level, q) : q.answers;
      return { pass: right.includes(answer) };
    }
    if (type === 'order') {
      const n = count(q.steps);
      const extra = answer.filter((s) => s >= n).length;
      const missing = n - new Set(answer.filter((s) => s < n)).size;
      const at = new Map(answer.map((s, pos) => [s, pos]));
      const late = answer.filter((s) => s < n && needs(q, s).some((j) => at.has(j) && at.get(j) > at.get(s))).length;
      const pass = !extra && !missing && !late;
      return { pass, partial: !pass && answer.some((s) => s < n), extra, missing, late };
    }
    if (type === 'define') {
      const wrong = q.answer.map((k, p) => (answer[p] === k ? null : p)).filter((p) => p !== null);
      return { pass: !wrong.length, partial: wrong.length > 0 && wrong.length < q.answer.length, wrong };
    }
    if (type === 'match') {
      const wrong = q.answer.map((k, i) => (answer[i] === k ? null : i)).filter((i) => i !== null);
      return { pass: !wrong.length, partial: wrong.length > 0 && wrong.length < q.answer.length, wrong };
    }
    throw new Error(`Unknown question type: ${type}`);
  }

  /**
   * The right answer of a question, in the form check() takes (review note F054: "Show the answer").
   * A voyage question gets a shortest voyage that meets its conditions; a point question one of its
   * right islands or routes.
   */
  function answerOf(level, q) {
    const type = typeOf(q);
    if (type === READ) return null;
    if (type === 'pick') return new Set(q.answers);
    if (type === 'voyage') return shortestVoyages(level, q)[0];
    if (type === 'point') return q.endOf !== undefined ? endOf(level, q)[0] : q.answers[0];
    if (type === 'order') return [...Array(count(q.steps)).keys()];
    if (type === 'define') return [...q.answer];
    if (type === 'match') return [...q.answer];
    if (type === 'number' && q.answer === Infinity) return '∞';
    return q.answer; // choose, number
  }

  /** Problems with a level's questions (for the level checker and the tests). */
  function problems(level) {
    const out = [];
    listOf(level).forEach((q, i) => {
      const bad = (p) => out.push(`question ${i + 1}: ${p}`);
      const type = typeOf(q);
      if (type === READ && !(level.goal && level.goal.type === 'lesson')) return bad('a page to read belongs in a lesson');
      if (!TYPES.includes(type) && !MORE.includes(type) && type !== READ) return bad(`unknown type "${type}"`);
      const inRange = (k, n) => Number.isInteger(k) && k >= 0 && k < n;
      const own = ownMaps(q);
      if (own && (type === 'point' || !own.length || own.some((e) => !e || !e.map || !(e.map.islands || []).length))) bad(type === 'point' ? 'a point question draws its own map: no show' : 'every map of its own needs islands');
      const shows = q.show === undefined || own ? [] : [].concat(q.show);
      if (shows.length && (type === 'point' || shows.length > 2 || shows.some((s) => !mapOf(level, s)))) bad(type === 'point' ? 'a point question draws its own map: no show' : `no map "${q.show}" to show (one map, or two side by side)`);
      if (type === 'choose' || type === 'pick') {
        const n = count(q.options);
        if (n < 2) bad('fewer than two options');
        if (type === 'choose' && !inRange(q.answer, n)) bad('the answer is not one of the options');
        if (type === 'pick' && !((q.answers || []).length && q.answers.every((k) => inRange(k, n)) && new Set(q.answers).size === q.answers.length)) bad('the answers are not options');
      }
      if (type === 'number' && !Number.isInteger(q.answer) && q.answer !== Infinity) bad('the answer is not a whole number');
      if (type === 'order') {
        const n = count(q.steps);
        if (n < 2) bad('fewer than two steps');
        if (q.wrong !== undefined && !(count(q.wrong) >= 1)) bad('wrong: a count or a list of lines');
        if (q.after && !Object.entries(q.after).every(([k, js]) => inRange(Number(k), n) && Array.isArray(js) && js.every((j) => inRange(j, n) && j !== Number(k)))) bad('after: lines must be right lines');
      }
      if (type === 'define') {
        if (!Array.isArray(q.parts) || q.parts.length < 1) bad('no parts');
        else if (!(Array.isArray(q.answer) && q.answer.length === q.parts.length && q.answer.every((k, p) => inRange(k, count(q.parts[p])))) || q.parts.some((o) => count(o) < 2)) bad('each part needs two options or more, and its answer');
      }
      if (type === 'match') {
        const nl = count(q.left);
        const nr = count(q.right);
        if (nl < 2 || nr < 2) bad('fewer than two items on a side');
        if (!(Array.isArray(q.answer) && q.answer.length === nl && q.answer.every((k) => inRange(k, nr)))) bad('the answer does not match every left item');
      }
      if (type === 'voyage') {
        if (!(q.want || []).length) return bad('no condition');
        for (const c of q.want) {
          if (c.set !== undefined) {
            try { R.parse(c.set, alphabetOf(level, q)); } catch (e) { bad(e.message); }
          } else if (c.differ) {
            if (!(Array.isArray(c.differ) && c.differ.length === 2 && c.differ.every((on) => mapOf(level, on)))) bad('differ needs two maps');
          } else {
            const m = mapOf(level, c.on);
            if (!m) bad(`no map "${c.on || 'map'}"`);
            else if (c.ends !== undefined && !m.islands.some((isl) => isl.id === c.ends)) bad(`no island "${c.ends}"`);
            else if (c.outcome !== undefined && !['treasure', 'stranded', 'lost'].includes(c.outcome)) bad(`outcome must be treasure, stranded or lost`);
            else if (c.wins === undefined && c.ends === undefined && c.outcome === undefined) bad('a map condition needs wins, ends or outcome');
          }
        }
        if (!out.some((p) => p.startsWith(`question ${i + 1}:`)) && !shortestVoyages(level, q).length) bad(`no voyage of length ≤ ${MAX_LEN} meets every condition`);
      }
      if (type === 'point') {
        const m = mapOf(level, q.on);
        if (!m) return bad(`no map "${q.on || 'map'}"`);
        if (!['island', 'route'].includes(q.what)) bad('what must be island or route');
        if (q.endOf !== undefined) {
          if (q.what !== 'island') bad('endOf needs what: island');
          else if (!endOf(level, q).length) bad(`the voyage ${q.endOf || 'ε'} ends on no island`);
        } else if (!(q.answers || []).length) bad('no answers');
        else if (q.what === 'island' && !q.answers.every((id) => m.islands.some((isl) => isl.id === id))) bad('an answer is not an island of the map');
        else if (q.what === 'route' && !q.answers.every((k) => inRange(k, m.routes.length))) bad('an answer is not a route of the map');
      }
    });
    return out;
  }

  /** The string keys a level's questions need (and a lesson's steps). */
  function keys(level) {
    const lesson = level.goal && level.goal.type === 'lesson';
    return listOf(level).flatMap((q, i) => [...(lesson ? [`level.${level.id}.step.${i}`] : []), key(level, i),
      ...(Array.isArray(q.show) ? q.show.map((_, k) => key(level, i, `.map.${k}`)) : []), ...(PARTS[typeOf(q)] || []).flatMap(([field, part]) => (
      Array.isArray(q[field]) ? [] : [...Array(count(q[field])).keys()].map((k) => key(level, i, `.${part}.${k}`)))),
      ...(typeOf(q) === 'order' && q.wrong !== undefined && !Array.isArray(q.wrong) ? [...Array(count(q.wrong)).keys()].map((j) => key(level, i, `.step.${count(q.steps) + j}`)) : []),
      ...(typeOf(q) === 'define' ? q.parts.flatMap((o, p) => [key(level, i, `.part.${p}`), ...(Array.isArray(o) ? [] : [...Array(count(o)).keys()].map((k) => key(level, i, `.part.${p}.option.${k}`)))]) : [])]);
  }

  /** The order the steps are shown in at first: a fixed shuffle (the same every time), never already right. */
  function shuffled(n, seed) {
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    const out = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) {
      h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
      const j = h % (i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out.every((s, at) => s === at) ? out.reverse() : out;
  }

  // ---------------------------------------------------------------- the designer's question cards

  /*
   * The level designer edits each question as a *card*: plain data with its text in it.
   *   { type, text, why, step (lessons: paragraphs separated by a blank line), show: 'none' | 'map' |
   *     'solution' | 'other' | 'two' | 'own', two: [map, map], captions: [text, text], own: [{ name, map }],
   *     options, steps, left, right: [text, …]; math: { options, steps, left, right } (shown as written),
   *     answer (choose: k; number: n), answers (pick: [k]), match: [k, …],
   *     want: [{ on: 'map' | 'solution' | 'other' | 'set', test: 'wins' | 'loses' | 'ends' | 'treasure' |
   *            'stranded' | 'lost', island, set }], shortest,
   *     what: 'island' | 'route', from: 'answers' | 'endOf', points: [id or route index], endOf, onMap,
   *     on: { map: text, … } (voyage verdicts naming the maps; kept, not edited) }
   * toCards(level, text) reads a level's questions (text(key) gives a string or ''); fromCards(cards, id,
   * lesson) gives back { questions, strings }. The tests check that every question in the game survives
   * the round trip.
   */
  const FIELDS = { choose: ['options'], pick: ['options'], order: ['steps'], match: ['left', 'right'] };
  const PART = { options: 'option', steps: 'step', left: 'left', right: 'right' };

  function blankCard(type = 'choose') {
    return {
      type, text: '', why: '', recap: '', step: '', show: 'none', two: ['map', 'solution'], captions: ['', ''],
      options: ['', ''], steps: ['', ''], left: ['', ''], right: ['', ''], math: { options: false, steps: false, left: false, right: false },
      answer: 0, answers: [], match: [0, 1], own: [], wrong: 0, parts: [],
      want: [{ on: 'map', test: 'wins', island: '', set: '', wrong: '' }], shortest: false,
      what: 'island', from: 'answers', points: [], endOf: '', onMap: 'map', on: {},
    };
  }

  function toCards(level, text) {
    const lesson = level.goal && level.goal.type === 'lesson';
    return listOf(level).map((q, i) => {
      const type = typeOf(q);
      const card = blankCard(type);
      const k = (part = '') => key(level, i, part);
      card.text = text(k());
      card.why = text(k('.why'));
      card.recap = text(k('.recap')) || '';
      if (lesson) card.step = [].concat(text(`level.${level.id}.step.${i}`) || []).join('\n\n');
      if (ownMaps(q)) Object.assign(card, { show: 'own', own: ownMaps(q).map((e) => ({ name: e.name || '', map: JSON.parse(JSON.stringify(e.map)) })) });
      else if (Array.isArray(q.show)) Object.assign(card, { show: 'two', two: [...q.show], captions: q.show.map((_, n) => text(k(`.map.${n}`))) });
      else if (q.show) card.show = q.show;
      for (const field of FIELDS[type] || []) {
        card.math[field] = Array.isArray(q[field]);
        card[field] = card.math[field] ? [...q[field]] : [...Array(count(q[field])).keys()].map((n) => text(k(`.${PART[field]}.${n}`)));
      }
      if (type === 'choose' || type === 'number') card.answer = q.answer;
      if (type === 'pick') card.answers = [...q.answers];
      if (q.ordered) card.ordered = true; // options keep their written order
      if (type === 'match') card.match = [...q.answer];
      if (type === 'order') {
        // Wrong lines (Proof Blocks) come after the right ones in card.steps; card.wrong says how many.
        const n = count(q.steps);
        card.wrong = count(q.wrong);
        if (card.wrong) card.steps.push(...(Array.isArray(q.wrong) ? q.wrong : [...Array(card.wrong).keys()].map((j) => text(k(`.step.${n + j}`)))));
        if (q.after) card.after = JSON.parse(JSON.stringify(q.after));
      }
      if (type === 'define') {
        card.parts = q.parts.map((o, p) => ({ label: text(k(`.part.${p}`)), math: Array.isArray(o), answer: q.answer[p],
          options: Array.isArray(o) ? [...o] : [...Array(count(o)).keys()].map((j) => text(k(`.part.${p}.option.${j}`))) }));
      }
      if (type === 'voyage') {
        card.want = q.want.map((c, n) => (c.set !== undefined ? { on: 'set', test: 'wins', island: '', set: c.set, wrong: text(k(`.want.${n}`)) || '' }
          : { on: c.on || 'map', test: c.wins === true ? 'wins' : c.wins === false ? 'loses' : c.ends !== undefined ? 'ends' : c.outcome, island: c.ends || '', set: '', wrong: '' }));
        card.shortest = !!q.shortest;
        for (const on of ['map', 'solution', 'other']) { const v = text(k(`.on.${on}`)); if (v) card.on[on] = v; }
      }
      if (type === 'point') {
        Object.assign(card, { what: q.what, onMap: q.on || 'map' });
        if (q.endOf !== undefined) Object.assign(card, { from: 'endOf', endOf: q.endOf });
        else card.points = [...q.answers];
      }
      return card;
    });
  }

  function fromCards(cards, id, lesson = false) {
    const strings = {};
    const questions = cards.map((c, i) => {
      const k = (part = '') => `level.${id}.q.${i}${part}`;
      const q = { type: c.type };
      strings[k()] = c.text;
      if (c.why.trim()) strings[k('.why')] = c.why;
      if ((c.recap || '').trim()) strings[k('.recap')] = c.recap;
      if (lesson) {
        const paras = c.step.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
        strings[`level.${id}.step.${i}`] = paras.length > 1 ? paras : paras[0] || '';
      }
      for (const field of FIELDS[c.type] || []) {
        if (c.math[field]) q[field] = [...c[field]];
        else {
          q[field] = c[field].length;
          c[field].forEach((s, n) => { strings[k(`.${PART[field]}.${n}`)] = s; });
        }
      }
      if (c.type === 'choose' || c.type === 'number') q.answer = Number(c.answer);
      if (c.type === 'pick') q.answers = [...c.answers];
      if (c.ordered) q.ordered = true;
      if (c.type === 'match') q.answer = [...c.match];
      if (c.type === 'order' && c.wrong) {
        const n = c.steps.length - c.wrong;
        const wrongLines = c.steps.slice(n);
        if (c.math.steps) { q.steps = c.steps.slice(0, n); q.wrong = wrongLines; } else q.steps = n, q.wrong = c.wrong;
      }
      if (c.type === 'order' && c.after) q.after = JSON.parse(JSON.stringify(c.after));
      if (c.type === 'define') {
        q.parts = c.parts.map((part, p) => {
          strings[k(`.part.${p}`)] = part.label;
          if (part.math) return [...part.options];
          part.options.forEach((o, j) => { strings[k(`.part.${p}.option.${j}`)] = o; });
          return part.options.length;
        });
        q.answer = c.parts.map((part) => part.answer);
      }
      if (c.type === 'voyage') {
        q.want = c.want.map((w) => (w.on === 'set' ? { set: w.set }
          : { on: w.on, ...(w.test === 'wins' ? { wins: true } : w.test === 'loses' ? { wins: false } : w.test === 'ends' ? { ends: w.island } : { outcome: w.test }) }));
        if (c.shortest) q.shortest = true;
        c.want.forEach((w, n) => { if (w.on === 'set' && (w.wrong || '').trim()) strings[k(`.want.${n}`)] = w.wrong; });
        for (const [on, v] of Object.entries(c.on || {})) if (v) strings[k(`.on.${on}`)] = v;
      }
      if (c.type === 'point') {
        Object.assign(q, { what: c.what, on: c.onMap });
        if (c.from === 'endOf') q.endOf = c.endOf;
        else q.answers = [...c.points];
      }
      if (c.show === 'own') {
        // A map without a name (one map alone, drawn full size) keeps no name.
        q.show = { maps: (c.own || []).map((e) => ({ ...(e.name ? { name: e.name } : {}), map: JSON.parse(JSON.stringify(e.map)) })) };
      } else if (c.show === 'two') {
        q.show = [...c.two];
        c.captions.forEach((s, n) => { strings[k(`.map.${n}`)] = s; });
      } else if (c.show !== 'none' && c.type !== 'point') q.show = c.show;
      return q;
    });
    return { questions, strings };
  }

  // ---------------------------------------------------------------- on screen

  /** An empty answer for a question: what the player starts from. */
  function blankAnswer(level, i) {
    const q = listOf(level)[i];
    const type = typeOf(q);
    return type === 'pick' ? new Set() : type === 'voyage' ? '' : type === 'order' ? []
      : type === 'match' ? Array(count(q.left)).fill(null) : type === 'define' ? Array(q.parts.length).fill(null) : null;
  }
  /** Has the player answered at all (a quiz counts a blank answer as wrong)? */
  function answered(level, i, answer) {
    const type = typeOf(listOf(level)[i]);
    if (type === 'pick') return answer.size > 0;
    if (type === 'number') return answer !== null && String(answer).trim() !== '';
    if (type === 'voyage') return true; // ε is an answer too
    if (type === 'order') return answer.length > 0;
    if (type === 'define') return answer.some((k) => k !== null);
    if (type === 'match') return answer.some((k) => k !== null);
    return answer !== null; // choose, point
  }

  const svgMap = (t, id) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    if (id) svg.id = id; // arrowheads are keyed by the svg's id: unique ids when several maps share a page
    svg.setAttribute('viewBox', '0 0 640 380');
    svg.setAttribute('class', 'q-map');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', t('map.aria'));
    return svg;
  };

  /** The map(s) a question shows above its answer (show: 'map' | … | [two]). */
  function shownMaps(level, i, q, U, idBase) {
    const { t } = U;
    // Every shown map can be copied, to paste into a chart with ⌘V or Paste (review notes F140, F141).
    // A code map (routes that carry code) can't go into a chart, so it has no Copy button.
    const copy = (map, name) => (typeof ChartCanvas !== 'undefined' && !map.routes.some((r) => typeof r.code === 'string')
      ? [U.htmlEl('div', { class: 'copy-row' })].map((row) => (row.append(ChartCanvas.copyButton(map, name || t('copy.name'))), row))
      : []);
    const own = ownMaps(q);
    if (own && own.length === 1 && !own[0].name) {
      // One map of the question's own, without a name: drawn full size, like any shown map.
      const svg = svgMap(t, idBase && `${idBase}-own-0`);
      MapView.draw(svg, own[0].map, { parrots: U.PARROTS, fleet: [], noShips: true });
      return [svg, ...copy(own[0].map)];
    }
    if (own) {
      // Maps of the question's own: several in a grid, each cropped to its islands and named.
      const grid = U.htmlEl('div', { class: own.length > 1 ? 'q-grid' : 'q-maps' });
      own.forEach((e, k) => {
        const fig = U.htmlEl('figure', { class: 'q-figure' });
        const svg = svgMap(t, idBase && `${idBase}-own-${k}`);
        fig.append(svg, ...(e.name ? [U.htmlEl('figcaption', { class: 'q-grid-name', dir: 'ltr' }, e.name)] : []), ...copy(e.map, e.name));
        grid.appendChild(fig);
        MapView.draw(svg, e.map, { parrots: U.PARROTS, fleet: [], noShips: true });
        if (own.length > 1) {
          const xs = e.map.islands.map((x) => x.x), ys = e.map.islands.map((x) => x.y);
          const x0 = Math.max(0, Math.min(...xs) - 90), x1 = Math.min(640, Math.max(...xs) + 70);
          const y0 = Math.max(0, Math.min(...ys) - 75), y1 = Math.min(380, Math.max(...ys) + 85);
          svg.setAttribute('viewBox', `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
        }
      });
      return [grid];
    }
    if (Array.isArray(q.show)) {
      // Two maps side by side (e.g. a clone map and its one-ship map), each with its caption.
      const row = U.htmlEl('div', { class: 'q-maps' });
      // The same height for both, so they line up: enough for the taller one.
      const span = (m) => Math.max(...m.islands.map((x) => x.y)) - Math.min(...m.islands.map((x) => x.y));
      const rowH = Math.min(380, Math.max(240, ...q.show.map((on) => span(mapOf(level, on)) + 170)));
      q.show.forEach((on, k) => {
        const fig = U.htmlEl('figure', { class: 'q-figure' });
        const svg = svgMap(t, idBase && `${idBase}-show-${k}`);
        const m = mapOf(level, on);
        fig.append(svg, U.htmlEl('figcaption', { class: 'muted small-text' }, t(key(level, i, `.map.${k}`))), ...copy(m, t(key(level, i, `.map.${k}`))));
        row.appendChild(fig);
        MapView.draw(svg, m, { parrots: U.PARROTS, fleet: [], noShips: true });
        // Half the width each: crop to the islands (with room for loops, names and the start arrow).
        const xs = m.islands.map((x) => x.x), ys = m.islands.map((x) => x.y);
        const x0 = Math.max(0, Math.min(...xs) - 90), x1 = Math.min(640, Math.max(...xs) + 70);
        const mid = (Math.min(...ys) + Math.max(...ys)) / 2 - 8;
        const y0 = Math.min(380 - rowH, Math.max(0, mid - rowH / 2));
        svg.setAttribute('viewBox', `${x0} ${y0} ${x1 - x0} ${rowH}`);
      });
      return [row];
    }
    if (q.show && typeOf(q) !== 'point') {
      const svg = svgMap(t, idBase && `${idBase}-show`);
      MapView.draw(svg, mapOf(level, q.show), { parrots: U.PARROTS, fleet: [], noShips: true });
      return [svg, ...copy(mapOf(level, q.show))];
    }
    return [];
  }

  /**
   * The answer area of question i (its options, voyage buttons, map to point at, …), drawn into
   * `body`. c is the state around it:
   *   c.st = { answer, result }   the answer so far, and its check (null before one)
   *   c.locked()                  no more changes (answered right, or a quiz handed in)
   *   c.change(fn)                change the answer (fn mutates c.st.answer), then redraw
   *   c.submit()                  a choose / point / Enter answer is final for now: check it (in a
   *                               quiz: just keep it)
   *   c.checkButton()             the Check button, or nothing (in a quiz)
   *   c.exam                      a quiz: a chosen option shows as pressed, never right or wrong
   *   c.idBase                    a unique id for the maps drawn here
   */
  function renderBody(level, i, q, c, body) {
    const U = ArghUI;
    const { t } = U;
    const items = (field, part) => (Array.isArray(q[field]) ? q[field] : [...Array(count(q[field])).keys()].map((k) => t(key(level, i, `.${part}.${k}`))));
    // [label, option index] in the order shown: a fixed shuffle (the same every time), so the right
    // option's place gives nothing away (review notes F150, F154). Outside quizzes, two options (yes or
    // no, the same or not) keep the order they are written in; a question marked `ordered` keeps it everywhere.
    const shownOptions = () => {
      const labels = items('options', 'option');
      const keep = q.ordered || (!c.exam && labels.length <= 2); // `ordered` (e.g. island numbers 1–5) keeps its order everywhere
      const order = keep ? labels.map((_, k) => k) : shuffled(labels.length, `${level.id}:${i}:options`);
      return order.map((k) => [labels[k], k]);
    };
    const isMath = (field) => Array.isArray(q[field]);
    const right = () => !!(c.st.result && c.st.result.pass);
    const st = c.st;
    const BODY = {
      choose() {
        const math = isMath('options');
        const row = U.htmlEl('div', { class: `buttons q-options${math ? '' : ' words-options-text'}`, role: 'group', dir: math ? 'ltr' : 'auto' });
        shownOptions().forEach(([label, k]) => {
          const mark = st.answer === k && st.result ? (st.result.pass ? ' right' : ' wrong') : '';
          row.appendChild(U.button(label, () => { st.answer = k; c.submit(); }, { enabled: !c.locked(), pressed: c.exam ? st.answer === k : null, cls: `${math ? 'words-option' : 'words-option-text'}${mark}` }));
        });
        body.appendChild(row);
      },
      pick() {
        const math = isMath('options');
        const wrong = new Set(st.result ? st.result.wrong || [] : []);
        const row = U.htmlEl('div', { class: `buttons q-options q-pick${math ? '' : ' words-options-text'}`, role: 'group', dir: math ? 'ltr' : 'auto' });
        shownOptions().forEach(([label, k]) => {
          const on = st.answer.has(k);
          const mark = on && wrong.has(k) ? ' wrong' : on && right() ? ' right' : '';
          row.appendChild(U.button(label, () => c.change(() => (on ? st.answer.delete(k) : st.answer.add(k))), { pressed: on, enabled: !c.locked(), cls: `${math ? 'words-option' : 'words-option-text'}${mark}` }));
        });
        body.append(U.htmlEl('p', { class: 'muted small-text' }, t(c.exam ? 'q.pickHelpQuiz' : 'q.pickHelp')), row, c.checkButton());
      },
      number() {
        const input = U.htmlEl('input', { type: 'number', inputmode: 'numeric', step: '1', class: 'q-number', 'aria-label': t('q.numberLabel'), dir: 'ltr' });
        const inf = numberOf(st.answer) === Infinity;
        if (st.answer !== null && !inf) input.value = st.answer;
        input.disabled = c.locked();
        // In a quiz every number question has an ∞ key, so that it never gives an answer away.
        const infKey = c.exam ? U.button(t('q.infinity'), () => c.change(() => { st.answer = inf ? null : '∞'; }), { pressed: inf, enabled: !c.locked(), cls: 'q-infinity' }) : null;
        // Typing changes the answer without a redraw (the field keeps its focus).
        input.addEventListener('input', () => { st.answer = input.value; if (infKey) infKey.setAttribute('aria-pressed', 'false'); if (c.onInput) c.onInput(); });
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); c.submit(); } });
        const row = U.htmlEl('div', { class: 'buttons' });
        row.append(input, ...(infKey ? [infKey] : []), c.checkButton());
        body.appendChild(row);
        if (!c.locked() && c.focus) setTimeout(() => input.focus({ preventScroll: true }), 0);
      },
      voyage() {
        const w = st.answer;
        const row = U.htmlEl('div', { class: 'words-current' });
        const chips = U.htmlEl('span', { class: 'word big', dir: 'ltr' });
        if (w === '') chips.appendChild(U.htmlEl('span', { class: 'word-empty' }, t('word.empty')));
        for (const ch of w) chips.appendChild(U.chip(ch));
        row.append(U.htmlEl('span', { class: 'muted' }, t('words.yourVoyage')), chips);
        const parrots = U.htmlEl('div', { class: 'buttons' });
        for (const ch of alphabetOf(level, q)) parrots.appendChild(U.parrotButton(ch, () => c.change(() => { st.answer += ch; }), !c.locked()));
        const controls = U.htmlEl('div', { class: 'buttons' });
        controls.append(
          U.button(t('words.undo'), () => c.change(() => { st.answer = st.answer.slice(0, -1); }), { enabled: !c.locked() && w.length > 0 }),
          U.button(t('words.clear'), () => c.change(() => { st.answer = ''; }), { enabled: !c.locked() && w.length > 0 }),
          c.checkButton(),
        );
        body.append(row, parrots, controls);
        if (!window.matchMedia?.('(pointer: coarse)').matches) body.appendChild(U.htmlEl('p', { class: 'muted small-text q-keys' }, t('q.voyageKeys')));
        // The keyboard works here too (review notes F096, F098, F099): see the listener below.
        body.classList.add('q-voyage-field');
        body.__keys = {
          alphabet: alphabetOf(level, q),
          add: (ch) => c.change(() => { st.answer += ch; }),
          back: () => c.change(() => { st.answer = st.answer.slice(0, -1); }),
          submit: () => { if (!c.locked()) c.submit(); },
          locked: () => c.locked(),
        };
      },
      point() {
        const svg = svgMap(t, c.idBase && `${c.idBase}-point`);
        body.append(U.htmlEl('p', { class: 'muted small-text' }, t(q.what === 'route' ? 'q.point.route' : 'q.point.island')), svg);
        const pick = (v) => { if (!c.locked()) { st.answer = v; c.submit(); } };
        const m = mapOf(level, q.on);
        const shown = q.what === 'island' && st.answer !== null ? new Set([st.answer]) : new Set();
        // A chosen route is drawn bold (in a quiz, where nothing else says which one it was).
        const r = q.what === 'route' && st.answer !== null ? m.routes[st.answer] : null;
        const lastStep = r ? { moves: r.color === null ? [] : [r], currents: r.color === null ? [r] : [], sunk: [] } : null;
        MapView.draw(svg, m, {
          parrots: U.PARROTS, fleet: [], noShips: true, marked: shown, lastStep,
          ...(q.what === 'island' ? { onIsland: (id) => pick(id), onIslandKey: (id) => pick(id) } : { onRoute: (k) => pick(k) }),
        });
      },
      order() {
        // Proof Blocks (review note F121): click a line to add it to the end of the proof; in the proof,
        // ↑ ↓ move a line and ✕ puts it back. Lines that don't belong must be left out.
        const n = count(q.steps);
        const wrongLines = Array.isArray(q.wrong) ? q.wrong : [...Array(count(q.wrong)).keys()].map((j) => t(key(level, i, `.step.${n + j}`)));
        const labels = [...items('steps', 'step'), ...wrongLines];
        const math = isMath('steps');
        const locked = c.locked();
        const text = (s) => U.htmlEl('span', { class: 'q-order-text', dir: math ? 'ltr' : 'auto' }, labels[s]);
        const proof = U.htmlEl('ol', { class: 'q-order q-proof' + (right() ? ' right' : '') });
        st.answer.forEach((s, pos) => {
          const li = U.htmlEl('li', {});
          const move = (d) => c.change(() => { [st.answer[pos], st.answer[pos + d]] = [st.answer[pos + d], st.answer[pos]]; });
          const up = U.button('↑', () => move(-1), { enabled: !locked && pos > 0, cls: 'q-move' });
          const down = U.button('↓', () => move(1), { enabled: !locked && pos < st.answer.length - 1, cls: 'q-move' });
          const out = U.button('✕', () => c.change(() => { st.answer.splice(pos, 1); }), { enabled: !locked, cls: 'q-move' });
          up.setAttribute('aria-label', t('q.up', { step: labels[s] }));
          down.setAttribute('aria-label', t('q.down', { step: labels[s] }));
          out.setAttribute('aria-label', t('q.order.remove', { step: labels[s] }));
          li.append(text(s), up, down, out);
          proof.appendChild(li);
        });
        if (!st.answer.length) proof.appendChild(U.htmlEl('li', { class: 'q-proof-empty muted' }, t('q.order.empty')));
        const pool = U.htmlEl('div', { class: 'q-lines' });
        for (const s of shuffled(labels.length, `${level.id}:${i}`).filter((x) => !st.answer.includes(x))) {
          const b = U.htmlEl('button', { type: 'button', class: 'q-line' });
          b.append(text(s));
          b.disabled = locked;
          b.setAttribute('aria-label', t('q.order.add', { step: labels[s] }));
          b.onclick = () => c.change(() => { st.answer.push(s); });
          pool.appendChild(b);
        }
        const parts = [];
        if (!locked) parts.push(U.htmlEl('p', { class: 'muted small-text' }, t(wrongLines.length ? 'q.order.howWrong' : 'q.order.how', { n: wrongLines.length })));
        parts.push(U.htmlEl('p', { class: 'q-order-head' }, t('q.order.yours')), proof);
        if (pool.childNodes.length) parts.push(U.htmlEl('p', { class: 'q-order-head' }, t('q.order.lines')), pool);
        body.append(...parts, c.checkButton());
      },
      define() {
        // "Define it" (review note F121): a construction as a definition, one choice per part.
        const wrong = new Set(st.result ? st.result.wrong || [] : []);
        const locked = c.locked();
        const box = U.htmlEl('div', { class: 'q-define' });
        q.parts.forEach((o, p) => {
          const row = U.htmlEl('div', { class: `q-define-row${st.result && wrong.has(p) ? ' wrong' : ''}${right() ? ' right' : ''}` });
          row.appendChild(U.htmlEl('span', { class: 'q-define-label' }, t(key(level, i, `.part.${p}`))));
          const opts = U.htmlEl('div', { class: 'buttons q-define-options' });
          const labels = Array.isArray(o) ? o : [...Array(count(o)).keys()].map((k) => t(key(level, i, `.part.${p}.option.${k}`)));
          for (const k of shuffled(labels.length, `${level.id}:${i}:part${p}`)) {
            const b = U.button(labels[k], () => c.change(() => { st.answer[p] = st.answer[p] === k ? null : k; }), { pressed: st.answer[p] === k, enabled: !locked, cls: 'q-define-option' });
            if (Array.isArray(o)) b.setAttribute('dir', 'ltr');
            opts.appendChild(b);
          }
          row.appendChild(opts);
          box.appendChild(row);
        });
        body.append(box, c.checkButton());
      },
      match() {
        // Matching by clicking (review note F129): click an item on one side, then its match on the
        // other. Each left item has its own color and number, shown again on the right item it is
        // matched with (a right item may take several). Clicking a matched left item undoes its match.
        const left = items('left', 'left');
        const rightItems = items('right', 'right');
        const wrong = new Set(st.result ? st.result.wrong || [] : []);
        const locked = c.locked();
        const picked = locked ? null : st.picked || null; // { side: 'left' | 'right', k }
        const pair = (li, k) => c.change(() => { st.answer[li] = k; st.picked = null; });
        const pick = (side, k) => c.change(() => { st.picked = picked && picked.side === side && picked.k === k ? null : { side, k }; });
        const badge = (li) => U.htmlEl('span', { class: `q-match-badge q-match-c${li % 8}` }, String(li + 1));
        const table = U.htmlEl('div', { class: 'q-match' + (locked ? ' locked' : '') });
        const leftCol = U.htmlEl('div', { class: 'q-match-col' });
        const rightCol = U.htmlEl('div', { class: 'q-match-col' });
        left.forEach((label, li) => {
          const k = st.answer[li];
          const on = picked && picked.side === 'left' && picked.k === li;
          const b = U.htmlEl('button', { type: 'button', class: `q-match-item${k !== null && k !== undefined ? ` matched q-match-c${li % 8}` : ''}${on ? ' picking' : ''}${st.result && wrong.has(li) ? ' wrong' : ''}${right() ? ' right' : ''}` });
          b.append(badge(li), U.htmlEl('span', { class: 'q-match-label', dir: isMath('left') ? 'ltr' : 'auto' }, label));
          b.setAttribute('aria-pressed', String(!!on));
          b.setAttribute('aria-label', k !== null && k !== undefined ? t('q.match.paired', { a: label, b: rightItems[k] }) : label);
          b.disabled = locked;
          b.onclick = () => {
            if (picked && picked.side === 'right') return pair(li, picked.k);
            if (k !== null && k !== undefined) return c.change(() => { st.answer[li] = null; st.picked = { side: 'left', k: li }; });
            pick('left', li);
          };
          leftCol.appendChild(b);
        });
        rightItems.forEach((label, k) => {
          const on = picked && picked.side === 'right' && picked.k === k;
          const from = st.answer.map((x, li) => (x === k ? li : null)).filter((li) => li !== null);
          const b = U.htmlEl('button', { type: 'button', class: `q-match-item q-match-right${from.length ? ' matched' : ''}${on ? ' picking' : ''}` });
          b.append(...from.map(badge), U.htmlEl('span', { class: 'q-match-label', dir: isMath('right') ? 'ltr' : 'auto' }, label));
          b.setAttribute('aria-pressed', String(!!on));
          b.disabled = locked;
          b.onclick = () => (picked && picked.side === 'left' ? pair(picked.k, k) : pick('right', k));
          rightCol.appendChild(b);
        });
        table.append(leftCol, rightCol);
        const how = U.htmlEl('p', { class: 'muted small-text q-match-how' }, t(picked ? 'q.match.now' : 'q.match.how'));
        body.append(...(locked ? [] : [how]), table, c.checkButton());
      },
    };
    BODY[typeOf(q)]();
  }

  /**
   * One question as a quiz field (chapter quizzes, quizmode.js): its text, its map(s) and its answer
   * area, with no Check and no verdict. Returns { el, answer (get/set), lock(result), draw() }:
   * lock(null) freezes the answer (handed in); lock({ pass: true }) after a passed quiz shows it right.
   */
  function field(level, i, { onChange = () => {}, idBase = '' } = {}) {
    const U = ArghUI;
    const q = listOf(level)[i];
    const st = { answer: blankAnswer(level, i), result: null };
    let locked = false;
    const el = U.htmlEl('div', { class: `q-body q-type-${typeOf(q)}` });
    const c = {
      st, exam: true, idBase,
      locked: () => locked,
      change: (fn) => { if (locked) return; fn(); draw(); onChange(); },
      submit: () => { draw(); onChange(); },
      onInput: () => onChange(),
      checkButton: () => document.createDocumentFragment(),
    };
    function draw() {
      el.replaceChildren(...shownMaps(level, i, q, U, idBase));
      renderBody(level, i, q, c, el);
    }
    draw();
    return {
      el,
      get answer() { return st.answer; },
      set answer(v) { st.answer = v; draw(); },
      lock(result) { locked = true; st.result = result; draw(); },
      unlock() { locked = false; st.result = null; draw(); },
      draw,
    };
  }

  /**
   * Ask the level's questions in `box`, one at a time; call `done()` after the last right answer.
   * Returns false (and does nothing) when the level has no questions, otherwise { reveal() }, which
   * shows the answer of the question on screen. After two wrong tries a question offers
   * "Show the answer" itself (F054); `onReveal()` is called whenever an answer is shown (the level
   * then counts as solved with help). With { steps: true } (a lesson),
   * each question comes after its step of explanation. With { heading: false } (questions inside a
   * level's own panel, e.g. a proof in Regular or Not?), the "Well done!" title is left out.
   */
  function ask(box, level, done, { steps = false, heading = true, onReveal = () => {}, finish = 'lesson.finish' } = {}) {
    const list = listOf(level);
    if (!list.length) return false;
    const U = ArghUI;
    const { t } = U;
    let at = 0;
    const st = { answer: null, result: null };
    let misses = 0; // wrong tries on the question on screen

    const fresh = () => {
      st.answer = blankAnswer(level, at);
      st.result = typeOf(list[at]) === READ ? { pass: true } : null; // a page to read is done at once
      misses = 0;
    };
    const solved = () => !!(st.result && st.result.pass);
    const submit = () => { st.result = check(level, list[at], st.answer); if (!st.result.pass) misses++; draw(); };
    /** Show the answer of the question on screen: it is filled in, marked right, and explained. */
    const reveal = () => {
      if (solved()) return;
      onReveal();
      st.answer = answerOf(level, list[at]);
      st.result = { ...check(level, list[at], st.answer), revealed: true };
      draw();
    };
    const c = {
      st, exam: false, focus: true,
      locked: solved,
      change: (fn) => { if (solved()) return; fn(); st.result = null; draw(); },
      submit,
      // A new number makes the last verdict stale.
      onInput: () => { if (st.result) { st.result = null; const s = box.querySelector('.status'); if (s) s.remove(); } },
      checkButton: () => U.button(t('q.check'), submit, { primary: true, enabled: !solved(), cls: 'q-check' }),
    };

    /** The verdict under the question. */
    function verdict(q) {
      const type = typeOf(q);
      const result = st.result;
      const status = U.htmlEl('div', { class: `status ${result.pass ? 'win' : result.partial ? 'partial' : 'lose'}`, 'aria-live': 'polite' });
      const lines = [];
      if (result.pass) {
        lines.push(t(result.revealed ? 'q.revealed' : 'q.right'));
        const why = I18n.opt(key(level, at, '.why'), '');
        if (why) lines.push(why);
      } else if (type === 'pick') {
        lines.push(result.wrong.length ? I18n.plural('q.pick.wrong', result.wrong.length) : I18n.plural('q.pick.missing', result.missing));
      } else if (type === 'order') {
        lines.push(result.extra ? I18n.plural('q.order.extra', result.extra) : result.missing ? I18n.plural('q.order.missing', result.missing) : I18n.plural('q.order.late', result.late));
      } else if (type === 'define') {
        lines.push(t('q.define.wrong', { n: result.wrong.length, total: q.parts.length }));
      } else if (type === 'match') {
        lines.push(t('q.match.wrong', { n: result.wrong.length, total: st.answer.length }));
      } else if (type === 'voyage') {
        const p = result.problem;
        const two = (q.want || []).some((cond) => cond.on === 'other');
        // A question may name its maps itself: level.<id>.q.<i>.on.<map> (e.g. " on her map").
        const where = p.on ? I18n.opt(key(level, at, `.on.${p.on}`), two ? t(p.on === 'other' ? 'q.onB' : 'q.onA') : '') : '';
        // A set condition may say which rule the voyage broke: level.<id>.q.<i>.want.<k>.
        lines.push(p.kind === 'set' ? I18n.opt(key(level, at, `.want.${p.at}`), t('q.voyage.set')) : t(`q.voyage.${p.kind}`, { where }));
      } else lines.push(t('q.wrong'));
      for (const l of lines) status.appendChild(U.htmlEl('div', {}, l));
      return status;
    }

    function draw() {
      const q = list[at];
      const parts = [];
      const read = typeOf(q) === READ;
      if (steps) {
        parts.push(U.htmlEl('p', { class: 'muted small-text lesson-count' }, t(read ? 'lesson.page' : 'lesson.step', { n: at + 1, total: list.length })));
        if (read) parts.push(U.htmlEl('h3', { class: 'lesson-page-title' }, t(key(level, at))));
        const step = U.htmlEl('div', { class: 'lesson-step' });
        for (const p of [].concat(t(`level.${level.id}.step.${at}`))) step.appendChild(U.htmlEl('p', {}, p));
        parts.push(step);
      } else {
        if (heading) parts.push(U.htmlEl('h3', { class: 'debrief-title' }, t(list.length > 1 ? 'q.titleMany' : 'q.title')));
        if (list.length > 1) parts.push(U.htmlEl('p', { class: 'muted small-text' }, t('q.count', { n: at + 1, total: list.length })));
      }
      // What earlier steps settled, when this one builds on them (review notes F097, F155): level.<id>.q.<i>.recap.
      const recap = !read && I18n.opt(key(level, at, '.recap'), '');
      if (recap) {
        const box = U.htmlEl('div', { class: 'q-recap' });
        box.append(U.htmlEl('strong', {}, t('q.recap')), ` ${recap}`);
        parts.push(box);
      }
      if (!read) parts.push(U.htmlEl('p', { class: 'q-text' }, t(key(level, at))));
      const body = U.htmlEl('div', { class: `q-body q-type-${typeOf(q)}` });
      body.append(...shownMaps(level, at, q, U));
      if (!read) renderBody(level, at, q, c, body);
      if (body.childNodes.length) parts.push(body);
      if (st.result && !read) parts.push(verdict(q));
      if (!solved() && misses >= 2) parts.push(U.button(t('q.showAnswer'), reveal, { cls: 'q-reveal' }));
      let go = null;
      if (solved()) {
        const last = at === list.length - 1;
        go = U.button(t(last ? (steps ? (read ? 'lesson.finishRead' : finish) : 'q.finish') : (steps ? (read ? 'lesson.nextPage' : 'lesson.next') : 'q.next')), () => {
          if (last) return done();
          at++;
          fresh();
          draw();
        }, { primary: true, cls: 'debrief-next' });
        const buttons = U.htmlEl('div', { class: 'buttons debrief-buttons' });
        // Pages to read can be turned back too (a question already answered is not asked again).
        if (read && at > 0 && typeOf(list[at - 1]) === READ) buttons.appendChild(U.button(t('lesson.back'), () => { at--; fresh(); draw(); }, { cls: 'lesson-back' }));
        buttons.appendChild(go);
        parts.push(buttons);
      }
      box.replaceChildren(...parts);
      if (go) go.focus({ preventScroll: true });
    }

    fresh();
    draw();
    return { reveal, at: () => at };
  }

  /**
   * Keyboard for voyage questions (lessons, debriefs, quizzes): a parrot's letter adds it, Backspace
   * takes one back, Enter checks. The keys go to the voyage field the focus is in, or to the only
   * one on screen. Taken in the capture phase, so a level's own keys don't also act on them.
   */
  let lastHost = null;
  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      const shown = [...document.querySelectorAll('.q-voyage-field')].filter((f) => f.__keys && f.offsetParent !== null);
      const near = e.target.closest && (e.target.closest('.q-voyage-field') || e.target.closest('.quiz-item')?.querySelector('.q-voyage-field'));
      // After a key the field is redrawn and loses the focus: the last field used keeps the keys.
      const last = lastHost && lastHost.isConnected ? lastHost.querySelector('.q-voyage-field') : null;
      const field = near && near.__keys ? near : last && last.__keys && shown.includes(last) ? last : shown.length === 1 ? shown[0] : null;
      if (!field || field.__keys.locked()) return;
      const k = field.__keys;
      const c = e.key.toLowerCase();
      let act = null;
      if (k.alphabet.includes(c)) act = () => k.add(c);
      else if (e.key === 'Backspace') act = k.back;
      else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') act = k.submit;
      if (!act) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      lastHost = field.parentElement && field.parentElement.closest('[id]');
      act();
    }, true);
    document.addEventListener('pointerdown', (e) => { const f = e.target.closest && e.target.closest('.q-voyage-field'); if (f) lastHost = f.parentElement && f.parentElement.closest('[id]'); }, true);
  }

  /** The map(s) question i of a level shows above its answer, as elements. */
  const shown = (level, i, idBase = '') => shownMaps(level, i, listOf(level)[i], ArghUI, idBase);

  return { TYPES, reading, problems, keys, check, ask, field, shown, answered, blankAnswer, count, shortestVoyages, shuffled, blankCard, toCards, fromCards, answerOf };
})();

if (typeof module !== 'undefined') module.exports = Questions;
