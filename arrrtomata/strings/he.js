/*
 * Arrrtomata — Hebrew text (עברית). Same keys as strings/en.js; {name} marks a value filled in by the code.
 * The player is addressed in the plural (gender-neutral). Parrot colors keep their Latin letters (r, b, g, y).
 *
 * TRANSLATION NOTE: drafted for review by a native speaker. The chapter stories and level intros are
 * the same DRAFT placeholder story as in English (Captain Ada) and will be rewritten later.
 */
(function () {
  const he = {
    // ---------------------------------------------------------------- page
    'page.title': 'Arrrtomata · להפליג באוטומט',
    'app.badge': 'מדעי המחשב באינטראקציה · אוטומטים סופיים',
    'app.title': 'Arrrtomata',
    'app.subtitle': 'התוכים קוראים צבעים, והספינה הולכת בנתיבים. סיימו את המסע על אוצר.',
    'app.byline': 'מאת Ari Wonsover Malca',
    'contact.lead': "שאלות, משוב, מצאתם באג, או שיש לכם הזדמנות בראש? אשמח לשמוע מכם.",
    'contact.email': "✉ שלחו לי מייל",
    'contact.linkedin': "LinkedIn",
    'contact.emailAria': "שליחת מייל אל Ari Wonsover Malca",
    'contact.body': "שלום ארי,\n\nהפנייה היא בנושא (שאלה / משוב / באג / הזדמנות):\n\n\n\nאם זה באג: באיזה שלב, מה עשיתם, מה קרה, ובאיזה מכשיר ודפדפן?\n\n",
    'lang.label': 'שפה',
    'lang.name': 'עברית',
    'notation.switch': "תמונות תוכים",
    'notation.hint': "מופעל: תוכים כתמונות. כבוי: אותיות (r, b, …), הכתיב הפורמלי.",

    // ---------------------------------------------------------------- chapter map
    'home.main': 'המסע הראשי',
    'home.challenges': 'אתגרי אקדמיית הקברניטים', /* he-todo */
    'home.challengesNote': 'תרגול רשות, קשה יותר, לפרק הזה. לא צריך אותו כדי להמשיך.', /* he-todo */
    'home.lockedByQuiz': 'Opens when you pass the {chapter} quiz', /* he-todo */
    'home.locked': 'נעול. סיימו את „{chapter}” כדי לפתוח אותו.',
    'home.comingSoon': 'בקרוב',
    'home.progress': '{done} מתוך {total} שלבים נפתרו',
    'home.howItWorks': '🧭 How the game works', /* he-todo */
    'home.start': "▶ יוצאים למסע: {level}",
    'home.startNote': "חדשים כאן? התחילו בשלב הראשון. לא צריך ידע מוקדם: כל רעיון מוסבר בדרך.",
    'home.continue': "▶ ממשיכים: {level}",
    'home.quizHeading': '🎓 Chapter quiz', /* he-todo */
    'home.quiz': '🎓 Take the quiz', /* he-todo */
    'home.quizAgain': '🎓 Take the quiz again', /* he-todo */
    'home.quizPassed': 'Passed ✓', /* he-todo */
    'home.quizOpens': 'Take it any time. Passing it opens {chapter}.', /* he-todo */
    'home.quizCallout': '{chapter} quiz', /* he-todo */
    'home.allDone': "כל השלבים הפתוחים פתורים. ⚓ אפשר לשחק שוב בכל שלב מהמפה, או ליצור שלבים משלכם למטה.",
    'home.mapHint': "לחצו על האי של פרק כדי לראות את השלבים שלו. 🔒 פרקים נפתחים כשמסיימים את הפרקים שלפניהם.",
    'home.mapSwipe': "החליקו את המפה הצידה כדי לראות את כל הפרקים.",
    'home.next': "הבא",
    'home.new': 'חדש!', /* he-todo */
    'home.mapAria': 'מפת הפרקים',
    'home.levelSail': 'הפלגה',
    'home.levelChart': 'ציור',
    'home.levelCode': 'קוד',
    'home.levelPredict': 'ניחוש',
    'home.levelDiffer': 'מצאו את ההבדל',
    'home.levelRules': 'כללים',
    'home.levelMerge': 'מיזוג',
    'home.levelImpossible': 'אתגר',

    // ---- your levels (made by players and teachers, shared by link or file)
    'custom.title': "השלבים שלכם",
    'custom.intro': "צרו מפות, שלבים ואתגרים משלכם, שמרו אותם כאן, ושתפו אותם כתרגול: בקישור או כקובץ. שלבים ששיתפו אתכם מופיעים כאן גם הם.",
    'custom.create': "🛠 יצירת שלב",
    'custom.open': "📂 פתיחת קובץ שלבים",
    'custom.empty': "עדיין אין שלבים. צרו אחד, או פתחו קובץ או קישור ששיתפו אתכם.",
    'custom.play': "שחקו",
    'custom.link': "🔗 קישור",
    'custom.file': "⬇ קובץ",
    'custom.delete': "🗑",
    'custom.deleteConfirm': "למחוק את „{title}” מהשלבים שלכם?",
    'custom.shared': "שותף איתכם",
    'custom.pickAria': "לכלול בסט תרגול",
    'custom.setHeading': "שיתוף סט תרגול",
    'custom.setHelp': "סמנו את השלבים לכלול, תנו לסט כותרת, ושתפו אותו כקישור או כקובץ. מי שפותח אותו מקבל את השלבים ברשימה שלו.",
    'custom.setTitle': "כותרת סט התרגול",
    'custom.setLink': "🔗 קישור לסט",
    'custom.setFile': "⬇ קובץ לסט",
    'custom.pickFirst': "סמנו קודם לפחות שלב אחד.",
    'custom.linkReady': "הקישור הועתק (או העתיקו אותו מכאן):",
    'custom.linkAria': "קישור לשיתוף",
    'custom.imported': "נוספו {n} שלבים לשלבים שלכם.",
    'custom.rejected': "{n} שלבים לא נקראו והושמטו.",
    'custom.badFile': "אי אפשר לקרוא את הקובץ הזה כשלבים של Arrrtomata.",
    'custom.badLink': "אי אפשר לקרוא את הקישור הזה כשלבים של Arrrtomata.",
    'chapter.custom.title': "השלבים שלכם",
    'chapter.custom.story': "",
    'chapter.custom.conceptTitle': "השלבים שלכם",
    'chapter.custom.concept': [],
    'chapter.custom.cs': [],

    // ---------------------------------------------------------------- level screen
    'level.back': '→ מפת הפרקים',
    'level.prev': '→ הקודם',
    'level.next': 'לשלב הבא ←',
    'level.withHelp': '(with help)', /* he-todo */
    'level.count': 'שלב {n} מתוך {total}',
    'level.hint': '🦜 שאלו את התוכי',
    'level.hintCount': 'רמז {n} מתוך {total}',
    'level.noHints': 'לתוכי אין רמזים לשלב הזה.',
    'level.allHints': 'זה היה הרמז האחרון.',
    'answer.show': '🗝 Show the answer', /* he-todo */
    'answer.again': '🗝 Show the answer again', /* he-todo */
    'answer.confirm': 'See the answer to this step? The level will count as solved with help: at most one star. Solve it again later without help to clear the mark.', /* he-todo */
    'answer.yes': 'Show it', /* he-todo */
    'answer.cancel': 'Keep trying', /* he-todo */
    'answer.voyage': 'A voyage that works:', /* he-todo */
    'answer.labelAll': 'Any names are fine: a name is a note for you, and the game never checks it. Name each island by what the voyages that end there have in common. Here each island shows the first voyages that end on it:', /* he-todo */
    'answer.outcomeOf': 'The voyage', /* he-todo */
    'answer.outcome': 'How it ends: {outcome}', /* he-todo */
    'answer.fleet': 'ends with ships on {islands}.', /* he-todo */
    'answer.fleetLost': 'ends with every ship lost at sea.', /* he-todo */
    'answer.wins': 'So the voyage wins.', /* he-todo */
    'answer.loses': 'So the voyage loses.', /* he-todo */
    'answer.map': 'One treasure map that works:', /* he-todo */
    'answer.mapAria': 'The map of this answer', /* he-todo */
    'answer.code': 'One parrot code that works:', /* he-todo */
    'answer.same': 'The two treasure maps win on exactly the same voyages: no voyage tells them apart.', /* he-todo */
    'answer.merge': 'Islands {a} and {b} can be merged.', /* he-todo */
    'answer.sortYes': 'In the language:', /* he-todo */
    'answer.sortNo': 'Not in the language:', /* he-todo */
    'answer.words': 'Words that work:', /* he-todo */
    'answer.choice': 'The answer: {option}', /* he-todo */
    'answer.tableStart': 'Start: {start}. Treasure: {accept}. The routes:', /* he-todo */
    'answer.route': 'The route from {from} to {to} needs: {color}.', /* he-todo */
    'answer.current': 'a sea current (ε)', /* he-todo */
    'answer.pair': 'ends on the pair {pair}.', /* he-todo */
    'answer.regular': 'Regular. A parrot code for it:', /* he-todo */
    'answer.regularProof': 'Regular. Answer the questions below to prove it.', /* he-todo */
    'answer.notRegular': 'Not regular: no treasure map has enough islands for it.', /* he-todo */
    'answer.none': 'There is no answer to show for this step.', /* he-todo */
    'cs.during': '🎓 In CS terms: ', /* he-todo */
    'cs.readMore': 'Read more in the class notes →', /* he-todo */
    'cs.after': 'What you just did: ', /* he-todo */
    'cs.usedFor': 'Where it’s used: ', /* he-todo */
    'cs.chapterSummary': 'This chapter in CS terms: ', /* he-todo */
    'exam.button': '🎓 Captain’s exam', /* he-todo */
    'quiz.title': '🎓 Quiz: {chapter}', /* he-todo */
    'quiz.intro': 'The chapter’s quiz: {total} questions. Answer them in any order. Nothing is checked until you hand the quiz in, and there are no hints here.', /* he-todo */
    'quiz.rule': 'To pass: at least {need} of {total} right. Passing opens the next chapter.', /* he-todo */
    'quiz.ruleBuild': 'To pass: at least {need} of {total} right, including every question marked 🔧 Construction. Passing opens the next chapter.', /* he-todo */
    'quiz.passedBefore': '🎓 You have passed this quiz. You can take it again for practice.', /* he-todo */
    'quiz.best': 'Your best so far: {n} of {total} right.', /* he-todo */
    'quiz.item': 'Question {n} of {total}', /* he-todo */
    'quiz.construction': '🔧 Construction', /* he-todo */
    'quiz.right': '✓ Right', /* he-todo */
    'quiz.wrong': '✗ Wrong', /* he-todo */
    'quiz.test': 'Test voyage: see where a voyage ends on your map. It doesn’t say whether the map is right.', /* he-todo */
    'quiz.testAria': 'A voyage to test on your map', /* he-todo */
    'quiz.handIn': 'Hand in the quiz', /* he-todo */
    'quiz.handInNote': 'Your answers are kept in this browser until you hand the quiz in.', /* he-todo */
    'quiz.blank.one': '1 question has no answer yet. It will count as wrong. Hand in anyway?', /* he-todo */
    'quiz.blank.other': '{n} questions have no answer yet. They will count as wrong. Hand in anyway?', /* he-todo */
    'quiz.handInAnyway': 'Hand in', /* he-todo */
    'quiz.keepWorking': 'Keep working', /* he-todo */
    'quiz.passed': '🎓 Passed! {n} of {total} right.', /* he-todo */
    'quiz.notYet': 'Not yet: {n} of {total} right.', /* he-todo */
    'quiz.needMore': 'To pass you need at least {need} right.', /* he-todo */
    'quiz.needBuild': 'To pass, every question marked 🔧 Construction must be right.', /* he-todo */
    'quiz.needBoth': 'To pass you need at least {need} right, including every question marked 🔧 Construction.', /* he-todo */
    'quiz.again': 'Each question now shows ✓ or ✗. Go back over the chapter’s levels or the class notes, then take the quiz again. It starts from blank.', /* he-todo */
    'quiz.answersShown': 'Every question now shows its answer.', /* he-todo */
    'quiz.nextChapter': '▶ Next chapter: {chapter}', /* he-todo */
    'quiz.retake': 'Take the quiz again', /* he-todo */
    'quiz.toChapter': '⚓ Back to the chapter map', /* he-todo */
    'quiz.formulaHelp': 'Write the formula with the buttons.', /* he-todo */
    'quiz.formulaUnfinished': 'This doesn’t read as a whole formula yet.', /* he-todo */
    'quiz.formulaAnswer': 'One formula that works:', /* he-todo */
    'quiz.formulaDelete': 'Delete the last symbol', /* he-todo */
    'quiz.formulaClear': 'Clear the formula', /* he-todo */
    'quiz.formulaComplement': 'Complement', /* he-todo */
    'quiz.maxIslands': 'Use at most {n} islands.', /* he-todo */
    'exam.title': 'Captain’s exam', /* he-todo */
    'exam.intro': 'Questions from the class notes. Answer each one in your head or on paper, then check the answer and mark how you did.', /* he-todo */
    'exam.from': 'From “{section}”', /* he-todo */
    'exam.show': 'Show the answer', /* he-todo */
    'exam.got': '✓ I had it', /* he-todo */
    'exam.notYet': 'Not yet', /* he-todo */
    'exam.progress': '{done} of {total} marked.', /* he-todo */
    'exam.score': 'Done! You had {n} of {total}. Any “not yet” is worth a second look in the notes.', /* he-todo */
    'notes.open': '📖 Class notes', /* he-todo */
    'notes.openNote': 'The theory behind the game, from scratch.', /* he-todo */
    'notes.title': 'Automata theory: class notes', /* he-todo */
    'notes.back': '← Back to the game', /* he-todo */
    'notes.ahead': 'Ahead of you in the game: “{chapter}”.', /* he-todo */
    'notes.failed': 'The class notes could not be loaded. Open this page from the website (not as a local file), or read notes/automata-notes.en.md directly.', /* he-todo */
    'notes.contents': 'Contents', /* he-todo */
    'csview.switch': 'CS view', /* he-todo */
    'csview.hint': 'Show the map as a formal automaton: state names q₀, q₁, …, its 5-tuple and its transition table δ.', /* he-todo */
    'csview.dfa': 'This map is a DFA M = (Q, Σ, δ, q₀, F), with δ : Q × Σ → Q:', /* he-todo */
    'csview.nfa': 'This map is an NFA N = (Q, Σ, δ, q₀, F), with δ : Q × Σ → ℘(Q):', /* he-todo */
    'csview.nfaEps': 'This map is an NFA N = (Q, Σ, δ, q₀, F), with δ : Q × Σ_ε → ℘(Q) (ε: sea currents):', /* he-todo */
    'csview.legend': '→ marks the start state, * the accepting states.', /* he-todo */
    'csview.partial': '— means no transition: the word is rejected (lost at sea).', /* he-todo */
    'csview.now': 'Current state: {q}', /* he-todo */
    'csview.nowLost': 'No current state: the run fell off (lost at sea).', /* he-todo */
    'csview.nowSet': 'Current set of states: {set}', /* he-todo */
    'level.learn': '🎓 You’ll learn:', /* he-todo */

    'level.howtoSummary': 'איך משחקים', /* he-todo */
    'level.dot': 'שלב {n}: {level}', /* he-todo */
    'level.dotSolved': 'שלב {n}: {level} (נפתר)', /* he-todo */
    'level.dotHelped': 'Level {n}: {level} (solved with help)', /* he-todo */
    'goal.quest': 'השלימו את המשימות שבתיבת המשימות, אחת אחרי השנייה.', /* he-todo */
    'won.title': '🎉 השלב הושלם!', /* he-todo */
    'won.stars': 'הדירוג של המפה שלכם: {stars}', /* he-todo */
    'won.withHelp': 'Solved with help, so the rating stops at one star. Solve it again without help to clear the mark.', /* he-todo */
    'won.next': '▶ לשלב הבא: {level}', /* he-todo */
    'won.nextChapter': '▶ ממשיכים לפרק הבא, {chapter}: {level}', /* he-todo */
    'won.map': '⚓ חזרה למפת הפרקים', /* he-todo */
    'won.quiz': '🎓 Take the quiz: {chapter}', /* he-todo */
    'won.quizAgain': '🎓 Take the quiz again', /* he-todo */
    'won.academy': '⚓ Academy challenges', /* he-todo */
    'won.meaningsPairs': 'What each island of your map stands for (an island of Map 1, an island of Map 2):', /* he-todo */
    'won.meaningsSets': 'What each island of your map stands for (where the clones can be):', /* he-todo */
    'won.unreachable': 'no voyage reaches it', /* he-todo */

    'won.stay': 'להמשיך לשחק בשלב הזה', /* he-todo */
    'won.chapterDone': 'סיימתם את הפרק „{chapter}”!', /* he-todo */
    'won.unlocked': '🔓 נפתח פרק חדש: {chapter}', /* he-todo */
    'howto.sail': [
      "לחצו על כפתור של תוכי: הספינה הולכת מיד בנתיב של הצבע שלו. אפשר להוסיף כמה תוכים שרוצים.",
      "כשסיימתם, לחצו על „{anchor}”: המסע נגמר איפה שהספינה נמצאת.",
      "מנצחים אם המסע מסתיים על אוצר (אי עם איקס אדום). „{undo}” מוריד את התוכי האחרון; „{restart}” מתחיל מסע חדש.",
      "מעדיפים לתכנן מראש? עברו ל„{whole}”, העלו את התוכים, ואז לחצו על „{setSail}”.",
    ],
    'howto.predict.read': "התוכים של כל מסע כבר נבחרו: הם מחכים על הסיפון.",
    'howto.predict.outcome': "לפני שהספינה מפליגה, בחרו איך המסע יסתיים:",
    'howto.predict.fleet': 'Before the ship sails, tap every island where a ship will be when the parrots are done (tap again to unselect). Then say whether the voyage wins, and press “{lock}”.', /* he-todo */
    'howto.predict.watch': "צפו במסע, ואז עברו למסע הבא. כדי להשלים את השלב צריך לנחש נכון את כל המסעות בסבב אחד.",
    'howto.option.treasure': "המסע מסתיים על אי עם אוצר (איקס אדום)",
    'howto.option.stranded': "המסע מסתיים על אי בלי אוצר",
    'howto.option.lost': "תוכי צורח צבע שאין לו נתיב מהאי של הספינה, והספינה אובדת",

    'howto.table': [ /* he-todo */
    'The map shows each island’s state name: q₀, q₁, … .', /* he-todo */
    'In the table, mark the start state (one), and every accepting state (the treasure islands).', /* he-todo */
    'For each state and each parrot color, choose the state its route leads to, or — if there is no route.', /* he-todo */
    'Press “{tableCheck}”. Wrong cells turn red; fix them and check again. Then go on to the next map.', /* he-todo */
    ],

    'howto.name': [ /* he-todo */
    'Each island shows its state name: q₀, q₁, … .', /* he-todo */
    'For each island, choose from the list the sentence that is true every time the ship is there.', /* he-todo */
    'Press “{wordsCheck}”. Islands with a wrong sentence turn red.', /* he-todo */
    ],
    'howto.broken': [ /* he-todo */
    'Each island’s name says what is true about the voyage so far whenever the ship is there.', /* he-todo */
    'Check the routes one at a time: if the sentence where a route starts is true, and a parrot of its color squawks, is the sentence where it ends true?', /* he-todo */
    'Click (or tap) the route where the answer is no.', /* he-todo */
    ],

    'howto.differSame': 'If no voyage can tell the two maps apart, press “{same}”.', /* he-todo */
    'howto.tests': [ /* he-todo */
    'The buttons Map 1, Map 2, … show the broken maps, one at a time.', /* he-todo */
    'Type a voyage (or press the parrot buttons) and press “{testsAdd}”. A voyage catches a broken map if that map gets it wrong: treasure where the rule says no treasure, or the other way round.', /* he-todo */
    'Press “{testsCheck}”. Caught maps get ✓, the others ✗. Remove (✕) or add voyages until every map is caught.', /* he-todo */
    ],

    'howto.pairs': [ /* he-todo */
      'One ship sails on each map, and every parrot moves both ships: the ships are always on a pair of islands, one on each map.',
      'For each voyage, choose the island of Map A and the island of Map B where the ships end, then press “{wordsCheck}”. The voyage is then shown step by step.',
      'Get every voyage right to finish the level.',
    ],
    'howto.pairsExplore': [ /* he-todo */
    'Press the parrot buttons: both ships sail at once. The panel lists every pair of islands you have visited.', /* he-todo */
    'If you reach a pair with treasure on one map only, your voyage tells the maps apart.', /* he-todo */
    'If every pair the ships can reach has treasure on both maps or on neither, press “{same}”. “{harbors}” starts a new voyage.', /* he-todo */
    ],

    'howto.build': [
      "{island}: בחרו את הכלי הזה, ואז לחצו על הים.",
      "{route}: בחרו את הכלי הזה וצבע של תוכי, ואז לחצו על האי שממנו הנתיב יוצא ועל האי שאליו הוא מגיע, או גררו מאחד לשני. נתיב שחוזר לאותו אי יוצר לולאה.",
      "{move}: לחצו על אי כדי לקבור בו אוצר או להפוך אותו לנמל ההתחלה; גררו אותו כדי להזיז. {del} מוחקת אי או נתיב.",
      "נסו מסעות ב„{test}”, מתחת למפה. כשאתם מוכנים, לחצו על „{check}”.",
    ],
    'howto.buildClones': "במפה הזו מותר להשתמש במכונות שכפול: ציירו מאי אחד שני נתיבים באותו צבע. כדי לצייר זרם ים, בחרו בצבע האפור „{current}”.",
    'howto.differ': [
      "בחרו מסע: הקלידו את האותיות של התוכים, או לחצו על כפתורי התוכים.",
      "לחצו על „{differSail}”: אותו מסע מפליג ב{mapA} וב{mapB}.",
      "מנצחים כשהמסע מוצא אוצר במפה אחת ולא מוצא בשנייה.",
    ],
    'howto.regex': [
      "כתבו קוד תוכים בתיבת הקוד: הקלידו אותו, או לחצו על הכפתורים. לחיצה ארוכה על כפתור מראה מה הוא אומר.",
      "כדי לבדוק, הקלידו מסע תחת „{compare}”: תראו מה המפה עושה איתו, והאם הקוד שלכם מתאים לו.",
      "כשאתם מוכנים, לחצו על „{codeCheck}”.",
    ],
    'howto.merge': [
      "לחצו על שני איים: טבעת מקווקוות מסמנת כל אחד מהם.",
      "לחצו על „{merge}”. אם השניים מתנהגים אותו הדבר, הם הופכים לאי אחד; אם לא, תראו מסע שמבדיל ביניהם.",
      "המשיכו למזג עד שלא נשארים שני איים דומים.",
    ],
    'howto.eliminate': [ /* he-todo */
      'The island with the dashed ring is removed. Find every way through it: the route in, its loop, and the route out.', /* he-todo */
      'Write the code of the new route in the code box: in, then the loop with a star, then out. Join an old route between the same islands with ∪.', /* he-todo */
      'Press “{codeCheck}”. Any code that describes the same voyages is right.', /* he-todo */
    ],
    'howto.split': [ /* he-todo */
      'At first there are two groups: islands with treasure, and islands without. The number on each island is its group.', /* he-todo */
      'Choose a group (click it, or one of its islands) and a parrot, then press “{split}”. If that parrot sends the group’s islands into different groups, the group splits.', /* he-todo */
      'When no group splits with any parrot, press “{stable}”.', /* he-todo */
    ],
    'howto.witness': [ /* he-todo */
      'Make a voyage with the parrot buttons, then press “{witnessAdd}”.', /* he-todo */
      'A voyage is added only if it can be told apart from every voyage already on your list.', /* he-todo */
      'Collect as many as the level asks for. ✕ removes a voyage.', /* he-todo */
    ],
    'howto.separate': [ /* he-todo */
      'Each round shows two voyages.', /* he-todo */
      'Make an ending with the parrot buttons: it is added to both voyages. It must win after exactly one of them.', /* he-todo */
      'Press “{wordsCheck}”, then go on to the next round.', /* he-todo */
    ],
    'howto.duel': [ /* he-todo */
      'Captain Moore picks a number p. Make a winning voyage with at least p parrots and press “{offer}”.', /* he-todo */
      'Moore splits your voyage into x, y and z (x and y together have at most p parrots, and y isn’t empty).', /* he-todo */
      'Choose how many times to sail y. If the new voyage doesn’t win, you win the duel. If it still wins, start a new duel.', /* he-todo */
    ],
    'howto.regornot': [ /* he-todo */
      'For each treasure, press “{regular}” or “{notRegular}”.',
      'If a map can, prove it with parrot code (or, when the code would be too long, by answering questions). If no map can, choose voyages that can all be told apart, and the ending that tells two of them apart.',
      'Every round right finishes the level.',
    ],

    'howto.words.rounds': 'The level is a few rounds. Each round’s task is in the blue box at the top of the panel.', /* he-todo */
    'howto.words.build': 'Make the voyage: press the parrot buttons (or the keys r and b) to add parrots in order. “{wordsUndo}” takes the last one back. Then press “{done}”.', /* he-todo */
    'howto.words.sort': 'For each voyage in the list, press “{yes}” if it is in the set or “{no}” if it isn’t. Then press “{wordsCheck}”.', /* he-todo */
    'howto.words.collect': 'Press every voyage in the list that belongs to the set (press it again to drop it). Then press “{wordsCheck}”.', /* he-todo */
    'howto.words.choose': 'Press the right answer.', /* he-todo */
    'howto.words.give': 'Make a voyage of the set with the parrot buttons (or the keys) and press “{add}”. Any length is fine, and each different voyage counts once.', /* he-todo */
    'howto.words.next': 'When a round is right, press “{wordsNext}”.', /* he-todo */
    'howto.lesson': [ /* he-todo */
    'Read the step, then answer its question.', /* he-todo */
    'A right answer opens “{lessonNext}”. A wrong one just says so: try again.', /* he-todo */
    ],
    'lesson.goal': 'Read each step and answer its question.', /* he-todo */
    'lesson.step': 'Step {n} of {total}', /* he-todo */
    'lesson.next': 'Next step', /* he-todo */
    'lesson.finish': 'Finish the lesson', /* he-todo */
    'lesson.page': 'Page {n} of {total}', /* he-todo */
    'lesson.nextPage': 'Next page', /* he-todo */
    'lesson.back': 'Back', /* he-todo */
    'lesson.finishRead': 'Finish: set sail!', /* he-todo */
    'lesson.finishChallenge': 'Finish', /* he-todo */
    'words.add': 'Add', /* he-todo */
    'words.given': 'Your voyages so far: {n} of {total}.', /* he-todo */
    'words.keysGive': 'Keyboard: a parrot’s letter adds it, Backspace takes it back, Enter adds the voyage.', /* he-todo */
    'words.give.notIn': '{word} is not in this set.', /* he-todo */
    'words.give.repeat': 'You already gave {word}: each voyage counts once.', /* he-todo */
    'words.give.alphabet': '{word} uses a color that is not in Σ.', /* he-todo */

    'howto.rename': "בכל שלב: לחיצה ימנית על אי (או לחיצה ארוכה עליו) נותנת לו שם משלכם.",
    'predict.goal': "לנחש איך כל מסע מסתיים, את כולם נכון בסבב אחד.",
    'predict.goalFleet': "לנחש איפה יהיו הספינות אחרי כל מסע, את כולם נכון בסבב אחד.",

    'concept.inCs': 'במדעי המחשב',
    'concept.close': 'מפליגים!',

    // ---------------------------------------------------------------- parrots, words, counts
    'parrot.r': 'אדום',
    'parrot.b': 'כחול',
    'parrot.g': 'ירוק',
    'parrot.y': 'צהוב',
    'parrot.current': 'זרם ים',
    'word.empty': 'ε (בלי תוכים)',
    'word.emptyShort': 'בלי תוכים בכלל (ε)',
    'word.quoted': '„{w}”',
    'count.island.one': 'אי אחד',
    'count.island.two': 'שני איים',
    'count.island.other': '{n} איים',
    'count.route.one': 'נתיב אחד',
    'count.route.two': 'שני נתיבים',
    'count.route.other': '{n} נתיבים',

    // ---------------------------------------------------------------- map drawing
    'map.aria': 'מפה של איים ונתיבים',
    'map.start': 'התחלה',
    'map.treasureAria': '{island}, אוצר',
    'map.routeAria': 'נתיב {color} מ{from} אל {to}',
    'map.editAria': 'עורך המפה. הקישו Tab כדי להגיע לאיים ולנתיבים; Enter מפעיל את הכלי שנבחר. עם כלי הוספת האי, Enter כאן מוסיף אי. מקשי החצים מזיזים את האי שנבחר.',
    'map.text.summary': 'קראו את המפה כטקסט',
    'map.text.start': 'נקודת ההתחלה: {island}.',
    'map.text.treasure': 'אוצר על: {islands}.',
    'map.text.noTreasure': 'על אף אי אין אוצר.',
    'map.text.island': '{island}: {routes}.',
    'map.text.route': '{color} ← {to}',
    'map.text.codeRoute': 'code {code} → {to}', /* he-todo */
    'map.text.noRoutes': '{island}: אין נתיבים.',
    'map.text.fleet': 'הספינות נמצאות עכשיו על: {islands}.',

    // ---------------------------------------------------------------- sailing
    'sail.modeStep': 'תוכי אחד בכל פעם',
    'sail.modeWhole': 'לבחור קודם את כל המילה', /* he-todo: English now avoids 'word' before chapter 2 */
    'sail.deck': 'תוכים',
    'sail.deckLoad': 'העלו את התוכים לסיפון, ואז הפליגו',
    'sail.none': 'עדיין אין',
    'sail.removeLast': '⌫ הסירו את האחרון',
    'sail.setSail': 'הפליגו',
    'sail.next': 'התוכי הבא',
    'sail.toEnd': 'הפליגו עד הסוף',
    'sail.newVoyage': 'מסע חדש',
    'sail.undo': 'בטלו',
    'sail.anchor': 'הטילו עוגן',
    'sail.restart': 'התחילו מחדש',
    'sail.composing': 'הפיראטית תלך אחרי התוכים האלה לפי הסדר. האם תסיים על אוצר?',
    'sail.fleetOne': 'הספינה נמצאת על {islands}',
    'sail.fleetMany': '{n} ספינות (שיבוטים) נמצאות על {islands}',
    'sail.ifEnded': '{where}. אם המסע היה נגמר עכשיו: {outcome}',
    'sail.legend': "נתיבים מקווקווים: הולכים לפי צבע התוכי. נתיבים אפורים: זרמי ים, בלי תוכי. איקס אדום: אוצר. לחיצה ימנית על אי (או לחיצה ארוכה) משנה את שמו.",
    'sail.keys': 'במקלדת: הקישו את האות של תוכי כדי לשלוח אותו.',
    'notes.clue': 'רמז: {note}',

    'log.setsOut': 'הספינה יוצאת מ{island}.',
    'log.drift': 'זרמים נושאים שיבוטים אל {islands}.',
    'log.split': 'מכונת השכפול על {island}: הספינה מתפצלת אל {islands}.',
    'log.move': '{from} ← {to}.',
    'log.sunk': 'אין נתיב {color} מ{island}: הספינה הזו אבדה בים.',
    'log.currents': 'זרמים: {list}.',
    'log.currentPair': '{from} ⇠ {to}',
    'log.parrot': 'תוכי {color}: {parts}',

    'outcome.treasure': 'אוצר! המסע מסתיים על {islands}.',
    'outcome.stranded': 'אין אוצר: המסע מסתיים על {islands}.',
    'outcome.lost': 'אבדה בים: לא נשארה אף ספינה.',

    // ---------------------------------------------------------------- chart building
    'build.tool.move': '✋ בחירה והזזה',
    'build.tool.island': '🏝 הוספת אי',
    'build.tool.route': '➜ ציור נתיב',
    'build.tool.delete': '🗑 מחיקה',
    'build.tool.lock': '🔒 נעילה',
    'build.hint.move': 'Drag islands to move them. Click an island to edit it. To select several, shift + click them or drag a box on the sea.', /* he-todo */
    'build.multi': '☑ Select several', /* he-todo */
    'build.group.count': '{n} islands selected', /* he-todo */
    'build.group.copy': 'Copy', /* he-todo */
    'build.group.paste': 'Paste ({n})', /* he-todo */
    'build.group.delete': 'Delete them', /* he-todo */
    'shelf.copy': '📋 Copy a map', /* he-todo */
    'shelf.title': 'Maps you can copy: click one to paste it into your map.', /* he-todo */
    'shelf.group.level': 'From this level', /* he-todo */
    'shelf.group.solved': 'Your maps from earlier levels', /* he-todo */
    'shelf.group.saved': 'Maps you saved', /* he-todo */
    'shelf.save': '💾 Save as a map', /* he-todo */
    'shelf.nameLabel': 'Name of the map', /* he-todo */
    'shelf.defaultName': 'My map {n}', /* he-todo */
    'shelf.saveButton': 'Save', /* he-todo */
    'shelf.cancel': 'Cancel', /* he-todo */
    'shelf.forget': 'Remove {name} from your maps', /* he-todo */
    'shelf.savedNote': 'Saved “{name}”. You can copy it into any map with 📋 Copy a map.', /* he-todo */
    'shelf.pasted': 'Copied “{name}” into your map. Drag it where you want it.', /* he-todo */
    'shelf.pastedSaved': 'Copied “{name}” into your map. To change the saved map, change it here, select its islands and 💾 save it again as “{name}”.', /* he-todo */
    'shelf.rename': 'Rename {name}', /* he-todo */
    'shelf.renameButton': 'Rename', /* he-todo */
    'shelf.renamedNote': 'Renamed it “{name}”.', /* he-todo */
    'shelf.nameTaken': 'You already have a map called “{name}”. Choose another name.', /* he-todo */
    'shelf.replaceAsk': 'You already have a map called “{name}”. Replace it with this one?', /* he-todo */
    'shelf.replaceButton': 'Replace', /* he-todo */
    'shelf.replacedNote': 'Saved the new “{name}” in place of the old one.', /* he-todo */
    'build.tool.block': '🧩 Add block', /* he-todo */
    'build.hint.block': 'Click the sea to add a block: a box whose words are given by a formula over whole maps, like L∩K.', /* he-todo */
    'blocks.aria': 'Block {formula}', /* he-todo */
    'blocks.ariaTreasure': 'Block {formula}, with treasure', /* he-todo */
    'blocks.empty': 'it has no formula yet', /* he-todo */
    'blocks.unfinished': 'the formula isn’t finished', /* he-todo */
    'blocks.problem.formula': 'Block {formula}: {error}.', /* he-todo */
    'blocks.problem.locked': 'Block {formula} uses {ops}, which isn’t open to you yet: pass that chapter’s quiz first.', /* he-todo */
    'blocks.problem.colorOut': 'Block {formula}: only sea currents can leave a block.', /* he-todo */
    'blocks.onlyCurrentsOut': 'Only sea currents leave a block: they start from its treasure islands, as when gluing maps.', /* he-todo */
    'blocks.op.and': '∩ (intersection)', /* he-todo */
    'blocks.op.or': '∪ (union)', /* he-todo */
    'blocks.op.not': 'ᶜ (complement)', /* he-todo */
    'blocks.op.concat': 'writing maps side by side (concatenation)', /* he-todo */
    'blocks.op.star': '* (star)', /* he-todo */
    'blocks.op.letters': 'parrot letters and ε', /* he-todo */
    'blocks.edit': 'Formula of the block', /* he-todo */
    'blocks.editButton': '✎ Edit formula', /* he-todo */
    'blocks.help': 'Write the formula with the buttons: the maps’ names and the operations you have proved.', /* he-todo */
    'blocks.helpConcat': 'Two names side by side are glued one after the other (concatenation).', /* he-todo */
    'blocks.lockedOps': 'Not open yet: {ops}. Each opens when you pass the quiz of the chapter that proves it.', /* he-todo */
    'blocks.noMaps': 'There are no maps to use here yet.', /* he-todo */
    'blocks.done': 'Done', /* he-todo */
    'blocks.cancel': 'Cancel', /* he-todo */
    'blocks.title': 'Block {formula}', /* he-todo */
    'blocks.meaning': 'Its islands are the smallest map of this formula. Routes and currents into the block go to that map’s start; only sea currents leave it, from its treasure islands. With the block’s treasure off, its treasure islands don’t count as treasure.', /* he-todo */
    'blocks.menu': 'Block', /* he-todo */
    'blocks.menu.peek': '🔍 Peek inside', /* he-todo */
    'blocks.menu.open': '🏝 Open up into islands', /* he-todo */
    'blocks.menu.treasureOn': '❌ Treasure on', /* he-todo */
    'blocks.menu.treasureOff': 'Treasure off', /* he-todo */
    'blocks.menuHint': 'Right-click the block (or press and hold) to peek inside it or open it up into islands.', /* he-todo */
    'blocks.peekTitle': 'Inside {formula}: its smallest map', /* he-todo */
    'blocks.peekNote': 'Routes and currents into the block go to the start; only sea currents leave it, from the treasure islands.', /* he-todo */
    'blocks.opened': 'Opened “{formula}” up into its islands. Now any route can start or end on them. Undo puts the block back.', /* he-todo */
    'blocks.cantOpen': 'Finish the block’s formula first.', /* he-todo */
    'blocks.close': '📦 Close back into a block', /* he-todo */
    'blocks.cantClose': 'These islands have changed since the block was opened, so they can’t close back into it. Undo can still take the changes back.', /* he-todo */
    'build.hint.island': 'לחצו על הים כדי להוסיף אי.',
    'build.hint.routeStart': "לחצו על האי שממנו יוצא הנתיב ה{color}, או גררו ממנו אל האי שאליו הוא מגיע.",
    'build.hint.routeEnd': 'מ{island}: לחצו על האי שאליו מוביל הנתיב ה{color} (אותו אי יוצר לולאה). Esc מבטל.',
    'build.hint.delete': 'לחצו על אי, או על האות של נתיב, כדי למחוק.',
    'build.hint.lock': 'לחצו על אי או על האות של נתיב כדי לנעול או לשחרר. השחקנים לא יכולים לשנות חלקים נעולים של מפת התחלה.',
    'build.undo': '↷ בטלו',
    'build.redo': '↶ שחזרו',
    'build.startOver': 'התחילו מחדש',
    'build.goal': 'המטרה: ',
    'build.found': 'מצאו אוצר: ',
    'build.notFound': 'לא מצאו אוצר: ',
    'build.asRegex': 'בקוד תוכים: ',
    'build.fromTable': 'Draw the map this table describes (→ the start state, * the accepting states):', /* he-todo */



    'build.par': 'היעד לניקוד מלא: {islands}, {routes}.',
    'build.rulesDfa': 'מפת DFA: לכל היותר נתיב אחד מכל צבע מכל אי, ובלי זרמי ים.', /* he-todo: wording changed in English (no DFA before chapter 3) */
    'build.rulesOne': 'At most one route of each color from each island.', /* he-todo */
    'build.rulesNoCurrents': 'No sea currents.', /* he-todo */
    'build.rulesComplete': 'לכל אי צריך נתיב מכל צבע.',
    'build.rulesPartial': 'נתיב חסר פירושו שהספינה אובדת בים.',
    'build.rulesNfa': 'מפת NFA: מותרות מכונות שכפול (כמה נתיבים באותו צבע מאותו אי) וזרמי ים.',
    'build.islandTitle': 'אי {id}',
    'build.fixedTag': ' 🔒 (חלק מהמפה הנתונה)',
    'build.treasure': ' כאן קבור אוצר',
    'build.isHarbor': 'המסע מתחיל כאן.',
    'build.makeHarbor': 'הפכו לנמל ההתחלה',
    'build.size': 'המפה שלכם: {islands}, {routes}.',
    'build.check': 'בדקו את המפה שלי',
    'build.addFirst': 'הוסיפו קודם אי.',
    'build.sailCounter': 'הפליגו {word} על המפה שלי',
    'build.needHarbor': 'למפה צריך נמל התחלה לפני מסע ניסיון.',
    'build.legend': "בחרו כלי, ואז לחצו על המפה. נתיבים מקווקווים הולכים לפי צבע התוכי; נתיבים אפורים הם זרמי ים; איקס אדום = אוצר; 🔒 = חלק מהמפה הנתונה. לחיצה ימנית על אי (או לחיצה ארוכה) משנה את שמו.",

    'test.title': 'מסע ניסיון',
    'test.explain': 'נסו מילה על המפה שלכם לפני הבדיקה. הקלידו אותיות או לחצו על התוכים, ואז הפליגו.', /* he-todo: English now avoids 'word' before chapter 2 */
    'test.placeholder': 'למשל rbr',
    'test.aria': 'התוכים למסע הניסיון',
    'test.sail': 'הפליגו',
    'test.result': '{word}: {outcome}',

    // ---------------------------------------------------------------- predict the voyage
    'predict.round': 'מסע {n} מתוך {total}',
    'predict.askOutcome': 'איך יסתיים המסע הזה?',
    'predict.askFleet': 'איפה יהיו הספינות כשהתוכים יסיימו? לחצו על האיים במפה.',
    'predict.choice.treasure': '💰 על אוצר',
    'predict.choice.stranded': '🏝 תקועה, בלי אוצר',
    'predict.choice.lost': '🫧 אבדה בים',
    'predict.picked': 'הניחוש שלכם: {islands}',
    'predict.pickedNone': 'הניחוש שלכם: לא נשארה אף ספינה (כולן אבדו בים)',
    'predict.lock': 'נעלו את הניחוש',
    'predict.askWins': 'Does this voyage win?', /* he-todo */
    'predict.winsYes': '💰 Yes: a clone ends on treasure', /* he-todo */
    'predict.winsNo': '✗ No: no clone ends on treasure', /* he-todo */
    'predict.winsWrong': 'The islands are right, but not whether the voyage wins: it wins exactly when a clone ends on treasure.', /* he-todo */
    'predict.fleetWrong': 'Whether it wins is right, but not every island is.', /* he-todo */
    'predict.right': 'נכון!',
    'predict.wrong': 'לא בדיוק.',
    'predict.actual': 'מה קרה: {outcome}',
    'predict.actualFleet': 'הספינות סיימו על: {islands}',
    'predict.actualNone': 'לא נשארה אף ספינה.',
    'predict.next': 'המסע הבא',
    'predict.finish': 'לניקוד שלי',
    'predict.score': 'ניחשתם נכון {right} מתוך {total} מסעות.',
    'predict.perfect': 'סבב מושלם! כל הניחושים היו נכונים.',
    'predict.again': 'סבב חדש',
    'predict.againNote': 'כדי להשלים את השלב צריך לנחש נכון את כל המסעות בסבב אחד. בכל סבב המסעות מגיעים בסדר אחר.',
    'predict.legend': 'זו המפה שעליה מפליגים המסעות. בשלבי שיבוטים, לחצו על איים כדי לנחש.',

    // ---------------------------------------------------------------- Academy: merge, references, impossible
    'home.levelLesson': 'Lesson', /* he-todo */
    'home.levelQuestions': 'Questions', /* he-todo */

    'home.levelTable': 'Table', /* he-todo */
    'table.goal': 'Write the map down: the start, the treasure islands and every route.', /* he-todo */
    'table.legend': '', /* he-todo */
    'table.start': 'Start', /* he-todo */
    'table.accept': 'Treasure', /* he-todo */
    'table.startAria': '{q} is the start state', /* he-todo */
    'table.acceptAria': '{q} is an accepting state (treasure)', /* he-todo */
    'table.note': 'In each row, choose where that island’s route of each color leads. Choose — if there is no route of that color.', /* he-todo */
    'table.wrong': 'Not yet: the cells marked in red are wrong. Fix them and check again.', /* he-todo */

    'home.levelName': 'Name', /* he-todo */
    'home.levelBroken': 'Proof', /* he-todo */
    'name.goal': 'Say what each island remembers about the voyage so far.', /* he-todo */
    'name.legend': '', /* he-todo */
    'name.task': 'For each island, choose the sentence that is true every time the ship is there.', /* he-todo */
    'name.means': '{q} means:', /* he-todo */
    'name.choose': '— choose a sentence —', /* he-todo */
    'name.open': 'Choose a sentence for every island first.', /* he-todo */
    'name.wrong': 'Not yet: the islands marked in red have the wrong sentence. Sail a few voyages in your head and check.', /* he-todo */
    'broken.goal': 'Find the route that breaks its sentence.', /* he-todo */
    'broken.legend': '', /* he-todo */
    'broken.task': 'Each island’s name is a sentence about the voyage so far. Every route should keep it true. One route doesn’t: click it.', /* he-todo */
    'broken.how': 'For a route: suppose the sentence of the island it leaves is true, and a parrot of the route’s color squawks. Is the sentence of the island it reaches true now?', /* he-todo */
    'broken.fine': 'The {color} route from “{from}” to “{to}” is fine: if “{from}” was true and the parrot is {color}, then “{to}” is true.', /* he-todo */
    'broken.found': 'Found it! The {color} route from “{from}” to “{to}” breaks its sentence: “{from}” was true and the parrot is {color}, but now “{to}” is false.', /* he-todo */
    'broken.tried': 'Routes checked and fine so far: {n}', /* he-todo */

    'home.levelTests': 'Tests', /* he-todo */
    'differ.sameButton': '🟰 They are the same', /* he-todo */
    'goal.differ.sameRight': 'Right: these two maps find treasure on exactly the same voyages, even though they look different.', /* he-todo */
    'goal.differ.sameWrong': 'Not so: some voyage finds treasure on one map but not on the other. Keep looking.', /* he-todo */
    'goal.differ.shorter': 'That voyage tells them apart, but a shorter one does too. Try the voyages in order: shortest first.', /* he-todo */
    'build.find.step1': 'Step 1: this map gets some voyages wrong. Find one: a voyage on which the map and the rule disagree.', /* he-todo */
    'build.find.try': 'Sail it', /* he-todo */
    'build.find.agree': '{word}: the map says {map}, and the rule agrees. Try another voyage.', /* he-todo */
    'build.find.found': 'Found one! On {word} the map says {map}, but the rule says {rule}.', /* he-todo */
    'build.find.step2': 'Step 2: now fix the map, then press “Check my map”.', /* he-todo */
    'build.find.win': 'treasure', /* he-todo */
    'build.find.lose': 'no treasure', /* he-todo */
    'tests.goal': 'Choose test voyages that catch every broken map.', /* he-todo */
    'tests.legend': '', /* he-todo */
    'tests.rule': 'The rule:', /* he-todo */
    'tests.mapsAria': 'The broken maps', /* he-todo */
    'tests.map': 'Map {n}', /* he-todo */
    'tests.remove': 'Remove this voyage', /* he-todo */
    'tests.add': 'Add voyage', /* he-todo */
    'tests.chosen': 'Your test voyages: {n} of at most {max}.', /* he-todo */
    'tests.check': 'Run the tests', /* he-todo */
    'tests.allCaught': 'Every broken map is caught!', /* he-todo */
    'tests.missed': 'Not yet. Broken maps that get all your voyages right: {n}. They are marked ✗.', /* he-todo */

    'home.levelPairs': 'Two maps', /* he-todo */
    'pairs.goal': 'For each voyage, say on which pair of islands the two ships end.', /* he-todo */
    'pairs.goalExplore': 'Find a voyage on which the two maps disagree, or show that there is none.', /* he-todo */
    'pairs.legend': 'One ship on each map. Every parrot moves both ships.', /* he-todo */
    'pairs.voyage': 'Voyage {n} of {total}:', /* he-todo */
    'pairs.now': 'The ships are on {pair}.', /* he-todo */
    'pairs.right': 'Right! The ships end on {pair}.', /* he-todo */
    'pairs.wrong': 'Not quite: both islands are wrong. Follow the parrots one by one, on each map.', /* he-todo */
    'pairs.ask': 'Where do the two ships end? Choose an island on each map.', /* he-todo */
    'pairs.half': 'Half right: the island on {map} is wrong. Follow the parrots on that map again.', /* he-todo */
    'pairs.startPair': 'Start: {pair}', /* he-todo */
    'pairs.stepPair': '→ {pair}', /* he-todo */
    'pairs.voyageDone': 'Voyage done.', /* he-todo */
    'pairs.next': 'Next voyage', /* he-todo */
    'pairs.restart': '⚓ Back to the harbors', /* he-todo */
    'pairs.visited': 'Pairs visited (💰 = treasure on that map):', /* he-todo */
    'pairs.found': 'Found it! On {pair} one map has treasure and the other doesn’t, so the voyage {word} tells the maps apart.', /* he-todo */
    'pairs.notAll': 'Maybe, but the ships can reach pairs you haven’t visited yet ({n}). A difference could hide there.', /* he-todo */
    'pairs.sameWrong': 'Not so: the ships can reach a pair with treasure on one map only.', /* he-todo */
    'pairs.sameRight': 'Right: you visited every pair the ships can reach, and on each one both maps agree. So no voyage can tell the maps apart.', /* he-todo */
    'pairs.note': 'Name each island by a pair: an island of Map 1, then an island of Map 2, like (…r, even blues).', /* he-todo */

    'words.goal': 'Answer every round, one at a time.', /* he-todo */
    'words.legend': '', /* he-todo */
    'words.round': 'Round {n} of {total}:', /* he-todo */
    'words.yourVoyage': 'Your voyage:', /* he-todo */
    'words.length': 'Length: |w| = {n}', /* he-todo */
    'words.keys': 'Keyboard: a parrot’s letter adds it, Backspace takes it back, Enter is Done.', /* he-todo */
    'words.undo': '↶ Undo', /* he-todo */
    'words.clear': 'Clear', /* he-todo */
    'words.done': 'Done', /* he-todo */
    'words.check': 'Check', /* he-todo */
    'q.title': 'Well done! One question before you go:', /* he-todo */
    'q.titleMany': 'Well done! A few questions before you go:', /* he-todo */
    'q.check': 'Check', /* he-todo */
    'q.pickHelp': 'Choose every right answer, then Check.', /* he-todo */
    'q.pickHelpQuiz': 'Choose every right answer.', /* he-todo */
    'q.pick.wrong.one': 'One of your choices is not right.', /* he-todo */
    'q.pick.wrong.other': '{n} of your choices are not right.', /* he-todo */
    'q.pick.missing.one': 'Right so far, but one more answer is right too.', /* he-todo */
    'q.pick.missing.other': 'Right so far, but {n} more answers are right too.', /* he-todo */
    'q.numberLabel': 'Your answer (a number)', /* he-todo */
    'q.infinity': '∞ (infinitely many)', /* he-todo */
    'q.voyage.set': 'This voyage is not one of the voyages asked for.', /* he-todo */
    'q.voyage.same': 'Both maps say the same about this voyage: it wins on both, or on neither.', /* he-todo */
    'q.voyage.wins': 'This voyage doesn’t win{where}.', /* he-todo */
    'q.voyage.loses': 'This voyage wins{where}.', /* he-todo */
    'q.voyage.ends': 'This voyage doesn’t end on that island{where}.', /* he-todo */
    'q.voyage.got.treasure': 'This voyage ends on treasure{where}.', /* he-todo */
    'q.voyage.got.stranded': 'This voyage ends stranded on an island without treasure{where}.', /* he-todo */
    'q.voyage.got.lost': 'This voyage gets lost at sea{where}: a parrot calls a color with no route.', /* he-todo */
    'q.voyage.longer': 'That works, but a shorter voyage does too.', /* he-todo */
    'q.onA': ' on map A', /* he-todo */
    'q.onB': ' on map B', /* he-todo */
    'q.point.island': 'Click the island on the map.', /* he-todo */
    'q.point.route': 'Click the route on the map.', /* he-todo */
    'q.order.placed': 'In the right place: {n} of {total} steps.', /* he-todo */
    'q.up': 'Move up: {step}', /* he-todo */
    'q.down': 'Move down: {step}', /* he-todo */
    'q.matchChoose': 'Choose…', /* he-todo */
    'q.match.wrong': 'Not matched right yet: {n} of {total}.', /* he-todo */

    'q.count': 'Question {n} of {total}', /* he-todo */
    'q.right': 'Right!', /* he-todo */
    'q.showAnswer': '🗝 Show the answer', /* he-todo */
    'q.revealed': 'Here is the answer.', /* he-todo */
    'q.wrong': 'Not that one. Think again.', /* he-todo */
    'q.next': 'Next question', /* he-todo */
    'q.finish': 'Continue', /* he-todo */

    'words.next': 'Next round', /* he-todo */
    'words.yes': '✓ Yes', /* he-todo */
    'words.no': '✗ No', /* he-todo */
    'words.lengthGroup': 'Length {n}', /* he-todo */
    'words.right': 'Right!', /* he-todo */
    'words.allDone': 'Every round done: level complete!', /* he-todo */
    'words.build.length': 'That voyage has length {have}; this round asks for length {want}.', /* he-todo */
    'words.build.empty': 'This round asks for the empty voyage: no parrots at all. Clear your voyage, then press Done.', /* he-todo */
    'words.build.word': 'Not quite: compare your voyage with the one asked for, parrot by parrot.', /* he-todo */
    'words.build.set': 'That voyage doesn’t follow the rule.', /* he-todo */
    'words.sort.open': 'Answer every voyage first ({n} still open).', /* he-todo */
    'words.sort.wrong': 'Not yet: the marked answers are wrong ({n}). Change them and check again.', /* he-todo */
    'words.collect.extra': 'The marked voyages don’t belong in the set.', /* he-todo */
    'words.collect.missing': 'Some voyages of the set are still missing ({n}).', /* he-todo */
    'words.choose.wrong': 'Not that one. Think again.', /* he-todo */
    'home.levelWords': 'Voyages', /* he-todo */

    'home.levelElim': 'Remove an island', /* he-todo */
    'home.levelSplit': 'Split', /* he-todo */
    'home.levelWitness': 'Tell apart', /* he-todo */
    'home.levelDuel': 'Duel', /* he-todo */
    'home.levelRegOrNot': 'Decide', /* he-todo */
    'won.epilogue': '📜 Epilogue', /* he-todo */
    'elim.goal': 'Remove the island with the dashed ring, and write the parrot code for the one route that replaces it.', /* he-todo */
    'elim.legend': 'The island with the dashed ring is the one to remove.', /* he-todo */
    'elim.ask': 'Remove {x}: write the code of the one route from {from} to {to} that replaces it.', /* he-todo */
    'elim.right': 'Right: your code describes exactly the right voyages.', /* he-todo */
    'elim.tooMuch': 'Not yet: your code also describes {word}, and it shouldn’t.', /* he-todo */
    'elim.tooLittle': 'Not yet: your code misses {word}.', /* he-todo */
    'split.goal': 'Split the groups of islands until no group can split. Each group left is one island of the smallest map.', /* he-todo */
    'split.legend': 'The number on each island is its group. Click an island to choose its group.', /* he-todo */
    'split.ask': 'Split the groups until no group can split.', /* he-todo */
    'split.how': 'A group must split if one parrot sends its islands into different groups. Choose a group and a parrot, then press “Split”.', /* he-todo */
    'split.group': 'Group {n}: {islands}', /* he-todo */
    'split.pickParrot': 'The parrot:', /* he-todo */
    'split.button': 'Split', /* he-todo */
    'split.stable': 'No group can split', /* he-todo */
    'split.restart': 'Start over', /* he-todo */
    'split.did': 'Group {group} splits with {color}:', /* he-todo */
    'split.none': 'With {color}, every island of group {group} goes to the same group, so it doesn’t split this way:', /* he-todo */
    'split.where': '{from} → {to} (group {g})', /* he-todo */
    'split.whereLost': '{from}: no route, the ship is lost', /* he-todo */
    'split.notYet': 'Not yet: some group can still split. Try each group with each parrot.', /* he-todo */
    'split.doneRound': 'Right: no group can split. The smallest map has {n} islands, one for each group.', /* he-todo */
    'witness.goal': 'Find voyages that can all be told apart, every two of them, until you have enough.', /* he-todo */
    'witness.count': 'Voyages found: {have} of {need}. Every two must be told apart: some ending wins after one of them but not after the other.', /* he-todo */
    'witness.add': 'Add this voyage', /* he-todo */
    'witness.dup': '{word} is already on your list.', /* he-todo */
    'witness.clash': '{a} and {b} can’t be told apart: after any ending, both win or both lose. Try another voyage.', /* he-todo */
    'witness.added': 'Added: {word} can be told apart from every voyage on your list.', /* he-todo */
    'witness.done': '{n} voyages, every two told apart. A map that finds this treasure must put each of them on a different island, so it needs at least {n} islands.', /* he-todo */
    'witness.whyTitle': 'Why every two are told apart ({n} pairs):', /* he-todo */
    'witness.pair': '{a} and {b}: add {z}, and {win} wins, but {lose} doesn’t.', /* he-todo */
    'witness.pairNow': '{a} and {b}: with no ending at all, {win} wins, but {lose} doesn’t.', /* he-todo */
    'sep.goal': 'For each pair of voyages, find an ending that wins after one of them but not after the other.', /* he-todo */
    'sep.ask': 'Find an ending that wins after exactly one of these two voyages:', /* he-todo */
    'sep.and': 'and', /* he-todo */
    'sep.ending': 'Your ending:', /* he-todo */
    'sep.wins': '{word}: treasure', /* he-todo */
    'sep.loses': '{word}: no treasure', /* he-todo */
    'sep.right': 'Right: this ending tells them apart.', /* he-todo */
    'sep.wrong': 'Not yet: with this ending, both win or both lose.', /* he-todo */
    'duel.goal': 'Win the duel: choose a voyage, and after Captain Moore splits it, repeat its middle part so the voyage stops winning.', /* he-todo */
    'duel.p': 'Captain Moore claims a map with {p} islands finds this treasure. So he picks p = {p}.', /* he-todo */
    'duel.yourMove': 'Your move: make a winning voyage with at least {p} parrots.', /* he-todo */
    'duel.offer': 'Challenge him with this voyage', /* he-todo */
    'duel.notIn': '{word} doesn’t win. Choose a voyage that finds the treasure.', /* he-todo */
    'duel.short': 'Too short: the voyage needs at least {p} parrots.', /* he-todo */
    'duel.split': 'Moore splits {word} into three parts. The first two together have at most p parrots, and the middle part y is not empty:', /* he-todo */
    'duel.pick': 'Your move: how many times should the middle part y be sailed? (1 is your own voyage.)', /* he-todo */
    'duel.times': 'y × {i}', /* he-todo */
    'duel.won': 'With y × {i}, the voyage is {word}, and it doesn’t win. Moore’s map would have to find treasure there, so his map is wrong. You win the duel!', /* he-todo */
    'duel.lost': 'With y × {i}, the voyage is {word}, and it still wins. Moore wins this duel.', /* he-todo */
    'duel.again': 'New duel', /* he-todo */
    'duel.giveUp': '🏳 No voyage can win this duel', /* he-todo */
    'duel.gaveUp': 'Right: here every voyage wins, so pumping never breaks anything, and Moore wins every duel. That proves nothing about maps. This treasure is easy to map: one island with treasure and two loops.', /* he-todo */
    'reg.goal': 'For each treasure, decide whether a map can find it. Then prove it.', /* he-todo */
    'reg.choose': 'Can a map find this treasure?', /* he-todo */
    'reg.regular': 'Yes, a map can', /* he-todo */
    'reg.not': 'No map can', /* he-todo */
    'reg.wrongRegular': 'Think again: try to tell rⁱ from rʲ (or similar voyages) with an ending. If that always works, no map can do it.', /* he-todo */
    'reg.wrongNot': 'Think again: a map only needs to remember a little here. Which few things?', /* he-todo */

    'reg.proveRegular': 'Prove it: write its parrot code.', /* he-todo */
    'reg.proveRegularWhy': 'Prove it: answer the questions.', /* he-todo */
    'reg.proveNot': 'Prove it: find endlessly many voyages that can all be told apart, every two of them. Then a map would need endlessly many islands.', /* he-todo */

    'merge.goal': 'מזגו איים שמתנהגים אותו דבר, עד שלא יישארו שני איים דומים.',
    'merge.pick': 'לחצו על שני איים במפה.',
    'merge.picked': 'נבחרו: {islands}',
    'merge.button': 'מזגו את השניים',
    'merge.same': '{a} ו־{b} מתנהגים אותו דבר בכל מסע, ולכן מוזגו.',
    'merge.diff': '{a} ו־{b} שונים. המסע {word} מוצא אוצר כשיוצאים מ{from}, אבל לא כשיוצאים מ{other}.',
    'merge.count': 'איים: {n}. הכי מעט שאפשר: {min}.',
    'merge.done': 'לא נשארו שני איים שמתנהגים אותו דבר: המפה קטנה ככל האפשר.',
    'merge.undo': '↷ בטלו',
    'merge.reset': 'התחילו מחדש',
    'merge.legend': 'לחצו על שני איים, ואז מזגו אותם. טבעות סגולות מקווקוות מסמנות את הבחירה.',
    'merge.tableTitle': 'The map as a table: does each island have treasure, and where does each parrot lead? The two islands you pick are highlighted: green where their rows agree, yellow where they lead to two islands that behave the same, red where they differ.', /* he-todo */
    'merge.thIsland': 'Island', /* he-todo */
    'merge.thTreasure': 'Treasure', /* he-todo */
    'merge.whyRows': 'Their rows match: {parts}. So every voyage does the same thing from {a} and from {b}.', /* he-todo */
    'merge.whyRowsLater': 'Their rows: {parts}. Those islands behave the same too, so every voyage still ends the same way from {a} and from {b}.', /* he-todo */
    'merge.whyTreasure': 'both have treasure', /* he-todo */
    'merge.whyNoTreasure': 'neither has treasure', /* he-todo */
    'merge.whySame': 'with {color} both go to {to}', /* he-todo */
    'merge.whyLost': 'with {color} both are lost at sea', /* he-todo */
    'merge.whyPair': 'with {color} they go to {x} and {y}, the two islands being merged', /* he-todo */
    'merge.whyLater': 'with {color} they go to {x} and {y}', /* he-todo */
    'refs.title': 'מפות לעיון',
    'refs.chart': 'מפה {n}',
    'refs.complement': 'המפה שצריך להפוך',
    'refs.clone': 'מפת השיבוטים',
    'labels.note': 'קראו לכל אי בשם של קבוצת איים ממפת השיבוטים, למשל {A,B} (לחצו על אי ושנו את שמו).',
    'impossible.goal': "לגלות אם מפה יכולה למצוא אוצר בדיוק כשיש כמה תוכים אדומים כמו כחולים (כל מספר).",
    'impossible.giveUp': '🏳 אף מפה לא יכולה לעשות את זה',
    'impossible.giveUpNote': 'בדקו קודם לפחות מפה אחת.',
    'impossible.solved': 'נכון: אף מפה לא יכולה. מפה זוכרת רק על איזה אי הספינה נמצאת, ולכן בין r, rr, rrr, … תמיד יש שני מספרים שונים שמסתיימים באותו מקום, ומשם היא מתייחסת ל־rⁱbⁱ ול־rʲbⁱ באותה דרך.',

    // ---- quest tasks (sail levels with goal.tasks)
    'task.label': "משימה {n} מתוך {total}:",
    'task.nonEmpty': "עכשיו מצאו מסע אחר שמגיע לאוצר, עם תוכי אחד לפחות.",
    'task.shortest': "עכשיו מצאו את המסע הקצר ביותר שמגיע לאוצר.",
    'task.emptyFirst': "אוצר, בלי תוכים בכלל! גם זה נחשב מסע (המילה הריקה, ε). עכשיו מצאו מסע אחר, עם תוכי אחד לפחות.",
    'task.longer': "זה מגיע לאוצר, אבל יש מסע קצר יותר.",
    'task.shortestEmpty': "בדיוק: בלי תוכים בכלל זה המסע הקצר מכולם. זו המילה הריקה, ε, באורך 0.",
    'task.shortestOk': "נכון: זה מסע קצר ביותר אל האוצר.",
    'task.emptyWin': "אוצר, בלי תוכים בכלל! גם זה נחשב מסע: המילה הריקה, ε.",
    'task.patternMiss': "That ends on treasure, but it isn't what this task asks for.", /* he-todo */
    'task.wonInstead': "That ends on treasure, but this task asks for a voyage that ends somewhere else.", /* he-todo */
    'task.done': "המשימה הושלמה!",
    'task.next': "למשימה הבאה",
    'task.allDone': "כל המשימות הושלמו: השלב הושלם!",

    // ---- island texts (the player's names and inside texts)
    'islandtext.edit': "שם האי",
    'islandtext.renameHint': "לחיצה ימנית על האי (או לחיצה ארוכה) משנה את שמו.",
    'islandtext.name': "שם (עד {max} תווים; אפשר גם קוד תוכים)",
    'islandtext.reset': "חזרה לברירת המחדל",
    'islandtext.done': "סיום",
    'task.labelAll': "תנו לאי שאין לו שם שם משלכם (מה שתרצו): לחיצה ימנית עליו, או לחיצה ארוכה.",
    'task.labelDone': "לכל אי יש שם. עכשיו המפה מספרת את הסיפור שלה.",
    'task.win': "הפליגו מסע שמסתיים על אוצר.",

    // ---------------------------------------------------------------- rules for the word
    'rules.title': 'כללים לתוכים',
    'rules.ok': '✓',
    'rules.no': '✗',

    // ---------------------------------------------------------------- spot the difference
    'differ.goal': 'מצאו מסע שמסתיים על אוצר במפה אחת אבל לא בשנייה.',
    'differ.chartA': 'מפה א',
    'differ.chartB': 'מפה ב',
    'differ.sail': 'הפליגו בשתי המפות',
    'differ.wordAria': 'התוכים למסע',
    'differ.result': '{chart}: {outcome}',
    'differ.legend': 'בשתי המפות אותם איים. הפליגו אותו מסע בשתיהן.',

    // ---------------------------------------------------------------- parrot code (regex) input
    'regex.aria': 'קוד תוכים',
    'regex.placeholder': 'למשל r(b∪g)*',
    'regex.reads': 'נקרא כך: ',
    'regex.op.∪': 'או (איחוד): החלק שלפני, או החלק שאחרי. אפשר גם להקליד |', /* he-todo */
    'regex.op.∩': 'וגם (חיתוך): מילים שמתאימות לשני החלקים. אפשר גם להקליד &', /* he-todo */
    'regex.op.ᶜ': "לא (משלים): כל המילים חוץ מאלה של החלק שלפניו. הוא נצמד חזק, כמו *: כתבו (…)ᶜ סביב חלק ארוך יותר. אפשר גם להקליד '", /* he-todo */
    'regex.op.*': 'כל מספר פעמים (גם אפס)',
    'regex.op.+': 'פעם אחת או יותר',
    'regex.op.?': 'פעם אחת או אף פעם',
    'regex.op.(': 'פתיחת קבוצה',
    'regex.op.)': 'סגירת קבוצה',
    'regex.op.ε': 'בלי תוכים בכלל (המילה הריקה)',
    'regex.op.back': 'מחיקת הסימן האחרון',
    'regex.op.clear': 'מחיקת הכול',
    'regex.tipHold': 'לחצו לחיצה ארוכה על כפתור כדי לראות מה הוא אומר.',

    'code.goal': 'כתבו את קוד התוכים של בדיוק המסעות שמסתיימים על אוצר.',
    'code.check': 'בדקו את הקוד שלי',
    'code.empty': 'כתבו קודם קוד תוכים. (כדי לומר „בלי תוכים בכלל”, השתמשו ב־ε.)',
    'code.onlyOps': 'This level allows only {ops} and brackets: no {symbol}.', /* he-todo */
    'code.sailCounter': 'הפליגו {word} על המפה',
    'code.compare': 'השוו על מסע',
    'code.compareExplain': 'הקלידו מסע כדי לראות מה המפה עושה איתו, והאם הקוד שלכם מתאים לו.',
    'code.compareSail': 'השוו',
    'code.compareAria': 'התוכים למסע ההשוואה',
    'code.mapSays': 'המפה: {outcome}',
    'code.codeMatches': 'הקוד שלכם מתאים למסע {word}.',
    'code.codeNoMatch': 'הקוד שלכם לא מתאים למסע {word}.',
    'code.codeInvalid': 'עדיין אי אפשר לקרוא את הקוד שלכם: {error}',
    'code.agree': 'הם מסכימים על המסע הזה.',
    'code.disagree': 'הם לא מסכימים על המסע הזה.',
    'code.legend': "זו המפה שצריך לתאר. לחיצה ימנית על אי (או לחיצה ארוכה) משנה את שמו, למשל לפי מה שהוא זוכר.",
    'code.clue': '{island}: {note}',
    'code.noClue': '{island}: אין רמז לאי הזה.',

    // ---------------------------------------------------------------- level checks (designer)
    'check.idOk': 'המזהה „{id}” פנוי.',
    'check.idBad': 'המזהה „{id}” יכול להכיל רק אותיות לטיניות קטנות, ספרות ומקפים, למשל my-level-2.',
    'check.idTaken': 'כבר יש שלב עם המזהה „{id}”. ייצוא השלב הזה יחליף אותו.',
    'check.mapOk': 'המפה עומדת בכללי {kind}.',
    'check.mapBad': 'מפה: {problem}',
    'check.noTitle': 'לשלב צריך כותרת.',
    'check.noIntro': 'לשלב צריך פתיח (הטקסט שמעל המפה).',
    'check.noHints': 'אין רמזים. לרוב השלבים יש שניים או שלושה.',
    'check.hints': 'נכתבו {n} רמזים.',
    'check.noNames': 'איים בלי שם: {ids}.',
    'check.typeBad': 'סוג שלב לא מוכר: „{type}”.',
    'check.ruleBad': 'כלל {n} אינו קוד תוכים תקין: {error}',
    'check.ruleNoHint': 'לכלל {n} אין ניסוח לשחקנים.',
    'check.sailWin': 'יש מסע שמנצח, למשל {word}.',
    'check.sailNoWin': 'אף מסע לא מגיע לאוצר במפה הזו.',
    'check.sailNoWinRules': 'אין מסע שגם מגיע לאוצר וגם עומד בכל הכללים.',
    'check.roundsBad': 'A round is broken: {problem}', /* he-todo */
    'check.questionsBad': 'Questions: {problem}', /* he-todo */
    'check.noQuestionText': 'A question or one of its options has no text.', /* he-todo */

    'check.noRoundText': 'Round {n} has no question text.', /* he-todo */
    'check.noRounds': 'הוסיפו לפחות מסע אחד לניחוש.',
    'check.roundBad': 'במסע „{word}” יש צבע תוכי שאין במפה הזו.',
    'check.roundsSame': 'כל המסעות מסתיימים באותה דרך ({outcome}). גוונו אותם.',
    'check.rounds': 'מסעות: {list}.',
    'check.noDescribe': 'למטרה צריך תיאור של שורה אחת לשחקנים.',
    'check.targetBad': 'קוד היעד לא תקין: {error}',
    'check.noAccept': 'רשמו לפחות מסע אחד שמוצא אוצר.',
    'check.listClash': 'המסע {word} מופיע גם כמוצא אוצר וגם כלא מוצא.',
    'check.noTarget': 'בחרו מה המפה צריכה לעשות: קוד תוכים, רשימות של מסעות, או „כמו פתרון הייחוס”.',
    'check.noSolution': 'אין פתרון ייחוס, ולכן המשחק לא יכול לוודא שאפשר לפתור את השלב.',
    'check.solutionRules': 'פתרון הייחוס שובר את כללי המפה: {problem}',
    'check.solutionFails': 'פתרון הייחוס לא עובר: {message}',
    'check.solutionStars': 'פתרון הייחוס עובר רק עם {stars} כוכבים: {message}',
    'check.solutionOk': 'פתרון הייחוס עובר עם ניקוד מלא.',
    'check.startPasses': 'מפת ההתחלה כבר עוברת: אין מה לעשות.',
    'check.fixedLost': 'פתרון הייחוס משנה חלק נעול של מפת ההתחלה (או את הנמל שלה).',
    'check.fixedKept': 'פתרון הייחוס שומר על כל החלקים הנעולים.',
    'check.noAnswer': 'כתבו את קוד התוכים של הייחוס.',
    'check.answerBad': 'קוד הייחוס לא תקין: {error}',
    'check.answerWrong': 'קוד הייחוס לא מתאים למפה: {message}',
    'check.answerOk': 'קוד הייחוס {regex} מתאים למפה (הגרסה של המנוע: {derived}).',
    'check.noOther': 'ציירו את מפה ב.',
    'check.otherBad': 'מפה ב: {problem}',
    'check.differSame': 'מפות א ו־ב מובילות לאוצר בדיוק באותם מסעות, כך שאין הבדל למצוא.',
    'check.differOk': 'המפות שונות, למשל במסע {word}.',
    'check.differSameOk': 'The maps lead to treasure on exactly the same voyages: “They are the same” is the answer.', /* he-todo */
    'check.mergeComplete': 'מפת מיזוג צריכה להיות DFA שלם: {problem}',
    'check.mergeDead': 'במפה יש אי שממנו אי אפשר להגיע לאוצר. הסירו אותו קודם.',
    'check.mergeMinimal': 'אין שני איים שמתנהגים אותו דבר, אז אין מה למזג.',
    'check.mergeOk': 'מיזוג יכול להקטין את המפה מ־{from} איים ל־{to}.',

    // ---------------------------------------------------------------- designer page
    'designer.type.impossible': "אתגר בלתי אפשרי",
    'designer.quest': "משימות (רשות): מה השחקנים עושים לפי הסדר",
    'designer.quest.none': "בלי משימות: רק לנצח",
    'designer.quest.parity': "ניצחון כלשהו; אחריו ניצחון לא ריק אם הראשון היה ε, ואחרת הניצחון הקצר ביותר",
    'designer.quest.name': "לתת שם לכל אי, ואז לנצח",
    'designer.quest.nonEmpty': "לנצח עם תוכי אחד לפחות",
    'designer.quest.shortest': "למצוא את המסע המנצח הקצר ביותר",
    'designer.target.and': "בדיוק המסעות ששתי מפות העיון (מפה 1 ומפה 2) מוצאות בהם אוצר (חיתוך)",
    'designer.target.or': "בדיוק המסעות שלפחות מפת עיון אחת מוצאת בהם אוצר (איחוד)",
    'designer.target.not': "בדיוק המסעות שמפה 1 לא מוצאת בהם אוצר (משלים)",
    'designer.target.subset': "המסעות של מפת השיבוטים, בציור מחדש לספינה אחת, עם איים בשמות של קבוצות כמו {A,B} (בניית תת־הקבוצות)",
    'designer.tabChart1': "מפה 1",
    'designer.tabChart2': "מפה 2",
    'designer.tabClone': "מפת השיבוטים",
    'designer.tabHelpChart': "מפת עיון שהשחקנים רואים מתחת לעורך; המטרה משלבת את מפות העיון.",
    'designer.tabHelpClone': "מפת השיבוטים (NFA) שהשחקנים מציירים מחדש לספינה אחת. בשמות הקבוצות משתמשים במזהי האיים שלה.",
    'designer.impossibleNote': "השחקנים מנסים לצייר מפה ל„כמה {a} כמו {b}” (שני צבעי התוכים הראשונים). כל מפה מנוצחת; מנצחים כשאומרים שאף מפה לא יכולה.",
    'designer.saveMine': "💾 שמירה בשלבים שלי",
    'designer.share': "🔗 קישור לשיתוף",
    'designer.saved': "„{title}” נשמר בשלבים שלכם.",
    'designer.mine': "השלבים שלי",
    'designer.gameLevels': "שלבים במשחק",
    'check.impossibleOk': "אתגר בלתי אפשרי עבור „כמה {a} כמו {b}”.",
    'check.impossibleLetters': "לאתגר הזה המפה צריכה לפחות שני צבעי תוכים.",
    'check.chartsBad': "מפת עיון שוברת את כללי המפה.",
    'designer.pageTitle': 'Arrrtomata · עורך השלבים',
    'designer.title': 'עורך השלבים',
    'designer.subtitle': 'ציירו שלב, כתבו את הטקסט שלו, בדקו אותו עם המנוע, נסו אותו במשחק, וייצאו אותו לקבצי המשחק.',
    'designer.backToGame': '→ חזרה למשחק',
    'designer.load': 'להתחיל מ',
    'designer.loadNew': 'שלב חדש וריק',
    'designer.check': 'בדיקת השלב',
    'designer.playtest': 'נסו במשחק ↗',
    'designer.export': 'ייצוא',
    'designer.tabMap': 'מפת השלב',
    'designer.tabSolution': 'פתרון ייחוס',
    'designer.tabOther': 'מפה ב',
    'designer.tabMapBuild': 'מפת התחלה',
    'designer.tabHelpMap': 'המפה שהשחקנים רואים (בשלב מפה: ממנה הם מתחילים).',
    'designer.tabHelpSolution': 'מפה שפותרת את השלב. הבדיקות מוכיחות שאפשר לפתור את השלב בניקוד מלא.',
    'designer.tabHelpOther': 'המפה השנייה לשלב „מצאו את ההבדל”.',
    'designer.basics': 'בסיס',
    'designer.id': 'מזהה השלב',
    'designer.chapter': 'פרק',
    'designer.type': 'סוג השלב',
    'designer.typeHelp.sail': 'The map is given; the player sends parrots and must end a voyage on treasure (optionally with rules or tasks).', /* he-todo */
    'designer.typeHelp.predict': 'The map and the voyages are given; the player predicts how each voyage ends, or where the clones are.', /* he-todo */
    'designer.typeHelp.build': 'The player draws a map for a language, given as parrot code or as lists of winning and losing voyages.', /* he-todo */
    'designer.typeHelp.regex': 'The map is given; the player writes parrot code for exactly its winning voyages.', /* he-todo */
    'designer.typeHelp.differ': 'Two maps are given; the player finds a voyage that wins on one and not on the other.', /* he-todo */
    'designer.typeHelp.merge': 'The player merges islands that behave the same, down to the smallest map.', /* he-todo */
    'designer.typeHelp.impossible': 'The player tries to draw a map for a treasure no map can find, then says so.', /* he-todo */

    'designer.type.sail': 'הפלגה על המפה',
    'designer.type.predict': 'ניחוש המסע',
    'designer.type.build': 'ציור המפה',
    'designer.type.regex': 'כתיבת קוד התוכים',
    'designer.type.differ': 'מצאו את ההבדל',
    'designer.type.merge': 'מיזוג איים',
    'designer.kind': 'כללים',
    'designer.complete': '{kind} חייב להיות שלם (כל צבע מכל אי)',
    'designer.colors': 'צבעי התוכים',
    'designer.text': 'טקסט',
    'designer.titleLabel': 'כותרת',
    'designer.introLabel': 'פתיח (מופיע מעל המפה)',
    'designer.hintsLabel': 'רמזים, אחד בכל שורה (נחשפים אחד אחרי השני)',
    'designer.goal': 'מטרה',
    'designer.rules': 'כללים למילה (רשות): קוד תוכים שהמילה חייבת להתאים לו, והניסוח שלו לשחקנים',
    'designer.rulePattern': 'קוד, למשל (r∪b)(r∪b)(r∪b)',
    'designer.ruleWording': 'ניסוח, למשל בדיוק 3 תוכים',
    'designer.addRule': '+ הוספת כלל',
    'designer.remove': 'הסרה',
    'designer.rounds': 'מסעות לניחוש, מופרדים בפסיקים (ε = בלי תוכים)',
    'designer.ask': 'השחקנים מנחשים',
    'designer.ask.outcome': 'איך המסע מסתיים',
    'designer.ask.fleet': 'איפה הספינות מסיימות (שלבי שיבוטים)',
    'designer.describe': 'מטרה בשורה אחת לשחקנים',
    'designer.target': 'המפה צריכה להוביל לאוצר ב',
    'designer.target.regex': 'בדיוק המסעות של קוד התוכים הזה',
    'designer.target.lists': 'המסעות האלה, ואף אחד מאלה',
    'designer.target.solution': 'בדיוק המסעות שבהם פתרון הייחוס מוצא אוצר',
    'designer.targetRegex': 'קוד תוכים',
    'designer.accept': 'מסעות שמוצאים אוצר (פסיקים)',
    'designer.reject': 'מסעות שלא (פסיקים)',
    'designer.showRegex': 'להראות את הקוד לשחקנים (שלב מקוד למפה)',
    'designer.classicOps': 'Classic code only: ∪, *, ε and brackets (no ∩, ᶜ, + or ?)', /* he-todo */
    'designer.par': 'יעד לניקוד מלא (רשות; אחרת ה־DFA הקטן ביותר)',
    'designer.parIslands': 'איים',
    'designer.parRoutes': 'נתיבים',
    'designer.answer': 'קוד תוכים לייחוס (כל תשובה שקולה מנצחת)',
    'designer.noGoalFields': 'אין עוד מה להגדיר בסוג הזה: הכול נמצא על המפה.',
    'designer.type.lesson': 'Lesson', /* he-todo */
    'designer.typeHelp.lesson': 'Short steps of explanation, each followed by one question. Write them under Questions; a question can show the level map, a second map, or both.', /* he-todo */
    'designer.lessonNote': 'A lesson is its steps and questions: write them under Questions below.', /* he-todo */
    'designer.goalLine': 'Goal line (optional): what to do in this level, shown above the panel', /* he-todo */
    'designer.tabHelpQuestionMap': 'A map that a question shows or asks about.', /* he-todo */
    'designer.questions': 'Questions', /* he-todo */
    'designer.questionsHelp': 'Asked after the level is won, before the debrief. Ask only what the task itself doesn’t.', /* he-todo */
    'designer.questionsHelpLesson': 'Each step of the lesson: its text, then one question about it.', /* he-todo */
    'designer.q.add': '+ Add a question', /* he-todo */
    'designer.q.title': 'Question {n}: {type}', /* he-todo */
    'designer.q.up': 'Move question {n} up', /* he-todo */
    'designer.q.down': 'Move question {n} down', /* he-todo */
    'designer.q.type.choose': 'Choose one', /* he-todo */
    'designer.q.type.pick': 'Pick all that apply', /* he-todo */
    'designer.q.type.number': 'A number', /* he-todo */
    'designer.q.type.voyage': 'Give a voyage', /* he-todo */
    'designer.q.type.point': 'Point at the map', /* he-todo */
    'designer.q.type.order': 'Put the steps in order', /* he-todo */
    'designer.q.type.match': 'Match pairs', /* he-todo */
    'designer.q.step': 'Step: the explanation before the question (a blank line starts a new paragraph)', /* he-todo */
    'designer.q.text': 'Question', /* he-todo */
    'designer.q.why': 'Why (optional): shown after the right answer', /* he-todo */
    'designer.q.options': 'Options, one per line', /* he-todo */
    'designer.q.math': 'Math: shown exactly as written, left to right, not translated', /* he-todo */
    'designer.q.rightOne': 'The right option:', /* he-todo */
    'designer.q.rightMany': 'Every right answer:', /* he-todo */
    'designer.q.answerNumber': 'The answer (a whole number)', /* he-todo */
    'designer.q.steps': 'Steps in the right order, one per line (players see them shuffled)', /* he-todo */
    'designer.q.left': 'Left items, one per line', /* he-todo */
    'designer.q.rightItems': 'Right items, one per line (an item may be the partner of several left items)', /* he-todo */
    'designer.q.pairs': 'The partner of each left item:', /* he-todo */
    'designer.q.want': 'The voyage must meet every condition:', /* he-todo */
    'designer.q.inCode': 'Parrot code', /* he-todo */
    'designer.q.codePlaceholder': 'e.g. (r∪b)*rb', /* he-todo */
    'designer.q.setWrong': 'Optional: what a voyage outside it gets wrong', /* he-todo */
    'designer.q.want.wins': 'wins', /* he-todo */
    'designer.q.want.loses': 'doesn’t win', /* he-todo */
    'designer.q.want.ends': 'ends on the island', /* he-todo */
    'designer.q.want.treasure': 'ends on treasure', /* he-todo */
    'designer.q.want.stranded': 'ends afloat, without treasure', /* he-todo */
    'designer.q.want.lost': 'is lost at sea', /* he-todo */
    'designer.q.addCondition': '+ Add a condition', /* he-todo */
    'designer.q.shortest': 'It must be a shortest such voyage', /* he-todo */
    'designer.q.what': 'Players click', /* he-todo */
    'designer.q.what.island': 'an island', /* he-todo */
    'designer.q.what.route': 'a route', /* he-todo */
    'designer.q.onMap': 'On', /* he-todo */
    'designer.q.from': 'The right answer is', /* he-todo */
    'designer.q.from.answers': 'any of the islands checked below', /* he-todo */
    'designer.q.from.endOf': 'the island where a voyage ends', /* he-todo */
    'designer.q.endOf': 'The voyage (ε for no parrots)', /* he-todo */
    'designer.q.show': 'Show above the question', /* he-todo */
    'designer.q.showNone': 'no map', /* he-todo */
    'designer.q.showTwo': 'two maps side by side', /* he-todo */
    'designer.q.caption': 'Caption', /* he-todo */
    'designer.q.showOwn': 'maps of its own (from your saved maps)', /* he-todo */
    'designer.q.ownHelp': 'Pick saved maps (💾 Save as a map, under the chart) and give each a short name; several are drawn in a grid.', /* he-todo */
    'designer.q.ownNone': 'No saved maps yet: draw one on the chart, select it and press 💾 Save as a map.', /* he-todo */
    'designer.q.ownName': 'Name, e.g. N1', /* he-todo */
    'designer.q.ownPick': 'Choose a saved map', /* he-todo */
    'designer.q.ownAdd': '+ Add a map', /* he-todo */
    'designer.q.preview': '👁 Preview', /* he-todo */
    'designer.q.previewDone': 'Answered right: this is what players will see.', /* he-todo */
    'designer.q.previewProblems': 'Fix this first:', /* he-todo */
    'designer.island': 'אי {id}',
    'designer.islandClue': 'רמז (מוצג לשחקנים)',
    'designer.islandLocked': 'נעול: השחקנים לא יכולים לשנות אותו (שלבי מפה)',
    'designer.checks': 'בדיקות',
    'designer.checksNone': 'לחצו על „בדיקת השלב” כדי להריץ את הבדיקות.',
    'designer.checksPass': 'מוכן: אין שגיאות.',
    'designer.checksFail': 'תקנו את השגיאות (✗) לפני הייצוא.',
    'designer.exportTitle': 'ייצוא',
    'designer.exportHelp': 'הדביקו כל קטע בקובץ ששמו מופיע בשורה הראשונה שלו, ואז הריצו את הבדיקות (tests.html או node arrrtomata/tests.js).',
    'designer.copy': 'העתקה',
    'designer.copied': 'הועתק!',
    'designer.download': 'הורדת הטיוטה (‎.json)',
    'designer.exportBlocked': 'בשלב יש שגיאות. תקנו אותן קודם (ראו „בדיקות”).',
    'designer.chapterNote': 'chapters.js: הוסיפו את „{id}” לשלבים של הפרק „{chapter}”.',
    'designer.newConfirm': 'להתחיל שלב חדש וריק? הטיוטה הנוכחית תוחלף.',
    'designer.playtestChapter': 'ניסיון',

    // ---------------------------------------------------------------- designer tools
    'tools.summary': 'כלי מעצבים',
    'tools.designer': 'פתחו את עורך השלבים ←',
    'tools.chart': 'מפה',
    'tools.notChart': 'עדיין לא מפה שלמה (צריך אי נמל).',
    'tools.kind': 'סוג',
    'tools.det': 'דטרמיניסטי',
    'tools.nondet': 'לא דטרמיניסטי',
    'tools.partial': 'חלקי ({n} נתיבים חסרים: אבדה בים)',
    'tools.complete': 'שלם',
    'tools.required': 'השלב דורש מפה שלמה',
    'tools.problems': 'בעיות: {list}',
    'tools.regex': 'המילים שמגיעות לאוצר (ביטוי רגולרי)',
    'tools.size': 'גודל',
    'tools.sizeText': '{islands}, {routes}. ה־DFA הקטן ביותר: {minIslands}, {minRoutes}.',
    'tools.words': 'המילים המנצחות הקצרות ביותר',
    'tools.none': 'אין',

    // ---------------------------------------------------------------- engine: map rules
    'validate.badColor': '„{c}” לא יכול להיות צבע תוכי: השתמשו באות או בספרה אחת.',
    'validate.colorTwice': 'צבע התוכי „{c}” מופיע פעמיים.',
    'validate.noIslands': 'אין איים במפה.',
    'validate.sameId': 'לשני איים יש אותו מזהה „{id}”.',
    'validate.noHarbor': 'למפה צריך נמל התחלה.',
    'validate.badStart': 'נמל ההתחלה „{id}” הוא לא אי במפה.',
    'validate.routeFrom': 'נתיב יוצא מ„{id}”, שהוא לא אי.',
    'validate.routeTo': 'נתיב מגיע אל „{id}”, שהוא לא אי.',
    'validate.currentInDfa': 'זרם ים זורם מ{from} אל {to}, אבל במפת DFA אין זרמים.', /* he-todo: wording changed in English (no DFA before chapter 3) */
    'validate.unknownColor': 'לנתיב {from} ← {to} יש צבע „{c}”, שאין לאף תוכי.',
    'validate.twoRoutes': 'לאי {island} יש {n} נתיבים בצבע {color}. ב־DFA לכל אי יש לכל היותר נתיב אחד מכל צבע.', /* he-todo: wording changed in English (no DFA before chapter 3) */
    'validate.missingRoute': 'לאי {island} אין נתיב {color}. במפה הזו לכל אי צריך נתיב מכל צבע.',

    // ---------------------------------------------------------------- engine: chart editor
    'editor.noIsland': 'אין אי כזה.',
    'editor.fixedRemove': '{island} הוא חלק מהמפה הנתונה ואי אפשר להסיר אותו.',
    'editor.harborRemove': 'זה נמל ההתחלה. הפכו קודם אי אחר לנמל.',
    'editor.pasteSkipped': 'Pasted. {n} route(s) were left out: this map can’t hold them (a DFA has no sea currents and one route of each color from an island).', /* he-todo */
    'editor.fixedHarbor': 'הנמל הוא חלק מהמפה הנתונה: המסע מתחיל על {island}.',
    'editor.routeEnds': 'נתיבים עוברים בין איים.',
    'editor.noCurrentDfa': 'במפת DFA אין זרמי ים: כל צעד צריך תוכי.', /* he-todo: wording changed in English (no DFA before chapter 3) */
    'editor.noParrot': 'אין תוכי בצבע „{c}”.',
    'editor.duplicate': 'הנתיב הזה כבר נמצא במפה.',
    'editor.fixedSameColor': 'לאי {island} כבר יש נתיב {color} נתון, ובאי של DFA יש רק נתיב אחד מכל צבע.', /* he-todo: wording changed in English (no DFA before chapter 3) */
    'editor.replaced': 'לאי ב־DFA יש נתיב אחד מכל צבע, ולכן הנתיב ה{color} הישן מ{from} אל {to} הוחלף.', /* he-todo: wording changed in English (no DFA before chapter 3) */
    'editor.noRoute': 'אין נתיב כזה.',
    'editor.fixedRoute': 'הנתיב הזה הוא חלק מהמפה הנתונה.',

    // ---------------------------------------------------------------- engine: goals
    'goal.sail.badPattern': 'התוכים האלה שוברים את הכלל של השלב.',
    'goal.sail.badPatternHint': 'התוכים האלה שוברים את הכלל של השלב: {hint}.',
    'goal.sail.treasure': 'אוצר! המסע הסתיים על אי עם אוצר.',
    'goal.sail.stranded': 'המסע הסתיים על אי בלי אוצר.',
    'goal.sail.lost': 'כל הספינות אבדו בים.',
    'goal.differ.found': 'מצאתם! במסע הזה רק מפה אחת מובילה לאוצר.',
    'goal.differ.same': 'שתי המפות מסכימות על המסע הזה. המשיכו לחפש.',
    'goal.impossible.sunk': 'בשום מקום (כל הספינות טבעו)',
    'goal.impossible.pigeonhole': 'המפה שלכם צודקת בכל מסע של עד 8 תוכים, אבל שימו לב: אחרי {i} אדומים ואחרי {j} אדומים, הספינה שלכם נמצאת באותו מקום ({where}). משם אותם כחולים מובילים לאותו סוף, ולכן המפה מתייחסת ל־{inL} ול־{notInL} באותה דרך. רק באחד מהם יש כמה אדומים כמו כחולים. {verdict}',
    'goal.build.shouldAccept': 'עם {word} הספינה צריכה להגיע לאוצר, אבל היא לא מגיעה.',
    'goal.build.shouldReject': 'עם {word} הספינה לא אמורה להגיע לאוצר, אבל היא מגיעה.',
    'goal.build.listOk': 'כל מילה ברשימה מתנהגת כמו שצריך.',
    'goal.build.correct': 'נכון!',
    'goal.build.perfect': '{correct} מפה מושלמת: בלי איים או נתיבים מיותרים.',
    'goal.build.better': '{correct} אפשר לעשות את זה עם {islands} ו{routes}{note}.',
    'goal.build.sinkNote': ', כולל התיבה של דייווי ג׳ונס',
    'goal.regex.ok': 'קוד התוכים שלכם מתאר בדיוק את המסעות שמגיעים לאוצר.',
    'goal.regex.extra': 'הקוד שלכם מתאים למסע {word}, אבל המסע הזה לא מסתיים על אוצר.',
    'goal.regex.missing': 'המסע {word} מסתיים על אוצר, אבל הקוד שלכם לא מתאים לו.',

    // ---------------------------------------------------------------- engine: regex
    'regex.at': '{msg} (בתו {pos})',
    'regex.missingParen': "חסר ')'",
    'regex.needsBefore': "לפני '{c}' צריך לבוא משהו",
    'regex.notColorOnMap': "'{c}' הוא לא צבע תוכי במפה הזו (הצבעים: {colors})",
    'regex.notColor': "'{c}' הוא לא צבע תוכי",
    'regex.unexpected': "'{c}' לא צפוי כאן",

    'sink.name': 'התיבה של דייווי ג׳ונס',

    // ================================================================ DRAFT STORY: chapters
    'chapter.harbor-gate.title': 'Welcome Aboard', /* he-todo */
    'chapter.harbor-gate.story': 'Captain Ada is about to set sail. Before the first voyage: the story, how the game works, and the computer science behind it.', /* he-todo */

    'chapter.parrot-words.title': 'The Parrots’ Words', /* he-todo */
    'chapter.parrot-words.story': 'Ada’s parrots squawk colors, one after another. Before reading any map, the crew writes down what the parrots say, and argues about which voyages are lucky.', /* he-todo */
    'quiz.parrot-words.q.0': 'Σ = {r, b}. How many different words of length 3 are there?', /* he-todo */
    'quiz.parrot-words.q.0.why': 'Each of the 3 places is r or b: 2 · 2 · 2 = 8 (rrr, rrb, rbr, rbb, brr, brb, bbr, bbb).', /* he-todo */
    'quiz.parrot-words.q.1': 'L = {w : the number of r’s in w is even}. Which of these words are in L?', /* he-todo */
    'quiz.parrot-words.q.1.why': 'ε and b have no r’s at all, and 0 is even. rbr has 2 r’s. rrr has 3 and brb has 1.', /* he-todo */
    'quiz.parrot-words.q.2': 'Which of these is true?', /* he-todo */
    'quiz.parrot-words.q.2.option.0': '∅ and {ε} are the same language', /* he-todo */
    'quiz.parrot-words.q.2.option.1': '{ε} has exactly one word', /* he-todo */
    'quiz.parrot-words.q.2.option.2': 'ε has length 1', /* he-todo */
    'quiz.parrot-words.q.2.option.3': 'ε is not a word over {r, b}', /* he-todo */
    'quiz.parrot-words.q.2.why': '{ε} holds one word, the empty word; ∅ holds none. ε has length 0, and it is a word over every alphabet.', /* he-todo */
    'quiz.parrot-words.q.3': 'Σ = {r, b} and L = {w : w starts with r}. Which of these words are in the complement Lᶜ?', /* he-todo */
    'quiz.parrot-words.q.3.why': 'Lᶜ is every word over {r, b} that doesn’t start with r: ε (it starts with nothing), b and br. g is not a word over {r, b}, so it is in neither L nor Lᶜ.', /* he-todo */
    'quiz.parrot-words.q.4': 'L = {ε, r} and K = {r, rr}. How many words are in LK?', /* he-todo */
    'quiz.parrot-words.q.4.why': 'LK = {r, rr, rr, rrr} = {r, rr, rrr}. rr is made in two ways (ε · rr and r · r), but it is one word, so LK has 3 words.', /* he-todo */
    'quiz.parrot-words.q.5': 'L = {w : w starts with r} and K = {w : w ends with rb}. Make a word of length 4 that is in L ∩ K, with the parrot buttons.', /* he-todo */
    'quiz.parrot-words.q.5.why': 'A word of L ∩ K starts with r and ends with rb. With length 4 that leaves one free place: rrrb or rbrb.', /* he-todo */
    'quiz.parrot-words.q.6': 'L = {r, rb}. Which of these words is not in L*?', /* he-todo */
    'quiz.parrot-words.q.6.why': 'ε is in every L*. rrb = r · rb and rbr = rb · r. Every word of L starts with r, so a word of L* can’t start with b: brr is not in L*.', /* he-todo */
    'quiz.parrot-words.q.7': 'Match each language to its words.', /* he-todo */
    'quiz.parrot-words.q.7.right.0': 'only rb', /* he-todo */
    'quiz.parrot-words.q.7.right.1': 'only ε', /* he-todo */
    'quiz.parrot-words.q.7.right.2': 'rr, rb, br and bb', /* he-todo */
    'quiz.parrot-words.q.7.right.3': 'ε, r, rr, rrr, …: any number of r’s', /* he-todo */
    'quiz.parrot-words.q.7.why': '∅* = {ε}: zero words in a row. {r}* is any number of r’s, none included. {r, b}² is every word of length 2. {ε}{rb} = {rb}, because εw = w.', /* he-todo */

    'chapter.first-voyages.title': 'מסעות ראשונים',
    'chapter.first-voyages.story': 'הקפטנית עדה ירשה זה עתה ספינה קטנה וצוות של תוכים. התוכים לא יודעים לדבר. הם רק צורחים צבעים. המפות הישנות מספרות שאת האוצר של הימים האלה מוצאים כשהולכים אחרי התוכים, ושחופרים רק במקום שבו המסע נגמר.',
    'quiz.first-voyages.q.0': 'Click the island where the voyage rbbr ends on this map.', /* he-todo */
    'quiz.first-voyages.q.0.why': 'A →r B →b A →b A →r B: δ*(A, rbbr) = B.', /* he-todo */
    'quiz.first-voyages.q.1': 'Give the shortest voyage that wins on this map.', /* he-todo */
    'quiz.first-voyages.q.1.why': 'The treasure is on C, and C is two red routes away from the start: rr. No voyage of length 0 or 1 gets there.', /* he-todo */
    'quiz.first-voyages.q.2': 'On a map, the starting island has no treasure. What can you say about ε, the voyage with no parrots?', /* he-todo */
    'quiz.first-voyages.q.2.option.0': 'ε loses on this map', /* he-todo */
    'quiz.first-voyages.q.2.option.1': 'ε wins on this map', /* he-todo */
    'quiz.first-voyages.q.2.option.2': 'It depends on the routes', /* he-todo */
    'quiz.first-voyages.q.2.option.3': 'ε is not a voyage', /* he-todo */
    'quiz.first-voyages.q.2.why': 'With no parrots the ship never leaves the starting island. ε wins exactly when the starting island has treasure: ε ∈ L(M) ⇔ q₀ ∈ F.', /* he-todo */
    'quiz.first-voyages.q.3': 'A complete map has 3 islands and the parrot colors {r, b}. How many routes does it have?', /* he-todo */
    'quiz.first-voyages.q.3.why': 'A complete DFA has exactly one route of each color from each island: 3 · 2 = 6, that is |Q| · |Σ|.', /* he-todo */
    'quiz.first-voyages.q.4': 'This map is partial. Which of these voyages are lost at sea?', /* he-todo */
    'quiz.first-voyages.q.4.why': 'b is lost at once: A has no blue route. rrr reaches C, and C has no red route. The others never meet a missing route.', /* he-todo */
    'quiz.first-voyages.q.5': 'This map is partial. Draw a complete map that wins exactly the same voyages.', /* he-todo */
    'quiz.first-voyages.q.5.why': 'Add one island with no treasure, a sink: every missing route leads to it, and both its routes loop back to it. The voyages that used to be lost at sea now end on the sink, so they still lose.', /* he-todo */
    'quiz.first-voyages.q.6': 'This map is a DFA M = (Q, Σ, δ, q₀, F). Match each part to what it is here.', /* he-todo */
    'quiz.first-voyages.q.6.right.0': '{r, b}', /* he-todo */
    'quiz.first-voyages.q.6.right.1': 'A', /* he-todo */
    'quiz.first-voyages.q.6.right.2': '{C}', /* he-todo */
    'quiz.first-voyages.q.6.right.3': '{A, B, C}', /* he-todo */
    'quiz.first-voyages.q.6.right.4': 'the routes of the map', /* he-todo */
    'quiz.first-voyages.q.6.why': 'Q is the set of islands, Σ the parrot colors, δ the routes (δ(q, σ) is where the σ route from q leads), q₀ the starting island, and F the treasure islands.', /* he-todo */
    'quiz.first-voyages.q.7': 'Give a voyage of length 3 that ends on island B.', /* he-todo */
    'quiz.first-voyages.q.7.why': 'For example bbr: A →b A →b A →r B. rbr and rrb end on B too.', /* he-todo */

    'chapter.drawing-charts.title': 'מציירים מפות אוצר',
    'chapter.drawing-charts.story': 'סערה הרטיבה את המפות של עדה, אבל היא זוכרת אילו מסעות מצאו אוצר. עכשיו היא צריכה לצייר מפות חדשות שמובילות לאוצר בדיוק במסעות הנכונים. הנייר יקר, אז כמה שפחות איים ונתיבים, כך טוב יותר.',
    'quiz.drawing-charts.q.0': 'Draw a DFA over {r, b} for the voyages whose number of r’s is divisible by 3.', /* he-todo */
    'quiz.drawing-charts.q.0.why': 'Three islands: the number of r’s so far is 0, 1 or 2 more than a multiple of 3. Red moves one island on (2 back to 0), blue stays. The start is 0, and so is the treasure.', /* he-todo */
    'quiz.drawing-charts.q.1': 'Draw a DFA over {r, b} for the voyages in which every r is followed straight away by b.', /* he-todo */
    'quiz.drawing-charts.q.1.why': 'Two islands are enough: “fine so far” (the start, with treasure) and “owe a b” (just read an r). Blue from “owe a b” goes back to “fine”; red from it has no route, so the voyage is lost (or goes to a sink).', /* he-todo */
    'quiz.drawing-charts.q.2': 'Draw a DFA over {r, b} for the voyages that contain rr.', /* he-todo */
    'quiz.drawing-charts.q.2.why': 'Three islands: no r just read, one r just read, and rr found. Once rr is found, every route stays there, with the treasure.', /* he-todo */
    'quiz.drawing-charts.q.3': 'This map wins the voyages that end with rb, but its treasure isn’t marked. Click the island that should have the treasure.', /* he-todo */
    'quiz.drawing-charts.q.3.why': 'Sail rb from the start: it ends on that island, and so does every voyage ending with rb (after …rb the map always lands there).', /* he-todo */
    'quiz.drawing-charts.q.4': 'This map wins the voyages that end with rb, but the red route that leaves the treasure island is missing. Click the island where it should lead.', /* he-todo */
    'quiz.drawing-charts.q.4.why': 'A voyage that ends with rb and then gets a red parrot now ends with r: it goes where r goes from the start, the island that rr and br also end on.', /* he-todo */
    'quiz.drawing-charts.q.5': 'This map wins the voyages with an odd number of b’s, but it has no starting island. Click the island the voyage should start on.', /* he-todo */
    'quiz.drawing-charts.q.5.why': 'ε has no b’s, and 0 is even: ε must lose, so the start is the island without treasure.', /* he-todo */
    'quiz.drawing-charts.q.6': 'Draw a DFA over {r, b} for the voyages of even length that end with b.', /* he-todo */
    'quiz.drawing-charts.q.6.why': 'Follow two things at once: the length so far is even or odd, and the last parrot was b or not. The treasure goes where both hold. Three islands are enough, since an odd length doesn’t care about the last parrot.', /* he-todo */
    'quiz.drawing-charts.q.7': 'Which voyages does this map win?', /* he-todo */
    'quiz.drawing-charts.q.7.option.0': 'The voyages that end with rb', /* he-todo */
    'quiz.drawing-charts.q.7.option.1': 'The voyages that contain rb', /* he-todo */
    'quiz.drawing-charts.q.7.option.2': 'The voyages that start with rb', /* he-todo */
    'quiz.drawing-charts.q.7.option.3': 'The voyages with an even number of rb’s', /* he-todo */
    'quiz.drawing-charts.q.7.why': 'Once a voyage reaches the treasure island, both routes stay there: after rb appears, nothing can lose any more. So it wins every voyage that contains rb, like rbr, which doesn’t end with rb.', /* he-todo */
    'level.design-lesson.title': 'What Each Island Represents', /* he-todo */
    'level.design-lesson.island.A': '', /* he-todo */
    'level.design-lesson.island.C': '', /* he-todo */
    'level.design-lesson.island.D': '', /* he-todo */
    'level.design-lesson.goal': 'Learn how to design a map: read each step and answer its question.', /* he-todo */
    'level.design-lesson.step.0': [ /* he-todo */
      'A DFA can’t store the voyage it has read: all it has is the island the ship is on. So each state represents one fact about the voyage so far: a sentence P(q) that is true whenever the ship is on q.',
      'On this map the treasure is found exactly when the first parrot is red. Its three islands represent “no parrots yet”, “the first parrot was red” and “the first parrot was blue”.',
      'You can write that fact on an island as its name: right-click it, or press and hold. Names are notes for you: the game never checks them.',
    ],
    'level.design-lesson.q.0': 'Click the island that represents: the first parrot was blue.', /* he-todo */
    'level.design-lesson.q.0.why': 'Blue from the starting island leads there, and every later parrot keeps the ship there: once the first parrot was blue, that stays true.', /* he-todo */
    'level.design-lesson.step.1': [ /* he-todo */
      'To design a map for a set of voyages L:',
      '1. Ask: what must the map know about the voyage so far, to decide whether it is in L?',
      '2. Draw one island for each possible answer.',
      '3. Routes: for each island and color, ask “if this was true and this parrot squawks, what is true now?”',
      '4. The starting island is the answer for the empty voyage ε. Treasure goes on the islands whose answer means “in L”.',
    ],
    'level.design-lesson.q.1': 'L is the set of voyages with at least one blue parrot. What must a map for L represent?', /* he-todo */
    'level.design-lesson.q.1.option.0': 'Whether a blue parrot has appeared yet.', /* he-todo */
    'level.design-lesson.q.1.option.1': 'How many blue parrots there have been.', /* he-todo */
    'level.design-lesson.q.1.option.2': 'What the last parrot was.', /* he-todo */
    'level.design-lesson.q.1.option.3': 'The whole voyage so far.', /* he-todo */
    'level.design-lesson.q.1.why': 'Two islands are enough: “no blue yet” (the starting island) and “a blue has appeared” (treasure, and every route stays there). Counting the blues would need an island for every number, and the answer doesn’t depend on it.', /* he-todo */
    'level.design-lesson.hints': [ /* he-todo */
      'Step 1: where does a blue first parrot send the ship? Where do the parrots after it send it?',
      'Step 2: what do you need to know at the end, and nothing more?',
    ],

    'chapter.cloning-machine.title': 'מכונת השכפול',
    'chapter.cloning-machine.story': 'באיי המראה עדה מוצאת מכונה מוזרה מתחת לסיפון. כשלאי יש שני נתיבים באותו צבע, המכונה מפצלת את הספינה וכל שיבוט הולך בנתיב אחר. יש שיבוטים שטובעים, ויש שנסחפים בזרמי הים. אם שיבוט כלשהו מסיים על אוצר, המסע מנצח.',
    'level.clones-lesson.title': 'Clones', /* he-todo */
    'level.clones-lesson.island.A': '', /* he-todo */
    'level.clones-lesson.island.B': '', /* he-todo */
    'level.clones-lesson.island.C': '', /* he-todo */
    'level.clones-lesson.goal': 'Learn how a map with clones works: read the step and answer its question.', /* he-todo */
    'level.clones-lesson.step.0': [ /* he-todo */
      'On the maps so far, every island had at most one route of each color. Now an island may have several routes of one color. When a parrot of that color squawks, the ship splits: one clone follows each route. A clone with no route of the color sinks, and clones that land on the same island merge into one.',
      'So after each parrot there is a fleet of clones: the set of islands the ship could be on. A map like this is an NFA, a nondeterministic finite automaton, and the fleet is a set of states.',
      'The voyage wins if at least one clone ends on treasure. The other clones don’t matter.',
    ],
    'level.clones-lesson.q.0': 'Give a voyage that wins on this map.', /* he-todo */
    'level.clones-lesson.q.0.why': 'Any voyage that ends with rb wins: a clone reaches the treasure island, while another clone is still waiting on the starting island. One clone on treasure is enough.', /* he-todo */
    'level.clones-lesson.hints': [ /* he-todo */
      'The starting island keeps a clone there whatever the parrots say.',
      'A red parrot on the starting island also sends a clone toward the treasure. What must come next?',
    ],
    'level.currents-lesson.title': 'How Currents Work', /* he-todo */
    'level.currents-lesson.island.A': '', /* he-todo */
    'level.currents-lesson.island.B': '', /* he-todo */
    'level.currents-lesson.island.C': '', /* he-todo */
    'level.currents-lesson.goal': 'Learn how sea currents move the clones: read the step and answer its question.', /* he-todo */
    'level.currents-lesson.step.0': [ /* he-todo */
      'A sea current is a grey route with no color. Whenever a clone is on an island with a current, a clone is carried along the current at once, without any parrot, and a clone also stays where it was.',
      'Currents act from the very start, before any parrot, and one current can lead to another: the clones follow them all. In CS terms a current is an ε-transition, and adding everything the currents reach is the ε-closure.',
    ],
    'level.currents-lesson.q.0': 'Give the shortest voyage that wins on this map.', /* he-todo */
    'level.currents-lesson.q.0.why': 'The empty voyage ε: before any parrot, the two currents carry a clone from the starting island all the way to the treasure.', /* he-todo */
    'level.currents-lesson.hints': [ /* he-todo */
      'Where are the clones before the first parrot?',
      'Follow the currents from the starting island, one after the other.',
    ],

    'chapter.gluing-maps.title': 'Gluing Maps', /* he-todo */
    'chapter.gluing-maps.story': 'Ada finds a new use for sea currents: gluing small maps into bigger ones. One voyage after another, or again and again.', /* he-todo */
    'level.glue-lesson.title': 'Gluing with Currents', /* he-todo */
    'level.glue-lesson.goal': 'Learn how sea currents glue maps together: read each step and answer its question.', /* he-todo */
    'level.glue-lesson.island.A': 'Start of L', /* he-todo */
    'level.glue-lesson.island.B': 'End of L', /* he-todo */
    'level.glue-lesson.island.C': 'Start of K', /* he-todo */
    'level.glue-lesson.island.D': 'End of K', /* he-todo */
    'level.glue-lesson.step.0': [ /* he-todo */
      'A sea current carries a clone from one map to another without any parrot. So currents can glue small maps into bigger ones.',
      'Each box holds a map: one for L = {r}, one for K = {b}. A current leads from the end of L to the start of K, and the end of L no longer has treasure.',
    ],
    'level.glue-lesson.q.0': 'Pick every voyage that wins on this map.', /* he-todo */
    'level.glue-lesson.q.0.why': 'Only rb: a voyage of L, then a voyage of K. The voyage r stops at the end of L, which has no treasure now. The glued map is a map for LK.', /* he-todo */
    'level.glue-lesson.step.1': 'Now imagine any other map in box L, and any other map in box K. Would the same gluing still work?', /* he-todo */
    'level.glue-lesson.q.1': 'To glue a map after another one, what must you know about each map?', /* he-todo */
    'level.glue-lesson.q.1.option.0': 'Only its starting island and its treasure islands', /* he-todo */
    'level.glue-lesson.q.1.option.1': 'All of its routes', /* he-todo */
    'level.glue-lesson.q.1.option.2': 'How many islands it has', /* he-todo */
    'level.glue-lesson.q.1.option.3': 'Which voyages it wins', /* he-todo */
    'level.glue-lesson.q.1.why': 'The currents attach only to the starting island and the treasure islands; the routes inside the boxes stay as they are. So for any maps of L and K, the same gluing gives a map for LK, and currents glue maps for L ∪ K and L* in the same way. In CS terms: the regular languages are closed under union, concatenation and star.', /* he-todo */
    'level.glue-lesson.hints': [ /* he-todo */
      'Try r, then rb: where are the clones after each parrot?',
      'The currents touch only the starting island and the treasure islands of each box.',
    ],

    'chapter.parrot-code.title': "ביטויים רגולרררים",
    'chapter.parrot-code.story': 'קפטנית יריבה כותבת את הנתיבים שלה בקוד תוכים סודי. כדי לא לפגר מאחור, עדה חייבת ללמוד לקרוא ולכתוב אותו.',
    'level.code-lesson.title': 'Parrot Code', /* he-todo */
    'level.code-lesson.goal': 'Learn to read parrot code: read each step and answer its question.', /* he-todo */
    'level.code-lesson.island.A': '', /* he-todo */
    'level.code-lesson.step.0': [ /* he-todo */
      'Parrot code describes a whole set of voyages in one line. Letters are parrots, in order: rb means a red parrot, then a blue one. r∪b means red or blue.',
      'A star means any number of times, none included: r* stands for ε, r, rr, rrr, … Also, r+ means one or more reds, and r? means one red or none. In CS, parrot code is the notation of regular expressions.',
    ],
    'level.code-lesson.q.0': 'Which code describes exactly the voyages with two parrots?', /* he-todo */
    'level.code-lesson.q.0.why': '(r∪b)(r∪b): red or blue, then red or blue. That gives rr, rb, br and bb. rb∪br misses rr and bb.', /* he-todo */
    'level.code-lesson.step.1': 'Brackets group parts of the code, as in arithmetic: (rb)* repeats the pair rb. And ε stands for the voyage with no parrots.', /* he-todo */
    'level.code-lesson.q.1': 'Which voyages does (r∪b)* describe?', /* he-todo */
    'level.code-lesson.q.1.option.0': 'Every voyage, the one with no parrots included', /* he-todo */
    'level.code-lesson.q.1.option.1': 'Every voyage with at least one parrot', /* he-todo */
    'level.code-lesson.q.1.option.2': 'Only r and b', /* he-todo */
    'level.code-lesson.q.1.option.3': 'Only voyages whose colors alternate', /* he-todo */
    'level.code-lesson.q.1.why': 'Each time round, the star picks red or blue, and it may go round zero times. So (r∪b)* describes every voyage, ε included.', /* he-todo */
    'level.code-lesson.hints': [ /* he-todo */
      'Count how many parrots each piece of the code gives.',
      'How many times may a star go round, at the least?',
    ],

    'chapter.epilogue.title': 'Epilogue', /* he-todo */
    'chapter.epilogue.story': 'The voyage is over. Ada rolls up her maps and looks at the horizon.', /* he-todo */
    'chapter.epilogue.conceptTitle': 'What maps can and can’t do', /* he-todo */
    'chapter.epilogue.concept': [ /* he-todo */
      'A map can answer questions about itself: is there any winning voyage? Do two maps find the same treasure? A computer answers them by searching the islands a ship can reach.',
      'Some treasures, like “as many reds as blues”, need a memory that can grow. A ship with a stack of notes can count; a ship with an endless logbook can do anything a computer can.',
      'Maps are everywhere: in vending machines, traffic lights, text search and the first step of every compiler. Now you can draw them, test them, shrink them, and know when none exists.',
    ],
    'chapter.epilogue.cs': [ /* he-todo */
      'Emptiness and equivalence of regular languages are decidable. Context-free languages (pushdown automata) and Turing machines come next.',
    ],

    'chapter.merge-islands.title': 'מיזוג איים',
    'chapter.merge-islands.story': 'באקדמיית הקברניטים שבאי המגדלור, הקפטן הזקן מור פורש מפה מלאה איים ושואל: אילו מהם הם בעצם אותו אי?',
    'level.merge-lesson.title': 'Islands That Behave the Same', /* he-todo */
    'level.merge-lesson.goal': 'Learn when two islands can become one: read each step and answer its question.', /* he-todo */
    'level.merge-lesson.island.A': 'A', /* he-todo */
    'level.merge-lesson.island.B': 'B', /* he-todo */
    'level.merge-lesson.island.C': 'C', /* he-todo */
    'level.merge-lesson.step.0': [ /* he-todo */
      'Two islands behave the same when every voyage ends the same way from both of them: on treasure from both, or from neither.',
      'Then one of them is not needed: merge them into one island, and the map still wins exactly the same voyages. In CS terms such states are equivalent, and merging every equivalent pair gives the smallest map: the minimal DFA.',
    ],
    'level.merge-lesson.q.0': 'Which two islands of this map behave the same?', /* he-todo */
    'level.merge-lesson.q.0.option.0': 'A and B', /* he-todo */
    'level.merge-lesson.q.0.option.1': 'B and C', /* he-todo */
    'level.merge-lesson.q.0.option.2': 'A and C', /* he-todo */
    'level.merge-lesson.q.0.why': 'B and C: both have treasure, a red parrot keeps the ship on treasure from both, and a blue one takes it to A from both. So every voyage ends the same way from B and from C.', /* he-todo */
    'level.merge-lesson.step.1': 'To show that two islands are different, one voyage is enough: a voyage that ends on treasure from one of them but not from the other.', /* he-todo */
    'level.merge-lesson.q.1': 'Which voyage tells A and B apart?', /* he-todo */
    'level.merge-lesson.q.1.why': 'ε, the voyage with no parrots: it ends on A itself, without treasure, and on B itself, with treasure. Every other voyage here ends the same way from both.', /* he-todo */
    'level.merge-lesson.hints': [ /* he-todo */
      'Follow each parrot from both islands and compare where the ship lands.',
      'Where does the voyage with no parrots end, starting from A, and starting from B?',
    ],

    'chapter.spot-difference.title': 'Spot the Difference', /* he-todo */
    'chapter.spot-difference.story': 'Two mapmakers sell Ada maps of the same waters, each swearing that the maps lead to treasure on the same voyages. One voyage is all it takes to catch a liar.', /* he-todo */
    'quiz.spot-difference.q.0': 'Give a voyage on which these two maps disagree: it wins on one and loses on the other.', /* he-todo */
    'quiz.spot-difference.q.0.map.0': 'Map A', /* he-todo */
    'quiz.spot-difference.q.0.map.1': 'Map B', /* he-todo */
    'quiz.spot-difference.q.0.why': 'Map A wins the voyages that end with r, map B those that contain r. rb, for example, contains r but ends with b.', /* he-todo */
    'quiz.spot-difference.q.1': 'Give a shortest voyage on which these two maps disagree.', /* he-todo */
    'quiz.spot-difference.q.1.map.0': 'Map A', /* he-todo */
    'quiz.spot-difference.q.1.map.1': 'Map B', /* he-todo */
    'quiz.spot-difference.q.1.why': 'Both maps agree on every voyage with 0, 1 or 2 red parrots. With three, map A is on its island without treasure and map B is back on its treasure: rrr is the shortest voyage that tells them apart.', /* he-todo */
    'quiz.spot-difference.q.2': 'Two maps agree on every voyage of length at most 5. Are they equivalent?', /* he-todo */
    'quiz.spot-difference.q.2.option.0': 'Yes, always', /* he-todo */
    'quiz.spot-difference.q.2.option.1': 'Not necessarily', /* he-todo */
    'quiz.spot-difference.q.2.option.2': 'Only if they have the same number of islands', /* he-todo */
    'quiz.spot-difference.q.2.option.3': 'Only if both maps are complete', /* he-todo */
    'quiz.spot-difference.q.2.why': 'No number of agreeing voyages proves equivalence: the maps can still disagree on a longer voyage (“length at most 5” and “length at most 6” agree up to length 5).', /* he-todo */
    'quiz.spot-difference.q.3': 'Which of these voyages tell map A and map B apart?', /* he-todo */
    'quiz.spot-difference.q.3.map.0': 'Map A', /* he-todo */
    'quiz.spot-difference.q.3.map.1': 'Map B', /* he-todo */
    'quiz.spot-difference.q.3.why': 'Map A wins the voyages that end with b, map B those that start with b. rb ends with b but starts with r; br starts with b but ends with r. b and bb win on both, rr on neither.', /* he-todo */
    'quiz.spot-difference.q.4': 'What proves that two maps are not equivalent?', /* he-todo */
    'quiz.spot-difference.q.4.option.0': 'One voyage on which they disagree', /* he-todo */
    'quiz.spot-difference.q.4.option.1': 'They have different numbers of islands', /* he-todo */
    'quiz.spot-difference.q.4.option.2': 'Their routes are different', /* he-todo */
    'quiz.spot-difference.q.4.option.3': 'Many voyages on which they agree', /* he-todo */
    'quiz.spot-difference.q.4.why': 'One distinguishing voyage is enough: it wins on one map and not on the other. Maps with different islands or routes can still win exactly the same voyages.', /* he-todo */
    'quiz.spot-difference.q.5': 'Put these voyages in the order a shortest-first search tries them: shorter voyages first, and for the same length, r comes before b.', /* he-todo */
    'quiz.spot-difference.q.5.why': 'Length 1: r, then b. Length 2: rr, br, bb (r before b in the first place, then the second). Then length 3: rrb.', /* he-todo */
    'quiz.spot-difference.q.6': 'Do these two maps win the same voyages?', /* he-todo */
    'quiz.spot-difference.q.6.map.0': 'Map A', /* he-todo */
    'quiz.spot-difference.q.6.map.1': 'Map B', /* he-todo */
    'quiz.spot-difference.q.6.option.0': 'Yes', /* he-todo */
    'quiz.spot-difference.q.6.option.1': 'No: map B has an extra island', /* he-todo */
    'quiz.spot-difference.q.6.option.2': 'No: map B has more treasure', /* he-todo */
    'quiz.spot-difference.q.6.option.3': 'You can’t tell without sailing every voyage', /* he-todo */
    'quiz.spot-difference.q.6.why': 'No route leads to map B’s extra island, so no voyage ever lands on it. Without it, map B is map A.', /* he-todo */
    'quiz.spot-difference.q.7': 'How many voyages of length at most n are there over {r, b}?', /* he-todo */
    'quiz.spot-difference.q.7.why': '1 + 2 + 4 + … + 2ⁿ = 2ⁿ⁺¹ − 1. A search for a shortest distinguishing voyage grows exponentially with the length.', /* he-todo */
    'level.equiv-lesson.title': 'Equivalent Maps', /* he-todo */
    'level.equiv-lesson.goal': 'Learn when two maps do the same job: read each step and answer its question.', /* he-todo */
    'level.equiv-lesson.step.0': [ /* he-todo */
      'Two maps are equivalent when exactly the same voyages win on them: L(M₁) = L(M₂). They may look completely different and still be equivalent.',
      'A distinguishing word is a voyage that wins on one map and not on the other. One distinguishing word is enough to prove that two maps are not equivalent. But no number of voyages on which they agree proves that they are: proving equivalence takes an argument about every voyage, and chapter 6 shows one.',
    ],
    'level.equiv-lesson.q.0': 'Which of these facts prove that maps A and B are not equivalent? Choose every one that does.', /* he-todo */
    'level.equiv-lesson.q.0.option.0': 'The voyage rb wins on A but not on B.', /* he-todo */
    'level.equiv-lesson.q.0.option.1': 'The empty voyage ε wins on B but not on A.', /* he-todo */
    'level.equiv-lesson.q.0.option.2': 'A has 2 islands and B has 3.', /* he-todo */
    'level.equiv-lesson.q.0.option.3': 'B has a route that A doesn’t have.', /* he-todo */
    'level.equiv-lesson.q.0.option.4': 'A and B disagree on no voyage you tried, out of 100.', /* he-todo */
    'level.equiv-lesson.q.0.why': 'Only a voyage that wins on one map and not on the other proves a difference, and ε counts. Maps with different islands or routes can still accept the same voyages, and 100 agreeing voyages say nothing about the next one.', /* he-todo */
    'level.equiv-lesson.step.1': 'Now the other way round: what proves that two maps are equivalent?', /* he-todo */
    'level.equiv-lesson.q.1': 'Which of these facts prove that maps A and B are equivalent? Choose every one that does.', /* he-todo */
    'level.equiv-lesson.q.1.option.0': 'Exactly the same voyages win on A and on B.', /* he-todo */
    'level.equiv-lesson.q.1.option.1': 'B is A with its islands moved and renamed.', /* he-todo */
    'level.equiv-lesson.q.1.option.2': 'A and B agree on rb, rr and the empty voyage ε.', /* he-todo */
    'level.equiv-lesson.q.1.option.3': 'A and B have the same number of islands and of routes.', /* he-todo */
    'level.equiv-lesson.q.1.option.4': 'A and B agree on 1000 random voyages.', /* he-todo */
    'level.equiv-lesson.q.1.why': 'The first fact is the meaning of “equivalent” itself, and moving or renaming islands changes no voyage. But agreeing on some voyages, even 1000 of them, leaves all the others open, and maps of the same size can still win different voyages. Chapter 6 shows a sure way to check every voyage at once.', /* he-todo */
    'level.equiv-lesson.step.2': [ /* he-todo */
      'To look for a distinguishing word, try the voyages in order of length: ε, then every voyage of length 1, then length 2, and so on. The first voyage on which the maps disagree is a shortest distinguishing word.',
    ],
    'level.equiv-lesson.q.2': 'Map A has treasure on its starting island and map B doesn’t. How long is the shortest voyage that tells them apart?', /* he-todo */
    'level.equiv-lesson.q.2.why': 'The empty voyage ε, of length 0: it ends on the starting island, so it wins on A and not on B.', /* he-todo */
    'level.equiv-lesson.hints': [ /* he-todo */
      'Step 1: which facts are about the voyages that win, and which are only about how the maps look?',
      'Step 2: which facts are about every voyage, and which only about some?',
      'Step 3: where does the voyage with no parrots end?',
    ],

    'chapter.two-captains.title': 'שתי קפטניות',
    'chapter.two-captains.story': 'שתי קפטניות חולקות ספינה אחת. לכל אחת המפה שלה ורעיון משלה איפה נמצא האוצר. האם מפה אחת יכולה לעשות את העבודה של שתיהן?',
    'quiz.two-captains.q.0': 'Draw a DFA for the complement of the language of this map: every voyage it loses.', /* he-todo */
    'quiz.two-captains.q.0.why': 'The map is complete, so keep the islands and routes and swap the treasure: every island that had treasure loses it, and every other island gets it.', /* he-todo */
    'quiz.two-captains.q.1': 'Map 1 is for L, map 2 for K. Draw a DFA for L ∩ K.', /* he-todo */
    'quiz.two-captains.q.1.map.0': 'Map 1: L', /* he-todo */
    'quiz.two-captains.q.1.map.1': 'Map 2: K', /* he-todo */
    'quiz.two-captains.q.1.why': 'The product: one island per pair (A, X), (A, Y), (B, X), (B, Y); start at (A, X); each color moves both halves; treasure only on (B, X), where both halves have treasure.', /* he-todo */
    'quiz.two-captains.q.2': 'Put in order the steps that make a map for L ∪ K from a map for L and a map for K.', /* he-todo */
    'quiz.two-captains.q.2.step.0': 'Complete both maps: add a sink wherever a route is missing.', /* he-todo */
    'quiz.two-captains.q.2.step.1': 'Draw the pair of the two starting islands as the starting island.', /* he-todo */
    'quiz.two-captains.q.2.step.2': 'From a pair, follow each color on both maps to the next pair, and draw the route to it.', /* he-todo */
    'quiz.two-captains.q.2.step.3': 'Repeat from every new pair, until no new pair appears.', /* he-todo */
    'quiz.two-captains.q.2.step.4': 'Bury treasure on the pairs where at least one half has treasure.', /* he-todo */
    'quiz.two-captains.q.2.why': 'For the union the maps must be complete first: otherwise a voyage lost on one map is lost on the product, even when the other map wins it.', /* he-todo */
    'quiz.two-captains.q.3': 'How many islands does the product of a 3-island map and a 4-island map have?', /* he-todo */
    'quiz.two-captains.q.3.why': 'One island per pair: 3 · 4 = 12 (some may be unreachable from the start).', /* he-todo */
    'quiz.two-captains.q.4': 'Swapping treasure on a partial map doesn’t give the complement of its language. Why?', /* he-todo */
    'quiz.two-captains.q.4.option.0': 'A voyage lost at sea loses on both maps, but it should win on the complement', /* he-todo */
    'quiz.two-captains.q.4.option.1': 'The starting island must change too', /* he-todo */
    'quiz.two-captains.q.4.option.2': 'The routes must be turned around', /* he-todo */
    'quiz.two-captains.q.4.option.3': 'It does give the complement', /* he-todo */
    'quiz.two-captains.q.4.why': 'A lost voyage ends on no island, so swapping treasure can’t change it: it loses before and after. Complete the map with a sink first; then the swap works.', /* he-todo */
    'quiz.two-captains.q.5': 'In a product map of two maps, which pairs get the treasure for each language?', /* he-todo */
    'quiz.two-captains.q.5.right.0': 'at least one half has treasure', /* he-todo */
    'quiz.two-captains.q.5.right.1': 'the first half has treasure and the second doesn’t', /* he-todo */
    'quiz.two-captains.q.5.right.2': 'exactly one half has treasure', /* he-todo */
    'quiz.two-captains.q.5.right.3': 'both halves have treasure', /* he-todo */
    'quiz.two-captains.q.5.why': 'The routes of the product are the same for all four; only the treasure changes.', /* he-todo */
    'quiz.two-captains.q.6': 'Write L ∪ K using only ∩ and ᶜ.', /* he-todo */
    'quiz.two-captains.q.6.why': 'A word is in L ∪ K unless it is in neither: L ∪ K = (Lᶜ ∩ Kᶜ)ᶜ (De Morgan’s law).', /* he-todo */
    'quiz.two-captains.q.7': 'On these two maps, which pair of islands does the voyage rb end on?', /* he-todo */
    'quiz.two-captains.q.7.map.0': 'Map 1', /* he-todo */
    'quiz.two-captains.q.7.map.1': 'Map 2', /* he-todo */
    'quiz.two-captains.q.7.why': 'Map 1: A →r B →b A. Map 2: X →r Y →b X. So the pair is (A, X).', /* he-todo */
    'quiz.cloning-machine.q.0': 'On this clone map, on which islands is there a clone after the voyage rrb?', /* he-todo */
    'quiz.cloning-machine.q.0.why': 'Follow every clone. Start: {A}. r: A stays and a clone goes to B: {A, B}. r: A → A and B, B → C: {A, B, C}. b: A → A, B → C, and the clone on C has no blue route, so it is lost: {A, C}.', /* he-todo */
    'quiz.cloning-machine.q.1': 'Give the shortest voyage after which there is a clone on every island of this map.', /* he-todo */
    'quiz.cloning-machine.q.1.why': 'rr: {A} →r {A, B} →r {A, B, C}. One parrot reaches at most {A, B}, and the other voyages of length 2 give {A, C}, {A, B} and {A}.', /* he-todo */
    'quiz.cloning-machine.q.2': 'On this clone map, which voyages leave no clone at all: every clone lost at sea?', /* he-todo */
    'quiz.cloning-machine.q.2.why': 'b: A has no blue route. rbb: {A} →r {A, B} →b {C} →b no clone. rbr: {C} →r no clone. rb ends with a clone on C, and rr with clones on A and B.', /* he-todo */
    'quiz.cloning-machine.q.3': 'Draw a clone map (an NFA) for the voyages that contain rbr.', /* he-todo */
    'quiz.cloning-machine.q.3.why': 'Wait on the start with both colors. On a red, a clone also moves on: red, blue, red to the treasure island, which keeps both colors. Some clone guesses where rbr starts, so four islands are enough.', /* he-todo */
    'quiz.cloning-machine.q.4': 'On this clone map, on which islands is there a clone before any parrot speaks?', /* he-todo */
    'quiz.cloning-machine.q.4.why': 'The clone on the starting island A follows the currents at once: A → B → C. D is reached only after a red parrot.', /* he-todo */
    'quiz.cloning-machine.q.5': 'Give the shortest voyage that wins on this map.', /* he-todo */
    'quiz.cloning-machine.q.5.why': 'r: A →r C, and the current carries a clone from C to the treasure island T at once. bb also wins, but it is longer.', /* he-todo */
    'quiz.cloning-machine.q.6': 'A clone map loses a voyage exactly when…', /* he-todo */
    'quiz.cloning-machine.q.6.option.0': 'no clone ends the voyage on a treasure island', /* he-todo */
    'quiz.cloning-machine.q.6.option.1': 'at least one clone ends on an island without treasure', /* he-todo */
    'quiz.cloning-machine.q.6.option.2': 'at least one clone is lost at sea', /* he-todo */
    'quiz.cloning-machine.q.6.option.3': 'the clones end on more than one island', /* he-todo */
    'quiz.cloning-machine.q.6.why': 'A voyage wins if at least one clone ends on treasure. So it loses only when none does: every clone ends without treasure or is lost at sea.', /* he-todo */
    'quiz.cloning-machine.q.7': 'This map is an NFA N = (Q, Σ, δ, q₀, F). Match each value of δ to its set.', /* he-todo */
    'quiz.cloning-machine.q.7.why': 'δ(q, σ) is the set of islands that the routes of color σ from q lead to: δ(A, r) = {A, B} and δ(B, b) = {A}. B has no red route, so δ(B, r) = ∅. The current from A gives δ(A, ε) = {C}.', /* he-todo */
    'quiz.one-ship.q.0': 'Draw a map without clones (a DFA) that wins the same voyages as this clone map.', /* he-todo */
    'quiz.one-ship.q.0.why': 'One island per set of clones: the start {A}; {A, B} after a red; {A, B, C} after rr; {A, C} after rrb. Treasure on the sets that contain C.', /* he-todo */
    'quiz.one-ship.q.1': 'Make the one-ship map of this clone map, with only the sets the ship can reach from its start. How many islands does it have?', /* he-todo */
    'quiz.one-ship.q.1.why': '{A}, {A, B}, {A, B, C} and {A, C}: 4. The other sets of islands are never reached.', /* he-todo */
    'quiz.one-ship.q.2': 'On the one-ship map of this clone map, where does the ship sail from each set, with each parrot?', /* he-todo */
    'quiz.one-ship.q.2.why': 'Move every clone of the set along the routes of that color: {A} with red → {A, B}; {A, B} with blue → {A} (B has no blue route); {A, C} with blue → {A, C}; {A, B, C} with red → {A, B, C}.', /* he-todo */
    'quiz.one-ship.q.3': 'Which set is the starting island of the one-ship map of this clone map?', /* he-todo */
    'quiz.one-ship.q.3.why': 'The starting island and every island its currents reach: A → B → D. The current between C and A leads into A, not out of it.', /* he-todo */
    'quiz.one-ship.q.4': 'Put in order the steps that make a map without clones from a clone map.', /* he-todo */
    'quiz.one-ship.q.4.step.0': 'Draw the starting set: the starting island and every island its currents reach.', /* he-todo */
    'quiz.one-ship.q.4.step.1': 'Take a set you haven’t handled yet, and a parrot color.', /* he-todo */
    'quiz.one-ship.q.4.step.2': 'Move every clone of the set along the routes of that color, follow the currents, and draw a route to the set you get.', /* he-todo */
    'quiz.one-ship.q.4.step.3': 'Repeat until every set and color has been handled.', /* he-todo */
    'quiz.one-ship.q.4.step.4': 'Bury treasure on every set that contains a treasure island.', /* he-todo */
    'quiz.one-ship.q.4.why': 'This is the subset construction. Only the sets the ship can reach are drawn; the empty set, if it appears, is a sink.', /* he-todo */
    'quiz.one-ship.q.5': 'A clone map has n islands. At most how many islands does its map without clones need?', /* he-todo */
    'quiz.one-ship.q.5.why': 'Each island of the new map is a set of islands of the clone map, and n islands have 2ⁿ sets (counting ∅).', /* he-todo */
    'quiz.one-ship.q.6': 'When is the empty set ∅ an island of the one-ship map?', /* he-todo */
    'quiz.one-ship.q.6.option.0': 'When some voyage leaves no clone at all', /* he-todo */
    'quiz.one-ship.q.6.option.1': 'Always', /* he-todo */
    'quiz.one-ship.q.6.option.2': 'When the clone map has sea currents', /* he-todo */
    'quiz.one-ship.q.6.option.3': 'When the clone map has an island without treasure', /* he-todo */
    'quiz.one-ship.q.6.why': 'The ship sails to ∅ when every clone is lost at sea. Every route from ∅ leads back to ∅, and it has no treasure: it is a sink.', /* he-todo */
    'quiz.one-ship.q.7': 'Which statement is true?', /* he-todo */
    'quiz.one-ship.q.7.option.0': 'Every NFA has an equivalent DFA, which may need many more states', /* he-todo */
    'quiz.one-ship.q.7.option.1': 'Some languages are recognized by an NFA but by no DFA', /* he-todo */
    'quiz.one-ship.q.7.option.2': 'The equivalent DFA always has exactly 2ⁿ states', /* he-todo */
    'quiz.one-ship.q.7.option.3': 'The equivalent DFA never has more states than the NFA', /* he-todo */
    'quiz.one-ship.q.7.why': 'The subset construction gives a DFA for every NFA, so NFAs recognize exactly the regular languages. It can need up to 2ⁿ states, but often fewer sets are reachable.', /* he-todo */
    'quiz.gluing-maps.q.0': 'Map 1 is an NFA for L, map 2 an NFA for K. Draw an NFA for LK.', /* he-todo */
    'quiz.gluing-maps.q.0.map.0': 'Map 1: L', /* he-todo */
    'quiz.gluing-maps.q.0.map.1': 'Map 2: K', /* he-todo */
    'quiz.gluing-maps.q.0.why': 'Keep both maps. Add a current from every treasure island of L (here B) to the start of K (X), and take the treasure off L’s islands. The start stays L’s start (A).', /* he-todo */
    'quiz.gluing-maps.q.1': 'This is an NFA for L. Draw an NFA for L*.', /* he-todo */
    'quiz.gluing-maps.q.1.why': 'Add a new starting island with treasure (so ε is accepted) and a current from it to L’s old start. Then add a current from every treasure island of L back to L’s old start, to begin the next word.', /* he-todo */
    'quiz.gluing-maps.q.2': 'Map 2 was built from map 1 by making the old starting island a treasure island and adding a current from each treasure island back to it. Map 2 does not recognize L*: give a word that map 2 accepts but that is not in L*.', /* he-todo */
    'quiz.gluing-maps.q.2.map.0': 'Map 1: L', /* he-todo */
    'quiz.gluing-maps.q.2.map.1': 'Map 2: built for L*, wrongly', /* he-todo */
    'quiz.gluing-maps.q.2.why': 'For example rr: the routes r, r lead back to the old start, which now has treasure. But every non-empty word of L* ends with b, so rr ∉ L*. A new starting island avoids this: routes lead back into the old start, never into the new one.', /* he-todo */
    'quiz.gluing-maps.q.3': 'Which claims are true for all languages L and K over {r, b}?', /* he-todo */
    'quiz.gluing-maps.q.3.why': '∅* = {ε}: a star always contains ε (zero words glued), and ∅ has no word to glue. L∅ = ∅, since there is no word of ∅ to put after one of L. (L*)* = L*, since words of L* glued together are still words of L glued together. The others fail for L = {r} and K = {b}: rbrb ∈ (LK)* but rbrb ∉ L*K*; rb ∈ LK but rb ∉ KL; L is finite but L* = {ε, r, rr, …} is not.', /* he-todo */
    'quiz.gluing-maps.q.4': 'This NFA glues N₁ (an NFA for L) before N₂ (an NFA for K): a current from each accepting state of N₁ to the start of N₂, and only N₂’s accepting states accept. Put in order the proof that it accepts only words of LK.', /* he-todo */
    'quiz.gluing-maps.q.4.step.0': 'Take a word w that the NFA accepts, and a path for w that ends on an accepting state.', /* he-todo */
    'quiz.gluing-maps.q.4.step.1': 'That state is in N₂, and the only way from N₁ into N₂ is an ε-arrow from an accepting state of N₁ to the start of N₂; so the path takes exactly one such arrow.', /* he-todo */
    'quiz.gluing-maps.q.4.step.2': 'Cut w where the path takes that arrow: w = uv.', /* he-todo */
    'quiz.gluing-maps.q.4.step.3': 'Before the cut, the path is a path of N₁ on u from its start to an accepting state, so u ∈ L; after the cut, it is a path of N₂ on v from its start to an accepting state, so v ∈ K.', /* he-todo */
    'quiz.gluing-maps.q.4.step.4': 'So w = uv with u ∈ L and v ∈ K: w ∈ LK.', /* he-todo */
    'quiz.gluing-maps.q.4.why': 'This is one half of the proof (every accepted word is in LK). The other half goes the other way: for u ∈ L and v ∈ K, join an accepting path of N₁ on u, the ε-arrow, and an accepting path of N₂ on v.', /* he-todo */
    'quiz.gluing-maps.q.5': 'N₁ is an NFA for L₁ with m states, and N₂ an NFA for L₂ with n states. How many states do the NFAs that this chapter’s constructions build have?', /* he-todo */
    'quiz.gluing-maps.q.5.why': 'Union: a new start with ε-arrows to both starts, m + n + 1. Concatenation: only ε-arrows are added, m + n. Star: one new start, m + 1. The product of chapter 6 has m · n.', /* he-todo */
    'quiz.gluing-maps.q.6': 'This is a DFA for L. For a word w, wᴿ is w written backwards (for example, the reverse of rrb is brr). Draw an NFA for Lᴿ = {wᴿ : w ∈ L}.', /* he-todo */
    'quiz.gluing-maps.q.6.why': 'Turn every route around, make the old starting island a treasure island, and start from the old treasure islands: add a new starting island with a current to each of them. Here L is the words that start with rb, so Lᴿ is the words that end with br.', /* he-todo */
    'quiz.gluing-maps.q.7': 'L = {rb} and K = {b}. Give a word in (L ∪ K)* that is in (L* ∪ K*)ᶜ.', /* he-todo */
    'quiz.gluing-maps.q.7.why': 'For example brb = b · rb, so it is in (L ∪ K)*. It is not in L* (every non-empty word of L* starts with r) and not in K* (it has an r). So (L ∪ K)* ≠ L* ∪ K*.', /* he-todo */
    'quiz.parrot-code.q.0': 'Write a regular expression for the words with an odd number of b’s.', /* he-todo */
    'quiz.parrot-code.q.0.why': 'For example r*b(r∪br*b)*: some r’s, the first b, and then pieces that keep the number of b’s odd: an r, or two b’s with r’s between them. Any expression for the same language is right.', /* he-todo */
    'quiz.parrot-code.q.1': 'Write a regular expression for the language of this DFA.', /* he-todo */
    'quiz.parrot-code.q.1.why': 'The starting state is the only accepting state, and the two ways back to it read rb and br. Eliminating the other two states gives (rb∪br)*.', /* he-todo */
    'quiz.parrot-code.q.2': 'Draw an NFA for (rb∪b)*r.', /* he-todo */
    'quiz.parrot-code.q.2.why': 'Build it from the inside out: rb and b, glued by union; their star; then r after it (Thompson’s construction). A small one: the start S loops on b, S →r R with R accepting, and R →b S.', /* he-todo */
    'quiz.parrot-code.q.3': 'Which expression means the same as rb*∪r, with all its brackets written?', /* he-todo */
    'quiz.parrot-code.q.3.why': 'Star binds tightest, then concatenation, then union: rb*∪r = (r(b*))∪r.', /* he-todo */
    'quiz.parrot-code.q.4': 'In state elimination you remove a state q. There are arrows p →R₁ q and q →R₃ s, a loop R₂ on q, and an arrow p →R₄ s. What is the new label on the arrow from p to s?', /* he-todo */
    'quiz.parrot-code.q.4.why': 'A path from p to s through q reads R₁, then the loop any number of times, then R₃: R₁R₂*R₃. The old arrow R₄ is still a way from p to s, so the two are joined by ∪.', /* he-todo */
    'quiz.parrot-code.q.5': 'Which expressions are equivalent to (r∪b)*?', /* he-todo */
    'quiz.parrot-code.q.5.why': '(r*b*)*, (r*∪b*)* and (b*r)*b* describe every word: each word can be cut into single letters, and each letter fits. r*b* misses br, (rb)* misses r, and (r∪b)(r∪b)* misses ε.', /* he-todo */
    'quiz.parrot-code.q.6': 'Give a word that is in exactly one of L((r*b)*) and L((r∪b)*b).', /* he-todo */
    'quiz.parrot-code.q.6.why': 'ε: it is in (r*b)* (zero pieces) but it doesn’t end with b. Every other word is in both or in neither: both languages hold exactly the non-empty words that end with b.', /* he-todo */
    'quiz.parrot-code.q.7': 'Which identities hold for all regular expressions R and S?', /* he-todo */
    'quiz.parrot-code.q.7.why': '(R∪S)* ≡ (R*S*)*: both glue any pieces of R and S in any order. R(SR)* ≡ (RS)*R: both read R, S, R, S, …, R. R*R ≡ RR*: one or more R’s either way. The others fail for R = r and S = b: rb is in (R∪S)* but not in R*∪S*, and br is in S*R* but not in R*S*.', /* he-todo */
    'quiz.merge-islands.q.0': 'Draw the minimal complete DFA for the language of this DFA.', /* he-todo */
    'quiz.merge-islands.q.0.why': 'A and E are equivalent, and so are B and F: merge each pair. The 4 states that are left are pairwise distinguishable (this DFA wins the words that end with rbr).', /* he-todo */
    'quiz.merge-islands.q.1': 'Which pairs of states of this DFA are equivalent? Tip: writing the DFA as a table, one row per state and one column per color, can help.', /* he-todo */
    'quiz.merge-islands.q.1.why': 'Partition refinement: start with {D} and {A, B, C, E, F}. On r, only C goes to D, so C splits off. Then on b, B and F go to C while A and E go to A or E, so they split. The groups {A, E}, {B, F}, {C}, {D} don’t split any more.', /* he-todo */
    'quiz.merge-islands.q.2': 'Give the shortest word that distinguishes the states A and B of this DFA: from one of them it leads to an accepting state, from the other it doesn’t.', /* he-todo */
    'quiz.merge-islands.q.2.why': 'br: from B it reads B →b C →r D, accepting; from A it reads A →b E →r F, not accepting. No shorter word works: ε, r, b, rr, rb and bb lead to non-accepting states from both.', /* he-todo */
    'quiz.merge-islands.q.3': 'L is the words that contain rr. Which words are L-equivalent to r?', /* he-todo */
    'quiz.merge-islands.q.3.why': 'r needs only one more r to be in L, and so do br, rbr and bbr: they end with r and don’t contain rr. ε and b need two more r’s, so z = r distinguishes them from r. rr is already in L, so z = ε distinguishes it from r.', /* he-todo */
    'quiz.merge-islands.q.4': 'Put in order the proof that if x₁, …, x_k are pairwise distinguishable words for L, then every DFA for L has at least k states.', /* he-todo */
    'quiz.merge-islands.q.4.step.0': 'Suppose a DFA for L has fewer than k states.', /* he-todo */
    'quiz.merge-islands.q.4.step.1': 'The k words x₁, …, x_k end on fewer than k states, so two of them, xᵢ and xⱼ, end on the same state (pigeonhole).', /* he-todo */
    'quiz.merge-islands.q.4.step.2': 'Some word z distinguishes xᵢ and xⱼ: exactly one of xᵢz and xⱼz is in L.', /* he-todo */
    'quiz.merge-islands.q.4.step.3': 'But from the same state, z leads to the same state, so xᵢz and xⱼz get the same answer: a contradiction.', /* he-todo */
    'quiz.merge-islands.q.4.why': 'This lower bound is the half of Myhill–Nerode used most: pairwise distinguishable words force different states.', /* he-todo */
    'quiz.merge-islands.q.5': 'Let n ≥ 1 and L = {w : the number of r’s in w is divisible by n}. How many classes does ≡_L have?', /* he-todo */
    'quiz.merge-islands.q.5.why': 'n: the classes are the remainders 0, 1, …, n − 1 of the number of r’s. Words rⁱ and rʲ with different remainders are distinguished by z = rⁿ⁻ⁱ, and words with the same remainder are never distinguished.', /* he-todo */
    'quiz.merge-islands.q.6': 'Let n ≥ 0. How many states does the minimal complete DFA for {w : |w| = n} have?', /* he-todo */
    'quiz.merge-islands.q.6.why': 'n + 2: one state for each length 0, 1, …, n read so far, and a sink for longer words. Any two of the words ε, r, …, rⁿ, rⁿ⁺¹ are distinguishable, so none can be saved.', /* he-todo */
    'quiz.merge-islands.q.7': 'Which claims are true?', /* he-todo */
    'quiz.merge-islands.q.7.option.0': 'The minimal DFA for a regular language is unique, up to renaming its states', /* he-todo */
    'quiz.merge-islands.q.7.option.1': 'Minimizing two DFAs and comparing the results tells whether they are equivalent', /* he-todo */
    'quiz.merge-islands.q.7.option.2': 'Any two accepting states of a DFA are equivalent', /* he-todo */
    'quiz.merge-islands.q.7.option.3': 'The minimal NFA for a regular language is unique, up to renaming its states', /* he-todo */
    'quiz.merge-islands.q.7.why': 'Myhill–Nerode gives the uniqueness of the minimal DFA, so two DFAs are equivalent exactly when their minimal DFAs are the same up to renaming. Two accepting states can still be distinguished by a longer word, and minimal NFAs are not unique: a language can have several different smallest NFAs.', /* he-todo */
    'quiz.impossible-treasure.q.0': 'Which of these languages are regular?', /* he-todo */
    'quiz.impossible-treasure.q.0.why': '{rⁿbⁿ : n ≤ 1000} is finite. {rⁱbʲ} is r*b*. For #r − #b modulo 3, a DFA keeps the remainder (3 states). The other four need unbounded counting: rⁿbⁿ and #r = #b by the suffix bⁱ, r^(n²) and ww by the pumping lemma.', /* he-todo */
    'quiz.impossible-treasure.q.1': 'L = {rⁿbⁿ : n ≥ 0}. For any i ≠ j, which suffix z always distinguishes rⁱ from rʲ?', /* he-todo */
    'quiz.impossible-treasure.q.1.why': 'rⁱbⁱ ∈ L but rʲbⁱ ∉ L. The others work only for some i and j: rbⁱ puts both words outside L, and b only tells r¹ from the others.', /* he-todo */
    'quiz.impossible-treasure.q.2': 'Put in order the pumping-lemma proof that L = {rⁿbⁿ : n ≥ 0} is not regular.', /* he-todo */
    'quiz.impossible-treasure.q.2.step.0': 'Suppose a DFA with p states recognizes L.', /* he-todo */
    'quiz.impossible-treasure.q.2.step.1': 'Choose w = rᵖbᵖ: it is in L, and |w| ≥ p.', /* he-todo */
    'quiz.impossible-treasure.q.2.step.2': 'Take any split w = xyz with |xy| ≤ p and |y| ≥ 1. Since |xy| ≤ p, y = rᵐ with 1 ≤ m ≤ p.', /* he-todo */
    'quiz.impossible-treasure.q.2.step.3': 'Pump: xy²z = rᵖ⁺ᵐbᵖ, which is not in L.', /* he-todo */
    'quiz.impossible-treasure.q.2.step.4': 'But the pumping lemma says xy²z ∈ L: a contradiction. So no DFA recognizes L.', /* he-todo */
    'quiz.impossible-treasure.q.2.why': 'The split is not ours to choose: the proof works for every allowed split, because |xy| ≤ p keeps y inside the r’s.', /* he-todo */
    'quiz.impossible-treasure.q.3': 'L is regular. Which statement does the pumping lemma guarantee?', /* he-todo */
    'quiz.impossible-treasure.q.3.option.0': '∃p ∀w ∈ L with |w| ≥ p, ∃x, y, z with w = xyz, |xy| ≤ p, |y| ≥ 1, such that ∀i ≥ 0: xyⁱz ∈ L', /* he-todo */
    'quiz.impossible-treasure.q.3.option.1': '∀p ∃w ∈ L with |w| ≥ p, ∃x, y, z with w = xyz, |xy| ≤ p, |y| ≥ 1, such that ∀i ≥ 0: xyⁱz ∈ L', /* he-todo */
    'quiz.impossible-treasure.q.3.option.2': '∃p ∀w ∈ L with |w| ≥ p, ∀x, y, z with w = xyz, |xy| ≤ p, |y| ≥ 1: ∀i ≥ 0, xyⁱz ∈ L', /* he-todo */
    'quiz.impossible-treasure.q.3.option.3': '∃p ∀w ∈ L with |w| ≥ p, ∃x, y, z with w = xyz, |xy| ≤ p, |y| ≥ 1, such that ∃i ≥ 0: xyⁱz ∈ L', /* he-todo */
    'quiz.impossible-treasure.q.3.why': 'One p (the number of states) works for every long word of L, and some split of it (where a state repeats) can be pumped any number of times. Not every split pumps, and “some i” says nothing: i = 1 always gives w itself.', /* he-todo */
    'quiz.impossible-treasure.q.4': 'L = {rⁿbⁿ : n ≥ 0}. How many words can you find that are pairwise distinguishable for L?', /* he-todo */
    'quiz.impossible-treasure.q.4.why': 'Infinitely many: r⁰, r¹, r², …, since for i ≠ j the suffix bⁱ distinguishes rⁱ from rʲ.', /* he-todo */
    'quiz.impossible-treasure.q.5': 'What does your answer to question 5 say about L = {rⁿbⁿ : n ≥ 0}?', /* he-todo */
    'quiz.impossible-treasure.q.5.option.0': 'L is not regular', /* he-todo */
    'quiz.impossible-treasure.q.5.option.1': 'L is regular, and every DFA for it needs that many states', /* he-todo */
    'quiz.impossible-treasure.q.5.option.2': 'L is regular, because it has a simple description', /* he-todo */
    'quiz.impossible-treasure.q.5.option.3': 'Nothing: distinguishable words say nothing about regularity', /* he-todo */
    'quiz.impossible-treasure.q.5.why': 'k pairwise distinguishable words force at least k states. With infinitely many, no finite number of states is enough, so no DFA recognizes L (Myhill–Nerode).', /* he-todo */
    'quiz.impossible-treasure.q.6': 'Put in order the proof that L = {rⁿbⁿ : n ≥ 0} is not regular, using distinguishable words.', /* he-todo */
    'quiz.impossible-treasure.q.6.step.0': 'Suppose a DFA with n states recognizes L.', /* he-todo */
    'quiz.impossible-treasure.q.6.step.1': 'Take the n + 1 words r⁰, r¹, …, rⁿ.', /* he-todo */
    'quiz.impossible-treasure.q.6.step.2': 'They end on only n states, so two of them, rⁱ and rʲ with i < j, end on the same state (pigeonhole).', /* he-todo */
    'quiz.impossible-treasure.q.6.step.3': 'From that state, the suffix bⁱ leads to a single state, so rⁱbⁱ and rʲbⁱ get the same answer.', /* he-todo */
    'quiz.impossible-treasure.q.6.step.4': 'But rⁱbⁱ ∈ L and rʲbⁱ ∉ L: a contradiction. So no DFA recognizes L.', /* he-todo */
    'quiz.impossible-treasure.q.6.why': 'The same argument works for any language with infinitely many pairwise distinguishable words: n states can’t keep n + 1 of them apart.', /* he-todo */
    'quiz.impossible-treasure.q.7': 'Which claims are true?', /* he-todo */
    'quiz.impossible-treasure.q.7.option.0': 'Every finite language is regular', /* he-todo */
    'quiz.impossible-treasure.q.7.option.1': 'If L is regular, then Lᶜ is regular', /* he-todo */
    'quiz.impossible-treasure.q.7.option.2': 'If L satisfies the pumping lemma, then L is regular', /* he-todo */
    'quiz.impossible-treasure.q.7.option.3': 'Every subset of a regular language is regular', /* he-todo */
    'quiz.impossible-treasure.q.7.option.4': 'If L ∪ K is regular, then L and K are regular', /* he-todo */
    'quiz.impossible-treasure.q.7.why': 'A finite language is the union of its words. Complement: swap the accepting states of a complete DFA. Some non-regular languages satisfy the pumping lemma, so it only proves non-regularity. {rⁿbⁿ} is a subset of the regular (r∪b)*. And L ∪ Lᶜ = (r∪b)* for L = {rⁿbⁿ}.', /* he-todo */
    'quiz.impossible-treasure.q.8': 'L = {rⁱbʲ : i ≠ j}. Which argument proves that L is not regular?', /* he-todo */
    'quiz.impossible-treasure.q.8.option.0': 'If L were regular, so would be Lᶜ ∩ r*b* = {rⁿbⁿ}, since regular languages are closed under complement and intersection', /* he-todo */
    'quiz.impossible-treasure.q.8.option.1': 'L is infinite', /* he-todo */
    'quiz.impossible-treasure.q.8.option.2': 'L ⊆ r*b*, and r*b* is regular', /* he-todo */
    'quiz.impossible-treasure.q.8.option.3': 'L ∪ {rⁿbⁿ : n ≥ 0} = r*b*', /* he-todo */
    'quiz.impossible-treasure.q.8.why': 'Lᶜ ∩ r*b* keeps the words rⁱbʲ with i = j, which is {rⁿbⁿ}: not regular, so L can’t be. Being infinite or inside a regular language proves nothing, and the last fact is true but leads to no contradiction.', /* he-todo */
    'quiz.impossible-treasure.q.9': 'A DFA has n states. Which claims are true for every such DFA?', /* he-todo */
    'quiz.impossible-treasure.q.9.option.0': 'If it accepts some word, it accepts one of length less than n', /* he-todo */
    'quiz.impossible-treasure.q.9.option.1': 'If it accepts a word of length at least n, its language is infinite', /* he-todo */
    'quiz.impossible-treasure.q.9.option.2': 'If its language is infinite, it accepts a word whose length is between n and 2n − 1', /* he-todo */
    'quiz.impossible-treasure.q.9.option.3': 'If its language is infinite, it accepts a word of length exactly n', /* he-todo */
    'quiz.impossible-treasure.q.9.option.4': 'It accepts at most 2ⁿ words', /* he-todo */
    'quiz.impossible-treasure.q.9.why': 'A shortest accepted path never repeats a state, so its length is less than n. A path of length at least n repeats a state, and that loop can be pumped. If the language is infinite, take a shortest accepted word of length at least n; cutting a loop out of its first n letters would give a shorter one, so it is shorter than 2n. With 3 states, the words of even length ≥ 2 have no word of length 3, and an infinite language has more than 2ⁿ words.', /* he-todo */
    'level.complement-lesson.title': 'The Complement', /* he-todo */
    'level.complement-lesson.goal': 'Learn how to turn a map around: read each step and answer its question.', /* he-todo */
    'level.complement-lesson.step.0': [ /* he-todo */
      'The complement of a language L, written Lᶜ, is every word that is not in L: over Σ = {r, b}, Lᶜ = Σ* − L. The empty word counts too.',
    ],
    'level.complement-lesson.q.0': 'L is the set of voyages that end with r. Which of these voyages are in Lᶜ? Choose every one.', /* he-todo */
    'level.complement-lesson.q.0.why': 'ε, b and rb don’t end with r, so they are in Lᶜ. The empty voyage has no last parrot at all, so it doesn’t end with r.', /* he-todo */
    'level.complement-lesson.step.1': [ /* he-todo */
      'If a map recognizes L, is there a map for Lᶜ? On a complete map there is: put treasure on exactly the islands that have none, and take it away from the others.',
      'So the complement of a regular language is regular too: regular languages are closed under complement.',
    ],
    'level.complement-lesson.q.1': 'Why does swapping the treasure work on a complete map?', /* he-todo */
    'level.complement-lesson.q.1.option.0': 'Every voyage ends on exactly one island, so its answer flips.', /* he-todo */
    'level.complement-lesson.q.1.option.1': 'Swapping the treasure also reverses every route.', /* he-todo */
    'level.complement-lesson.q.1.option.2': 'The starting island becomes a treasure island.', /* he-todo */
    'level.complement-lesson.q.1.option.3': 'Voyages that were lost at sea start winning.', /* he-todo */
    'level.complement-lesson.q.1.why': 'On a complete map every voyage has one run, ending on one island. The swap keeps that island and flips whether it has treasure, so each voyage wins exactly when it lost before.', /* he-todo */
    'level.complement-lesson.hints': [ /* he-todo */
      'Step 1: does ε end with r?',
      'Step 2: on a complete map, where does a voyage end, before and after the swap?',
    ],
    'level.product-lesson.title': 'Two Maps at Once', /* he-todo */
    'level.product-lesson.goal': 'Learn how one map can do the work of two: read each step and answer its question.', /* he-todo */
    'level.product-lesson.step.0': [ /* he-todo */
      'Sail two maps M₁ and M₂ at the same time, one ship on each. At every moment the ships are on a pair of islands (p, q): p on M₁ and q on M₂.',
      'The product map has one island for each pair. It starts on the pair of starting islands (s₁, s₂), and a parrot of color σ moves each half on its own map: from (p, q) to (δ₁(p, σ), δ₂(q, σ)).',
    ],
    'level.product-lesson.q.0': 'Map M₁ has 3 islands and map M₂ has 4. At most how many islands does the product map need?', /* he-todo */
    'level.product-lesson.q.0.why': 'One for each pair: 3 · 4 = 12. Often the ships can reach fewer pairs, and only those are needed.', /* he-todo */
    'level.product-lesson.step.1': [ /* he-todo */
      'The treasure decides what the product map does. Treasure on the pairs where both halves have treasure: it finds treasure exactly when both maps do, L(M₁) ∩ L(M₂). Treasure on the pairs where at least one half has treasure: L(M₁) ∪ L(M₂).',
      'So intersections and unions of regular languages are regular too.',
    ],
    'level.product-lesson.q.1': 'Put the steps for building a map for L(M₁) ∩ L(M₂) in order.', /* he-todo */
    'level.product-lesson.q.1.step.0': 'Draw the pair of starting islands (s₁, s₂) as the starting island.', /* he-todo */
    'level.product-lesson.q.1.step.1': 'From a pair, follow each color on each map to the next pair. Draw that pair if it is new, and the route to it.', /* he-todo */
    'level.product-lesson.q.1.step.2': 'Repeat from every new pair, until no new pair appears.', /* he-todo */
    'level.product-lesson.q.1.step.3': 'Bury treasure on the pairs where both halves have treasure.', /* he-todo */
    'level.product-lesson.q.1.why': 'Starting from the starting pair and following routes draws only the pairs a ship can reach, so no island is wasted. The treasure goes on at the end, once every pair is drawn.', /* he-todo */
    'level.product-lesson.hints': [ /* he-todo */
      'Step 1: pair each of the 3 islands of M₁ with each of the 4 islands of M₂.',
      'Step 2: you can only follow routes from a pair that is already drawn.',
    ],

    'chapter.one-ship.title': "שכפול אסור!",
    'chapter.one-ship.story': 'האקדמיה אסרה על מכונות שכפול. הקפטן מור מתעקש שאפשר לצייר מחדש כל מפת שיבוטים בשביל ספינה אחת. האם זה נכון?',
    'level.one-ship-lesson.title': 'One Ship for the Whole Fleet', /* he-todo */
    'level.one-ship-lesson.goal': 'Learn how to redraw a clone map for a single ship: read each step and answer its question.', /* he-todo */
    'level.one-ship-lesson.island.A': 'A', /* he-todo */
    'level.one-ship-lesson.island.B': 'B', /* he-todo */
    'level.one-ship-lesson.island.C': 'C', /* he-todo */
    'level.one-ship-lesson.step.0': [ /* he-todo */
      'Cloning machines are banned: every map must now work with a single ship. Can every clone map be redrawn that way?',
      'Watch the clones of this map during a voyage. After each parrot they are on some set of islands: the fleet. For the rest of the voyage, only this set matters, not how the clones got there.',
    ],
    'level.one-ship-lesson.q.0': 'After the voyage rb, on which set of islands are the clones?', /* he-todo */
    'level.one-ship-lesson.q.0.why': 'r: the clone on A splits, to A and B. b: the clone on A stays on A, and the clone on B moves to C. The fleet is {A,C}.', /* he-todo */
    'level.one-ship-lesson.step.1': [ /* he-todo */
      'The idea: draw a new map with one island for each set, named by the set, like {A} or {A,B}. Its starting island is the set where the clones start: {A}.',
      'A route of the new map leads from a set to the set the clones reach with that parrot. So each island has exactly one route of each color, and a single ship can sail it. Only the sets that some voyage reaches need an island.',
    ],
    'level.one-ship-lesson.q.1': 'On the new map, where does the red route from the island {A,B} lead?', /* he-todo */
    'level.one-ship-lesson.q.1.why': 'Every clone moves at once: a red parrot takes the clone on A to A and B, and the clone on B to C. Together: {A,B,C}.', /* he-todo */
    'level.one-ship-lesson.step.2': 'A voyage with clones wins when at least one clone ends on treasure. So a set is a treasure island of the new map exactly when it contains a treasure island of the clone map.', /* he-todo */
    'level.one-ship-lesson.q.2': 'Pick every set that is a treasure island of the new map.', /* he-todo */
    'level.one-ship-lesson.q.2.why': 'C is the only treasure island of the clone map, so exactly the sets that contain C have treasure.', /* he-todo */
    'level.one-ship-lesson.step.3': [ /* he-todo */
      'Here are both maps. Why do they win exactly the same voyages? The claim: after any voyage w, the ship is on the island named by the set of islands where the clones are.',
      'If the claim is true, the ship ends on treasure exactly when some clone does, so both maps win the same voyages. The same works for every clone map: every NFA has an equivalent DFA, whose states are sets of the NFA’s states. In CS this is the subset construction.',
      'The claim is proved by induction on the length of w.',
    ],
    'level.one-ship-lesson.q.3': 'Put the steps of the proof in order.', /* he-todo */
    'level.one-ship-lesson.q.3.map.0': 'The clone map', /* he-todo */
    'level.one-ship-lesson.q.3.map.1': 'The one-ship map', /* he-todo */
    'level.one-ship-lesson.q.3.step.0': 'Before any parrot, the ship is on {A}, and the clones are on A.', /* he-todo */
    'level.one-ship-lesson.q.3.step.1': 'Suppose that after a voyage w, the ship is on the island named by the clones’ set S.', /* he-todo */
    'level.one-ship-lesson.q.3.step.2': 'The next parrot moves every clone in S, and the ship’s route of that color leads to the set of the clones’ new islands.', /* he-todo */
    'level.one-ship-lesson.q.3.step.3': 'So after w and one more parrot, the ship is again on the clones’ set.', /* he-todo */
    'level.one-ship-lesson.q.3.step.4': 'So the claim holds after every voyage, whatever its length.', /* he-todo */
    'level.one-ship-lesson.q.3.why': 'First the start, then the step from w to one more parrot: that proves it for voyages of every length. So clones add no power: they only save islands, and the next levels show how many.', /* he-todo */
    'level.one-ship-lesson.hints': [ /* he-todo */
      'Follow every clone, one parrot at a time, and collect the islands they reach.',
      'A proof by induction starts with the empty voyage, then goes from a voyage w to w with one more parrot.',
    ],

    'chapter.impossible-treasure.title': 'האוצר הבלתי אפשרי',
    'chapter.impossible-treasure.story': 'אגדה מספרת על מטמון שמופיע רק כשהתוכים צרחו כמה אדומים כמו כחולים. קפטנים רבים ניסו למפות אותו. כולם נכשלו. למה?',
    'level.same-island-lesson.title': 'Same Island, Same Future', /* he-todo */
    'level.same-island-lesson.goal': 'Learn why a map can represent only so much about a voyage: read each step and answer its question.', /* he-todo */
    'level.same-island-lesson.island.N': 'other', /* he-todo */
    'level.same-island-lesson.island.R': 'ends with r', /* he-todo */
    'level.same-island-lesson.island.T': 'ends with rb', /* he-todo */
    'level.same-island-lesson.step.0': [ /* he-todo */
      'A map has nothing but its islands to represent what has happened so far in a voyage.',
      'Here is the map for “the voyage ends with rb”.',
    ],
    'level.same-island-lesson.q.0': 'The voyages rb and brrb both end on the island “ends with rb”. Now add the same ending to both of them, any ending. Which is true?', /* he-todo */
    'level.same-island-lesson.q.0.option.0': 'Both win with it, or both don’t', /* he-todo */
    'level.same-island-lesson.q.0.option.1': 'brrb wins with more endings, because it is longer', /* he-todo */
    'level.same-island-lesson.q.0.option.2': 'It depends on how many parrots the ending has', /* he-todo */
    'level.same-island-lesson.q.0.option.3': 'They agree only on endings that start with b', /* he-todo */
    'level.same-island-lesson.q.0.why': 'From that island, the ending sails the same routes, whatever came before.', /* he-todo */
    'level.same-island-lesson.step.1': 'Every voyage ends on some island, so the islands sort all voyages into groups.', /* he-todo */
    'level.same-island-lesson.q.1': 'Where does each voyage end?', /* he-todo */
    'level.same-island-lesson.q.1.right.0': 'other', /* he-todo */
    'level.same-island-lesson.q.1.right.1': 'ends with r', /* he-todo */
    'level.same-island-lesson.q.1.right.2': 'ends with rb', /* he-todo */
    'level.same-island-lesson.q.1.why': 'Three islands, three groups. No ending tells two voyages of the same group apart.', /* he-todo */
    'level.same-island-lesson.step.2': 'Now any map, with voyages written as letters: u and v, and an ending z.', /* he-todo */
    'level.same-island-lesson.q.2': 'u and v end on the same island, and the ending z wins after u: uz wins. What about vz?', /* he-todo */
    'level.same-island-lesson.q.2.option.0': 'vz wins too', /* he-todo */
    'level.same-island-lesson.q.2.option.1': 'vz doesn’t win', /* he-todo */
    'level.same-island-lesson.q.2.option.2': 'It depends on whether u and v have the same length', /* he-todo */
    'level.same-island-lesson.q.2.option.3': 'It can’t be known without drawing the map', /* he-todo */
    'level.same-island-lesson.q.2.why': 'After u and after v, z sails the same routes from the same island. In CS terms: words that reach the same state can’t be distinguished.', /* he-todo */
    'level.same-island-lesson.step.3': 'A map with more islands can represent more about a voyage, but never endlessly much.', /* he-todo */
    'level.same-island-lesson.q.3': 'A map has n islands. Into at most how many groups does it sort all voyages?', /* he-todo */
    'level.same-island-lesson.q.3.why': 'One group for each island a voyage can reach. So a map with n islands has at most n kinds of voyages, and two voyages of the same kind get the same result after every ending.', /* he-todo */
    'level.same-island-lesson.hints': [ /* he-todo */
      'From one island, does it matter how the ship got there?',
      'Each island holds one group of voyages.',
    ],

    // ================================================================ levels (DRAFT intros)
    'level.gate.title': 'The Harbor Gate', /* he-todo */
    'level.gate.intro': 'This map is the harbor gate itself, and the ship shows the gate’s state: Locked or Open. Each parrot is one event, and the ship follows the route of that parrot’s color. A red parrot pays the toll: the gate opens, or stays open. A blue parrot pushes the gate: if it is open, a ship goes through and the gate locks behind it; if it is locked, nothing happens. The treasure (the red X) marks the Open gate.', /* he-todo */
    'level.gate.island.L': 'Locked', /* he-todo */
    'level.gate.island.O': 'Open', /* he-todo */
    'level.gate.task.open': 'Open the gate: end the voyage with the gate Open (on the treasure).', /* he-todo */
    'level.gate.task.twice': 'Let two ships through (each one pays, then pushes), and leave the gate open at the end.', /* he-todo */
    'level.gate.taskMiss.twice': 'The gate is open, but fewer than two ships went through. A ship goes through when a blue parrot pushes the open gate.', /* he-todo */
    'level.gate.task.waste': 'Waste a toll: pay while the gate is already open. Does the gate notice?', /* he-todo */
    'level.gate.taskMiss.waste': 'The gate is open, but no toll was wasted: pay twice in a row (two reds) with no push in between.', /* he-todo */
    'level.gate.hints': [ /* he-todo */
      'A red parrot always leaves the gate open.',
      'A ship goes through when a blue parrot comes right after a red one.',
      'The gate doesn’t count tolls: paying twice opens it exactly like paying once.',
    ],
    'level.predict-gate.title': 'Where Does the Gate End?', /* he-todo */
    'level.predict-gate.intro': 'The same gate, but now the parrots are chosen for you. Before each voyage, say how it ends: on the treasure (the gate is Open) or not (Locked). Then watch. Very different voyages can end the same way: the gate remembers only whether it is open.', /* he-todo */
    'level.predict-gate.hints': [ /* he-todo */
      'Look at the last parrot.',
      'Red always leaves the gate open, and blue always leaves it locked.',
    ],
    'level.toll-booth.title': 'The Toll Booth', /* he-todo */
    'level.toll-booth.intro': 'A bigger gate: the toll is three coins. Each red parrot pays one coin, and a blue parrot pushes. The four islands are drawn and locked (🔒): each one remembers how much has been paid. Finish the map: every island needs a red route and a blue route. Then try a very long voyage below the map: four islands are enough, however long the voyage.', /* he-todo */
    'level.toll-booth.describe': 'Treasure exactly when the gate is open: three coins (reds) paid since the last ship went through. Pushing a locked gate does nothing.', /* he-todo */
    'level.toll-booth.island.Z': 'Nothing paid', /* he-todo */
    'level.toll-booth.island.A': '1 coin paid', /* he-todo */
    'level.toll-booth.island.B': '2 coins paid', /* he-todo */
    'level.toll-booth.island.P': 'Open', /* he-todo */
    'level.toll-booth.hints': [ /* he-todo */
      'Each red moves the ship one island on: nothing paid → 1 coin → 2 coins → Open.',
      'A push (blue) on a locked gate does nothing, so it loops back to the same island.',
      'On Open, a red is a wasted coin (stay), and a blue lets a ship through (back to nothing paid).',
    ],

    'level.welcome.title': 'Welcome Aboard', /* he-todo */
    'level.welcome.goal': 'Read five short pages: the story, how a voyage works, the computer science behind it, how to play, and the class notes.', /* he-todo */
    'level.welcome.q.0': 'Ahoy!', /* he-todo */
    'level.welcome.step.0': [ /* he-todo */
      'Captain Ada sails a sea of islands, looking for treasure. Her parrots tell her the way: each parrot squawks a color, red or blue, and the ship follows the route of that color to the next island.',
      'Every chapter is a new adventure at sea. Behind each one is a real idea from computer science, and you learn it by playing.',
    ],
    'level.welcome.q.1': 'How a voyage works', /* he-todo */
    'level.welcome.step.1': [ /* he-todo */
      'A treasure map is a set of islands joined by colored routes. Every voyage starts on the island with the arrow, here A. The parrots squawk one at a time, and each one moves the ship along the route of its color.',
      'The voyage wins if the ship ends on treasure (the red X), here C. On this map, red, red, blue (rrb) ends on C: it wins. Red, blue, red (rbr) ends on B: it doesn’t.',
    ],
    'level.welcome.q.2': 'The computer science behind it', /* he-todo */
    'level.welcome.step.2': [ /* he-todo */
      'A treasure map is a finite automaton: a machine with a fixed number of states that reads its input one symbol at a time, then answers yes or no. Turnstiles, vending machines, traffic lights and the search in a text editor all work like this.',
      'In the words of computer science, an island is a state, a parrot’s color is a symbol, a voyage is a word, a route is a transition, and a treasure island is an accepting state. From chapter 3 on, the CS view switch above a map shows it in these terms.',
    ],
    'level.welcome.q.3': 'How to play', /* he-todo */
    'level.welcome.step.3': [ /* he-todo */
      'Each chapter opens with a short lesson. After that, every level says what you’ll learn and what to do, and “How to play” explains its buttons.',
      'Stuck? 🦜 Hint gives one hint at a time. After the last one, 🗝 Show the answer shows it, and the level counts as solved with help. A map you draw earns up to three stars: the fewer islands, the more stars.',
      'Pass a chapter’s 🎓 quiz to open the next chapter. The ⚓ Academy challenges are extra practice. Right-click an island to give it a name.',
    ],
    'level.welcome.q.4': 'The class notes', /* he-todo */
    'level.welcome.step.4': [ /* he-todo */
      'The game follows a set of class notes, one section for each chapter, from the first states to the limits of finite memory.',
      'In every level, “Read more in the class notes →” opens the section it comes from. 📖 Class notes on the home page opens them all, with a pirate ↔ CS dictionary at the end.',
      'That’s all you need: from here on, every chapter teaches itself. Fair winds!',
    ],
    'level.welcome.hints': [ /* he-todo */
      'Next page and Back turn the pages. Finish opens chapter 2. You can come back here any time from the home page.',
    ],
    'level.words-lesson.title': 'Words and Languages', /* he-todo */
    'level.words-lesson.goal': 'Learn what words and languages are: read each step and answer its question.', /* he-todo */
    'level.words-lesson.step.0': [ /* he-todo */
    'In computer science, the input to a machine is a word: a finite sequence of symbols from a fixed set, the alphabet Σ. With Σ = {r, b}, rbbr is a word of length 4, written |rbbr| = 4.',
    'The empty word, with no symbols at all, is a word too. It is written ε, and |ε| = 0.',
    'In this game the symbols are the colors the parrots squawk: r (red) and b (blue). A word is a voyage: rbb means red, then blue, then blue.',
    ],
    'level.words-lesson.q.0': 'Which of these are words over Σ = {r, b}?', /* he-todo */
    'level.words-lesson.q.0.why': 'rbb, ε and b are words over {r, b}. rgb is not: g is not in this Σ.', /* he-todo */
    'level.words-lesson.step.1': [ /* he-todo */
    'A language is a set of words. It can be finite, like {r, rb}, or infinite, like the set of all words that end with r.',
    'Every yes/no question about the input is a language: the set of all inputs it says yes to. A machine that answers the question for every input decides that language. So in this course, solving a yes/no problem means recognizing a language.',
    'For this question the parrots can also squawk g (green), so Σ = {r, b, g}.',
    ],
    'level.words-lesson.q.1': 'Ada’s rule for the log book: “the voyage has a green parrot”. Which language is this rule?', /* he-todo */
    'level.words-lesson.q.1.option.0': '{g}: the voyage with one green parrot', /* he-todo */
    'level.words-lesson.q.1.option.1': 'Every voyage with at least one g in it', /* he-todo */
    'level.words-lesson.q.1.option.2': 'Every voyage of length 1', /* he-todo */
    'level.words-lesson.q.1.option.3': '{r, b, g}: the three colors', /* he-todo */
    'level.words-lesson.q.1.why': 'The language is every input the rule says yes to: g, rg, gbb, rrrg, … infinitely many voyages. {g} is only one of them.', /* he-todo */
    'level.words-lesson.step.2': [ /* he-todo */
    'Powers save writing: wⁿ means the word w written n times in a row. So r³ = rrr and (rb)² = rbrb.',
    'w⁰ means w written zero times: the empty word. So w⁰ = ε for every word w.',
    ],
    'level.words-lesson.q.2': 'What is the length of (rbb)⁴?', /* he-todo */
    'level.words-lesson.q.2.why': '(rbb)⁴ = rbbrbbrbbrbb: 4 copies of a word of length 3, so 4 · 3 = 12. In general |wⁿ| = n · |w|.', /* he-todo */
    'level.words-lesson.hints': [ /* he-todo */
    'Step 1: a word may only use symbols of Σ, and the empty word counts.',
    'Step 2: a language holds every input the rule says yes to, not only the shortest one.',
    'Step 3: write (rbb)⁴ out, or multiply the length of rbb by 4.',
    ],

    'level.words-build.title': 'Parrot Words', /* he-todo */
    'level.words-build.round.0': 'Make a voyage of length 3: exactly 3 parrots. (The length of a voyage w is written |w|.)', /* he-todo */
    'level.words-build.roundDone.0': 'Any 3 parrots will do: there are 2 · 2 · 2 = 8 voyages of length 3.', /* he-todo */
    'level.words-build.round.1': 'Make the empty voyage: no parrots at all. Just press “Done”.', /* he-todo */
    'level.words-build.roundDone.1': 'That is the empty voyage, written ε. It is a real voyage, of length |ε| = 0.', /* he-todo */
    'level.words-build.round.2': 'Let u = rb and v = br. Make uv: the voyage u, then the voyage v.', /* he-todo */
    'level.words-build.roundDone.2': 'uv = rbbr. Writing voyages one after another is called concatenation. With ε nothing changes: εu = uε = u.', /* he-todo */
    'level.words-build.round.3': 'Make (rb)³: the voyage rb, 3 times in a row.', /* he-todo */
    'level.words-build.roundDone.3': '(rb)³ = rbrbrb. And (rb)⁰ = ε: written zero times.', /* he-todo */
    'level.words-build.goal': 'Make the voyage each round asks for: press the parrot buttons, then “Done”.', /* he-todo */

    'level.words-build.hints': [ /* he-todo */
      'The length counts parrots: rrb has length 3.',
      'For the empty voyage, don’t press any parrot.',
      'uv means: first u, then v, with nothing in between.',
    ],
    'level.words-sort.title': 'Which Voyages Win?', /* he-todo */
    'level.words-sort.round.0': 'Rule: “the last parrot is red”. Which voyages win?', /* he-todo */
    'level.words-sort.roundDone.0': 'The winning voyages form a set: {r, rr, br, rrr, …}. A set of voyages is called a language. This one has infinitely many voyages, but each voyage is finite.', /* he-todo */
    'level.words-sort.round.1': 'Rule: “an even number of red parrots”. Which voyages win?', /* he-todo */
    'level.words-sort.roundDone.1': 'ε wins: it has 0 red parrots, and 0 is even. The empty voyage is easy to forget.', /* he-todo */
    'level.words-sort.goal': 'Sort the voyages: for each one, say whether the rule says yes to it.', /* he-todo */
    'level.words-sort.q.0': 'How many voyages does the rule “the last parrot is red” say yes to?', /* he-todo */
    'level.words-sort.q.0.option.0': 'Finitely many: they could all be listed', /* he-todo */
    'level.words-sort.q.0.option.1': 'Infinitely many', /* he-todo */
    'level.words-sort.q.0.why': 'r, rr, br, rrr, …: a red parrot can end a voyage of any length. A language can be infinite even though every word in it is finite. That is why languages are described by rules, and soon by maps, instead of lists.', /* he-todo */

    'level.words-sort.hints': [ /* he-todo */
      'Read each voyage from left to right, parrot by parrot.',
      'How many reds does the empty voyage ε have?',
    ],
    'level.words-all.title': 'All the Voyages', /* he-todo */
    'level.words-all.round.0': 'Pick every voyage of length exactly 2. (This set is written Σ².)', /* he-todo */
    'level.words-all.roundDone.0': 'Σ² = {rr, rb, br, bb}: 2 choices for each parrot, so 2 · 2 = 4 voyages.', /* he-todo */
    'level.words-all.round.1': 'Pick every voyage of length at most 1.', /* he-todo */
    'level.words-all.roundDone.1': 'ε, r and b. The empty voyage has length 0, which is at most 1.', /* he-todo */
    'level.words-all.round.2': '∅ is the empty set: no voyages at all. {ε} is a set with exactly one voyage in it, the empty voyage. Which one is the set of all voyages of length 0?', /* he-todo */
    'level.words-all.roundDone.2': '{ε}: there is one voyage of length 0. {ε} is not ∅: one holds a voyage, the other holds nothing.', /* he-todo */
    'level.words-all.goal': 'Pick exactly the voyages of each set, then say which set holds the voyages of length 0.', /* he-todo */
    'level.words-all.q.0': 'How many voyages of length 5 are there over Σ = {r, b}?', /* he-todo */
    'level.words-all.q.0.why': 'Each of the 5 parrots is r or b: 2 · 2 · 2 · 2 · 2 = 2⁵ = 32. In general there are |Σ|ⁿ words of length n.', /* he-todo */

    'level.words-all.hints': [ /* he-todo */
      'The voyages are grouped by length: look at each group.',
      'Don’t forget the empty voyage ε, in the group of length 0.',
    ],
    'level.words-mix.title': 'Mixing Treasure Lists', /* he-todo */
    'level.words-mix.round.0': 'Pick every voyage of L ∪ K (union: in L, or in K, or in both).', /* he-todo */
    'level.words-mix.roundDone.0': 'L ∪ K = {r, b, rb, bb}. A voyage in both lists still appears once.', /* he-todo */
    'level.words-mix.round.1': 'Pick every voyage of L ∩ K (intersection: in L and in K).', /* he-todo */
    'level.words-mix.roundDone.1': 'L ∩ K = {rb, bb}.', /* he-todo */
    'level.words-mix.round.2': 'Pick the voyages of Lᶜ (complement: every voyage over Σ = {r, b} that is not in L), up to length 2.', /* he-todo */
    'level.words-mix.round.2.no': '{word} is in L, so it is not in Lᶜ.', /* he-todo */
    'level.words-mix.roundDone.2': 'ε, b, rr and br, and every longer voyage too: Lᶜ is infinite. The complement depends on the alphabet: it is everything in Σ* that is not in L.', /* he-todo */
    'level.words-mix.goal': 'Find the voyages of the union L ∪ K and the intersection L ∩ K, then give voyages of the complement Lᶜ.', /* he-todo */

    'level.words-mix.hints': [ /* he-todo */
      'For ∪, a voyage needs to be in at least one list; for ∩, in both.',
      'For the complement, start from all voyages and remove the ones in L. Is ε in L?',
    ],
    'level.words-star.title': 'One After Another, Again and Again', /* he-todo */
    'level.words-star.round.0': 'L = {r, rb} and K = {b}. Out of the voyages below, pick every voyage of LK (concatenation: a voyage of L, then straight away a voyage of K).', /* he-todo */
    'level.words-star.roundDone.0': 'LK = {rb, rbb}: r then b, and rb then b.', /* he-todo */
    'level.words-star.round.1': 'Pick the voyages of L* (star: any number of voyages of L, one after another, including none), up to length 3.', /* he-todo */
    'level.words-star.round.1.no': '{word} can’t be cut into pieces that are each r or rb, so it is not in L*.', /* he-todo */
    'level.words-star.roundDone.1': 'ε (none at all), r, rr, rb, rrr, rrb and rbr. The star always contains ε.', /* he-todo */
    'level.words-star.round.2': 'What is ∅*: any number of voyages from the empty set, one after another?', /* he-todo */
    'level.words-star.roundDone.2': '∅* = {ε}: even from an empty set you can take zero voyages, and zero voyages in a row make ε.', /* he-todo */
    'level.words-star.goal': 'Find the voyages of LK, give voyages of L*, then say what ∅* is.', /* he-todo */

    'level.words-star.hints': [ /* he-todo */
      'In LK, every voyage is a voyage of L followed straight away by a voyage of K.',
      'For L*, cut the voyage into pieces: every piece must be r or rb.',
    ],

    'level.red-sky.title': "התוכי האחרון שנשאר",
    'level.red-sky.intro': 'כל תוכי צורח צבע, והספינה הולכת בנתיב של הצבע הזה. האוצר קבור במפרץ האדום, אבל חופרים רק כשהמסע נגמר: סיימו במפרץ האדום כדי לנצח.', /* he-todo: the intro now points to the tasks */
    'level.red-sky.island.H': 'הנמל',
    'level.red-sky.island.C': 'המפרץ האדום',
    'level.red-sky.hints': [
      'במפה הזו רק התוכי האחרון חשוב.',
      'נסו מילה שמסתיימת בתוכי אדום, כמו r או br.',
    ],

    'level.red-sky.task.pass': 'Now sail over Red Cove, but end the voyage somewhere else.', /* he-todo */
    'level.red-sky.taskMiss.pass': 'That voyage never reaches Red Cove. Pass over it on the way.', /* he-todo */
    'level.red-sky.taskDone.pass': 'The ship passed over the treasure, but Ada digs only where the voyage ends.', /* he-todo */
    'level.voyages-lesson.title': 'Following the Parrots', /* he-todo */
    'level.voyages-lesson.goal': 'Learn how a treasure map reads a voyage: read each step and answer its question.', /* he-todo */
    'level.voyages-lesson.step.0': [ /* he-todo */
      'A finite automaton is a machine that reads a word one symbol at a time. It has a finite set of states Q, and it starts in one of them, the start state q₀. For each state q and symbol σ, the transition δ(q, σ) is the state it moves to next.',
      'In this game an automaton is a treasure map. Islands are states, and the starting island, where the “start” arrow points, is q₀. Each parrot squawks one color, and the ship follows the route of that color from the island it is on: a route is a transition.',
    ],
    'level.voyages-lesson.q.0': 'The ship starts at the starting island. Where is it after the voyage rb? Click that island.', /* he-todo */
    'level.voyages-lesson.q.0.why': 'Red leads from the starting island to Red Cove, and blue leads from Red Cove back to the starting island.', /* he-todo */
    'level.voyages-lesson.step.1': [ /* he-todo */
      'Some states are accepting states, the set F. On the map they are the treasure islands, marked with a red X.',
      'The machine accepts a word when its run ends in an accepting state. Passing through one on the way doesn’t count: Ada digs only where the voyage ends. The set of all words a map accepts is its language, L(M).',
    ],
    'level.voyages-lesson.q.1': 'The voyage rb passes Red Cove, the treasure island, and ends on the starting island. Does it win?', /* he-todo */
    'level.voyages-lesson.q.1.option.0': 'Yes: it passed the treasure.', /* he-todo */
    'level.voyages-lesson.q.1.option.1': 'No: it ends on an island without treasure.', /* he-todo */
    'level.voyages-lesson.q.1.why': 'Only the end of the run counts: rb ∉ L(M), but r and rbr are in L(M).', /* he-todo */
    'level.voyages-lesson.step.2': [ /* he-todo */
      'On this map every island has exactly one route of each color. So every word has exactly one run, and its answer is never in doubt. A machine like this is a DFA: a deterministic finite automaton.',
      'A language that some DFA accepts is called a regular language. Most of this voyage is about which languages are regular, and why.',
      'The map below has one route too many.',
    ],
    'level.voyages-lesson.q.2': 'Click a route that stops this map from being a DFA.', /* he-todo */
    'level.voyages-lesson.q.2.why': 'The starting island has two red routes, so after a red parrot the ship could go two ways. Remove either one and the map is a DFA again.', /* he-todo */
    'level.voyages-lesson.hints': [ /* he-todo */
      'Step 1: follow red from the starting island, then blue from where the ship is.',
      'Step 2: Ada digs only where the voyage ends.',
      'Step 3: look for an island with two routes of the same color.',
    ],

    'level.empty-voyage.title': 'The Empty Voyage', /* he-todo */
    'level.empty-voyage.goal': 'Predict how the empty voyage ε ends on each map: the voyage with no parrots at all.', /* he-todo */
    'level.empty-voyage.q.0': 'On any map, how can you tell whether the empty voyage wins?', /* he-todo */
    'level.empty-voyage.q.0.option.0': 'It wins exactly when the starting island has treasure.', /* he-todo */
    'level.empty-voyage.q.0.option.1': 'It wins when some island has treasure.', /* he-todo */
    'level.empty-voyage.q.0.option.2': 'It wins when a route leads from the starting island to treasure.', /* he-todo */
    'level.empty-voyage.q.0.option.3': 'It never wins: with no parrots, the ship goes nowhere.', /* he-todo */
    'level.empty-voyage.q.0.why': 'With no parrots the ship never leaves: δ*(q₀, ε) = q₀. So ε ∈ L(M) exactly when q₀ ∈ F.', /* he-todo */
    'level.empty-voyage.island.H': 'Harbor', /* he-todo */
    'level.empty-voyage.island.T': '', /* he-todo */
    'level.empty-voyage.map0.island.H': 'Harbor', /* he-todo */
    'level.empty-voyage.map0.island.T': '', /* he-todo */
    'level.empty-voyage.map1.island.H': 'Harbor', /* he-todo */
    'level.empty-voyage.map1.island.T': '', /* he-todo */
    'level.empty-voyage.hints': [ /* he-todo */
    'With no parrots, the ship never leaves.',
    'Where does the ship start? Is there treasure there?',
    ],

    'level.sink.title': 'The Sink', /* he-todo */
    'level.sink.goal': 'Complete this partial map: add one island that no ship ever leaves, and send every missing route there. The same voyages must still win.', /* he-todo */
    'level.sink.describe': 'Treasure for the voyages rb, rbrb, rbrbrb, …, and for no other voyage. Every island needs a red route and a blue route.', /* he-todo */
    'level.sink.hints': [ /* he-todo */
    'Draw a new island without treasure. Give it a red loop and a blue loop: once there, a ship stays.',
    'From the start, the blue route is missing. Where should it go?',
    'Every route that was missing goes to the new island.',
    ],

    'level.sink.q.0': 'Any map with missing routes can be completed without changing which voyages win. What is the fewest new islands that is always enough?', /* he-todo */
    'level.sink.q.0.option.0': 'One for every missing route', /* he-todo */
    'level.sink.q.0.option.1': 'One for every island that is missing a route', /* he-todo */
    'level.sink.q.0.option.2': 'One, whatever the map', /* he-todo */
    'level.sink.q.0.option.3': 'One for every color', /* he-todo */
    'level.sink.q.0.why': 'One sink is always enough: every missing route goes to it, and its own routes loop back to it. A voyage that was lost at sea before now ends in the sink, still without treasure, so the same voyages win.', /* he-todo */

    'level.captains-table.title': 'The Captain’s Table', /* he-todo */
    'level.captains-table.goal': 'Write each map as a table: mark the start state and the accepting states, and fill in where every route leads.', /* he-todo */
    'level.captains-table.round.0': 'Fill in the table of this map.', /* he-todo */
    'level.captains-table.round.1': 'This map has missing routes. Fill in its table: where a route is missing, choose —.', /* he-todo */
    'level.captains-table.roundDone.0': 'That is the map’s transition function δ, written as a table.', /* he-todo */
    'level.captains-table.island.H': 'Harbor', /* he-todo */
    'level.captains-table.island.C': 'Red Cove', /* he-todo */
    'level.captains-table.map0.island.H': 'Harbor', /* he-todo */
    'level.captains-table.map0.island.C': 'Red Cove', /* he-todo */
    'level.captains-table.map1.island.A': '', /* he-todo */
    'level.captains-table.map1.island.B': '', /* he-todo */
    'level.captains-table.map1.island.C': '', /* he-todo */
    'level.captains-table.hints': [ /* he-todo */
    'The start state has the arrow from “Start”. The accepting states are the treasure islands.',
    'Read each row on the map: from that island, follow the red route, then the blue one.',
    'A route that loops back to the same island leads to that same state.',
    ],

    'level.table-draw.title': 'From Table to Map', /* he-todo */
    'level.table-draw.goal': 'Draw the map that this table describes. The starting island, q₀, is drawn for you.', /* he-todo */
    'level.table-draw.q.0': 'Which voyages win on the map you drew?', /* he-todo */
    'level.table-draw.q.0.option.0': 'The voyages with exactly one blue parrot.', /* he-todo */
    'level.table-draw.q.0.option.1': 'The voyages whose number of blue parrots is 1, 4, 7, 10, …', /* he-todo */
    'level.table-draw.q.0.option.2': 'The voyages with an odd number of blue parrots.', /* he-todo */
    'level.table-draw.q.0.option.3': 'The voyages that end with a blue parrot.', /* he-todo */
    'level.table-draw.q.0.why': 'Blue moves the ship one step around the circle q₀ → q₁ → q₂ → q₀, and red keeps it in place. So the ship ends on q₁, the treasure, exactly when the number of blues leaves remainder 1 when divided by 3.', /* he-todo */
    'level.table-draw.describe': 'The map of the table: three islands, a red route and a blue route from each.', /* he-todo */
    'level.table-draw.island.A': '', /* he-todo */

    'level.table-draw.hints': [ /* he-todo */
    'The table has three rows, so the map has three islands. The harbor is q₀.',
    'The * marks the treasure island.',
    'Red routes all loop back to their own island. Blue routes go round in a circle: q₀ → q₁ → q₂ → q₀.',
    ],

    'level.what-map-wants.title': 'What Does This Map Want?', /* he-todo */
    'level.what-map-wants.goal': 'Find out which voyages win on this map, then choose the sentence that describes them exactly.', /* he-todo */
    'level.what-map-wants.island.A': '', /* he-todo */
    'level.what-map-wants.island.B': '', /* he-todo */
    'level.what-map-wants.round.0': 'Which voyages win on this map? Answer for each one.', /* he-todo */
    'level.what-map-wants.round.1': 'Which sentence describes exactly the winning voyages of this map?', /* he-todo */
    'level.what-map-wants.round.1.option.0': 'The voyages that end with a red parrot.', /* he-todo */
    'level.what-map-wants.round.1.option.1': 'The voyages that end with a red parrot, and the empty voyage.', /* he-todo */
    'level.what-map-wants.round.1.option.2': 'The voyages that contain a red parrot.', /* he-todo */
    'level.what-map-wants.round.1.option.3': 'The voyages with more red parrots than blue ones.', /* he-todo */
    'level.what-map-wants.roundDone.1': 'The harbor has treasure, so the empty voyage wins too. The language of this map is {ε} ∪ {w : w ends with r}.', /* he-todo */
    'level.what-map-wants.hints': [ /* he-todo */
    'Sail each voyage in your head: red always leads to the harbor, blue always to the other island.',
    'Don’t forget the empty voyage: where does it end?',
    ],

    'level.twin-lagoons.title': 'Across and Back', /* he-todo */
    'level.twin-lagoons.goal': 'Name each island by what it represents about the voyage so far. Then win twice: with any voyage, then with the shortest one.', /* he-todo */
    'level.twin-lagoons.task.labelAll': 'Name each island by what it represents about the voyage so far: right-click it, or press and hold. Use your own words: names are never checked.', /* he-todo */
    'level.twin-lagoons.island.E': '', /* he-todo */
    'level.twin-lagoons.island.W': '', /* he-todo */
    'level.twin-lagoons.hints': [ /* he-todo */
      'Each red parrot sends the ship to the other island; blue parrots keep it where it is.',
      'Count the red parrots so far. Where is the ship after an even number of them?',
      'No parrots at all is a voyage too. How long is it?',
    ],

    'level.narrow-straits.title': "אבודים בים",
    'level.narrow-straits.intro': 'לא לכל אי יש נתיב מכל צבע. אם תוכי קורא צבע שאין לו נתיב, הספינה אובדת בים והמסע נגמר.',
    'level.narrow-straits.island.P': "התחלה",
    'level.narrow-straits.island.S': "",
    'level.narrow-straits.island.G': "",
    'level.narrow-straits.hints': [
      'מההתחלה יוצא רק נתיב אדום.',
      'לאוצר מגיעים באדום ואז בכחול. אפשר לעשות את זה יותר מפעם אחת?',
      'rb מנצח, וגם rbrb.',
    ],
    'level.lost-lesson.title': 'Missing Routes', /* he-todo */
    'level.lost-lesson.goal': 'Learn what happens when a route is missing: read each step and answer its question.', /* he-todo */
    'level.lost-lesson.step.0': [ /* he-todo */
      'A map doesn’t have to draw every route. If a parrot squawks a color that has no route from the ship’s island, the ship is lost at sea: the run stops, and the word is rejected, whatever parrots come after.',
      'A DFA with missing transitions is a partial DFA. A DFA with a transition for every state and every symbol is complete.',
    ],
    'level.lost-lesson.q.0': 'This map has two colors and three islands. How many routes are missing?', /* he-todo */
    'level.lost-lesson.q.0.why': 'A complete map has a red and a blue route from each of the 3 islands: 6 routes. This one has 3, so 3 are missing: blue from the starting island, red from the middle island, and blue from the treasure island.', /* he-todo */
    'level.lost-lesson.step.1': [ /* he-todo */
      'So a voyage can now end in three ways: 💰 on treasure (accepted), 🏝 stranded on an island without treasure (rejected), or 🫧 lost at sea (rejected).',
    ],
    'level.lost-lesson.q.1': 'Give a voyage that ends 🏝 stranded: on an island without treasure, without getting lost at sea.', /* he-todo */
    'level.lost-lesson.q.1.why': 'For example ε, r or rbr. Stranded and lost voyages are both rejected: only the way they end is different.', /* he-todo */
    'level.lost-lesson.hints': [ /* he-todo */
      'Step 1: each island should have one route of each color. Count the routes each island has.',
      'Step 2: the starting island has no treasure. Where is the ship after no parrots at all?',
    ],

    'level.two-steps.title': 'אדום, ואז כחול',
    'level.two-steps.intro': "רק מסע ששני התוכים האחרונים שלו הם אדום ואז כחול מסתיים על האוצר.",
    'level.two-steps.island.A': "עדיין כלום",
    'level.two-steps.island.B': "באמצע הדרך",
    'level.two-steps.island.C': "הגענו",
    'level.two-steps.hints': [
      'רק שני התוכים האחרונים חשובים.',
      'סיימו בתוכי אדום ואחריו כחול.',
    ],

    'level.cloning-machine.title': 'מכונת השכפול',
    'level.cloning-machine.goal': 'Sail a voyage that wins. A red parrot at the Cloning Dock splits the ship: one clone stays, one sails on. You win if any clone ends on treasure.', /* he-todo */
    'level.cloning-machine.island.Q0': "מספנת השכפול",
    'level.cloning-machine.island.Q1': "עוד שניים",
    'level.cloning-machine.island.Q2': "עוד אחד",
    'level.cloning-machine.island.Q3': "ההימור הצליח!",
    'level.cloning-machine.note.Q0': 'שיבוט אחד תמיד מחכה כאן.',
    'level.cloning-machine.note.Q1': 'השיבוט הזה מהמר שהתוכי האדום היה השלישי מהסוף.',
    'level.cloning-machine.note.Q2': 'עוד תוכי אחד.',
    'level.cloning-machine.note.Q3': 'ההימור הצליח, אם לא נשארו תוכים.',
    'level.cloning-machine.hints': [
      'תוכי אדום במספנת השכפול שולח שיבוט לכיוון האוצר.',
      'אחר כך השיבוט הזה צריך בדיוק עוד שני תוכים, בכל צבע: שמות האיים סופרים אותם לאחור.',
      'כלומר התוכי השלישי מהסוף חייב להיות אדום. נסו rbb.',
    ],

    'level.cloning-machine.map0.island.Tbbb': '…bbb', /* he-todo */
    'level.cloning-machine.map0.island.Tbbr': '…bbr', /* he-todo */
    'level.cloning-machine.map0.island.Tbrb': '…brb', /* he-todo */
    'level.cloning-machine.map0.island.Tbrr': '…brr', /* he-todo */
    'level.cloning-machine.map0.island.Trbb': '…rbb', /* he-todo */
    'level.cloning-machine.map0.island.Trbr': '…rbr', /* he-todo */
    'level.cloning-machine.map0.island.Trrb': '…rrb', /* he-todo */
    'level.cloning-machine.map0.island.Trrr': '…rrr', /* he-todo */

    'level.clones-sink.title': 'Clones Sink', /* he-todo */
    'level.clones-sink.goal': 'This cloning map is partial: some islands have no route of some color, and a clone with no route sinks. Before each voyage, click every island where a clone will be at the end (none, if every clone sinks), and say whether the voyage wins.', /* he-todo */
    'level.clones-sink.island.A': '', /* he-todo */
    'level.clones-sink.island.B': '', /* he-todo */
    'level.clones-sink.island.C': '', /* he-todo */
    'level.clones-sink.hints': [ /* he-todo */
    'Move every clone one parrot at a time. A clone with no route of that color sinks.',
    'On the harbor, red makes two clones; blue makes every clone there sink.',
    'If no clone is left, no clone can dig: the voyage loses, and it stays lost whatever the parrots say next.',
    ],

    'level.sea-currents.title': 'זרמי ים',
    'level.sea-currents.goal': 'Sail a voyage that wins. Grey routes are sea currents: a clone is carried along them at once, without a parrot, and the ship stays too.', /* he-todo */
    'level.sea-currents.island.P': 'הנמל',
    'level.sea-currents.island.F': 'הצומת',
    'level.sea-currents.island.B': 'השונית הכחולה',
    'level.sea-currents.island.G': 'השונית הירוקה',
    'level.sea-currents.note.F': 'כאן הזרמים מפצלים את הספינה.',
    'level.sea-currents.note.B': 'רק תוכים כחולים מאז הצומת.',
    'level.sea-currents.note.G': 'רק תוכים ירוקים מאז הצומת.',
    'level.sea-currents.hints': [
      'הזרמים בצומת נושאים שיבוטים לשתי השוניות בחינם.',
      'אחרי התוכי האדום, השתמשו רק בכחולים או רק בירוקים.',
      'אפילו r לבד מנצח: הזרמים נושאים שיבוט ישר לשונית.',
    ],

    'level.memory-islands.title': 'Memory Islands', /* he-todo */
    'level.memory-islands.intro': 'A map can’t remember the whole voyage: it only knows which island the ship is on. So each island stands for one fact about the voyage so far. On this map, red parrots send the ship across and blue parrots keep it where it is. What does each island remember?', /* he-todo */
    'level.memory-islands.island.E': '', /* he-todo */
    'level.memory-islands.island.W': '', /* he-todo */
    'level.memory-islands.option.0': 'Last parrot was red', /* he-todo */
    'level.memory-islands.option.1': 'Even number of parrots', /* he-todo */
    'level.memory-islands.option.2': 'Even number of reds', /* he-todo */
    'level.memory-islands.option.3': 'Last parrot was blue', /* he-todo */
    'level.memory-islands.option.4': 'Odd number of reds', /* he-todo */
    'level.memory-islands.found': 'Each island holds one fact, and every parrot keeps the facts true.', /* he-todo */
    'level.memory-islands.hints': [ /* he-todo */
    'Sail r and rr in your head. Where does each voyage end?',
    'Blue parrots never move the ship, so the sentence can’t be about blue parrots or about the last parrot.',
    'The harbor is where the ship is after no parrots at all: zero reds.',
    ],


    'level.chart-rr.title': 'Two Reds in a Row', /* he-todo */
    'level.chart-rr.goal': 'Draw a map with treasure exactly when the voyage has two red parrots in a row somewhere, like brrb.', /* he-todo */
    'level.chart-rr.describe': 'Treasure exactly when the voyage contains rr: two reds in a row.', /* he-todo */
    'level.chart-rr.island.A': '', /* he-todo */
    'level.chart-rr.hints': [ /* he-todo */
      'Three things to represent: no rr yet and the last parrot wasn’t red; no rr yet and the last one was red; rr found.',
      'Once rr is found, every route stays on that island.',
      'From “the last one was red”, a blue parrot breaks the pair.',
    ],

    'level.chart-ends-rb.title': 'Ends with Red-Blue', /* he-todo */
    'level.chart-ends-rb.goal': 'Draw a map with treasure exactly when the last two parrots are red, then blue.', /* he-todo */
    'level.chart-ends-rb.describe': 'Treasure exactly when the voyage ends with rb.', /* he-todo */
    'level.chart-ends-rb.island.A': '', /* he-todo */
    'level.chart-ends-rb.hints': [ /* he-todo */
      'Each island represents how much of rb the voyage has just seen: nothing, r, or rb.',
      'From “just saw rb”, a red parrot may start a new rb.',
      'Test rbrb and rbb under the map.',
    ],
    'level.chart-ends-rb.q.0': 'How many islands does the smallest map for “the voyage ends with rbr” need?', /* he-todo */
    'level.chart-ends-rb.q.0.why': 'One for each beginning of rbr that the voyage may have just seen: nothing, r, rb and rbr. In general, “ends with w” needs |w| + 1 islands.', /* he-todo */

    'level.chart-owe-blue.title': 'Every Red Owes a Blue', /* he-todo */
    'level.chart-owe-blue.goal': 'Draw a map with treasure exactly when every red parrot is followed right away by a blue one. A voyage that breaks the rule can never win again. Every island needs a red route and a blue route.', /* he-todo */
    'level.chart-owe-blue.describe': 'Treasure exactly when every red parrot is followed right away by a blue one: ε, b, rb, rbb and brb win; r, rr and rbr don’t.', /* he-todo */
    'level.chart-owe-blue.island.A': '', /* he-todo */
    'level.chart-owe-blue.hints': [ /* he-todo */
      'Each island represents one of three things: “all debts paid”, “a red owes a blue”, or “the rule is broken”.',
      'Once broken, always broken: an island whose routes all loop back to it.',
      'A voyage that ends with a red still owes a blue, so it doesn’t win.',
    ],

    'level.prove-it.title': 'Prove It', /* he-todo */
    'level.prove-it.goal': 'This map should find treasure exactly when the voyage has two reds in a row. Each island’s name is what it represents: a sentence that should be true whenever the ship is there. One route breaks its sentences: find it by checking the routes, not by guessing voyages.', /* he-todo */
    'level.prove-it.island.A': 'No rr; last not red', /* he-todo */
    'level.prove-it.island.L': 'No rr; last red', /* he-todo */
    'level.prove-it.island.F': 'rr found', /* he-todo */
    'level.prove-it.found': 'It should lead to “No rr; last not red”. The voyage rbr shows the bug: it wins here without two reds in a row.', /* he-todo */
    'level.prove-it.hints': [ /* he-todo */
    'Take each route with its two sentences. Does the first one, plus the parrot, make the second one true?',
    'Look at the routes that leave “No rr; last red”.',
    'After a blue parrot, can the last parrot be red?',
    ],

    'level.chart-remainders.title': 'Remainders', /* he-todo */
    'level.chart-remainders.goal': 'Read the voyage as a binary number, with red for 1 and blue for 0: rrb is 110, which is 6. Draw a map with treasure exactly when that number is divisible by 3 (the empty voyage counts as 0). A clue: adding a digit c at the end turns a number n into 2n + c.', /* he-todo */
    'level.chart-remainders.describe': 'Treasure exactly when the voyage, read as a binary number (r = 1, b = 0), is divisible by 3. The empty voyage counts as 0.', /* he-todo */
    'level.chart-remainders.island.A': '', /* he-todo */
    'level.chart-remainders.hints': [ /* he-todo */
      'Each island represents the remainder of the number so far when divided by 3: 0, 1 or 2.',
      'If the remainder is r and the next digit is c, the new remainder is (2r + c) mod 3.',
      'From remainder 1: blue (0) gives 2, and red (1) gives 0.',
    ],

    'level.chart-last-red.title': "המפה הראשונה שלכם",
    'level.chart-last-red.describe': 'אוצר בדיוק כשהתוכי האחרון אדום.',
    'level.chart-last-red.island.A': '', /* he-todo */
    'level.chart-last-red.goal': 'Draw a map with treasure exactly when the last parrot is red. Start by asking what each island must represent about the voyage so far: one island for each answer.', /* he-todo */

    'level.chart-last-red.hints': [ /* he-todo */
      'Ask: what must each island represent about the voyage so far? Here, only whether the last parrot was red.',
      'Draw one island for each answer: “the last parrot was red” and “it wasn’t”.',
      'Routes: for each island and color, ask “if this was true and this parrot squawks, what is true now?” Every red route goes to “the last parrot was red”, every blue route to the other island.',
      'Starting island and treasure: the empty voyage has no last parrot, so the starting island is “it wasn’t”. The treasure goes on “the last parrot was red”.',
    ],

    'level.chart-captains-log.title': 'יומן הקפטנית',
    'level.chart-captains-log.goal': 'The captain’s log lists voyages that found treasure and voyages that didn’t. Draw a map that agrees with every entry. A missing route means the ship is lost at sea.', /* he-todo */
    'level.chart-captains-log.describe': 'הסכימו עם כל רשומה ביומן.',
    'level.chart-captains-log.island.A': '', /* he-todo */
    'level.chart-captains-log.hints': [
      'כל מסע מנצח ביומן הוא rb שחוזר על עצמו.',
      'נתיבים חסרים עוזרים כאן: כל תוכי לא נכון צריך להטביע את הספינה.',
      'שלושה איים מספיקים: ההתחלה, אי אחרי אדום, ואי אוצר אחרי אדום־כחול, שחוזר באדום.',
    ],

    'level.chart-three-lagoons.title': "משולש ברמודה",
    'level.chart-three-lagoons.goal': 'The three lagoons are drawn and locked (🔒). Name each one by what it represents about the voyage so far, then finish the map: every lagoon needs a red route and a blue route. Treasure exactly when the number of red parrots is 0, 3, 6, …', /* he-todo */
    'level.chart-three-lagoons.describe': 'אוצר בדיוק כשמספר התוכים האדומים הוא 0, 3, 6, …',
    'level.chart-three-lagoons.island.Z': '', /* he-todo */
    'level.chart-three-lagoons.island.O': '', /* he-todo */
    'level.chart-three-lagoons.island.T': '', /* he-todo */
    'level.chart-three-lagoons.hints': [ /* he-todo */
      'Each lagoon represents the number of reds so far, divided by 3: only its remainder, 0, 1 or 2.',
      'A red parrot moves the ship on to the next lagoon, around the triangle.',
      'A blue parrot doesn’t change the count, so it loops back to the same lagoon.',
    ],

    'level.chart-cloning.title': "בנו מכונת שכפול משלכם",
    'level.chart-cloning.goal': 'Draw a map, with clones if you like, that finds treasure exactly when the second-to-last parrot is red. Two routes of the same color from one island split the ship.', /* he-todo */
    'level.chart-cloning.describe': 'אוצר בדיוק כשהתוכי השני מהסוף אדום.',
    'level.chart-cloning.island.A': '', /* he-todo */
    'level.chart-cloning.hints': [
      'תנו לנמל להשאיר שיבוט שמחכה לנצח: לולאה בשני הצבעים.',
      'בתוכי אדום, שלחו גם שיבוט שמהמר שהאדום הזה הוא השני מהסוף.',
      'השיבוט הזה צריך בדיוק עוד תוכי אחד, בכל צבע, כדי להגיע לאי האוצר.',
    ],

    'level.code-concat.title': "מצאו את הביטוי",
    'level.code-concat.goal': 'Write the parrot code for exactly the voyages that win on each map, in the code box (type it, or press the buttons).', /* he-todo */
    'level.code-concat.round.0': 'Only one voyage wins. Letters stand for parrots, in order.', /* he-todo */
    'level.code-concat.round.1': 'Two different voyages win: join them with ∪ (“or”).', /* he-todo */
    'level.code-concat.round.2': 'The ship can circle at the start: a star * means “any number of times”, including none.', /* he-todo */
    'level.code-concat.map1.island.A': "Circling in Blue", /* he-todo */
    'level.code-concat.map1.island.B': "One Red, Done", /* he-todo */
    'level.code-concat.island.A': "",
    'level.code-concat.island.B': "",
    'level.code-concat.island.C': "",
    'level.code-concat.hints': [
      'לכו בדרך היחידה מההתחלה אל האוצר.',
      'תוכי אדום, ואז כחול. בקוד תוכים כותבים את זה rb.',
    ],

    'level.code-union.title': "זה או זה",
    'level.code-union.intro': 'שני מסעות שונים מגיעים לאוצר. בקוד תוכים, הסימן ∪ (איחוד) פירושו „או”.',
    'level.code-union.island.A': "",
    'level.code-union.island.B': "",
    'level.code-union.island.C': "",
    'level.code-union.hints': [
      'מסע אחד עובר דרך האי האמצעי; השני הולך ישר אל האוצר.',
      'דרך האי האמצעי זה rb. ישר לשם זה g.',
      'חברו אותם עם „או”: rb∪g.',
    ],

    'level.code-star.title': "תנו לכוכב להוביל אתכם",
    'level.code-star.intro': 'הספינה יכולה להסתובב במקום שבו התחילה כמה שתרצה. בקוד תוכים, הכוכב * פירושו „כל מספר פעמים”, וזה כולל אפס פעמים.',
    'level.code-star.island.A': "מסתובבים בכחול",
    'level.code-star.island.B': "אדום אחד, וסיימנו",
    'level.code-star.hints': [
      'תוכים כחולים משאירים את הספינה מסתובבת במקום שבו התחילה, כמה שתרצו.',
      'כל מספר של כחולים זה b*. ואז תוכי אדום אחד כדי להגיע לאוצר.',
      'b*r',
    ],

    'level.code-to-chart.title': 'מקוד למפה',
    'level.code-to-chart.goal': 'Draw a map whose winning voyages are exactly the ones this code describes.', /* he-todo */
    'level.code-to-chart.describe': 'אוצר בדיוק במסעות שהקוד הזה מתאר.',
    'level.code-to-chart.island.A': "",
    'level.code-to-chart.hints': [
      'קראו את הקוד: תוכי אדום, ואז כל מספר של תוכים כחולים או ירוקים.',
      'אחרי התוכי האדום המסע יכול להיגמר, ולכן באי הזה נמצא האוצר.',
      'תנו לאי האוצר לולאה כחולה ולולאה ירוקה.',
    ],

    'level.code-lagoons.title': "מפצחים את הזוגיות",
    'level.code-lagoons.goal': 'This map finds treasure after an even number of red parrots. Write its parrot code. Tip: first remove the island for an odd number of reds. Which code route from the other island back to itself replaces it?', /* he-todo */
    'level.code-lagoons.q.0': 'You have turned code into a map, and a map into code. Removing islands one by one works on every map. Pick every true statement.', /* he-todo */
    'level.code-lagoons.q.0.option.0': 'Every map has parrot code', /* he-todo */
    'level.code-lagoons.q.0.option.1': 'Every parrot code has a map', /* he-todo */
    'level.code-lagoons.q.0.option.2': 'Some languages have a map but no parrot code', /* he-todo */
    'level.code-lagoons.q.0.option.3': 'Parrot code can describe voyages that no map can', /* he-todo */
    'level.code-lagoons.q.0.why': 'This is Kleene’s theorem: maps and parrot code describe exactly the same languages, the regular languages. Removing islands one by one turns any map into code, and gluing small maps with currents turns any code into a map.', /* he-todo */
    'level.code-lagoons.island.E': 'Even reds so far', /* he-todo */
    'level.code-lagoons.island.W': 'Odd reds so far', /* he-todo */
    'level.code-lagoons.hints': [ /* he-todo */
      'Think of a winning voyage as trips that start and end on “Even reds so far”.',
      'Each trip is either a blue parrot (b) or a visit to the odd island: red, any number of blues, red (rb*r).',
      'Any number of such trips: (b∪rb*r)*',
    ],

    'level.code-to-clones.title': "מקוד למפה: שיבוטים",
    'level.code-to-clones.goal': 'Draw a map whose winning voyages are exactly the ones this code describes. Cloning machines are allowed, and with them the map can be very small.', /* he-todo */
    'level.code-to-clones.describe': 'אוצר בדיוק במסעות שהקוד הזה מתאר.',
    'level.code-to-clones.island.A': '', /* he-todo */
    'level.code-to-clones.hints': [
      'הקוד אומר: כל מסע שמסתיים באדום ואז כחול.',
      'השאירו שיבוט מחכה במספנת השכפול: לולאה אדומה ולולאה כחולה.',
      'בתוכי אדום, שלחו גם שיבוט הלאה: אדום לאי חדש, ואז כחול לאוצר.',
    ],

    'level.code-current.title': "הפרד ומשול",
    'level.code-current.goal': 'A sea current leaves straight from the starting island, so a clone reaches the Red Reef before any parrot speaks. Write the parrot code for this map.', /* he-todo */
    'level.code-current.island.P': '', /* he-todo */
    'level.code-current.island.R': 'השונית האדומה',
    'level.code-current.island.G': 'השונית הירוקה',
    'level.code-current.note.R': 'עד עכשיו רק תוכים אדומים.',
    'level.code-current.note.G': 'תוכי כחול, ואחריו רק ירוקים.',
    'level.code-current.hints': [
      'יש שני סוגים של מסעות מנצחים: אחד לכל שונית.',
      'בזכות הזרם מגיעים לשונית האדומה בלי תוכים בכלל, כך שאפילו המסע הריק מנצח. זה מתאים ל־r*.',
      'השונית הירוקה: תוכי כחול אחד, ואז כל מספר של ירוקים. ביחד: r*∪bg*',
    ],

    'level.predict-red-sky.title': "ניחוש: התוכי האחרון שנשאר",
    'level.predict-red-sky.goal': 'Before each voyage sails, predict how it ends: 💰 on treasure, or 🏝 stranded on an island without treasure. Then watch it sail.', /* he-todo */
    'level.predict-red-sky.q.0': 'What decides whether a voyage wins on this map?', /* he-todo */
    'level.predict-red-sky.q.0.option.0': 'The last parrot: the voyage wins exactly when it is red.', /* he-todo */
    'level.predict-red-sky.q.0.option.1': 'Whether any parrot is red.', /* he-todo */
    'level.predict-red-sky.q.0.option.2': 'Whether the ship passes Red Cove.', /* he-todo */
    'level.predict-red-sky.q.0.option.3': 'Whether there are more red parrots than blue ones.', /* he-todo */
    'level.predict-red-sky.q.0.why': 'Every red route leads to Red Cove and every blue route to the starting island, so the ship ends where the last parrot sends it. The language of this map is L(M) = {w : w ends with r}.', /* he-todo */
    'level.predict-red-sky.hints': [
      'במפה הזו רק התוכי האחרון חשוב.',
      'גם בלי תוכים בכלל זה מסע: הספינה פשוט לא יוצאת מהנמל.',
    ],

    'level.predict-straits.title': "ניחוש: אבודים בים",
    'level.predict-straits.goal': 'Before each voyage sails, predict how it ends: 💰 on treasure, 🏝 stranded, or 🫧 lost at sea. Then watch it sail.', /* he-todo */
    'level.predict-straits.hints': [
      'מההתחלה יש רק נתיב אדום, ולכן מסע שמתחיל בכחול אובד מיד.',
      'מהאי האמצעי רק כחול ממשיך; מהאוצר רק אדום.',
    ],

    'level.predict-clones.title': 'נחשו את השיבוטים',
    'level.predict-clones.goal': 'Before each voyage sails, click every island where a clone will be when the parrots are done, and say whether the voyage wins. Then watch it sail.', /* he-todo */
    'level.predict-clones.hints': [
      'שיבוט אחד תמיד נשאר במספנת השכפול.',
      'כל תוכי אדום במספנת השכפול שולח שיבוט חדש אל „עוד שניים”. כל שאר השיבוטים מתקדמים אי אחד, בכל צבע.',
      'שיבוט על „ההימור הצליח!” טובע אם עוד תוכי מדבר.',
    ],

    'level.predict-clones.island.Q0': '', /* he-todo */
    'level.predict-clones.island.Q1': '', /* he-todo */
    'level.predict-clones.island.Q2': '', /* he-todo */
    'level.predict-clones.island.Q3': '', /* he-todo */

    'level.predict-currents.title': 'נחשו את הזרמים',
    'level.predict-currents.goal': 'Before each voyage sails, click every island where a clone will be when the parrots are done, currents included, and say whether the voyage wins.', /* he-todo */
    'level.predict-currents.hints': [
      'זרמים פועלים מיד: הגעה לצומת פירושה שיבוטים גם בשתי השוניות.',
      'בשונית, תוכי בצבע האחר מטביע את השיבוט הזה.',
    ],

    'level.differ-last-red.title': 'מצאו את ההבדל',
    'level.differ-last-red.goal': 'Find a voyage that ends on treasure on one map but not on the other.', /* he-todo */
    'level.differ-last-red.hints': [
      'השוו את המפות נתיב אחרי נתיב: רק נתיב אחד שונה.',
      'הסתכלו על הנתיב הכחול מהמפרץ האדום.',
      'נסו אדום, ואז כחול: rb.',
    ],

    'level.differ-lagoons.title': 'Look-alikes', /* he-todo */
    'level.differ-lagoons.goal': 'For each pair of maps, find a voyage that ends on treasure on one map but not on the other. If no voyage can, press “They are the same”.', /* he-todo */
    'level.differ-lagoons.island.E': '', /* he-todo */
    'level.differ-lagoons.island.W': '', /* he-todo */
    'level.differ-lagoons.round.0': 'These two maps look alike. Do they find treasure on the same voyages?', /* he-todo */
    'level.differ-lagoons.round.1': 'These two maps look different. Do they find treasure on the same voyages?', /* he-todo */
    'level.differ-lagoons.roundDone.0': 'Map A counts red parrots, map B counts all parrots.', /* he-todo */
    'level.differ-lagoons.map0.island.H': 'Harbor', /* he-todo */
    'level.differ-lagoons.map1.island.H': 'Harbor', /* he-todo */

    'level.differ-lagoons.hints': [ /* he-todo */
      'First pair: on map A, only red parrots move the ship. On map B, blue ones move it too.',
      'Agreeing on a few voyages proves nothing: a difference may come with the next voyage you try.',
      'Second pair: what does each island remember? Map B has two treasure islands, but do they remember different things?',
    ],

    'level.differ-shortest.title': 'Shortest First', /* he-todo */
    'level.differ-shortest.goal': 'Find the shortest voyage that ends on treasure on one map but not on the other. The maps agree on every short voyage: try the voyages in order of length.', /* he-todo */

    'level.differ-shortest.hints': [ /* he-todo */
    'They agree on every voyage of length 3 or less.',
    'The maps differ in one route: the red route from Arrived.',
    'The voyage must reach Arrived, take that red route, and still end on treasure on one of the maps.',
    ],

    'level.fix-map.title': 'Fix the Broken Map', /* he-todo */
    'level.fix-map.goal': 'This map should find treasure exactly when the voyage has two reds in a row, but it has one mistake. First find a voyage it gets wrong, then fix the map.', /* he-todo */
    'level.fix-map.describe': 'Treasure exactly when the voyage contains rr: two reds in a row.', /* he-todo */
    'level.fix-map.island.A': '', /* he-todo */
    'level.fix-map.island.L': '', /* he-todo */
    'level.fix-map.island.F': '', /* he-todo */
    'level.fix-map.hints': [ /* he-todo */
    'Try voyages that contain rr, then add more parrots after the rr.',
    'Sail rrb. Where does it end?',
    'Once rr is found, every route should stay on the treasure island.',
    ],

    'level.differ-tests.title': 'The Test Voyages', /* he-todo */
    'level.differ-tests.intro': 'Ada’s apprentices drew five maps for one rule, and every map has a mistake. Choose at most four test voyages that catch them all: each broken map must get at least one of your voyages wrong.', /* he-todo */
    'level.differ-tests.rule': 'treasure exactly when the last parrot is red.', /* he-todo */
    'level.differ-tests.island.H': '', /* he-todo */
    'level.differ-tests.island.C': '', /* he-todo */
    'level.differ-tests.hints': [ /* he-todo */
    'Look at each broken map: on which voyage does it break the rule?',
    'One voyage can catch several broken maps.',
    'Short voyages make good tests: try ε, b, rb and rr.',
    ],

    'level.differ-clones.title': "מצאו את ההבדל: שיבוטים",
    'level.differ-clones.goal': 'Map B is map A with one route missing. Find a voyage that wins on one map but not on the other.', /* he-todo */
    'level.differ-clones.hints': [
      'מצאו את הנתיב שנמצא במפה א אבל לא במפה ב.',
      'במפה ב אין ל„עוד שניים” נתיב כחול.',
      'שלחו שיבוט דרך „עוד שניים” עם תוכי כחול: rbb.',
    ],

    'level.merge-even.title': "מסביב לשעון",
    'level.merge-even.goal': 'This map counts parrots around four islands, and the treasure is found after an even number of parrots. Merge the islands that behave the same until no two are alike.', /* he-todo */
    'level.merge-even.island.A': 'שחר',
    'level.merge-even.island.B': 'צהריים',
    'level.merge-even.island.C': 'דמדומים',
    'level.merge-even.island.D': 'חצות',
    'level.merge-even.hints': [
      'בשחר ובדמדומים יש אוצר, וכל תוכי מוביל מהם לאי בלי אוצר.',
      'נסו למזג את שחר עם דמדומים, ואת צהריים עם חצות.',
    ],

    'level.merge-last-red.title': "רואים כפול",
    'level.merge-last-red.goal': 'A careless mapmaker drew every island twice. Merge the islands that behave the same until no two are alike. The table shows each island’s treasure and routes.', /* he-todo */
    'level.merge-last-red.island.A': 'A', /* he-todo */
    'level.merge-last-red.island.B': 'B', /* he-todo */
    'level.merge-last-red.island.C': 'C', /* he-todo */
    'level.merge-last-red.island.D': 'D', /* he-todo */
    'level.merge-last-red.hints': [ /* he-todo */
      'Treasure islands can only merge with treasure islands.',
      'Compare the rows of the table: where does each parrot lead from each island?',
      'What does each island represent? Only whether the last parrot was red.',
    ],
    'level.witness-lesson.title': 'Voyages Need Islands', /* he-todo */
    'level.witness-lesson.goal': 'Learn how to prove that a map can’t be smaller: read each step and answer its question.', /* he-todo */
    'level.witness-lesson.island.A': '', /* he-todo */
    'level.witness-lesson.step.0': [ /* he-todo */
      'Two voyages can be told apart when some ending wins after one of them but not after the other. For “the last parrot is red”, ε and r are told apart by adding nothing at all: r wins, ε doesn’t.',
      'Now take any map, and two voyages that end on the same island of it.',
    ],
    'level.witness-lesson.q.0': 'Two voyages x and y end on the same island of a map. Which is true?', /* he-todo */
    'level.witness-lesson.q.0.option.0': 'Every ending gives the same result after x as after y', /* he-todo */
    'level.witness-lesson.q.0.option.1': 'x and y have the same number of parrots', /* he-todo */
    'level.witness-lesson.q.0.option.2': 'Both x and y win', /* he-todo */
    'level.witness-lesson.q.0.option.3': 'Nothing can be said about their endings', /* he-todo */
    'level.witness-lesson.q.0.why': 'From that island, the rest of the voyage goes the same way, whatever came before. So voyages that can be told apart must end on different islands.', /* he-todo */
    'level.witness-lesson.step.1': 'So if k voyages can all be told apart, every two of them, they need k different islands: every map for that treasure has at least k islands. In CS terms these are pairwise distinguishable words, and this is the lower bound of the Myhill–Nerode theorem.', /* he-todo */
    'level.witness-lesson.q.1': 'For “the last parrot is red”, ε and r can be told apart. At least how many islands does every map for it need?', /* he-todo */
    'level.witness-lesson.q.1.why': '2: ε and r must end on different islands. The map with 2 islands, one for “the last parrot was red” and one for “it wasn’t”, is as small as it can be.', /* he-todo */
    'level.witness-lesson.hints': [ /* he-todo */
      'From one island, does it matter how the ship got there?',
      'Each voyage that can be told apart from all the others needs its own island.',
    ],

    'level.merge-six.title': "משושה ברמודה",
    'level.merge-six.goal': 'Six lagoons count red parrots in a circle, and the treasure is found when the count is a multiple of 3. Merge the lagoons that behave the same: how few are really needed?', /* he-todo */
    'level.merge-six.island.L0': 'לגונה 0',
    'level.merge-six.island.L1': 'לגונה 1',
    'level.merge-six.island.L2': 'לגונה 2',
    'level.merge-six.island.L3': 'לגונה 3',
    'level.merge-six.island.L4': 'לגונה 4',
    'level.merge-six.island.L5': 'לגונה 5',
    'level.merge-six.hints': [
      'בלגונה 0 ובלגונה 3 יש אוצר. האם הן מתנהגות אותו דבר?',
      'לגונות שמול זו את זו (0 ו־3, 1 ו־4, 2 ו־5) רחוקות שלושה תוכים אדומים זו מזו.',
    ],

    'level.captains-swap.title': 'Opposite Day', /* he-todo */
    'level.captains-swap.goal': 'This map finds treasure when the voyage ends with red, then blue. Change it so that it finds treasure on every other voyage instead. Its islands and routes are locked (🔒): click an island to bury or remove treasure.', /* he-todo */
    'level.captains-swap.describe': 'Treasure exactly when the voyage does not end with rb.', /* he-todo */
    'level.captains-swap.hints': [ /* he-todo */
    'Every voyage ends on exactly one island. Which islands should now have treasure?',
    'Treasure where there was none, and none where there was treasure.',
    ],

    'level.pairs-sail.title': 'Sailing Two Maps', /* he-todo */
    'level.pairs-sail.goal': 'For each voyage, say where the two ships end: the island on Map A and the island on Map B.', /* he-todo */
    'level.pairs-sail.island.H': 'not r', /* he-todo */
    'level.pairs-sail.island.C': '…r', /* he-todo */
    'level.pairs-sail.map0.island.H': 'not r', /* he-todo */
    'level.pairs-sail.map0.island.C': '…r', /* he-todo */
    'level.pairs-sail.map1.island.E': 'even blues', /* he-todo */
    'level.pairs-sail.map1.island.O': 'odd blues', /* he-todo */
    'level.pairs-sail.hints': [ /* he-todo */
    'Move each ship separately: first on Map A, then on Map B, along the route of the parrot’s color.',
    'On Map A, red always leads to “…r” and blue to “not r”.',
    'On Map B, red keeps the ship where it is and blue switches it.',
    ],

    'level.pairs-same.title': 'Are They the Same?', /* he-todo */
    'level.pairs-same.goal': 'For each pair of maps, prove whether they find treasure on the same voyages. Sail both maps at once and visit the pairs of islands the ships can reach. A pair with treasure on one map only gives a voyage that tells the maps apart; if no reachable pair is like that, press “They are the same”.', /* he-todo */
    'level.pairs-same.island.E': 'even reds', /* he-todo */
    'level.pairs-same.island.O': 'odd reds', /* he-todo */
    'level.pairs-same.map0.island.E': 'even reds', /* he-todo */
    'level.pairs-same.map0.island.O': 'odd reds', /* he-todo */
    'level.pairs-same.map1.island.A': '0 reds', /* he-todo */
    'level.pairs-same.map1.island.B': '1 red', /* he-todo */
    'level.pairs-same.map1.island.C': '2 reds', /* he-todo */
    'level.pairs-same.map1.island.D': '3 reds', /* he-todo */
    'level.pairs-same.map1.island.X': '4 or more reds', /* he-todo */
    'level.pairs-same.map2.island.A': '0, 4, 8, … reds', /* he-todo */
    'level.pairs-same.map2.island.B': '1, 5, 9, … reds', /* he-todo */
    'level.pairs-same.map2.island.C': '2, 6, 10, … reds', /* he-todo */
    'level.pairs-same.map2.island.D': '3, 7, 11, … reds', /* he-todo */
    'level.pairs-same.round.0': 'Do these two maps find treasure on the same voyages?', /* he-todo */
    'level.pairs-same.round.1': 'And these two?', /* he-todo */
    'level.pairs-same.hints': [ /* he-todo */
      'From each pair, try both parrot colors. New pairs appear in the list.',
      'Maps with 2 and 5 islands have at most 2 × 5 = 10 pairs, so the search always ends.',
      'Press “Back to the starting islands” to start a new voyage from the start pair.',
    ],

    'level.captains-and.title': "אי החיתוך",
    'level.captains-and.goal': 'Draw one map that finds treasure exactly when both maps below the editor end on treasure: Map 1 (the last parrot is red) and Map 2 (an even number of blue parrots).', /* he-todo */
    'level.captains-and.describe': 'אוצר בדיוק כששתי מפות העיון מסתיימות על אוצר.',
    'level.captains-and.island.A': '(not r, even blues)', /* he-todo: chart names in Hebrew */
    'level.one-ship-explode.title': 'The Exploding Map', /* he-todo */
    'level.one-ship-explode.goal': 'Redraw the clone map below the editor for “the third parrot from the end is red” (islands Q0 to Q3) for a single ship. How many islands do you need?', /* he-todo */
    'level.one-ship-explode.q.0': 'For “the n-th parrot from the end is red”, the clone map has n+1 islands. How many islands does the map built from its sets have?', /* he-todo */
    'level.one-ship-explode.q.0.why': 'Each set records which of the last n parrots were red: two choices for each of the n parrots, so 2ⁿ sets, and every one of them is reached. Here n = 3 gave 8. An NFA with n states can need up to 2ⁿ DFA states.', /* he-todo */
    'level.one-ship-explode.describe': 'The same voyages as the clone map, with one ship.', /* he-todo */
    'level.one-ship-explode.island.S': '{Q0}', /* he-todo */
    'level.one-ship-explode.hints': [ /* he-todo */
      'A clone always stays on Q0, so every set contains Q0. A red parrot also sends a clone to Q1.',
      'A clone on Q1 moves on to Q2 with any parrot, and a clone on Q2 moves on to Q3. So the next set depends only on the parrot and on whether Q1 and Q2 are in the set.',
      'Every combination shows up: 8 sets, from {Q0} to {Q0,Q1,Q2,Q3}. The sets with Q3 have treasure.',
    ],

    'level.glue-either.title': 'Either Way', /* he-todo */
    'level.glue-either.goal': 'The boxes hold maps for L (an r, then any number of b’s) and K (a b, then any number of r’s). Glue them into one map for L ∪ K. You may only add sea currents and change which islands have treasure.', /* he-todo */
    'level.glue-either.describe': 'Treasure exactly for the voyages of L ∪ K.', /* he-todo */
    'level.glue-either.island.H': 'Start of L ∪ K', /* he-todo */
    'level.glue-either.island.A': 'Start of L', /* he-todo */
    'level.glue-either.island.B': 'End of L', /* he-todo */
    'level.glue-either.island.C': 'Start of K', /* he-todo */
    'level.glue-either.island.D': 'End of K', /* he-todo */
    'level.glue-either.hints': [ /* he-todo */
      'A voyage wins if it wins on either map. So send a clone into each box before the first parrot.',
      'Draw a sea current from the starting island to the start of each map.',
    ],

    'level.glue-concat.title': 'One After Another', /* he-todo */
    'level.glue-concat.goal': 'The boxes hold maps for L (any number of r’s, then a b) and K (an r, then any number of b’s). Glue them into one map for LK: a voyage of L, then a voyage of K. You may only add sea currents and change which islands have treasure.', /* he-todo */
    'level.glue-concat.describe': 'Treasure exactly for the voyages of LK.', /* he-todo */
    'level.glue-concat.island.A': 'Start of L', /* he-todo */
    'level.glue-concat.island.B': 'End of L', /* he-todo */
    'level.glue-concat.island.C': 'Start of K', /* he-todo */
    'level.glue-concat.island.D': 'End of K', /* he-todo */
    'level.glue-concat.hints': [ /* he-todo */
      'When a voyage of L is done, a voyage of K starts: a current from the end of L to the start of K.',
      'Finishing only L isn’t enough. Which treasure must go?',
      'Take the treasure off “End of L”.',
    ],

    'level.glue-star.title': 'Again and Again', /* he-todo */
    'level.glue-star.goal': 'The box holds a map for L: any number of r’s, then a b. Glue it into a map for L*: any number of voyages of L, one after another, none at all included. A new starting island is ready. You may only add sea currents and change which islands have treasure.', /* he-todo */
    'level.glue-star.q.0': 'Another captain skips the new starting island and puts treasure on the start of L instead: this map. Give a voyage that wins on her map but is not in L*.', /* he-todo */
    'level.glue-star.q.0.why': 'Any voyage that ends with r, like r itself: on her map the start of L has treasure, but every voyage of L* other than ε ends with b. The currents lead back into the start of L, so its treasure also counts in the middle of a voyage. The new starting island has no routes into it, so its treasure only lets ε win.', /* he-todo */
    'level.glue-star.q.0.on.other': ' on her map', /* he-todo */
    'level.glue-star.q.0.on.solution': ', so it is in L*', /* he-todo */
    'level.glue-star.describe': 'Treasure exactly for the voyages of L*.', /* he-todo */
    'level.glue-star.island.S': 'Start of L*', /* he-todo */
    'level.glue-star.island.A': 'Start of L', /* he-todo */
    'level.glue-star.island.B': 'End of L', /* he-todo */
    'level.glue-star.hints': [ /* he-todo */
      'After one voyage of L, another may start: a current from the end of L back to its start.',
      'The voyage with no parrots must win. Which island should hold treasure for that?',
      'Treasure on the new starting island, and a current from it to the start of L.',
    ],

    'level.glue-shipwright.title': 'The Shipwright', /* he-todo */
    'level.glue-shipwright.goal': 'The Hub is the start. 📋 Copy the maps for L = {rb}, K = {b} and M = {r} from the shelf, then glue them into one map for (L ∪ K)*M with sea currents and treasure.', /* he-todo */
    'level.glue-shipwright.describe': 'Treasure exactly for the voyages of (L ∪ K)*M.', /* he-todo */
    'level.glue-shipwright.island.S': 'Hub', /* he-todo */
    'level.glue-shipwright.hints': [ /* he-todo */
      'Copy L, K and M in with 📋 Copy a map, then build from the inside out: first L ∪ K, then its star, then M at the end.',
      'From the Hub, currents go to the start of L and of K. From their treasure islands, currents go back to the Hub: that is the star.',
      'From the Hub, a current to the start of M. Only M’s treasure island keeps its treasure.',
    ],
    'level.words-count.title': 'Counting Words', /* he-todo */
    'level.words-count.goal': 'Count the words of each length in {r, rb}*, then find the rule behind the counts.', /* he-todo */
    'level.words-count.island.A': '', /* he-todo */
    'level.words-count.step.0': 'A word of {r, rb}* is glued together from the pieces r and rb, in any order. For example, r · rb · r = rrbr has length 4.', /* he-todo */
    'level.words-count.q.0': 'How many different words of length 4 are in {r, rb}*?', /* he-todo */
    'level.words-count.q.0.why': 'Five: rrrr, rbrr, rrbr, rrrb and rbrb.', /* he-todo */
    'level.words-count.step.1': 'Write count(n) for the number of words of length n in {r, rb}*. So count(4) = 5.', /* he-todo */
    'level.words-count.q.1': 'What is count(6)?', /* he-todo */
    'level.words-count.q.1.why': 'count(5) = 8 and count(6) = 13. The next question gives a way to find them without listing every word.', /* he-todo */
    'level.words-count.step.2': 'Look at the last piece of a word of length n. Every word splits into pieces in only one way, because every b closes an rb.', /* he-todo */
    'level.words-count.q.2': 'Which rule gives count(n), for n ≥ 2?', /* he-todo */
    'level.words-count.q.2.why': 'A word of length n ends with the piece r, after a word of length n − 1, or with the piece rb, after a word of length n − 2. So count(n) = count(n − 1) + count(n − 2).', /* he-todo */
    'level.words-count.hints': [ /* he-todo */
      'List the words by their first piece: r or rb.',
      'count(1) = 1 (r), count(2) = 2 (rr, rb), count(3) = 3 (rrr, rrb, rbr).',
      'Each count is the sum of the two before it.',
    ],

    'level.words-same.title': 'Same or Not?', /* he-todo */
    'level.words-same.goal': 'For each pair of languages, decide whether they are the same set of words. If they are not, give a word that is in exactly one of them.', /* he-todo */
    'level.words-same.island.A': '', /* he-todo */
    'level.words-same.step.0': 'L = {r} and K = {b}.', /* he-todo */
    'level.words-same.q.0': 'Are (LK)* and L*K* the same language?', /* he-todo */
    'level.words-same.q.0.option.0': 'Yes, the same', /* he-todo */
    'level.words-same.q.0.option.1': 'No, they differ', /* he-todo */
    'level.words-same.q.0.why': '(LK)* is ε, rb, rbrb, …, while L*K* is some reds followed by some blues.', /* he-todo */
    'level.words-same.step.1': 'They differ, so some word is in exactly one of them.', /* he-todo */
    'level.words-same.q.1': 'Give a word that is in exactly one of (LK)* and L*K*.', /* he-todo */
    'level.words-same.q.1.why': 'For example rrb, which is only in L*K*, or rbrb, which is only in (LK)*. ε and rb are in both.', /* he-todo */
    'level.words-same.step.2': 'The same L = {r} and K = {b}.', /* he-todo */
    'level.words-same.q.2': 'Are (L ∪ K)* and (L*K*)* the same language?', /* he-todo */
    'level.words-same.q.2.option.0': 'Yes, the same', /* he-todo */
    'level.words-same.q.2.option.1': 'No, they differ', /* he-todo */
    'level.words-same.q.2.why': 'Both are every word. (L ∪ K)* glues single parrots in any order, and so does (L*K*)*, because r and b are both in L*K*. Trying words can’t show this: you need a reason that covers every word.', /* he-todo */
    'level.words-same.step.3': 'Now L = {rb} and K = {r}.', /* he-todo */
    'level.words-same.q.3': 'Are (L ∪ K)* and L*K* the same language?', /* he-todo */
    'level.words-same.q.3.option.0': 'Yes, the same', /* he-todo */
    'level.words-same.q.3.option.1': 'No, they differ', /* he-todo */
    'level.words-same.q.3.why': 'L*K* is some rb’s followed by some r’s, while (L ∪ K)* puts the pieces in any order.', /* he-todo */
    'level.words-same.step.4': 'They differ, so some word is in exactly one of them.', /* he-todo */
    'level.words-same.q.4': 'Give a word that is in exactly one of (L ∪ K)* and L*K*.', /* he-todo */
    'level.words-same.q.4.why': 'For example rrb = r · rb. It is in (L ∪ K)*, but in L*K* every rb comes before every r.', /* he-todo */
    'level.words-same.hints': [ /* he-todo */
      'Try short words first: ε, r, b, rr, rb, br.',
      'One word in one language and not the other proves they differ. To show they are the same, explain why every word of each is in the other.',
      'Last pair: try a word where an r comes before an rb.',
    ],

    'level.long-haul.title': 'The Long Haul', /* he-todo */
    'level.long-haul.goal': 'Find where the ship ends after three very long voyages, without sailing them parrot by parrot.', /* he-todo */
    'level.long-haul.island.A': 'A', /* he-todo */
    'level.long-haul.island.B': 'B', /* he-todo */
    'level.long-haul.island.C': 'C', /* he-todo */
    'level.long-haul.island.D': 'D', /* he-todo */
    'level.long-haul.island.E': 'E', /* he-todo */
    'level.long-haul.step.0': 'Red parrots take the ship from A to B, then to C, and then around the circle C → D → E → C.', /* he-todo */
    'level.long-haul.q.0': 'Click the island where the ship ends after r¹⁰⁰: 100 red parrots.', /* he-todo */
    'level.long-haul.q.0.why': 'The first two reds reach C. The other 98 go around the circle of 3 islands, and 98 = 3 · 32 + 2, so the ship ends two steps past C: on E.', /* he-todo */
    'level.long-haul.step.1': 'Now the blue routes too.', /* he-todo */
    'level.long-haul.q.1': 'Click the island where the ship ends after (rb)⁵⁰: rb, sailed 50 times.', /* he-todo */
    'level.long-haul.q.1.why': 'rb takes the ship from A to B and back to A. Every rb ends on A again, so after 50 of them the ship is on A.', /* he-todo */
    'level.long-haul.step.2': 'One more: 99 reds, then one blue.', /* he-todo */
    'level.long-haul.q.2': 'Click the island where the ship ends after r⁹⁹b.', /* he-todo */
    'level.long-haul.q.2.why': 'The first two reds reach C, and 97 = 3 · 32 + 1 more reds move the ship one step past C, to D. Then blue takes it from D to C.', /* he-todo */
    'level.long-haul.hints': [ /* he-todo */
      'On the circle, every 3 reds bring the ship back to the same island: only the remainder after dividing by 3 matters.',
      'Look at where rb takes the ship from A.',
      'For r⁹⁹b, first find where r⁹⁹ ends, then follow that island’s blue route.',
    ],

    'level.rules-voyage.title': 'Voyage by the Rules', /* he-todo */
    'level.rules-voyage.goal': 'Give a winning voyage of exactly 9 parrots that never has two blue parrots in a row.', /* he-todo */
    'level.rules-voyage.island.A': 'A', /* he-todo */
    'level.rules-voyage.island.B': 'B', /* he-todo */
    'level.rules-voyage.island.C': 'C', /* he-todo */
    'level.rules-voyage.island.D': 'D', /* he-todo */
    'level.rules-voyage.island.E': 'E', /* he-todo */
    'level.rules-voyage.step.0': 'On this ring of five islands, a red parrot moves the ship one island clockwise and a blue parrot moves it two islands.', /* he-todo */
    'level.rules-voyage.q.0': 'Give a voyage of exactly 9 parrots that ends on treasure and never has two blues in a row.', /* he-todo */
    'level.rules-voyage.q.0.want.0': 'This voyage doesn’t have exactly 9 parrots.', /* he-todo */
    'level.rules-voyage.q.0.want.1': 'This voyage has two blues in a row.', /* he-todo */
    'level.words-same.q.1.want.0': 'This word is in both languages, or in neither.', /* he-todo */
    'level.words-same.q.4.want.0': 'This word is in both languages, or in neither.', /* he-todo */
    'level.rules-voyage.q.0.why': 'A voyage of 9 parrots with k blues moves the ship 9 + k islands. D is 3 islands after A and the ring has 5, so 9 + k must be 3, 8, 13 or 18: k = 4 (k = 9 would put blues side by side). Four blues with a red between any two of them, for example rrbrbrbrb: 15 voyages work.', /* he-todo */
    'level.rules-voyage.hints': [ /* he-todo */
      'Each red moves the ship 1 island and each blue 2. How far does a voyage of 9 parrots with k blues move it?',
      'D is 3 islands after A, and once around the ring is 5 islands.',
      'You need 4 blues. Put a red between any two of them.',
    ],

    'level.chart-apart.title': 'Never Too Far Apart', /* he-todo */
    'level.chart-apart.goal': 'Draw a map that finds treasure exactly when, at every point of the voyage, the number of red parrots so far and the number of blue parrots so far differ by at most 2. Every island needs a red route and a blue route.', /* he-todo */
    'level.chart-apart.describe': 'At every point of the voyage, the reds and the blues so far differ by at most 2.', /* he-todo */
    'level.chart-apart.island.Z': '', /* he-todo */
    'level.chart-apart.hints': [ /* he-todo */
      'What must the map remember about the voyage so far? Only the number of reds minus the number of blues.',
      'That difference can be −2, −1, 0, 1 or 2: one island for each, all with treasure.',
      'Once the difference reaches 3 or −3, the voyage can never win again: send the ship to one island it never leaves.',
    ],

    'level.differ-deep.title': 'The Deep Bug', /* he-todo */
    'level.differ-deep.goal': 'The two maps differ in one route. Find the shortest voyage that ends on treasure on one map but not on the other.', /* he-todo */
    'level.differ-deep.island.Q0': 'Q0', /* he-todo */
    'level.differ-deep.island.Q1': 'Q1', /* he-todo */
    'level.differ-deep.island.Q2': 'Q2', /* he-todo */
    'level.differ-deep.island.Q3': 'Q3', /* he-todo */
    'level.differ-deep.island.Q4': 'Q4', /* he-todo */
    'level.differ-deep.island.Q5': 'Q5', /* he-todo */
    'level.differ-deep.island.Q6': 'Q6', /* he-todo */
    'level.differ-deep.island.Q7': 'Q7', /* he-todo */
    'level.differ-deep.hints': [ /* he-todo */
      'Compare the two maps route by route to find the one that differs.',
      'It is the blue route from Q6. What is the shortest voyage that reaches Q6?',
      'bb reaches Q6, and the next blue puts the ships on Q1 and Q3. What is the shortest way to bring exactly one of them to Q0?',
    ],

    'level.differ-twins.title': 'Twins in Disguise', /* he-todo */
    'level.differ-twins.goal': 'For each pair of maps, find a voyage that ends on treasure on one map but not on the other. If no voyage can, press “They are the same”.', /* he-todo */
    'level.differ-twins.island.E': '', /* he-todo */
    'level.differ-twins.island.O': '', /* he-todo */
    'level.differ-twins.round.0': 'These maps look different: 2 islands and 4. Do they find treasure on the same voyages?', /* he-todo */
    'level.differ-twins.round.1': 'These maps look exactly alike. Do they find treasure on the same voyages?', /* he-todo */
    'level.differ-twins.round.2': 'These maps look different: 3 islands and 4. Do they find treasure on the same voyages?', /* he-todo */
    'level.differ-twins.roundDone.0': 'Both find treasure exactly when the number of blue parrots is even. Map B counts blues around a circle of 4, and 0 and 2 are both even.', /* he-todo */
    'level.differ-twins.roundDone.1': 'One blue route is different: from the treasure island, blue goes back to the start on map A and stays on the treasure island on map B.', /* he-todo */
    'level.differ-twins.roundDone.2': 'Both find treasure exactly when the voyage has rr somewhere. Map B splits the treasure island by the last parrot, but from either half every voyage still wins.', /* he-todo */
    'level.differ-twins.hints': [ /* he-todo */
      'A map with more islands can still find treasure on exactly the same voyages.',
      'Second pair: compare the routes one by one.',
      'Before you press “They are the same”, make sure you can say what each island means on both maps.',
    ],

    'level.chart-fourth.title': 'Fewest Islands', /* he-todo */
    'level.chart-fourth.goal': 'Draw a map, with clones, that finds treasure exactly when the 4th parrot from the end is red. Use as few islands as you can.', /* he-todo */
    'level.chart-fourth.describe': 'Treasure exactly when the 4th parrot from the end is red.', /* he-todo */
    'level.chart-fourth.island.S': '', /* he-todo */
    'level.chart-fourth.hints': [ /* he-todo */
      'The starting island can keep a clone there for the whole voyage: give it a red and a blue loop.',
      'A red parrot can also send a clone off: that clone guesses that this red is the 4th from the end.',
      'After that red, the clone needs exactly 3 more parrots of any color to reach treasure: 3 more islands in a row, each with a red and a blue route to the next.',
    ],

    'level.chart-echo.title': 'The Echo', /* he-todo */
    'level.chart-echo.goal': 'Draw a map, with clones, that finds treasure exactly when some parrot is repeated exactly 3 parrots later: the same color twice, with two parrots of any color between them. For example, rrbbr wins: the 2nd and the 5th parrots are both red.', /* he-todo */
    'level.chart-echo.describe': 'Treasure exactly when some parrot has the same color as the parrot 3 places after it.', /* he-todo */
    'level.chart-echo.island.S': '', /* he-todo */
    'level.chart-echo.hints': [ /* he-todo */
      'A clone can wait on the starting island and, at any parrot, set off to check whether this parrot comes back 3 parrots later.',
      'The clone must remember the color it saw: one path of islands for a red, another for a blue.',
      'Each path: two islands for the two parrots in between, a third island, then a route of the remembered color to treasure. Once there, stay: treasure keeps a red and a blue loop.',
    ],

    'level.match-pairs.title': 'Matching Pairs', /* he-todo */
    'level.match-pairs.goal': 'Match each clone map N1–N4 with the one-ship map D1–D4 that finds treasure on exactly the same voyages.', /* he-todo */
    'level.match-pairs.island.A': '', /* he-todo */
    'level.match-pairs.step.0': 'N1–N4 are maps with clones. D1–D4 find treasure on the same voyages, one each, in a shuffled order.', /* he-todo */
    'level.match-pairs.q.0': 'Which one-ship map goes with each clone map?', /* he-todo */
    'level.match-pairs.q.0.why': 'N1 is “ends with rb”: D3. N2 is “has rb somewhere”: D1, whose treasure island keeps the ship. N3 is “starts with r and ends with b”: D4, which has no route for a first b. N4 is “the second-to-last parrot is red”: D2, the only one that needs 4 islands.', /* he-todo */
    'level.match-pairs.hints': [ /* he-todo */
      'For each clone map, say in words which voyages win.',
      'Three of the one-ship maps have 3 islands: compare where their routes from the treasure island go.',
      'Try short voyages such as rb, rbr and brb on both maps of a pair.',
    ],

    'level.explode-count.title': 'Explode or Not?', /* he-todo */
    'level.explode-count.goal': 'Count how many sets of islands the one-ship construction reaches, for each clone map.', /* he-todo */
    'level.explode-count.island.A': '', /* he-todo */
    'level.explode-count.step.0': 'Count the sets that some voyage reaches, starting from the set of the starting island and the islands its currents lead to. This map: “ends with rb”.', /* he-todo */
    'level.explode-count.q.0': 'How many sets does the construction reach?', /* he-todo */
    'level.explode-count.q.0.why': 'Three: {S} at the start, {S,A} after a red, and {S,T} after rb. No voyage reaches any other set.', /* he-todo */
    'level.explode-count.step.1': 'This map: an even number of reds, or an even number of blues. The start S has a current to each of two counters.', /* he-todo */
    'level.explode-count.q.1': 'How many sets does the construction reach?', /* he-todo */
    'level.explode-count.q.1.why': 'Five. The start set is {S, A0, B0}. After one parrot, the clones are on one island of each counter: {A0,B0}, {A0,B1}, {A1,B0} or {A1,B1}. S is never reached again, so rr gives {A0,B0}, a new set, not the start set.', /* he-todo */
    'level.explode-count.step.2': 'The same with bigger counters: reds counted around m islands, or blues counted around k islands, so 1 + m + k islands in all.', /* he-todo */
    'level.explode-count.q.2': 'How many sets does the construction reach?', /* he-todo */
    'level.explode-count.q.2.why': 'm · k + 1. After the first parrot, a set is one island of each counter: m · k pairs, and every pair is reached. Plus the start set, which is the only one with S. For m = k = 2, that is 5.', /* he-todo */
    'level.explode-count.step.3': 'One more: “the 4th parrot from the end is red”, in 5 islands.', /* he-todo */
    'level.explode-count.q.3': 'How many sets does the construction reach?', /* he-todo */
    'level.explode-count.q.3.why': 'Sixteen. Each set records which of the last 4 parrots were red: S is always there, and each of A, B, C and D is in or out. All 2⁴ = 16 are reached.', /* he-todo */
    'level.explode-count.hints': [ /* he-todo */
      'Start from the starting set and follow red and blue, writing each new set down.',
      'Counters: after the first parrot, the clones are on exactly one island of each counter.',
      'Last map: which of A, B, C and D hold a clone depends on which of the last parrots were red.',
    ],

    'level.one-ship-big.title': 'One Ship, Big Map', /* he-todo */
    'level.one-ship-big.goal': 'Redraw the clone map below the editor for a single ship. It finds treasure when the voyage ends with rb, or has an even number of blues. The current from E means a ship on E also has a clone on P.', /* he-todo */
    'level.one-ship-big.describe': 'The same voyages as the clone map, with one ship.', /* he-todo */
    'level.one-ship-big.island.S0': '', /* he-todo */
    'level.one-ship-big.q.0': 'How many sets does the construction reach on this clone map?', /* he-todo */
    'level.one-ship-big.q.0.why': 'Six: {E,P}, {E,P,Q}, {O,P}, {O,P,T}, {O,P,Q} and {E,P,T}. A correct map can have fewer islands, because some sets behave the same, but the construction makes one island for each set it reaches.', /* he-todo */
    'level.one-ship-big.hints': [ /* he-todo */
      'The starting set is {E,P}: the start, and the island its current leads to.',
      'From a set, follow red from every island in it, and add where currents lead. That is the set after a red.',
      'A set has treasure if any of its islands has: here, if it has E or T.',
    ],

    'level.code-to-chart-2.title': 'Code to Map II', /* he-todo */
    'level.code-to-chart-2.goal': 'Draw a map whose winning voyages are exactly the ones this code describes. A missing route means the ship is lost at sea.', /* he-todo */
    'level.code-to-chart-2.describe': 'Treasure exactly for the voyages this code describes.', /* he-todo */
    'level.code-to-chart-2.island.E': '', /* he-todo */
    'level.code-to-chart-2.hints': [ /* he-todo */
      'Read the code as pieces glued together in any order: rb*r (a red, any number of blues, a red) or bb.',
      'From the start, a red opens a red pair: on a second island, blues loop until the closing red brings the ship back to the start.',
      'From the start, a blue must be followed by exactly one more blue: a third island with only a blue route back. Three islands and five routes.',
    ],

    'level.code-even-even.title': 'Even and Even', /* he-todo */
    'level.code-even-even.goal': 'This map finds treasure when the number of red parrots is even and the number of blue parrots is even. Write its parrot code using only ∪, *, ε and brackets: no ∩ and no ᶜ.', /* he-todo */
    'level.code-even-even.island.A': 'Even reds, even blues', /* he-todo */
    'level.code-even-even.island.B': 'Odd reds, even blues', /* he-todo */
    'level.code-even-even.island.C': 'Even reds, odd blues', /* he-todo */
    'level.code-even-even.island.D': 'Odd reds, odd blues', /* he-todo */
    'level.code-even-even.hints': [ /* he-todo */
      'Remove D first. From B, bb leads back to B and br leads to C. Write the same for C.',
      'Think in pairs of parrots: rr and bb keep each count even or odd as it was; rb and br change both.',
      'From A back to A: rr or bb; or rb or br, then any number of rr or bb, then rb or br again. Repeat all of it with *.',
    ],

    'level.code-tangle.title': 'Read the Tangle', /* he-todo */
    'level.code-tangle.goal': 'Write the parrot code for this map. It looks tangled, but its code can be short: find what the treasure island means.', /* he-todo */
    'level.code-tangle.island.A': 'A', /* he-todo */
    'level.code-tangle.island.B': 'B', /* he-todo */
    'level.code-tangle.island.C': 'C', /* he-todo */
    'level.code-tangle.island.D': 'D', /* he-todo */
    'level.code-tangle.hints': [ /* he-todo */
      'Which voyages end on D? Try a few: rbr, rrbr, brbr, rbrbr.',
      'Wherever the ship is, which three parrots always bring it to D?',
      'D means: the last three parrots were r, b, r.',
    ],

    'level.reg-tricky.title': 'Tricky Ones', /* he-todo */
    'level.reg-tricky.goal': 'For each treasure, decide whether a map can find it, then prove it. Careful: each one looks like a treasure you already know.', /* he-todo */
    'level.reg-tricky.round.0': 'rⁿbⁿ with n at most 100: n reds, then n blues, for n = 0, 1, …, 100.', /* he-todo */
    'level.reg-tricky.round.0.wrong': 'Think again: n can’t go above 100. How many voyages win?', /* he-todo */
    'level.reg-tricky.round.0.q.0': 'Why can a map find this treasure?', /* he-todo */
    'level.reg-tricky.round.0.q.0.option.0': 'A map needs only as many islands as there are reds', /* he-todo */
    'level.reg-tricky.round.0.q.0.option.1': 'There are only finitely many such voyages, and a map can follow each one', /* he-todo */
    'level.reg-tricky.round.0.q.0.option.2': 'rⁿbⁿ can be pumped', /* he-todo */
    'level.reg-tricky.round.0.q.0.option.3': 'The reds and blues can come in any order', /* he-todo */
    'level.reg-tricky.round.0.q.0.why': 'Every finite language is regular: a map can have a path of islands for each voyage, ending on treasure. This map is big, about 200 islands, but finite. The proof that rⁿbⁿ is not regular needs endlessly many voyages, and here there are only 101.', /* he-todo */
    'level.reg-tricky.round.0.q.1': 'How many voyages does this treasure have?', /* he-todo */
    'level.reg-tricky.round.0.q.1.why': 'One for each n = 0, 1, …, 100: 101 voyages, ε among them.', /* he-todo */
    'level.reg-tricky.round.1': 'n reds, then m blues, with n ≠ m (rrb and rbb win; rrbb doesn’t).', /* he-todo */
    'level.reg-tricky.round.1.q.0': 'Which voyages can all be told apart, every two of them? (i = 0, 1, 2, …)', /* he-todo */
    'level.reg-tricky.round.1.q.0.why': 'After rⁱ, the voyage wins unless exactly i blues follow; after rʲ, unless exactly j follow.', /* he-todo */
    'level.reg-tricky.round.1.q.1': 'For i ≠ j, which ending tells rⁱ apart from rʲ?', /* he-todo */
    'level.reg-tricky.round.1.q.1.why': 'rⁱbⁱ has as many reds as blues, so it doesn’t win; rʲbⁱ has j ≠ i, so it wins. The ending loses after rⁱ and wins after rʲ: that still tells them apart.', /* he-todo */
    'level.reg-tricky.round.2': 'As many rb’s as br’s in the voyage: rbbr has one of each, and so does rbr; rb has one rb and no br.', /* he-todo */
    'level.reg-tricky.roundDone.2': 'Each change of color adds one rb or one br, and they take turns. So the counts are equal exactly when the voyage starts and ends with the same parrot, or is empty.', /* he-todo */
    'level.reg-tricky.hints': [ /* he-todo */
      'First treasure: a limit on n leaves only finitely many voyages.',
      'Second: compare it with rⁿbⁿ. The same voyages rⁱ work, with the ending’s verdicts swapped.',
      'Third: write a voyage’s colors in a row and count the changes from red to blue and from blue to red.',
    ],

    'level.council-three.title': 'Three Conditions', /* he-todo */
    'level.council-three.goal': 'The shelf (📋 Copy a map) holds maps for L (ends with rb), K (has rr somewhere) and M (an even number of b’s). Build a map for the voyages that end with rb, never have rr, and have an even number of b’s. Use 🧩 Add block: a box whose voyages are given by a formula over L, K and M, built with the constructions you proved.', /* he-todo */
    'level.council-three.describe': 'Treasure exactly for the voyages that end with rb, have no rr and have an even number of b’s.', /* he-todo */
    'level.council-three.hints': [ /* he-todo */
      'Each condition is one of the maps, or the opposite of one.',
      '“Never has rr” is the complement of K.',
      'One block is enough: L∩Kᶜ∩M.',
    ],
    'level.council-one.title': 'Exactly One Captain', /* he-todo */
    'level.council-one.goal': 'L is “ends with rb” and K is “has rr somewhere”. Build a map for the voyages that exactly one of the two captains accepts: in L but not in K, or in K but not in L.', /* he-todo */
    'level.council-one.describe': 'Treasure exactly for the voyages in exactly one of L and K.', /* he-todo */
    'level.council-one.hints': [ /* he-todo */
      '“In L but not in K” is L∩Kᶜ.',
      'Join the two cases with ∪.',
      'One block: (L∩Kᶜ)∪(Lᶜ∩K).',
    ],
    'level.council-own.title': 'A Piece of Your Own', /* he-todo */
    'level.council-own.goal': 'The shelf has only L, “ends with rb”. Build a map for the voyages that start with b and end with rb. The map for “starts with b” isn’t on the shelf: draw it, select it and 💾 save it as a map, then use it in a block.', /* he-todo */
    'level.council-own.describe': 'Treasure exactly for the voyages that start with b and end with rb.', /* he-todo */
    'level.council-own.hints': [ /* he-todo */
      'First draw a small map for “starts with b” (two islands are enough), select its islands and 💾 Save as a map.',
      'Your saved map is now on the shelf, so a block’s formula can name it. Make the block the starting island, then delete the islands you drew.',
      'One block: L ∩ your map.',
    ],
    'level.glue-master.title': 'The Master Shipwright', /* he-todo */
    'level.glue-master.goal': 'The shelf holds L = {rb}, K = {b}, M = {r} and N, “has bb somewhere”. Build a map for the Shipwright’s voyages, (L ∪ K)*M, but only those that never have two b’s in a row.', /* he-todo */
    'level.glue-master.describe': 'Treasure exactly for the voyages of (L ∪ K)*M with no bb.', /* he-todo */
    'level.glue-master.hints': [ /* he-todo */
      'Write the Shipwright’s voyages as a formula first: (L∪K)*M.',
      '“Never bb” is the complement of N.',
      'One block: ((L∪K)*M)∩Nᶜ.',
    ],
    'level.glue-block-then.title': 'A Block, Then One More', /* he-todo */
    'level.glue-block-then.goal': 'L is “an even number of b’s” and K is “ends with rb”. Build a map for the voyages that are in both L and K, followed by exactly one more parrot of either color. Parrot letters can’t be written in a formula yet, so the last parrot needs islands of your own.', /* he-todo */
    'level.glue-block-then.describe': 'Treasure exactly for a voyage of L ∩ K followed by one more parrot.', /* he-todo */
    'level.glue-block-then.hints': [ /* he-todo */
      'A block for L∩K, then a sea current out of it to an island of your own: only currents leave a block.',
      'Switch the block’s own treasure off: a voyage of L∩K alone doesn’t win.',
      'From your island, a red route and a blue route to a treasure island.',
    ],

    'level.code-read.title': 'Read the Code', /* he-todo */
    'level.code-read.goal': 'Sort the voyages of each round: does the code describe the voyage, or not?', /* he-todo */
    'level.code-read.round.0': 'Which voyages does r(r∪b)* describe?', /* he-todo */
    'level.code-read.round.1': 'Which voyages does (r∪b)*b describe?', /* he-todo */
    'level.code-read.round.2': 'Which voyages does b*rb* describe?', /* he-todo */
    'level.code-read.roundDone.0': 'r(r∪b)*: a red parrot, then anything. So, every voyage that starts with red.', /* he-todo */
    'level.code-read.roundDone.1': '(r∪b)*b: anything, then a blue parrot. So, every voyage that ends with blue.', /* he-todo */
    'level.code-read.roundDone.2': 'b*rb*: exactly one red parrot, anywhere.', /* he-todo */
    'level.code-read.hints': [ /* he-todo */
      '(r∪b)* matches any voyage at all, even no parrots.',
      'Read the code left to right, and match the voyage against it piece by piece.',
    ],

    'level.code-precedence.title': 'Which Comes First?', /* he-todo */
    'level.code-precedence.goal': 'Without brackets, parrot code has an order: first the star, then parrots one after another, and ∪ last. So rb* means r(b*), not (rb)*. Sort the voyages of each code.', /* he-todo */
    'level.code-precedence.round.0': 'Which voyages does rb* describe?', /* he-todo */
    'level.code-precedence.round.1': 'Which voyages does (rb)* describe?', /* he-todo */
    'level.code-precedence.round.2': 'Which voyages does r∪bg describe?', /* he-todo */
    'level.code-precedence.round.3': 'Which voyages does (r∪b)g describe?', /* he-todo */
    'level.code-precedence.roundDone.0': 'rb* is r(b*): one red, then any number of blues.', /* he-todo */
    'level.code-precedence.roundDone.1': '(rb)*: the pair rb, any number of times, even none.', /* he-todo */
    'level.code-precedence.roundDone.2': 'r∪bg is r∪(bg): r alone, or bg.', /* he-todo */
    'level.code-precedence.roundDone.3': '(r∪b)g: red or blue, then green.', /* he-todo */
    'level.code-precedence.hints': [ /* he-todo */
      'The star belongs only to the parrot (or bracket) just before it.',
      '∪ splits the whole code in two, unless brackets say otherwise.',
    ],
    'level.elim-lesson.title': 'Routes with Code', /* he-todo */
    'level.elim-lesson.goal': 'Learn how removing an island turns part of a map into code: read the step and answer its question.', /* he-todo */
    'level.elim-lesson.island.P': 'P', /* he-todo */
    'level.elim-lesson.island.X': 'X', /* he-todo */
    'level.elim-lesson.island.Q': 'Q', /* he-todo */
    'level.elim-lesson.step.0': [ /* he-todo */
      'A route can carry parrot code instead of one parrot: a ship may take it with any voyage the code describes.',
      'Then any island X can be removed. Every way through X becomes one route: the way in, then X’s loop any number of times (a star), then the way out. If a route already joined the same two islands, join both codes with ∪.',
      'Here X is removed: in r, the loop b*, out r. That gives one route from P to Q with the code rb*r.',
    ],
    'level.elim-lesson.q.0': 'If X had no loop, which code would replace it?', /* he-todo */
    'level.elim-lesson.q.0.map.0': 'Before', /* he-todo */
    'level.elim-lesson.q.0.map.1': 'After: X removed', /* he-todo */
    'level.elim-lesson.q.0.why': 'rr: in, then straight out. The star in rb*r comes from the loop; with no loop, there is nothing to repeat.', /* he-todo */
    'level.elim-lesson.hints': [ /* he-todo */
      'Without the loop, a ship through X takes only the way in and the way out.',
    ],

    'level.code-eliminate.title': 'Remove an Island', /* he-todo */
    'level.code-eliminate.goal': 'Remove the island with the dashed ring. Write the code of the one route that replaces it.', /* he-todo */
    'level.code-eliminate.island.P': 'P', /* he-todo */
    'level.code-eliminate.island.X': 'X', /* he-todo */
    'level.code-eliminate.island.Q': 'Q', /* he-todo */
    'level.code-eliminate.round.0': 'There is already a red route from P to Q.', /* he-todo */
    'level.code-eliminate.round.1': 'X has a red loop and a blue loop, and the way out is green.', /* he-todo */
    'level.code-eliminate.roundDone.0': 'In (b), the loop any number of times (r*), out (b): br*b. Or the old route r. Together: br*b∪r.', /* he-todo */
    'level.code-eliminate.roundDone.1': 'In (r), then any number of loops, each red or blue ((r∪b)*), then out (g): r(r∪b)*g.', /* he-todo */
    'level.code-eliminate.hints': [ /* he-todo */
      'Into X is blue, X loops on red, out of X is blue.',
      'The loop can be sailed any number of times: a star.',
      'The old red route from P to Q is another way: join it with ∪.',
      'In round 2, each time round a loop is red or blue: (r∪b), any number of times.',
    ],

    'level.code-no-rr.title': 'No Two Reds', /* he-todo */
    'level.code-no-rr.goal': 'This map finds treasure as long as two red parrots never squawk in a row. Write its parrot code. It is easier to describe the voyages that lose: Aᶜ means every voyage except those of A.', /* he-todo */
    'level.code-no-rr.island.A': 'Last parrot not red', /* he-todo */
    'level.code-no-rr.island.B': 'Last parrot red', /* he-todo */
    'level.code-no-rr.hints': [ /* he-todo */
      'The losing voyages have rr somewhere: (r∪b)*rr(r∪b)*.',
      'Aᶜ means every voyage except those of A.',
      '((r∪b)*rr(r∪b)*)ᶜ. Bonus: can you write it without ᶜ?',
    ],

    'level.twins.title': 'Twin Islands', /* he-todo */
    'level.twins.goal': 'Two copies of the same map, with the ship starting on a different island in each. Find a voyage that tells the two starting islands apart, or say that they behave the same.', /* he-todo */
    'level.twins.island.H': 'H', /* he-todo */
    'level.twins.island.C': 'C', /* he-todo */
    'level.twins.island.D': 'D', /* he-todo */
    'level.twins.round.0': 'Map A starts on H, Map B starts on C.', /* he-todo */
    'level.twins.round.1': 'Map A starts on C, Map B starts on D.', /* he-todo */
    'level.twins.roundDone.0': 'Even no parrots at all can tell islands apart: one has treasure and the other doesn’t.', /* he-todo */
    'level.twins.roundDone.1': 'C and D are twins: from both, a voyage wins exactly when it ends with red. One of them can go.', /* he-todo */
    'level.twins.hints': [ /* he-todo */
      'Does either island have treasure? Then the empty voyage already tells them apart.',
      'From C and from D, what does a voyage need in order to win?',
    ],

    'level.split-groups.title': 'Split the Groups', /* he-todo */
    'level.split-groups.intro': 'Instead of trying islands two at a time, split them into groups. Start with treasure and no treasure, and split until every group holds islands that behave the same.', /* he-todo */
    'level.split-groups.island.A': 'A', /* he-todo */
    'level.split-groups.island.B': 'B', /* he-todo */
    'level.split-groups.island.C': 'C', /* he-todo */
    'level.split-groups.island.D': 'D', /* he-todo */
    'level.split-groups.island.E': 'E', /* he-todo */

    'level.split-groups.map1.island.L0': 'Lagoon 0', /* he-todo */
    'level.split-groups.map1.island.L1': 'Lagoon 1', /* he-todo */
    'level.split-groups.map1.island.L2': 'Lagoon 2', /* he-todo */
    'level.split-groups.map1.island.L3': 'Lagoon 3', /* he-todo */
    'level.split-groups.map1.island.L4': 'Lagoon 4', /* he-todo */
    'level.split-groups.map1.island.L5': 'Lagoon 5', /* he-todo */
    'level.split-groups.roundDone.0': 'A and E behave the same, and so do B and D: this treasure needs only 3 islands.', /* he-todo */
    'level.split-groups.roundDone.1': 'Opposite lagoons behave the same: 3 islands are enough.', /* he-todo */
    'level.split-groups.hints': [ /* he-todo */
      'Try the group without treasure with blue: some islands go to treasure, some don’t.',
      'A split can make another group split, so check every group again after each split.',
    ],

    'level.witness-rb.title': 'How Few Islands?', /* he-todo */
    'level.witness-rb.goal': 'The treasure: voyages that end with rb. Find 3 voyages that can all be told apart, every two of them: then every map for this treasure needs at least 3 islands.', /* he-todo */
    'level.witness-rb.hints': [ /* he-todo */
      'Think about what a map must remember: nothing useful yet, “last parrot was red”, or “just ended with rb”.',
      'One voyage for each: ε, r and rb.',
    ],

    'level.witness-third.title': 'No Smaller Map', /* he-todo */
    'level.witness-third.goal': 'The treasure: the third parrot from the end is red. Find 8 voyages, every two told apart: then no map for it can have fewer than 8 islands.', /* he-todo */
    'level.witness-third.hints': [ /* he-todo */
      'Two voyages that differ in one of their last three parrots can be told apart: add parrots until that place is third from the end.',
      'All 8 voyages of length 3 work.',
    ],

    'level.separate-anbn.title': 'Tell the Counts Apart', /* he-todo */
    'level.separate-anbn.goal': 'The treasure is rⁿbⁿ: some reds, then just as many blues. For each pair of voyages, find an ending that wins after exactly one of them.', /* he-todo */
    'level.separate-anbn.round.0': '', /* he-todo */
    'level.separate-anbn.round.1': '', /* he-todo */
    'level.separate-anbn.round.2': '', /* he-todo */
    'level.separate-anbn.q.0': 'Now with letters: rⁱ and rʲ, for any two different numbers i ≠ j. Which endings tell them apart, whatever i and j are?', /* he-todo */
    'level.separate-anbn.q.0.why': 'rⁱbⁱ wins and rʲbⁱ doesn’t; rʲbʲ wins and rⁱbʲ doesn’t. A single b works only when i or j is 1. So r⁰, r¹, r², … can all be told apart, every two of them.', /* he-todo */
    'level.separate-anbn.hints': [ /* he-todo */
      'After r, which ending wins? Does it also win after rr?',
      'Add as many blues as the first voyage has reds.',
    ],
    'level.runs-out.title': 'Every Map Runs Out', /* he-todo */
    'level.runs-out.goal': 'Prove that no map finds rⁿbⁿ: first for maps with 3 islands, then for any number of islands. Read each step and answer its question.', /* he-todo */
    'level.runs-out.island.A': '', /* he-todo */
    'level.runs-out.step.0': [ /* he-todo */
      'Suppose some map with 3 islands found the treasure rⁿbⁿ.',
      'Sail four voyages on it: r⁰ = ε, r¹, r² and r³.',
    ],
    'level.runs-out.q.0': 'Which must be true, whatever the map looks like?', /* he-todo */
    'level.runs-out.q.0.option.0': 'Two of the four voyages end on the same island', /* he-todo */
    'level.runs-out.q.0.option.1': 'Each of them ends on its own island', /* he-todo */
    'level.runs-out.q.0.option.2': 'r³ ends on the starting island', /* he-todo */
    'level.runs-out.q.0.option.3': 'r³ is lost at sea', /* he-todo */
    'level.runs-out.q.0.why': 'Four voyages, three islands: two of them must share an island. (None is lost at sea, because rⁱbⁱ must still win.) This is the pigeonhole principle.', /* he-todo */
    'level.runs-out.step.1': 'Say r¹ and r³ end on the same island.', /* he-todo */
    'level.runs-out.q.1': 'Which two voyages must then get the same result on this map?', /* he-todo */
    'level.runs-out.q.1.why': 'Both add b to the same island. But rb wins and rrrb doesn’t, so the map is wrong about one of them: no map with 3 islands finds rⁿbⁿ.', /* he-todo */
    'level.runs-out.step.2': 'Now any map, with n islands, for any number n. Sail r⁰, r¹, …, rⁿ on it.', /* he-todo */
    'level.runs-out.q.2': 'Why must two of them, rⁱ and rʲ with i < j, end on the same island?', /* he-todo */
    'level.runs-out.q.2.option.0': 'There are n+1 voyages and only n islands', /* he-todo */
    'level.runs-out.q.2.option.1': 'rʲ is longer than rⁱ', /* he-todo */
    'level.runs-out.q.2.option.2': 'Every map has a loop', /* he-todo */
    'level.runs-out.q.2.option.3': 'rⁿbⁿ has endlessly many voyages', /* he-todo */
    'level.runs-out.q.2.why': 'The pigeonhole principle again, now with n.', /* he-todo */
    'level.runs-out.step.3': 'So rⁱ and rʲ end on the same island, for some i < j.', /* he-todo */
    'level.runs-out.q.3': 'Which pairs of voyages must get the same result on this map?', /* he-todo */
    'level.runs-out.q.3.why': 'Each of these pairs adds the same ending to rⁱ and to rʲ. In each pair one voyage wins and the other doesn’t, so the map is wrong about one of them.', /* he-todo */
    'level.runs-out.step.4': 'The map was any map, of any size n. So no map finds rⁿbⁿ: the language is not regular.', /* he-todo */
    'level.runs-out.q.4': 'The legend’s treasure: as many reds as blues, in any order. Which pair of voyages shows that a map for it is wrong, if rⁱ and rʲ end on the same island?', /* he-todo */
    'level.runs-out.q.4.why': 'rⁱbⁱ has as many reds as blues and rʲbⁱ doesn’t, so the same proof works: no map finds the legend’s treasure either.', /* he-todo */
    'level.runs-out.hints': [ /* he-todo */
      'There are more voyages than islands.',
      'Voyages that end on the same island get the same result after the same ending.',
    ],
    'level.pump-lesson.title': 'A Loop on the Way', /* he-todo */
    'level.pump-lesson.goal': 'Learn the pumping lemma, another way to prove that no map finds a treasure: read each step and answer its question.', /* he-todo */
    'level.pump-lesson.island.A': 'A', /* he-todo */
    'level.pump-lesson.island.B': 'B', /* he-todo */
    'level.pump-lesson.island.C': 'C', /* he-todo */
    'level.pump-lesson.island.D': 'D', /* he-todo */
    'level.pump-lesson.step.0': 'Here is a map with 4 islands, and a winning voyage longer than that: rbrbb.', /* he-todo */
    'level.pump-lesson.q.0': 'Sail rbrbb. Click an island where the ship stops twice.', /* he-todo */
    'level.pump-lesson.q.0.why': 'The ship stops on A, B, C, B, C, D: six stops, four islands.', /* he-todo */
    'level.pump-lesson.step.1': 'Between its two stops on B, the ship sails b, then r: a loop, y = br. So rbrbb = xyz, with x = r, y = br and z = bb.', /* he-todo */
    'level.pump-lesson.q.1': 'Which of these voyages win?', /* he-todo */
    'level.pump-lesson.q.1.why': 'Skipping the loop (xz = rbb) or sailing it again (xyyz = rbrbrbb) still ends on treasure. In general, xyⁱz wins for every i = 0, 1, 2, …', /* he-todo */
    'level.pump-lesson.step.2': [ /* he-todo */
      'Now any map with p islands, and a winning voyage w with at least p parrots.',
      'Count the ship’s stops during the first p parrots, the starting island included.',
    ],
    'level.pump-lesson.q.2': 'Why must the ship stop on some island twice during the first p parrots?', /* he-todo */
    'level.pump-lesson.q.2.option.0': 'It makes p+1 stops, and there are only p islands', /* he-todo */
    'level.pump-lesson.q.2.option.1': 'Because w wins', /* he-todo */
    'level.pump-lesson.q.2.option.2': 'Because every map has a loop', /* he-todo */
    'level.pump-lesson.q.2.option.3': 'Because every island has a route of each color', /* he-todo */
    'level.pump-lesson.q.2.why': 'The pigeonhole principle once more.', /* he-todo */
    'level.pump-lesson.step.3': [ /* he-todo */
      'So w = xyz, where y is the loop: xy has at most p parrots, and y is not empty. Then xyⁱz wins for every i = 0, 1, 2, … This is the pumping lemma, and p is the pumping length.',
      'Turned around, it can prove that no map finds a treasure.',
    ],
    'level.pump-lesson.q.3': 'Put the steps of such a proof in order.', /* he-todo */
    'level.pump-lesson.q.3.step.0': 'Suppose a map with p islands finds the treasure.', /* he-todo */
    'level.pump-lesson.q.3.step.1': 'Choose a winning voyage w with at least p parrots.', /* he-todo */
    'level.pump-lesson.q.3.step.2': 'Take any split w = xyz where xy has at most p parrots and y is not empty.', /* he-todo */
    'level.pump-lesson.q.3.step.3': 'Find an i for which xyⁱz doesn’t win.', /* he-todo */
    'level.pump-lesson.q.3.step.4': 'The map wins xyⁱz all the same, so it is wrong: no map finds the treasure.', /* he-todo */
    'level.pump-lesson.q.3.why': 'You choose w and i, but not the split: the proof must work for every split.', /* he-todo */
    'level.pump-lesson.step.4': 'You try a voyage w, and find a split that can’t be broken: every xyⁱz wins.', /* he-todo */
    'level.pump-lesson.q.4': 'What does that prove?', /* he-todo */
    'level.pump-lesson.q.4.option.0': 'Nothing: another w may work, or the treasure may have a map', /* he-todo */
    'level.pump-lesson.q.4.option.1': 'The treasure has a map', /* he-todo */
    'level.pump-lesson.q.4.option.2': 'The treasure has no map', /* he-todo */
    'level.pump-lesson.q.4.option.3': 'p was too small', /* he-todo */
    'level.pump-lesson.q.4.why': 'Only a voyage that breaks every split proves something. Some treasures with no map even pass the pumping lemma, so a failed attempt never proves that a map exists.', /* he-todo */
    'level.pump-lesson.hints': [ /* he-todo */
      'Count the stops: the start, then one after each parrot.',
      'You choose the voyage and i; the split is not yours to choose.',
    ],
    'level.pump-anbn.title': 'Pump rⁿbⁿ', /* he-todo */
    'level.pump-anbn.goal': 'Prove with the pumping lemma that no map finds rⁿbⁿ: first with p = 3, then for any p.', /* he-todo */
    'level.pump-anbn.island.A': '', /* he-todo */
    'level.pump-anbn.step.0': 'First with a number: suppose a map with p = 3 islands finds rⁿbⁿ, and take w = rrrbbb.', /* he-todo */
    'level.pump-anbn.q.0': 'Which splits x | y | z are allowed?', /* he-todo */
    'level.pump-anbn.q.0.why': 'xy has at most 3 parrots and y is not empty, so y lies inside rrr.', /* he-todo */
    'level.pump-anbn.step.1': 'Take the split r | rr | bbb, and i = 2.', /* he-todo */
    'level.pump-anbn.q.1': 'What is xy²z, and does it win?', /* he-todo */
    'level.pump-anbn.q.1.option.0': 'rrrrrbbb, and it doesn’t win', /* he-todo */
    'level.pump-anbn.q.1.option.1': 'rrrrrbbb, and it wins', /* he-todo */
    'level.pump-anbn.q.1.option.2': 'rrrbbb, and it wins', /* he-todo */
    'level.pump-anbn.q.1.option.3': 'rbbb, and it doesn’t win', /* he-todo */
    'level.pump-anbn.step.2': 'Now for any p: suppose a map with p islands finds rⁿbⁿ.', /* he-todo */
    'level.pump-anbn.q.2': 'Which voyage w do you choose?', /* he-todo */
    'level.pump-anbn.q.2.why': '(rb)ᵖ and rᵖ don’t win, and r³b³ is shorter than p when p > 6. rᵖbᵖ wins and has 2p parrots.', /* he-todo */
    'level.pump-anbn.step.3': 'The split is not yours to choose: it may be any split the lemma allows.', /* he-todo */
    'level.pump-anbn.q.3': 'What is y, in any allowed split of rᵖbᵖ?', /* he-todo */
    'level.pump-anbn.q.3.why': 'xy has at most p parrots, and the first p parrots of w are all red.', /* he-todo */
    'level.pump-anbn.step.4': 'Now choose how many times y is sailed.', /* he-todo */
    'level.pump-anbn.q.4': 'Which i give a voyage that doesn’t win, for every allowed split?', /* he-todo */
    'level.pump-anbn.q.4.why': 'xy²z = rᵖ⁺ᵐbᵖ has more reds than blues, and xy⁰z = rᵖ⁻ᵐbᵖ fewer. The map is wrong about them, so no map finds rⁿbⁿ.', /* he-todo */
    'level.pump-anbn.hints': [ /* he-todo */
      'Where are the first p parrots of w?',
      'Sailing y again only adds reds.',
    ],
    'level.pump-more-reds.title': 'More Reds Than Blues', /* he-todo */
    'level.pump-more-reds.goal': 'Prove with the pumping lemma that no map finds “some reds, then fewer blues”: {rⁱbʲ : i > j}.', /* he-todo */
    'level.pump-more-reds.island.A': '', /* he-todo */
    'level.pump-more-reds.step.0': [ /* he-todo */
      'The treasure: some reds, then some blues, with more reds than blues. rrb wins; rb and rrbb don’t.',
      'Suppose a map with p islands finds it.',
    ],
    'level.pump-more-reds.q.0': 'Which voyage w do you choose?', /* he-todo */
    'level.pump-more-reds.q.0.why': 'rᵖbᵖ doesn’t win. r²ᵖbᵖ and rᵖ⁺¹ win, but they keep winning when a few reds are removed. rᵖ⁺¹bᵖ has just one red to spare.', /* he-todo */
    'level.pump-more-reds.step.1': 'First with a number: p = 3, so w = rrrrbbb. Take the split r | r | rrbbb.', /* he-todo */
    'level.pump-more-reds.q.1': 'Which i give a voyage that doesn’t win?', /* he-todo */
    'level.pump-more-reds.q.1.why': 'Sailing y again adds reds: still more reds than blues. Only i = 0 removes one: rrrbbb.', /* he-todo */
    'level.pump-more-reds.step.2': 'Now any p, and any allowed split: y = rᵐ with 1 ≤ m ≤ p.', /* he-todo */
    'level.pump-more-reds.q.2': 'Why does i = 0 work for every split?', /* he-todo */
    'level.pump-more-reds.q.2.option.0': 'xz = rᵖ⁺¹⁻ᵐbᵖ, and p+1−m ≤ p: not more reds than blues', /* he-todo */
    'level.pump-more-reds.q.2.option.1': 'xz is shorter than w', /* he-todo */
    'level.pump-more-reds.q.2.option.2': 'xz has no reds left', /* he-todo */
    'level.pump-more-reds.q.2.option.3': 'i = 0 works for every treasure', /* he-todo */
    'level.pump-more-reds.q.2.why': 'Here the loop must be skipped, not sailed again: “pumping down”. So no map finds this treasure.', /* he-todo */
    'level.pump-more-reds.hints': [ /* he-todo */
      'Choose a voyage with just one red more than it needs.',
      'Try sailing the loop zero times.',
    ],

    'level.duel-anbn.title': 'The Pumping Duel', /* he-todo */
    'level.duel-anbn.intro': 'Captain Moore claims he has a map for rⁿbⁿ. On any map, a long winning voyage must pass some island twice, so its loop can be sailed again or skipped. Use that to beat him in a duel.', /* he-todo */
    'level.duel-anbn.hints': [ /* he-todo */
      'Make a voyage like rrrrbbbb, with at least p reds, so that the middle part y has only reds.',
      'Sail y zero times or twice: the reds and blues no longer match.',
    ],

    'level.duel-sigma.title': 'A Duel You Can’t Win', /* he-todo */
    'level.duel-sigma.intro': 'This time Moore claims a map for every voyage at all, (r∪b)*. Try to beat him in the same duel.', /* he-todo */
    'level.duel-sigma.hints': [ /* he-todo */
      'Whatever you sail, every voyage wins.',
      'Losing a duel doesn’t mean there is a map, and winning means there isn’t one. Here there is one.',
    ],

    'level.reg-or-not.title': 'Regular or Not?', /* he-todo */
    'level.reg-or-not.goal': 'For each treasure, decide whether a map can find it, then prove it: with parrot code, or with endlessly many voyages that can all be told apart.', /* he-todo */
    'level.reg-or-not.round.0': 'As many reds as blues, in any order.', /* he-todo */
    'level.reg-or-not.round.0.q.0': 'Which voyages can all be told apart, every two of them? (i = 0, 1, 2, …)', /* he-todo */
    'level.reg-or-not.round.0.q.0.why': 'After rⁱ, exactly i blues are missing; after rʲ, j are.', /* he-todo */
    'level.reg-or-not.round.0.q.1': 'For i ≠ j, which ending wins after rⁱ but not after rʲ?', /* he-todo */
    'level.reg-or-not.round.0.q.1.why': 'rⁱbⁱ has as many reds as blues; rʲbⁱ doesn’t. Endlessly many voyages, every two told apart: no map has enough islands.', /* he-todo */
    'level.reg-or-not.round.1': 'An even number of reds, and the last parrot is blue.', /* he-todo */
    'level.reg-or-not.round.2': 'The voyage reads the same backwards (like rbr or rbbr).', /* he-todo */
    'level.reg-or-not.round.2.q.0': 'Take the voyages rⁱb, for i = 0, 1, 2, … For i ≠ j, which ending wins after rⁱb but not after rʲb?', /* he-todo */
    'level.reg-or-not.round.2.q.0.why': 'rⁱbrⁱ reads the same backwards; rʲbrⁱ doesn’t. So no map finds the voyages that read the same backwards.', /* he-todo */
    'level.reg-or-not.round.3': 'Some reds, then some blues (any numbers, also none).', /* he-todo */
    'level.reg-or-not.roundDone.1': 'A map only needs to remember the parity of reds and the last parrot.', /* he-todo */
    'level.reg-or-not.roundDone.3': 'Unlike rⁿbⁿ, the numbers don’t have to match, so nothing needs counting.', /* he-todo */
    'level.reg-or-not.hints': [ /* he-todo */
      'If a map must represent a number that can grow without end, no map can do it.',
      'For rⁱ and rʲ, an ending of blues tells them apart.',
      'For voyages that read the same backwards, end rⁱb with rⁱ.',
    ],
    'level.pump-squares.title': 'Square Numbers', /* he-todo */
    'level.pump-squares.goal': 'Prove with the pumping lemma that no map finds the voyages of reds whose length is a square: ε, r, r⁴, r⁹, r¹⁶, …', /* he-todo */
    'level.pump-squares.island.A': '', /* he-todo */
    'level.pump-squares.step.0': [ /* he-todo */
      'The treasure: only reds, and their number is a square (0, 1, 4, 9, 16, …).',
      'Suppose a map with p islands finds it.',
    ],
    'level.pump-squares.q.0': 'Which voyage w do you choose?', /* he-todo */
    'level.pump-squares.q.0.why': 'r⁽ᵖ²⁾ wins and has at least p parrots. rᵖ and r²ᵖ win only when p or 2p is a square, and r⁴ may be shorter than p.', /* he-todo */
    'level.pump-squares.step.1': 'First with a number: p = 2, so w = rrrr. Take the split r | r | rr, and i = 2.', /* he-todo */
    'level.pump-squares.q.1': 'What is xy²z?', /* he-todo */
    'level.pump-squares.q.1.option.0': 'rrrrr: 5 reds, not a square', /* he-todo */
    'level.pump-squares.q.1.option.1': 'rrrrrr: 6 reds, not a square', /* he-todo */
    'level.pump-squares.q.1.option.2': 'rrrr: 4 reds, a square', /* he-todo */
    'level.pump-squares.q.1.option.3': 'r⁹: 9 reds, a square', /* he-todo */
    'level.pump-squares.step.2': 'Now any p, and any allowed split: y = rᵐ with 1 ≤ m ≤ p. Then xy²z has p² + m reds.', /* he-todo */
    'level.pump-squares.q.2': 'Why is p² + m not a square?', /* he-todo */
    'level.pump-squares.q.2.option.0': 'p² < p² + m < (p+1)², and no square lies strictly between two neighbouring squares', /* he-todo */
    'level.pump-squares.q.2.option.1': 'p² + m is odd', /* he-todo */
    'level.pump-squares.q.2.option.2': 'p² + m is a prime number', /* he-todo */
    'level.pump-squares.q.2.option.3': 'm is bigger than p', /* he-todo */
    'level.pump-squares.q.2.why': 'The square after p² is p² + 2p + 1, and m ≤ p is too small to reach it.', /* he-todo */
    'level.pump-squares.hints': [ /* he-todo */
      'How far is p² from the next square?',
      'm is at most p.',
    ],
    'level.pump-ww.title': 'Twice the Same', /* he-todo */
    'level.pump-ww.goal': 'Prove with the pumping lemma that no map finds the voyages ww: any voyage w, sailed twice.', /* he-todo */
    'level.pump-ww.island.A': '', /* he-todo */
    'level.pump-ww.step.0': [ /* he-todo */
      'The treasure: a voyage sailed twice. rbrb, rrrr and brrbrr win; rrb and rbbr don’t.',
      'Suppose a map with p islands finds it.',
    ],
    'level.pump-ww.q.0': 'Which voyage w do you choose?', /* he-todo */
    'level.pump-ww.q.0.why': 'In rᵖrᵖ and (rb)ᵖ(rb)ᵖ, some loop can be sailed again and the voyage still splits into two equal halves. In rᵖbrᵖb, the b’s mark where each half ends. rbrb may be shorter than p.', /* he-todo */
    'level.pump-ww.step.1': 'The split may be any split the lemma allows.', /* he-todo */
    'level.pump-ww.q.1': 'What is y, in any allowed split of rᵖbrᵖb?', /* he-todo */
    'level.pump-ww.q.1.option.0': 'Some reds inside the first rᵖ: y = rᵐ, with 1 ≤ m ≤ p', /* he-todo */
    'level.pump-ww.q.1.option.1': 'Some reds and the first b', /* he-todo */
    'level.pump-ww.q.1.option.2': 'A part of both halves', /* he-todo */
    'level.pump-ww.q.1.option.3': 'Some b’s', /* he-todo */
    'level.pump-ww.q.1.why': 'xy has at most p parrots, and the first p parrots are all red.', /* he-todo */
    'level.pump-ww.step.2': 'Now sail y twice.', /* he-todo */
    'level.pump-ww.q.2': 'With i = 2, xy²z = rᵖ⁺ᵐbrᵖb. Why doesn’t it win?', /* he-todo */
    'level.pump-ww.q.2.option.0': 'Each half would hold one b, at its end, so the halves would be rᵖ⁺ᵐb and rᵖb: not equal', /* he-todo */
    'level.pump-ww.q.2.option.1': 'Its length is odd', /* he-todo */
    'level.pump-ww.q.2.option.2': 'It has two b’s', /* he-todo */
    'level.pump-ww.q.2.option.3': 'It is longer than 2p', /* he-todo */
    'level.pump-ww.q.2.why': 'Its length, 2p + m + 2, is odd only when m is, so the length alone proves nothing. The b’s do.', /* he-todo */
    'level.pump-ww.hints': [ /* he-todo */
      'Choose w so that its first p parrots are all red.',
      'Count the b’s in each half.',
    ],

    'level.any-treasure.title': 'Is There Any Treasure?', /* he-todo */
    'level.any-treasure.intro': 'A big old map with one treasure island. Before digging, answer: can any voyage find it at all?', /* he-todo */
    'level.any-treasure.island.A': '', /* he-todo */
    'level.any-treasure.island.B': '', /* he-todo */
    'level.any-treasure.island.C': '', /* he-todo */
    'level.any-treasure.island.D': '', /* he-todo */
    'level.any-treasure.island.E': '', /* he-todo */
    'level.any-treasure.island.F': '', /* he-todo */
    'level.any-treasure.round.0': 'Is there a voyage that ends on treasure?', /* he-todo */
    'level.any-treasure.round.0.option.0': 'Yes: some voyage reaches the treasure.', /* he-todo */
    'level.any-treasure.round.0.option.1': 'No: no voyage can reach it.', /* he-todo */
    'level.any-treasure.round.1': 'Sail a shortest winning voyage.', /* he-todo */
    'level.any-treasure.round.2': 'Suppose the blue route into the treasure island were removed. Would any voyage still win?', /* he-todo */
    'level.any-treasure.round.2.option.0': 'Yes', /* he-todo */
    'level.any-treasure.round.2.option.1': 'No', /* he-todo */
    'level.any-treasure.roundDone.0': 'To know, follow routes from the harbor and see which islands a ship can reach. Nothing else matters.', /* he-todo */
    'level.any-treasure.roundDone.2': 'The treasure island could not be reached any more, so no voyage would win: the treasure would be empty.', /* he-todo */
    'level.any-treasure.hints': [ /* he-todo */
      'Mark the harbor, then every island one route away, and so on, until nothing new is marked.',
      'A blue parrot at the start sends the ship to a part of the map with no way out.',
    ],

    'level.captains-and.chart0.H': "לא r",
    'level.captains-and.chart0.C': "…r",
    'level.captains-and.chart1.E': "כחולים זוגי",
    'level.captains-and.chart1.O': "כחולים אי־זוגי",
    'level.captains-and.hints': [ /* he-todo: English changed */
      'כל אי במפה שלכם צריך לזכור זוג: איפה הספינה של הקפטנית האדומה, ואיפה הספינה של הקפטנית הכחולה.',
      'שני איים כפול שני איים זה ארבעה זוגות. האוצר הולך לזוג שבו לשתיהן יש אוצר.',
      'תנו לאיים שמות לפי הזוגות, למשל „…r × כחולים אי־זוגי”, כדי לעקוב.',
    ],

    'level.captains-or.title': "נמל האיחוד",
    'level.captains-or.goal': 'Draw one map that finds treasure when at least one of the two maps below the editor ends on treasure: Map 1 (the last parrot is red) or Map 2 (an even number of blue parrots).', /* he-todo */
    'level.captains-or.describe': 'אוצר בדיוק כשלפחות אחת ממפות העיון מסתיימת על אוצר.',
    'level.captains-or.island.A': '(not r, even blues)', /* he-todo: chart names in Hebrew */
    'level.captains-or.chart0.H': "לא r",
    'level.captains-or.chart0.C': "…r",
    'level.captains-or.chart1.E': "כחולים זוגי",
    'level.captains-or.chart1.O': "כחולים אי־זוגי",
    'level.captains-or.hints': [
      'השתמשו באותם ארבעה זוגות כמו קודם.',
      'רק האוצר משתנה: לזוג יש אוצר אם לאחד מחלקיו יש.',
    ],
    'level.captains-or.q.0': 'L₁ \\ L₂ means the voyages in L₁ but not in L₂, and L₁ △ L₂ the voyages in exactly one of them. For each language, where should the treasure of the product map go?', /* he-todo */
    'level.captains-or.q.0.right.0': 'On the pairs where exactly one half has treasure', /* he-todo */
    'level.captains-or.q.0.right.1': 'On the pairs where both halves have treasure', /* he-todo */
    'level.captains-or.q.0.right.2': 'On the pairs where the first half has treasure and the second doesn’t', /* he-todo */
    'level.captains-or.q.0.right.3': 'On the pairs where at least one half has treasure', /* he-todo */
    'level.captains-or.q.0.why': 'A pair says where each map’s ship ends, so its treasure follows the rule for one voyage. Remember L₁ △ L₂: it is empty exactly when the two maps are equivalent.', /* he-todo */

    'level.captains-not.title': "יום הפוך", /* he-todo: now The Missing Route Trap */
    'level.captains-not.goal': 'Change this map so that it finds treasure on exactly the voyages it doesn’t reward now, including the ones that are lost at sea. Its islands and routes are locked (🔒). Try swapping the treasure first, and check.', /* he-todo */
    'level.captains-not.island.S': "", /* he-todo */
    'level.captains-not.island.G': "", /* he-todo */
    'level.captains-not.describe': 'אוצר בדיוק כשמפת העיון לא מסתיימת על אוצר.',
    'level.captains-not.island.P': "",
    'level.captains-not.chart0.P': "",
    'level.captains-not.chart0.S': "",
    'level.captains-not.chart0.G': "",
    'level.captains-not.hints': [ /* he-todo: English changed */
      'לא מספיק להחליף את האוצר: מסע שאובד בים במפת „אבודים בים” חייב למצוא אוצר במפה שלכם.',
      'קודם תנו לכל אי נתיב מכל צבע. כל הנתיבים החסרים הולכים לאי בור חדש.',
      'ואז החליפו: אוצר במקום שלא היה, ואין אוצר במקום שהיה. גם לאי הבור מגיע אוצר.',
    ],

    'level.one-ship-bet.title': "פרקו את מכונת השכפול",
    'level.one-ship-bet.goal': 'Redraw the clone map below the editor (islands A, B and C) for a single ship. Each of your islands stands for a set of islands where the clones can be, like {A} or {A,B}.', /* he-todo */
    'level.one-ship-bet.describe': 'The same voyages as the clone map, with one ship.', /* he-todo */
    'level.one-ship-bet.island.S': "{A}",
    'level.one-ship-bet.hints': [
      'בהתחלה השיבוטים נמצאים רק על A, אז קראו לאי הראשון {A}.',
      'מ־{A}, תוכי אדום שם שיבוטים על A ועל B: אי חדש {A,B}. תוכי כחול משאיר אותם על A.',
      'You don’t need an island for every set, only for the sets some voyage reaches. The clones are never on B alone, for example, so {B} needs no island.', /* he-todo */
      'המשיכו לעקוב אחרי הקבוצות. צריך ארבעה איים: {A}, {A,B}, {A,B,C} ו־{A,C}. האוצר הולך לקבוצות שמכילות את C.',
    ],

    'level.one-ship-current.title': "מפרץ סגור־ε",
    'level.one-ship-current.goal': 'Redraw the clone map below the editor (islands P, R and G) for a single ship. A set also includes every island the sea currents lead to, before the first parrot too.', /* he-todo */
    'level.one-ship-current.describe': 'The same voyages as the clone map, with one ship.', /* he-todo */
    'level.one-ship-current.island.S': '', /* he-todo */
    'level.one-ship-current.hints': [
      'עוד לפני שתוכי כלשהו מדבר, הזרם כבר נשא שיבוט מ־P אל R. לכן הקבוצה הראשונה היא {P,R}.',
      'שיבוט שאבד פשוט יוצא מהקבוצה. אם אף שיבוט לא שורד תוכי מסוים, אין נתיב בצבע הזה.',
      'Only the sets some voyage reaches need an island.', /* he-todo */
      'שלושה איים: {P,R}, {R} ו־{G}, בכולם אוצר.',
    ],

    'level.hoard-small.title': "סופי זה קל",
    'level.hoard-small.goal': 'Draw a map that finds treasure exactly when the parrots squawk as many reds as blues, with at most one of each: ε, rb and br.', /* he-todo */
    'level.hoard-small.describe': 'אוצר בדיוק עבור: בלי תוכים, אדום־כחול, או כחול־אדום.',
    'level.hoard-small.island.A': "",
    'level.hoard-small.hints': [
      'רק שלושה מסעות מנצחים: בלי תוכים בכלל, rb ו־br.',
      'כל מסע אחר יכול פשוט לאבוד בים: השאירו את הנתיבים שלו בחוץ.',
    ],

    'level.hoard-endless.title': "אוצר שאין לו מפה אפשרית",
    'level.hoard-endless.intro': "האגדה: אוצר בכל פעם שהתוכים צרחו כמה אדומים כמו כחולים, בלי שום הגבלה. ציירו מפה ובדקו אותה. ואז נסו שוב, גדולה יותר. כשאתם חושבים שאתם יודעים את האמת, לחצו על „🏳 אף מפה לא יכולה לעשות את זה” (זה עובד אחרי הבדיקה הראשונה).",
    'level.hoard-endless.island.A': "",
    'level.hoard-endless.hints': [
      'נסו מפות שסופרות: אי אחד ל„אדום אחד יותר מכחולים”, אחד ל„שניים יותר”, וכן הלאה.',
      'לא משנה כמה איים תציירו, יש מספר של אדומים שהמפה שלכם לא יכולה להבדיל בינו לבין הבא אחריו.',
      'אף מפה לא יכולה לעשות את זה. קראו היטב את ההודעה אחרי הבדיקה: היא מראה בדיוק איפה המפה שלכם שוכחת.',
    ],
  };

  if (typeof module !== 'undefined' && typeof window === 'undefined') {
    const all = require('./en.js');
    all.he = Object.assign(all.he || {}, he);
    module.exports = all;
  } else {
    ArghStrings.he = Object.assign(ArghStrings.he || {}, he);
  }
})();
