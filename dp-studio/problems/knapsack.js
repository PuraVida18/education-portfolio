window.DP_PROBLEMS["knapsack"] = {
  id: "knapsack",
  title: "0/1 Knapsack",
  subtitle: "Maximize the total value in a weight-limited backpack when each item can be packed at most once.",
  maxItems: 6,
  maxCapacity: 12,

  initState() {
    return {
      packedIds: new Set(),
      customCap: 8,
      customItems: [
        { name: "Tent", weight: 4, value: 16 },
        { name: "Stove", weight: 3, value: 12 },
        { name: "Jacket", weight: 5, value: 19 },
        { name: "Compass", weight: 2, value: 7 },
      ],
    };
  },

  /* ---------- 1. Build Intuition ---------- */
  intuition: {
    prompt:
      "Your backpack holds at most <strong>7 kg</strong>. Each item can be packed once or left behind. Pack the most valuable load you can.",
    capacity: 7,
    items: [
      { id: "A", name: "Camera", weight: 5, value: 19 }, // $3.80/kg: greedy grabs it first
      { id: "B", name: "Laptop", weight: 4, value: 14 }, // $3.50/kg
      { id: "C", name: "Drone", weight: 3, value: 11 }, // $3.67/kg
      { id: "D", name: "Lens", weight: 2, value: 5 }, // $2.50/kg
    ],
    optimalValue: 25, // Laptop + Drone
  },

  renderIntuition(el, api) {
    const { capacity, items, optimalValue } = this.intuition;
    const packed = items.filter((it) => api.state.packedIds.has(it.id));
    const totalW = packed.reduce((acc, it) => acc + it.weight, 0);
    const totalV = packed.reduce((acc, it) => acc + it.value, 0);

    const cards = items
      .map((it) => {
        const isPacked = api.state.packedIds.has(it.id);
        const wouldExceed = !isPacked && totalW + it.weight > capacity;
        return `
          <button class="choice-btn ${isPacked ? "selected" : ""}"
            style="display:flex; justify-content:space-between; align-items:center; opacity:${wouldExceed ? 0.55 : 1};"
            onclick="DPStudio.act('togglePack', '${it.id}')">
            <span><strong>${it.name}</strong> (${it.weight} kg · $${it.value} · <em>$${(it.value / it.weight).toFixed(2)}/kg</em>)</span>
            <span style="font-weight:700; color:${isPacked ? "var(--green)" : "var(--accent)"};">${isPacked ? "✓ In bag" : "+ Pack"}</span>
          </button>`;
      })
      .join("");

    el.innerHTML = `
      <div class="two-col">
        <div class="subcard">
          <h3>Items (click to pack / unpack)</h3>
          ${cards}
        </div>
        <div class="subcard">
          <h3>Your backpack (max ${capacity} kg)</h3>
          <div class="stat-row"><span>Weight used:</span><strong>${totalW} / ${capacity} kg</strong></div>
          <div class="stat-row"><span>Total value:</span><strong style="color:var(--green);">$${totalV}</strong></div>
          <div style="margin-top:12px;"><button class="btn-secondary" onclick="DPStudio.act('resetPack')">Empty Backpack</button></div>
        </div>
      </div>`;

    if (totalV === optimalValue) {
      api.feedback("good", `<strong>Optimal!</strong> Laptop + Drone fill exactly 7 kg for <strong>$${optimalValue}</strong>. The "best value per kg first" strategy grabs the Camera and gets stuck at $19 + $5 = $24.`);
      api.complete();
    } else if (totalV > 0) {
      api.feedback("warn", `Current value: <strong>$${totalV}</strong> (${totalW}/${capacity} kg). Can you reach <strong>$${optimalValue}</strong>?`);
    }
  },

  actions: {
    togglePack(api, id) {
      const { capacity, items } = api.problem.intuition;
      const st = api.state;
      if (st.packedIds.has(id)) {
        st.packedIds.delete(id);
      } else {
        const item = items.find((it) => it.id === id);
        const curW = items.filter((it) => st.packedIds.has(it.id)).reduce((acc, it) => acc + it.weight, 0);
        if (curW + item.weight > capacity) {
          api.feedback("bad", `<strong>Too heavy!</strong> Adding the ${item.name} (${item.weight} kg) would exceed ${capacity} kg.`);
          return;
        }
        st.packedIds.add(id);
      }
      api.rerender();
    },
    resetPack(api) {
      api.state.packedIds = new Set();
      api.rerender();
    },
    setCap(api, val) {
      api.state.customCap = parseInt(val, 10);
      api.rerender();
    },
    updateItem(api, idx, field, val) {
      const item = api.state.customItems[idx];
      const max = api.problem.maxCapacity;
      if (field === "name") item.name = val.trim().slice(0, 10) || `Item ${idx + 1}`;
      else if (field === "weight") item.weight = Math.max(1, Math.min(max, parseInt(val, 10) || 1));
      else if (field === "value") item.value = Math.max(1, Math.min(99, parseInt(val, 10) || 1));
      api.rerender();
    },
    addItem(api) {
      const items = api.state.customItems;
      if (items.length >= api.problem.maxItems) return;
      items.push({ name: `Item ${items.length + 1}`, weight: 2, value: 8 });
      api.rerender();
    },
    removeItem(api, idx) {
      if (api.state.customItems.length <= 1) return;
      api.state.customItems.splice(idx, 1);
      api.rerender();
    },
    inspectFinal(api, i, w) {
      const { items, dp } = api.problem.solve(api.state.customItems, api.state.customCap);
      const insp = document.getElementById("final-inspector");
      if (i === 0 || w === 0) {
        insp.innerHTML = `<h3>dp[${i}][${w}] = $${dp[i][w]}</h3><p>Base case with ${i === 0 ? "no items available" : "0 kg of capacity"}: the best value is $0.</p>`;
        return;
      }
      const item = items[i - 1];
      const fits = item.weight <= w;
      insp.innerHTML = `
        <h3>dp[${i}][${w}] = $${dp[i][w]}</h3>
        <p>Considering <strong>${api.esc(item.name)}</strong> (${item.weight} kg, $${item.value}) at capacity <strong>${w} kg</strong>:</p>
        <ul style="padding-left:18px; font-size:13px;">
          <li>↑ Skip: <code>dp[${i - 1}][${w}]</code> = $${dp[i - 1][w]}</li>
          ${
            fits
              ? `<li>↖ Take: $${item.value} + <code>dp[${i - 1}][${w - item.weight}]</code> = $${item.value + dp[i - 1][w - item.weight]}</li>`
              : `<li>Take: impossible (${item.weight} kg &gt; ${w} kg)</li>`
          }
        </ul>`;
    },
  },

  /* ---------- 2. Why DP Fits ---------- */
  whyDp: {
    question: "How could solving a smaller problem help solve this one?",
    options: [
      {
        id: "include_exclude",
        text: "Decide about the last item: skip it (same capacity) or take it (less capacity). Either way, fewer items remain.",
        correct: true,
        explanation:
          "Spot on! Each choice leaves a smaller (items, capacity) problem, and many different choice sequences lead to the <em>same</em> one. Storing answers avoids checking all 2ⁿ subsets.",
      },
      {
        id: "greedy_ratio",
        text: "Sort items by value per kg and pack the best ratios first until nothing else fits.",
        correct: false,
        explanation:
          "That's optimal only when you may cut items into pieces. Here the Camera ($3.80/kg) goes in first and leaves 2 kg for the Lens: $24, while Laptop + Drone make $25.",
      },
      {
        id: "lightest_first",
        text: "Pack the lightest items first so that as many items as possible fit in the bag.",
        correct: false,
        explanation:
          "Item count ignores value: three 1 kg items worth $1 each ($3) lose to a single 3 kg item worth $10.",
      },
    ],
    comparison: {
      title: "Why Naive Search Explodes (2ⁿ)",
      description:
        "Without memory, each item doubles the work: <strong>skip</strong> it or <strong>take</strong> it, giving 2ⁿ subsets. But capacity is a whole number between 0 and W, so there are only (n + 1)(W + 1) distinct (items, capacity) states.",
      sliderLabel: "Number of items n (capacity W = 7)",
      min: 2,
      max: 20,
      defaultVal: 4,
      naiveLabel: "Subsets to check (2ⁿ)",
      naiveFn: (n) => Math.pow(2, n),
      dpLabel: "Distinct states (n + 1)(W + 1)",
      dpFn: (n) => (n + 1) * 8,
    },
    tree: {
      caption: "5 items weighing 1, 2, 1, 1, 2 kg with capacity 4 kg",
      legend: "Each box (i, w) is the call “best value using the first i items with w kg free”. The left child skips item i and the right child takes it, if it fits.",
      root: { i: 5, w: 4 },
      maxNodes: 90,
      key: (st) => `${st.i},${st.w}`,
      label: (st) => `${st.i},${st.w}`,
      describe: (key) => `Subproblem (i, w) = (${key})`,
      children(st) {
        const weights = [1, 2, 1, 1, 2];
        if (st.i === 0) return [];
        const out = [{ state: { i: st.i - 1, w: st.w }, edge: "skip" }];
        const wt = weights[st.i - 1];
        if (wt <= st.w) out.push({ state: { i: st.i - 1, w: st.w - wt }, edge: "take" });
        return out;
      },
    },
  },

  /* ---------- 3. Define Subproblem ---------- */
  defineSubproblem: {
    prompt: "If a smaller problem helps, which smaller problem exactly? Build the definition in plain English first:",
    parts: [
      {
        id: "quantity",
        label: "What should each smaller problem compute?",
        choices: [
          { value: "max_value", label: "The maximum total value achievable" },
          { value: "min_weight", label: "The minimum total weight of any subset" },
          { value: "item_count", label: "The maximum number of items that fit" },
        ],
        correct: "max_value",
      },
      {
        id: "scope",
        label: "Using which items, under what limit?",
        choices: [
          { value: "prefix_cap", label: "choosing only from the first i items, with total weight at most w" },
          { value: "exact_item", label: "using only the i-th item, at exactly weight w" },
          { value: "all_items", label: "using all n items, with weight limit n − w" },
        ],
        correct: "prefix_cap",
      },
    ],
    distractorCritiques: {
      min_weight: "Minimizing weight just picks the empty set ($0 value).",
      item_count: "Item count ignores values completely.",
      exact_item: "Looking at item i alone forgets the value already packed from earlier items.",
      all_items: "If all n items are available, the problem hasn't gotten any smaller.",
    },
    notationBridge:
      "Now we give that idea a compact name: let <code>dp[i][w]</code> be the <strong>maximum value achievable using a subset of the first <code>i</code> items with total weight at most <code>w</code></strong>. The final answer is <code>dp[n][W]</code>.",
  },

  /* ---------- 4. Fill the Table ---------- */
  visualize: {
    capacity: 7,
    items: [
      { id: "A", name: "Camera", weight: 5, value: 19 },
      { id: "B", name: "Laptop", weight: 4, value: 14 },
      { id: "C", name: "Drone", weight: 3, value: 11 },
      { id: "D", name: "Lens", weight: 2, value: 5 },
    ],
    prompt: "Fill in <strong>every</strong> cell: dp[i][w] is the most money you can carry using only the first i items in a bag that holds w kg. The bottom-right cell answers the whole problem.",
    truth: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 19, 19, 19],
      [0, 0, 0, 0, 14, 19, 19, 19],
      [0, 0, 0, 11, 14, 19, 19, 25],
      [0, 0, 5, 11, 14, 19, 19, 25],
    ],
    successNote: "Every entry came from the row above: straight up (skip) or up-and-left by the item's weight (take). The bottom-right cell, $25, is the best you can do.",
    axes() {
      const colHeaders = Array.from({ length: this.capacity + 1 }, (_, w) => `${w} kg`);
      const rowHeaders = ["∅ (none)"];
      for (let i = 1; i <= this.items.length; i++) {
        const it = this.items[i - 1];
        rowHeaders.push(`+${it.id} ${it.name} (${it.weight}kg, $${it.value})`);
      }
      return { corner: "Items \\ Cap", rowHeaders, colHeaders };
    },
    meaning(i, j) {
      const allowed = i === 0 ? "no items at all" : `only the ${DPStudio.listAnd(this.items.slice(0, i).map((it) => it.name))}`;
      return `The most money (in $) you can carry using ${allowed}, in a bag that holds ${j} kg.`;
    },
    guide(i, j, val) {
      const show = (a, b) => (val(a, b) === null ? "?" : `$${val(a, b)}`);
      if (i === 0) {
        return { deps: [], html: `<p class="guide-ask">No items are allowed yet. How much money can you put in the bag?</p>` };
      }
      const item = this.items[i - 1];
      const fits = item.weight <= j;
      const deps = [[i - 1, j, "dep-top"]];
      if (fits) deps.push([i - 1, j - item.weight, "dep-diag"]);
      return {
        deps,
        html: `
          <p class="guide-ask">The new item in this row is the <strong>${item.name}</strong> (${item.weight} kg, $${item.value}). Either leave it out or pack it, and keep the better result:</p>
          <div class="legend-item" style="background:var(--amber-soft); color:#78350f;">
            <span>↑ Leave it out: the best with the earlier items and the same ${j} kg bag, dp[${i - 1}][${j}] = ${show(i - 1, j)}</span>
          </div>
          <div class="legend-item" style="background:var(--purple-soft); color:#581c87;">
            <span>↖ Pack it, <em>if it fits in ${j} kg</em>: $${item.value}, plus the best with the earlier items in the ${item.weight} kg less that remain${
              fits ? `, dp[${i - 1}][${j - item.weight}] = ${show(i - 1, j - item.weight)}` : ""
            }</span>
          </div>`,
      };
    },
    explain(i, j) {
      if (i === 0) return "With no items, the bag stays empty: $0.";
      const item = this.items[i - 1];
      const skip = this.truth[i - 1][j];
      if (item.weight > j) return `The ${item.name} (${item.weight} kg) doesn't fit in ${j} kg, so leave it out: dp[${i - 1}][${j}] = $${skip}.`;
      const take = item.value + this.truth[i - 1][j - item.weight];
      return `max(leave it out $${skip}, pack it $${item.value} + dp[${i - 1}][${j - item.weight}] = $${take}) = $${Math.max(skip, take)}.`;
    },
  },

  /* ---------- 5. Recurrence ---------- */
  recurrence: {
    prompt: "Read the comments and assemble the transition for item i − 1 (weight wt[i − 1], value val[i − 1]) at capacity w:",
    lines: [
      "# 1. Is item i - 1 heavier than the current capacity w?",
      "if {{0}}:",
      "    # It can't fit: keep the best value using the first i - 1 items",
      "    dp[i][w] = {{1}}",
      "else:",
      "    # 2. It fits: choose the better of skipping or taking it",
      "    dp[i][w] = max(",
      "        {{2}},  # skip item i - 1",
      "        {{3}} + {{4}}   # take it: gain its value, then use the remaining capacity",
      "    )",
    ],
    expected: ["wt[i - 1] > w", "dp[i - 1][w]", "dp[i - 1][w]", "val[i - 1]", "dp[i - 1][w - wt[i - 1]]"],
    commutative: [[3, 4]], // operands of + / min may go in either order
    tokens: ["wt[i - 1] > w", "wt[i - 1] <= w", "dp[i - 1][w]", "dp[i][w - 1]", "val[i - 1]", "dp[i - 1][w - wt[i - 1]]", "dp[i][w - wt[i - 1]]"],
    hints: [
      "Item i − 1 cannot fit exactly when its weight is larger than w.",
      "Skipping the item leaves capacity w and one fewer item.",
      "Skipping: same capacity, one fewer item.",
      "Taking the item earns its value.",
      "After taking it, the item is used up (row i − 1) and w − wt[i − 1] kg remain. Row i would let you take it again.",
    ],
    successNote: "All that's missing are the boundary values, where the recurrence would look outside the table.",
  },

  /* ---------- 6. Base Cases ---------- */
  baseCases: {
    prompt:
      "Before filling interior cells we must initialize row 0 (no items) and column 0 (0 kg capacity). What is the best value in each case?",
    fields: [
      { id: "row0", label: "dp[0][w] = ", placeholder: "number", expectedRegex: /^0$/, hint: "With no items to choose from, the best value is 0 whatever the capacity." },
      { id: "col0", label: "dp[i][0] = ", placeholder: "number", expectedRegex: /^0$/, hint: "With 0 kg of capacity nothing fits, so the value is 0." },
    ],
    successNote: "Python's <code>[[0] * (W + 1) for …]</code> already sets both boundaries, so the program only fills interior cells.",
  },

  /* ---------- 7. Write the Program ---------- */
  algorithm: {
    fillOrder: {
      question: "Cell (i, w) reads dp[i − 1][w] and dp[i − 1][w − wt[i − 1]]. Which fill orders guarantee those are ready?",
      options: [
        { id: "rows_up", label: "Item by item (row by row), capacity increasing", valid: true, explanation: "✓ Both dependencies live in the previous, finished row." },
        { id: "rows_down", label: "Item by item (row by row), capacity decreasing", valid: true, explanation: "✓ Also fine, since a row never reads itself. This is the trick behind the 1-D version in Step 8." },
        { id: "cols", label: "Capacity by capacity (column by column), items top to bottom", valid: true, explanation: "✓ The cell above is in this column, already filled. The take cell is in an earlier column." },
        { id: "bottom", label: "Item by item, starting from the last row", valid: false, explanation: "✗ Row i − 1 would still be empty." },
      ],
      takeaway: "A row only reads the row above it, so any order that finishes row i − 1 first works, in either direction.",
    },
    code: `def knapsack_01(wt: list[int], val: list[int], W: int) -> int:
    n = len(wt)
    dp = [[0] * (W + 1) for _ in range(n + 1)]   # row 0 and column 0 stay 0

    for i in range({{i0}}, {{i1}}):
        for w in range({{w0}}, {{w1}}):
            if wt[i - 1] > w:
                dp[i][w] = dp[i - 1][w]
            else:
                dp[i][w] = max(dp[i - 1][w], val[i - 1] + dp[i - 1][w - wt[i - 1]])

    return {{ret}}`,
    blanks: {
      i0: { label: "first row", width: 3, placeholder: "start", hint: "Row 0 means no items. It is a base case that is already 0." },
      i1: { label: "row stop", width: 5, placeholder: "stop", hint: "range(start, stop) stops before stop, and the last row index is n." },
      w0: { label: "first capacity", width: 3, placeholder: "start", hint: "Every capacity from 0 (or 1) up to W needs a value." },
      w1: { label: "capacity stop", width: 5, placeholder: "stop", hint: "The last column index is W." },
      ret: { label: "return value", width: 9, placeholder: "answer", hint: "Which cell allows all n items and the full capacity W?" },
    },
    names: ["wt", "val", "W", "n", "dp", "i", "w"],
    run(f, { wt, val, W }, rt) {
      const n = wt.length;
      const dp = rt.list2d(n + 1, W + 1, 0);
      const env = { wt, val, W, n, dp };
      for (const i of rt.range(f.i0(env), f.i1(env))) {
        env.i = i;
        for (const w of rt.range(f.w0(env), f.w1(env))) {
          env.w = w;
          const up = rt.ix(dp, i - 1);
          if (rt.ix(wt, i - 1) > w) rt.set(dp, i, w, rt.ix(up, w));
          else rt.set(dp, i, w, Math.max(rt.ix(up, w), rt.ix(val, i - 1) + rt.ix(up, w - rt.ix(wt, i - 1))));
        }
      }
      delete env.i;
      delete env.w;
      return f.ret(env);
    },
    tests: [
      { label: "knapsack_01([5,4,3,2], [19,14,11,5], 7)", input: { wt: [5, 4, 3, 2], val: [19, 14, 11, 5], W: 7 } },
      { label: "knapsack_01([5,4,3,2], [19,14,11,5], 6)", input: { wt: [5, 4, 3, 2], val: [19, 14, 11, 5], W: 6 } },
      { label: "knapsack_01([4,3,5,2], [16,12,19,7], 8)", input: { wt: [4, 3, 5, 2], val: [16, 12, 19, 7], W: 8 } },
      { label: "knapsack_01([9], [50], 5)", input: { wt: [9], val: [50], W: 5 } },
      { label: "knapsack_01([3], [10], 0)", input: { wt: [3], val: [10], W: 0 } },
      { label: "knapsack_01([], [], 4)", input: { wt: [], val: [], W: 4 } },
    ],
    expected({ wt, val, W }) {
      const items = wt.map((weight, k) => ({ name: `#${k}`, weight, value: val[k] }));
      return window.DP_PROBLEMS.knapsack.solve(items, W).maxValue;
    },
    successNote: "Your loops fill every interior cell after the row it depends on.",
  },

  /* ---------- 8. Runtime & Space ---------- */
  runtime: {
    questions: [
      {
        id: "table_size",
        prompt: "1. For n items and integer capacity W, how big is the table?",
        choices: [
          { id: "nw_plus", label: "(n + 1) × (W + 1) cells: O(n · W) space", correct: true, explanation: "Correct! Because W is a number in the input (not the input's length), O(n · W) is called <em>pseudo-polynomial</em>." },
          { id: "nn_cells", label: "(n + 1) × (n + 1) cells: O(n²) space", correct: false, explanation: "Columns are capacities 0..W, not item indices." },
          { id: "exp_cells", label: "2ⁿ cells: O(2ⁿ) space", correct: false, explanation: "2ⁿ is the number of subsets brute force checks. DP collapses them into W + 1 capacities per row." },
        ],
      },
      {
        id: "cell_visits",
        prompt: "2. How much work does the program do per cell?",
        choices: [
          { id: "const_visits", label: "Constant: one write plus at most 2 reads from the row above", correct: true, explanation: "Exactly. dp[i][w] reads only dp[i − 1][w] (skip) and dp[i − 1][w − wt[i − 1]] (take), then writes one value. Total time is O(n · W)." },
          { id: "w_visits", label: "It loops over all capacities: O(W) per cell", correct: false, explanation: "Each cell checks exactly two cells in the row above. There is no inner loop." },
          { id: "n_visits", label: "It loops over all earlier items: O(n) per cell", correct: false, explanation: "Only row i − 1 is read, never all earlier rows." },
        ],
      },
    ],
    spaceInsight:
      "Row i only reads row i − 1. Even better: if w runs <em>backward</em> from W down to wt[i − 1], a single 1-D array of length W + 1 can be updated in place, because every cell we read is still from the previous row. Memory drops from O(n · W) to O(W).",
  },

  /* ---------- 9. Playground ---------- */
  renderPlayground(el, api) {
    const st = api.state;
    const { items, capacity, dp, maxValue, pathCells, steps } = this.solve(st.customItems, st.customCap);
    let rows = `<tr><th>Items \\ Cap</th>`;
    for (let w = 0; w <= capacity; w++) rows += `<th>${w} kg</th>`;
    rows += `</tr>`;
    for (let i = 0; i <= items.length; i++) {
      rows += `<tr><th>${i === 0 ? "∅ (none)" : `+ ${api.esc(items[i - 1].name)}`}</th>`;
      for (let w = 0; w <= capacity; w++) {
        rows += `<td class="cell-clickable ${pathCells.has(`${i},${w}`) ? "path-cell" : ""}"
          onclick="DPStudio.act('inspectFinal', ${i}, ${w})">${dp[i][w]}</td>`;
      }
      rows += `</tr>`;
    }
    const editor = items
      .map(
        (it, idx) => `
        <div class="controls-row" style="margin-top:6px;">
          <input type="text" value="${api.esc(it.name)}" maxlength="10" style="width:105px;"
            onchange="DPStudio.act('updateItem', ${idx}, 'name', this.value)" />
          <label>Weight: <input type="number" min="1" max="${this.maxCapacity}" value="${it.weight}" style="width:62px;"
            onchange="DPStudio.act('updateItem', ${idx}, 'weight', this.value)" /> kg</label>
          <label>Value: $<input type="number" min="1" max="99" value="${it.value}" style="width:66px;"
            onchange="DPStudio.act('updateItem', ${idx}, 'value', this.value)" /></label>
          ${items.length > 1 ? `<button class="btn-secondary" style="padding:5px 10px;" onclick="DPStudio.act('removeItem', ${idx})" aria-label="Remove item">✕</button>` : ""}
        </div>`
      )
      .join("");

    el.innerHTML = `
      <h2>9. Playground</h2>
      <p>Edit the items (up to <strong>${this.maxItems}</strong>) and the capacity (up to <strong>${this.maxCapacity} kg</strong>) to rebuild the table and see the optimal packing.</p>
      <div class="subcard" style="margin-bottom:16px;">
        <div class="controls-row" style="margin-top:0; justify-content:space-between;">
          <label><strong>Capacity W: ${capacity} kg</strong>
            <input type="range" min="1" max="${this.maxCapacity}" value="${capacity}"
              oninput="DPStudio.act('setCap', this.value)" style="vertical-align:middle; margin-left:8px;" />
          </label>
          ${items.length < this.maxItems ? `<button class="btn-secondary" onclick="DPStudio.act('addItem')">+ Add Item</button>` : ""}
        </div>
        ${editor}
      </div>
      <div class="matrix-layout">
        <div class="table-scroll"><table class="dp-grid">${rows}</table></div>
        <div class="inspector" id="final-inspector">
          <h3>Max Value = $${maxValue}</h3>
          <p class="muted-small">Green cells trace the optimal decisions back to <code>dp[0][…]</code>. Click any cell to inspect its skip vs. take choice.</p>
          <ol style="padding-left:18px; margin:8px 0; font-size:13px;">${steps.map((x) => `<li>${api.esc(x)}</li>`).join("")}</ol>
        </div>
      </div>`;
  },

  solve(items, capacity) {
    const n = items.length;
    const W = capacity;
    const dp = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));
    for (let i = 1; i <= n; i++) {
      const { weight, value } = items[i - 1];
      for (let w = 0; w <= W; w++) {
        dp[i][w] = weight > w ? dp[i - 1][w] : Math.max(dp[i - 1][w], value + dp[i - 1][w - weight]);
      }
    }
    const pathCells = new Set([`${n},${W}`]);
    const steps = [];
    const chosenItems = [];
    let i = n;
    let w = W;
    while (i > 0) {
      const item = items[i - 1];
      if (item.weight <= w && dp[i][w] === item.value + dp[i - 1][w - item.weight] && dp[i][w] !== dp[i - 1][w]) {
        chosenItems.unshift(item);
        steps.unshift(`Pack ${item.name} (${item.weight} kg, $${item.value}): ${w - item.weight} kg left`);
        w -= item.weight;
      } else {
        steps.unshift(`Skip ${item.name} (${item.weight} kg, $${item.value})`);
      }
      i--;
      pathCells.add(`${i},${w}`);
    }
    return { items, capacity: W, dp, maxValue: dp[n][W], pathCells, steps, chosenItems };
  },
};
