/*
 * PyExpr — a tiny compiler for single Python expressions, used by Step 7 to run
 * the learner's code for real instead of pattern-matching it.
 *
 * Supported: int/float/string literals, True/False/None, names from a whitelist,
 * + - * / // % **, unary -, comparisons (incl. chains), and/or/not,
 * subscripts with Python semantics (negative indices wrap, out-of-range raises
 * IndexError), and the builtins max, min, len, abs, int, float('inf'), math.inf.
 */
const PyExpr = (() => {
  class PyError extends Error {
    constructor(kind, msg) {
      super(`${kind}: ${msg}`);
      this.kind = kind;
    }
  }

  /* ---------- Tokenizer ---------- */
  const OPS = ["**", "//", "==", "!=", "<=", ">=", "<", ">", "+", "-", "*", "/", "%", "(", ")", "[", "]", ",", "."];
  const KEYWORDS = new Set(["and", "or", "not", "True", "False", "None"]);

  function tokenize(src) {
    const tokens = [];
    let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(src[i + 1] || ""))) {
        const m = /^[0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?/.exec(src.slice(i));
        tokens.push({ t: "num", v: Number(m[0]) });
        i += m[0].length;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
        tokens.push(KEYWORDS.has(m[0]) ? { t: "kw", v: m[0] } : { t: "name", v: m[0] });
        i += m[0].length;
        continue;
      }
      if (ch === "'" || ch === '"') {
        const end = src.indexOf(ch, i + 1);
        if (end === -1) throw new PyError("SyntaxError", "unterminated string literal");
        tokens.push({ t: "str", v: src.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
      const op = OPS.find((o) => src.startsWith(o, i));
      if (!op) throw new PyError("SyntaxError", `unexpected character '${ch}'`);
      tokens.push({ t: "op", v: op });
      i += op.length;
    }
    tokens.push({ t: "eof" });
    return tokens;
  }

  /* ---------- Parser (precedence climbing) -> JS source ---------- */
  function compileToJs(src, allowedNames) {
    const tokens = tokenize(src);
    let pos = 0;
    let tmp = 0;
    const peek = () => tokens[pos];
    const isOp = (v) => peek().t === "op" && peek().v === v;
    const isKw = (v) => peek().t === "kw" && peek().v === v;
    const expectOp = (v) => {
      if (!isOp(v)) throw new PyError("SyntaxError", `expected '${v}'`);
      pos++;
    };

    function parseOr() {
      let left = parseAnd();
      while (isKw("or")) {
        pos++;
        const right = parseAnd();
        const t = `_t${tmp++}`;
        left = `((${t}) => rt.truthy(${t}) ? ${t} : (${right}))(${left})`;
      }
      return left;
    }
    function parseAnd() {
      let left = parseNot();
      while (isKw("and")) {
        pos++;
        const right = parseNot();
        const t = `_t${tmp++}`;
        left = `((${t}) => rt.truthy(${t}) ? (${right}) : ${t})(${left})`;
      }
      return left;
    }
    function parseNot() {
      if (isKw("not")) {
        pos++;
        return `(!rt.truthy(${parseNot()}))`;
      }
      return parseComparison();
    }
    const CMP = ["==", "!=", "<=", ">=", "<", ">"];
    function parseComparison() {
      const operands = [parseSum()];
      const ops = [];
      while (peek().t === "op" && CMP.includes(peek().v)) {
        ops.push(peek().v);
        pos++;
        operands.push(parseSum());
      }
      if (!ops.length) return operands[0];
      return `rt.cmp([${operands.join(", ")}], ${JSON.stringify(ops)})`;
    }
    function parseSum() {
      let left = parseTerm();
      while (isOp("+") || isOp("-")) {
        const op = peek().v;
        pos++;
        const right = parseTerm();
        left = op === "+" ? `rt.add(${left}, ${right})` : `rt.num(${left}, ${right}, (x, y) => x - y)`;
      }
      return left;
    }
    function parseTerm() {
      let left = parseUnary();
      while (isOp("*") || isOp("/") || isOp("//") || isOp("%")) {
        const op = peek().v;
        pos++;
        const right = parseUnary();
        if (op === "*") left = `rt.mul(${left}, ${right})`;
        else if (op === "/") left = `rt.div(${left}, ${right})`;
        else if (op === "//") left = `rt.fdiv(${left}, ${right})`;
        else left = `rt.mod(${left}, ${right})`;
      }
      return left;
    }
    function parseUnary() {
      if (isOp("-")) { pos++; return `rt.neg(${parseUnary()})`; }
      if (isOp("+")) { pos++; return parseUnary(); }
      return parsePower();
    }
    function parsePower() {
      const base = parsePostfix();
      if (isOp("**")) {
        pos++;
        return `rt.num(${base}, ${parseUnary()}, (x, y) => x ** y)`;
      }
      return base;
    }
    function parsePostfix() {
      let expr = parseAtom();
      for (;;) {
        if (isOp("[")) {
          pos++;
          const idx = parseOr();
          expectOp("]");
          expr = `rt.ix(${expr}, ${idx})`;
        } else if (isOp("(")) {
          if (!expr.startsWith("rt.builtin(")) throw new PyError("TypeError", "object is not callable");
          pos++;
          const args = [];
          if (!isOp(")")) {
            args.push(parseOr());
            while (isOp(",")) { pos++; args.push(parseOr()); }
          }
          expectOp(")");
          expr = `rt.call(${expr}, [${args.join(", ")}])`;
        } else if (isOp(".")) {
          pos++;
          const attr = peek();
          if (expr === `rt.module("math")` && attr.t === "name" && attr.v === "inf") {
            pos++;
            expr = "Infinity";
          } else {
            throw new PyError("AttributeError", "attribute access is not supported here");
          }
        } else {
          return expr;
        }
      }
    }
    const BUILTINS = new Set(["max", "min", "len", "abs", "int", "float"]);
    function parseAtom() {
      const tok = peek();
      if (tok.t === "num") { pos++; return String(tok.v); }
      if (tok.t === "str") { pos++; return JSON.stringify(tok.v); }
      if (tok.t === "kw") {
        if (tok.v === "True") { pos++; return "true"; }
        if (tok.v === "False") { pos++; return "false"; }
        if (tok.v === "None") { pos++; return "null"; }
      }
      if (tok.t === "name") {
        pos++;
        if (BUILTINS.has(tok.v)) return `rt.builtin("${tok.v}")`;
        if (tok.v === "math") return `rt.module("math")`;
        if (!allowedNames.includes(tok.v)) {
          throw new PyError("NameError", `name '${tok.v}' is not defined`);
        }
        return `rt.name(env, "${tok.v}")`;
      }
      if (tok.t === "op" && tok.v === "(") {
        pos++;
        const inner = parseOr();
        expectOp(")");
        return `(${inner})`;
      }
      throw new PyError("SyntaxError", tok.t === "eof" ? "unexpected end of expression" : `unexpected '${tok.v}'`);
    }

    if (peek().t === "eof") throw new PyError("SyntaxError", "the blank is empty");
    const js = parseOr();
    if (peek().t !== "eof") throw new PyError("SyntaxError", `unexpected '${peek().v}'`);
    return js;
  }

  /* ---------- Runtime with Python semantics ---------- */
  const isNum = (x) => typeof x === "number" || typeof x === "boolean";
  const typeName = (x) =>
    x === null ? "NoneType" : Array.isArray(x) ? "list" : typeof x === "string" ? "str" : Number.isInteger(x) ? "int" : typeof x === "boolean" ? "bool" : "float";

  const rt = {
    PyError,
    name(env, n) {
      if (!(n in env)) throw new PyError("NameError", `name '${n}' is not defined`);
      return env[n];
    },
    truthy(x) {
      if (Array.isArray(x) || typeof x === "string") return x.length > 0;
      return Boolean(x);
    },
    ix(obj, idx) {
      if (!Array.isArray(obj) && typeof obj !== "string") {
        throw new PyError("TypeError", `'${typeName(obj)}' object is not subscriptable`);
      }
      if (typeof idx === "boolean") idx = Number(idx);
      if (!Number.isInteger(idx)) {
        throw new PyError("TypeError", `${Array.isArray(obj) ? "list" : "string"} indices must be integers, not ${typeName(idx)}`);
      }
      const k = idx < 0 ? obj.length + idx : idx;
      if (k < 0 || k >= obj.length) {
        throw new PyError("IndexError", `${Array.isArray(obj) ? "list" : "string"} index out of range`);
      }
      return obj[k];
    },
    set(list2d, i, j, value) {
      const row = rt.ix(list2d, i);
      const k = j < 0 ? row.length + j : j;
      if (k < 0 || k >= row.length) throw new PyError("IndexError", "list assignment index out of range");
      row[k] = value;
    },
    num(a, b, fn) {
      if (!isNum(a) || !isNum(b)) {
        throw new PyError("TypeError", `unsupported operand types: '${typeName(a)}' and '${typeName(b)}'`);
      }
      return fn(Number(a), Number(b));
    },
    add(a, b) {
      if (typeof a === "string" && typeof b === "string") return a + b;
      return rt.num(a, b, (x, y) => x + y);
    },
    mul(a, b) { return rt.num(a, b, (x, y) => x * y); },
    neg(a) { return rt.num(0, a, (x, y) => -y); },
    div(a, b) {
      return rt.num(a, b, (x, y) => {
        if (y === 0) throw new PyError("ZeroDivisionError", "division by zero");
        return x / y;
      });
    },
    fdiv(a, b) {
      return rt.num(a, b, (x, y) => {
        if (y === 0) throw new PyError("ZeroDivisionError", "integer division or modulo by zero");
        return Math.floor(x / y);
      });
    },
    mod(a, b) {
      return rt.num(a, b, (x, y) => {
        if (y === 0) throw new PyError("ZeroDivisionError", "integer division or modulo by zero");
        return ((x % y) + y) % y;
      });
    },
    cmp(vals, ops) {
      for (let k = 0; k < ops.length; k++) {
        const a = vals[k];
        const b = vals[k + 1];
        let ok;
        if (ops[k] === "==") ok = a === b;
        else if (ops[k] === "!=") ok = a !== b;
        else {
          const comparable = (isNum(a) && isNum(b)) || (typeof a === "string" && typeof b === "string");
          if (!comparable) {
            throw new PyError("TypeError", `'${ops[k]}' not supported between '${typeName(a)}' and '${typeName(b)}'`);
          }
          ok = ops[k] === "<" ? a < b : ops[k] === ">" ? a > b : ops[k] === "<=" ? a <= b : a >= b;
        }
        if (!ok) return false;
      }
      return true;
    },
    builtin(name) { return name; },
    module(name) { return name; },
    call(fn, args) {
      if (fn === "max" || fn === "min") {
        const items = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        if (!items.length) throw new PyError("ValueError", `${fn}() arg is an empty sequence`);
        items.forEach((x) => { if (!isNum(x)) throw new PyError("TypeError", `${fn}() got a '${typeName(x)}'`); });
        return fn === "max" ? Math.max(...items.map(Number)) : Math.min(...items.map(Number));
      }
      if (fn === "len") {
        const x = args[0];
        if (!Array.isArray(x) && typeof x !== "string") throw new PyError("TypeError", `object of type '${typeName(x)}' has no len()`);
        return x.length;
      }
      if (fn === "abs") return rt.num(0, args[0], (z, y) => Math.abs(y));
      if (fn === "int") return rt.num(0, args[0], (z, y) => Math.trunc(y));
      if (fn === "float") {
        const x = args[0];
        if (typeof x === "string") {
          const s = x.trim().toLowerCase();
          if (s === "inf" || s === "infinity") return Infinity;
          if (s === "-inf" || s === "-infinity") return -Infinity;
          const v = Number(s);
          if (Number.isNaN(v)) throw new PyError("ValueError", `could not convert string to float: '${x}'`);
          return v;
        }
        return rt.num(0, x, (z, y) => y);
      }
      throw new PyError("TypeError", "object is not callable");
    },
    /* Python's range(), with a guard against runaway loops. */
    range(start, stop, step = 1) {
      [start, stop, step].forEach((v) => {
        if (!Number.isInteger(v)) throw new PyError("TypeError", `'${typeName(v)}' object cannot be interpreted as an integer`);
      });
      if (step === 0) throw new PyError("ValueError", "range() arg 3 must not be zero");
      const out = [];
      for (let v = start; step > 0 ? v < stop : v > stop; v += step) {
        out.push(v);
        if (out.length > 5000) throw new PyError("RuntimeError", "loop is far too long for these inputs");
      }
      return out;
    },
    list2d(rows, cols, fill) {
      return Array.from({ length: rows }, () => Array(cols).fill(fill));
    },
  };

  /**
   * Compile one Python expression. Returns a function (env) => value, or throws
   * a PyError (SyntaxError / NameError) describing what is wrong.
   */
  function compile(src, allowedNames) {
    const js = compileToJs(String(src), allowedNames);
    // eslint-disable-next-line no-new-func
    const fn = new Function("env", "rt", `"use strict"; return (${js});`);
    return (env) => fn(env, rt);
  }

  /** Format a Python value the way Python's repr would (roughly). */
  function repr(v) {
    if (v === Infinity) return "inf";
    if (v === -Infinity) return "-inf";
    if (v === null || v === undefined) return "None";
    if (typeof v === "boolean") return v ? "True" : "False";
    if (typeof v === "string") return `'${v}'`;
    if (Array.isArray(v)) return `[${v.map(repr).join(", ")}]`;
    return String(v);
  }

  return { compile, rt, repr, PyError };
})();

if (typeof module !== "undefined") module.exports = PyExpr;
