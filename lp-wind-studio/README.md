# LP Wind Studio

Linear programming in 2D and 3D, made physical. The constraints are the walls of a room, the objective is a wind, and the optimum is where a ball blown by the wind comes to rest.

**Live:** https://puravida18.github.io/education-portfolio/lp-wind-studio/

## Guided challenges
1. **Predict:** pick the corner the ball will reach, then release the wind. The optimum stays hidden until the ball stops. After a correct prediction, the app shows a duality certificate: the wind as a non-negative combination of the walls holding the ball.
2. **A tie:** change the objective so that infinitely many points are optimal.
3. **Fly away:** make the LP unbounded.
4. **Empty room:** add one constraint that makes the LP infeasible.
5. **Pivot race:** find an objective for which simplex pivot rules need different numbers of steps.
6. **Free play.**

## The sandbox
- Edit the objective (maximize or minimize) and up to 8 constraints, in 2D or 3D, or load a preset.
- Solve with the wind, or step through a simplex-style walk between corners with one of three pivot rules: steepest edge, greatest improvement, or first improving neighbour.
- The diagnosis panel reports a unique optimum, multiple optima, unboundedness or infeasibility.

## Files
| File | Purpose |
|---|---|
| `lp-math.js` | Geometry and solvers: half-spaces, vertex enumeration, optimality, unbounded rays, the vertex walk, and the ball's physics |
| `app.js` | Controls, presets, and 2D/3D canvas rendering |
| `challenges.js` | The guided challenges, which watch the solver's live state |
| `styles.css` | Styles |

Open `index.html` in a browser. Nothing to install.
