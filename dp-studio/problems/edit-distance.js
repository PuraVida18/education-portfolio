window.DP_PROBLEMS["edit-distance"] = {
  id: "edit-distance",
  title: "Edit Distance (Levenshtein)",
  subtitle: "Transform one string into another using the fewest single-character edits.",
  maxInputLen: 8,

  initState() {
    return {
      sandboxChars: this.intuition.wordA.split(""),
      sandboxEdits: 0,
      finalWordA: "KITTEN",
      finalWordB: "SITTING",
    };
  },

  /* ---------- 1. Build Intuition ---------- */
  intuition: {
    prompt:
      "Spellcheckers and DNA aligners measure similarity with <strong>edit distance</strong>: the minimum number of single-character insertions, deletions, or replacements that turn word A into word B.",
    wordA: "SNOW",
    wordB: "SUN",
    optimalMoves: 3,
  },

  renderIntuition(el, api) {
    const { wordA, wordB, optimalMoves } = this.intuition;
    const st = api.state;
    const tilesA = st.sandboxChars
      .map((c, idx) => `<div class="tile ${wordB[idx] === c ? "match" : ""}">${api.esc(c)}</div>`)
      .join("");
    const tilesB = wordB.split("").map((c) => `<div class="tile">${c}</div>`).join("");
    let posOptions = "";
    for (let i = 0; i <= st.sandboxChars.length; i++) {
      posOptions += `<option value="${i}">Position ${i}${i < st.sandboxChars.length ? ` ('${api.esc(st.sandboxChars[i])}')` : " (end)"}</option>`;
    }

    el.innerHTML = `
      <p><strong>Goal:</strong> turn <code>"${wordA}"</code> into <code>"${wordB}"</code> in as few edits as possible.</p>
      <div class="word-arena">
        <div>
          <div class="word-label">Current word (${st.sandboxEdits} edits)</div>
          <div class="tiles">${tilesA}</div>
        </div>
        <div style="font-size:22px; color:var(--muted);">→</div>
        <div>
          <div class="word-label">Target word</div>
          <div class="tiles">${tilesB}</div>
        </div>
      </div>
      <div class="controls-row">
        <select id="sb-op">
          <option value="replace">Replace at</option>
          <option value="delete">Delete at</option>
          <option value="insert">Insert before</option>
        </select>
        <select id="sb-pos">${posOptions}</select>
        <input type="text" id="sb-char" maxlength="1" placeholder="Letter" style="width:72px; text-transform:uppercase;" />
        <button class="btn-primary" onclick="DPStudio.act('applyEdit')">Apply Edit</button>
        <button class="btn-secondary" onclick="DPStudio.act('resetSandbox')">Reset</button>
      </div>`;

    if (st.sandboxChars.join("") === wordB) {
      const optimal = st.sandboxEdits === optimalMoves;
      api.feedback(
        optimal ? "good" : "warn",
        optimal
          ? `<strong>Optimal!</strong> ${optimalMoves} edits is the minimum. But how could a computer be <em>sure</em> nothing shorter exists? That is what the next steps build.`
          : `You reached <code>"${wordB}"</code> in ${st.sandboxEdits} edits. The minimum is ${optimalMoves}. Try again, or move on to Step 2.`
      );
      api.complete();
    }
  },

  actions: {
    applyEdit(api) {
      const st = api.state;
      const op = document.getElementById("sb-op").value;
      const pos = parseInt(document.getElementById("sb-pos").value, 10);
      const ch = document.getElementById("sb-char").value.trim().toUpperCase();
      if (op === "replace" && pos < st.sandboxChars.length && ch) st.sandboxChars[pos] = ch;
      else if (op === "delete" && pos < st.sandboxChars.length) st.sandboxChars.splice(pos, 1);
      else if (op === "insert" && ch) st.sandboxChars.splice(pos, 0, ch);
      else {
        api.feedback("warn", op === "delete" ? "Pick a position that holds a letter." : "Type a letter first.");
        return;
      }
      st.sandboxEdits++;
      api.rerender();
    },
    resetSandbox(api) {
      api.state.sandboxChars = api.problem.intuition.wordA.split("");
      api.state.sandboxEdits = 0;
      api.rerender();
    },
    computeWords(api) {
      const maxLen = api.problem.maxInputLen;
      const clean = (id) => document.getElementById(id).value.trim().replace(/[^a-zA-Z]/g, "").slice(0, maxLen);
      api.state.finalWordA = clean("final-a");
      api.state.finalWordB = clean("final-b");
      api.rerender();
    },
    inspectFinal(api, i, j) {
      const { a, b, dp } = api.problem.solve(api.state.finalWordA, api.state.finalWordB);
      const insp = document.getElementById("final-inspector");
      const prefA = a.slice(0, i);
      const prefB = b.slice(0, j);
      if (i === 0 || j === 0) {
        insp.innerHTML = `
          <h3>dp[${i}][${j}] = ${dp[i][j]}</h3>
          <p>Base case: turning <code>"${prefA}"</code> into <code>"${prefB}"</code> takes ${dp[i][j]} ${i === 0 ? "insertions" : "deletions"}.</p>`;
        return;
      }
      const same = a[i - 1] === b[j - 1];
      insp.innerHTML = `
        <h3>dp[${i}][${j}] = ${dp[i][j]}</h3>
        <p>Subproblem: <code>"${prefA}"</code> → <code>"${prefB}"</code></p>
        <p>Last letters: <strong>'${a[i - 1]}'</strong> vs <strong>'${b[j - 1]}'</strong> (${same ? "match: copy the diagonal" : "mismatch: 1 + cheapest neighbour"})</p>
        <ul style="padding-left:18px; font-size:13px;">
          <li>↖ Diagonal <code>dp[${i - 1}][${j - 1}]</code> = ${dp[i - 1][j - 1]}</li>
          <li>↑ Top <code>dp[${i - 1}][${j}]</code> = ${dp[i - 1][j]}</li>
          <li>← Left <code>dp[${i}][${j - 1}]</code> = ${dp[i][j - 1]}</li>
        </ul>`;
    },
  },

  /* ---------- 2. Why DP Fits ---------- */
  whyDp: {
    question: "How could solving a smaller problem help solve this one?",
    options: [
      {
        id: "last_step",
        text: "Decide what happens to the last letters (keep, replace, delete, or insert). What remains is the same problem on shorter prefixes.",
        correct: true,
        explanation:
          "Spot on! Every edit sequence ends with one decision about the last letters, which leaves a strictly smaller pair of prefixes. Different edit paths keep reaching the <em>same</em> prefix pairs, so saving each answer avoids exponential recomputation.",
      },
      {
        id: "split_halves",
        text: "Split both words in half, solve the left halves and the right halves separately, and add the two answers.",
        correct: false,
        explanation:
          "Insertions and deletions shift letters across the midpoint. For ABCD → BCDE the halves AB→BC and CD→DE cost 2 each (4 total), but deleting A and appending E costs just 2.",
      },
      {
        id: "greedy_first",
        text: "Scan left to right and fix each mismatched letter the moment you see it, never revisiting earlier letters.",
        correct: false,
        explanation:
          "Local fixes break as soon as one word has an extra letter. For TRAIN → RAIN, fixing letters left to right replaces T→R, R→A, A→I, I→N and then deletes the last N: 5 edits. Deleting the T costs 1.",
      },
    ],
    comparison: {
      title: "Why Naive Recursion Explodes",
      description:
        "Without memory, every mismatch branches 3 ways: <strong>delete</strong> <code>(i−1, j)</code>, <strong>insert</strong> <code>(i, j−1)</code>, <strong>replace</strong> <code>(i−1, j−1)</code>. The slider counts the calls this makes on two words of length n with no letters in common.",
      sliderLabel: "Word length (m = n)",
      min: 2,
      max: 12,
      defaultVal: 4,
      naiveLabel: "Naive recursive calls",
      naiveFn: (n) => {
        // f(i, j) = 1 + f(i-1, j) + f(i, j-1) + f(i-1, j-1), with f = 1 on the boundary
        const f = Array.from({ length: n + 1 }, () => Array(n + 1).fill(1));
        for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) f[i][j] = 1 + f[i - 1][j] + f[i][j - 1] + f[i - 1][j - 1];
        return f[n][n];
      },
      dpLabel: "Distinct prefix subproblems (n + 1)²",
      dpFn: (n) => (n + 1) * (n + 1),
    },
    tree: {
      caption: "<code>\"NO\"</code> → <code>\"YES\"</code> (no letters in common)",
      legend: "Each box (i, j) is the call “edit the first i letters of NO into the first j letters of YES”. A mismatch branches into delete, insert, and replace. A match goes straight to the diagonal.",
      root: { i: 2, j: 3 },
      maxNodes: 90,
      key: (st) => `${st.i},${st.j}`,
      label: (st) => `${st.i},${st.j}`,
      describe: (key) => `Subproblem (${key})`,
      children(st) {
        const a = "NO";
        const b = "YES";
        if (st.i === 0 || st.j === 0) return [];
        if (a[st.i - 1] === b[st.j - 1]) return [{ state: { i: st.i - 1, j: st.j - 1 }, edge: "keep" }];
        return [
          { state: { i: st.i - 1, j: st.j }, edge: "del" },
          { state: { i: st.i, j: st.j - 1 }, edge: "ins" },
          { state: { i: st.i - 1, j: st.j - 1 }, edge: "rep" },
        ];
      },
    },
  },

  /* ---------- 3. Define Subproblem ---------- */
  defineSubproblem: {
    prompt:
      "If a smaller problem helps, which smaller problem exactly? Build the definition in plain English first:",
    parts: [
      {
        id: "quantity",
        label: "What should each smaller problem compute?",
        choices: [
          { value: "shared_letters", label: "The number of identical letters in the same positions" },
          { value: "min_edits", label: "The minimum number of edits needed" },
          { value: "length_diff", label: "The difference in length between the two pieces" },
        ],
        correct: "min_edits",
      },
      {
        id: "scope",
        label: "Between which two pieces of word A and word B?",
        choices: [
          { value: "single_pair", label: "between the i-th letter of A and the j-th letter of B alone" },
          { value: "prefixes", label: "to turn the first i letters of A into the first j letters of B" },
          { value: "anagrams", label: "between any i letters of A and any j letters of B" },
        ],
        correct: "prefixes",
      },
    ],
    distractorCritiques: {
      shared_letters: "Counting matching positions doesn't tell us whether a mismatch is fixed by one replacement or needs insertions and deletions.",
      length_diff: "Length difference ignores mismatched letters: CAT and DOG have length difference 0, yet need 3 edits.",
      single_pair: "Two isolated letters ignore all the edits needed to line up the letters before them.",
      anagrams: "Order matters in strings. Arbitrary subsets of letters throw the order away.",
    },
    notationBridge:
      "Now that the idea is clear, we give it a compact name: let <code>dp[i][j]</code> be the <strong>minimum number of edits that turn the first <code>i</code> letters of <code>A</code> into the first <code>j</code> letters of <code>B</code></strong>. The final answer is <code>dp[len(A)][len(B)]</code>.",
  },

  /* ---------- 4. Fill the Table ---------- */
  visualize: {
    wordA: "SNOW",
    wordB: "SUN",
    prompt: "Fill in <strong>every</strong> cell: dp[i][j] is the fewest edits that turn the first i letters of SNOW into the first j letters of SUN. The bottom-right cell is the answer to the whole problem.",
    truth: [
      [0, 1, 2, 3],
      [1, 0, 1, 2],
      [2, 1, 1, 1],
      [3, 2, 2, 2],
      [4, 3, 3, 3],
    ],
    successNote: "Every entry came from its top, left, and diagonal neighbours, which were already known. The bottom-right cell, 3, is the edit distance from SNOW to SUN.",
    axes() {
      const { wordA, wordB } = this;
      return {
        corner: "A \\ B",
        colHeaders: Array.from({ length: wordB.length + 1 }, (_, j) => `"${wordB.slice(0, j)}"`),
        rowHeaders: Array.from({ length: wordA.length + 1 }, (_, i) => `"${wordA.slice(0, i)}"`),
      };
    },
    meaning(i, j) {
      return `The fewest edits (insert, delete or replace one letter) that turn <code>"${this.wordA.slice(0, i)}"</code> into <code>"${this.wordB.slice(0, j)}"</code>.`;
    },
    guide(i, j, val) {
      const { wordA, wordB } = this;
      const show = (a, b) => (val(a, b) === null ? "?" : DPStudio.fmt(val(a, b)));
      if (i === 0 || j === 0) {
        const word = i === 0 ? wordB.slice(0, j) : wordA.slice(0, i);
        return {
          deps: [],
          html: `<p class="guide-ask">${
            i === 0 && j === 0
              ? "Both words are empty. How many edits does it take to turn nothing into nothing?"
              : i === 0
              ? `You start from the empty word and must end with <code>"${word}"</code>. Deleting or replacing is impossible (there is nothing to delete). What's the only way, and how many edits does it take?`
              : `You start from <code>"${word}"</code> and must end with the empty word. What's the only way, and how many edits does it take?`
          }</p>`,
        };
      }
      const a = wordA[i - 1];
      const b = wordB[j - 1];
      return {
        deps: [
          [i - 1, j - 1, "dep-diag"],
          [i - 1, j, "dep-top"],
          [i, j - 1, "dep-left"],
        ],
        html: `
          <p class="guide-ask">Look at the last letters: <strong>'${a}'</strong> and <strong>'${b}'</strong>. Then pick the cheapest of three options:</p>
          <div class="legend-item" style="background:var(--purple-soft); color:#581c87;">
            <span>↖ Keep '${a}' if it equals '${b}', or replace it with '${b}': dp[${i - 1}][${j - 1}] = ${show(i - 1, j - 1)}, plus 0 if they match, 1 if not</span>
          </div>
          <div class="legend-item" style="background:var(--amber-soft); color:#78350f;">
            <span>↑ Delete '${a}', then turn "${wordA.slice(0, i - 1)}" into "${wordB.slice(0, j)}": 1 + dp[${i - 1}][${j}] = 1 + ${show(i - 1, j)}</span>
          </div>
          <div class="legend-item" style="background:#e0f2fe; color:#075985;">
            <span>← Turn "${wordA.slice(0, i)}" into "${wordB.slice(0, j - 1)}", then insert '${b}': dp[${i}][${j - 1}] + 1 = ${show(i, j - 1)} + 1</span>
          </div>`,
      };
    },
    explain(i, j) {
      const { wordA, wordB, truth } = this;
      if (i === 0 && j === 0) return "Two empty words are already equal: 0 edits.";
      if (i === 0) return `Insert all ${j} letter${j > 1 ? "s" : ""} of "${wordB.slice(0, j)}".`;
      if (j === 0) return `Delete all ${i} letter${i > 1 ? "s" : ""} of "${wordA.slice(0, i)}".`;
      const same = wordA[i - 1] === wordB[j - 1];
      const diag = truth[i - 1][j - 1] + (same ? 0 : 1);
      return `'${wordA[i - 1]}' ${same ? "=" : "≠"} '${wordB[j - 1]}', so min(${same ? "keep" : "replace"} ${truth[i - 1][j - 1]} + ${same ? 0 : 1}, delete 1 + ${truth[i - 1][j]}, insert ${truth[i][j - 1]} + 1) = min(${diag}, ${1 + truth[i - 1][j]}, ${truth[i][j - 1] + 1}).`;
    },
  },

  /* ---------- 5. Recurrence ---------- */
  recurrence: {
    prompt: "Read the comments and assemble the transition for an interior cell (i, j):",
    lines: [
      "# 1. Do the last letters of the two prefixes match?",
      "if {{0}}:",
      "    # No edit needed: carry over the cost of the two shorter prefixes",
      "    dp[i][j] = {{1}}",
      "else:",
      "    # 2. They differ: pay 1 edit plus the cheapest of the three options:",
      "    #    delete A's last letter / insert B's last letter / replace A's last letter with B's",
      "    dp[i][j] = {{2}} + min({{3}}, {{4}}, {{5}})",
    ],
    expected: ["A[i - 1] == B[j - 1]", "dp[i - 1][j - 1]", "1", "dp[i - 1][j]", "dp[i][j - 1]", "dp[i - 1][j - 1]"],
    commutative: [[3, 4, 5]], // operands of + / min may go in either order
    tokens: ["A[i - 1] == B[j - 1]", "A[i] == B[j]", "dp[i - 1][j - 1]", "dp[i - 1][j]", "dp[i][j - 1]", "1", "0"],
    hints: [
      "The first i letters of A are A[0] … A[i − 1], so the last one is A[i − 1].",
      "A match costs nothing, so the cost is whatever both shorter prefixes cost.",
      "Every one of the three edits costs exactly one operation.",
      "The three arguments of min are the three edits, in any order. Delete A's last letter: A has i − 1 letters left and B still has j.",
      "The three arguments of min are the three edits, in any order. Insert B's last letter: it is matched, so B has j − 1 letters left and A still has i.",
      "The three arguments of min are the three edits, in any order. Replace: both last letters are matched, so both prefixes shrink.",
    ],
    successNote: "All that's missing are the boundary values, where the recurrence would look outside the table.",
  },

  /* ---------- 6. Base Cases ---------- */
  baseCases: {
    prompt:
      "Before filling interior cells we must initialize row 0 (turning \"\" into the first j letters of B) and column 0 (turning the first i letters of A into \"\"):",
    fields: [
      {
        id: "row0",
        label: "dp[0][j] = ",
        placeholder: "expression in j",
        expectedRegex: /^j$/,
        hint: "Turning the empty string into a word of length j takes j insertions.",
      },
      {
        id: "col0",
        label: "dp[i][0] = ",
        placeholder: "expression in i",
        expectedRegex: /^i$/,
        hint: "Turning a word of length i into the empty string takes i deletions.",
      },
    ],
    successNote: "With row 0 and column 0 filled, every interior cell is well-defined.",
  },

  /* ---------- 7. Write the Program ---------- */
  algorithm: {
    fillOrder: {
      question: "Cell (i, j) reads its top, left, and top-left neighbours. Which fill orders guarantee those are ready?",
      options: [
        { id: "rows", label: "Row by row from the top, each row left to right", valid: true, explanation: "✓ Top and top-left are in finished rows. Left was just filled." },
        { id: "cols", label: "Column by column from the left, each column top to bottom", valid: true, explanation: "✓ The mirror image of row-by-row. The dependencies are symmetric." },
        { id: "diag", label: "Anti-diagonals: all cells with i + j = 2, then i + j = 3, …", valid: true, explanation: "✓ All three neighbours have a smaller i + j. (Parallel solvers use this order.)" },
        { id: "row_rl", label: "Row by row from the top, each row right to left", valid: false, explanation: "✗ The left neighbour dp[i][j − 1] hasn't been computed yet." },
        { id: "bottom", label: "Row by row from the bottom row up", valid: false, explanation: "✗ The top neighbours are still empty." },
      ],
      takeaway: "Any order that finishes the top, left, and top-left neighbours first works. The program below uses the simplest one.",
    },
    code: `def edit_distance(a: str, b: str) -> int:
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j

    for i in range({{i0}}, {{i1}}):
        for j in range({{j0}}, {{j1}}):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])

    return {{ret}}`,
    blanks: {
      i0: { label: "first row", width: 3, placeholder: "start", hint: "Row 0 is a base case that is already filled. Where do interior rows start?" },
      i1: { label: "row stop", width: 5, placeholder: "stop", hint: "range(start, stop) stops <em>before</em> stop, and the last row index is m." },
      j0: { label: "first column", width: 3, placeholder: "start", hint: "Column 0 is a base case too." },
      j1: { label: "column stop", width: 5, placeholder: "stop", hint: "The last column index is n." },
      ret: { label: "return value", width: 9, placeholder: "answer", hint: "Which cell compares the <em>whole</em> of a with the whole of b?" },
    },
    names: ["a", "b", "m", "n", "dp", "i", "j"],
    run(f, { a, b }, rt) {
      const m = a.length;
      const n = b.length;
      const dp = rt.list2d(m + 1, n + 1, 0);
      for (let i = 0; i <= m; i++) dp[i][0] = i;
      for (let j = 0; j <= n; j++) dp[0][j] = j;
      const env = { a, b, m, n, dp };
      for (const i of rt.range(f.i0(env), f.i1(env))) {
        env.i = i;
        for (const j of rt.range(f.j0(env), f.j1(env))) {
          env.j = j;
          const up = rt.ix(dp, i - 1);
          if (rt.ix(a, i - 1) === rt.ix(b, j - 1)) rt.set(dp, i, j, rt.ix(up, j - 1));
          else rt.set(dp, i, j, 1 + Math.min(rt.ix(up, j), rt.ix(rt.ix(dp, i), j - 1), rt.ix(up, j - 1)));
        }
      }
      delete env.i;
      delete env.j;
      return f.ret(env);
    },
    tests: [
      { label: 'edit_distance("SNOW", "SUN")', input: { a: "SNOW", b: "SUN" } },
      { label: 'edit_distance("KITTEN", "SITTING")', input: { a: "KITTEN", b: "SITTING" } },
      { label: 'edit_distance("TRAIN", "RAIN")', input: { a: "TRAIN", b: "RAIN" } },
      { label: 'edit_distance("", "ABC")', input: { a: "", b: "ABC" } },
      { label: 'edit_distance("AB", "")', input: { a: "AB", b: "" } },
      { label: 'edit_distance("SAME", "SAME")', input: { a: "SAME", b: "SAME" } },
    ],
    expected(input) {
      return window.DP_PROBLEMS["edit-distance"].solve(input.a, input.b).distance;
    },
    successNote: "Your loops visit every interior cell exactly once, after all its dependencies.",
  },

  /* ---------- 8. Runtime & Space ---------- */
  runtime: {
    questions: [
      {
        id: "table_size",
        prompt: "1. For words of lengths m and n, how big is the table?",
        choices: [
          { id: "mn_plus", label: "(m + 1) × (n + 1) cells: O(m · n) space", correct: true, explanation: "Correct! Rows run over prefix lengths 0..m and columns over 0..n." },
          { id: "m_plus_n", label: "m + n cells: O(m + n) space", correct: false, explanation: "We need an answer for every <em>pair</em> (i, j), not one per prefix length." },
          { id: "exp_cells", label: "3^(m + n) cells: exponential space", correct: false, explanation: "That's roughly the size of the naive recursion tree, not the number of distinct prefix pairs." },
        ],
      },
      {
        id: "cell_visits",
        prompt: "2. How much work does the program do per cell?",
        choices: [
          { id: "const_visits", label: "Constant: one write plus at most 3 reads", correct: true, explanation: "Exactly. Each cell is written once and read by at most its 3 neighbours (right, below, diagonal). Total time is O(m · n)." },
          { id: "mn_visits", label: "It scans the whole table: O(m · n) per cell", correct: false, explanation: "A cell only looks at 3 immediate neighbours, never the whole table." },
          { id: "n_visits", label: "It scans a whole row: O(n) per cell", correct: false, explanation: "Only one step up, one left, and one diagonal. No scanning." },
        ],
      },
    ],
    spaceInsight:
      "Row i only reads row i − 1. If we only need the distance (not the edits themselves), we can keep just 2 rows. Putting the shorter word along the columns cuts memory from O(m · n) to O(min(m, n)).",
  },

  /* ---------- 9. Playground ---------- */
  renderPlayground(el, api) {
    const maxLen = this.maxInputLen;
    const { a, b, dp, distance, pathCells, steps } = this.solve(api.state.finalWordA, api.state.finalWordB);
    let rows = `<tr><th>A \\ B</th>`;
    for (let j = 0; j <= b.length; j++) rows += `<th>"${b.slice(0, j)}"</th>`;
    rows += `</tr>`;
    for (let i = 0; i <= a.length; i++) {
      rows += `<tr><th>"${a.slice(0, i)}"</th>`;
      for (let j = 0; j <= b.length; j++) {
        rows += `<td class="cell-clickable ${pathCells.has(`${i},${j}`) ? "path-cell" : ""}"
          onclick="DPStudio.act('inspectFinal', ${i}, ${j})">${dp[i][j]}</td>`;
      }
      rows += `</tr>`;
    }

    el.innerHTML = `
      <h2>9. Playground</h2>
      <p>Enter any two words (up to <strong>${maxLen} letters</strong> each) to build the full table, trace an optimal sequence of edits, and inspect any cell.</p>
      <div class="controls-row" style="margin-bottom:16px;">
        <label>Word A: <input type="text" id="final-a" maxlength="${maxLen}" value="${a}" style="width:130px; text-transform:uppercase;" /></label>
        <label>Word B: <input type="text" id="final-b" maxlength="${maxLen}" value="${b}" style="width:130px; text-transform:uppercase;" /></label>
        <button class="btn-primary" onclick="DPStudio.act('computeWords')">Compute Table</button>
      </div>
      <div class="matrix-layout">
        <div class="table-scroll"><table class="dp-grid">${rows}</table></div>
        <div class="inspector" id="final-inspector">
          <h3>Edit Distance = ${distance}</h3>
          <p class="muted-small">Green cells trace one optimal path from <code>("", "")</code> to <code>("${a}", "${b}")</code>. Click any cell to inspect it.</p>
          <ol style="padding-left:18px; margin:8px 0; font-size:13px;">
            ${steps.length ? steps.map((x) => `<li>${x}</li>`).join("") : "<li>The words are already identical!</li>"}
          </ol>
        </div>
      </div>`;
  },

  solve(rawA, rawB) {
    const a = rawA.toUpperCase();
    const b = rawB.toUpperCase();
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }

    const pathCells = new Set([`${m},${n}`]);
    const steps = [];
    let i = m;
    let j = n;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
        steps.unshift(`Keep '${a[i - 1]}' (cost 0)`);
        i--; j--;
      } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
        steps.unshift(`Replace '${a[i - 1]}' → '${b[j - 1]}' (cost 1)`);
        i--; j--;
      } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
        steps.unshift(`Delete '${a[i - 1]}' (cost 1)`);
        i--;
      } else {
        steps.unshift(`Insert '${b[j - 1]}' (cost 1)`);
        j--;
      }
      pathCells.add(`${i},${j}`);
    }
    return { a, b, dp, distance: dp[m][n], pathCells, steps };
  },
};
