# DP Studio

An interactive course on dynamic programming, built around three classic problems: **Edit Distance**, **0/1 Knapsack** and **Coin Change**.

**Live:** https://puravida18.github.io/education-portfolio/dp-studio/

## The nine steps
Every problem goes through the same steps, so what carries over is the method rather than a particular solution.

1. **Build intuition.** Solve a small instance by hand, and see a greedy strategy fail.
2. **Why DP fits.** Pick the decomposition that works, and see the repeated work in a recursion tree.
3. **Define the subproblem.** First in plain English, then in notation.
4. **Fill the table.** Fill every cell by hand. Each cell says in words what its value means, and highlights the cells it depends on. A cell can be revealed if the learner is stuck.
5. **Recurrence.** Assemble the transition from pieces. Commutative operands are accepted in either order.
6. **Base cases.**
7. **Write the program.** Choose a valid fill order, complete the loops, and run the code on test cases.
8. **Runtime and space,** including the rolling-row memory optimisation.
9. **Playground.** Edit the input and watch the table and the optimal solution update.

## Files
| File | Purpose |
|---|---|
| `engine.js` | The nine steps, shared by all problems |
| `problems/*.js` | One file per problem: content, table, recurrence, tests, playground |
| `pyexpr.js` | A small evaluator for Python expressions, used in step 7. It follows Python semantics: negative indices wrap, out-of-range indices raise `IndexError`, and `float('inf')` works. |
| `styles.css` | Styles |

Open `index.html` in a browser. Nothing to install.
