window.DP_PROBLEMS["coin-change"] = {
  id: "coin-change",
  title: "Coin Change (Fewest Coins)",
  subtitle: "Make an exact amount with as few coins as possible, when every coin type can be used again and again.",
  maxCoins: 5,
  maxAmount: 30,

  initState() {
    return { tray: [], customCoins: [1, 5, 6, 9], customAmount: 11 };
  },

  /* ---------- 1. Build Intuition ---------- */
  intuition: {
    prompt:
      "A vending machine owes you <strong>6¢</strong> in change. It only has <strong>1¢, 3¢ and 4¢</strong> coins, but plenty of each. Pay out exactly 6¢ using as few coins as you can.",
    coins: [1, 3, 4],
    amount: 6,
    optimalCount: 2,
  },

  renderIntuition(el, api) {
    const { coins, amount, optimalCount } = this.intuition;
    const tray = api.state.tray;
    const total = tray.reduce((acc, c) => acc + c, 0);
    const coinBtns = coins
      .map((c) => `<button class="coin coin-btn" onclick="DPStudio.act('addCoin', ${c})" aria-label="Add a ${c} cent coin">${c}¢</button>`)
      .join("");
    const trayHtml = tray.length
      ? tray.map((c) => `<span class="coin">${c}¢</span>`).join("")
      : `<span class="muted-small">Click coins on the left to pay out.</span>`;

    el.innerHTML = `
      <div class="two-col">
        <div class="subcard">
          <h3>Coin supply (unlimited)</h3>
          <div class="coin-row">${coinBtns}</div>
        </div>
        <div class="subcard">
          <h3>Change paid out</h3>
          <div class="coin-row">${trayHtml}</div>
          <div class="stat-row"><span>Total:</span><strong>${total}¢ / ${amount}¢</strong></div>
          <div class="stat-row"><span>Coins used:</span><strong>${tray.length}</strong></div>
          <div class="controls-row">
            <button class="btn-secondary" onclick="DPStudio.act('undoCoin')" ${tray.length ? "" : "disabled"}>Undo</button>
            <button class="btn-secondary" onclick="DPStudio.act('resetTray')">Start Over</button>
          </div>
        </div>
      </div>`;

    if (total > amount) {
      api.feedback("bad", `<strong>Overpaid:</strong> that's ${total}¢. Undo the last coin.`);
    } else if (total === amount) {
      if (tray.length === optimalCount) {
        api.feedback("good", `<strong>Optimal: 3¢ + 3¢.</strong> A cashier who always grabs the largest coin pays 4¢ + 1¢ + 1¢, which is 3 coins. "Biggest coin first" is a greedy rule, and here it fails.`);
      } else {
        api.feedback("warn", `Exactly 6¢ with ${tray.length} coins. It can be done with ${optimalCount}. Try again!`);
      }
      api.complete();
    }
  },

  actions: {
    addCoin(api, c) {
      api.state.tray.push(c);
      api.rerender();
    },
    undoCoin(api) {
      api.state.tray.pop();
      api.rerender();
    },
    resetTray(api) {
      api.state.tray = [];
      api.rerender();
    },
    setAmount(api, val) {
      api.state.customAmount = parseInt(val, 10);
      api.rerender();
    },
    updateCoin(api, idx, val) {
      api.state.customCoins[idx] = Math.max(1, Math.min(25, parseInt(val, 10) || 1));
      api.rerender();
    },
    addCoinType(api) {
      const coins = api.state.customCoins;
      if (coins.length >= api.problem.maxCoins) return;
      coins.push(Math.min(25, Math.max(...coins) + 1));
      api.rerender();
    },
    removeCoinType(api, idx) {
      if (api.state.customCoins.length <= 1) return;
      api.state.customCoins.splice(idx, 1);
      api.rerender();
    },
    inspectFinal(api, i, a) {
      const { coins, dp } = api.problem.solve(api.state.customCoins, api.state.customAmount);
      const fmt = api.fmt;
      const insp = document.getElementById("final-inspector");
      if (a === 0) {
        insp.innerHTML = `<h3>dp[${i}][0] = 0</h3><p>Base case: the amount 0 needs no coins.</p>`;
        return;
      }
      if (i === 0) {
        insp.innerHTML = `<h3>dp[0][${a}] = ∞</h3><p>Base case: with no coin types, a positive amount is impossible.</p>`;
        return;
      }
      const c = coins[i - 1];
      insp.innerHTML = `
        <h3>dp[${i}][${a}] = ${fmt(dp[i][a])}</h3>
        <p>Using coin types {${coins.slice(0, i).join(", ")}} to make <strong>${a}</strong>:</p>
        <ul style="padding-left:18px; font-size:13px;">
          <li>↑ Never use ${c}: <code>dp[${i - 1}][${a}]</code> = ${fmt(dp[i - 1][a])}</li>
          ${
            c <= a
              ? `<li>← Use one ${c}: 1 + <code>dp[${i}][${a - c}]</code> = ${fmt(1 + dp[i][a - c])}</li>`
              : `<li>Use ${c}: impossible (${c} &gt; ${a})</li>`
          }
        </ul>`;
    },
  },

  /* ---------- 2. Why DP Fits ---------- */
  whyDp: {
    question: "How could solving a smaller problem help solve this one?",
    options: [
      {
        id: "use_or_not",
        text: "Decide about the last coin type: never use it, or use one and pay the rest (it can still be reused).",
        correct: true,
        explanation:
          "Spot on! Either choice leaves a smaller problem: fewer coin types, or a smaller amount. Many payment orders lead to the same (coin types, amount) pair, so we solve each pair once.",
      },
      {
        id: "greedy",
        text: "Always take the largest coin that still fits, then repeat on whatever amount is left.",
        correct: false,
        explanation:
          "That's the cashier's rule. It works for US coins, but with 1¢, 3¢, 4¢ and 6¢ owed it pays 4 + 1 + 1 (3 coins) instead of 3 + 3 (2 coins).",
      },
      {
        id: "sequences",
        text: "List every ordered sequence of coins that adds up to the amount, and keep the shortest one.",
        correct: false,
        explanation:
          "Correct but hopeless. The number of sequences grows exponentially, and it counts 1 + 3 and 3 + 1 separately even though they're the same payment.",
      },
    ],
    comparison: {
      title: "Why Naive Recursion Explodes",
      description:
        "Without memory, every call on (coin types, amount) branches into <strong>skip this coin type</strong> and <strong>use one more of it</strong>. The slider counts the actual calls for coins {1, 3, 4}.",
      sliderLabel: "Amount A",
      min: 2,
      max: 40,
      defaultVal: 6,
      naiveLabel: "Naive recursive calls",
      naiveFn: (A) => {
        const coins = [1, 3, 4];
        const memo = new Map();
        const calls = (i, a) => {
          if (i === 0 || a === 0) return 1;
          const key = `${i},${a}`;
          if (memo.has(key)) return memo.get(key);
          const c = coins[i - 1];
          const v = 1 + calls(i - 1, a) + (c <= a ? calls(i, a - c) : 0);
          memo.set(key, v);
          return v;
        };
        return calls(3, A);
      },
      dpLabel: "Distinct states (n + 1)(A + 1)",
      dpFn: (A) => 4 * (A + 1),
    },
    tree: {
      caption: "coins {1, 3, 4} and amount 6",
      legend: "Each box (i, a) is the call “fewest coins to make a using the first i coin types”. The left child skips coin type i. The right child uses one coin and <em>stays</em> on the same coin type.",
      root: { i: 3, a: 6 },
      maxNodes: 90,
      key: (st) => `${st.i},${st.a}`,
      label: (st) => `${st.i},${st.a}`,
      describe: (key) => `Subproblem (i, a) = (${key})`,
      children(st) {
        const coins = [1, 3, 4];
        if (st.i === 0 || st.a === 0) return [];
        const out = [{ state: { i: st.i - 1, a: st.a }, edge: "skip" }];
        const c = coins[st.i - 1];
        if (c <= st.a) out.push({ state: { i: st.i, a: st.a - c }, edge: "use" });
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
          { value: "ways", label: "The number of different ways to pay" },
          { value: "min_coins", label: "The fewest coins needed" },
          { value: "largest", label: "The largest coin that can be used" },
        ],
        correct: "min_coins",
      },
      {
        id: "scope",
        label: "For which amount, with which coins?",
        choices: [
          { value: "once_each", label: "to make amount a using each of the first i coins at most once" },
          { value: "prefix_reuse", label: "to make amount a using only the first i coin types, each as often as we like" },
          { value: "max_value", label: "to make the full amount A using only coins worth at most a" },
        ],
        correct: "prefix_reuse",
      },
    ],
    distractorCritiques: {
      ways: "Counting ways is a different (also lovely) DP. We want the minimum number of coins.",
      largest: "The largest usable coin doesn't tell us how many coins the rest will take. That's the greedy trap again.",
      once_each: "That's 0/1 knapsack thinking. Here the machine has unlimited coins of each type.",
      max_value: "Always aiming at the full amount A means the subproblems never get smaller in the amount.",
    },
    notationBridge:
      "Now we give the idea a name: let <code>dp[i][a]</code> be the <strong>fewest coins that make amount <code>a</code> using only the first <code>i</code> coin types, each as often as we like</strong>. Impossible amounts get the value <code>∞</code>. The answer is <code>dp[n][A]</code>.",
  },

  /* ---------- 4. Fill the Table ---------- */
  visualize: {
    coins: [1, 3, 4],
    amount: 6,
    allowsInfinity: true,
    prompt: "Fill in <strong>every</strong> cell: dp[i][a] is the fewest coins, using only the first i coin types, that add up to exactly a¢. If it can't be done, the answer is ∞. The bottom-right cell answers the whole problem.",
    truth: [
      [0, Infinity, Infinity, Infinity, Infinity, Infinity, Infinity],
      [0, 1, 2, 3, 4, 5, 6],
      [0, 1, 2, 1, 2, 3, 2],
      [0, 1, 2, 1, 1, 2, 2],
    ],
    successNote: "Notice the “use a coin” arrow stays in the <em>same row</em>: after paying with a 3¢ coin we may pay with another 3¢ coin. The bottom-right cell, 2, is the answer: 3¢ + 3¢.",
    axes() {
      const colHeaders = Array.from({ length: this.amount + 1 }, (_, a) => `${a}¢`);
      const rowHeaders = ["∅ (no coins)"];
      for (let i = 1; i <= this.coins.length; i++) rowHeaders.push(`{${this.coins.slice(0, i).join(", ")}}`);
      return { corner: "Coins \\ Amount", rowHeaders, colHeaders };
    },
    meaning(i, j) {
      const allowed = i === 0 ? "no coins at all" : `only ${DPStudio.listAnd(this.coins.slice(0, i).map((c) => `${c}¢`))} coins (as many of each as you like)`;
      return `The fewest coins that add up to exactly ${j}¢, using ${allowed}. Write ∞ if it's impossible.`;
    },
    guide(i, j, val) {
      const show = (a, b) => (val(a, b) === null ? "?" : DPStudio.fmt(val(a, b)));
      if (j === 0) return { deps: [], html: `<p class="guide-ask">The amount to pay is 0¢. How many coins do you need?</p>` };
      if (i === 0) return { deps: [], html: `<p class="guide-ask">You have no coins at all, but must pay ${j}¢. Is it possible? (If not, type <code>inf</code>.)</p>` };
      const c = this.coins[i - 1];
      const fits = c <= j;
      const deps = [[i - 1, j, "dep-top"]];
      if (fits) deps.push([i, j - c, "dep-left"]);
      return {
        deps,
        html: `
          <p class="guide-ask">The new coin type in this row is <strong>${c}¢</strong>. Either never use it, or use one ${c}¢ coin first. Keep the option with fewer coins:</p>
          <div class="legend-item" style="background:var(--amber-soft); color:#78350f;">
            <span>↑ Never use ${c}¢: the earlier coin types pay ${j}¢ on their own, dp[${i - 1}][${j}] = ${show(i - 1, j)}</span>
          </div>
          <div class="legend-item" style="background:#e0f2fe; color:#075985;">
            <span>← Use one ${c}¢ coin, <em>if ${c}¢ ≤ ${j}¢</em>: that's 1 coin, plus the fewest coins for the ${j - c >= 0 ? `${j - c}¢` : "rest"} still owed (${c}¢ coins are still allowed)${
              fits ? `, 1 + dp[${i}][${j - c}] = 1 + ${show(i, j - c)}` : ""
            }</span>
          </div>
          <p class="muted-small">∞ + 1 is still ∞.</p>`,
      };
    },
    explain(i, j) {
      const fmt = DPStudio.fmt;
      if (j === 0) return "Paying 0¢ needs no coins.";
      if (i === 0) return `With no coins you can't pay ${j}¢, so the answer is ∞.`;
      const c = this.coins[i - 1];
      const skip = this.truth[i - 1][j];
      if (c > j) return `A ${c}¢ coin is bigger than ${j}¢, so we can only skip it: dp[${i - 1}][${j}] = ${fmt(skip)}.`;
      const use = 1 + this.truth[i][j - c];
      return `min(never use ${c}¢: ${fmt(skip)}, use one: 1 + dp[${i}][${j - c}] = ${fmt(use)}) = ${fmt(Math.min(skip, use))}.`;
    },
  },

  /* ---------- 5. Recurrence ---------- */
  recurrence: {
    prompt: "Read the comments and assemble the transition for coin type i − 1 (value c[i − 1]) and amount a:",
    lines: [
      "# 1. Is coin c[i - 1] worth more than the amount a?",
      "if {{0}}:",
      "    # Too big: we can only use the first i - 1 coin types",
      "    dp[i][a] = {{1}}",
      "else:",
      "    # 2. Never use this coin type, or use one of it (it stays available)",
      "    dp[i][a] = min(",
      "        {{2}},  # never use coin c[i - 1]",
      "        {{3}} + {{4}}   # one coin now, then pay the rest",
      "    )",
    ],
    expected: ["c[i - 1] > a", "dp[i - 1][a]", "dp[i - 1][a]", "1", "dp[i][a - c[i - 1]]"],
    commutative: [[3, 4]], // operands of + / min may go in either order
    tokens: ["c[i - 1] > a", "c[i - 1] <= a", "dp[i - 1][a]", "dp[i][a - 1]", "1", "c[i - 1]", "dp[i][a - c[i - 1]]", "dp[i - 1][a - c[i - 1]]"],
    hints: [
      "The coin can't be used when its value exceeds the amount.",
      "Without this coin type we fall back to the first i − 1 types, same amount.",
      "Never using the coin: first i − 1 types, same amount.",
      "We are counting coins, not cents: one coin adds 1.",
      "After paying c[i − 1], the amount shrinks, and the coin type is still allowed, so we stay in row i. (Row i − 1 would be 0/1 knapsack.)",
    ],
    successNote: "The only difference from 0/1 knapsack is a single index: dp[i] instead of dp[i − 1] in the “use it” branch.",
  },

  /* ---------- 6. Base Cases ---------- */
  baseCases: {
    prompt: "Before filling interior cells we need column 0 (amount 0) and row 0 (no coin types, positive amount):",
    fields: [
      { id: "col0", label: "dp[i][0] = ", placeholder: "number", expectedRegex: /^0$/, hint: "Paying 0¢ takes no coins at all." },
      {
        id: "row0",
        label: "dp[0][a] (a > 0) = ",
        placeholder: "value",
        expectedRegex: /^(inf|∞|infinity|float\(['"]inf['"]\)|math\.inf)$/i,
        hint: "With no coins, a positive amount is impossible. Use a value that loses every <code>min</code>: <code>inf</code>.",
      },
    ],
    successNote: "∞ is the identity for <code>min</code>, so impossible states never win, and <code>1 + ∞</code> is still ∞.",
  },

  /* ---------- 7. Write the Program ---------- */
  algorithm: {
    fillOrder: {
      question: "Cell (i, a) reads dp[i − 1][a] (above) and dp[i][a − c] (to the left, same row). Which fill orders work?",
      options: [
        { id: "rows_up", label: "Coin type by coin type (row by row), amount increasing", valid: true, explanation: "✓ The left cell in this row was just filled, and the row above is finished." },
        { id: "rows_down", label: "Coin type by coin type (row by row), amount decreasing", valid: false, explanation: "✗ dp[i][a − c] is to the left in the same row and still empty. This is exactly where coin change differs from 0/1 knapsack." },
        { id: "cols", label: "Amount by amount (column by column), coin types top to bottom", valid: true, explanation: "✓ Column a − c is finished, and the cell above in this column was just filled." },
        { id: "bottom", label: "Row by row, starting from the last coin type", valid: false, explanation: "✗ The row above would still be empty." },
      ],
      takeaway: "Because a coin can be reused, the “use it” arrow points into the same row, so each row must run left to right.",
    },
    code: `def min_coins(c: list[int], A: int) -> float:
    n = len(c)
    INF = float('inf')
    dp = [[INF] * (A + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        dp[i][0] = 0

    for i in range({{i0}}, {{i1}}):
        for a in range({{a0}}, {{a1}}):
            if c[i - 1] > a:
                dp[i][a] = dp[i - 1][a]
            else:
                dp[i][a] = min(dp[i - 1][a], 1 + dp[i][a - c[i - 1]])

    return {{ret}}`,
    blanks: {
      i0: { label: "first row", width: 3, placeholder: "start", hint: "Row 0 (no coin types) is a base case." },
      i1: { label: "row stop", width: 5, placeholder: "stop", hint: "range(start, stop) stops before stop, and the last row index is n." },
      a0: { label: "first amount", width: 3, placeholder: "start", hint: "Column 0 is already 0. Starting at 0 or 1 both work." },
      a1: { label: "amount stop", width: 5, placeholder: "stop", hint: "The last column index is A." },
      ret: { label: "return value", width: 9, placeholder: "answer", hint: "Which cell allows every coin type and the full amount?" },
    },
    names: ["c", "A", "n", "INF", "dp", "i", "a"],
    run(f, { c, A }, rt) {
      const n = c.length;
      const dp = rt.list2d(n + 1, A + 1, Infinity);
      for (let i = 0; i <= n; i++) dp[i][0] = 0;
      const env = { c, A, n, INF: Infinity, dp };
      for (const i of rt.range(f.i0(env), f.i1(env))) {
        env.i = i;
        for (const a of rt.range(f.a0(env), f.a1(env))) {
          env.a = a;
          const coin = rt.ix(c, i - 1);
          if (coin > a) rt.set(dp, i, a, rt.ix(rt.ix(dp, i - 1), a));
          else rt.set(dp, i, a, Math.min(rt.ix(rt.ix(dp, i - 1), a), 1 + rt.ix(rt.ix(dp, i), a - coin)));
        }
      }
      delete env.i;
      delete env.a;
      return f.ret(env);
    },
    tests: [
      { label: "min_coins([1, 3, 4], 6)", input: { c: [1, 3, 4], A: 6 } },
      { label: "min_coins([1, 5, 10, 25], 30)", input: { c: [1, 5, 10, 25], A: 30 } },
      { label: "min_coins([1, 2, 5], 11)", input: { c: [1, 2, 5], A: 11 } },
      { label: "min_coins([5, 7], 24)", input: { c: [5, 7], A: 24 } },
      { label: "min_coins([2], 3)", input: { c: [2], A: 3 } },
      { label: "min_coins([3, 7], 0)", input: { c: [3, 7], A: 0 } },
    ],
    expected({ c, A }) {
      return window.DP_PROBLEMS["coin-change"].solve(c, A).best;
    },
    successNote: "Your loops respect the same-row dependency, and impossible amounts correctly come out as inf.",
  },

  /* ---------- 8. Runtime & Space ---------- */
  runtime: {
    questions: [
      {
        id: "table_size",
        prompt: "1. For n coin types and amount A, how big is the table?",
        choices: [
          { id: "na_plus", label: "(n + 1) × (A + 1) cells: O(n · A) space", correct: true, explanation: "Correct! Like knapsack, this is pseudo-polynomial: it depends on the <em>value</em> A." },
          { id: "a_squared", label: "(A + 1) × (A + 1) cells: O(A²) space", correct: false, explanation: "Rows are coin types (n + 1 of them), not amounts." },
          { id: "exp", label: "One cell per way of paying: exponential", correct: false, explanation: "That's what brute force enumerates. DP needs one cell per (coin types, amount) pair." },
        ],
      },
      {
        id: "cell_visits",
        prompt: "2. How much work does the program do per cell?",
        choices: [
          { id: "const", label: "Constant: one write plus at most 2 reads", correct: true, explanation: "Exactly. A cell is read by the cell below it and by the cell c[i] steps to its right. Total time is O(n · A)." },
          { id: "loop_coins", label: "It tries every number of copies of the coin: O(A) per cell", correct: false, explanation: "That would be the naive recurrence (try k = 0, 1, 2, … copies). Staying in row i handles “one more copy” in O(1)." },
          { id: "loop_rows", label: "It scans all earlier coin types: O(n) per cell", correct: false, explanation: "Only one cell above and one cell to the left are read." },
        ],
      },
    ],
    spaceInsight:
      "Row i reads row i − 1 and itself, so one 1-D array of length A + 1 suffices: for each coin, sweep a <em>upward</em> and set dp[a] = min(dp[a], 1 + dp[a − c]). It's the opposite direction from 0/1 knapsack, because here reusing the coin is allowed. Memory is O(A).",
  },

  /* ---------- 9. Playground ---------- */
  renderPlayground(el, api) {
    const st = api.state;
    const fmt = api.fmt;
    const { coins, amount, dp, best, pathCells, used } = this.solve(st.customCoins, st.customAmount);
    let rows = `<tr><th>Coins \\ Amount</th>`;
    for (let a = 0; a <= amount; a++) rows += `<th>${a}</th>`;
    rows += `</tr>`;
    for (let i = 0; i <= coins.length; i++) {
      rows += `<tr><th>${i === 0 ? "∅" : `+${coins[i - 1]}¢`}</th>`;
      for (let a = 0; a <= amount; a++) {
        rows += `<td class="cell-clickable ${pathCells.has(`${i},${a}`) ? "path-cell" : ""}"
          onclick="DPStudio.act('inspectFinal', ${i}, ${a})">${fmt(dp[i][a])}</td>`;
      }
      rows += `</tr>`;
    }
    const editor = coins
      .map(
        (c, idx) => `
        <label class="coin-edit">
          <input type="number" min="1" max="25" value="${c}" style="width:62px;"
            onchange="DPStudio.act('updateCoin', ${idx}, this.value)" />¢
          ${coins.length > 1 ? `<button class="btn-secondary btn-x" onclick="DPStudio.act('removeCoinType', ${idx})" aria-label="Remove coin">✕</button>` : ""}
        </label>`
      )
      .join("");

    el.innerHTML = `
      <h2>9. Playground</h2>
      <p>Invent your own currency (up to ${this.maxCoins} coin types) and pick an amount (up to ${this.maxAmount}). Can you find a coin system where the greedy cashier fails?</p>
      <div class="subcard" style="margin-bottom:16px;">
        <div class="controls-row" style="margin-top:0;">
          <strong>Coin types:</strong> ${editor}
          ${coins.length < this.maxCoins ? `<button class="btn-secondary" onclick="DPStudio.act('addCoinType')">+ Add Coin</button>` : ""}
        </div>
        <div class="controls-row">
          <label><strong>Amount A: ${amount}</strong>
            <input type="range" min="1" max="${this.maxAmount}" value="${amount}" oninput="DPStudio.act('setAmount', this.value)"
              style="vertical-align:middle; margin-left:8px;" />
          </label>
        </div>
      </div>
      <div class="matrix-layout">
        <div class="table-scroll"><table class="dp-grid compact">${rows}</table></div>
        <div class="inspector" id="final-inspector">
          <h3>${best === Infinity ? "Impossible" : `Fewest coins = ${best}`}</h3>
          ${
            best === Infinity
              ? `<p class="muted-small">No combination of {${coins.join(", ")}} makes ${amount}.</p>`
              : `<p>${used.map((c) => `<span class="coin small">${c}¢</span>`).join(" ")}</p>`
          }
          <p class="muted-small">${this.greedyNote(coins, amount, best)}</p>
          <p class="muted-small">Green cells trace the optimal choices. Click any cell to inspect it.</p>
        </div>
      </div>`;
  },

  greedyNote(coins, amount, best) {
    const sorted = [...coins].sort((x, y) => y - x);
    let left = amount;
    let count = 0;
    for (const c of sorted) {
      while (c <= left) { left -= c; count++; }
    }
    if (left > 0) return best === Infinity ? "The greedy cashier gets stuck too." : `The greedy cashier gets stuck with ${left}¢ still owed, but DP finds a way.`;
    if (count === best) return `The greedy cashier also uses ${count} coins here.`;
    return `<strong>Greedy fails:</strong> biggest-coin-first uses ${count} coins, DP uses ${best}.`;
  },

  solve(rawCoins, amount) {
    const coins = [...rawCoins];
    const n = coins.length;
    const dp = Array.from({ length: n + 1 }, () => Array(amount + 1).fill(Infinity));
    for (let i = 0; i <= n; i++) dp[i][0] = 0;
    for (let i = 1; i <= n; i++) {
      const c = coins[i - 1];
      for (let a = 1; a <= amount; a++) {
        dp[i][a] = c > a ? dp[i - 1][a] : Math.min(dp[i - 1][a], 1 + dp[i][a - c]);
      }
    }
    const best = dp[n][amount];
    const pathCells = new Set();
    const used = [];
    if (best !== Infinity) {
      let i = n;
      let a = amount;
      pathCells.add(`${i},${a}`);
      while (a > 0 && i > 0) {
        if (dp[i][a] === dp[i - 1][a]) i--;
        else {
          used.push(coins[i - 1]);
          a -= coins[i - 1];
        }
        pathCells.add(`${i},${a}`);
      }
    }
    return { coins, amount, dp, best, pathCells, used };
  },
};
