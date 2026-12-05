# Arrrtomata

A pirate game for learning deterministic and non-deterministic finite automata (DFAs and NFAs).

The pirate's ship carries parrots in a row. Each parrot squawks a color, and the ship follows the dotted route of that color to the next island. She wins only if the voyage **ends** on a treasure island. Passing through one along the way doesn't count.

| Game | Computer science |
|---|---|
| Island | State |
| Starting harbor | Start state |
| Treasure island | Accepting state |
| Route of color *c* | Transition on symbol *c* |
| Parrots on deck, in order | Input word |
| Lost at sea (no route of that color) | No transition (implicit dead state) |
| Cloning machine (two routes of one color) | Non-determinism; the fleet is the set of current states |
| Sea current (grey route, no parrot needed) | ε-transition |
| "The map accepts the word" | The word is in the automaton's language |

### Missing routes
If an island has no route of the parrot's color, that ship is lost at sea. The rule is the same for DFAs and NFAs, and it matches the usual way partial DFAs are drawn: a missing edge means the word is rejected. A missing route is a hidden dead state, which the engine can show as a real island, Davy Jones' Locker, with `Automaton.complete`.

A DFA level can set `requireComplete: true` to ask for the textbook definition: every island needs a route of every color, and a sink island has to be drawn. Levels 1, 2 and 4 are complete. Level 3, Narrow Straits, is the one that teaches lost at sea. In build levels, `checkBuild` then scores against the smallest complete DFA, sink island included.

## The campaign
The game opens on a **chapter map**. Above it, one big button leads to the next level to play: "▶ Start the voyage" before any level is solved, then "▶ Continue" (the first unsolved level of an open chapter, main voyage first: `Campaign.nextLevel`). A line over the map says to click a chapter's island, and the chapter's next level is marked **Next**. On narrow screens the map scrolls sideways at a readable size and opens on the selected chapter. The main voyage has four chapters (First Voyages, Drawing Treasure Maps, The Cloning Machine, Regularrr Expressions). The optional **Captain's Academy** has four more that give the formal names of the ideas and go deeper. A chapter opens when the one before it is finished. Each chapter starts with a short story and a **concept card**, which explains the idea in game terms and then "in computer science" terms. Inside a level, **🦜 Ask the parrot** reveals the designer's hints one at a time. They are free.

Every level tells the player two things. The **goal** is a "Goal:" line at the top of the side panel, on every level type. **How to play** is a card for each level type (sail, predict, draw, spot the difference, code, merge). It opens by itself the first time a player meets that type, after the chapter's concept card if both are due, and the **❓ How to play** button in the level bar reopens it. The card's lines follow the level: it names the real buttons, adds the cloning and current line only on NFA maps, and lists only the predict endings the map can have. A level's intro adds one sentence for any mechanic its type's card doesn't cover. Rule: never mention or offer an idea before the game has introduced it. For example, "Lost at sea" is a predict choice only on maps with a missing route.

The Captain's Academy has four chapters, each unlocking after the main chapter it builds on:
- **Merge the Islands** (minimization): pick two islands and merge them. If they don't behave the same, the game shows the shortest voyage that tells them apart. A level is done when the chart is as small as it can be.
- **Two Captains** (closure properties): draw one chart for two charts at once (both, either) or for the opposite of one chart (which needs a sink island first). The reference charts are shown under the editor.
- **Cloning Banned!** (subset construction): redraw a clone chart for a single ship and name each island by the set of clone islands it stands for, like `{A,B}`. Every set label is checked against a voyage that reaches that island.
- **Impossible Treasure** (non-regular languages): first a small hoard that can be charted, then "as many reds as blues" with no limit. Every chart is beaten: by a short voyage it gets wrong, or, if it is right up to 8 parrots, by a pigeonhole attack built from the chart itself. The level is won by saying "No chart can do this".

> **The story is a draft.** Captain Ada, the chapter stories and the level intros are a placeholder story, to be rewritten and expanded later. All of it is in `strings/en.js`, under the `chapter.*` and `level.*.intro` keys.

