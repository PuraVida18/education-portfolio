# Triples Lab

Eight short lessons that use a card game in the style of SET to teach counting, probability and linearity of expectation, ending at a research question: the cap set problem.

**Live:** https://puravida18.github.io/education-portfolio/triples-lab/

## Lessons
1. **Find a triple.** Learn the rule by finding triples on a board.
2. **Two cards decide the third.** Any two cards complete to exactly one triple. Then count: 81 cards, 1,080 triples, 40 triples through each card.
3. **Which triples to look for.** Count the cards that differ from a given card in exactly k features, spot the pattern C(4, k)·2ᵏ, and use it to find which kinds of triple are most common.
4. **Expected triples.** The average number of triples among 12 cards is C(12, 3)/79, by linearity of expectation.
5. **Expectation is not probability.** An average of 2.78 triples still leaves about a 3% chance of none.
6. **Triple-free collections.** Build the largest set of cards with no triple. The maximum is 20, so every 21 cards contain a triple.
7. **Beyond four features.** Redo every count for n features, using cards as vectors in 𝔽₃ⁿ, up to the 2016 Ellenberg–Gijswijt bound.
8. **Play and explore.** The full game, with a timer and hints, plus a sandbox.

Each argument is given in words about cards, and optionally with vectors. Answers can be typed as expressions such as `12C3/79`, or as formulas in n.

## Files
| File | Purpose |
|---|---|
| `app.js` | The lessons |
| `triples-math.js` | Deck, triples, counting and simulation |
| `math-input.js` | A safe expression evaluator for answers: `nCk`, `!`, `^`, and formulas checked at several values |
| `cards.js` | Original card artwork (SVG) |
| `tests.html` | Self-tests for the math and the answer checking. The page title says PASS or FAIL. |

Open `index.html` in a browser. Nothing to install.

SET® is a registered trademark of its owner. This project is not affiliated with or endorsed by the makers of SET, and its card designs are original.
