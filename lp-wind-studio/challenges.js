/*
 * Guided challenges for LP Wind Studio.
 *
 * Each challenge sets up the sandbox, states a goal, and then watches the live
 * solver state (via LPApp.getState) until the goal is met. Learners use the
 * ordinary controls, so the challenges teach the sandbox as well as the math.
 */
const LPChallenges = (() => {
  const EPS = 1e-4;
  let current = 0;
  const done = new Set();
  let lastStatusHtml = "";
  let lastActionsHtml = "";
  let flow = {}; // per-challenge transient state

  /* ---------- helpers ---------- */
  const fmtNum = (v) => {
    const r = Math.round(v * 100) / 100;
    return Object.is(r, -0) ? "0" : String(r);
  };
  const fmtPt = (p) => `(${p.map(fmtNum).join(", ")})`;
  const same = (p, q) => p && q && p.every((v, i) => Math.abs(v - q[i]) < 1e-3);
  const vars = ["x₁", "x₂", "x₃"];

  function formatHalfSpace(h) {
    const terms = h.a
      .map((coef, i) => {
        if (Math.abs(coef) < 1e-9) return null;
        const mag = Math.abs(coef);
        return { sign: coef < 0 ? "−" : "+", body: `${mag === 1 ? "" : fmtNum(mag)}${vars[i]}` };
      })
      .filter(Boolean);
    if (!terms.length) return `0 ≤ ${fmtNum(h.b)}`;
    const lhs = terms.map((t, k) => (k === 0 ? (t.sign === "−" ? "−" : "") + t.body : ` ${t.sign} ${t.body}`)).join("");
    return `${lhs} ≤ ${fmtNum(h.b)}`;
  }

  // For a 2D optimum: find walls touching the optimal corner and multipliers
  // y ≥ 0 with Σ yᵢ aᵢ = wind. Then Σ yᵢ bᵢ is a certified upper bound.
  function certificate(st) {
    const sol = st.solution;
    const pt = sol.optimalPts[0] || sol.bestPoint;
    if (!pt || st.dim !== 2) return null;
    const wind = st.sense === "max" ? st.cVec : st.cVec.map((v) => -v);
    const active = sol.realSpaces.filter((h) => {
      const n = Math.hypot(...h.a);
      return n > 1e-9 && Math.abs(h.a[0] * pt[0] + h.a[1] * pt[1] - h.b) / n < EPS;
    });
    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const [p, q] = [active[i].a, active[j].a];
        const det = p[0] * q[1] - p[1] * q[0];
        if (Math.abs(det) < 1e-9) continue;
        const y1 = (wind[0] * q[1] - wind[1] * q[0]) / det;
        const y2 = (p[0] * wind[1] - p[1] * wind[0]) / det;
        if (y1 >= -1e-9 && y2 >= -1e-9) return { pt, wind, pairs: [[y1, active[i]], [y2, active[j]]] };
      }
    }
    return null;
  }

  function certificateHtml(st) {
    const cert = certificate(st);
    if (!cert) return "";
    const used = cert.pairs.filter(([y]) => y > 1e-9);
    const combo = used.map(([y, h]) => `${fmtNum(y)} · (${formatHalfSpace(h)})`).join("  +  ");
    const bound = used.reduce((acc, [y, h]) => acc + y * h.b, 0);
    const objective = formatHalfSpace({ a: cert.wind, b: bound });
    return `
      <div class="cert-box">
        <div class="cert-title">Why no point can do better</div>
        <div class="cert-line">${combo}</div>
        <div class="cert-line">⟹ <strong>${objective}</strong> for <em>every</em> feasible point.</div>
        <p>The wind is a non-negative mix of the normals of the walls that pin the ball. Adding those walls' inequalities with the same
        weights caps the objective at ${fmtNum(bound)}, and the ball reaches that cap. Such a mix always exists at an optimum:
        that is <strong>LP duality</strong>, and the weights are the <em>dual solution</em>.</p>
      </div>`;
  }

  /* ---------- challenge definitions ---------- */
  const CHALLENGES = [
    {
      id: "predict",
      chip: "1 · Predict",
      title: "Where will the ball land?",
      prompt:
        "The ball sits in the feasible region and the wind is switched off. When it blows in the direction <strong>c = (3, 2)</strong>, " +
        "the ball slides along the walls until nothing can move it further. <strong>Predict the corner</strong>, then release the wind.",
      setup() {
        LPApp.setDimension(2);
        LPApp.setSimMode("wind");
        LPApp.setWind(false);
        LPApp.dropBall();
        LPApp.setHideAnswer(true);
        flow = { phase: "pick", pick: null };
      },
      actions(st) {
        if (flow.phase !== "pick") {
          return `<button class="btn-small" onclick="LPChallenges.retry()">Try again</button>`;
        }
        const verts = st.solution.vertices || [];
        return verts
          .map((v) => `<button class="corner-btn" onclick="LPChallenges.predict(${v[0]}, ${v[1]})">${fmtPt(v)}</button>`)
          .join("");
      },
      check(st) {
        if (flow.phase === "pick") return { kind: "idle", html: "Click the corner you think the wind will push the ball into." };
        if (st.solution.status !== "optimal") {
          LPApp.setHideAnswer(false);
          return {
            kind: "warn",
            html: `The LP was changed, and it no longer has a single best corner (status: <strong>${st.solution.status}</strong>). <button class="link-btn" onclick="LPChallenges.retry()">Restart the challenge</button>`,
          };
        }
        // "Settled" = the ball's position stopped changing for ~3 ticks. (Pinned in a
        // corner the wind still pushes, so velocity alone isn't a reliable signal.)
        const moved = flow.lastPos ? Math.hypot(...st.ballPos.map((v, i) => v - flow.lastPos[i])) : 1;
        flow.lastPos = st.ballPos;
        flow.stable = moved < 2e-3 ? (flow.stable || 0) + 1 : 0;
        const settled = performance.now() - flow.releasedAt > 1200 && flow.stable >= 3;
        if (!settled) return { kind: "progress", html: `You predicted <strong>${fmtPt(flow.pick)}</strong>. The wind is blowing…` };
        const landed = st.solution.optimalPts[0];
        LPApp.setHideAnswer(false);
        if (same(flow.pick, landed)) {
          return {
            kind: "success",
            html: `<strong>Correct, the ball came to rest at ${fmtPt(landed)}.</strong> The objective 3x₁ + 2x₂ is largest there (${fmtNum(st.solution.bestObj)}).${certificateHtml(st)}`,
          };
        }
        return {
          kind: "warn",
          html: `The ball came to rest at <strong>${fmtPt(landed)}</strong>, not ${fmtPt(flow.pick)}. The wind keeps pushing as long as some direction inside the region still points “with” c. Look at which walls stop it. <button class="link-btn" onclick="LPChallenges.retry()">Try again</button>`,
        };
      },
    },
    {
      id: "tie",
      chip: "2 · A tie",
      title: "Make a tie for first place",
      prompt:
        "Change the <strong>objective</strong> (the numbers next to x₁ and x₂ in panel 1) so that infinitely many points are optimal. The diagnosis panel will say <em>Multiple Optimal Solutions</em>.",
      hint: "Make the wind blow straight into one wall: choose c as a multiple of that wall's normal, for example a multiple of (2, 1).",
      setup() {
        LPApp.setDimension(2);
        LPApp.setSimMode("wind");
      },
      check(st) {
        if (st.solution.status === "multiple") {
          return {
            kind: "success",
            html: `<strong>A tie!</strong> The wind is perpendicular to a wall, so every point on that edge has the same objective value ${fmtNum(st.solution.bestObj)}.
              Even so, the optimal edge <em>contains corners</em>. That's why the simplex method only ever needs to look at corners.`,
          };
        }
        return { kind: "idle", html: `Current status: <strong>${st.solution.status}</strong>.` };
      },
    },
    {
      id: "unbounded",
      chip: "3 · Fly away",
      title: "Let the ball fly away",
      prompt:
        "Make the objective <strong>unbounded</strong>, so the ball can travel forever while the objective keeps growing. You may edit, delete, or flip constraints, untick <code>x ≥ 0</code>, or switch between max and min.",
      hint: "Try switching to Minimize and unticking x ≥ 0. Or delete walls until a direction that improves the objective opens up.",
      setup() {
        LPApp.setDimension(2);
        LPApp.setSimMode("wind");
      },
      check(st) {
        if (st.solution.status === "unbounded") {
          const ray = st.solution.unboundedDirection;
          return {
            kind: "success",
            html: `<strong>Unbounded!</strong> The region contains a ray ${ray ? `in direction ${fmtPt(ray)}` : ""} along which the objective grows without limit.
              An unbounded LP has no optimum at all, even though plenty of points are feasible.`,
          };
        }
        return { kind: "idle", html: `Current status: <strong>${st.solution.status}</strong>.` };
      },
    },
    {
      id: "infeasible",
      chip: "4 · Empty room",
      title: "Empty the room with one wall",
      prompt:
        "Click <strong>+ Add</strong> in panel 2 and set up <strong>one new constraint</strong> that leaves no feasible point at all. Leave the original three alone.",
      hint: "The region contains points with x₁ + x₂ ≤ 6. What if you also demand x₁ + x₂ ≥ 7?",
      setup() {
        LPApp.setDimension(2);
        LPApp.setSimMode("wind");
        flow = { base: LPApp.getState().constraints };
      },
      check(st) {
        const kept = flow.base.every(
          (c, i) => st.constraints[i] && st.constraints[i].op === c.op && st.constraints[i].b === c.b && c.a.every((v, k) => st.constraints[i].a[k] === v)
        );
        if (st.solution.status === "infeasible") {
          if (kept && st.constraints.length === flow.base.length + 1 && st.nonNeg) {
            return {
              kind: "success",
              html: `<strong>Infeasible!</strong> No point satisfies every wall. A solver can <em>prove</em> this: some non-negative combination of the inequalities adds up to an impossible one such as 0 ≤ −1. That's <strong>Farkas' lemma</strong>, the infeasibility cousin of duality.`,
            };
          }
          return { kind: "warn", html: "Infeasible, nice! Now do it by <em>only adding one constraint</em>, keeping the original three and x ≥ 0. (Click “Restart challenge”.)" };
        }
        return { kind: "idle", html: `Current status: <strong>${st.solution.status}</strong>, with ${st.constraints.length} constraints.` };
      },
    },
    {
      id: "pivots",
      chip: "5 · Pivot race",
      title: "Make the pivot rules disagree",
      prompt:
        "With the wind off, a simplex-style solver walks from corner to corner, always to a better neighbour. The table shows how many pivots each rule needs from the start corner. <strong>Change the objective until the rules need different numbers of pivots.</strong>",
      hint: "Try objectives that strongly favour x₂, such as c = (1, 3).",
      setup() {
        LPApp.setDimension(2);
        LPApp.setSimMode("algo");
      },
      extra(st) {
        const counts = LPApp.walkCounts();
        if (!counts) return `<p class="muted">The walk only races on LPs with a unique optimum (current status: ${st.solution.status}).</p>`;
        return `
          <table class="race-table">
            <tr><th>Rule</th><th>Pivots</th></tr>
            <tr><td>Steepest edge</td><td>${counts.simplex_steepest}</td></tr>
            <tr><td>Greatest improvement</td><td>${counts.simplex_greatest}</td></tr>
            <tr><td>First improving neighbour</td><td>${counts.simplex_first}</td></tr>
          </table>`;
      },
      check(st) {
        const counts = LPApp.walkCounts();
        if (!counts) return { kind: "idle", html: "Find an objective with a unique optimal corner." };
        const vals = Object.values(counts);
        if (Math.max(...vals) !== Math.min(...vals)) {
          return {
            kind: "success",
            html: `<strong>They disagree!</strong> Pick each rule in panel 3 and press <em>Auto-Walk</em> to watch the different routes.
              No pivot rule wins on every LP. For the classic rules, mathematicians have built special polytopes (the Klee–Minty cube is the famous one)
              that force exponentially many pivots. Yet simplex is fast on the LPs people actually solve, which was a long-standing puzzle.`,
          };
        }
        return { kind: "idle", html: "Right now all three rules need the same number of pivots." };
      },
    },
    {
      id: "free",
      chip: "Free play",
      title: "Free play",
      prompt: "The whole sandbox is yours: switch to 3D, load presets, and build your own LPs.",
      setup() {},
      check() {
        return { kind: "idle", html: "" };
      },
    },
  ];

  /* ---------- rendering ---------- */
  function renderChips() {
    document.getElementById("challenge-chips").innerHTML = CHALLENGES.map(
      (ch, idx) => `<button class="chip ${idx === current ? "active" : ""} ${done.has(ch.id) ? "done" : ""}"
        onclick="LPChallenges.open(${idx})">${done.has(ch.id) ? "✓ " : ""}${ch.chip}</button>`
    ).join("");
  }

  function renderBody() {
    const ch = CHALLENGES[current];
    const st = LPApp.getState();
    document.getElementById("challenge-title").textContent = ch.title;
    document.getElementById("challenge-prompt").innerHTML = ch.prompt;
    const actions = [];
    lastActionsHtml = ch.actions ? ch.actions(st) : "";
    if (ch.actions) actions.push(lastActionsHtml);
    if (ch.id !== "free") actions.push(`<button class="btn-secondary" onclick="LPChallenges.open(${current})">Restart challenge</button>`);
    if (ch.hint) actions.push(`<button class="btn-secondary" onclick="LPChallenges.showHint()">Hint</button>`);
    document.getElementById("challenge-actions").innerHTML = actions.join("");
    document.getElementById("challenge-hint").innerHTML = flow.showHint && ch.hint ? `💡 ${ch.hint}` : "";
    lastStatusHtml = "";
    tick();
  }

  function tick() {
    const ch = CHALLENGES[current];
    const st = LPApp.getState();
    if (!st.solution) return;
    // If the learner edits the LP, the action buttons (e.g. the corner choices) must follow.
    if (ch.actions && ch.actions(st) !== lastActionsHtml) return renderBody();
    const res = ch.check(st);
    const extra = ch.extra ? ch.extra(st) : "";
    const html = `${extra}<div class="challenge-feedback ${res.kind}">${res.html}</div>`;
    if (html !== lastStatusHtml) {
      lastStatusHtml = html;
      document.getElementById("challenge-status").innerHTML = res.html || extra ? html : "";
      if (res.kind === "success" && !done.has(ch.id)) {
        done.add(ch.id);
        renderChips();
      }
    }
  }

  /* ---------- public actions ---------- */
  function open(idx) {
    current = idx;
    flow = {};
    LPApp.setHideAnswer(false);
    CHALLENGES[idx].setup();
    renderChips();
    renderBody();
  }

  function predict(x, y) {
    flow = { phase: "flying", pick: [x, y], releasedAt: performance.now() };
    LPApp.dropBall();
    LPApp.setWind(true);
    renderBody();
  }

  function retry() {
    open(current);
  }

  function showHint() {
    flow.showHint = true;
    renderBody();
  }

  document.addEventListener("DOMContentLoaded", () => {
    // LPApp initializes on DOMContentLoaded too; open the first challenge after it.
    setTimeout(() => {
      open(0);
      setInterval(tick, 250);
    }, 0);
  });

  return { open, predict, retry, showHint };
})();
