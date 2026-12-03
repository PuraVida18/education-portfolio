/*
 * Topo-Logic Puzzle Engine (pure logic, no DOM).
 *
 * It reuses the knowledge base's hyperedges as the only source of mathematical
 * truth, with the same inference modes as the Analysis engine:
 *   - forward chaining:     sources ⇒ target
 *   - modus tollens:        ¬target + all-but-one source ⇒ ¬(remaining source)
 *   - operator transfer:    P(X) + Op ⇒ Q(Y)       where Y = Op(X)
 *   - transfer contraposed: ¬Q(Y) + rest of P(X) ⇒ ¬(one premise)(X)
 *
 * Facts are "space-qualified literals" such as "X:Compact", "Y:~Connected".
 * A step is a template { rule, mode, premises[], derived } that becomes
 * applicable once all of its premises are known.
 */
const PuzzleEngine = (() => {
  const neg = (prop) => (prop.startsWith("~") ? prop.slice(1) : "~" + prop);
  const at = (space, prop) => `${space}:${prop}`;
  const split = (lit) => {
    const [space, prop] = lit.split(":");
    return { space, prop, negated: prop.startsWith("~"), base: prop.replace(/^~/, "") };
  };
  const negLit = (lit) => {
    const { space, prop } = split(lit);
    return at(space, neg(prop));
  };

  function create(kb) {
    const nodes = kb.nodes;
    const isOp = (id) => Boolean(nodes[id.replace(/^~/, "")] && nodes[id.replace(/^~/, "")].is_operator);

    // De-duplicate rules with the same sources/target (keep the first name).
    const ruleMap = new Map();
    for (const e of kb.hyperedges) {
      const key = [...e.sources].sort().join("|") + "=>" + e.target;
      if (!ruleMap.has(key)) ruleMap.set(key, e);
    }
    const rules = [...ruleMap.values()];

    function family(opId) {
      const out = new Set([opId]);
      let frontier = [opId];
      while (frontier.length) {
        const next = [];
        for (const id of frontier) {
          for (const parent of (nodes[id] && nodes[id].specializes) || []) {
            if (!out.has(parent)) { out.add(parent); next.push(parent); }
          }
        }
        frontier = next;
      }
      return out;
    }

    /* ---------- step templates for a puzzle context ---------- */
    const templateCache = new Map();
    function templates(operator) {
      const cacheKey = operator || "";
      if (templateCache.has(cacheKey)) return templateCache.get(cacheKey);
      const spaces = operator ? ["X", "Y"] : ["X"];
      const fam = operator ? family(operator) : new Set();
      const out = [];
      for (const r of rules) {
        const opSrc = r.sources.find(isOp);
        if (isOp(r.target)) continue;
        if (!opSrc) {
          for (const Z of spaces) {
            out.push({ id: `${r.id}|fwd|${Z}`, rule: r, mode: "forward", space: Z, premises: r.sources.map((s) => at(Z, s)), derived: at(Z, r.target) });
            r.sources.forEach((s, k) => {
              out.push({
                id: `${r.id}|mt|${Z}|${k}`,
                rule: r,
                mode: "tollens",
                space: Z,
                premises: [at(Z, neg(r.target)), ...r.sources.filter((_, j) => j !== k).map((o) => at(Z, o))],
                derived: at(Z, neg(s)),
              });
            });
          }
        } else if (operator && fam.has(opSrc)) {
          const others = r.sources.filter((s) => s !== opSrc);
          out.push({ id: `${r.id}|tr`, rule: r, mode: "transfer", space: "Y", premises: others.map((o) => at("X", o)), derived: at("Y", r.target) });
          others.forEach((s, k) => {
            out.push({
              id: `${r.id}|trmt|${k}`,
              rule: r,
              mode: "transfer-tollens",
              space: "X",
              premises: [at("Y", neg(r.target)), ...others.filter((_, j) => j !== k).map((o) => at("X", o))],
              derived: at("X", neg(s)),
            });
          });
        }
      }
      templateCache.set(cacheKey, out);
      return out;
    }

    /* ---------- state ---------- */
    function initialFacts(puzzle) {
      return new Set([...(puzzle.given || []).map((p) => at("X", p)), ...(puzzle.givenY || []).map((p) => at("Y", p))]);
    }

    function applicable(puzzle, facts) {
      return templates(puzzle.operator).filter(
        (t) => !facts.has(t.derived) && !facts.has(negLit(t.derived)) && t.premises.every((p) => facts.has(p))
      );
    }

    function closure(puzzle, facts) {
      const known = new Set(facts);
      let added = true;
      while (added) {
        added = false;
        for (const t of applicable(puzzle, known)) {
          known.add(t.derived);
          added = true;
        }
      }
      return known;
    }

    function contradiction(facts) {
      for (const f of facts) if (facts.has(negLit(f)) && !split(f).negated) return f;
      return null;
    }

    // Literals that can matter for reaching `target` (backward cone).
    function relevantCone(puzzle, target) {
      const relevant = new Set([target]);
      let added = true;
      while (added) {
        added = false;
        for (const t of templates(puzzle.operator)) {
          if (!relevant.has(t.derived)) continue;
          for (const p of t.premises) {
            if (!relevant.has(p)) { relevant.add(p); added = true; }
          }
        }
      }
      return relevant;
    }

    /**
     * Shortest proof (fewest steps) from `facts` to the puzzle target, by BFS over
     * sets of known relevant literals. Forward reasoning is monotone, so any
     * extra step a learner takes never makes the target unreachable.
     */
    function shortestProof(puzzle, facts, maxStates = 200000) {
      const target = puzzle.target;
      if (facts.has(target)) return [];
      const cone = relevantCone(puzzle, target);
      const steps = templates(puzzle.operator).filter((t) => cone.has(t.derived));
      const keyOf = (set) => [...set].filter((f) => cone.has(f)).sort().join(",");
      const start = new Set(facts);
      const queue = [{ facts: start, path: [] }];
      const seen = new Set([keyOf(start)]);
      for (let head = 0; head < queue.length; head++) {
        const { facts: cur, path } = queue[head];
        for (const t of steps) {
          if (cur.has(t.derived) || cur.has(negLit(t.derived))) continue;
          if (!t.premises.every((p) => cur.has(p))) continue;
          const next = new Set(cur);
          next.add(t.derived);
          const nextPath = [...path, t];
          if (t.derived === target) return nextPath;
          const k = keyOf(next);
          if (seen.has(k)) continue;
          seen.add(k);
          queue.push({ facts: next, path: nextPath });
          if (seen.size > maxStates) return null;
        }
      }
      return null;
    }

    function par(puzzle) {
      const proof = shortestProof(puzzle, initialFacts(puzzle));
      return proof ? proof.length : null;
    }

    /**
     * Graduated hints computed from the learner's *current* facts.
     *   level 1: a lemma to aim for (the last stepping stone before the goal),
     *   level 2: the theorem to apply now,
     *   level 3: the exact step (the UI applies it).
     */
    function hint(puzzle, facts) {
      const proof = shortestProof(puzzle, facts);
      if (!proof || !proof.length) return null;
      const lemma = proof.length > 1 ? proof[proof.length - 2].derived : null;
      return { lemma, step: proof[0], remaining: proof.length };
    }

    /* ---------- spaces (for refute puzzles) ---------- */
    function spaceFacts(spaceId) {
      const sp = kb.spaces[spaceId];
      const facts = new Set([...sp.satisfies.map((p) => at("X", p)), ...sp.fails.map((p) => at("X", "~" + p))]);
      return closure({}, facts);
    }

    function checkRefute(puzzle, spaceId) {
      const facts = spaceFacts(spaceId);
      const missing = puzzle.given.filter((g) => !facts.has(at("X", g)));
      if (missing.length) {
        const known = missing.filter((g) => facts.has(at("X", neg(g))));
        return { ok: false, reason: known.length ? "fails-given" : "unknown-given", props: known.length ? known : missing };
      }
      if (facts.has(at("X", puzzle.target))) return { ok: false, reason: "satisfies-target", props: [puzzle.target] };
      if (!facts.has(at("X", neg(puzzle.target)))) return { ok: false, reason: "unknown-target", props: [puzzle.target] };
      return { ok: true };
    }

    function refuteAnswers(puzzle) {
      return Object.keys(kb.spaces).filter((id) => checkRefute(puzzle, id).ok);
    }

    /* ---------- missing-hypothesis puzzles ---------- */
    function provable(given, target) {
      const facts = closure({}, new Set(given.map((g) => at("X", g))));
      return facts.has(at("X", target)) && !contradiction(facts);
    }

    function checkMissing(puzzle, prop) {
      if (!provable([...puzzle.given, prop], puzzle.target)) return { ok: false, reason: "not-enough" };
      if (provable([prop], puzzle.target)) return { ok: true, cheat: true };
      return { ok: true, cheat: false };
    }

    function missingChoices(puzzle) {
      return Object.values(nodes)
        .filter((n) => !n.is_operator && !puzzle.given.includes(n.id) && n.id !== puzzle.target)
        .map((n) => n.id);
    }

    /* ---------- procedural generation ---------- */
    function mulberry32(seed) {
      return () => {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    /**
     * Generate a derive puzzle whose shortest proof has (close to) `depth` steps.
     * Premises are sampled from one library space, which guarantees they are
     * consistent: that space is a witness that they can all hold together.
     */
    function generate(depth, seed = Date.now()) {
      const rand = mulberry32(seed);
      const pick = (arr) => arr[Math.floor(rand() * arr.length)];
      const spaceIds = Object.keys(kb.spaces).filter((id) => kb.spaces[id].satisfies.length >= 3);
      let best = null;
      for (let attempt = 0; attempt < 60; attempt++) {
        const sp = kb.spaces[pick(spaceIds)];
        const pool = [...sp.satisfies];
        const given = [];
        const nGiven = 1 + Math.floor(rand() * 3);
        while (given.length < nGiven && pool.length) given.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
        if (sp.fails.length && rand() < 0.35) given.push("~" + pick(sp.fails));
        const probe = { given, operator: null };
        const reach = closure(probe, initialFacts(probe));
        const candidates = [...reach].filter((f) => !initialFacts(probe).has(f));
        for (const target of candidates.sort(() => rand() - 0.5).slice(0, 12)) {
          const puzzle = { ...probe, target };
          const p = par(puzzle);
          if (p === null) continue;
          const score = Math.abs(p - depth);
          if (!best || score < best.score) best = { score, puzzle: { ...puzzle, par: p, witness: sp.id } };
          if (score === 0) break;
        }
        if (best && best.score === 0) break;
      }
      if (!best) return null;
      const pz = best.puzzle;
      // Keep the premises the shortest proof actually uses, plus at most one
      // unused premise as a distractor.
      const proof = shortestProof(pz, initialFacts(pz));
      const used = new Set(proof.flatMap((t) => t.premises).filter((f) => f.startsWith("X:")).map((f) => f.slice(2)));
      const unused = pz.given.filter((g) => !used.has(g));
      pz.given = [...pz.given.filter((g) => used.has(g)), ...(unused.length && rand() < 0.5 ? [pick(unused)] : [])];
      return {
        id: `random-${seed}`,
        type: "derive",
        chapter: "Random",
        title: "Random proof",
        given: pz.given,
        operator: null,
        target: pz.target,
        intro: `A freshly generated proof. All the hypotheses hold at once in <em>${kb.spaces[pz.witness].name}</em>, so they're consistent.`,
        outro: "",
        random: true,
      };
    }

    /* ---------- knowledge-base & campaign validation ---------- */
    function lint(puzzles = []) {
      const problems = [];
      const info = [];
      for (const id of Object.keys(kb.spaces)) {
        const bad = contradiction(spaceFacts(id));
        if (bad) problems.push(`Space ${id} is inconsistent with the theorems: it would be both ${split(bad).prop} and not.`);
      }
      for (const pz of puzzles) {
        if (pz.type === "derive") {
          const facts = closure(pz, initialFacts(pz));
          const bad = contradiction(facts);
          if (bad) problems.push(`Puzzle ${pz.id}: premises are contradictory (${bad}).`);
          const p = par(pz);
          if (p === null) problems.push(`Puzzle ${pz.id}: target ${pz.target} is unreachable.`);
          else if (pz.expectedPar && p !== pz.expectedPar) problems.push(`Puzzle ${pz.id}: par is ${p}, expected ${pz.expectedPar}.`);
          else info.push(`${pz.id}: par ${p}`);
        } else if (pz.type === "refute") {
          if (provable(pz.given, pz.target)) problems.push(`Puzzle ${pz.id}: the "false" claim is actually provable from the KB!`);
          const ans = refuteAnswers(pz);
          if (!ans.length) problems.push(`Puzzle ${pz.id}: no library space refutes the claim.`);
          else info.push(`${pz.id}: counterexamples ${ans.join(", ")}`);
        } else if (pz.type === "missing") {
          if (provable(pz.given, pz.target)) problems.push(`Puzzle ${pz.id}: already provable without an extra hypothesis.`);
          const ans = missingChoices(pz).filter((c) => {
            const r = checkMissing(pz, c);
            return r.ok && !r.cheat;
          });
          if (!ans.length) problems.push(`Puzzle ${pz.id}: no single extra property works.`);
          else info.push(`${pz.id}: valid additions ${ans.join(", ")}`);
        }
      }
      return { ok: problems.length === 0, problems, info };
    }

    return {
      rules,
      templates,
      initialFacts,
      applicable,
      closure,
      contradiction,
      relevantCone,
      shortestProof,
      par,
      hint,
      spaceFacts,
      checkRefute,
      refuteAnswers,
      checkMissing,
      missingChoices,
      generate,
      lint,
      family,
    };
  }

  return { create, split, negLit, at, neg };
})();

if (typeof module !== "undefined") module.exports = PuzzleEngine;
