/*
 * Triples Lab — lessons.
 * One idea per lesson, interaction first, formalism after.
 * Focus: counting, expectation and probability. Open questions accept math
 * expressions (12C3/79, 81*40/3 …) through MathInput.
 */
const TriplesLab = (() => {
  const STAGES = [
    { key: "find", label: "1. Find a Triple" },
    { key: "third", label: "2. Two Cards Decide the Third" },
    { key: "types", label: "3. Which Triples to Look For" },
    { key: "expect", label: "4. Expected Triples" },
    { key: "prob", label: "5. Expectation ≠ Probability" },
    { key: "caps", label: "6. Triple-Free Collections" },
    { key: "general", label: "7. Beyond Four Features" },
    { key: "play", label: "8. Play & Explore" },
  ];
  let stage = 0;
  const done = new Set();
  const S = {}; // per-lesson state

  /* ---------- helpers ---------- */
  const $ = (id) => document.getElementById(id);
  const fmt = (x, d = 3) => (Number.isFinite(x) ? x.toFixed(d).replace(/\.?0+$/, "") : "—");
  const pct = (x) => `${(100 * x).toFixed(1)}%`;
  const LINE_COLORS = ["#e11d48", "#0891b2", "#65a30d", "#c026d3", "#d97706", "#4f46e5", "#059669", "#db2777", "#0284c7", "#ca8a04", "#7c3aed", "#16a34a"];

  function feedback(id, kind, html) {
    const el = $(id);
    if (!el) return;
    el.className = `feedback show ${kind}`;
    el.innerHTML = html;
  }
  function complete(key) {
    const idx = STAGES.findIndex((s) => s.key === key);
    if (done.has(idx)) return;
    done.add(idx);
    renderStepper();
  }
  function cardBtn(i, { cls = "", onclick = "", width = 62, title = "" } = {}) {
    return `<button class="card-btn ${cls}" ${onclick ? `onclick="${onclick}"` : "disabled"} title="${title || Cards.describe(i)}">${Cards.svg(i, { width })}</button>`;
  }
  function tripleTable(a, b, c) {
    const rows = Cards.explainTriple(a, b, c)
      .map((r) => `<tr class="${r.ok ? "ok" : "bad"}"><td>${r.name}</td><td>${r.verdict}</td><td>${r.ok ? "✓" : "✗"}</td></tr>`)
      .join("");
    return `<table class="feature-table">${rows}</table>`;
  }

  /** A collapsible "vector view": the same idea, told with vectors in F₃ⁿ. */
  function vecView(html, { title = "The same idea with vectors", open = true, dim = "4" } = {}) {
    return `<details class="vec-view" ${open ? "open" : ""}><summary><span class="vec-tag">𝔽₃${dim === "4" ? "⁴" : "ⁿ"}</span>${title}</summary><div class="vec-body">${html}</div></details>`;
  }
  /** Coordinate-by-coordinate sum table for three cards. */
  function sumTable(a, b, c, labels = ["Card A", "Card B", "Third card"]) {
    const [u, v, w] = [a, b, c].map(TriplesMath.vec);
    const rows = Cards.FEATURES.map(
      (f, k) => `<tr><td>${f.name}</td><td>${u[k]}</td><td>${v[k]}</td><td>${w[k]}</td><td>${u[k]} + ${v[k]} + ${w[k]} = ${u[k] + v[k] + w[k]}</td><td><strong>${(u[k] + v[k] + w[k]) % 3}</strong></td></tr>`
    ).join("");
    return `<div class="table-scroll"><table class="coord-table"><tr><th>Coordinate</th><th>${labels[0]}</th><th>${labels[1]}</th><th>${labels[2]}</th><th>Sum</th><th>mod 3</th></tr>${rows}</table></div>`;
  }

  /* ---------- question chains ----------
   * A chain is a list of steps answered in order. Each step takes a math
   * expression, gives a hint when wrong, and an explanation once solved. */
  const chains = {};
  function chainState(id) {
    return (chains[id] = chains[id] || { answers: {}, solved: new Set(), wrong: {} });
  }
  function renderChain(id, steps) {
    const st = chainState(id);
    let html = "";
    for (let k = 0; k < steps.length; k++) {
      const s = steps[k];
      const solved = st.solved.has(s.id);
      html += `<div class="chain-step ${solved ? "solved" : ""}">
        <div class="chain-q"><span class="chain-num">${k + 1}</span><span>${s.q}</span></div>
        <div class="chain-input">
          ${MathInput.field({ id: `in-${id}-${s.id}`, value: st.answers[s.id] ?? "", placeholder: s.placeholder || (s.fn ? "formula, e.g. 3^n" : "type a number or expression"), width: s.fn ? 230 : 190, oninput: `TriplesLab.chainType('${id}', '${s.id}', this.value)`, disabled: solved, env: s.fn ? s.samples[s.previewAt || 0] : null })}
          ${solved ? `<span class="count-mark ok">✓</span>` : `<button class="btn-primary btn-small" onclick="TriplesLab.chainCheck('${id}', '${s.id}')">Check</button>`}
        </div>
        ${solved ? `<div class="chain-explain">${s.explain}</div>` : st.wrong[s.id] ? `<div class="feedback show bad">${st.wrong[s.id]}</div>` : ""}
      </div>`;
      if (!solved) break; // reveal one step at a time
    }
    const active = steps.find((s) => !st.solved.has(s.id)) || steps[steps.length - 1];
    const help = active.help || (active.fn ? MathInput.HELP_N : MathInput.HELP);
    return `<div class="chain">${html}<p class="muted math-help">${help}</p></div>`;
  }
  const CHAIN_STEPS = {}; // id -> steps (registered at render time so answers can depend on state)
  function chainType(id, sid, v) {
    chainState(id).answers[sid] = v;
  }
  function chainCheck(id, sid) {
    const st = chainState(id);
    const step = CHAIN_STEPS[id].find((s) => s.id === sid);
    const raw = st.answers[sid] ?? "";
    const r = MathInput.evaluate(raw);
    let verdict;
    if (step.fn) {
      // Formula answers: compare with the true formula at several values of the variables.
      const c = MathInput.checkFormula(raw, step.fn, step.samples);
      if (c.ok) {
        st.solved.add(sid);
        delete st.wrong[sid];
      } else if (c.error) {
        st.wrong[sid] = `I can't read that yet (${c.error}).`;
      } else {
        st.wrong[sid] = `For ${MathInput.envText(c.env)} your formula gives ${MathInput.show(c.got)}, but the answer is ${MathInput.show(c.want)}. <strong>Hint:</strong> ${step.hint}`;
      }
    } else if (!r.ok) {
      st.wrong[sid] = `I can't read that yet (${r.error}).`;
    } else if ((verdict = MathInput.judge(raw, r.value, step.ans, { integer: step.integer })).ok) {
      st.solved.add(sid);
      delete st.wrong[sid];
    } else if (verdict.close) {
      st.wrong[sid] = `Close. Give at least ${MathInput.MIN_SIG} significant digits, or type the exact value as an expression (like a fraction).`;
    } else {
      st.wrong[sid] = `${MathInput.show(r.value)} isn't it. <strong>Hint:</strong> ${step.hint}`;
    }
    render();
    if (st.solved.has(sid)) {
      const next = CHAIN_STEPS[id].find((s) => !st.solved.has(s.id));
      if (next) setTimeout(() => $(`in-${id}-${next.id}`)?.focus(), 0);
    }
  }
  const chainDone = (id) => CHAIN_STEPS[id] && CHAIN_STEPS[id].every((s) => chainState(id).solved.has(s.id));
  // Enter in a chain input = Check.
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !e.target.id) return;
    if (e.target.id === "guess") return lockGuess();
    if (!e.target.id.startsWith("in-")) return;
    const m = /^in-([^-]+)-(.+)$/.exec(e.target.id);
    if (m && CHAIN_STEPS[m[1]]) chainCheck(m[1], m[2]);
  });

  /* ---------- charts (hand-rolled SVG) ---------- */
  function lineChart({ xs, series, yMax, xLabel, yLabel, width = 560, height = 260, yFmt = (v) => fmt(v, 2) }) {
    const pad = { l: 48, r: 14, t: 14, b: 40 };
    const W = width - pad.l - pad.r;
    const H = height - pad.t - pad.b;
    const xMin = xs[0];
    const xMax = xs[xs.length - 1];
    const X = (x) => pad.l + ((x - xMin) / (xMax - xMin)) * W;
    const Y = (y) => pad.t + H - (Math.min(y, yMax) / yMax) * H;
    let grid = "";
    for (let k = 0; k <= 4; k++) {
      const v = (yMax * k) / 4;
      grid += `<line x1="${pad.l}" x2="${pad.l + W}" y1="${Y(v)}" y2="${Y(v)}" class="grid" /><text x="${pad.l - 6}" y="${Y(v) + 4}" class="tick" text-anchor="end">${yFmt(v)}</text>`;
    }
    xs.forEach((x) => {
      if (x % 3 === 0) grid += `<text x="${X(x)}" y="${pad.t + H + 16}" class="tick" text-anchor="middle">${x}</text>`;
    });
    let marks = "";
    for (const s of series) {
      const pts = s.points.filter((p) => p && Number.isFinite(p[1]));
      if (s.kind === "line") {
        marks += `<polyline fill="none" stroke="${s.color}" stroke-width="2.5" ${s.dash ? 'stroke-dasharray="6 4"' : ""} points="${pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}" />`;
      } else {
        marks += pts.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="4.5" fill="${s.color}" stroke="#fff" stroke-width="1.5"><title>n = ${x}: ${yFmt(y)}</title></circle>`).join("");
      }
    }
    const legend = series
      .map((s) => `<span class="legend-key"><span class="key-swatch ${s.kind}" style="--c:${s.color}"></span>${s.label}</span>`)
      .join("");
    return `<div class="chart">
      <svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="${yLabel} against ${xLabel}">
        ${grid}
        <line x1="${pad.l}" x2="${pad.l + W}" y1="${pad.t + H}" y2="${pad.t + H}" class="axis" />
        <text x="${pad.l + W / 2}" y="${height - 6}" class="axis-label" text-anchor="middle">${xLabel}</text>
        <text x="12" y="${pad.t + H / 2}" class="axis-label" text-anchor="middle" transform="rotate(-90 12 ${pad.t + H / 2})">${yLabel}</text>
        ${marks}
      </svg>
      <div class="chart-legend">${legend}</div></div>`;
  }

  function histogram(hist, { width = 560, height = 220, highlightZero = true } = {}) {
    const pad = { l: 40, r: 10, t: 12, b: 36 };
    const W = width - pad.l - pad.r;
    const H = height - pad.t - pad.b;
    const total = hist.reduce((a, b) => a + b, 0) || 1;
    const maxP = Math.max(...hist.map((h) => h / total), 0.01);
    const bw = W / hist.length;
    const bars = hist
      .map((h, k) => {
        const p = h / total;
        const bh = (p / maxP) * H;
        const x = pad.l + k * bw;
        return `<rect x="${x + 2}" y="${pad.t + H - bh}" width="${Math.max(bw - 4, 1)}" height="${bh}" rx="3" class="bar ${highlightZero && k === 0 ? "zero" : ""}"><title>${k} triples: ${pct(p)}</title></rect>
          <text x="${x + bw / 2}" y="${pad.t + H + 15}" class="tick" text-anchor="middle">${k}</text>
          ${p > 0.004 ? `<text x="${x + bw / 2}" y="${pad.t + H - bh - 4}" class="bar-label" text-anchor="middle">${(100 * p).toFixed(p < 0.1 ? 1 : 0)}%</text>` : ""}`;
      })
      .join("");
    return `<svg viewBox="0 0 ${width} ${height}" class="chart-svg">${bars}
      <line x1="${pad.l}" x2="${pad.l + W}" y1="${pad.t + H}" y2="${pad.t + H}" class="axis" />
      <text x="${pad.l + W / 2}" y="${height - 4}" class="axis-label" text-anchor="middle">number of triples on the board</text></svg>`;
  }

  /* =====================================================================
     LESSON 1 — Find a triple
     ===================================================================== */
  function dealBoardWith(n, minTriples) {
    let b;
    do b = TriplesMath.deal(n, TriplesMath.fullDeck());
    while (TriplesMath.countTriples(b) < minTriples);
    return b;
  }
  function initFind() {
    // found: triples found on the current board; total: found across boards (for lesson completion)
    S.find = { board: dealBoardWith(12, 3), sel: [], found: [], last: null, total: 0 };
  }
  function renderFind(el) {
    const st = S.find;
    const triples = TriplesMath.findTriples(st.board);
    const cards = st.board
      .map((c) =>
        cardBtn(c, {
          cls: st.sel.includes(c) ? "selected" : st.flash?.cards.includes(c) ? `selected ${st.flash.ok ? "right" : "wrong"}` : "",
          onclick: `TriplesLab.findClick(${c})`,
          width: 74,
        })
      )
      .join("");
    el.innerHTML = `
      <h2>1. Find a Triple</h2>
      <p>Every card has four features: <strong>color</strong>, <strong>shape</strong>, <strong>fill</strong> and <strong>count</strong>, and each feature comes in 3 versions.
        Three cards form a <strong>triple</strong> when, for <em>every</em> feature, the three cards are either <strong>all the same</strong> or <strong>all different</strong>.
        (This is the rule of the card game <em>SET</em>. The cards here are our own design.)</p>
      <div class="lesson-grid">
        <div>
          <div class="board">${cards}</div>
          <div class="controls-row">
            <button class="btn-secondary" onclick="TriplesLab.findHint()">Hint</button>
            <button class="btn-secondary" onclick="TriplesLab.findNew()">New board</button>
          </div>
          <div class="found-list">
            <div class="found-head">Found on this board: <strong>${st.found.length}</strong> of ${triples.length}</div>
            ${st.found.length
              ? `<div class="found-items">${st.found.map((t) => `<div class="found-triple">${t.map((x) => Cards.svg(x, { width: 30 })).join("")}</div>`).join("")}</div>`
              : `<p class="muted">Triples you find will appear here.</p>`}
          </div>
        </div>
        <div class="side-panel" id="find-panel">
          ${st.last ? st.last : `<h3>Select three cards</h3><p class="muted">The panel will check each feature for you.</p>`}
        </div>
      </div>
      <div class="feedback" id="fb"></div>
      ${vecView(`<p>Number the three versions of each feature 0, 1 and 2:</p>
        ${Cards.encodingTable()}
        <p>Now every card is a list of four numbers, a <strong>vector</strong> with 4 coordinates, each 0, 1 or 2. For example, ${Cards.describe(st.board[0])} is <code>${Cards.vecStr(st.board[0])}</code>.
          The deck is the set of all such vectors, which mathematicians write 𝔽₃⁴ (“F-three-four”: 4 coordinates, each from the 3 numbers {0, 1, 2}).
          The rule becomes: <strong>three vectors form a triple when, in every coordinate, their three numbers are all equal or all different.</strong>
          When you select cards, the panel shows their vectors too.</p>`, { title: "Cards as vectors" })}`;
    if (st.total >= 2) {
      feedback("fb", "good", `<strong>You've got the rule.</strong> A feature breaks a triple only one way: two cards agree and the third doesn't. Next: if you hold two cards, how many cards could finish the triple?`);
      complete("find");
    }
  }
  // After a check, the three cards stay green/red for a moment, then go back to normal.
  const FLASH_MS = 2000;
  let flashTimer = null;
  function clearFindFlash() {
    clearTimeout(flashTimer);
    if (S.find) S.find.flash = null;
  }
  function findClick(c) {
    const st = S.find;
    clearFindFlash();
    if (st.sel.includes(c)) st.sel = st.sel.filter((x) => x !== c);
    else if (st.sel.length < 3) st.sel.push(c);
    if (st.sel.length === 3) {
      const [a, b, d] = st.sel;
      const ok = TriplesMath.isTriple(a, b, d);
      const key = [...st.sel].sort((x, y) => x - y);
      const already = st.found.some((t) => t.join() === key.join());
      if (ok && !already) {
        st.found.push(key);
        st.total++;
      }
      st.last = `<h3>${ok ? (already ? "Already found!" : "✓ A triple!") : "✗ Not a triple"}</h3>
        <div class="mini-cards">${st.sel.map((x) => Cards.svg(x, { width: 46 })).join("")}</div>
        ${tripleTable(a, b, d)}
        <p class="vec-line">As vectors: ${st.sel.map(Cards.vecStr).join(", ")}</p>
        ${ok ? "" : `<p class="muted">A feature fails exactly when two cards agree and the third doesn't.</p>`}`;
      st.flash = { cards: st.sel, ok };
      flashTimer = setTimeout(() => {
        st.flash = null;
        if (STAGES[stage].key === "find" && S.find === st) render();
      }, FLASH_MS);
      st.sel = [];
    }
    render();
  }
  function findHint() {
    clearFindFlash();
    const st = S.find;
    const t = TriplesMath.findTriples(st.board).find((tr) => !st.found.some((f) => f.join() === [...tr].sort((x, y) => x - y).join()));
    if (!t) return;
    st.sel = [t[0], t[1]];
    st.last = `<h3>Hint</h3><p>These two cards are part of a triple. For each feature, ask: if they agree, what must the third card have? If they differ, what must it have?</p>`;
    render();
  }
  function findNew() {
    const total = S.find.total;
    clearFindFlash();
    initFind();
    S.find.total = total;
    render();
  }

  /* =====================================================================
     LESSON 2 — Two cards decide the third, then count
     ===================================================================== */
  function newPair() {
    const [a, b] = TriplesMath.deal(2, TriplesMath.fullDeck());
    return { a, b, pick: null, solved: false }; // solved: this pair already counted once
  }
  function initThird() {
    S.third = { ...newPair(), correct: 0, showWhy: false };
  }
  const COUNT_STEPS = [
    {
      id: "cards",
      q: "How many different cards are in the deck? (Every combination of the four features appears exactly once.)",
      ans: 81,
      integer: true,
      hint: "Choose a color (3 ways), then a shape (3 ways), then a fill, then a count. How many combinations?",
      explain: "<strong>3 × 3 × 3 × 3 = 3<sup>4</sup> = 81.</strong> Independent choices multiply: that's the <em>multiplication principle</em>.",
    },
    {
      id: "pairs",
      q: "How many different <em>pairs</em> of cards are there?",
      ans: 3240,
      integer: true,
      hint: "Pick a first card (81 ways) and a second card (80 ways). But the pair {A, B} was picked twice: A then B, and B then A.",
      explain: "<strong>81 × 80 / 2 = 3,240.</strong> This is “81 choose 2”, written C(81, 2): the number of ways to choose 2 things out of 81 when order doesn't matter.",
    },
    {
      id: "total",
      q: "Every pair of cards completes to exactly one triple. How many triples are in the whole deck?",
      ans: 1080,
      integer: true,
      hint: "Going from pairs to triples counts each triple several times. How many pairs can you make from the 3 cards of one triple?",
      explain: "A triple {A, B, C} contains 3 pairs (AB, AC and BC), and each of them completes to that same triple. So the 3,240 pairs count every triple 3 times: <strong>3,240 / 3 = 1,080 triples.</strong>",
    },
    {
      id: "per",
      q: "How many triples contain one particular card, say the card in your hand?",
      ans: 40,
      integer: true,
      hint: "Pair your card with each of the other 80 cards. Each of those pairs gives a triple through your card. How many of those 80 partners lie in the same triple?",
      explain: `Each triple through your card has 2 other cards, so the 80 partners come in pairs: <strong>80 / 2 = 40.</strong>
        <br>Sanity check by counting the other way: 81 cards × 40 triples each counts every triple once per card, so 3 times. 81 × 40 / 3 = 1,080. ✓
        Counting the same thing in two ways is called <em>double counting</em>.`,
    },
  ];
  function renderThird(el) {
    const st = S.third;
    const w = TriplesMath.third(st.a, st.b);
    const solvedThis = st.pick === w;
    const deck = TriplesMath.fullDeck()
      .map((c) =>
        cardBtn(c, {
          width: 40,
          cls: `${st.pick === c ? (solvedThis ? "selected right" : "selected wrong") : ""} ${c === st.a || c === st.b ? "given" : ""}`,
          onclick: c === st.a || c === st.b ? "" : `TriplesLab.thirdPick(${c})`,
        })
      )
      .join("");

    // Feature-by-feature reasoning, in words.
    const [u, v, x] = [st.a, st.b, w].map(TriplesMath.vec);
    const whyRows = Cards.FEATURES.map((f, k) => {
      const agree = u[k] === v[k];
      return `<tr><td>${f.name}</td><td>${f.values[u[k]]}</td><td>${f.values[v[k]]}</td>
        <td><strong>${f.values[x[k]]}</strong></td>
        <td class="muted">${agree ? "they agree, so all three must be the same" : `they differ, so the third must be the remaining one`}</td></tr>`;
    }).join("");
    const why = st.showWhy
      ? `<div class="subcard">
          <h3>Why there's always exactly one</h3>
          <p>Go through the features one at a time. For each feature there is exactly <strong>one</strong> value the third card is allowed to have:</p>
          <ul class="tight">
            <li>If the two cards <strong>agree</strong> (both teal), the third must match (teal): “all the same”.</li>
            <li>If they <strong>differ</strong> (teal and orange), the third must be the version neither has (blue): “all different”. Any other choice leaves two cards agreeing and one not.</li>
          </ul>
          <div class="table-scroll"><table class="coord-table"><tr><th>Feature</th><th>Card A</th><th>Card B</th><th>Third card</th><th>Reason</th></tr>${whyRows}</table></div>
          <p>One forced value for each of the 4 features pins down one card. <strong>Any two cards determine exactly one third card.</strong> That single fact powers every count below.</p>
          ${vecView(`<p>With cards as vectors (Lesson 1), “all the same or all different” turns into arithmetic. Look at the three numbers in one coordinate:</p>
            <ul class="tight">
              <li>All the same: 0+0+0 = 0, 1+1+1 = 3, 2+2+2 = 6. All different: 0+1+2 = 3. <strong>Each sum is a multiple of 3.</strong></li>
              <li>Two the same and one different (like 0+0+1 = 1 or 2+2+0 = 4): the sum is <strong>never</strong> a multiple of 3.</li>
            </ul>
            <p>So three cards a, b, c form a triple exactly when <strong>a + b + c ≡ 0 (mod 3)</strong> in every coordinate. (“≡ 0 (mod 3)” means “leaves remainder 0 when divided by 3”.) For the pair above:</p>
            ${sumTable(st.a, st.b, w)}
            <p>Given a and b, the equation has exactly one solution: <strong>c ≡ −(a + b) (mod 3)</strong>, computed coordinate by coordinate.
              That's the vector version of “exactly one card completes a pair”: one equation, one unknown, one answer.</p>`)}
        </div>
        <div class="subcard">
          <h3>Counting with it</h3>
          ${renderChain("count", COUNT_STEPS)}
          ${chainDone("count") ? vecView(`<p>The counts have vector versions too.</p>
            <ul class="tight">
              <li>The deck is 𝔽₃⁴: 4 coordinates with 3 choices each, so <strong>3<sup>4</sup> = 81</strong> vectors.</li>
              <li>Since c ≡ −(a + b), you can check that <strong>c − b ≡ b − a</strong>. So every triple is an evenly spaced list <strong>a, a + s, a + 2s</strong> with a “step” s ≠ 0 (all mod 3).</li>
              <li>A third way to count triples: choose a starting card a (81 ways) and a step s ≠ 0 (80 ways). Each triple is reached 6 times (3 choices of start, then 2 directions),
                so there are <strong>81 × 80 / 6 = 1,080</strong> triples, the same as before.</li>
            </ul>`) : ""}
        </div>`
      : "";
    CHAIN_STEPS.count = COUNT_STEPS;

    el.innerHTML = `
      <h2>2. Two Cards Decide the Third</h2>
      <p>Here are two cards. Exactly <em>one</em> card in the deck completes them to a triple. <strong>Find it in the full deck below.</strong></p>
      <div class="pair-row">
        ${Cards.svg(st.a, { width: 80 })}<span class="plus">+</span>${Cards.svg(st.b, { width: 80 })}<span class="plus">+</span>
        ${st.pick !== null && solvedThis ? Cards.svg(w, { width: 80 }) : `<div class="card-slot">?</div>`}
      </div>
      <p class="vec-line center">a = ${Cards.vecStr(st.a)}, b = ${Cards.vecStr(st.b)}, c = ${st.pick !== null && solvedThis ? Cards.vecStr(w) : "?"}</p>
      <div class="controls-row center">
        <button class="btn-secondary" onclick="TriplesLab.thirdNext()">New pair</button>
        <span class="muted">Correct so far: <strong>${st.correct}</strong>${st.correct < 2 ? " (get 2 to continue)" : ""}</span>
      </div>
      <div class="feedback" id="fb"></div>
      <div class="deck-grid">${deck}</div>
      ${why}
      <div class="feedback" id="fb-count"></div>`;

    if (st.pick !== null) {
      if (solvedThis) {
        feedback("fb", "good", `<strong>Yes!</strong> ${tripleTable(st.a, st.b, w)}`);
      } else {
        const rows = Cards.explainTriple(st.a, st.b, st.pick).filter((r) => !r.ok);
        feedback("fb", "bad", `Not quite: ${rows.map((r) => `<strong>${r.name.toLowerCase()}</strong> would be ${r.verdict}`).join("; ")}.`);
      }
    }
    if (chainDone("count")) {
      feedback("fb-count", "good", "<strong>81 cards, 1,080 triples, 40 through each card.</strong> Next question: if you deal 12 random cards, how many of those triples do you expect to see?");
      complete("third");
    }
  }
  function thirdPick(c) {
    const st = S.third;
    const right = c === TriplesMath.third(st.a, st.b);
    if (right && !st.solved) {
      st.correct++;
      st.solved = true;
    }
    st.pick = c;
    if (st.correct >= 2) st.showWhy = true;
    render();
  }
  function thirdNext() {
    Object.assign(S.third, newPair());
    render();
  }

  /* =====================================================================
     LESSON 3 — Which triples to look for (triple types)
     ===================================================================== */
  // Type of a triple = how many features are "all different" (1–4).
  const tripleType = (t) => {
    const v = t.map(TriplesMath.vec);
    let k = 0;
    for (let f = 0; f < 4; f++) if (new Set(v.map((x) => x[f])).size === 3) k++;
    return k;
  };
  // A random triple of a given type: a, a + s, a + 2s where the step s has exactly d nonzero coordinates.
  function exampleOfType(d) {
    const a = TriplesMath.vec(Math.floor(Math.random() * 81));
    const coords = TriplesMath.deal(d, [0, 1, 2, 3]);
    const step = [0, 0, 0, 0];
    coords.forEach((k) => (step[k] = 1 + Math.floor(Math.random() * 2)));
    return [0, 1, 2].map((m) => TriplesMath.idx(a.map((x, k) => (x + m * step[k]) % 3)));
  }
  const TYPE_SHARE = [0, 0.1, 0.3, 0.4, 0.2]; // C(4,d)·2^d / 80
  function initTypes() {
    S.types = { examples: [1, 2, 3, 4].map(exampleOfType), zero: null, guess: null, sim: null };
  }
  const TYPE_STEPS = [
    {
      id: "one",
      q: "Fix one card A. How many of the other cards differ from A in <em>exactly one</em> feature (and agree with it in the other three)?",
      ans: 8,
      integer: true,
      hint: "Choose which feature is different (how many ways?), then choose its new version (how many versions are left?).",
      explain: "Choose the feature that changes (4 ways) and one of its 2 other versions (2 ways): <strong>4 × 2 = 8</strong> cards.",
    },
    {
      id: "two",
      q: "How many cards differ from A in <em>exactly two</em> features?",
      ans: 24,
      integer: true,
      hint: "First choose which 2 of the 4 features change: how many pairs of features are there? Then each changed feature has 2 other versions.",
      explain: "C(4, 2) = 6 ways to pick the two features, and 2 × 2 = 4 ways to change them: <strong>6 × 4 = 24</strong> cards.",
    },
    {
      id: "three",
      q: "How many cards differ from A in <em>exactly three</em> features?",
      ans: 32,
      integer: true,
      hint: "Same idea: choose which 3 of the 4 features change, then a new version for each of them.",
      explain: "C(4, 3) = 4 ways to pick the features, and 2 × 2 × 2 = 8 ways to change them: <strong>4 × 8 = 32</strong> cards.",
    },
    {
      id: "four",
      q: "How many cards differ from A in <em>all four</em> features?",
      ans: 16,
      integer: true,
      hint: "There's only one way to choose the features (all of them). How many ways are there to change each one?",
      explain: "Every feature changes, each to one of its 2 other versions: <strong>2 × 2 × 2 × 2 = 16</strong> cards.",
    },
    {
      id: "k",
      q: "Spot the pattern. How many cards differ from A in exactly <strong>k</strong> features? Answer with a formula in k.",
      fn: ({ k }) => MathInput.choose(4, k) * 2 ** k,
      samples: [0, 1, 2, 3, 4].map((k) => ({ k })),
      previewAt: 2,
      placeholder: "formula in k, e.g. 4Ck",
      help: "Answer with a formula in k: <code>4Ck</code> or <code>C(4, k)</code> for “4 choose k”, <code>2^k</code>, and products like <code>3*k</code>. The preview shows its value at k = 2.",
      hint: "Each answer so far was (ways to choose which features change) × (ways to change each of them). Write both parts in terms of k.",
      explain: `<strong>C(4, k) × 2<sup>k</sup></strong>: choose which k features change, then one of 2 new versions for each.
        <br>It works for k = 0 too: C(4, 0) × 2⁰ = 1, the card A itself. That's the first question again: no <em>other</em> card agrees with A in every feature.
        <br>Check: 1 + 8 + 24 + 32 + 16 = 81, the whole deck.`,
    },
    {
      id: "same",
      q: "Card B differs from A in exactly 3 features. In how many features are the three cards of the triple A, B, C “all different”?",
      ans: 3,
      integer: true,
      hint: "Where A and B agree, what must C do? Where they differ, what must C do?",
      explain: "Where A and B agree, C agrees too (all the same). Where they differ, C takes the remaining version (all different). So <strong>the type of the triple is just the number of features in which A and B differ.</strong>",
    },
    {
      id: "p3",
      q: "Pick a random triple. What's the probability that exactly 3 of its features are “all different”?",
      ans: 32 / 80,
      hint: "Look at a random triple from the point of view of one of its cards, A. Its partner B is equally likely to be any of the other 80 cards. How many of those make the triple have 3 different features?",
      explain: "The partner B is equally likely to be any of the 80 other cards, and 32 of them differ from A in exactly 3 features: <strong>32/80 = 40%</strong>.",
    },
    {
      id: "color",
      q: "Many players scan for triples with <em>all the same color</em> first. What fraction of all triples have the same color?",
      ans: 26 / 80,
      hint: "Again look from card A: the triple has one color exactly when B has A's color. How many of the other 80 cards share A's color?",
      explain: "27 cards have A's color, so 26 others do: <strong>26/80 = 32.5%</strong>. Scanning only same-color triples misses about two out of every three triples.",
    },
  ];
  function typeBars(sim) {
    const width = 560, height = 220, pad = { l: 44, r: 10, t: 14, b: 40 };
    const W = width - pad.l - pad.r, H = height - pad.t - pad.b;
    const Y = (p) => pad.t + H - (p / 0.5) * H;
    let g = "";
    for (const p of [0, 0.1, 0.2, 0.3, 0.4, 0.5]) g += `<line x1="${pad.l}" x2="${pad.l + W}" y1="${Y(p)}" y2="${Y(p)}" class="grid" /><text x="${pad.l - 6}" y="${Y(p) + 4}" class="tick" text-anchor="end">${p * 100}%</text>`;
    const bw = W / 4;
    for (let d = 1; d <= 4; d++) {
      const x = pad.l + (d - 1) * bw;
      const ex = TYPE_SHARE[d];
      g += `<rect x="${x + 10}" y="${Y(ex)}" width="${bw / 2 - 12}" height="${Y(0) - Y(ex)}" rx="3" fill="#93c5fd"><title>exact ${pct(ex)}</title></rect>
        <text x="${x + 10 + (bw / 2 - 12) / 2}" y="${Y(ex) - 4}" class="bar-label" text-anchor="middle">${Math.round(ex * 100)}%</text>`;
      if (sim) {
        const sp = sim[d];
        g += `<rect x="${x + bw / 2 + 2}" y="${Y(sp)}" width="${bw / 2 - 12}" height="${Y(0) - Y(sp)}" rx="3" fill="#f97316"><title>simulated ${pct(sp)}</title></rect>
          <text x="${x + bw / 2 + 2 + (bw / 2 - 12) / 2}" y="${Y(sp) - 4}" class="bar-label" text-anchor="middle">${(sp * 100).toFixed(1)}%</text>`;
      }
      g += `<text x="${x + bw / 2}" y="${pad.t + H + 16}" class="tick" text-anchor="middle">${d} different</text>`;
    }
    return `<div class="chart"><svg viewBox="0 0 ${width} ${height}" class="chart-svg">${g}
      <line x1="${pad.l}" x2="${pad.l + W}" y1="${Y(0)}" y2="${Y(0)}" class="axis" />
      <text x="${pad.l + W / 2}" y="${height - 4}" class="axis-label" text-anchor="middle">number of “all different” features in the triple</text></svg>
      <div class="chart-legend"><span class="legend-key"><span class="key-swatch dots" style="--c:#93c5fd"></span>exact share</span>
      ${sim ? `<span class="legend-key"><span class="key-swatch dots" style="--c:#f97316"></span>share of triples on 5,000 random boards</span>` : ""}</div></div>`;
  }
  function renderTypes(el) {
    const st = S.types;
    CHAIN_STEPS.types = TYPE_STEPS;
    const chainOk = chainDone("types");
    const examples = st.examples
      .map(
        (t, k) => `<div class="type-example">
          <div class="type-label">${k + 1} feature${k ? "s" : ""} all different</div>
          <div class="mini-cards">${t.map((c) => Cards.svg(c, { width: 40 })).join("")}</div>
          <div class="muted small-note">${Cards.explainTriple(...t).filter((r) => r.verdict === "all different").map((r) => r.name.toLowerCase()).join(", ")} ${k ? "differ" : "differs"}</div>
        </div>`
      )
      .join("");
    const zeroOpts = [
      { id: "same", label: "All four features the same would mean three copies of one card, and every card appears only once.", ok: true },
      { id: "rule", label: "The rules forbid it.", ok: false },
      { id: "rare", label: "It's possible, just very rare.", ok: false },
    ];
    const guessOpts = [1, 2, 3, 4];
    const shareRows = [1, 2, 3, 4]
      .map((d) => {
        const partners = MathInput.choose(4, d) * 2 ** d;
        return `<tr><td>${d}</td><td>C(4, ${d}) × 2${["", "¹", "²", "³", "⁴"][d]} = ${partners}</td><td>${(81 * partners) / 6}</td><td><strong>${partners}/80 = ${Math.round((100 * partners) / 80)}%</strong></td></tr>`;
      })
      .join("");

    el.innerHTML = `
      <h2>3. Which Triples to Look For</h2>
      <p>Not all triples look alike. Sort them by <strong>how many features are “all different”</strong>; the rest are “all the same”. Here is one triple of each kind:</p>
      <div class="type-row">${examples}</div>
      <div class="controls-row"><button class="btn-secondary" onclick="TriplesLab.typesExamples()">New examples</button></div>
      <div class="subcard">
        <h3>Why is there no triple with 0 features “all different”?</h3>
        ${zeroOpts.map((o) => `<button class="choice-btn ${st.zero === o.id ? (o.ok ? "verdict-good" : "verdict-bad") : ""}" onclick="TriplesLab.typesZero('${o.id}')">${o.label}</button>`).join("")}
        ${st.zero ? `<div class="feedback show ${st.zero === "same" ? "good" : "bad"}">${st.zero === "same" ? "Right. The four features describe the card completely, so “all the same in every feature” means the same card." : "Think about what “all the same in every feature” says about the three cards."}</div>` : ""}
      </div>
      ${
        st.zero === "same"
          ? `<div class="subcard">
              <h3>Predict: which kind of triple is the most common?</h3>
              <div class="controls-row">${guessOpts
                .map((d) => `<button class="choice-btn inline ${st.guess === d ? (chainOk ? (d === 3 ? "verdict-good" : "verdict-bad") : "picked") : ""}" onclick="TriplesLab.typesGuess(${d})">${d} different</button>`)
                .join("")}</div>
            </div>`
          : ""
      }
      ${
        st.guess
          ? `<div class="subcard">
              <h3>Work it out</h3>
              ${renderChain("types", TYPE_STEPS)}
            </div>`
          : ""
      }
      ${
        chainOk
          ? `<div class="subcard">
              <h3>All four kinds</h3>
              <div class="table-scroll"><table class="coord-table">
                <tr><th>Features all different</th><th>Partners of a card</th><th>Triples in the deck</th><th>Probability</th></tr>${shareRows}
                <tr><td>total</td><td>80</td><td>1,080</td><td>100%</td></tr></table></div>
              <p class="muted">Triples in the deck = 81 × partners / 6: each triple has 3 cards, and each card in it has 2 partners.</p>
              <p>${st.guess === 3 ? "Your prediction was right: " : `You predicted ${st.guess}, but `}<strong>3 different features is the most common kind (40%)</strong>, and triples with 3 or 4 different features make up 60% of all triples.</p>
              ${typeBars(st.sim)}
              <button class="btn-secondary" onclick="TriplesLab.typesSim()">${st.sim ? "Simulate again" : "Check on 5,000 random 12-card boards"}</button>
              ${vecView(`<p>In vectors, a triple is a, a + s, a + 2s with a step s ≠ 0 (Lesson 2). The features that are “all different” are exactly the coordinates where <strong>s is not 0</strong>.
                So the type of a triple is the number of nonzero coordinates of its step, and the count above is the number of steps with exactly d nonzero coordinates:
                pick the d coordinates (C(4, d) ways) and give each a nonzero value, 1 or 2 (2<sup>d</sup> ways).</p>`)}
            </div>
            <div class="subcard strategy">
              <h3>A strategy</h3>
              <ul class="tight">
                <li>Our eyes are drawn to cards that look alike, but the “mostly the same” triples (1 or 2 different features) are only 40% of all triples. <strong>Don't only look for look-alikes.</strong></li>
                <li>Scanning one color at a time finds just 32.5% of the triples.</li>
                <li>A method that works for every kind: <strong>pick two cards, name the third card (Lesson 2), and look for it.</strong> A 12-card board has 66 pairs, but you'll usually find a triple long before checking them all.</li>
              </ul>
              <p class="muted">Try it in Lesson 8: the game keeps track of which kinds of triples you find.</p>
            </div>`
          : ""
      }`;
    if (chainOk) complete("types");
  }
  function typesSim() {
    const by = [0, 0, 0, 0, 0];
    let total = 0;
    const deck = TriplesMath.fullDeck();
    for (let t = 0; t < 5000; t++) for (const tr of TriplesMath.findTriples(TriplesMath.deal(12, deck))) {
      by[tripleType(tr)]++;
      total++;
    }
    S.types.sim = by.map((x) => x / total);
    render();
  }

  /* =====================================================================
     LESSON 4 — Expected number of triples
     ===================================================================== */
  function initExpect() {
    S.expect = { guess: "", guessed: false, board: null, sims: [], mc: null, mcRunning: false, showWhyLinear: false };
  }
  const EXPECT_STEPS = [
    {
      id: "groups",
      q: "How many different groups of 3 cards can you pick from the 12 cards on the board?",
      ans: 220,
      integer: true,
      hint: "Pick a first, second and third card in order: 12 × 11 × 10 ways. How many different orders does one group of 3 cards appear in?",
      explain: `In order, there are 12 × 11 × 10 = 1,320 picks. Each group of 3 cards shows up in 3! = 3 × 2 × 1 = 6 different orders,
        so there are <strong>1,320 / 6 = 220 groups</strong>. This is C(12, 3), “12 choose 3”. You can type it as <code>12C3</code>.`,
    },
    {
      id: "p",
      q: "Take one particular group of 3 cards on a random board. What's the probability that it is a triple?",
      ans: 1 / 79,
      hint: "Think of the three cards as dealt one after another. The first two can be anything. The third card is equally likely to be any card that's left. How many cards are left, and how many of them complete the first two?",
      explain: `Whatever the first two cards are, exactly <strong>one</strong> card completes them (Lesson 2). The third card is equally likely to be
        any of the 81 − 2 = 79 cards that are left. So the probability is <strong>1/79 ≈ 1.3%</strong>.
        <br><span class="vec-inline">𝔽₃⁴: given vectors a and b, the third vector must be exactly −(a + b) mod 3, one specific vector out of the 79 left.</span>`,
    },
    {
      id: "e",
      q: "So, on average, how many triples does a 12-card board contain?",
      ans: TriplesMath.expectedTriples(12),
      hint: "The number of triples on a board adds up one point for each of the 220 groups that happens to be a triple. On average, how much does each group add?",
      explain: `<strong>220 × 1/79 = 220/79 ≈ 2.78.</strong> Each of the 220 groups adds 1 if it's a triple and 0 if not, and on average it adds 1/79.
        The average of a sum is the sum of the averages. This is <strong>linearity of expectation</strong>.`,
    },
  ];
  function renderExpect(el) {
    const st = S.expect;
    const exact = TriplesMath.expectedTriples(12);
    const mean = st.sims.length ? st.sims.reduce((a, b) => a + b, 0) / st.sims.length : null;
    CHAIN_STEPS.expect = EXPECT_STEPS;
    const derived = chainDone("expect");
    const boardHtml = st.board
      ? (() => {
          const tr = TriplesMath.findTriples(st.board);
          const inTriple = new Set(tr.flat());
          return `<div class="board small">${st.board.map((c) => cardBtn(c, { width: 44, cls: inTriple.has(c) ? "in-found" : "" })).join("")}</div>
            <p class="muted">This board has <strong>${tr.length}</strong> triple${tr.length === 1 ? "" : "s"}.</p>`;
        })()
      : "";

    const mcSeries = st.mc ? st.mc.map((m) => [m.n, m.mean]) : [];
    const ns = Array.from({ length: 19 }, (_, k) => k + 3);

    el.innerHTML = `
      <h2>4. Expected Number of Triples</h2>
      <p>Deal 12 random cards. <strong>On average, how many triples do you think they contain?</strong> Just guess.</p>
      <div class="controls-row">
        ${MathInput.field({ id: "guess", value: st.guess, placeholder: "your guess", width: 120, disabled: st.guessed })}
        <button class="btn-primary" onclick="TriplesLab.lockGuess()" ${st.guessed ? "disabled" : ""}>Lock in guess</button>
      </div>
      ${
        st.guessed
          ? `<div class="two-col">
              <div class="subcard">
                <h3>Experiment</h3>
                <div class="controls-row">
                  <button class="btn-secondary" onclick="TriplesLab.expectDeal(1)">Deal one board</button>
                  <button class="btn-secondary" onclick="TriplesLab.expectDeal(1000)">Deal 1,000 boards</button>
                </div>
                ${boardHtml}
                <div class="stat-row"><span>Boards dealt</span><strong>${st.sims.length.toLocaleString()}</strong></div>
                <div class="stat-row"><span>Average number of triples</span><strong>${mean === null ? "—" : fmt(mean, 3)}</strong></div>
                <div class="stat-row"><span>Your guess</span><strong>${st.guess}</strong></div>
              </div>
              <div class="subcard">
                <h3>Now work it out exactly</h3>
                <p class="muted">The trick: don't try to count the triples on a whole board at once. Look at the groups of 3 cards one at a time.</p>
                ${renderChain("expect", EXPECT_STEPS)}
              </div>
            </div>`
          : ""
      }
      ${
        derived
          ? `<div class="subcard">
              <h3>Why can we just add up the averages? Linearity of expectation</h3>
              <p>The step you just used has a name: <strong>linearity of expectation</strong>. The expected value (the long-run average) of a sum is the sum of the expected values:</p>
              <p class="formula">E[X₁ + X₂ + … + Xₘ] = E[X₁] + E[X₂] + … + E[Xₘ]</p>
              <p>Here X₁, …, X₂₂₀ are the 220 groups: Xᵢ is 1 if group i is a triple and 0 if not, so E[Xᵢ] = 1/79, and their sum is the number of triples on the board.</p>
              <p>The 220 groups are <em>not</em> independent: they share cards, and if one group is a triple, that changes the odds for its neighbors. Surprisingly, it doesn't matter.
                Linearity of expectation is true regardless of dependence or independence.</p>
              <h3>For every board size</h3>
              <p>The same argument works for any number of cards n: there are C(n, 3) groups, each a triple with probability 1/79, so</p>
              <p class="formula">average number of triples among n cards = C(n, 3) / 79</p>
              <p class="muted">The curve below is this formula. The dots are simulations.</p>
              ${lineChart({
                xs: ns,
                series: [
                  { kind: "line", color: "#2563eb", label: "exact C(n,3)/79", points: ns.map((n) => [n, TriplesMath.expectedTriples(n)]) },
                  { kind: "dots", color: "#ea580c", label: "simulated average", points: mcSeries },
                ],
                yMax: 17,
                xLabel: "number of cards n",
                yLabel: "triples",
              })}
              <button class="btn-secondary" onclick="TriplesLab.runExpectMC()" ${st.mcRunning ? "disabled" : ""}>${st.mcRunning ? "Simulating…" : st.mc ? "Simulate again" : "Simulate 2,000 boards for each n"}</button>
            </div>`
          : ""
      }
      <div class="feedback" id="fb-ex"></div>`;
    if (derived) {
      feedback("fb-ex", "good", `<strong>220 / 79 ≈ ${fmt(exact, 2)}.</strong> Compare that with your guess (${st.guess}) and with the experiment.`);
      complete("expect");
    }
  }
  function lockGuess() {
    const raw = $("guess").value;
    const r = MathInput.evaluate(raw);
    if (!r.ok || !Number.isFinite(r.value)) {
      $("guess-preview").innerHTML = `<span class="math-err">type a number first</span>`;
      return;
    }
    S.expect.guess = MathInput.show(r.value);
    S.expect.guessed = true;
    render();
  }
  function expectDeal(k) {
    for (let i = 0; i < k; i++) {
      const b = TriplesMath.deal(12, TriplesMath.fullDeck());
      S.expect.sims.push(TriplesMath.countTriples(b));
      if (i === k - 1) S.expect.board = b;
    }
    render();
  }
  function runExpectMC() {
    const st = S.expect;
    st.mcRunning = true;
    st.mc = [];
    render();
    const ns = Array.from({ length: 19 }, (_, k) => k + 3);
    const deck = TriplesMath.fullDeck();
    (function next(k) {
      if (k >= ns.length) {
        st.mcRunning = false;
        render();
        return;
      }
      st.mc.push({ n: ns[k], ...TriplesMath.simulate(ns[k], 2000, deck) });
      render();
      setTimeout(() => next(k + 1), 0);
    })(0);
  }

  /* =====================================================================
     LESSON 5 — Expectation is not probability
     ===================================================================== */
  function initProb() {
    S.prob = { mcq: null, sim: null, four: null, curve: null, running: false };
  }
  const FOUR_STEPS = [
    {
      id: "p4",
      q: "Deal 4 random cards. What is the exact probability that they contain a triple?",
      ans: 4 / 79,
      hint: "4 cards hold either 0 or 1 triple. When a count can only be 0 or 1, its average equals the probability that it is 1. Use C(n, 3)/79 with n = 4.",
      explain: `The count is 0 or 1, so its average <em>is</em> the probability: <strong>C(4, 3)/79 = 4/79 ≈ 5.1%</strong>.`,
    },
    {
      id: "n9",
      q: "The average number of triples, C(n, 3)/79, is always at least the probability of a triple (see below). What is the smallest number of cards n for which this average is 1 or more, so the bound says nothing?",
      ans: 9,
      integer: true,
      hint: "Try values: C(8, 3) = 56 and C(9, 3) = ? Compare with 79.",
      explain: "C(8, 3) = 56 < 79 but <strong>C(9, 3) = 84 ≥ 79</strong>. From 9 cards on, the average is above 1, and “probability ≤ average” no longer says anything.",
    },
  ];
  function renderProb(el) {
    const st = S.prob;
    CHAIN_STEPS.four = FOUR_STEPS.slice(0, 1);
    CHAIN_STEPS.bound = FOUR_STEPS.slice(1);
    const opts = [
      { id: "never", label: "Never. The average is 2.78, so there's always at least one.", ok: false, why: "An average of 2.78 doesn't rule out zero: lots of boards have 4, 5 or 6 triples, and those pull the average up." },
      { id: "3", label: "About 3% of the time", ok: true, why: "Right: rare, but far from impossible." },
      { id: "15", label: "About 15% of the time", ok: false, why: "Lower than that. Run the simulation and see." },
      { id: "40", label: "About 40% of the time", ok: false, why: "Much lower. Run the simulation and see." },
    ];
    const picked = opts.find((o) => o.id === st.mcq);
    const ns = Array.from({ length: 19 }, (_, k) => k + 3);
    const fourDone = chainDone("four") && chainDone("bound");

    el.innerHTML = `
      <h2>5. Expectation ≠ Probability</h2>
      <p>A 12-card board has <strong>2.78</strong> triples on average. <strong>How often does a 12-card board have no triple at all?</strong></p>
      ${opts
        .map((o) => `<button class="choice-btn ${st.mcq === o.id ? (o.ok ? "verdict-good" : "verdict-bad") : ""}" onclick="TriplesLab.probPick('${o.id}')">${o.label}</button>`)
        .join("")}
      ${picked ? `<div class="feedback show ${picked.ok ? "good" : "bad"}">${picked.why}</div>` : ""}
      ${
        st.mcq
          ? `<div class="subcard">
              <h3>Simulate 20,000 boards of 12 cards</h3>
              <button class="btn-secondary" onclick="TriplesLab.probSim()">${st.sim ? "Run again" : "Run simulation"}</button>
              ${
                st.sim
                  ? `${histogram(st.sim.hist)}
                    <div class="stat-row"><span>Boards with <strong>no</strong> triple</span><strong>${pct(st.sim.pNone)}</strong></div>
                    <div class="stat-row"><span>Average number of triples</span><strong>${fmt(st.sim.mean, 3)} (exact: ${fmt(TriplesMath.expectedTriples(12), 3)})</strong></div>
                    <p class="muted">The average hides a wide spread. It's 2.78 because the boards with many triples balance out the empty ones.
                      So the average tells us how many triples to <em>expect</em>, not how likely it is that there is at least one.</p>`
                  : ""
              }
            </div>`
          : ""
      }
      ${
        st.sim
          ? `<div class="subcard">
              <h3>When the average <em>is</em> the probability</h3>
              <p><strong>Can 4 cards contain two different triples?</strong></p>
              <div class="controls-row">
                <button class="choice-btn inline ${st.four === "yes" ? "verdict-bad" : ""}" onclick="TriplesLab.probFour('yes')">Yes</button>
                <button class="choice-btn inline ${st.four === "no" ? "verdict-good" : ""}" onclick="TriplesLab.probFour('no')">No</button>
              </div>
              ${
                st.four
                  ? `<div class="feedback show ${st.four === "no" ? "good" : "bad"}">${
                      st.four === "no"
                        ? "Right. Two different triples inside 4 cards would have to share 2 cards, and 2 cards have only one possible third card."
                        : "Try it: two different triples among 4 cards would have to share 2 cards… but 2 cards have only one possible third card."
                    }</div>
                    ${st.four === "no" ? vecView(`<p>Two triples {a, b, c} and {a, b, c′} through the same pair would need c ≡ −(a + b) and c′ ≡ −(a + b), so c = c′: they are the same triple.</p>`, { open: false }) : ""}`
                  : ""
              }
              ${st.four === "no" ? renderChain("four", CHAIN_STEPS.four) : ""}
            </div>`
          : ""
      }
      ${
        st.four === "no" && chainState("four").solved.has("p4")
          ? `<div class="subcard">
              <h3>The average is an upper bound on the probability</h3>
              <p>On every board, <strong>number of triples ≥ (1 if there is a triple, 0 if not)</strong>. Average both sides over all boards:</p>
              <p class="formula">P(at least one triple) ≤ average number of triples = C(n, 3)/79</p>
              <p>With 4 cards the two sides are equal. From 5 cards on, two triples can share a card, so a board with several triples adds several to the left side's
                average but only 1 to the probability. The bound starts to overshoot. (This is the <em>union bound</em>.)</p>
              ${renderChain("bound", CHAIN_STEPS.bound)}
              ${lineChart({
                xs: ns,
                series: [
                  { kind: "line", color: "#94a3b8", dash: true, label: "average C(n,3)/79 (capped at 100%)", points: ns.map((n) => [n, Math.min(1, TriplesMath.expectedTriples(n))]) },
                  { kind: "dots", color: "#0d9488", label: "simulated P(at least one triple)", points: st.curve ? st.curve.map((c) => [c.n, 1 - c.pNone]) : [] },
                ],
                yMax: 1,
                xLabel: "number of cards n",
                yLabel: "probability",
                yFmt: (v) => `${Math.round(v * 100)}%`,
              })}
              <button class="btn-secondary" onclick="TriplesLab.probCurve()" ${st.running ? "disabled" : ""}>${st.running ? "Simulating…" : "Simulate P(at least one triple) for n = 3 … 21"}</button>
              ${
                st.curve && st.curve.length === ns.length
                  ? `<p>The true probability climbs toward 100% much more slowly than the average. But does it ever <em>reach</em> 100%?
                      That would mean that some number of cards <em>always</em> contains a triple. Simulation can never prove “always”: it only shows what's likely.
                      The next lesson answers the question by building the biggest triple-free collection we can.</p>`
                  : ""
              }
            </div>`
          : ""
      }`;
    if (fourDone && st.curve && st.curve.length === ns.length) complete("prob");
  }
  function probPick(id) {
    S.prob.mcq = id;
    render();
  }
  function probSim() {
    S.prob.sim = TriplesMath.simulate(12, 20000);
    render();
  }
  function probFour(v) {
    S.prob.four = v;
    render();
  }
  function probCurve() {
    const st = S.prob;
    st.running = true;
    st.curve = [];
    render();
    const ns = Array.from({ length: 19 }, (_, k) => k + 3);
    const deck = TriplesMath.fullDeck();
    (function next(k) {
      if (k >= ns.length) {
        st.running = false;
        render();
        return;
      }
      st.curve.push({ n: ns[k], ...TriplesMath.simulate(ns[k], 3000, deck) });
      render();
      setTimeout(() => next(k + 1), 0);
    })(0);
  }

  /* =====================================================================
     LESSON 6 — Triple-free collections (cap sets)
     ===================================================================== */
  function initCaps() {
    S.caps = { dim: 2, sel: [], solved: new Set(), revealed: false };
  }
  // Show the sub-deck as small 3 × 3 blocks (color across, shape down), one block per fill/count combination.
  function capGroups(dim) {
    const groups = [];
    const outer = dim === 2 ? [[0, 0]] : dim === 3 ? [0, 1, 2].map((f) => [f, 0]) : [0, 1, 2].flatMap((c) => [0, 1, 2].map((f) => [f, c]));
    for (const [f, c] of outer) {
      const cards = [];
      for (let y = 2; y >= 0; y--) for (let x = 0; x < 3; x++) cards.push(TriplesMath.idx([x, y, f, c]));
      groups.push({ label: dim === 2 ? "" : `${Cards.FEATURES[2].values[f]}${dim === 4 ? ", " + Cards.FEATURES[3].values[c] : ""}`, cards });
    }
    return groups;
  }
  const DIM_LABEL = {
    2: "color & shape vary (9 cards)",
    3: "color, shape & fill vary (27 cards)",
    4: "full deck (81 cards)",
  };
  function renderCaps(el) {
    const st = S.caps;
    const target = TriplesMath.MAX_CAP[st.dim];
    const blocked = TriplesMath.blocked(st.sel);
    const deck = TriplesMath.subdeck(st.dim);
    const available = deck.filter((c) => !st.sel.includes(c) && !blocked.has(c));
    const width = st.dim === 4 ? 34 : st.dim === 3 ? 44 : 64;
    const groups = capGroups(st.dim)
      .map(
        (g) => `<div class="cap-group">
          ${g.label ? `<div class="cap-label">${g.label}</div>` : ""}
          <div class="cap-grid">${g.cards
            .map((c) => {
              const isSel = st.sel.includes(c);
              const isBlocked = !isSel && blocked.has(c);
              return cardBtn(c, {
                width,
                cls: `${isSel ? "selected" : ""} ${isBlocked ? "blocked" : ""}`,
                onclick: isBlocked ? "" : `TriplesLab.capClick(${c})`,
                title: isBlocked ? "Blocked: it would complete a triple with two cards you chose" : Cards.describe(c),
              });
            })
            .join("")}</div></div>`
      )
      .join("");

    const success = st.sel.length === target;
    const stuck = !success && available.length === 0 && st.sel.length > 0;
    const dimTabs = [2, 3, 4]
      .map(
        (d) => `<button class="chip ${st.dim === d ? "active" : ""} ${st.solved.has(d) ? "done" : ""}" onclick="TriplesLab.capDim(${d})" ${d > 2 && !st.solved.has(d - 1) ? "disabled" : ""}>
          ${st.solved.has(d) ? "✓ " : ""}${DIM_LABEL[d]}</button>`
      )
      .join("");

    el.innerHTML = `
      <h2>6. Triple-Free Collections</h2>
      <p>Lesson 5 left a question open: is there a number of cards that <em>always</em> contains a triple? Turn it around:
        <strong>what's the largest collection of cards with no triple in it?</strong> If the largest one has m cards, then m cards can avoid triples, but every m + 1 cards contain one.</p>
      <p>Collect cards one by one. Whenever two cards you hold would be completed by a third card, that card gets <span class="blocked-word">blocked</span> (Lesson 2: every pair blocks exactly one card).
        Mathematicians call a triple-free collection a <strong>cap set</strong>.</p>
      <p class="muted">Warm up with smaller decks first: only some features vary, the others are fixed.</p>
      <div class="chip-row">${dimTabs}</div>
      <div class="controls-row">
        <span>Cards collected: <strong>${st.sel.length}</strong> · target <strong>${target}</strong> · still allowed: ${available.length}</span>
        <button class="btn-secondary" onclick="TriplesLab.capUndo()" ${st.sel.length ? "" : "disabled"}>Undo</button>
        <button class="btn-secondary" onclick="TriplesLab.capReset()">Reset</button>
        ${st.dim === 4 && !success ? `<button class="btn-secondary" onclick="TriplesLab.capReveal()">Show me a 20-card collection</button>` : ""}
      </div>
      <div class="cap-board dim${st.dim}">${groups}</div>
      ${vecView(`<p>A cap set is a set of vectors with no three different ones adding up to 0 (mod 3) in every coordinate. Each pair a, b you hold blocks exactly one vector: −(a + b).
        The warm-up decks are the vectors whose last coordinates are fixed at 0, so they behave like 𝔽₃² (9 vectors) and 𝔽₃³ (27 vectors).
        The question “how big can a cap set in 𝔽₃ⁿ be?” is where Lesson 7 picks up.</p>`, { open: false })}
      <div class="feedback" id="fb"></div>
      ${st.solved.has(4) ? capEpilogue() : ""}`;

    if (success) {
      const msgs = {
        2: "<strong>4 cards, no triple, and 4 is the maximum here:</strong> any 5 of these 9 cards contain a triple. Now let a third feature vary: 27 cards, target 9.",
        3: "<strong>9 is the maximum among these 27 cards.</strong> So any 10 of them contain a triple. On to the full deck: 81 cards, target 20.",
        4: `<strong>20 cards, no triple!</strong>${st.revealed ? " (Revealed. Try building one yourself sometime: it's hard.)" : ""} In 1970 Giuseppe Pellegrino proved 20 is the maximum.`,
      };
      feedback("fb", "good", msgs[st.dim]);
      if (!st.solved.has(st.dim)) {
        st.solved.add(st.dim);
        if (st.dim === 4) complete("caps");
        setTimeout(render, 0);
      }
    } else if (stuck) {
      feedback("fb", "warn", `<strong>Stuck at ${st.sel.length}.</strong> Every remaining card is blocked, so this collection can't grow. But it isn't the largest possible (that's ${target}). Undo a few cards and try a different arrangement.`);
    }
  }
  function capEpilogue() {
    return `<div class="subcard">
      <h3>So: is a triple guaranteed?</h3>
      <p>The largest triple-free collection has <strong>20 cards</strong>. So <strong>every 21 cards contain a triple</strong>: P(at least one triple) is exactly 100% for n ≥ 21,
        and below 100% for n ≤ 20 (deal exactly the 20 cards above and there's no triple). Simulation alone could never have told us that.</p>
      <p><strong>An open problem.</strong> Imagine a deck with n features instead of 4. It has 3<sup>n</sup> cards. How large can a triple-free collection be?
        Nobody knows exactly beyond n = 6. Lesson 7 works out what we can say for every n.</p>
    </div>`;
  }
  function capClick(c) {
    const st = S.caps;
    if (st.sel.includes(c)) st.sel = st.sel.filter((x) => x !== c);
    else if (st.sel.length < TriplesMath.MAX_CAP[st.dim]) st.sel.push(c);
    st.revealed = false;
    render();
  }
  function capUndo() {
    S.caps.sel.pop();
    render();
  }
  function capReset() {
    S.caps.sel = [];
    render();
  }
  function capDim(d) {
    S.caps.dim = d;
    S.caps.sel = [];
    render();
  }
  function capReveal() {
    S.caps.sel = [...TriplesMath.CAP20];
    S.caps.revealed = true;
    render();
  }

  /* =====================================================================
     LESSON 7 — Beyond four features: the game in F₃ⁿ
     ===================================================================== */
  const GEN_N = 5;
  const randVec = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 3));
  function newGenPair() {
    let a, b;
    do {
      a = randVec(GEN_N);
      b = randVec(GEN_N);
    } while (a.join() === b.join());
    return { a, b, input: "", result: null, solved: false };
  }
  function initGeneral() {
    S.gen = { ...newGenPair(), correct: 0 };
  }
  const NS = [1, 2, 3, 4, 5, 6].map((n) => ({ n }));
  const MAX_CAPS = { 1: 2, 2: 4, 3: 9, 4: 20, 5: 45, 6: 112 };
  const GEN_STEPS = [
    {
      id: "cards",
      q: "How many cards (vectors) are in the deck with n features?",
      fn: ({ n }) => 3 ** n,
      samples: NS,
      previewAt: 3,
      hint: "With 4 features it was 3 × 3 × 3 × 3. What is it with n features?",
      explain: "Each of the n coordinates is 0, 1 or 2: <strong>3<sup>n</sup></strong> vectors.",
    },
    {
      id: "per",
      q: "How many triples contain one particular card?",
      fn: ({ n }) => (3 ** n - 1) / 2,
      samples: NS,
      previewAt: 3,
      hint: "Your card can be paired with each of the other 3^n − 1 cards. Each triple through your card contains 2 of those partners.",
      explain: "<strong>(3<sup>n</sup> − 1)/2</strong>. For n = 4 that's 80/2 = 40, as in Lesson 2.",
    },
    {
      id: "total",
      q: "How many triples are in the whole deck?",
      fn: ({ n }) => (3 ** n * (3 ** n - 1)) / 6,
      samples: NS,
      previewAt: 3,
      hint: "Every card is in (3^n − 1)/2 triples, and each triple contains 3 cards. Or: choose a pair, C(3^n, 2) ways, and divide by the 3 pairs in each triple.",
      explain: "<strong>3<sup>n</sup>(3<sup>n</sup> − 1)/6</strong>, which is 1,080 for n = 4. In vectors: a start a (3<sup>n</sup> ways) and a step s ≠ 0 (3<sup>n</sup> − 1 ways), and each triple arises 6 times.",
    },
    {
      id: "p",
      q: "Three random cards: what's the probability they form a triple?",
      fn: ({ n }) => 1 / (3 ** n - 2),
      samples: NS.slice(1),
      previewAt: 2,
      hint: "The first two cards are anything. Exactly one card completes them. How many cards could the third card be?",
      explain: "<strong>1/(3<sup>n</sup> − 2)</strong>: the completing card is one of the 3<sup>n</sup> − 2 cards left.",
    },
    {
      id: "expect",
      q: "On average, how many triples are there among k random cards? (Your answer can use both n and k.)",
      fn: ({ n, k }) => MathInput.choose(k, 3) / (3 ** n - 2),
      samples: [
        { n: 4, k: 12 },
        { n: 2, k: 5 },
        { n: 3, k: 7 },
        { n: 5, k: 20 },
        { n: 6, k: 9 },
        { n: 3, k: 27 },
      ],
      previewAt: 0,
      hint: "Linearity of expectation, as in Lesson 4: how many groups of 3 cards are there among k cards, and how likely is each to be a triple?",
      explain: "<strong>C(k, 3)/(3<sup>n</sup> − 2)</strong>. For n = 4 and k = 12: 220/79.",
    },
    {
      id: "types",
      q: "Fix one card. How many cards differ from it in exactly d of the n features? (Use n and d.)",
      fn: ({ n, d }) => MathInput.choose(n, d) * 2 ** d,
      samples: [
        { n: 4, d: 3 },
        { n: 4, d: 1 },
        { n: 5, d: 2 },
        { n: 6, d: 6 },
        { n: 3, d: 0 },
        { n: 7, d: 4 },
      ],
      previewAt: 0,
      hint: "Choose which d features change, then a new version for each of them. With n = 4 and d = 3 the answer was 32.",
      explain: `<strong>C(n, d) × 2<sup>d</sup></strong>. So a random triple has exactly d “all different” features with probability C(n, d) 2<sup>d</sup>/(3<sup>n</sup> − 1) (Lesson 3).
        That's almost the same as each feature being “all different” on its own with probability 2/3. So a typical triple has about <strong>2n/3</strong> different features:
        with many features, look-alike triples become very rare.`,
    },
    {
      id: "cap",
      q: "Take only the cards whose coordinates are all 0 or 1 (no 2 anywhere). How many cards is that? (They contain no triple. See why below.)",
      fn: ({ n }) => 2 ** n,
      samples: NS,
      previewAt: 3,
      hint: "Each coordinate now has only 2 choices.",
      explain: `<strong>2<sup>n</sup></strong> cards. They are triple-free: in each coordinate only two values, 0 and 1, appear, so three cards can't be “all different” there.
        They'd have to be “all the same” in every coordinate, which means the same card. So the largest triple-free collection has <em>at least</em> 2<sup>n</sup> cards.`,
    },
  ];
  function parseVec(raw) {
    const digits = String(raw).replace(/[^0-9]/g, "");
    return digits.split("").map(Number);
  }
  function renderGeneral(el) {
    const st = S.gen;
    CHAIN_STEPS.gen = GEN_STEPS;
    const c = st.a.map((x, k) => (6 - x - st.b[k]) % 3);
    const fmtV = (v) => `(${v.join(", ")})`;
    const chainOk = chainDone("gen");
    let result = "";
    if (st.result === "ok") result = `<div class="feedback show good"><strong>Yes!</strong> ${fmtV(c)}. Check: every coordinate of a + b + c is a multiple of 3.</div>`;
    else if (st.result === "len") result = `<div class="feedback show warn">Type ${GEN_N} numbers, each 0, 1 or 2, for example <code>0 2 1 1 0</code>.</div>`;
    else if (st.result === "bad") {
      const got = parseVec(st.input);
      const wrongAt = got.map((x, k) => (x !== c[k] ? k + 1 : null)).filter(Boolean);
      result = `<div class="feedback show bad">Coordinate${wrongAt.length > 1 ? "s" : ""} ${wrongAt.join(", ")} ${wrongAt.length > 1 ? "are" : "is"} off.
        In each coordinate: if a and b are equal, c is the same number; if they differ, c is the third number. (Equivalently, a + b + c must be 0, 3 or 6.)</div>`;
    }
    const tableRows = [1, 2, 3, 4, 5, 6]
      .map((n) => {
        const N = 3 ** n;
        return `<tr><td>${n}</td><td>${N.toLocaleString()}</td><td>${((N * (N - 1)) / 6).toLocaleString()}</td><td>${(N - 1) / 2}</td>
          <td>1/${N - 2}</td><td>${2 ** n}</td><td><strong>${MAX_CAPS[n]}</strong></td><td>${(2.756 ** n).toFixed(0)}</td><td>${pct(MAX_CAPS[n] / N)}</td></tr>`;
      })
      .join("");

    el.innerHTML = `
      <h2>7. Beyond Four Features</h2>
      <p>With pictures, we run out of features at 4: there's no obvious fifth thing to draw. With vectors there's no limit. A deck with <strong>n features</strong> is
        <strong>𝔽₃ⁿ</strong>, the set of all lists of n numbers from {0, 1, 2}, and three vectors form a triple when, in every coordinate, they're all equal or all different.
        As in Lesson 2, that's the same as <strong>a + b + c ≡ 0 (mod 3)</strong> in every coordinate.</p>
      <div class="subcard">
        <h3>Complete the triple in 𝔽₃⁵</h3>
        <p>No pictures this time, just vectors with 5 coordinates.</p>
        <p class="vec-big">a = ${fmtV(st.a)}<br>b = ${fmtV(st.b)}<br>c = ?</p>
        <div class="controls-row">
          <input id="gen-vec" type="text" class="vec-input" value="${st.input.replace(/"/g, "&quot;")}" placeholder="e.g. 0 2 1 1 0" autocomplete="off"
            oninput="TriplesLab.genType(this.value)" onkeydown="if (event.key === 'Enter') TriplesLab.genCheck()" />
          <button class="btn-primary" onclick="TriplesLab.genCheck()">Check</button>
          <button class="btn-secondary" onclick="TriplesLab.genNext()">New pair</button>
          <span class="muted">Correct: <strong>${st.correct}</strong></span>
        </div>
        ${result}
      </div>
      ${
        st.correct >= 1
          ? `<div class="subcard">
              <h3>The same questions, for every n</h3>
              <p class="muted">Answer with a formula in n. It's checked at several values of n, so it has to work for all of them, not just n = 4.</p>
              ${renderChain("gen", GEN_STEPS)}
            </div>`
          : ""
      }
      ${
        chainOk
          ? `<div class="subcard">
              <h3>The numbers, side by side</h3>
              <div class="table-scroll"><table class="coord-table">
                <tr><th>n</th><th>cards 3<sup>n</sup></th><th>triples</th><th>per card</th><th>P(3 cards form a triple)</th><th>2<sup>n</sup> cap</th><th>largest cap</th><th>≈ 2.756<sup>n</sup></th><th>largest cap / deck</th></tr>
                ${tableRows}</table></div>
              <p>The <strong>largest cap</strong> column is known only up to n = 6. Your 2<sup>n</sup> construction is a lower bound. In 2016 Ellenberg and Gijswijt proved an upper bound of roughly 2.756<sup>n</sup>.
                Since 2.756 &lt; 3, the last column shrinks toward 0: in a big enough deck, <strong>a tiny fraction of the cards already guarantees a triple</strong>.
                The best constructions known grow like about 2.22<sup>n</sup>. Where exactly between 2.22 and 2.756 the truth lies is an open problem.</p>
              <p class="muted">The 2.756<sup>n</sup> column is the shape of the bound, not an exact count. For n ≤ 6 the true maximum is well below it.</p>
            </div>`
          : ""
      }`;
    if (chainOk) complete("general");
  }
  function genCheck() {
    const st = S.gen;
    const got = parseVec(st.input);
    const c = st.a.map((x, k) => (6 - x - st.b[k]) % 3);
    if (got.length !== GEN_N || got.some((x) => x > 2)) st.result = "len";
    else if (got.join() === c.join()) {
      if (!st.solved) st.correct++;
      st.solved = true;
      st.result = "ok";
    } else st.result = "bad";
    render();
  }

  /* =====================================================================
     LESSON 8 — Play the game, or explore
     ===================================================================== */
  const GAME_MODES = {
    full: { label: "Full deck (81 cards)", dim: 4, start: 12 },
    beginner: { label: "Beginner (27 cards, one symbol each)", dim: 3, start: 9 },
  };
  function loadBest() {
    try {
      return JSON.parse(localStorage.getItem("tripleslab-best") || "{}");
    } catch {
      return {};
    }
  }
  function saveBest(best) {
    try {
      localStorage.setItem("tripleslab-best", JSON.stringify(best));
    } catch {
      /* storage unavailable: best times just aren't remembered */
    }
  }
  function newGame(modeKey = (S.game && S.game.mode) || "full") {
    const mode = GAME_MODES[modeKey];
    const deck = TriplesMath.deal(3 ** mode.dim, TriplesMath.subdeck(mode.dim)); // a shuffled copy
    S.game = {
      mode: modeKey,
      deck: deck.slice(mode.start),
      board: deck.slice(0, mode.start),
      sel: [],
      found: 0,
      mistakes: 0,
      hints: 0,
      hintCards: [],
      emptyCalls: 0,
      types: [0, 0, 0, 0, 0], // triples found, by number of "all different" features
      showCount: false,
      start: Date.now(),
      end: null,
      msg: null,
      lastFound: null,
    };
  }
  function initPlay() {
    S.playTab = "play";
    newGame("full");
    S.sand = { n: 12, dim: 4, board: TriplesMath.deal(12, TriplesMath.subdeck(4)), highlight: true, sim: null };
  }
  const elapsed = (g) => Math.floor(((g.end || Date.now()) - g.start) / 1000);
  const clock = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  function renderPlay(el) {
    const tabs = `<div class="chip-row">
      <button class="chip ${S.playTab === "play" ? "active" : ""}" onclick="TriplesLab.playTab('play')">Play the game</button>
      <button class="chip ${S.playTab === "explore" ? "active" : ""}" onclick="TriplesLab.playTab('explore')">Explore boards</button>
    </div>`;
    el.innerHTML = `<h2>8. Play &amp; Explore</h2>${tabs}<div id="play-body"></div>`;
    if (S.playTab === "play") renderGame($("play-body"));
    else renderSandbox($("play-body"));
    complete("play");
  }

  function renderGame(el) {
    const g = S.game;
    const mode = GAME_MODES[g.mode];
    const triples = TriplesMath.findTriples(g.board);
    const n = g.board.length;
    const cols = Math.ceil(n / 3);
    const width = cols <= 4 ? 76 : cols <= 5 ? 66 : 56;
    const cards = g.board
      .map((c) =>
        cardBtn(c, {
          width,
          cls: `${g.sel.includes(c) ? "selected" : ""} ${g.hintCards.includes(c) ? "hinted" : ""}`,
          onclick: g.end ? "" : `TriplesLab.gameClick(${c})`,
        })
      )
      .join("");
    const best = loadBest()[g.mode];
    const D = 3 ** mode.dim;
    const maxCap = TriplesMath.MAX_CAP[mode.dim];

    el.innerHTML = `
      <p>Find triples as fast as you can. Every triple you find is replaced from the deck. If you're sure the board has <em>no</em> triple, say so and 3 more cards are dealt.
        The game ends when the deck is empty and no triple is left.</p>
      <div class="controls-row">
        <label class="muted">Deck
          <select onchange="TriplesLab.gameMode(this.value)">${Object.entries(GAME_MODES)
            .map(([k, m]) => `<option value="${k}" ${k === g.mode ? "selected" : ""}>${m.label}</option>`)
            .join("")}</select>
        </label>
        <button class="btn-secondary" onclick="TriplesLab.gameNew()">New game</button>
      </div>
      <div class="lesson-grid game-grid">
        <div>
          <div class="game-board" style="--cols:${cols}">${cards}</div>
          ${
            g.end
              ? ""
              : `<div class="controls-row">
                  <button class="btn-primary" onclick="TriplesLab.gameNoTriple()">No triple here: deal 3 more</button>
                  <button class="btn-secondary" onclick="TriplesLab.gameHint()">Hint</button>
                  <label class="check muted"><input type="checkbox" ${g.showCount ? "checked" : ""} onchange="TriplesLab.gameShowCount(this.checked)" /> show how many triples are on the board</label>
                </div>`
          }
          <div class="feedback ${g.msg ? `show ${g.msg.kind}` : ""}" id="fb-game">${g.msg ? g.msg.html : ""}</div>
        </div>
        <div class="side-panel">
          <div class="stat-row"><span>Time</span><strong id="game-clock">${clock(elapsed(g))}</strong></div>
          <div class="stat-row"><span>Triples found</span><strong>${g.found}</strong></div>
          <div class="stat-row"><span>Cards left in the deck</span><strong>${g.deck.length}</strong></div>
          <div class="stat-row"><span>Mistakes · hints</span><strong>${g.mistakes} · ${g.hints}</strong></div>
          ${g.showCount ? `<div class="stat-row"><span>Triples on the board</span><strong>${triples.length}</strong></div>` : ""}
          ${best ? `<div class="stat-row"><span>Your best time</span><strong>${clock(best)}</strong></div>` : ""}
          <h3 class="math-corner-title">The math on this board</h3>
          <p class="muted">${n} cards. A random board this size has <strong>C(${n}, 3)/${D - 2} ≈ ${fmt(TriplesMath.expectedTriples(n, D), 2)}</strong> triples on average (Lesson 4).</p>
          <p class="muted">${
            n > maxCap
              ? `<strong>${n} cards &gt; ${maxCap}</strong>, the largest triple-free collection in this deck, so a triple is <strong>guaranteed</strong> (Lesson 6).`
              : `A triple is guaranteed only once there are more than ${maxCap} cards (Lesson 6).`
          }</p>
          ${typeStats(g)}
          ${g.lastFound ? `<p class="muted">Last triple:</p><div class="mini-cards">${g.lastFound.map((c) => Cards.svg(c, { width: 34 })).join("")}</div>` : ""}
        </div>
      </div>`;
  }
  // Which kinds of triples the player found, next to how common each kind is in this deck (Lesson 3).
  function typeStats(g) {
    const D = GAME_MODES[g.mode].dim;
    if (!g.found) return `<p class="muted">The panel will sort the triples you find by how many features are “all different” (Lesson 3).</p>`;
    const rows = Array.from({ length: D }, (_, k) => k + 1)
      .map((d) => {
        const share = (MathInput.choose(D, d) * 2 ** d) / (3 ** D - 1);
        return `<tr><td>${d} different</td><td>${g.types[d]}</td><td>${pct(g.types[d] / g.found)}</td><td class="muted">${pct(share)}</td></tr>`;
      })
      .join("");
    return `<h3 class="math-corner-title">Your triples by kind</h3>
      <table class="feature-table type-table"><tr><td></td><td>found</td><td>yours</td><td class="muted">all triples</td></tr>${rows}</table>`;
  }
  function gameMessage(kind, html) {
    S.game.msg = { kind, html };
  }
  function gameClick(c) {
    const g = S.game;
    if (g.end) return;
    if (g.sel.includes(c)) g.sel = g.sel.filter((x) => x !== c);
    else if (g.sel.length < 3) g.sel.push(c);
    if (g.sel.length === 3) {
      const [a, b, d] = g.sel;
      if (TriplesMath.isTriple(a, b, d)) {
        g.found++;
        g.types[tripleType([a, b, d])]++;
        g.lastFound = [a, b, d];
        g.hintCards = [];
        const start = GAME_MODES[g.mode].start;
        // Replace in place while the board is at its normal size; otherwise shrink it back.
        g.board = g.board.flatMap((x) => {
          if (!g.sel.includes(x)) return [x];
          if (g.board.length <= start && g.deck.length) return [g.deck.shift()];
          return [];
        });
        gameMessage("good", `<strong>Triple!</strong> That's ${g.found}.`);
        g.sel = [];
        checkGameOver();
      } else {
        g.mistakes++;
        const bad = Cards.explainTriple(a, b, d).filter((r) => !r.ok);
        gameMessage("bad", `Not a triple: ${bad.map((r) => `<strong>${r.name.toLowerCase()}</strong> is ${r.verdict}`).join("; ")}.`);
        g.sel = [];
      }
    }
    render();
  }
  function checkGameOver() {
    const g = S.game;
    if (g.deck.length || TriplesMath.countTriples(g.board)) return;
    g.end = Date.now();
    const sec = elapsed(g);
    const best = loadBest();
    const clean = g.hints === 0;
    const isBest = clean && (!best[g.mode] || sec < best[g.mode]);
    if (isBest) {
      best[g.mode] = sec;
      saveBest(best);
    }
    gameMessage(
      "good",
      `<strong>Game over: ${g.found} triples in ${clock(sec)}.</strong> ${g.mistakes} mistake${g.mistakes === 1 ? "" : "s"}, ${g.hints} hint${g.hints === 1 ? "" : "s"}.
      ${isBest ? "That's your best time!" : clean ? "" : "(Best times only count games without hints.)"}
      ${g.board.length ? `The ${g.board.length} cards left over contain no triple: a triple-free collection, like the ones in Lesson 6.` : "Every card was used: the whole deck split into triples."}
      ${g.emptyCalls ? `You also spotted ${g.emptyCalls} board${g.emptyCalls > 1 ? "s" : ""} with no triple along the way.` : ""}
      <div class="controls-row"><button class="btn-primary" onclick="TriplesLab.gameNew()">Play again</button></div>`
    );
  }
  function gameNoTriple() {
    const g = S.game;
    if (g.end) return;
    const count = TriplesMath.countTriples(g.board);
    if (count > 0) {
      g.mistakes++;
      gameMessage("bad", `There ${count === 1 ? "is a triple" : `are ${count} triples`} on the board. Keep looking!`);
    } else if (g.deck.length) {
      g.emptyCalls++;
      g.board.push(...g.deck.splice(0, 3));
      g.hintCards = [];
      gameMessage("good", `Correct: these ${g.board.length - 3} cards had no triple (a ${g.board.length - 3}-card triple-free collection). Three more cards are dealt.`);
    } else {
      checkGameOver();
    }
    g.sel = [];
    render();
  }
  function gameHint() {
    const g = S.game;
    const t = TriplesMath.findTriples(g.board)[0];
    if (!t) {
      gameMessage("warn", "Hint: look closely. Is there any triple on this board at all?");
    } else {
      g.hints++;
      // First hint shows one card of a triple, the next shows a second card of the same triple.
      const keep = g.hintCards.filter((c) => t.includes(c));
      g.hintCards = keep.length ? t.slice(0, Math.min(2, keep.length + 1)) : [t[0]];
      gameMessage("warn", `Hint: the highlighted card${g.hintCards.length > 1 ? "s are" : " is"} part of a triple.`);
    }
    render();
  }
  // Only the clock text changes every second; the rest of the page is left alone.
  setInterval(() => {
    const el = $("game-clock");
    if (el && S.game && !S.game.end) el.textContent = clock(elapsed(S.game));
  }, 1000);

  function renderSandbox(el) {
    const st = S.sand;
    const deck = TriplesMath.subdeck(st.dim);
    const D = deck.length;
    const n = Math.min(st.n, D);
    const triples = TriplesMath.findTriples(st.board);
    const colorOf = new Map();
    if (st.highlight) triples.slice(0, LINE_COLORS.length).forEach((t, k) => t.forEach((c) => !colorOf.has(c) && colorOf.set(c, LINE_COLORS[k])));
    const width = st.board.length > 40 ? 40 : st.board.length > 21 ? 48 : 60;
    const cards = st.board
      .map((c) => `<span class="ring" style="--ring:${colorOf.get(c) || "transparent"}">${cardBtn(c, { width })}</span>`)
      .join("");
    const list = triples
      .slice(0, 24)
      .map((t, k) => `<div class="triple-row" style="--ring:${k < LINE_COLORS.length ? LINE_COLORS[k] : "#cbd5e1"}">${t.map((c) => Cards.svg(c, { width: 28 })).join("")}</div>`)
      .join("");

    el.innerHTML = `
      <p>Deal boards of any size, from a smaller deck if you like, and see how many triples they hold.</p>
      <div class="controls-row sandbox-controls">
        <label>Features that vary
          <select onchange="TriplesLab.sandSet('dim', this.value)">${[1, 2, 3, 4].map((d) => `<option value="${d}" ${d === st.dim ? "selected" : ""}>${d} (${3 ** d} cards)</option>`).join("")}</select>
        </label>
        <label>Board size n = <strong>${n}</strong>
          <input type="range" min="3" max="${D}" value="${n}" oninput="TriplesLab.sandSet('n', this.value)" />
        </label>
        <button class="btn-primary" onclick="TriplesLab.sandDeal()">Deal</button>
        <label class="check"><input type="checkbox" ${st.highlight ? "checked" : ""} onchange="TriplesLab.sandSet('highlight', this.checked)" /> highlight triples</label>
      </div>
      <div class="lesson-grid">
        <div class="board sandbox-board">${cards}</div>
        <div class="side-panel">
          <h3>${triples.length} triple${triples.length === 1 ? "" : "s"} on this board</h3>
          <p class="muted">Average for n = ${n}: C(${n}, 3)/(${D} − 2) = <strong>${fmt(TriplesMath.expectedTriples(n, D), 3)}</strong>.
            (With ${D} cards in the deck, the third card of a group is one specific card among the ${D - 2} that are left.)</p>
          <div class="triple-list">${list}${triples.length > 24 ? `<p class="muted">…and ${triples.length - 24} more</p>` : ""}</div>
        </div>
      </div>
      <div class="subcard">
        <h3>Distribution over 2,000 random boards</h3>
        <button class="btn-secondary" onclick="TriplesLab.sandSim()">Simulate n = ${n}, ${st.dim} feature${st.dim > 1 ? "s" : ""}</button>
        ${
          st.sim
            ? `${histogram(st.sim.hist)}
              <div class="stat-row"><span>Average (exact ${fmt(TriplesMath.expectedTriples(st.sim.n, st.sim.D), 3)})</span><strong>${fmt(st.sim.mean, 3)}</strong></div>
              <div class="stat-row"><span>P(no triple)</span><strong>${pct(st.sim.pNone)}</strong></div>
              <p class="muted">Challenge: with 3 features (27 cards), at what n does P(no triple) hit exactly 0? Lesson 6 tells you.</p>`
            : ""
        }
      </div>`;
  }
  function sandSet(key, v) {
    const st = S.sand;
    if (key === "dim") {
      st.dim = parseInt(v, 10);
      st.n = Math.min(st.n, 3 ** st.dim);
      st.board = TriplesMath.deal(st.n, TriplesMath.subdeck(st.dim));
      st.sim = null;
    } else if (key === "n") {
      st.n = parseInt(v, 10);
      st.board = TriplesMath.deal(st.n, TriplesMath.subdeck(st.dim));
      st.sim = null;
    } else st[key] = v;
    render();
  }
  function sandDeal() {
    S.sand.board = TriplesMath.deal(Math.min(S.sand.n, 3 ** S.sand.dim), TriplesMath.subdeck(S.sand.dim));
    render();
  }
  function sandSim() {
    const st = S.sand;
    const deck = TriplesMath.subdeck(st.dim);
    const n = Math.min(st.n, deck.length);
    st.sim = { ...TriplesMath.simulate(n, 2000, deck), n, D: deck.length };
    render();
  }

  /* =====================================================================
     Shell
     ===================================================================== */
  const RENDER = { find: renderFind, third: renderThird, types: renderTypes, expect: renderExpect, general: renderGeneral, prob: renderProb, caps: renderCaps, play: renderPlay };

  function renderStepper() {
    $("stepper").innerHTML = STAGES.map(
      (s, i) => `<button class="step-pill ${i === stage ? "active" : ""} ${done.has(i) ? "done" : ""}" onclick="TriplesLab.go(${i})">${s.label}</button>`
    ).join("");
    $("btn-prev").disabled = stage === 0;
    $("btn-next").disabled = stage === STAGES.length - 1;
    $("progress-label").textContent = `Lesson ${stage + 1} of ${STAGES.length}`;
  }
  function render() {
    const y = window.scrollY;
    RENDER[STAGES[stage].key]($("stage"));
    renderStepper();
    window.scrollTo(0, y);
  }
  function go(i) {
    stage = Math.max(0, Math.min(STAGES.length - 1, i));
    render();
    window.scrollTo({ top: 0 });
  }

  function init() {
    Cards.ensureDefs();
    const checks = TriplesMath.selfTest();
    const failed = Object.entries(checks).filter(([, ok]) => !ok);
    if (failed.length) console.error("Triples Lab self-test failed:", failed.map(([k]) => k));
    initFind();
    initThird();
    initTypes();
    initGeneral();
    initExpect();
    initProb();
    initCaps();
    initPlay();
    render();
  }
  document.addEventListener("DOMContentLoaded", init);

  return {
    go,
    next: () => go(stage + 1),
    prev: () => go(stage - 1),
    chainType,
    chainCheck,
    findClick,
    findHint,
    findNew,
    thirdPick,
    thirdNext,
    typesExamples: () => {
      S.types.examples = [1, 2, 3, 4].map(exampleOfType);
      render();
    },
    typesZero: (v) => {
      S.types.zero = v;
      render();
    },
    typesGuess: (d) => {
      S.types.guess = d;
      render();
    },
    typesSim,
    genType: (v) => {
      S.gen.input = v;
    },
    genCheck,
    genNext: () => {
      Object.assign(S.gen, newGenPair());
      render();
      setTimeout(() => $("gen-vec")?.focus(), 0);
    },
    lockGuess,
    expectDeal,
    runExpectMC,
    probPick,
    probSim,
    probFour,
    probCurve,
    capClick,
    capUndo,
    capReset,
    capDim,
    capReveal,
    playTab: (t) => {
      S.playTab = t;
      render();
    },
    gameClick,
    gameNoTriple,
    gameHint,
    gameNew: () => {
      newGame();
      render();
    },
    gameMode: (m) => {
      newGame(m);
      render();
    },
    gameShowCount: (v) => {
      S.game.showCount = v;
      render();
    },
    sandSet,
    sandDeal,
    sandSim,
  };
})();
