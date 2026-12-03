const LPApp = (() => {
  const MAX_CONSTRAINTS = 8;
  const PRESETS = {
    2: [
      {
        id: "2d_classic",
        name: "Preset: Resource Allocation (Unique Vertex)",
        sense: "max",
        c: [3, 2],
        nonNeg: true,
        initPos: [0.5, 0.5],
        constraints: [
          { a: [1, 1], op: "<=", b: 6 },
          { a: [2, 1], op: "<=", b: 9 },
          { a: [0, 1], op: "<=", b: 4 },
        ],
      },
      {
        id: "2d_parallel",
        name: "Preset: Wind Perpendicular to Wall (Multiple Optima)",
        sense: "max",
        c: [2, 2],
        nonNeg: true,
        initPos: [0.5, 0.5],
        constraints: [
          { a: [1, 1], op: "<=", b: 6 },
          { a: [1, 0], op: "<=", b: 4 },
          { a: [0, 1], op: "<=", b: 4 },
        ],
      },
      {
        id: "2d_unbounded",
        name: "Preset: Open Cone (Genuinely Unbounded)",
        sense: "max",
        c: [2, 3],
        nonNeg: true,
        initPos: [1.0, 1.0],
        constraints: [
          { a: [1, -2], op: "<=", b: 2 },
          { a: [-2, 1], op: "<=", b: 2 },
        ],
      },
      {
        id: "2d_infeasible",
        name: "Preset: Contradictory Walls (Infeasible)",
        sense: "max",
        c: [1, 1],
        nonNeg: true,
        initPos: [1.0, 1.0],
        constraints: [
          { a: [1, 1], op: "<=", b: 3 },
          { a: [1, 1], op: ">=", b: 6 },
        ],
      },
    ],
    3: [
      {
        id: "3d_cube_cut",
        name: "Preset: Sliced 3D Polytope (Unique Corner)",
        sense: "max",
        c: [3, 2, 4],
        nonNeg: true,
        initPos: [0.5, 0.5, 0.5],
        constraints: [
          { a: [1, 1, 1], op: "<=", b: 7 },
          { a: [1, 0, 0], op: "<=", b: 4 },
          { a: [0, 1, 0], op: "<=", b: 4 },
          { a: [0, 0, 1], op: "<=", b: 4 },
        ],
      },
      {
        id: "3d_face_opt",
        name: "Preset: Wind Straight Into Top Face (Multiple Optima)",
        sense: "max",
        c: [1, 1, 1],
        nonNeg: true,
        initPos: [0.5, 0.5, 0.5],
        constraints: [
          { a: [1, 1, 1], op: "<=", b: 6 },
          { a: [1, 0, 0], op: "<=", b: 4 },
          { a: [0, 1, 0], op: "<=", b: 4 },
          { a: [0, 0, 1], op: "<=", b: 4 },
        ],
      },
      {
        id: "3d_unbounded",
        name: "Preset: Open 3D Channel (Unbounded)",
        sense: "max",
        c: [1, 1, 2],
        nonNeg: true,
        initPos: [1.0, 1.0, 1.0],
        constraints: [
          { a: [1, -1, 0], op: "<=", b: 2 },
          { a: [-1, 1, 0], op: "<=", b: 2 },
        ],
      },
      {
        id: "3d_infeasible",
        name: "Preset: Empty 3D Intersection (Infeasible)",
        sense: "max",
        c: [1, 2, 1],
        nonNeg: true,
        initPos: [1.0, 1.0, 1.0],
        constraints: [
          { a: [1, 1, 1], op: "<=", b: 3 },
          { a: [1, 0, 0], op: ">=", b: 4 },
        ],
      },
    ],
  };

  let dim = 2;
  let sense = "max";
  let cVec = [3, 2];
  let nonNeg = true;
  let showAllConstraints = false;
  let windEnabled = true;
  let hideAnswer = false; // a challenge can hide the optimum until the learner has predicted it
  let simMode = "wind"; // "wind" | "algo"
  let algoRule = "simplex_steepest";
  let constraints = [];
  let solution = null;

  // Ball state
  let initBallPos = [0.5, 0.5];
  let ballPos = [0.5, 0.5];
  let ballVel = [0, 0];
  let draggingBall = false;

  // Algorithm walk state
  let algoWalk = { path: [], notes: [] };
  let algoStepIdx = 0;
  let algoAtInfinity = false;
  let algoAutoTimer = null;

  // 3D Camera
  let camYaw = -0.68;
  let camPitch = 0.48;
  let draggingOrbit = false;
  let lastMouse = [0, 0];

  let particles = [];
  let canvas, ctx;
  let viewW = 0; // canvas size in CSS pixels (drawing coordinates)
  let viewH = 0;

  function init() {
    canvas = document.getElementById("lp-canvas");
    ctx = canvas.getContext("2d");
    bindCanvasEvents();
    setDimension(2);
    requestAnimationFrame(loop);
  }

  function setDimension(newDim) {
    dim = newDim;
    document.getElementById("btn-2d").classList.toggle("active", dim === 2);
    document.getElementById("btn-3d").classList.toggle("active", dim === 3);

    const sel = document.getElementById("preset-select");
    sel.innerHTML = PRESETS[dim]
      .map((p) => `<option value="${p.id}">${p.name}</option>`)
      .join("");

    document.getElementById("viewport-tip").textContent =
      dim === 2
        ? "Click or drag a feasible point to move the ball · Boundaries and wind are shown in the viewport"
        : "Drag anywhere on the canvas to orbit the 3D view · Toggle Wind or Algorithms on the left";

    loadPreset(PRESETS[dim][0].id);
  }

  function loadPreset(presetId) {
    const p = PRESETS[dim].find((item) => item.id === presetId);
    sense = p.sense;
    cVec = [...p.c];
    nonNeg = p.nonNeg;
    initBallPos = [...p.initPos];
    constraints = p.constraints.map((c) => ({ a: [...c.a], op: c.op, b: c.b }));

    document.getElementById("obj-sense").value = sense;
    document.getElementById("chk-nonneg").checked = nonNeg;
    renderControls();
    recompute();
    dropAtInitial();
    spawnParticles();
  }

  function renderControls() {
    const vars = dim === 2 ? ["x₁", "x₂"] : ["x₁", "x₂", "x₃"];

    document.getElementById("obj-inputs").innerHTML = vars
      .map(
        (v, idx) => `
        <span class="term-group">
          ${idx > 0 ? "+" : ""}
          <input type="number" step="0.5" value="${cVec[idx]}"
            oninput="LPApp.updateObj(${idx}, this.value)" />
          <span>${v}</span>
        </span>`
      )
      .join("");

    document.getElementById("init-pos-inputs").innerHTML = vars
      .map(
        (v, idx) => `
        <span class="term-group">
          <span>${v}:</span>
          <input type="number" step="0.5" id="init-coord-${idx}" value="${initBallPos[idx] ?? 0}" />
        </span>`
      )
      .join("");

    document.getElementById("constraint-list").innerHTML = constraints
      .map((c, rIdx) => {
        const terms = vars
          .map(
            (v, cIdx) => `
            ${cIdx > 0 ? "+" : ""}
            <input type="number" step="0.5" value="${c.a[cIdx]}"
              oninput="LPApp.updateConstraintA(${rIdx}, ${cIdx}, this.value)" />
            <span>${v}</span>`
          )
          .join("");
        return `
          <div class="constraint-row">
            ${terms}
            <select onchange="LPApp.updateConstraintOp(${rIdx}, this.value)">
              <option value="<=" ${c.op === "<=" ? "selected" : ""}>≤</option>
              <option value=">=" ${c.op === ">=" ? "selected" : ""}>≥</option>
              <option value="=" ${c.op === "=" ? "selected" : ""}>=</option>
            </select>
            <input type="number" step="0.5" value="${c.b}"
              oninput="LPApp.updateConstraintB(${rIdx}, this.value)" />
            <button class="btn-del" onclick="LPApp.removeConstraint(${rIdx})" title="Remove">✕</button>
          </div>`;
      })
      .join("");
    const addConstraintButton = document.getElementById("btn-add-constraint");
    addConstraintButton.disabled = constraints.length >= MAX_CONSTRAINTS;
    addConstraintButton.title =
      constraints.length >= MAX_CONSTRAINTS ? `Limit of ${MAX_CONSTRAINTS} constraints reached` : "";
  }

  function updateObj(idx, val) {
    cVec[idx] = parseFloat(val) || 0;
    recompute();
  }

  function setSense(val) {
    sense = val;
    recompute();
  }

  function updateConstraintA(rIdx, cIdx, val) {
    constraints[rIdx].a[cIdx] = parseFloat(val) || 0;
    recompute();
  }

  function updateConstraintOp(rIdx, op) {
    constraints[rIdx].op = op;
    recompute();
  }

  function updateConstraintB(rIdx, val) {
    constraints[rIdx].b = parseFloat(val) || 0;
    recompute();
  }

  function addConstraint() {
    if (constraints.length >= MAX_CONSTRAINTS) return;
    constraints.push({
      a: dim === 2 ? [1, 1] : [1, 1, 1],
      op: "<=",
      b: 5,
    });
    renderControls();
    recompute();
  }

  function removeConstraint(rIdx) {
    constraints.splice(rIdx, 1);
    renderControls();
    recompute();
  }

  function toggleNonNeg(checked) {
    nonNeg = checked;
    recompute();
  }

  function toggleShowAllConstraints(checked) {
    showAllConstraints = checked;
  }

  function toggleWind() {
    windEnabled = !windEnabled;
    if (windEnabled && simMode === "algo") {
      setSimMode("wind");
      return;
    }
    syncWindButton();
  }

  function syncWindButton() {
    const btn = document.getElementById("btn-wind-toggle");
    btn.classList.toggle("active", windEnabled);
    btn.textContent = windEnabled ? "Wind: ON" : "Wind: OFF";
  }

  function setSimMode(mode) {
    simMode = mode;
    document.getElementById("mode-wind").classList.toggle("active", mode === "wind");
    document.getElementById("mode-algo").classList.toggle("active", mode === "algo");
    document.getElementById("algo-panel").style.display = mode === "algo" ? "block" : "none";

    if (mode === "algo") {
      windEnabled = false;
      syncWindButton();
      resetAlgorithm();
    } else {
      stopAlgoAuto();
      windEnabled = true;
      syncWindButton();
    }
  }

  function applyInitPos() {
    const candidate = [];
    for (let i = 0; i < dim; i++) {
      candidate.push(parseFloat(document.getElementById(`init-coord-${i}`).value) || 0);
    }
    const msgEl = document.getElementById("init-pos-msg");
    if (!solution || solution.status === "infeasible") {
      msgEl.style.color = "var(--red)";
      msgEl.textContent = "Cannot place ball: feasible region is empty.";
      return;
    }
    if (!LPMath.isFeasible(candidate, solution.realSpaces)) {
      msgEl.style.color = "var(--red)";
      msgEl.textContent = `(${candidate.join(", ")}) violates at least one constraint.`;
      return;
    }
    initBallPos = candidate;
    msgEl.style.color = "var(--green)";
    msgEl.textContent = `Dropped at feasible point (${candidate.join(", ")}).`;
    dropAtInitial();
    if (simMode === "algo") resetAlgorithm();
  }

  function dropAtInitial() {
    if (!solution || solution.status === "infeasible") return;
    if (LPMath.isFeasible(initBallPos, solution.realSpaces)) {
      ballPos = [...initBallPos];
    } else {
      ballPos = [...solution.feasiblePoint];
      initBallPos = solution.feasiblePoint.map((v) => Number(v.toFixed(2)));
      initBallPos.forEach((v, idx) => {
        const inp = document.getElementById(`init-coord-${idx}`);
        if (inp) inp.value = v;
      });
    }
    ballVel = Array(dim).fill(0);
  }

  /* ---------- ALGORITHM WALK CONTROLS ---------- */
  function selectAlgorithm(rule) {
    algoRule = rule;
    resetAlgorithm();
  }

  function resetAlgorithm() {
    stopAlgoAuto();
    const windDir = LPMath.normalize(getWindVec());
    algoWalk = LPMath.computeVertexWalk(solution, initBallPos, windDir, algoRule);
    algoStepIdx = 0;
    algoAtInfinity = false;
    if (algoWalk.path.length > 0) {
      ballPos = [...algoWalk.path[0]];
      ballVel = Array(dim).fill(0);
    }
    document.getElementById("algo-log").textContent = algoWalk.notes[0] || "";
  }

  function stepAlgorithm() {
    if (algoStepIdx < algoWalk.path.length - 1) {
      algoStepIdx++;
      document.getElementById("algo-log").textContent = algoWalk.notes[algoStepIdx] || "";
    } else if (algoWalk.unbounded && !algoAtInfinity) {
      algoAtInfinity = true;
      document.getElementById("algo-log").textContent = algoWalk.notes[1] || "Unbounded step: coordinates tend to infinity.";
    } else {
      stopAlgoAuto();
    }
  }

  function toggleAlgoAuto() {
    if (algoAutoTimer) {
      stopAlgoAuto();
      return;
    }
    if (
      algoStepIdx >= algoWalk.path.length - 1 &&
      (!algoWalk.unbounded || algoAtInfinity)
    ) {
      resetAlgorithm();
    }
    document.getElementById("btn-algo-play").textContent = "Pause";
    algoAutoTimer = setInterval(() => {
      if (algoStepIdx < algoWalk.path.length - 1) {
        stepAlgorithm();
      } else if (algoWalk.unbounded && !algoAtInfinity) {
        stepAlgorithm();
      } else {
        stopAlgoAuto();
      }
    }, 950);
  }

  function stopAlgoAuto() {
    if (algoAutoTimer) {
      clearInterval(algoAutoTimer);
      algoAutoTimer = null;
    }
    const btn = document.getElementById("btn-algo-play");
    if (btn) btn.textContent = "Auto-Walk";
  }

  function getWindVec() {
    return sense === "max" ? [...cVec] : cVec.map((v) => -v);
  }

  function recompute() {
    const wind = getWindVec();
    document.getElementById("wind-vec-label").textContent = `(${wind.join(", ")})`;

    solution =
      dim === 2
        ? LPMath.solve2D(constraints, nonNeg, cVec, sense)
        : LPMath.solve3D(constraints, nonNeg, cVec, sense);

    renderDiagnosis();
    if (solution.status !== "infeasible" && !LPMath.isFeasible(ballPos, solution.realSpaces)) {
      dropAtInitial();
    }
    if (simMode === "algo") resetAlgorithm();
  }

  function renderDiagnosis() {
    const box = document.getElementById("status-body");
    if (solution.status === "infeasible") {
      box.innerHTML = `
        <span class="status-badge status-infeasible">Infeasible (Empty Set)</span>
        <p class="status-text">No point satisfies all inequalities simultaneously. Enable <strong>Show all constraint lines/planes</strong> to inspect the contradiction.</p>
      `;
      return;
    }
    if (solution.status === "unbounded") {
      const infiniteCoordinates = solution.unboundedDirection
        ? solution.unboundedDirection
            .map((v, i) => (Math.abs(v) > 1e-6 ? `x${i + 1} → ${v > 0 ? "∞" : "−∞"}` : null))
            .filter(Boolean)
            .join(", ")
        : "an unbounded direction";
      box.innerHTML = `
        <span class="status-badge status-unbounded">Unbounded Objective</span>
        <p class="status-text">Objective is unbounded; ${infiniteCoordinates}. Feasible ray: <code>(${solution.unboundedDirection?.map((v) => v.toFixed(2)).join(", ") ?? "unknown"})</code>.</p>
      `;
      return;
    }
    if (hideAnswer) {
      box.innerHTML = `
        <span class="status-badge status-multiple">Hidden for now</span>
        <p class="status-text">The optimum is hidden until you make your prediction and the ball comes to rest.</p>
      `;
      return;
    }
    const bestPoint = solution.bestPoint || solution.optimalPts[0] || solution.feasiblePoint;
    const optCoord = bestPoint.map((v) => v.toFixed(2)).join(", ");
    if (solution.status === "multiple") {
      box.innerHTML = `
        <span class="status-badge status-multiple">Multiple Optimal Solutions</span>
        <p class="status-text">Multiple feasible points achieve the optimal objective value <strong>${solution.bestObj.toFixed(2)}</strong>.</p>
      `;
      return;
    }
    box.innerHTML = `
      <span class="status-badge status-optimal">Unique Optimal Vertex</span>
      <p class="status-text">Optimal corner at <code>(${optCoord})</code> with objective value <strong>${solution.bestObj.toFixed(2)}</strong>.</p>
    `;
  }

  function spawnParticles() {
    particles = Array.from({ length: 65 }, () => ({
      pos:
        dim === 2
          ? [(Math.random() - 0.25) * 14, (Math.random() - 0.25) * 14]
          : [(Math.random() - 0.2) * 10, (Math.random() - 0.2) * 10, (Math.random() - 0.2) * 10],
      life: Math.random(),
    }));
  }

  /* ---------- COORDINATE TRANSFORMS ---------- */
  function worldToScreen2D(wx, wy) {
    const { scale, originX, originY } = get2DTransform();
    return [originX + wx * scale, originY - wy * scale, scale];
  }

  function get2DTransform() {
    const w = viewW;
    const h = viewH;
    if (solution && !solution.regionUnbounded && solution.vertices.length > 0) {
      const xs = solution.vertices.map((point) => point[0]);
      const ys = solution.vertices.map((point) => point[1]);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const span = Math.max(maxX - minX, maxY - minY, 1);
      const scale = (Math.min(w, h) * 0.82) / span;
      return {
        scale,
        originX: w * 0.5 - ((minX + maxX) * 0.5) * scale,
        originY: h * 0.5 + ((minY + maxY) * 0.5) * scale,
      };
    }

    const scale = Math.min(w, h) / 14;
    return {
      scale,
      originX: nonNeg ? w * 0.18 : w * 0.5,
      originY: nonNeg ? h * 0.82 : h * 0.5,
    };
  }

  function screenToWorld2D(sx, sy) {
    const { scale, originX, originY } = get2DTransform();
    return [(sx - originX) / scale, (originY - sy) / scale];
  }

  function constraintLineInScreen(a, b) {
    const w = viewW;
    const h = viewH;
    const { scale, originX, originY } = get2DTransform();
    const A = a[0];
    const B = -a[1];
    const C = b * scale + a[0] * originX - a[1] * originY;
    const points = [];
    const addPoint = (point) => {
      if (!points.some(([x, y]) => Math.hypot(x - point[0], y - point[1]) < 1e-4)) {
        points.push(point);
      }
    };
    if (Math.abs(B) > 1e-6) {
      for (const x of [0, w]) {
        const y = (C - A * x) / B;
        if (y >= 0 && y <= h) addPoint([x, y]);
      }
    }
    if (Math.abs(A) > 1e-6) {
      for (const y of [0, h]) {
        const x = (C - B * y) / A;
        if (x >= 0 && x <= w) addPoint([x, y]);
      }
    }
    return points.length >= 2 ? points.slice(0, 2) : null;
  }

  function project3D([x, y, z]) {
    const w = viewW;
    const h = viewH;
    const { center, scale: viewScale } = get3DTransform();
    const cx = (x - center[0]) * viewScale;
    const cy = (y - center[1]) * viewScale;
    const cz = (z - center[2]) * viewScale;

    const cosY = Math.cos(camYaw);
    const sinY = Math.sin(camYaw);
    const x1 = cx * cosY - cy * sinY;
    const y1 = cx * sinY + cy * cosY;

    const cosP = Math.cos(camPitch);
    const sinP = Math.sin(camPitch);
    const y2 = y1 * cosP - cz * sinP;
    const z2 = y1 * sinP + cz * cosP;

    const fov = 560;
    const dist = 16 + y2;
    const scale = fov / Math.max(4, dist);
    return {
      sx: w * 0.5 + x1 * scale,
      sy: h * 0.54 - z2 * scale,
      depth: dist,
    };
  }

  function get3DTransform() {
    if (solution && !solution.regionUnbounded && solution.vertices.length > 0) {
      const min = [0, 1, 2].map((axis) => Math.min(...solution.vertices.map((point) => point[axis])));
      const max = [0, 1, 2].map((axis) => Math.max(...solution.vertices.map((point) => point[axis])));
      const extent = Math.max(...max.map((value, axis) => value - min[axis]), 1);
      return {
        center: min.map((value, axis) => (value + max[axis]) * 0.5),
        scale: Math.min(1, 10 / extent),
      };
    }
    return { center: [2.2, 2.2, 2.2], scale: 1 };
  }

  /* ---------- RENDER LOOP ---------- */
  function loop() {
    resizeCanvas();
    updatePhysics();
    if (dim === 2) draw2D();
    else draw3D();
    requestAnimationFrame(loop);
  }

  // Draw in CSS pixels, but back the canvas with devicePixelRatio pixels so
  // lines and text stay sharp on high-density (Retina) screens.
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.floor(rect.width);
    const h = Math.floor(rect.height);
    if (w !== viewW || h !== viewH || canvas.width !== Math.round(w * dpr)) {
      viewW = w;
      viewH = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updatePhysics() {
    const windDir = LPMath.normalize(getWindVec());

    if (windEnabled) {
      for (const p of particles) {
        p.life += 0.012;
        for (let i = 0; i < dim; i++) p.pos[i] += windDir[i] * 0.06;
        if (p.life > 1) {
          p.life = 0;
          p.pos =
            dim === 2
              ? [(Math.random() - 0.25) * 13, (Math.random() - 0.25) * 13]
              : [(Math.random() - 0.2) * 9, (Math.random() - 0.2) * 9, (Math.random() - 0.2) * 9];
        }
      }
    }

    if (!solution || solution.status === "infeasible" || draggingBall) return;

    if (simMode === "algo" && algoAtInfinity && solution.unboundedDirection) {
      const coordStr = ballPos
        .map((v, i) =>
          Math.abs(solution.unboundedDirection[i]) < 1e-6
            ? v.toFixed(2)
            : solution.unboundedDirection[i] > 0
            ? "∞"
            : "−∞"
        )
        .join(", ");
      document.getElementById("ball-pos-hud").textContent = `Ball: (${coordStr})`;
      document.getElementById("ball-val-hud").textContent =
        `Objective: ${sense === "max" ? "∞" : "−∞"}`;
      return;
    }

    if (simMode === "algo" && algoWalk.path.length > 0) {
      const target = algoWalk.path[algoStepIdx];
      ballPos = ballPos.map((c, i) => c + (target[i] - c) * 0.14);
    } else {
      const stepped = LPMath.stepBall(ballPos, ballVel, windDir, solution.realSpaces, 0.032, windEnabled);
      ballPos = stepped.pos;
      ballVel = stepped.vel;
    }

    const coordStr = ballPos
      .map((v, i) =>
        solution.status === "unbounded" &&
        solution.unboundedDirection &&
        Math.abs(ballPos[i]) > 14 &&
        Math.abs(solution.unboundedDirection[i]) > 1e-6
          ? v > 0
            ? "∞"
            : "−∞"
          : v.toFixed(2)
      )
      .join(", ");
    const objVal = LPMath.dot(cVec, ballPos).toFixed(2);
    document.getElementById("ball-pos-hud").textContent = `Ball: (${coordStr})`;
    document.getElementById("ball-val-hud").textContent =
      solution.status === "unbounded" &&
      solution.unboundedDirection &&
      ballPos.some((v, i) => Math.abs(v) > 14 && Math.abs(solution.unboundedDirection[i]) > 1e-6)
        ? `Objective: ${sense === "max" ? "∞" : "−∞"}`
        : `Objective: ${objVal}`;
  }

  /* ---------- 2D DRAWING ---------- */
  function draw2D() {
    const w = viewW;
    const h = viewH;
    ctx.clearRect(0, 0, w, h);

    const [ox, oy] = worldToScreen2D(0, 0);

    // Grid
    const worldCorners = [
      screenToWorld2D(0, 0),
      screenToWorld2D(w, 0),
      screenToWorld2D(w, h),
      screenToWorld2D(0, h),
    ];
    const minX = Math.min(...worldCorners.map((point) => point[0]));
    const maxX = Math.max(...worldCorners.map((point) => point[0]));
    const minY = Math.min(...worldCorners.map((point) => point[1]));
    const maxY = Math.max(...worldCorners.map((point) => point[1]));
    const gridStep = (range) => {
      const raw = Math.max(range / 12, 1e-6);
      const power = 10 ** Math.floor(Math.log10(raw));
      const factor = raw / power;
      return (factor < 2 ? 1 : factor < 5 ? 2 : 5) * power;
    };
    const stepX = gridStep(maxX - minX);
    const stepY = gridStep(maxY - minY);
    ctx.strokeStyle = "#162033";
    ctx.lineWidth = 1;
    for (let g = Math.ceil(minX / stepX) * stepX; g <= maxX; g += stepX) {
      const [gx] = worldToScreen2D(g, 0);
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let g = Math.ceil(minY / stepY) * stepY; g <= maxY; g += stepY) {
      const [, gy] = worldToScreen2D(0, g);
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke();

    if (showAllConstraints) {
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 1.4;
      for (const c of constraints) {
        const segment = constraintLineInScreen(c.a, c.b);
        if (!segment) continue;
        ctx.beginPath();
        ctx.moveTo(segment[0][0], segment[0][1]);
        ctx.lineTo(segment[1][0], segment[1][1]);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Ambient wind streamlines
    const windDir = LPMath.normalize(getWindVec());
    if (windEnabled) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
      ctx.lineWidth = 1.5;
      for (const p of particles) {
        const [sx, sy] = worldToScreen2D(p.pos[0], p.pos[1]);
        const [ex, ey] = worldToScreen2D(p.pos[0] - windDir[0] * 0.7, p.pos[1] - windDir[1] * 0.7);
        ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(sx, sy); ctx.stroke();
      }
    }

    if (solution && solution.status !== "infeasible") {
      const regionVertices = solution.regionUnbounded ? solution.displayVertices : solution.vertices;
      if (regionVertices.length >= 2) {
        ctx.beginPath();
        regionVertices.forEach((v, idx) => {
          const [sx, sy] = worldToScreen2D(v[0], v[1]);
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.closePath();
        if (regionVertices.length >= 3) {
          ctx.fillStyle = "rgba(52, 211, 153, 0.16)";
          ctx.fill();
        }
        if (!solution.regionUnbounded) {
          ctx.strokeStyle = "#34d399";
          ctx.lineWidth = 2.4;
          ctx.stroke();
        }
      }

      if (!hideAnswer && solution.status === "multiple" && solution.optimalPts.length >= 2) {
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 5;
        ctx.beginPath();
        solution.optimalPts.forEach((p, idx) => {
          const [sx, sy] = worldToScreen2D(p[0], p[1]);
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.stroke();
      }

      if (solution.regionUnbounded) {
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2.4;
        for (const [u, v] of solution.displayEdges) {
          const [sx1, sy1] = worldToScreen2D(solution.displayVertices[u][0], solution.displayVertices[u][1]);
          const [sx2, sy2] = worldToScreen2D(solution.displayVertices[v][0], solution.displayVertices[v][1]);
          ctx.beginPath();
          ctx.moveTo(sx1, sy1);
          ctx.lineTo(sx2, sy2);
          ctx.stroke();
        }
      }

      if (simMode === "algo" && algoWalk.path.length > 1) {
        ctx.strokeStyle = "#f472b6";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        for (let k = 0; k <= algoStepIdx; k++) {
          const [sx, sy] = worldToScreen2D(algoWalk.path[k][0], algoWalk.path[k][1]);
          if (k === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }

      for (const v of solution.vertices) {
        const [sx, sy] = worldToScreen2D(v[0], v[1]);
        const isOpt = !hideAnswer && solution.optimalPts.some((o) => Math.hypot(o[0] - v[0], o[1] - v[1]) < 1e-3);
        ctx.beginPath();
        ctx.arc(sx, sy, isOpt ? 6.5 : 4, 0, Math.PI * 2);
        ctx.fillStyle = isOpt ? "#fbbf24" : "#94a3b8";
        ctx.fill();
      }
    }

    drawWindCompass(w - 76, 76, windDir[0], -windDir[1], windEnabled);

    if (
      solution &&
      solution.status !== "infeasible" &&
      !algoAtInfinity
    ) {
      const [bx, by] = worldToScreen2D(ballPos[0], ballPos[1]);
      if (windEnabled && LPMath.norm(windDir) > 1e-5) {
        drawArrow(bx, by, bx + windDir[0] * 48, by - windDir[1] * 48, "#38bdf8", 2.6);
      }
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fillStyle = "#f8fafc";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = simMode === "algo" ? "#f472b6" : "#38bdf8";
      ctx.stroke();
      const margin = 24;
      if (bx < 0 || bx > w || by < 0 || by > h) {
        const clampedX = Math.max(margin, Math.min(w - margin, bx));
        const clampedY = Math.max(margin, Math.min(h - margin, by));
        ctx.beginPath();
        ctx.arc(clampedX, clampedY, 8, 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
        ctx.fillStyle = "#082f49";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("∞", clampedX, clampedY + 3.5);
      }
    }
  }

  /* ---------- 3D DRAWING ---------- */
  function draw3D() {
    const w = viewW;
    const h = viewH;
    ctx.clearRect(0, 0, w, h);

    const origin = project3D([0, 0, 0]);
    const axes = [
      { pt: [8, 0, 0], label: "x₁", color: "#f87171" },
      { pt: [0, 8, 0], label: "x₂", color: "#34d399" },
      { pt: [0, 0, 8], label: "x₃", color: "#60a5fa" },
    ];
    for (const ax of axes) {
      const end = project3D(ax.pt);
      ctx.strokeStyle = ax.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(origin.sx, origin.sy); ctx.lineTo(end.sx, end.sy); ctx.stroke();
      ctx.fillStyle = ax.color;
      ctx.font = "bold 13px sans-serif";
      ctx.fillText(ax.label, end.sx + 6, end.sy);
    }

    if (showAllConstraints) {
      const planes = constraints.map((c) => ({ a: c.a, b: c.b }));
      if (nonNeg) {
        for (let i = 0; i < dim; i++) {
          const a = Array(dim).fill(0);
          a[i] = -1;
          planes.push({ a, b: 0 });
        }
      }
      for (const c of planes) {
        const nLen = LPMath.norm(c.a);
        if (nLen < 1e-6) continue;
        const n = c.a.map((v) => v / nLen);
        const p0 = n.map((v) => v * (c.b / nLen));
        const ref = Math.abs(n[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
        const u = LPMath.normalize([
          n[1] * ref[2] - n[2] * ref[1],
          n[2] * ref[0] - n[0] * ref[2],
          n[0] * ref[1] - n[1] * ref[0],
        ]);
        const v = [
          n[1] * u[2] - n[2] * u[1],
          n[2] * u[0] - n[0] * u[2],
          n[0] * u[1] - n[1] * u[0],
        ];
        const R = 18;
        const corners = [
          p0.map((x, i) => x - R * u[i] - R * v[i]),
          p0.map((x, i) => x + R * u[i] - R * v[i]),
          p0.map((x, i) => x + R * u[i] + R * v[i]),
          p0.map((x, i) => x - R * u[i] + R * v[i]),
        ].map(project3D);

        ctx.beginPath();
        corners.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.sx, pt.sy) : ctx.lineTo(pt.sx, pt.sy)));
        ctx.closePath();
        ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    const windDir = LPMath.normalize(getWindVec());
    if (windEnabled) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
      ctx.lineWidth = 1.5;
      for (const p of particles) {
        const a = project3D(p.pos);
        const b = project3D(p.pos.map((coord, i) => coord - windDir[i] * 0.8));
        ctx.beginPath(); ctx.moveTo(b.sx, b.sy); ctx.lineTo(a.sx, a.sy); ctx.stroke();
      }
    }

    if (solution && solution.status !== "infeasible") {
      const facesToDraw = solution.regionUnbounded
        ? solution.displayFaces.filter((face) => !face.isBox)
        : solution.faces;
      const sortedFaces = [...facesToDraw].sort(
        (f1, f2) => project3D(f2.center).depth - project3D(f1.center).depth
      );

      for (const face of sortedFaces) {
        const isOptFace =
          !hideAnswer &&
          solution.status === "multiple" &&
          face.vertices.every((v) =>
            solution.optimalPts.some((o) => LPMath.norm(o.map((coord, i) => coord - v[i])) < 1e-3)
          );
        ctx.beginPath();
        face.vertices.forEach((v, idx) => {
          const p2 = project3D(v);
          if (idx === 0) ctx.moveTo(p2.sx, p2.sy);
          else ctx.lineTo(p2.sx, p2.sy);
        });
        ctx.closePath();
        ctx.fillStyle = isOptFace
          ? "rgba(251, 191, 36, 0.34)"
          : "rgba(52, 211, 153, 0.18)";
        ctx.fill();
        if (!solution.regionUnbounded) {
          ctx.strokeStyle = isOptFace ? "#fbbf24" : "rgba(52, 211, 153, 0.65)";
          ctx.lineWidth = isOptFace ? 2.4 : 1.3;
          ctx.stroke();
        }
      }

      if (solution.regionUnbounded) {
        ctx.strokeStyle = "rgba(52, 211, 153, 0.8)";
        ctx.lineWidth = 1.8;
        for (const [u, v] of solution.displayEdges) {
          const p1 = project3D(solution.displayVertices[u]);
          const p2 = project3D(solution.displayVertices[v]);
          ctx.beginPath();
          ctx.moveTo(p1.sx, p1.sy);
          ctx.lineTo(p2.sx, p2.sy);
          ctx.stroke();
        }
      }

      if (simMode === "algo" && algoWalk.path.length > 1) {
        ctx.strokeStyle = "#f472b6";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        for (let k = 0; k <= algoStepIdx; k++) {
          const p2 = project3D(algoWalk.path[k]);
          if (k === 0) ctx.moveTo(p2.sx, p2.sy);
          else ctx.lineTo(p2.sx, p2.sy);
        }
        ctx.stroke();
      }

      for (const v of solution.vertices) {
        const p2 = project3D(v);
        const isOpt = !hideAnswer && solution.optimalPts.some(
          (o) => LPMath.norm(o.map((coord, i) => coord - v[i])) < 1e-3
        );
        ctx.beginPath();
        ctx.arc(p2.sx, p2.sy, isOpt ? 6 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = isOpt ? "#fbbf24" : "#cbd5e1";
        ctx.fill();
      }
    }

    if (
      solution &&
      solution.status !== "infeasible" &&
      !algoAtInfinity
    ) {
      const bp = project3D(ballPos);
      if (windEnabled && LPMath.norm(windDir) > 1e-5) {
        const tip = project3D(ballPos.map((c, i) => c + windDir[i] * 1.4));
        drawArrow(bp.sx, bp.sy, tip.sx, tip.sy, "#38bdf8", 2.8);
      }
      ctx.beginPath();
      ctx.arc(bp.sx, bp.sy, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = "#f8fafc";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = simMode === "algo" ? "#f472b6" : "#38bdf8";
      ctx.stroke();
      const margin = 24;
      if (bp.sx < 0 || bp.sx > w || bp.sy < 0 || bp.sy > h) {
        const clampedX = Math.max(margin, Math.min(w - margin, bp.sx));
        const clampedY = Math.max(margin, Math.min(h - margin, bp.sy));
        ctx.beginPath();
        ctx.arc(clampedX, clampedY, 8, 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
        ctx.fillStyle = "#082f49";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("∞", clampedX, clampedY + 3.5);
      }
    }
  }

  function drawArrow(x1, y1, x2, y2, color, width) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 9 * Math.cos(angle - 0.45), y2 - 9 * Math.sin(angle - 0.45));
    ctx.lineTo(x2 - 9 * Math.cos(angle + 0.45), y2 - 9 * Math.sin(angle + 0.45));
    ctx.closePath();
    ctx.fill();
  }

  function drawWindCompass(cx, cy, dx, dy, active) {
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fill();
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (active && Math.hypot(dx, dy) > 1e-5) {
      drawArrow(cx - dx * 18, cy - dy * 18, cx + dx * 22, cy + dy * 22, "#38bdf8", 2.5);
    }
    ctx.fillStyle = active ? "#38bdf8" : "#64748b";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(active ? "WIND ON" : "WIND OFF", cx, cy + 46);
  }

  /* ---------- CANVAS INTERACTION ---------- */
  function bindCanvasEvents() {
    canvas.addEventListener("mousedown", (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      lastMouse = [mx, my];

      if (dim === 2 && solution && solution.status !== "infeasible") {
        const wPt = screenToWorld2D(mx, my);
        if (LPMath.isFeasible(wPt, solution.realSpaces)) {
          draggingBall = true;
          ballPos = wPt;
          ballVel = [0, 0];
          initBallPos = wPt.map((v) => Number(v.toFixed(2)));
          initBallPos.forEach((v, idx) => {
            const inp = document.getElementById(`init-coord-${idx}`);
            if (inp) inp.value = v;
          });
          if (simMode === "algo") resetAlgorithm();
        }
      } else if (dim === 3) {
        draggingOrbit = true;
      }
    });

    window.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (draggingBall && dim === 2) {
        const wPt = screenToWorld2D(mx, my);
        if (LPMath.isFeasible(wPt, solution.realSpaces)) {
          ballPos = wPt;
          ballVel = [0, 0];
          initBallPos = wPt.map((v) => Number(v.toFixed(2)));
          initBallPos.forEach((v, idx) => {
            const inp = document.getElementById(`init-coord-${idx}`);
            if (inp) inp.value = v;
          });
        }
      } else if (draggingOrbit && dim === 3) {
        camYaw += (mx - lastMouse[0]) * 0.008;
        camPitch = Math.max(-1.35, Math.min(1.35, camPitch + (my - lastMouse[1]) * 0.008));
      }
      lastMouse = [mx, my];
    });

    window.addEventListener("mouseup", () => {
      draggingBall = false;
      draggingOrbit = false;
    });
  }

  /* ---------- READ-ONLY API FOR THE CHALLENGES LAYER ---------- */
  function getState() {
    return {
      dim,
      sense,
      cVec: [...cVec],
      nonNeg,
      constraints: constraints.map((c) => ({ a: [...c.a], op: c.op, b: c.b })),
      solution,
      ballPos: [...ballPos],
      ballSpeed: LPMath.norm(ballVel),
      windEnabled,
      simMode,
      initBallPos: [...initBallPos],
    };
  }

  function setHideAnswer(on) {
    hideAnswer = !!on;
    if (solution) renderDiagnosis();
  }

  function setWind(on) {
    windEnabled = on;
    syncWindButton();
  }

  // Number of pivots each vertex-walk rule needs from the current start point.
  function walkCounts() {
    if (!solution || solution.status !== "optimal") return null;
    const windDir = LPMath.normalize(getWindVec());
    const counts = {};
    for (const rule of ["simplex_steepest", "simplex_greatest", "simplex_first"]) {
      const walk = LPMath.computeVertexWalk(solution, initBallPos, windDir, rule);
      counts[rule] = walk.notes.filter((n) => n.startsWith("Pivot")).length;
    }
    return counts;
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    getState,
    setWind,
    setHideAnswer,
    walkCounts,
    dropBall: dropAtInitial,
    setDimension,
    loadPreset,
    updateObj,
    setSense,
    updateConstraintA,
    updateConstraintOp,
    updateConstraintB,
    addConstraint,
    removeConstraint,
    toggleNonNeg,
    toggleShowAllConstraints,
    toggleWind,
    setSimMode,
    applyInitPos,
    selectAlgorithm,
    stepAlgorithm,
    toggleAlgoAuto,
    resetAlgorithm,
  };
})();