### Kinds of level
- **Sail the map** (the automata are called *treasure maps*, or *maps* for short): the map is given. Choose parrots one at a time, watching the fleet after each, or load the whole word first and then sail. A level can add **rules for the word** (e.g. "exactly 5 parrots", "no two reds in a row"). Each rule is a regex the word must match, shown with a live ✓ or ✗ as the word grows.
- **Predict the voyage:** before each of a few voyages, predict how it ends (treasure, stranded or lost). On clone levels, predict where the ships will be by clicking islands. Then the voyage plays parrot by parrot. A run with every prediction right completes the level, and a new run shuffles the voyages.
- **Spot the difference:** two charts of the same islands, side by side. Find a voyage that ends on treasure on exactly one of them, that is, a word in the symmetric difference of the two languages.
- **Draw the chart:** build the map yourself. Add islands, draw colored routes (and sea currents on NFA charts), bury treasure and write notes on what each island means. Some charts start partly drawn, and parts marked 🔒 can't be changed. A test voyage tries any word on your chart. "Check my chart" compares your chart's language with the goal. If they differ, it gives the shortest voyage that goes wrong, and you can sail that voyage on your chart. A correct chart earns up to three stars, depending on how many islands and routes it uses.

- **Write the code** (Parrot Code chapter): read a chart and write its *parrot code*, a regular expression over parrot colors, for exactly the voyages that end on treasure. Code is written by typing or with buttons for parrots and the operators `| * + ? ( ) ε`. Each operator's meaning shows as a tip on hover, or on press-and-hold on touch screens. The code is shown as colored parrot chips as it's written, and a syntax error is marked at the exact spot. Any equivalent code wins: there are no stars for code. A wrong answer comes with a shortest voyage on which the chart and the code disagree, which can be sailed on the chart. "Compare on a voyage" tries any voyage on both. The chapter also has chart levels that go the other way: the code is given and the player draws the chart (`showRegex: true`).

Progress, notes and charts are saved in the browser.

## Running
There is no build step. Open `index.html` to play, or `tests.html` to run the self-tests (the page title says PASS or FAIL). The tests also run from the terminal with `node arrrtomata/tests.js`.

Useful addresses:
- `index.html?unlock=all` opens every chapter (for designers and teachers).
- `index.html?level=cloning-machine&parrots=rbr` opens a level with some parrots already played. A level in a locked chapter sends you back to the chapter map, unless `unlock=all` is also given.
- `#/chapter/<id>` and `#/level/<id>` link straight to a chapter or a level.

## Island names
Every island's name can be changed by the player on every level, including map-drawing levels: right-click the island (press and hold on touch screens; Context Menu key or Shift+F10 on a keyboard). The popup has buttons for parrot letters and parrot-code symbols, so a name can say what the island remembers, like `…rb` or `1 red (mod 5)`. Names are up to 20 characters, shrink and wrap to fit, and are saved per level in the browser (map-drawing levels keep them in the player's map). Nothing is written inside islands: treasure islands are marked by a red X, which becomes an open chest once a voyage has dug there. A level may leave an island unnamed on purpose (an empty name in the strings). Quest levels can ask the player to name islands (task `labelAll`), as Level 7, "Memory Islands", does.

## Parrots or letters
A setting in the header switches how parrots are shown everywhere: as **parrots** (small parrot pictures with their letter, standing on the deck of the ship in the side panel, and in words, lists and parrot code), or as **letters** (the formal notation: colored letter circles). Routes on the maps always keep their letters, for color-blind players. The choice is remembered.

## Art and animation
The maps have an old-treasure-map look: a parchment sea, hand-drawn-style islands with treasure chests, colored dotted routes and a compass rose. Captain Ada tells each level's intro, and stands at the stern of the deck ship. A chest opens when a voyage wins on it. After each parrot, ships sail along the actual routes. Clones split onto separate routes, ships with no route sink in a few bubbles, currents carry clones on, and the parrot that squawked rides along. Sail levels animate each parrot, and prediction levels animate the reveal. Players who prefer reduced motion get instant updates instead. Panels and buttons keep a plain, readable style.

> **The graphics are placeholders, drawn in code.** The intention is to replace them with illustrations by a **human artist**. Every picture comes from one art layer, `theme.js`, in named slots (sea, island, treasure island, ship, parrot, compass, treasure chest, Captain Ada, deck ship). Listing an artist's file for a slot swaps it in with no other changes. See `assets/README.md` for the slots and their sizes.

