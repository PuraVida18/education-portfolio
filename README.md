# Interactive lessons in math & computer science

by **Ari Wonsover Malca**

Five browser-based interactive lessons and a math animation. Each lesson is built around one idea that the learner works out by doing: they predict, build or guess first, and the formal statement comes after.

**Live site:** https://puravida18.github.io/education-portfolio/

| Project | Topic | What the learner does |
|---|---|---|
| [Arrrtomata](arrrtomata/) | Finite automata | Plays a pirate game in which a map of islands is an automaton. Across 35 levels, sails, predicts and draws DFAs and NFAs, writes regular expressions, and in an optional Academy merges islands (minimization), combines maps (closure properties), runs the subset construction and meets a non-regular language. Every wrong answer gets the shortest voyage that goes wrong. Includes a level designer, practice sets shared by link, and a Hebrew version. |
| [DP Studio](dp-studio/) | Dynamic programming | Works through Edit Distance, 0/1 Knapsack and Coin Change in nine steps, from playing with the problem by hand to filling the table, finding the recurrence and writing code that runs on test cases. |
| [LP Wind Studio](lp-wind-studio/) | Linear programming | Builds LPs in 2D and 3D, where the objective is a wind pushing a ball through the feasible region, and solves guided challenges about ties, unboundedness, infeasibility and pivot rules. |
| [Topo-Logic](topologic-puzzle/) | Point-set topology | Explores a graph of topological properties and theorems, proves results by chaining theorems, and finds counterexamples in a library of spaces. |
| [Triples Lab](triples-lab/) | Combinatorics & probability | Uses a card game to learn counting, linearity of expectation and the cap set problem, then plays the full game. |
| [Video](videos/) | Topology | A Manim animation about the Alexandrov topology. |

## Running locally
There is no build step and nothing to install. Open `index.html` (or any project's `index.html`) in a browser. DP Studio, LP Wind Studio, Triples Lab and Arrrtomata work offline. Topo-Logic loads Tailwind CSS, vis-network and Font Awesome from pinned CDN versions, so it needs an internet connection.

## Contact
Every page ends with a way to reach me: an email link and LinkedIn, for questions, feedback, bug reports or opportunities. The email opens with the project's name in the subject and a short template for bug reports. All pages share one file, `contact.js`. It assembles the address in the browser, so the address isn't written in any page. Arrrtomata shows the same line in English and Hebrew.

## Checking the math
- Triples Lab: open `triples-lab/tests.html`. Its title says PASS or FAIL.
- Arrrtomata: open `arrrtomata/tests.html` (the title says PASS or FAIL), or run `node arrrtomata/tests.js`.
- Topo-Logic: run `PuzzleUI.lint()` in the browser console. It checks every example space against every theorem and every puzzle against its expected solution length.
- DP Studio runs the learner's code on test cases, with Python semantics (negative indices, `IndexError`, `float('inf')`).

## How this was built
Plain HTML, CSS and JavaScript, written with the help of AI coding agents (Claude Code).

## Notes
SET® is a registered trademark of its owner. Triples Lab is an independent educational project, not affiliated with or endorsed by the makers of SET, and its card designs are original.
