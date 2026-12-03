/*
 * Triples Lab — math input.
 *
 * A small, safe expression evaluator (no eval) so learners can answer with the
 * reasoning instead of the arithmetic:  12C3,  C(12,3),  nCr(12,3),  12 choose 3,
 * 5!,  3^4,  81*40/3,  81x40/3,  220/79,  3%,  12·11·10/3!,  sqrt(81) …
 *
 * Grammar (lowest to highest precedence):
 *   sum     := product (("+" | "-") product)*
 *   product := choose (("*" | "/" | "x" | implicit) choose)*
 *   choose  := unary (("C" | "choose") unary)?        e.g. 12C3
 *   unary   := ("-" | "+") unary | power
 *   power   := postfix ("^" unary)?                   right-associative
 *   postfix := primary ("!" | "%")*
 *   primary := number | variable | "(" sum ")" | func "(" sum ("," sum)* ")"
 *
 * Variables (n, k, d …) are allowed when an environment is passed, so formula
 * answers like 3^n(3^n-1)/6 or kC3/(3^n-2) can be checked at several values.
 * Juxtaposed letters split into variables: "2n", "kC3", "nCd".
 */
const MathInput = (() => {
  const FUNCS = {
    c: [2, (n, k) => choose(n, k)],
    ncr: [2, (n, k) => choose(n, k)],
    choose: [2, (n, k) => choose(n, k)],
    binom: [2, (n, k) => choose(n, k)],
    comb: [2, (n, k) => choose(n, k)],
    npr: [2, (n, k) => factorial(n) / factorial(n - k)],
    p: [2, (n, k) => factorial(n) / factorial(n - k)],
    sqrt: [1, (x) => Math.sqrt(x)],
    fact: [1, (x) => factorial(x)],
  };

  function factorial(n) {
    if (!Number.isInteger(n) || n < 0) throw new Error("factorial needs a whole number ≥ 0");
    if (n > 170) return Infinity;
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }
  function choose(n, k) {
    if (!Number.isInteger(n) || !Number.isInteger(k)) throw new Error("C(n, k) needs whole numbers");
    if (k < 0 || k > n) return 0;
    let r = 1;
    for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
    return Math.round(r);
  }

  const KEYWORDS = new Set(["pi", "inf", "infinity", "choose", "x"]);
  function tokenize(src, vars = new Set()) {
    const s = String(src)
      .replace(/[−–]/g, "-")
      .replace(/[×·⋅∙]/g, "*")
      .replace(/÷/g, "/")
      .replace(/\*\*/g, "^")
      .replace(/√/g, "sqrt");
    const out = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }
      const num = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (num) { out.push({ t: "num", v: parseFloat(num[1]) }); i += num[1].length; continue; }
      const id = /^[a-zA-Z]+/.exec(s.slice(i));
      if (id) {
        const word = id[0];
        const known = FUNCS[word.toLowerCase()] || KEYWORDS.has(word.toLowerCase()) || vars.has(word);
        // "kC3" or "nCd": split a run of letters into single variables and the C operator.
        if (!known && word.length > 1 && [...word].every((ch) => vars.has(ch) || ch === "C" || ch === "c")) {
          for (const ch of word) out.push({ t: "id", v: ch });
        } else out.push({ t: "id", v: word });
        i += word.length;
        continue;
      }
      if ("+-*/^!%(),".includes(ch)) { out.push({ t: ch }); i++; continue; }
      throw new Error(`unexpected “${ch}”`);
    }
    return out;
  }

  function parse(src, env = {}) {
    const toks = tokenize(src, new Set(Object.keys(env)));
    let p = 0;
    const peek = () => toks[p];
    const isId = (tok, ...names) => tok && tok.t === "id" && names.includes(tok.v.toLowerCase());
    const expect = (t) => {
      if (!peek() || peek().t !== t) throw new Error(t === ")" ? "missing “)”" : `expected “${t}”`);
      p++;
    };
    // Can the current token start a new operand (for implicit multiplication)?
    const startsOperand = () => {
      const tok = peek();
      if (!tok) return false;
      if (tok.t === "num" || tok.t === "(") return true;
      return tok.t === "id" && !isId(tok, "x", "choose") && !((tok.v === "C" || tok.v === "c") && !(tok.v in env));
    };

    function sum() {
      let v = product();
      while (peek() && (peek().t === "+" || peek().t === "-")) {
        const op = toks[p++].t;
        const r = product();
        v = op === "+" ? v + r : v - r;
      }
      return v;
    }
    function product() {
      let v = chooseExpr();
      for (;;) {
        const tok = peek();
        if (tok && (tok.t === "*" || tok.t === "/" || isId(tok, "x"))) {
          p++;
          const r = chooseExpr();
          v = tok.t === "/" ? v / r : v * r;
        } else if (startsOperand()) {
          v *= chooseExpr(); // implicit: 2(3+4), 3 sqrt(9)
        } else return v;
      }
    }
    function chooseExpr() {
      const v = unary();
      const tok = peek();
      // Infix nCk: "12C3", "12 c 3", "12 choose 3" — but "C(" right after a number is still infix.
      if (tok && tok.t === "id" && (tok.v === "C" || tok.v === "c" || isId(tok, "choose"))) {
        p++;
        return choose(v, unary());
      }
      return v;
    }
    function unary() {
      const tok = peek();
      if (tok && (tok.t === "-" || tok.t === "+")) {
        p++;
        const v = unary();
        return tok.t === "-" ? -v : v;
      }
      return power();
    }
    function power() {
      const base = postfix();
      if (peek() && peek().t === "^") {
        p++;
        return Math.pow(base, unary());
      }
      return base;
    }
    function postfix() {
      let v = primary();
      while (peek() && (peek().t === "!" || peek().t === "%")) {
        v = toks[p++].t === "!" ? factorial(v) : v / 100;
      }
      return v;
    }
    function primary() {
      const tok = peek();
      if (!tok) throw new Error("the expression ends too early");
      if (tok.t === "num") { p++; return tok.v; }
      if (tok.t === "(") {
        p++;
        const v = sum();
        expect(")");
        return v;
      }
      if (tok.t === "id") {
        if (Object.prototype.hasOwnProperty.call(env, tok.v)) { p++; return env[tok.v]; }
        const name = tok.v.toLowerCase();
        if (name === "pi") { p++; return Math.PI; }
        if (name === "inf" || name === "infinity") { p++; return Infinity; }
        const f = FUNCS[name];
        if (!f) throw new Error(tok.v.length === 1 ? `“${tok.v}” has no value here: type a number` : `unknown name “${tok.v}”`);
        p++;
        expect("(");
        const args = [sum()];
        while (peek() && peek().t === ",") { p++; args.push(sum()); }
        expect(")");
        if (args.length !== f[0]) throw new Error(`${tok.v}(…) takes ${f[0]} number${f[0] > 1 ? "s" : ""}`);
        return f[1](...args);
      }
      throw new Error(`unexpected “${tok.t}”`);
    }

    if (!toks.length) throw new Error("empty");
    const v = sum();
    if (p < toks.length) throw new Error(`unexpected “${toks[p].t === "num" ? toks[p].v : toks[p].v || toks[p].t}”`);
    return v;
  }

  /** { ok, value, error } — never throws. */
  function evaluate(src, env = {}) {
    try {
      const value = parse(src, env);
      if (Number.isNaN(value)) return { ok: false, error: "not a number" };
      return { ok: true, value };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }

  /** Pretty value for the live preview: integers exactly, others to 4 significant digits. */
  function show(v) {
    if (!Number.isFinite(v)) return v > 0 ? "∞" : "−∞";
    if (Number.isInteger(v)) return v.toLocaleString("en-US");
    const r = Number(v.toPrecision(4));
    return String(r);
  }

  /**
   * Does `value` answer `target`? Integer targets must match exactly.
   * Other targets accept any rounding the learner wrote with at least
   * 2 significant digits (2.8, 2.78, 0.013 for 1/79 …), or an exact expression.
   */
  /**
   * Is `value` (typed as `src`) the right answer `target`?
   * - Expressions must be exact: 1/81 is NOT accepted for 1/79, even though they're close.
   * - A plain decimal (0.0127, 2.78, 40%) is accepted when it is the answer rounded or
   *   cut off at the last digit typed, with at least 3 significant digits.
   * Returns { ok } or { ok: false, close } (close = right digits, too few of them).
   */
  const MIN_SIG = 3;
  function judge(src, value, target, { integer = false } = {}) {
    if (!Number.isFinite(value)) return { ok: false };
    if (Math.abs(value - target) <= 1e-9 * Math.max(1, Math.abs(target))) return { ok: true };
    if (integer) return { ok: false };
    const m = /^\s*(\d*)\.?(\d*)\s*(%?)\s*$/.exec(String(src));
    if (!m || !(m[1] + m[2])) return { ok: false };
    const unit = Math.pow(10, -(m[2].length + (m[3] ? 2 : 0)));
    if (Math.abs(value - target) >= unit - 1e-12) return { ok: false };
    const sig = (m[1] + m[2]).replace(/^0+/, "").length;
    return sig >= MIN_SIG ? { ok: true } : { ok: false, close: true };
  }
  const matches = (value, target, opts = {}) => judge(String(value), value, target, opts).ok;

  /**
   * Markup for an input with a live "= value" preview.
   * The page calls MathInput.preview(this) from oninput.
   */
  function field({ id, value = "", placeholder = "e.g. 12C3/79", width = 150, oninput = "", disabled = false, env = null }) {
    const envAttr = env ? ` data-env='${JSON.stringify(env)}'` : "";
    return `<span class="math-field">
      <input id="${id}" type="text" autocomplete="off" spellcheck="false" value="${String(value).replace(/"/g, "&quot;")}" placeholder="${placeholder}"
        style="width:${width}px" ${disabled ? "disabled" : ""}${envAttr}
        oninput="MathInput.preview(this); ${oninput}" />
      <span class="math-preview" id="${id}-preview">${previewText(value, env)}</span>
    </span>`;
  }
  const envText = (env) => Object.entries(env).map(([k, v]) => `${k} = ${v}`).join(", ");
  function previewText(src, env = null) {
    if (!String(src).trim()) return "";
    const plain = evaluate(src);
    if (plain.ok) return /^\s*-?\d+(\.\d+)?\s*$/.test(src) ? "" : `= ${show(plain.value)}`;
    if (env) {
      const r = evaluate(src, env);
      if (r.ok) return `at ${envText(env)}: ${show(r.value)}`;
      return `<span class="math-err">${r.error}</span>`;
    }
    return `<span class="math-err">${plain.error}</span>`;
  }
  function preview(input) {
    const el = document.getElementById(`${input.id}-preview`);
    const env = input.dataset.env ? JSON.parse(input.dataset.env) : null;
    if (el) el.innerHTML = previewText(input.value, env);
  }

  /**
   * Check a formula answer by evaluating it at several sample environments.
   * Returns { ok } or { ok: false, error } or { ok: false, env, got, want } for the first mismatch.
   */
  function checkFormula(src, fn, samples) {
    for (const env of samples) {
      const r = evaluate(src, env);
      if (!r.ok) return { ok: false, error: r.error };
      const want = fn(env);
      if (!(Math.abs(r.value - want) <= 1e-9 * Math.max(1, Math.abs(want)))) return { ok: false, env, got: r.value, want };
    }
    return { ok: true };
  }

  const HELP = `You can type expressions: <code>12C3</code> or <code>C(12,3)</code> for “12 choose 3”, <code>5!</code>, <code>3^4</code>, <code>81*40/3</code>, <code>220/79</code>.`;

  const HELP_N = `Answer with a formula: <code>3^n</code>, <code>2n</code>, <code>C(n, 2)</code> or <code>nC2</code>, <code>(3^n - 1)/2</code>, <code>kC3/(3^n - 2)</code>. The preview shows its value at one example.`;

  return { evaluate, judge, matches, MIN_SIG, checkFormula, envText, field, preview, show, choose, factorial, HELP, HELP_N };
})();

if (typeof module !== "undefined") module.exports = MathInput;