## Your levels: make, keep and share
The chapter map has a **Your levels** panel for players and teachers:
- **🛠 Create a level** opens the level designer. **Save to my levels** keeps a level in this browser's library.
- **Play** any level in the list, or share it as a **🔗 link** or a **⬇ file**. Tick several levels to share them together as a **practice set** with a title.
- Opening a shared link (`index.html?pack=…`) or a level file (**📂 Open a level file**) adds the levels to the list, so students can play the practice set. Links are compressed and hold the whole level, so no server is needed.
- Anything shared is checked before use. Levels must follow the map rules, a shared level never replaces a built-in one (it gets its own id), its text is length-limited, and it's only ever shown as plain text.

## Level designer
`designer.html` is a page for making levels without editing code by hand (linked from the game's Designer tools box).
- **Start from** a new, empty level, one of your saved levels, or a copy of any level in the game. The draft is saved in the browser as you work.
- **Draw** the level map with the same tools players use, plus 🔒 **Lock** for the parts of a starting chart players can't change. Chart levels get a second tab for the **reference solution**, and spot-the-difference levels a tab for **chart B**. Click an island to set its name, treasure, harbor, clue (shown to players) and lock.
- **Settings and text:** id, chapter, level type (sail, predict, draw the map, write the code, spot the difference, merge, or the impossible challenge), DFA or NFA (and complete DFA), parrot colors, title, intro, hints, and the goal for the type:
  - **Sail:** rules for the word, and an optional **quest** (e.g. "any win, then the shortest one", or "name every island, then win").
  - **Predict:** the voyages to predict.
  - **Draw the map:** the target, as parrot code, lists of voyages, or the reference solution; or combine reference maps (Map 1 ∩ / ∪ Map 2, or the complement of Map 1); or redraw a clone map for one ship with set names (subset construction). Plus a par.
  - **Write the code:** the reference code.
- **Check level** runs `LevelCheck` (`levelcheck.js`). It's the same checker the tests run on every level in the game. It checks the id, the map rules, the text and hints, and for each type whether the level can be won and isn't already solved. That includes: a winning word exists under the rules, the reference solution passes with full stars and keeps every locked part, the reference code matches, and the two charts really differ.
- **Play-test ↗** opens the draft in the real game.
- **Export** gives three blocks to paste: the level for `levels.js` (structure only, with example winning words for the tests), its text for `strings/en.js`, and the line to add to `chapters.js`. Exporting is blocked while there are errors.

## Text and languages
Every piece of text a player sees, including the engine's own messages, is a key in `strings/en.js` (English) and `strings/he.js` (Hebrew), looked up with `I18n.t(key, vars)` (`i18n.js`). Levels and chapters hold no text: `I18n.localizeLevel` fills in a level's title, intro, hints, goal text, island names and clues from the `level.<id>.*` keys.

- **Choosing a language:** the language switch in the header (or `?lang=he`) picks the language, and the choice is remembered. Hebrew pages are right-to-left: the CSS uses logical properties, so the layout mirrors. Maps and parrot code stay left-to-right, and parrot colors keep their Latin letters (`r`, `b`, `g`, `y`) in every language.
- **The Hebrew text** addresses players in the plural (gender-neutral). It is a draft for review by a native speaker. Its story is the same placeholder story as the English. Strings avoid gluing Hebrew prefixes (ב, ל) onto inserted island names, since those names usually start with ה.
- **Adding a language** means adding one strings file. The tests check that every language has the same keys, the same `{placeholders}` and the same form (text or list) as English. Plural forms follow the language's own rules, e.g. Hebrew has "שני איים".

## Accessibility and touch
- **Keyboard:** Tab reaches islands, routes and every control. In sail levels, typing a parrot's letter sends it. In the chart editor:
  - Enter on an island uses the current tool (select, draw a route from or to it, delete, lock).
  - Enter on the chart, with the add-island tool, adds an island in a free spot.
  - Arrow keys move the selected island.
  - Enter on a route's letter deletes or locks it.
  - Delete removes the selected island, and Ctrl/⌘-Z undoes.
  - Focus stays on the same island or route when the map redraws.
- **Screen readers:**
  - Every map has a "Read the map as text" section: where the voyage starts, where the treasure is, every route, and where the ships are.
  - Islands and routes have spoken labels ("Red route from Harbor to Red Cove").
  - Results and voyage status are announced as they change.
  - Maps are groups, not pictures, so their buttons stay reachable.
  - The concept card returns focus to where it was opened.
- **Colors** are always paired with letters, and the palette is safe for color-blind players. Animation respects reduced motion.
- **Touch:** on touch screens, buttons are at least 44 px tall and islands and route letters have larger tap areas. Routes are drawn by tapping two islands, or by dragging from one island to another (ending on the start island makes a loop); this works with a mouse too. Press and hold an island, keeping it still, to rename it. A press that moves becomes a drag. A tap never opens the menu, even when it redraws the map. Operator tips show on press-and-hold. The map only blocks page scrolling while a chart is being edited.

## How routes are drawn
`routing.js` decides each route's shape. A route never passes through an island other than its own two, never runs along another route, and keeps its line and letter off islands' names. Loops point up, nested when an island has several, and other routes bend around them. A test checks every map in the game, and random maps of the density players draw.

## Files
| File | What it holds |
|---|---|
| `automaton.js` | The engine. It validates maps (DFA or NFA rules), sails a fleet one parrot at a time, and has the subset construction, completion with a sink island, trimming, minimization, the product construction (intersection and union), the complement, telling two islands apart (`distinguish`) and merging them, the pigeonhole attack on "as many a's as b's" (`pumpAttack`), an equivalence check that returns a shortest counterexample, and accepted-word listing. |
| `regex.js` | Regular expressions over parrot colors. It parses them, prints them, simplifies them, and checks whether a word matches by compiling to a native JS `RegExp`. It also turns a regex into a map (Thompson construction) and a map into a regex (state elimination). |
| `voyage.js` | One voyage's rules for both ways of playing: one parrot at a time (`addParrot`, `undo`, `anchor`) or the whole word first (`commit`, `next`, `finish`). |
| `goals.js` | Goal checks. `checkSail` checks a sailing voyage. `checkBuild` checks a map someone built against a regex, a target map or lists of words. It scores the map against a designer-set `par`, or else against the smallest DFA. `checkChart(level, map)` runs `checkBuild` with a chart level's settings. `checkRegex` checks a regex someone wrote against a map. A failed check gives a shortest word as the counterexample. |
| `editor.js` | `MapEditor`: every change a player can make to a chart (islands, routes, treasure, harbor, names, notes), with undo/redo. It refuses changes to fixed parts, refuses currents on DFA charts, and in a DFA replaces a route of the same color (and says so). In designer mode, locked parts can be changed and locks set. |
| `chartcanvas.js` | `ChartCanvas`: the editable chart on screen (tools, colors, dragging, drawing routes, keyboard), shared by chart levels and the designer. |
| `levelcheck.js` | `LevelCheck`: everything a level must satisfy before it ships, with readable messages (used by the designer and the tests). |
| `designer.html`, `designer.js` | The level designer page. |
| `i18n.js`, `strings/en.js` | Text lookup, and all English text (including the draft story). |
| `levels.js` | Level structure (no text) and parrot colors (Okabe–Ito palette, safe for color-blind players). |
| `chapters.js`, `campaign.js` | The chapters in order, and the rules for which chapters are open and which level comes next. |
| `theme.js`, `assets/` | The art layer: every picture on a map, in named slots that an artist's files can replace. |
| `routing.js` | Where each route is drawn (no crossings through islands or names, no overlaps). |
| `mapview.js` | Places everything on a map (using the art layer), and animates voyages. |
| `custom.js` | Your levels: the library, practice sets, and sharing by link or file (with checks on anything shared). |
| `regexinput.js` | The parrot-code input (buttons and typing in sync, chip preview, errors marked at the spot), and a renderer that shows any code as chips. |
| `ui.js`, `home.js`, `sail.js`, `build.js`, `regexmode.js`, `predict.js`, `differ.js`, `merge.js`, `play.js` | The page: shared helpers (including hover and press-and-hold tips), the chapter map and concept cards, sail levels (with rules), chart levels, code levels, predict levels, spot-the-difference levels, merge levels, and the shell that routes between screens. They only draw what the engine returns. |
| `index.html`, `styles.css` | Page markup and styles. |
| `tests.js`, `tests.html` | Self-tests. They cover the sample levels and known minimal DFA sizes. They also cross-check, on random NFAs and random regexes, that running the map, the subset DFA, the minimal DFA, regex matching and both regex ↔ map conversions all accept the same words. On top of that they check the campaign's structure and that every text key exists. |

The engine modules (`automaton`, `regex`, `voyage`, `goals`, `editor`, `campaign`, `i18n`) are pure: they don't touch the page and they never change their inputs. Maps and levels are plain JSON.

## Adding a level
1. Add the level's structure to `LEVELS` in `levels.js`. A sail level looks like this:

```js
{
  id: 'my-level', kind: 'dfa',                             // or 'nfa'
  requireComplete: true,                                   // optional, DFA only: every color on every island
  goal: { type: 'sail', wordPattern: '(r|b)(r|b)(r|b)' },   // wordPattern is optional
  solutions: ['rbr'],                                      // winning words, checked by the tests
  map: {
    alphabet: ['r', 'b'], start: 'A',
    islands: [{ id: 'A', x: 150, y: 190, treasure: false }, …],
    routes: [{ from: 'A', to: 'B', color: 'r' }, { from: 'B', to: 'C', color: null /* current */ }, …],
  },
}
```

2. Add its text to `strings/en.js`: `level.my-level.title`, `.intro`, `.hints` (a list), `.island.A` (island names), `.note.A` (designer clues, optional), and `.patternHint` if there is a `wordPattern`.
3. Add its id to a chapter's `levels` in `chapters.js`.

A predict level uses `goal: { type: 'predict', ask: 'outcome' | 'fleet', rounds: ['rb', …] }`. A spot-the-difference level uses `goal: { type: 'differ', other: secondMap }` plus `solutions`. A sail level may add `rules: [{ pattern }]`, with text keys `level.<id>.rule.<i>`; the tests check that some voyage wins and follows every rule, using the product construction. A level that reuses another level's map can set `textFrom: '<level id>'` to borrow its island names and clues. A merge level uses `goal: { type: 'merge' }` on a complete DFA with no dead island. A chart level's target can also be `{ combine: 'and' | 'or' | 'not', charts: [...] }` (shown as reference charts, with island names under `level.<id>.chart<n>.<islandId>`), and `goal.labels: true` asks for set labels (subset construction). An impossible level uses `goal: { type: 'impossible', letters: ['r', 'b'] }`. A code level uses `goal: { type: 'regex', answer: '…' }`, where `answer` is a reference regex that the tests check. A chart level uses `goal: { type: 'build', target: { regex } or { accept: [...], reject: [...] }, par?, showRegex? }` plus the text key `level.<id>.describe`. Its `map` is the starting chart: islands or routes with `fixed: true` can't be changed. Add a reference `solution` chart. The tests check that the solution passes with three stars, keeps every fixed part, and that the starting chart doesn't pass already.

Coordinates are in a 640 × 380 box. Players' own notes are saved separately in the browser (`localStorage`), so they never overwrite a designer's clue.

## Parrot code: & and ¬
Besides `| * + ? ( ) ε ∅`, parrot code has `A&B` (intersection, also `∩`) and `¬A` (complement over the map's colors, also `~`). `¬` binds tighter than concatenation, so "no two reds in a row" is written `¬((r|b)*rr(r|b)*)`. These two don't make the notation more powerful (regular languages are closed under both), but they aren't classic regex, so matching and checking use automata (product and complement) instead of a JS `RegExp`. A test compares them with the mathematical definition on random expressions.

## Where regexes are used
- When a language is given as a regex (a level's rule for the word, a build target), words are checked with `Regex.matches`.
- When a word is sailed on a map, the map is run, because that run is the game: it is what moves the ship.
- To compare two languages (a regex someone wrote against a map, or a map someone built against a target), both are turned into maps and checked with `Automaton.equivalent`. Testing words one at a time can't prove two languages are equal.

## Next steps
All roadmap phases are built. The last step is a review of every level together, including their titles and the draft story.
