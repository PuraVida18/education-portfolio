/*
 * Topo-Logic Puzzle Mode UI.
 *
 * Renders the "Puzzles" tab and temporarily takes over the shared vis-network
 * canvas (visNodesDataset / visEdgesDataset from index.html) to draw a proof
 * graph scoped to the current puzzle. All mathematics comes from PuzzleEngine,
 * which reads the same knowledge base as the Analysis tab.
 */
const PuzzleUI = (() => {
  let engine = null;
  let active = false;
  let puzzle = null;
  let facts = new Set();
  let history = []; // [{ step, hinted }]
  let hintLevel = 0;
  let hintsUsed = 0;
  let message = null; // { kind, html }
  let attempts = [];
  let solvedFlash = null;
  let graphTemplates = new Map(); // junction/edge id -> template
  let nodeIds = new Set();
  let refuteChoice = null;
  let missingChoice = null;
  let randomDepth = 3;
  let lastPar = null;
  let extraLits = []; // literals pinned to the graph by a hint

  const STORAGE_KEY = "topologic.puzzles.solved";
  const solvedStore = (() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (e) {
      return {};
    }
  })();
  function markSolved(id, steps) {
    if (puzzle.random) return;
    if (!(id in solvedStore) || steps < solvedStore[id]) solvedStore[id] = steps;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(solvedStore));
    } catch (e) {
      /* storage unavailable: progress just isn't remembered */
    }
  }

  /* ---------- naming helpers ---------- */
  const esc = (s) => escapeHtml(s);
  const propName = (id) => {
    const base = id.replace(/^~/, "");
    return (topologyData.nodes[base] && topologyData.nodes[base].name) || base;
  };
  const opPhrase = {
    Subspace: "a subspace of X",
    OpenSubspace: "an open subspace of X",
    ClosedSubspace: "a closed subspace of X",
    ContinuousImage: "a continuous image f(X)",
    OpenImage: "the image of X under a continuous open map",
    QuotientSpace: "a quotient space of X",
    ProductTopology: "a product of copies of spaces like X (product topology)",
    BoxTopology: "a product of spaces like X (box topology)",
    OnePointCompactification: "the one-point compactification of X",
  };
  function litText(lit, { withSpace = true } = {}) {
    const { space, prop, negated } = PuzzleEngine.split(lit);
    const showSpace = withSpace && puzzle && puzzle.operator;
    return `${showSpace ? space + " is " : ""}${negated ? "NOT " : ""}${propName(prop)}`;
  }
  function litSentence(lit) {
    const { space, prop, negated } = PuzzleEngine.split(lit);
    return `${space} is ${negated ? "<strong>not</strong> " : ""}${esc(propName(prop))}`;
  }
  function modeBadge(mode) {
    return {
      forward: `<span class="pz-badge pz-fwd">⇒</span>`,
      tollens: `<span class="pz-badge pz-mt">contrapositive</span>`,
      transfer: `<span class="pz-badge pz-tr">X → Y</span>`,
      "transfer-tollens": `<span class="pz-badge pz-mt">contrapositive · Y → X</span>`,
    }[mode];
  }
  function stepFormula(t) {
    return `${t.premises.map((p) => esc(litText(p))).join(" + ")}${puzzle.operator && t.mode.startsWith("transfer") ? ` + ${esc(propName(puzzle.operator))}` : ""} ⇒ ${esc(litText(t.derived))}`;
  }
  function stepTitle(t) {
    return t.mode === "tollens" || t.mode === "transfer-tollens" ? `Contrapositive of “${esc(t.rule.theorem_name)}”` : esc(t.rule.theorem_name);
  }

  /* ---------- lifecycle ---------- */
  function activate() {
    active = true;
    engine = PuzzleEngine.create(topologyData); // re-read the KB (it may have been edited in the JSON tab)
    if (!puzzle) loadPuzzle(firstUnsolved());
    else {
      buildGraph();
      render();
    }
  }

  function deactivate() {
    active = false;
    // vis-network cannot cleanly switch a network from a hierarchical layout
    // back to physics (every node collapses onto one point), so the explorer
    // gets a brand-new network built exactly as on first load.
    network.destroy();
    initVisNetwork();
    renderGraph();
    resetGraphView();
  }

  const isActive = () => active;

  function firstUnsolved() {
    return window.TOPO_PUZZLES.find((p) => !(p.id in solvedStore)) || window.TOPO_PUZZLES[0];
  }

  function loadPuzzle(pz) {
    if (!engine) engine = PuzzleEngine.create(topologyData);
    puzzle = pz;
    facts = engine.initialFacts(pz);
    history = [];
    hintLevel = 0;
    hintsUsed = 0;
    message = null;
    attempts = [];
    refuteChoice = null;
    missingChoice = null;
    solvedFlash = null;
    lastPar = pz.type === "derive" ? engine.par(pz) : null;
    extraLits = [];
    lastHighlight = null;
    buildGraph();
    render();
  }

  function selectPuzzle(id) {
    const pz = window.TOPO_PUZZLES.find((p) => p.id === id);
    if (pz) loadPuzzle(pz);
  }

  function nextPuzzle() {
    const list = window.TOPO_PUZZLES;
    const idx = list.findIndex((p) => p.id === puzzle.id);
    loadPuzzle(idx >= 0 && idx < list.length - 1 ? list[idx + 1] : firstUnsolved());
  }

  function randomPuzzle() {
    const pz = engine.generate(randomDepth, Date.now());
    if (pz) loadPuzzle(pz);
  }

  function setRandomDepth(v) {
    randomDepth = parseInt(v, 10);
  }

  /* ---------- derive puzzles ---------- */
  const isSolved = () => puzzle.type === "derive" && facts.has(puzzle.target);

  function applyStep(t, hinted = false) {
    if (isSolved()) return;
    facts = new Set(facts);
    facts.add(t.derived);
    history.push({ step: t, hinted });
    hintLevel = 0;
    message = { kind: "good", html: `New fact: <strong>${litSentence(t.derived)}</strong>` };
    if (isSolved()) {
      markSolved(puzzle.id, history.length);
      message = null;
    }
    lastHighlight = null;
    extraLits = [];
    buildGraph(t.derived);
    render();
  }

  function applyById(id) {
    const t = engine.applicable(puzzle, facts).find((x) => x.id === id);
    if (t) applyStep(t);
  }

  function undo() {
    if (!history.length) return;
    history.pop();
    facts = engine.initialFacts(puzzle);
    history.forEach((h) => facts.add(h.step.derived));
    message = null;
    hintLevel = 0;
    lastHighlight = null;
    extraLits = [];
    buildGraph();
    render();
  }

  function reset() {
    loadPuzzle(puzzle);
  }

  function hint() {
    const h = engine.hint(puzzle, facts);
    if (!h) return;
    hintLevel++;
    hintsUsed++;
    if (hintLevel === 1) {
      message = h.lemma
        ? { kind: "hint", html: `💡 Hint 1: aim for <strong>${litSentence(h.lemma)}</strong>. The goal follows from it in one more step. (${h.remaining} steps to go.)` }
        : { kind: "hint", html: `💡 Hint 1: you're one theorem away from the goal.` };
      if (h.lemma && !nodeIds.has(h.lemma)) extraLits = [h.lemma];
      buildGraph();
      paintGraph(null, h.lemma ? { node: h.lemma } : null);
    } else if (hintLevel === 2) {
      message = { kind: "hint", html: `💡 Hint 2: apply <strong>${stepTitle(h.step)}</strong>. It's highlighted in purple.` };
      paintGraph(null, { template: h.step.id });
    } else {
      applyStep(h.step, true);
      return;
    }
    render();
  }

  /* ---------- refute & missing puzzles ---------- */
  function chooseSpace(spaceId) {
    refuteChoice = spaceId;
    const res = engine.checkRefute(puzzle, spaceId);
    const sp = topologyData.spaces[spaceId];
    attempts.push(spaceId);
    const names = (ids) => ids.map((p) => esc(propName(p))).join(", ");
    if (res.ok) {
      markSolved(puzzle.id, attempts.length);
      message = { kind: "good", html: `<strong>${esc(sp.name)}</strong> is ${names(puzzle.given)} but <strong>not</strong> ${esc(propName(puzzle.target))}. Counterexample found!` };
    } else {
      const why = {
        "fails-given": `${esc(sp.name)} is <strong>not</strong> ${names(res.props)}, so it can't test a claim about ${names(puzzle.given)} spaces.`,
        "unknown-given": `The library doesn't record whether ${esc(sp.name)} is ${names(res.props)}.`,
        "satisfies-target": `${esc(sp.name)} <em>is</em> ${names(res.props)}, so it agrees with the claim.`,
        "unknown-target": `${esc(sp.name)} is ${names(puzzle.given)}, but the library can't tell whether it's ${names(res.props)}.`,
      }[res.reason];
      message = { kind: "bad", html: why };
    }
    render();
  }

  function chooseProperty(prop) {
    missingChoice = prop;
    attempts.push(prop);
    const res = engine.checkMissing(puzzle, prop);
    if (!res.ok) {
      message = { kind: "bad", html: `Even with <strong>${esc(propName(prop))}</strong> added, the library can't prove ${esc(propName(puzzle.target))}.` };
    } else if (res.cheat) {
      message = {
        kind: "warn",
        html: `True, but <strong>${esc(propName(prop))}</strong> on its own already implies ${esc(propName(puzzle.target))}, so ${puzzle.given.map((g) => esc(propName(g))).join(" and ")} does no work. Find a property that works <em>together with</em> the hypothesis.`,
      };
    } else {
      markSolved(puzzle.id, attempts.length);
      const proof = engine.shortestProof({ given: [...puzzle.given, prop], target: `X:${puzzle.target}` }, new Set([...puzzle.given, prop].map((g) => `X:${g}`)));
      message = {
        kind: "good",
        html: `<strong>${puzzle.given.map((g) => esc(propName(g))).join(" + ")} + ${esc(propName(prop))} ⇒ ${esc(propName(puzzle.target))}</strong> is a theorem:<ol class="pz-proof">${proof
          .map((t) => `<li>${stepTitle(t)}: ${esc(litText(t.derived, { withSpace: false }))}</li>`)
          .join("")}</ol>`,
      };
    }
    render();
  }

  const missingSolved = () => puzzle.type === "missing" && message && message.kind === "good";
  const refuteSolved = () => puzzle.type === "refute" && message && message.kind === "good";

  /* ---------- panel rendering ---------- */
  function campaignSelect() {
    const chapters = [];
    for (const p of window.TOPO_PUZZLES) {
      let ch = chapters.find((c) => c.name === p.chapter);
      if (!ch) chapters.push((ch = { name: p.chapter, items: [] }));
      ch.items.push(p);
    }
    const opts = chapters
      .map(
        (ch) => `<optgroup label="${esc(ch.name)}">${ch.items
          .map((p) => `<option value="${p.id}" ${puzzle && p.id === puzzle.id ? "selected" : ""}>${p.id in solvedStore ? "✓ " : ""}${esc(p.title)}</option>`)
          .join("")}</optgroup>`
      )
      .join("");
    const randomOpt = puzzle && puzzle.random ? `<option selected>🎲 Random proof</option>` : "";
    return `<select onchange="PuzzleUI.selectPuzzle(this.value)" class="w-full bg-slate-950 border border-slate-800 text-slate-200 text-sm rounded-lg p-2 focus:border-indigo-500 focus:outline-none">${randomOpt}${opts}</select>`;
  }

  function progressBar() {
    const total = window.TOPO_PUZZLES.length;
    const done = window.TOPO_PUZZLES.filter((p) => p.id in solvedStore).length;
    return `<div class="flex items-center gap-2 text-[11px] text-slate-400">
      <div class="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-emerald-500" style="width:${(100 * done) / total}%"></div></div>
      <span>${done}/${total} solved</span></div>`;
  }

  function messageHtml() {
    if (!message) return "";
    const cls = {
      good: "bg-emerald-950/60 border-emerald-700 text-emerald-200",
      bad: "bg-rose-950/50 border-rose-800 text-rose-200",
      warn: "bg-amber-950/50 border-amber-700 text-amber-200",
      hint: "bg-violet-950/50 border-violet-700 text-violet-200",
      info: "bg-slate-800/60 border-slate-700 text-slate-300",
    }[message.kind];
    return `<div class="border rounded-lg p-2.5 text-xs leading-relaxed ${cls}">${message.html}</div>`;
  }

  function factChip(lit, initial) {
    const { negated } = PuzzleEngine.split(lit);
    const base = initial ? "bg-indigo-600/25 border-indigo-500/60 text-indigo-200" : "bg-emerald-600/20 border-emerald-500/60 text-emerald-200";
    return `<span class="inline-block border rounded-full px-2 py-0.5 text-[11px] ${base} ${negated ? "border-dashed" : ""}">${esc(litText(lit))}</span>`;
  }

  function renderDerive() {
    const initial = engine.initialFacts(puzzle);
    const solved = isSolved();
    const steps = engine.applicable(puzzle, facts);
    const cone = engine.relevantCone(puzzle, puzzle.target);
    steps.sort((a, b) => (cone.has(b.derived) ? 1 : 0) - (cone.has(a.derived) ? 1 : 0));

    const given = [...(puzzle.given || []).map((g) => `X:${g}`), ...(puzzle.givenY || []).map((g) => `Y:${g}`)];
    const hyp = given.length ? given.map((g) => `<li>${litSentence(g)}</li>`).join("") : "";
    const opLine = puzzle.operator ? `<li>Y is ${esc(opPhrase[puzzle.operator] || propName(puzzle.operator))}</li>` : "";

    const stepBtns = solved
      ? ""
      : steps.length
      ? steps
          .map(
            (t) => `
          <button onclick="PuzzleUI.applyById('${t.id}')" onmouseenter="PuzzleUI.previewTemplate('${t.id}')" onmouseleave="PuzzleUI.previewTemplate(null)"
            class="w-full text-left bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 rounded-lg px-2.5 py-2 transition">
            <div class="flex items-center justify-between gap-2"><span class="text-xs font-semibold text-slate-100">${stepTitle(t)}</span>${modeBadge(t.mode)}</div>
            <div class="text-[11px] text-slate-400 mt-0.5">${stepFormula(t)}</div>
          </button>`
          )
          .join("")
      : `<p class="text-xs text-slate-500">No theorem applies. That shouldn't happen in a solvable puzzle!</p>`;

    const known = [...facts].map((f) => factChip(f, initial.has(f))).join(" ");
    const log = history.length
      ? `<ol class="pz-proof">${history
          .map((h) => `<li>${stepTitle(h.step)} <span class="text-slate-500">⟹</span> ${esc(litText(h.step.derived))}${h.hinted ? ` <span class="text-violet-400">(hint)</span>` : ""}</li>`)
          .join("")}</ol>`
      : `<p class="text-[11px] text-slate-500">No steps yet.</p>`;

    let solvedHtml = "";
    if (solved) {
      const n = history.length;
      const stars = n <= lastPar ? "★★★" : n <= lastPar + 2 ? "★★☆" : "★☆☆";
      solvedHtml = `
        <div class="bg-emerald-950/50 border border-emerald-700 rounded-xl p-3 space-y-2">
          <div class="flex items-center justify-between"><span class="text-emerald-300 font-bold text-sm"><i class="fa-solid fa-circle-check"></i> Q.E.D.</span><span class="text-amber-300 text-base tracking-widest">${stars}</span></div>
          <p class="text-xs text-slate-300">Solved in <strong>${n}</strong> step${n === 1 ? "" : "s"} (par ${lastPar})${hintsUsed ? `, using ${hintsUsed} hint${hintsUsed === 1 ? "" : "s"}` : ""}.${n > lastPar ? " Undo or reset and look for a shorter route!" : ""}</p>
          ${puzzle.outro ? `<p class="text-xs text-slate-300 italic">${puzzle.outro}</p>` : ""}
          <button onclick="${puzzle.random ? "PuzzleUI.randomPuzzle()" : "PuzzleUI.nextPuzzle()"}" class="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold py-1.5 rounded-lg">${puzzle.random ? "Another random proof" : "Next puzzle"} →</button>
        </div>`;
    }

    return `
      <div class="bg-slate-800/40 border border-slate-800 rounded-xl p-3 space-y-2">
        <div class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Hypotheses</div>
        <ul class="text-xs text-slate-200 space-y-0.5 list-disc ps-4">${hyp}${opLine}${!hyp && !opLine ? "<li>none</li>" : ""}</ul>
        <div class="text-[11px] uppercase tracking-wider text-amber-400 font-semibold pt-1">Goal</div>
        <div class="text-sm text-amber-200 font-semibold">Prove: ${litSentence(puzzle.target)}</div>
      </div>
      <div class="flex items-center justify-between text-xs">
        <span class="text-slate-300">Steps: <strong class="text-slate-100">${history.length}</strong> <span class="text-slate-500">· par ${lastPar}</span></span>
        <div class="flex gap-1.5">
          <button onclick="PuzzleUI.undo()" ${history.length ? "" : "disabled"} class="bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700"><i class="fa-solid fa-rotate-left"></i> Undo</button>
          <button onclick="PuzzleUI.reset()" class="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700">Reset</button>
          <button onclick="PuzzleUI.hint()" ${solved ? "disabled" : ""} class="bg-violet-700/60 hover:bg-violet-600 disabled:opacity-40 text-violet-100 px-2.5 py-1 rounded-lg border border-violet-600"><i class="fa-solid fa-lightbulb"></i> Hint${hintLevel ? ` ${Math.min(hintLevel + 1, 3)}` : ""}</button>
        </div>
      </div>
      ${messageHtml()}
      ${solvedHtml}
      ${
        solved
          ? ""
          : `<div>
              <div class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">Theorems you can apply now (${steps.length})</div>
              <div class="space-y-1.5 max-h-72 overflow-y-auto pe-1">${stepBtns}</div>
            </div>`
      }
      <div>
        <div class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">Known facts</div>
        <div class="flex flex-wrap gap-1">${known}</div>
      </div>
      <div>
        <div class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">Your proof</div>
        ${log}
      </div>`;
  }

  function renderRefute() {
    const solved = refuteSolved();
    const spaces = Object.values(topologyData.spaces).sort((a, b) => a.name.localeCompare(b.name));
    const btns = spaces
      .map((sp) => {
        const tried = attempts.includes(sp.id);
        const isRight = solved && refuteChoice === sp.id;
        const cls = isRight ? "border-emerald-500 bg-emerald-950/50" : tried ? "border-rose-800/70 opacity-60" : "border-slate-700 hover:border-indigo-400";
        return `<button onclick="PuzzleUI.chooseSpace('${sp.id}')" ${solved ? "disabled" : ""} class="w-full text-left bg-slate-900 border ${cls} rounded-lg px-2.5 py-1.5 text-xs text-slate-200 transition">${esc(sp.name)}</button>`;
      })
      .join("");
    return `
      <div class="bg-slate-800/40 border border-slate-800 rounded-xl p-3 space-y-1.5">
        <div class="text-[11px] uppercase tracking-wider text-rose-400 font-semibold">Conjecture (false!)</div>
        <div class="text-sm text-slate-100">Every <strong>${puzzle.given.map((g) => esc(propName(g))).join(" + ")}</strong> space is <strong>${esc(propName(puzzle.target))}</strong>.</div>
      </div>
      ${messageHtml()}
      ${
        solved
          ? `<div class="bg-emerald-950/50 border border-emerald-700 rounded-xl p-3 space-y-2">
              <p class="text-xs text-slate-300 italic">${puzzle.outro || ""}</p>
              <div class="flex gap-2">
                <button onclick="selectSpace('${refuteChoice}')" class="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs py-1.5 rounded-lg border border-slate-700">Read about this space</button>
                <button onclick="PuzzleUI.nextPuzzle()" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold py-1.5 rounded-lg">Next puzzle →</button>
              </div>
            </div>`
          : ""
      }
      <div>
        <div class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">Choose a counterexample from the library</div>
        <div class="space-y-1 max-h-80 overflow-y-auto pe-1">${btns}</div>
      </div>`;
  }

  function renderMissing() {
    const solved = missingSolved();
    const props = engine.missingChoices(puzzle).sort((a, b) => propName(a).localeCompare(propName(b)));
    const btns = props
      .map((p) => {
        const tried = attempts.includes(p);
        const right = solved && missingChoice === p;
        const cls = right ? "border-emerald-500 bg-emerald-950/50" : tried ? "border-rose-800/70 opacity-60" : "border-slate-700 hover:border-indigo-400";
        return `<button onclick="PuzzleUI.chooseProperty('${p}')" ${solved ? "disabled" : ""} class="bg-slate-900 border ${cls} rounded-full px-2.5 py-1 text-[11px] text-slate-200 transition">+ ${esc(propName(p))}</button>`;
      })
      .join("");
    return `
      <div class="bg-slate-800/40 border border-slate-800 rounded-xl p-3 space-y-1.5">
        <div class="text-[11px] uppercase tracking-wider text-rose-400 font-semibold">Broken theorem</div>
        <div class="text-sm text-slate-100"><strong>${puzzle.given.map((g) => esc(propName(g))).join(" + ")}</strong> + <span class="text-amber-300">???</span> ⇒ <strong>${esc(propName(puzzle.target))}</strong></div>
      </div>
      ${messageHtml()}
      ${
        solved
          ? `<div class="bg-emerald-950/50 border border-emerald-700 rounded-xl p-3 space-y-2">
              <p class="text-xs text-slate-300 italic">${puzzle.outro || ""}</p>
              <button onclick="PuzzleUI.nextPuzzle()" class="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold py-1.5 rounded-lg">Next puzzle →</button>
            </div>`
          : ""
      }
      <div>
        <div class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">Add one hypothesis</div>
        <div class="flex flex-wrap gap-1.5">${btns}</div>
      </div>`;
  }

  function render() {
    const el = document.getElementById("tabContentPuzzle");
    if (!el || !puzzle) return;
    const body = puzzle.type === "derive" ? renderDerive() : puzzle.type === "refute" ? renderRefute() : renderMissing();
    el.innerHTML = `
      <div class="space-y-2">
        <div class="flex items-center gap-2">${campaignSelect()}</div>
        <div class="flex items-center gap-2 text-xs">
          <button onclick="PuzzleUI.randomPuzzle()" class="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-lg border border-slate-700"><i class="fa-solid fa-dice"></i> Random proof</button>
          <label class="text-slate-400">length
            <select onchange="PuzzleUI.setRandomDepth(this.value)" class="bg-slate-950 border border-slate-800 text-slate-200 rounded p-0.5 ms-1">
              ${[2, 3, 4, 5].map((d) => `<option ${d === randomDepth ? "selected" : ""}>${d}</option>`).join("")}
            </select></label>
          <div class="flex-1">${progressBar()}</div>
        </div>
      </div>
      <div>
        <div class="text-[10px] uppercase tracking-wider text-indigo-400 font-bold">${esc(puzzle.chapter)}</div>
        <h2 class="text-lg font-bold text-slate-100 leading-tight">${esc(puzzle.title)}</h2>
        <p class="text-xs text-slate-400 mt-1 leading-relaxed">${puzzle.intro || ""}</p>
      </div>
      ${body}`;
  }

  /* ---------- graph ---------- */
  const COLORS = {
    unknown: { background: "#1e293b", border: "#475569" },
    given: { background: "#4f46e5", border: "#818cf8" },
    derived: { background: "#065f46", border: "#34d399" },
    targetBorder: "#fbbf24",
    edgeIdle: "#475569",
    edgeReady: "#fbbf24",
    edgeUsed: "#34d399",
    hint: "#a78bfa",
  };

  // "Fog of war" view: what you know, the theorems you can fire right now, and
  // (working backwards) the theorems that would conclude the goal.
  function graphLiterals() {
    if (puzzle.type !== "derive") {
      const lits = [...puzzle.given.map((g) => `X:${g}`), `X:${puzzle.target}`];
      return { lits: new Set(lits), templates: [] };
    }
    const cone = engine.relevantCone(puzzle, puzzle.target);
    const used = history.map((h) => h.step);
    const frontier = isSolved()
      ? []
      : engine
          .applicable(puzzle, facts)
          .sort((a, b) => (cone.has(b.derived) ? 1 : 0) - (cone.has(a.derived) ? 1 : 0))
          .slice(0, 12);
    const backward = isSolved()
      ? []
      : engine
          .templates(puzzle.operator)
          .filter((t) => t.derived === puzzle.target && !frontier.includes(t) && t.premises.every((q) => !facts.has(PuzzleEngine.negLit(q))));
    const lits = new Set([...facts, puzzle.target, ...extraLits]);
    [...used, ...frontier].forEach((t) => lits.add(t.derived));
    backward.forEach((t) => t.premises.forEach((q) => lits.add(q)));
    return { lits, templates: [...used, ...frontier, ...backward] };
  }

  function buildGraph(flashLit = null) {
    if (!active) return;
    network.setOptions({
      layout: { hierarchical: { enabled: true, direction: "LR", sortMethod: "directed", levelSeparation: 105, nodeSpacing: 62, treeSpacing: 80, blockShifting: true, edgeMinimization: true, parentCentralization: true } },
      physics: { enabled: false },
      edges: { smooth: { type: "cubicBezier", forceDirection: "horizontal", roundness: 0.45 } },
    });
    visNodesDataset.clear();
    visEdgesDataset.clear();
    graphTemplates = new Map();
    nodeIds = new Set();
    const { lits, templates } = graphLiterals();

    // Explicit levels: a fact sits at the saturation round in which it first
    // becomes derivable, so the graph reads left-to-right as "what you can know
    // after k rounds". (Cycles like T4 ⇄ Normal would confuse automatic levels.)
    const rank = new Map();
    const known = new Set(engine.initialFacts(puzzle));
    known.forEach((f) => rank.set(f, 0));
    for (let round = 1; round < 40; round++) {
      const fresh = engine.templates(puzzle.operator).filter((t) => !known.has(t.derived) && t.premises.every((q) => known.has(q))).map((t) => t.derived);
      if (!fresh.length) break;
      fresh.forEach((f) => { if (!rank.has(f)) rank.set(f, round); known.add(f); });
    }
    const goalRank = rank.get(puzzle.target) || 1;
    const level = (lit) =>
      2 * (rank.has(lit) ? rank.get(lit) : puzzle.type === "derive" ? (lit === puzzle.target ? goalRank : Math.max(1, goalRank - 1)) : 1);

    for (const lit of lits) {
      const { space, prop, negated, base } = PuzzleEngine.split(lit);
      const def = topologyData.nodes[base] && topologyData.nodes[base].definition;
      visNodesDataset.add({
        id: lit,
        label: ` ${puzzle.operator ? space + ": " : ""}${negated ? "NOT " : ""}${propName(prop)} `,
        shape: space === "Y" ? "box" : "ellipse",
        borderWidth: 2,
        shapeProperties: { borderDashes: negated ? [5, 4] : false },
        margin: 9,
        level: level(lit),
        font: { size: 14, color: "#f8fafc", face: "Inter, sans-serif" },
        title: def ? `${propName(base)}: ${def}` : undefined,
      });
      nodeIds.add(lit);
    }
    if (puzzle.type !== "derive") {
      visEdgesDataset.add({
        id: "claim",
        from: `X:${puzzle.given[0]}`,
        to: `X:${puzzle.target}`,
        arrows: "to",
        dashes: true,
        label: puzzle.type === "refute" ? "⇒ ?" : "⇒ ?  (needs one more)",
        color: { color: "#fb7185" },
        font: { color: "#fda4af", size: 13, strokeWidth: 0 },
      });
      puzzle.given.slice(1).forEach((g) => visEdgesDataset.add({ from: `X:${g}`, to: `X:${puzzle.target}`, dashes: true, arrows: "to", color: { color: "#fb7185" } }));
    }

    for (const t of templates) {
      const single = t.premises.length === 1 && t.mode === "forward";
      if (single) {
        const id = `t:${t.id}`;
        visEdgesDataset.add({ id, from: t.premises[0], to: t.derived, arrows: "to", width: 2, title: t.rule.theorem_name });
        graphTemplates.set(id, t);
      } else {
        const jid = `j:${t.id}`;
        const label = { forward: "AND", tollens: "¬", transfer: "OF", "transfer-tollens": "¬OF" }[t.mode];
        const jLevel = Math.min(level(t.derived) - 1, Math.max(...t.premises.map(level)) + 1);
        visNodesDataset.add({ id: jid, label, shape: "circle", size: 10, level: jLevel, font: { size: 9, color: "#fff", face: "Inter, sans-serif" }, title: stepTitle(t).replace(/<[^>]+>/g, "") });
        graphTemplates.set(jid, t);
        t.premises.forEach((p, k) => {
          const eid = `${jid}:in${k}`;
          visEdgesDataset.add({ id: eid, from: p, to: jid, width: 1.5 });
          graphTemplates.set(eid, t);
        });
        const oid = `${jid}:out`;
        visEdgesDataset.add({ id: oid, from: jid, to: t.derived, arrows: "to", width: 2, title: t.rule.theorem_name });
        graphTemplates.set(oid, t);
      }
    }
    // Re-setting the data forces vis-network to recompute the hierarchical layout.
    network.setData({ nodes: visNodesDataset, edges: visEdgesDataset });
    paintGraph(flashLit);
    setTimeout(() => network.fit({ animation: { duration: 400 } }), 50);
    const legend = document.getElementById("graphLegend");
    if (legend) {
      legend.classList.remove("hidden");
      legend.innerHTML = `
        <div class="font-semibold text-slate-300 text-[11px] uppercase tracking-wider mb-1">Puzzle Legend</div>
        ${swatchDot(COLORS.given.background, COLORS.given.border, "Hypothesis")}
        ${swatchDot(COLORS.derived.background, COLORS.derived.border, "Proved")}
        ${swatchDot(COLORS.unknown.background, COLORS.targetBorder, "Goal")}
        ${swatchDot(COLORS.unknown.background, COLORS.unknown.border, "Not yet known")}
        ${swatchLine(COLORS.edgeReady, "Theorem ready to apply (click it)")}
        ${swatchLine(COLORS.edgeUsed, "Theorem used")}
        ${puzzle.operator ? `<div class="text-slate-400 text-[11px] pt-1">Ellipses: X · Boxes: Y</div>` : ""}`;
    }
  }

  let preview = null;
  function previewTemplate(id) {
    preview = id;
    paintGraph();
  }

  let lastHighlight = null;
  function paintGraph(flashLit = null, highlight = lastHighlight) {
    if (!active || !puzzle) return;
    lastHighlight = highlight;
    const initial = engine.initialFacts(puzzle);
    const ready = puzzle.type === "derive" && !isSolved() ? new Set(engine.applicable(puzzle, facts).map((t) => t.id)) : new Set();
    const used = new Set(history.map((h) => h.step.id));

    const nodeUpdates = [];
    for (const id of nodeIds) {
      let c = COLORS.unknown;
      if (initial.has(id)) c = COLORS.given;
      else if (facts.has(id)) c = COLORS.derived;
      const isTarget = puzzle.type === "derive" && id === puzzle.target;
      const isHint = highlight && highlight.node === id;
      nodeUpdates.push({
        id,
        color: {
          background: id === flashLit ? "#10b981" : c.background,
          border: isHint ? COLORS.hint : isTarget ? COLORS.targetBorder : c.border,
          highlight: { background: c.background, border: "#e2e8f0" },
          hover: { background: c.background, border: "#e2e8f0" },
        },
        borderWidth: isTarget || isHint ? 4 : 2,
        font: { size: 14, color: facts.has(id) || initial.has(id) ? "#f8fafc" : "#94a3b8" },
      });
    }
    visNodesDataset.update(nodeUpdates);

    const edgeUpdates = [];
    const junctionUpdates = [];
    for (const [gid, t] of graphTemplates) {
      const isHint = (highlight && highlight.template === t.id) || preview === t.id;
      const color = isHint ? COLORS.hint : used.has(t.id) ? COLORS.edgeUsed : ready.has(t.id) ? COLORS.edgeReady : COLORS.edgeIdle;
      const width = isHint || ready.has(t.id) ? 3 : used.has(t.id) ? 2.5 : 1.3;
      if (gid.startsWith("j:") && !gid.includes(":in") && !gid.endsWith(":out")) {
        junctionUpdates.push({ id: gid, color: { background: color, border: color }, size: ready.has(t.id) || isHint ? 13 : 10 });
      } else {
        edgeUpdates.push({ id: gid, color: { color, highlight: color, hover: color }, width, dashes: t.mode.includes("tollens") ? [6, 4] : false });
      }
    }
    visEdgesDataset.update(edgeUpdates);
    visNodesDataset.update(junctionUpdates);
    if (flashLit) setTimeout(() => paintGraph(null, null), 650);
  }

  function handleGraphClick(params) {
    if (!puzzle) return;
    const id = params.nodes[0] || params.edges[0];
    if (!id) return;
    const t = graphTemplates.get(id);
    if (t && puzzle.type === "derive") {
      if (isSolved()) return;
      const ready = engine.applicable(puzzle, facts).find((x) => x.id === t.id);
      if (ready) {
        applyStep(ready);
      } else if (facts.has(t.derived)) {
        message = { kind: "info", html: `You already know ${litSentence(t.derived)}.` };
        render();
      } else {
        const missing = t.premises.filter((p) => !facts.has(p));
        message = {
          kind: "warn",
          html: `<strong>${stepTitle(t)}</strong> needs ${missing.map((m) => `<strong>${litSentence(m)}</strong>`).join(" and ")} first.`,
        };
        render();
      }
      return;
    }
    if (nodeIds.has(id)) {
      const { base } = PuzzleEngine.split(id);
      const n = topologyData.nodes[base];
      if (n) {
        message = { kind: "info", html: `<strong>${esc(n.name)}:</strong> ${esc(n.definition)}` };
        render();
      }
    }
  }

  /* ---------- console helper for authors ---------- */
  function lint() {
    const report = PuzzleEngine.create(topologyData).lint(window.TOPO_PUZZLES);
    console.log(report.ok ? "✓ KB and campaign are consistent" : "✗ Problems found:", report.problems);
    console.log(report.info.join("\n"));
    return report;
  }

  window.addEventListener("DOMContentLoaded", () => {
    // index.html's own DOMContentLoaded handler (graph + forms) runs first.
    switchTab("puzzle");
  });

  return {
    activate,
    deactivate,
    isActive,
    selectPuzzle,
    nextPuzzle,
    randomPuzzle,
    setRandomDepth,
    applyById,
    previewTemplate,
    undo,
    reset,
    hint,
    chooseSpace,
    chooseProperty,
    handleGraphClick,
    lint,
  };
})();

// index.html looks for window.PuzzleUI (a top-level const is not a window property).
window.PuzzleUI = PuzzleUI;
