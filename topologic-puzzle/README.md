# Topo-Logic

A map of point-set topology. Properties of spaces (Hausdorff, compact, connected, …) and the theorems linking them are drawn as a hypergraph, and a reasoning engine works out what follows from any set of assumptions.

**Live:** https://puravida18.github.io/education-portfolio/topologic-puzzle/

## Tabs
- **Puzzles** (default): 20 puzzles in 7 chapters, plus randomly generated proofs.
  - **Derive:** chain theorems from the hypotheses to a goal, scored against the shortest possible proof. Puzzles can involve constructions (Y = a subspace or continuous image of X) and contrapositives.
  - **Refute:** pick a space from the library that is a counterexample to a false claim.
  - **Repair:** add the one missing hypothesis that turns a false claim into a theorem.
  - **Hints:** computed from the learner's current partial proof rather than from a stored solution.
- **Analysis:** give properties of a space, optionally apply a construction, and list everything that follows, or check one claim with a step-by-step proof. Contradictions are detected and explained.
- **Inspector:** details and connections of any property, construction, space, theorem or note.
- **Library:** definitions, more than 50 theorems, notes, and example spaces such as the Sorgenfrey line, the Moore plane and the line with two origins. Each property links to spaces that have it and to counterexamples that don't.
- **Filters** and **JSON:** choose what the graph shows, and edit the knowledge base, with validation.

## Files
| File | Purpose |
|---|---|
| `index.html` | The app and its knowledge base |
| `puzzle/puzzle-engine.js` | Puzzle logic (no DOM): proof states, shortest proofs, hints, checks |
| `puzzle/puzzles.js` | The 20 campaign puzzles |
| `puzzle/puzzle-ui.js` | The Puzzles tab and its graph |

Run `PuzzleUI.lint()` in the browser console to check that every example space is consistent with every theorem, and that every puzzle is solvable with its expected number of steps.

Open `index.html` in a browser. It loads Tailwind CSS, vis-network and Font Awesome from pinned CDN versions, so it needs an internet connection.
