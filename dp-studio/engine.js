/*
 * DP Studio engine — a 9-step lesson scaffold shared by every problem module.
 *
 * The engine owns the generic stages (choice questions, table filling, recurrence
 * slots, base cases, the program runner, complexity questions). Anything that is
 * specific to one problem (the hands-on intuition sandbox, table axes and cell
 * dependencies, the final playground) is provided by the problem module through
 * hooks, so adding a new problem never requires touching this file.
 *
 * Problem-specific buttons call DPStudio.act("actionName", ...args), which is
 * routed to problem.actions.actionName(api, ...args).
 */
const DPStudio = (() => {
  const STAGE_DEFS = [
    { key: "intuition", label: "1. Build Intuition" },
    { key: "why_dp", label: "2. Why DP Fits" },
    { key: "define_subproblem", label: "3. Define Subproblem" },
    { key: "visualize", label: "4. Fill the Table" },
    { key: "recurrence", label: "5. Recurrence" },
    { key: "base_cases", label: "6. Base Cases" },
    { key: "algorithm", label: "7. Write the Program" },
    { key: "runtime", label: "8. Runtime & Space" },
    { key: "final_viz", label: "9. Playground" },
  ];

  let problem = null;
  let currentStage = 0;
  let completed = [];
  const problemStates = {}; // per-problem sandbox/playground state, kept across switches

  // Generic per-stage state (reset whenever a problem is loaded)
  let s = {};
  function freshStageState() {
    return {
      naiveDepth: problem.whyDp.comparison.defaultVal,
      selectedWhy: null,
      treeFocus: null,
      subproblemSolved: false,
      matrixInputs: {},
      cellStatus: {},
      vizFocus: null,
      revealCount: 0,
      activeSlot: 0,
      slotValues: Array(problem.recurrence.expected.length).fill(null),
      runtimeAnswers: {},
      activeSpaceRow: 1,
      fillPicks: new Set(),
      fillChecked: false,
      blanks: {},
      testReport: null,
      showHints: false,
    };
  }

  /* ---------- Small helpers shared with problem modules ---------- */
  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  const listAnd = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
  function fmt(v) {
    if (v === Infinity) return "∞";
    if (v === -Infinity) return "−∞";
    return String(v);
  }
  function feedback(id, kind, html) {
    const fb = document.getElementById(id);
    if (!fb) return;
    fb.className = `feedback show ${kind}`;
    fb.innerHTML = html;
  }

  const api = {
    get state() { return problemStates[problem.id]; },
    get problem() { return problem; },
    rerender: () => renderStage(),
    complete: () => markComplete(currentStage),
    feedback: (kind, html) => feedback("fb-stage", kind, html),
    esc,
    fmt,
  };

  /* ---------- Navigation ---------- */
  function init() {
    const select = document.getElementById("problem-select");
    const ids = Object.keys(window.DP_PROBLEMS);
    select.innerHTML = ids.map((id) => `<option value="${id}">${esc(window.DP_PROBLEMS[id].title)}</option>`).join("");
    loadProblem(ids[0]);
  }

  function loadProblem(id) {
    problem = window.DP_PROBLEMS[id];
    if (!problemStates[id]) problemStates[id] = problem.initState();
    currentStage = 0;
    completed = Array(STAGE_DEFS.length).fill(false);
    s = freshStageState();
    document.getElementById("problem-select").value = id;
    document.getElementById("lesson-title").textContent = problem.title;
    document.getElementById("lesson-subtitle").textContent = problem.subtitle;
    renderChrome();
    renderStage();
  }

  function goStage(idx) {
    currentStage = Math.max(0, Math.min(STAGE_DEFS.length - 1, idx));
    renderChrome();
    renderStage();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  const nextStage = () => goStage(currentStage + 1);
  const prevStage = () => goStage(currentStage - 1);

  function markComplete(idx) {
    if (completed[idx]) return;
    completed[idx] = true;
    renderChrome();
  }

  function renderChrome() {
    document.getElementById("stepper").innerHTML = STAGE_DEFS.map(
      (st, idx) => `
      <button class="step-pill ${idx === currentStage ? "active" : ""} ${completed[idx] ? "done" : ""}"
        onclick="DPStudio.goStage(${idx})">${st.label}</button>`
    ).join("");
    document.getElementById("btn-prev").disabled = currentStage === 0;
    document.getElementById("btn-next").disabled = currentStage === STAGE_DEFS.length - 1;
    document.getElementById("progress-label").textContent = `Step ${currentStage + 1} of ${STAGE_DEFS.length}`;
  }

  function renderStage() {
    const el = document.getElementById("stage-container");
    const renderers = {
      intuition: renderIntuition,
      why_dp: renderWhyDp,
      define_subproblem: renderDefineSubproblem,
      visualize: renderVisualize,
      recurrence: renderRecurrence,
      base_cases: renderBaseCases,
      algorithm: renderAlgorithm,
      runtime: renderRuntime,
      final_viz: renderPlayground,
    };
    // Re-rendering replaces every element, which would end a slider drag after one step.
    // So while the mouse is down on a slider, wait and re-render once on release.
    if (rangeDragging) {
      renderPending = true;
      return;
    }
    const active = document.activeElement;
    const ranges = () => [...el.querySelectorAll('input[type="range"]')];
    const focusIdx = active && active.type === "range" && el.contains(active) ? ranges().indexOf(active) : -1;
    renderers[STAGE_DEFS[currentStage].key](el);
    if (focusIdx >= 0 && ranges()[focusIdx]) ranges()[focusIdx].focus(); // keep keyboard control of the slider
  }
  let rangeDragging = false;
  let renderPending = false;
  document.addEventListener("pointerdown", (e) => {
    if (e.target.matches && e.target.matches('input[type="range"]')) rangeDragging = true;
  }, true);
  const endDrag = () => {
    if (!rangeDragging) return;
    rangeDragging = false;
    if (renderPending) {
      renderPending = false;
      renderStage();
    }
  };
  document.addEventListener("pointerup", endDrag, true);
  document.addEventListener("pointercancel", endDrag, true);

  function act(name, ...args) {
    const fn = problem.actions && problem.actions[name];
    if (!fn) throw new Error(`Unknown action ${name} for ${problem.id}`);
    fn(api, ...args);
  }

  /* ---------- STAGE 1: BUILD INTUITION (problem hook) ---------- */
  function renderIntuition(el) {
    el.innerHTML = `
      <h2>1. Build Intuition: Hands-On Play</h2>
      <p>${problem.intuition.prompt}</p>
      <div id="intuition-body"></div>
      <div class="feedback" id="fb-stage"></div>`;
    problem.renderIntuition(document.getElementById("intuition-body"), api);
  }

  /* ---------- STAGE 2: WHY DP FITS ---------- */
  function buildRecursionTree(spec) {
    const maxNodes = spec.maxNodes || 90;
    let count = 0;
    let truncated = false;
    function rec(state, depth) {
      count++;
      const node = { state, key: spec.key(state), label: spec.label(state), depth, children: [], edge: null };
      for (const ch of spec.children(state)) {
        if (count >= maxNodes) { truncated = true; break; }
        const child = rec(ch.state, depth + 1);
        child.edge = ch.edge || "";
        node.children.push(child);
      }
      return node;
    }
    const root = rec(spec.root, 0);
    let leafX = 0;
    const nodes = [];
    (function layout(node) {
      if (!node.children.length) node.x = leafX++;
      else {
        node.children.forEach(layout);
        node.x = (node.children[0].x + node.children[node.children.length - 1].x) / 2;
      }
      nodes.push(node);
    })(root);
    return { root, nodes, leaves: leafX, truncated };
  }

  function renderRecursionTree(spec) {
    const { nodes, leaves, truncated } = buildRecursionTree(spec);
    const counts = new Map();
    nodes.forEach((n) => counts.set(n.key, (counts.get(n.key) || 0) + 1));
    const distinct = counts.size;
    const dx = 46;
    const dy = 54;
    const maxDepth = Math.max(...nodes.map((n) => n.depth));
    const width = Math.max(leaves * dx, 200) + 20;
    const height = (maxDepth + 1) * dy + 10;
    const px = (n) => 10 + n.x * dx + dx / 2;
    const py = (n) => 24 + n.depth * dy;

    let edges = "";
    let circles = "";
    for (const n of nodes) {
      for (const c of n.children) {
        edges += `<line x1="${px(n)}" y1="${py(n) + 12}" x2="${px(c)}" y2="${py(c) - 12}" class="tree-edge" />`;
      }
      const repeated = counts.get(n.key) > 1;
      const focused = s.treeFocus === n.key;
      circles += `
        <g class="tree-node ${repeated ? "repeat" : ""} ${focused ? "focus" : ""}"
           onclick="DPStudio.focusTreeKey('${esc(n.key)}')">
          <rect x="${px(n) - 20}" y="${py(n) - 12}" width="40" height="24" rx="7" />
          <text x="${px(n)}" y="${py(n) + 4}">${esc(n.label)}</text>
        </g>`;
    }

    const focusInfo = s.treeFocus
      ? `<strong>${esc(spec.describe(s.treeFocus))}</strong> is solved <strong>${counts.get(s.treeFocus)}×</strong> by naive recursion. With a table it is solved once.`
      : `Click any box to see how often that subproblem is recomputed.`;

    return `
      <div class="subcard" style="margin-top:16px;">
        <h3>The naive recursion tree for ${spec.caption}</h3>
        <p class="muted-small">${spec.legend}</p>
        <div class="table-scroll tree-scroll">
          <svg viewBox="0 0 ${width} ${height}" class="rec-tree"
            style="width:100%; min-width:${Math.round(width * 0.62)}px; max-width:${width}px;">${edges}${circles}</svg>
        </div>
        <div class="stat-row"><span>Recursive calls${truncated ? " (tree cut off)" : ""}:</span><strong style="color:var(--red);">${nodes.length}${truncated ? "+" : ""}</strong></div>
        <div class="stat-row"><span>Distinct subproblems among them:</span><strong style="color:var(--green);">${distinct}</strong></div>
        <p class="muted-small" style="margin-top:10px;"><span class="swatch repeat"></span> amber boxes are subproblems that appear more than once. ${focusInfo}</p>
      </div>`;
  }

  function renderWhyDp(el) {
    const cmp = problem.whyDp.comparison;
    const naive = cmp.naiveFn(s.naiveDepth);
    const dp = cmp.dpFn(s.naiveDepth);
    const choicesHtml = problem.whyDp.options
      .map(
        (opt) => `
        <button class="choice-btn ${s.selectedWhy === opt.id ? "selected" : ""}"
          onclick="DPStudio.selectWhy('${opt.id}')">${opt.text}</button>`
      )
      .join("");

    el.innerHTML = `
      <h2>2. Why Dynamic Programming Fits</h2>
      <p>Dynamic Programming works when a problem breaks into <strong>smaller overlapping subproblems</strong> whose optimal answers combine cleanly.</p>
      <div class="two-col">
        <div class="subcard">
          <h3>${problem.whyDp.question}</h3>
          ${choicesHtml}
        </div>
        <div class="subcard">
          <h3>${cmp.title}</h3>
          <p class="muted-small">${cmp.description}</p>
          <input type="range" min="${cmp.min}" max="${cmp.max}" value="${s.naiveDepth}" style="width:100%;"
            oninput="DPStudio.setNaiveDepth(this.value)" />
          <div class="stat-row"><span>${cmp.sliderLabel}:</span><strong>${s.naiveDepth}</strong></div>
          <div class="stat-row"><span>${cmp.naiveLabel}:</span><strong style="color:var(--red);">${naive.toLocaleString()}</strong></div>
          <div class="stat-row"><span>${cmp.dpLabel}:</span><strong style="color:var(--green);">${dp.toLocaleString()}</strong></div>
        </div>
      </div>
      <div class="feedback" id="fb-stage"></div>
      ${problem.whyDp.tree ? renderRecursionTree(problem.whyDp.tree) : ""}
    `;

    if (s.selectedWhy) {
      const chosen = problem.whyDp.options.find((o) => o.id === s.selectedWhy);
      feedback("fb-stage", chosen.correct ? "good" : "bad", chosen.explanation);
      if (chosen.correct) markComplete(1);
    }
  }

  function setNaiveDepth(val) {
    s.naiveDepth = parseInt(val, 10);
    renderStage();
  }
  function selectWhy(id) {
    s.selectedWhy = id;
    renderStage();
  }
  function focusTreeKey(key) {
    s.treeFocus = s.treeFocus === key ? null : key;
    const y = window.scrollY;
    const scroller = document.querySelector(".tree-scroll");
    const x = scroller ? scroller.scrollLeft : 0;
    renderStage();
    window.scrollTo(0, y);
    const newScroller = document.querySelector(".tree-scroll");
    if (newScroller) newScroller.scrollLeft = x;
  }

  /* ---------- STAGE 3: DEFINE SUBPROBLEM ---------- */
  function renderDefineSubproblem(el) {
    const { prompt, parts, notationBridge } = problem.defineSubproblem;
    const selectors = parts
      .map(
        (part) => `
        <div style="margin-bottom:12px;">
          <div style="color:#cbd5e1; font-size:13.5px; margin-bottom:4px;">${part.label}</div>
          <select id="sub-${part.id}" style="width:100%; max-width:580px;">
            <option value="">— choose —</option>
            ${part.choices.map((c) => `<option value="${c.value}">${c.label}</option>`).join("")}
          </select>
        </div>`
      )
      .join("");

    el.innerHTML = `
      <h2>3. Define the Subproblem</h2>
      <p>${prompt}</p>
      <div class="state-builder">${selectors}</div>
      <button class="btn-primary" onclick="DPStudio.checkSubproblemDef()">Check Subproblem Idea</button>
      <div class="feedback" id="fb-stage"></div>
      ${
        s.subproblemSolved
          ? `<div class="subcard" style="margin-top:16px; border-color:var(--accent); background:var(--accent-soft);">
              <h3>Introducing Notation</h3>
              <p style="margin:0;">${notationBridge}</p>
            </div>`
          : ""
      }`;

    if (s.subproblemSolved) {
      parts.forEach((p) => { document.getElementById(`sub-${p.id}`).value = p.correct; });
      feedback("fb-stage", "good", "<strong>Exactly right!</strong> Each subproblem only depends on strictly smaller ones, so there are no circular dependencies.");
    }
  }

  function checkSubproblemDef() {
    for (const part of problem.defineSubproblem.parts) {
      const val = document.getElementById(`sub-${part.id}`).value;
      if (!val) {
        feedback("fb-stage", "warn", "Pick an answer for every part first.");
        return;
      }
      if (val !== part.correct) {
        s.subproblemSolved = false;
        feedback("fb-stage", "bad", `<strong>Not quite:</strong> ${problem.defineSubproblem.distractorCritiques[val]}`);
        return;
      }
    }
    s.subproblemSolved = true;
    markComplete(2);
    renderStage();
  }

  /* ---------- STAGE 4: FILL THE TABLE ---------- */
  // Every cell is filled by the learner. Focusing a cell shows what its value
  // *means* and which earlier cells it is built from (using the learner's own
  // entries, so the arithmetic is still theirs). Cells are checked when the
  // learner commits them; "Reveal" is the escape hatch.
  function tableHead(axes) {
    return `<tr><th>${axes.corner}</th>${axes.colHeaders.map((h) => `<th>${h}</th>`).join("")}</tr>`;
  }
  const vizKeys = () => {
    const { truth } = problem.visualize;
    const keys = [];
    truth.forEach((row, i) => row.forEach((_, j) => keys.push(`${i},${j}`)));
    return keys;
  };
  const vizSolvedCount = () => vizKeys().filter((k) => s.cellStatus[k] === "ok" || s.cellStatus[k] === "revealed").length;
  // The learner's confirmed value for a cell (null until it is correct or revealed).
  function vizValue(i, j) {
    const st = s.cellStatus[`${i},${j}`];
    return st === "ok" || st === "revealed" ? problem.visualize.truth[i][j] : null;
  }

  function renderVisualize(el) {
    const axes = problem.visualize.axes();
    const total = vizKeys().length;
    let rows = tableHead(axes);
    for (let i = 0; i < axes.rowHeaders.length; i++) {
      rows += `<tr><th>${axes.rowHeaders[i]}</th>`;
      for (let j = 0; j < axes.colHeaders.length; j++) {
        const key = `${i},${j}`;
        const st = s.cellStatus[key] || "";
        rows += `<td class="cell-gap ${st ? `cell-${st}` : ""}" id="viz-${i}-${j}">
            <input class="cell-input" id="vin-${i}-${j}" type="text" inputmode="numeric" autocomplete="off"
              value="${esc(s.matrixInputs[key] ?? "")}" ${st === "revealed" || st === "ok" ? "readonly" : ""}
              aria-label="dp[${i}][${j}]"
              onfocus="DPStudio.inspectVizCell(${i}, ${j})"
              oninput="DPStudio.setMatrixInput('${key}', this.value)"
              onchange="DPStudio.checkVizCell(${i}, ${j})"
              onkeydown="if (event.key === 'Enter') { event.preventDefault(); DPStudio.checkVizCell(${i}, ${j}, true); }" />
          </td>`;
      }
      rows += `</tr>`;
    }

    el.innerHTML = `
      <h2>4. Fill the Table of Subproblems</h2>
      <p>${problem.visualize.prompt}</p>
      <p class="muted-small">Click a cell to see what it means and which cells it is built from. Press <strong>Enter</strong> to check a cell and move to the next one.${
        problem.visualize.allowsInfinity ? " Type <code>inf</code> for ∞." : ""
      }</p>
      <div class="matrix-layout">
        <div class="table-scroll"><table class="dp-grid">${rows}</table></div>
        <div class="inspector" id="viz-inspector">
          <h3>Cell Guide</h3>
          <p class="muted-small">Click any cell. A good place to start is the top-left corner.</p>
        </div>
      </div>
      <div class="controls-row">
        <span class="muted-small" id="viz-progress">${vizSolvedCount()} / ${total} cells filled${s.revealCount ? ` · ${s.revealCount} revealed` : ""}</span>
      </div>
      <div class="feedback" id="fb-stage"></div>`;
    if (s.vizFocus) inspectVizCell(...s.vizFocus);
    if (vizSolvedCount() === total) vizDone();
  }

  function setMatrixInput(key, val) {
    s.matrixInputs[key] = val;
    if (s.cellStatus[key] === "bad") {
      delete s.cellStatus[key];
      document.getElementById(`viz-${key.replace(",", "-")}`).classList.remove("cell-bad");
    }
  }

  function inspectVizCell(i, j) {
    s.vizFocus = [i, j];
    document.querySelectorAll(".dp-grid td").forEach((td) => td.classList.remove("cell-active", "dep-diag", "dep-top", "dep-left"));
    document.getElementById(`viz-${i}-${j}`).classList.add("cell-active");
    const { deps, html } = problem.visualize.guide(i, j, vizValue);
    deps.forEach(([di, dj, cls]) => {
      const cell = document.getElementById(`viz-${di}-${dj}`);
      if (cell) cell.classList.add(cls);
    });
    const st = s.cellStatus[`${i},${j}`];
    const solved = st === "ok" || st === "revealed";
    const missing = deps.filter(([di, dj]) => vizValue(di, dj) === null).length;
    document.getElementById("viz-inspector").innerHTML = `
      <h3>dp[${i}][${j}]</h3>
      <div class="cell-meaning"><span class="meaning-label">This cell means</span>${problem.visualize.meaning(i, j)}</div>
      ${html}
      ${missing && !solved ? `<p class="muted-small">Fill the highlighted cell${missing > 1 ? "s" : ""} first: ${missing > 1 ? "they are" : "it is"} still “?”.</p>` : ""}
      ${
        solved
          ? `<div class="cell-explain"><strong>dp[${i}][${j}] = ${fmt(problem.visualize.truth[i][j])}</strong><br>${problem.visualize.explain(i, j)}</div>`
          : `<button class="btn-secondary btn-small" onmousedown="event.preventDefault()" onclick="DPStudio.revealVizCell(${i}, ${j})">Reveal this cell</button>`
      }`;
  }

  function parseCellValue(raw) {
    const v = String(raw ?? "").trim().toLowerCase().replace(/^\$/, "");
    if (["∞", "inf", "infinity"].includes(v)) return Infinity;
    return v === "" ? NaN : Number(v);
  }

  function markVizCell(i, j, status) {
    const key = `${i},${j}`;
    s.cellStatus[key] = status;
    const td = document.getElementById(`viz-${i}-${j}`);
    td.classList.remove("cell-ok", "cell-bad", "cell-revealed");
    td.classList.add(`cell-${status}`);
    const input = document.getElementById(`vin-${i}-${j}`);
    if (status !== "bad") input.readOnly = true;
    const prog = document.getElementById("viz-progress");
    if (prog) prog.textContent = `${vizSolvedCount()} / ${vizKeys().length} cells filled${s.revealCount ? ` · ${s.revealCount} revealed` : ""}`;
  }

  function focusNextVizCell(i, j) {
    const keys = vizKeys();
    const start = keys.indexOf(`${i},${j}`);
    for (let k = 1; k <= keys.length; k++) {
      const key = keys[(start + k) % keys.length];
      const st = s.cellStatus[key];
      if (st !== "ok" && st !== "revealed") {
        document.getElementById(`vin-${key.replace(",", "-")}`).focus();
        return;
      }
    }
  }

  function checkVizCell(i, j, advance = false) {
    const key = `${i},${j}`;
    const st = s.cellStatus[key];
    if (st === "ok" || st === "revealed") {
      if (advance) focusNextVizCell(i, j);
      return;
    }
    const raw = s.matrixInputs[key];
    if (raw === undefined || String(raw).trim() === "") return;
    const val = parseCellValue(raw);
    if (Number.isNaN(val)) {
      feedback("fb-stage", "warn", `dp[${i}][${j}]: type a number${problem.visualize.allowsInfinity ? " (or <code>inf</code>)" : ""}.`);
      return;
    }
    if (val === problem.visualize.truth[i][j]) {
      markVizCell(i, j, "ok");
      document.getElementById("fb-stage").className = "feedback";
      inspectVizCell(i, j);
      if (vizSolvedCount() === vizKeys().length) vizDone();
      else if (advance) focusNextVizCell(i, j);
    } else {
      markVizCell(i, j, "bad");
      inspectVizCell(i, j);
      feedback("fb-stage", "bad", `<strong>dp[${i}][${j}] isn't ${esc(raw)}.</strong> Re-read what the cell means, and combine the highlighted cells as the guide says.`);
    }
  }

  function revealVizCell(i, j) {
    const key = `${i},${j}`;
    s.matrixInputs[key] = fmt(problem.visualize.truth[i][j]);
    document.getElementById(`vin-${i}-${j}`).value = s.matrixInputs[key];
    s.revealCount = (s.revealCount || 0) + 1;
    markVizCell(i, j, "revealed");
    inspectVizCell(i, j);
    if (vizSolvedCount() === vizKeys().length) vizDone();
  }

  function vizDone() {
    const r = s.revealCount || 0;
    feedback(
      "fb-stage",
      "good",
      `<strong>Table complete${r ? ` (${r} cell${r > 1 ? "s" : ""} revealed)` : ", with no reveals"}!</strong> ${problem.visualize.successNote}`
    );
    markComplete(3);
  }

  /* ---------- STAGE 5: RECURRENCE ---------- */
  function renderRecurrence(el) {
    const linesHtml = problem.recurrence.lines
      .map((code) => {
        if (code.trim().startsWith("#")) return `<div style="white-space:pre; color:#94a3b8;">${esc(code)}</div>`;
        const rendered = esc(code).replace(/\{\{(\d+)\}\}/g, (_, idxStr) => {
          const idx = Number(idxStr);
          const val = s.slotValues[idx];
          return `<span class="slot ${s.activeSlot === idx ? "selected" : ""} ${val ? "filled" : ""}"
            onclick="DPStudio.selectSlot(${idx})">${val ? esc(val) : `[ blank ${idx + 1} ]`}</span>`;
        });
        return `<div style="white-space:pre;">${rendered}</div>`;
      })
      .join("");

    const tokensHtml = problem.recurrence.tokens
      .map((tok, k) => `<button class="token" onclick="DPStudio.fillSlot(${k})">${esc(tok)}</button>`)
      .join("");

    el.innerHTML = `
      <h2>5. Find the Recurrence</h2>
      <p>${problem.recurrence.prompt}</p>
      <div class="formula-box">${linesHtml}</div>
      <p class="muted-small">Click a blank, then click a code block to place it.</p>
      <div class="token-bank">${tokensHtml}</div>
      <div class="controls-row">
        <button class="btn-primary" onclick="DPStudio.checkRecurrence()">Check Recurrence</button>
        <button class="btn-secondary" onclick="DPStudio.resetRecurrence()">Clear Blanks</button>
      </div>
      <div class="feedback" id="fb-stage"></div>`;
  }

  function selectSlot(idx) {
    s.activeSlot = idx;
    renderStage();
  }
  function fillSlot(tokenIdx) {
    s.slotValues[s.activeSlot] = problem.recurrence.tokens[tokenIdx];
    const nextEmpty = s.slotValues.findIndex((v, i) => i > s.activeSlot && !v);
    if (nextEmpty !== -1) s.activeSlot = nextEmpty;
    else if (s.activeSlot < s.slotValues.length - 1) s.activeSlot++;
    renderStage();
  }
  function resetRecurrence() {
    s.slotValues = Array(problem.recurrence.expected.length).fill(null);
    s.activeSlot = 0;
    renderStage();
  }
  // Blanks listed together in recurrence.commutative are operands of a
  // commutative operation (the two terms of a sum, the arguments of min/max),
  // so any arrangement of the right tokens across them is accepted.
  function firstWrongSlot(values, rec) {
    const groups = rec.commutative || [];
    for (let idx = 0; idx < values.length; idx++) {
      const group = groups.find((g) => g.includes(idx));
      if (!group) {
        if (values[idx] !== rec.expected[idx]) return idx;
        continue;
      }
      if (idx !== group[0]) continue;
      const remaining = group.map((k) => rec.expected[k]);
      for (const k of group) {
        const at = remaining.indexOf(values[k]);
        if (at === -1) return k;
        remaining.splice(at, 1);
      }
    }
    return -1;
  }
  function checkRecurrence() {
    if (s.slotValues.some((v) => !v)) {
      feedback("fb-stage", "warn", "<strong>Incomplete:</strong> fill every blank before checking.");
      return;
    }
    const wrong = firstWrongSlot(s.slotValues, problem.recurrence);
    if (wrong !== -1) {
      const hint = problem.recurrence.hints && problem.recurrence.hints[wrong];
      feedback("fb-stage", "bad", `<strong>Blank ${wrong + 1} isn't right yet.</strong> ${hint || "Compare it against the comment above it."}`);
      s.activeSlot = wrong;
      return;
    }
    feedback("fb-stage", "good", `<strong>Recurrence complete!</strong> ${problem.recurrence.successNote}`);
    markComplete(4);
  }

  /* ---------- STAGE 6: BASE CASES ---------- */
  function renderBaseCases(el) {
    const inputsHtml = problem.baseCases.fields
      .map(
        (f) => `
        <div style="margin-bottom:12px;">
          <label style="font-family:monospace; font-weight:700;">${f.label}</label>
          <input type="text" id="bc-${f.id}" placeholder="${f.placeholder}" style="width:180px; font-family:monospace;" />
        </div>`
      )
      .join("");

    el.innerHTML = `
      <h2>6. Find the Base Cases</h2>
      <p>${problem.baseCases.prompt}</p>
      <div class="subcard">${inputsHtml}</div>
      <div class="controls-row">
        <button class="btn-primary" onclick="DPStudio.checkBaseCases()">Check Base Cases</button>
      </div>
      <div class="feedback" id="fb-stage"></div>`;
  }

  function checkBaseCases() {
    for (const f of problem.baseCases.fields) {
      const val = document.getElementById(`bc-${f.id}`).value.trim().replace(/\s+/g, "");
      if (!f.expectedRegex.test(val)) {
        feedback("fb-stage", "bad", `<strong>Check ${f.label}</strong> ${f.hint}`);
        return;
      }
    }
    feedback("fb-stage", "good", `<strong>Boundary conditions locked in!</strong> ${problem.baseCases.successNote}`);
    markComplete(5);
  }

  /* ---------- STAGE 7: WRITE THE PROGRAM ---------- */
  function renderAlgorithm(el) {
    const alg = problem.algorithm;
    const fo = alg.fillOrder;

    const orderHtml = fo.options
      .map((opt) => {
        const picked = s.fillPicks.has(opt.id);
        let cls = picked ? "selected" : "";
        if (s.fillChecked) cls += opt.valid ? " verdict-good" : picked ? " verdict-bad" : "";
        return `
          <button class="choice-btn ${cls}" onclick="DPStudio.toggleFillPick('${opt.id}')">
            <span class="check-box">${picked ? "☑" : "☐"}</span> ${opt.label}
            ${s.fillChecked ? `<div class="choice-expl">${opt.explanation}</div>` : ""}
          </button>`;
      })
      .join("");

    const codeHtml = alg.code
      .split("\n")
      .map((line) => {
        const parts = line.split(/(\{\{[a-zA-Z0-9_]+\}\})/);
        const html = parts
          .map((part) => {
            const m = /^\{\{([a-zA-Z0-9_]+)\}\}$/.exec(part);
            if (!m) return esc(part);
            const blank = alg.blanks[m[1]];
            const val = s.blanks[m[1]] ?? "";
            const size = Math.max(blank.width || 6, val.length + 1);
            return `<input class="code-blank" spellcheck="false" autocomplete="off" size="${size}"
              placeholder="${esc(blank.placeholder || "")}" value="${esc(val)}"
              oninput="DPStudio.setBlank('${m[1]}', this.value, this)" />`;
          })
          .join("");
        return `<div class="code-line">${html || " "}</div>`;
      })
      .join("");

    const hintsHtml = s.showHints
      ? `<ul class="hint-list">${Object.values(alg.blanks).map((b) => `<li>${b.hint}</li>`).join("")}</ul>`
      : "";

    el.innerHTML = `
      <h2>7. Write the Program</h2>
      <p>The recurrence tells us how to compute one cell. A program also has to visit the cells in an order where every
        dependency is <em>already</em> filled.</p>

      <div class="subcard">
        <h3>${fo.question}</h3>
        <p class="muted-small">Select <strong>every</strong> order that works.</p>
        ${orderHtml}
        <div class="controls-row" style="margin-top:4px;">
          <button class="btn-primary" onclick="DPStudio.checkFillOrder()">Check Orders</button>
        </div>
        <div class="feedback" id="fb-order"></div>
      </div>

      <h3 style="margin-top:22px;">Now fill in the loops and the answer, then run real tests</h3>
      <p class="muted-small">Type Python expressions in the blanks. Your code is actually executed (with Python's indexing rules)
        against the test cases below.</p>
      <div class="formula-box code-box">${codeHtml}</div>
      <div class="controls-row">
        <button class="btn-primary" onclick="DPStudio.runAlgorithmTests()">▶ Run Tests</button>
        <button class="btn-secondary" onclick="DPStudio.toggleHints()">${s.showHints ? "Hide hints" : "Show hints"}</button>
      </div>
      ${hintsHtml}
      <div id="test-report">${s.testReport || ""}</div>
      <div class="feedback" id="fb-stage"></div>`;
  }

  function toggleFillPick(id) {
    if (s.fillPicks.has(id)) s.fillPicks.delete(id);
    else s.fillPicks.add(id);
    s.fillChecked = false;
    renderStage();
  }

  function checkFillOrder() {
    s.fillChecked = true;
    renderStage();
    const opts = problem.algorithm.fillOrder.options;
    const exact = opts.every((o) => o.valid === s.fillPicks.has(o.id));
    if (exact) feedback("fb-order", "good", `<strong>Exactly the valid orders.</strong> ${problem.algorithm.fillOrder.takeaway}`);
    else feedback("fb-order", "bad", "Not quite. Read the notes under each option, then adjust your selection.");
  }

  function setBlank(name, value, inputEl) {
    s.blanks[name] = value;
    if (inputEl) inputEl.size = Math.max(problem.algorithm.blanks[name].width || 6, value.length + 1);
  }
  function toggleHints() {
    s.showHints = !s.showHints;
    renderStage();
  }

  function runAlgorithmTests() {
    const alg = problem.algorithm;
    const compiled = {};
    for (const [name, blank] of Object.entries(alg.blanks)) {
      try {
        compiled[name] = PyExpr.compile(s.blanks[name] ?? "", alg.names);
      } catch (err) {
        s.testReport = "";
        renderStage();
        feedback("fb-stage", "bad", `<strong>Blank “${esc(blank.label)}”:</strong> <code>${esc(err.message)}</code>`);
        return;
      }
    }

    let passed = 0;
    const rows = alg.tests.map((test) => {
      const expected = alg.expected(test.input);
      let got;
      let ok = false;
      let gotHtml;
      try {
        got = alg.run(compiled, test.input, PyExpr.rt);
        ok = got === expected;
        gotHtml = `<code>${esc(PyExpr.repr(got))}</code>`;
      } catch (err) {
        if (!(err instanceof PyExpr.PyError)) throw err;
        gotHtml = `<code class="err">${esc(err.message)}</code>`;
      }
      if (ok) passed++;
      return `<tr class="${ok ? "pass" : "fail"}">
        <td><code>${esc(test.label)}</code></td>
        <td><code>${esc(PyExpr.repr(expected))}</code></td>
        <td>${gotHtml}</td>
        <td>${ok ? "✓" : "✗"}</td></tr>`;
    });

    s.testReport = `
      <table class="test-table">
        <tr><th>Test input</th><th>Expected</th><th>Your program returned</th><th></th></tr>
        ${rows.join("")}
      </table>`;
    renderStage();

    if (passed === alg.tests.length) {
      feedback("fb-stage", "good", `<strong>All ${passed} tests pass.</strong> ${alg.successNote}`);
      markComplete(6);
    } else {
      feedback("fb-stage", "bad", `<strong>${passed} / ${alg.tests.length} tests pass.</strong> Trace the first failing input by hand: which cell does your loop read before it has been filled?`);
    }
  }

  /* ---------- STAGE 8: RUNTIME & SPACE ---------- */
  function renderRuntime(el) {
    const { truth } = problem.visualize;
    const axes = problem.visualize.axes();
    let rows = tableHead(axes);
    for (let i = 0; i < axes.rowHeaders.length; i++) {
      rows += `<tr><th>${axes.rowHeaders[i]}</th>`;
      for (let j = 0; j < axes.colHeaders.length; j++) {
        let cls = "row-dropped";
        if (i === s.activeSpaceRow) cls = "row-curr";
        else if (i === s.activeSpaceRow - 1) cls = "row-prev";
        rows += `<td class="${cls}">${fmt(truth[i][j])}</td>`;
      }
      rows += `</tr>`;
    }

    const questionsHtml = problem.runtime.questions
      .map((q) => {
        const pickedId = s.runtimeAnswers[q.id];
        const pickedObj = q.choices.find((c) => c.id === pickedId);
        const btns = q.choices
          .map(
            (c) => `
            <button class="choice-btn ${pickedId === c.id ? "selected" : ""}"
              onclick="DPStudio.answerRuntime('${q.id}', '${c.id}')">${c.label}</button>`
          )
          .join("");
        const fbHtml = pickedObj
          ? `<div class="feedback show ${pickedObj.correct ? "good" : "bad"}" style="margin-top:8px;">${pickedObj.explanation}</div>`
          : "";
        return `<div class="subcard" style="margin-bottom:14px;"><h3>${q.prompt}</h3>${btns}${fbHtml}</div>`;
      })
      .join("");

    el.innerHTML = `
      <h2>8. Runtime &amp; Space</h2>
      <p>Count the work from first principles:</p>
      ${questionsHtml}
      <hr style="border:none; border-top:1px solid var(--border); margin:20px 0;" />
      <h3>Rolling-Row Memory Optimization</h3>
      <p style="font-size:14px;">${problem.runtime.spaceInsight}</p>
      <div class="controls-row" style="margin-bottom:12px;">
        <label><strong>Active row i = ${s.activeSpaceRow}:</strong></label>
        <input type="range" min="1" max="${axes.rowHeaders.length - 1}" value="${s.activeSpaceRow}"
          oninput="DPStudio.setSpaceRow(this.value)" />
        <span class="muted-small">(Blue = previous row kept, amber = row being filled, gray = memory we can free)</span>
      </div>
      <div class="table-scroll"><table class="dp-grid">${rows}</table></div>`;
  }

  function answerRuntime(qId, choiceId) {
    s.runtimeAnswers[qId] = choiceId;
    const allCorrect = problem.runtime.questions.every((q) => {
      const picked = q.choices.find((c) => c.id === s.runtimeAnswers[q.id]);
      return picked && picked.correct;
    });
    if (allCorrect) markComplete(7);
    renderStage();
  }
  function setSpaceRow(val) {
    s.activeSpaceRow = parseInt(val, 10);
    renderStage();
  }

  /* ---------- STAGE 9: PLAYGROUND (problem hook) ---------- */
  function renderPlayground(el) {
    problem.renderPlayground(el, api);
    markComplete(8);
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    loadProblem,
    goStage,
    nextStage,
    prevStage,
    act,
    setNaiveDepth,
    selectWhy,
    focusTreeKey,
    checkSubproblemDef,
    setMatrixInput,
    inspectVizCell,
    checkVizCell,
    listAnd,
    revealVizCell,
    selectSlot,
    fillSlot,
    resetRecurrence,
    checkRecurrence,
    checkBaseCases,
    toggleFillPick,
    checkFillOrder,
    setBlank,
    toggleHints,
    runAlgorithmTests,
    answerRuntime,
    setSpaceRow,
    fmt,
    esc,
  };
})();
