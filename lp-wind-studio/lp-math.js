const LPMath = (() => {
  const EPS = 1e-6;
  const BOUND_BOX = 14;

  function dot(a, b) {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  function norm(v) {
    return Math.hypot(...v);
  }

  function normalize(v) {
    const n = norm(v);
    return n < EPS ? v.map(() => 0) : v.map((x) => x / n);
  }

  function buildHalfSpaces(dim, rawConstraints, nonNeg, includeBox = true) {
    const spaces = [];

    for (let idx = 0; idx < rawConstraints.length; idx++) {
      const c = rawConstraints[idx];
      const a = c.a.slice(0, dim);
      if (c.op === "<=") {
        spaces.push({ a, b: c.b, user: true, label: `C${idx + 1}` });
      } else if (c.op === ">=") {
        spaces.push({ a: a.map((v) => -v), b: -c.b, user: true, label: `C${idx + 1}` });
      } else if (c.op === "=") {
        spaces.push({ a, b: c.b, user: true, label: `C${idx + 1}` });
        spaces.push({ a: a.map((v) => -v), b: -c.b, user: true, label: `C${idx + 1}` });
      }
    }

    if (nonNeg) {
      for (let i = 0; i < dim; i++) {
        const a = Array(dim).fill(0);
        a[i] = -1;
        spaces.push({ a, b: 0, user: false, label: `x${i + 1}≥0` });
      }
    }

    if (includeBox) {
      for (let i = 0; i < dim; i++) {
        const pos = Array(dim).fill(0);
        pos[i] = 1;
        spaces.push({ a: pos, b: BOUND_BOX, box: true });

        if (!nonNeg) {
          const neg = Array(dim).fill(0);
          neg[i] = -1;
          spaces.push({ a: neg, b: BOUND_BOX, box: true });
        }
      }
    }

    return spaces;
  }

  function isFeasible(pt, spaces, tol = 1e-5) {
    for (const h of spaces) {
      if (dot(h.a, pt) - h.b > tol) return false;
    }
    return true;
  }

  function findImprovingRay(spaces, wind) {
    const candidates = [wind];

    for (let i = 0; i < spaces.length; i++) {
      const a = spaces[i].a;
      const normSq = dot(a, a);
      if (normSq < EPS) continue;

      const projection = wind.map((v, idx) => v - (dot(a, wind) / normSq) * a[idx]);
      candidates.push(projection);

      if (wind.length === 2) {
        candidates.push([-a[1], a[0]], [a[1], -a[0]]);
      } else {
        for (let j = i + 1; j < spaces.length; j++) {
          const b = spaces[j].a;
          const cross = [
            a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0],
          ];
          candidates.push(cross, cross.map((v) => -v));
        }
      }
    }

    let bestRay = null;
    let bestGain = EPS;
    for (const candidate of candidates) {
      const ray = normalize(candidate);
      if (norm(ray) < EPS || spaces.some((h) => dot(h.a, ray) > 1e-6)) continue;
      const gain = dot(wind, ray);
      if (gain > bestGain) {
        bestRay = ray;
        bestGain = gain;
      }
    }
    return bestRay;
  }

  function pruneHalfSpaces(spaces) {
    const pruned = new Map();
    for (const h of spaces) {
      const scale = Math.max(...h.a.map(Math.abs), 0);
      if (scale < EPS) {
        if (h.b < -1e-7) return null;
        continue;
      }

      const a = h.a.map((v) => v / scale);
      const b = h.b / scale;
      const key = a.map((v) => Math.round(v * 1e8)).join(",");
      const existing = pruned.get(key);
      if (!existing || b < existing.b) pruned.set(key, { a, b });
    }
    return [...pruned.values()];
  }

  function findFeasiblePoint(spaces, dim) {
    let remaining = pruneHalfSpaces(spaces.map((h) => ({ a: [...h.a], b: h.b })));
    if (!remaining) return null;

    const stages = [];
    for (let size = dim; size > 0; size--) {
      stages.push({ spaces: remaining, size });
      const positive = [];
      const negative = [];
      const zero = [];
      for (const h of remaining) {
        const coefficient = h.a[size - 1];
        if (coefficient > EPS) positive.push(h);
        else if (coefficient < -EPS) negative.push(h);
        else zero.push({ a: h.a.slice(0, size - 1), b: h.b });
      }

      const next = [...zero];
      for (const p of positive) {
        for (const n of negative) {
          const pFactor = -n.a[size - 1];
          const nFactor = p.a[size - 1];
          next.push({
            a: p.a.slice(0, size - 1).map((v, i) => v * pFactor + n.a[i] * nFactor),
            b: p.b * pFactor + n.b * nFactor,
          });
        }
      }
      remaining = pruneHalfSpaces(next);
      if (!remaining) return null;
    }

    let point = [];
    for (let stageIdx = stages.length - 1; stageIdx >= 0; stageIdx--) {
      const { spaces: stage, size } = stages[stageIdx];
      let lower = -Infinity;
      let upper = Infinity;
      for (const h of stage) {
        const coefficient = h.a[size - 1];
        const rest = dot(h.a.slice(0, size - 1), point);
        if (coefficient > EPS) upper = Math.min(upper, (h.b - rest) / coefficient);
        else if (coefficient < -EPS) lower = Math.max(lower, (h.b - rest) / coefficient);
        else if (rest > h.b + 1e-6) return null;
      }
      if (lower > upper + 1e-6) return null;
      const value = lower > 0 ? lower : upper < 0 ? upper : 0;
      point = [...point, value];
    }
    return isFeasible(point, spaces, 1e-4) ? point : null;
  }

  function solveLinearSystem(matrix, values) {
    const rows = matrix.map((row, i) => [...row, values[i]]);
    for (let col = 0; col < rows.length; col++) {
      let pivot = col;
      for (let row = col + 1; row < rows.length; row++) {
        if (Math.abs(rows[row][col]) > Math.abs(rows[pivot][col])) pivot = row;
      }
      if (Math.abs(rows[pivot][col]) < EPS) return null;
      [rows[col], rows[pivot]] = [rows[pivot], rows[col]];
      const divisor = rows[col][col];
      for (let j = col; j <= rows.length; j++) rows[col][j] /= divisor;
      for (let row = 0; row < rows.length; row++) {
        if (row === col) continue;
        const factor = rows[row][col];
        for (let j = col; j <= rows.length; j++) rows[row][j] -= factor * rows[col][j];
      }
    }
    return rows.map((row) => row[rows.length]);
  }

  function findDualBound(spaces, wind) {
    if (norm(wind) < EPS) return 0;
    const candidates = spaces.filter((h) => norm(h.a) >= EPS);
    let bestBound = Infinity;

    function search(start, selected, size) {
      if (selected.length === size) {
        const gram = selected.map((h) => selected.map((other) => dot(h.a, other.a)));
        const rhs = selected.map((h) => dot(h.a, wind));
        const multipliers = solveLinearSystem(gram, rhs);
        if (!multipliers || multipliers.some((v) => v < -1e-7)) return;

        const represented = wind.map((_, idx) =>
          selected.reduce((sum, h, j) => sum + Math.max(0, multipliers[j]) * h.a[idx], 0)
        );
        if (norm(represented.map((v, i) => v - wind[i])) > 1e-5) return;
        const bound = selected.reduce((sum, h, j) => sum + Math.max(0, multipliers[j]) * h.b, 0);
        bestBound = Math.min(bestBound, bound);
        return;
      }
      for (let i = start; i <= candidates.length - (size - selected.length); i++) {
        search(i + 1, [...selected, candidates[i]], size);
      }
    }

    for (let size = 1; size <= wind.length; size++) search(0, [], size);
    return Number.isFinite(bestBound) ? bestBound : null;
  }

  function hasAlternativeOptimum(spaces, wind, bound, point, dim) {
    if (!point) return false;
    const optimalSpaces = [
      ...spaces,
      { a: [...wind], b: bound },
      { a: wind.map((v) => -v), b: -bound },
    ];

    for (let i = 0; i < dim; i++) {
      const gap = 1e-4 * Math.max(1, Math.abs(point[i]));
      for (const sign of [-1, 1]) {
        const a = Array(dim).fill(0);
        a[i] = sign;
        const alternative = findFeasiblePoint(
          [...optimalSpaces, { a, b: sign * point[i] - gap }],
          dim
        );
        if (alternative) return true;
      }
    }
    return false;
  }

  function enumerateVertices2D(spaces) {
    const vertices = [];
    for (let i = 0; i < spaces.length; i++) {
      for (let j = i + 1; j < spaces.length; j++) {
        const [a1, a2] = spaces[i].a;
        const [b1, b2] = spaces[j].a;
        const det = a1 * b2 - a2 * b1;
        if (Math.abs(det) < EPS) continue;
        const point = [
          (spaces[i].b * b2 - spaces[j].b * a2) / det,
          (a1 * spaces[j].b - b1 * spaces[i].b) / det,
        ];
        if (isFeasible(point, spaces) && !vertices.some((v) => norm(v.map((x, k) => x - point[k])) < 1e-4)) {
          vertices.push(point);
        }
      }
    }
    return vertices;
  }

  function boundaryEdges2D(vertices, spaces) {
    const edgeKeys = new Set();
    const edges = [];
    for (const h of spaces) {
      const active = vertices
        .map((point, idx) => ({ point, idx }))
        .filter(({ point }) => Math.abs(dot(h.a, point) - h.b) < 1e-4);
      if (active.length < 2) continue;
      const tangent = [-h.a[1], h.a[0]];
      active.sort((left, right) => dot(left.point, tangent) - dot(right.point, tangent));
      for (let i = 0; i < active.length - 1; i++) {
        const u = active[i].idx;
        const v = active[i + 1].idx;
        const key = u < v ? `${u},${v}` : `${v},${u}`;
        if (!edgeKeys.has(key)) {
          edgeKeys.add(key);
          edges.push([u, v]);
        }
      }
    }
    return edges;
  }

  function displayBoundaryEdges2D(vertices, realSpaces) {
    if (vertices.length < 2) return [];
    const pairs = vertices.length === 2
      ? [[0, 1]]
      : vertices.map((_, idx) => [idx, (idx + 1) % vertices.length]);

    return pairs.filter(([u, v]) =>
      realSpaces.some((h) => {
        const nLen = norm(h.a);
        return (
          nLen > EPS &&
          Math.abs(dot(h.a, vertices[u]) - h.b) / nLen < 1e-4 &&
          Math.abs(dot(h.a, vertices[v]) - h.b) / nLen < 1e-4
        );
      })
    );
  }

  function isRegionUnbounded(spaces, dim) {
    for (let i = 0; i < dim; i++) {
      const objective = Array(dim).fill(0);
      objective[i] = 1;
      if (findImprovingRay(spaces, objective) || findImprovingRay(spaces, objective.map((v) => -v))) {
        return true;
      }
    }
    return false;
  }

  /* ---------- 2D POLYGON SOLVER ---------- */
  function solve2D(rawConstraints, nonNeg, cVec, sense) {
    const spaces = buildHalfSpaces(2, rawConstraints, nonNeg, true);
    const realSpaces = buildHalfSpaces(2, rawConstraints, nonNeg, false);
    const feasiblePoint = findFeasiblePoint(realSpaces, 2);
    if (!feasiblePoint) {
      return {
        status: "infeasible",
        vertices: [],
        displayVertices: [],
        displayEdges: [],
        edges: [],
        spaces,
        realSpaces: [],
        optimalPts: [],
        bestObj: null,
      };
    }
    const displayVertices = enumerateVertices2D(spaces);
    const displayCenter = displayVertices.length
      ? [0, 1].map((i) => displayVertices.reduce((sum, point) => sum + point[i], 0) / displayVertices.length)
      : feasiblePoint;
    displayVertices.sort(
      (p, q) =>
        Math.atan2(p[1] - displayCenter[1], p[0] - displayCenter[0]) -
        Math.atan2(q[1] - displayCenter[1], q[0] - displayCenter[0])
    );
    const displayEdges = displayBoundaryEdges2D(displayVertices, realSpaces);
    const vertices = enumerateVertices2D(realSpaces);
    if (vertices.length > 0) {
      const center = [0, 1].map(
        (axis) => vertices.reduce((sum, point) => sum + point[axis], 0) / vertices.length
      );
      vertices.sort(
        (p, q) =>
          Math.atan2(p[1] - center[1], p[0] - center[0]) -
          Math.atan2(q[1] - center[1], q[0] - center[0])
      );
    }
    const edges = boundaryEdges2D(vertices, realSpaces);

    const wind = sense === "max" ? cVec : cVec.map((v) => -v);
    const dualBound = findDualBound(realSpaces, wind);
    const unboundedDirection = findImprovingRay(realSpaces, wind);
    const regionUnbounded = isRegionUnbounded(realSpaces, 2);
    const optimalPts =
      dualBound === null ? [] : vertices.filter((p) => Math.abs(dot(wind, p) - dualBound) < 1e-4);
    const bestPoint =
      dualBound === null
        ? null
        : findFeasiblePoint(
            [...realSpaces, { a: [...wind], b: dualBound }, { a: wind.map((v) => -v), b: -dualBound }],
            2
          );
    const hasAlternatives = hasAlternativeOptimum(realSpaces, wind, dualBound, bestPoint, 2);

    let status = "optimal";
    if (dualBound === null) status = "unbounded";
    else if (hasAlternatives || optimalPts.length >= 2) status = "multiple";

    return {
      status,
      vertices,
      displayVertices,
      displayEdges,
      edges,
      spaces,
      realSpaces,
      unboundedDirection,
      regionUnbounded,
      feasiblePoint,
      bestPoint,
      optimalPts,
      bestObj: dualBound === null ? null : sense === "max" ? dualBound : -dualBound,
      centroid: displayCenter,
    };
  }

  /* ---------- 3D POLYHEDRON SOLVER ---------- */
  function solve3x3(A, b) {
    const M = A.map((row, i) => [...row, b[i]]);
    for (let col = 0; col < 3; col++) {
      let pivot = col;
      for (let r = col + 1; r < 3; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
      }
      if (Math.abs(M[pivot][col]) < EPS) return null;
      [M[col], M[pivot]] = [M[pivot], M[col]];
      const div = M[col][col];
      for (let c = col; c <= 3; c++) M[col][c] /= div;
      for (let r = 0; r < 3; r++) {
        if (r === col) continue;
        const factor = M[r][col];
        for (let c = col; c <= 3; c++) M[r][c] -= factor * M[col][c];
      }
    }
    return [M[0][3], M[1][3], M[2][3]];
  }

  function enumerateVertices3D(spaces) {
    const vertices = [];
    for (let i = 0; i < spaces.length; i++) {
      for (let j = i + 1; j < spaces.length; j++) {
        for (let k = j + 1; k < spaces.length; k++) {
          const point = solve3x3(
            [spaces[i].a, spaces[j].a, spaces[k].a],
            [spaces[i].b, spaces[j].b, spaces[k].b]
          );
          if (
            point &&
            isFeasible(point, spaces) &&
            !vertices.some((v) => norm(v.map((x, idx) => x - point[idx])) < 1e-4)
          ) {
            vertices.push(point);
          }
        }
      }
    }
    return vertices;
  }

  function build3DGeometry(vertices, spaces) {
    const faces = [];
    const edgeSet = new Set();
    const edges = [];

    for (const h of spaces) {
      const nLen = norm(h.a);
      if (nLen < EPS) continue;
      const nUnit = h.a.map((v) => v / nLen);
      const faceIdx = [];
      vertices.forEach((v, idx) => {
        if (Math.abs(dot(h.a, v) - h.b) < 1e-4) faceIdx.push(idx);
      });
      if (faceIdx.length < 3) continue;

      const center = [0, 1, 2].map(
        (ax) => faceIdx.reduce((sum, idx) => sum + vertices[idx][ax], 0) / faceIdx.length
      );
      const ref = Math.abs(nUnit[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
      const u = normalize([
        nUnit[1] * ref[2] - nUnit[2] * ref[1],
        nUnit[2] * ref[0] - nUnit[0] * ref[2],
        nUnit[0] * ref[1] - nUnit[1] * ref[0],
      ]);
      const w = [
        nUnit[1] * u[2] - nUnit[2] * u[1],
        nUnit[2] * u[0] - nUnit[0] * u[2],
        nUnit[0] * u[1] - nUnit[1] * u[0],
      ];

      faceIdx.sort((ia, ib) => {
        const dp = vertices[ia].map((coord, idx) => coord - center[idx]);
        const dq = vertices[ib].map((coord, idx) => coord - center[idx]);
        return Math.atan2(dot(dp, w), dot(dp, u)) - Math.atan2(dot(dq, w), dot(dq, u));
      });

      for (let m = 0; m < faceIdx.length; m++) {
        const uIdx = faceIdx[m];
        const vIdx = faceIdx[(m + 1) % faceIdx.length];
        const key = uIdx < vIdx ? `${uIdx},${vIdx}` : `${vIdx},${uIdx}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push([uIdx, vIdx]);
        }
      }

      faces.push({
        vertices: faceIdx.map((idx) => vertices[idx]),
        vertexIndices: faceIdx,
        normal: nUnit,
        center,
        isBox: Boolean(h.box),
      });
    }
    return { faces, edges };
  }

  function displayBoundaryEdges3D(faces) {
    const edgePlanes = new Map();
    for (const face of faces) {
      if (face.isBox) continue;
      for (let i = 0; i < face.vertexIndices.length; i++) {
        const u = face.vertexIndices[i];
        const v = face.vertexIndices[(i + 1) % face.vertexIndices.length];
        const key = u < v ? `${u},${v}` : `${v},${u}`;
        if (!edgePlanes.has(key)) edgePlanes.set(key, []);
        edgePlanes.get(key).push(face.normal);
      }
    }

    return [...edgePlanes.entries()]
      .filter(([, normals]) =>
        normals.some((normal, i) =>
          normals.slice(i + 1).some(
            (other) =>
              norm([
                normal[1] * other[2] - normal[2] * other[1],
                normal[2] * other[0] - normal[0] * other[2],
                normal[0] * other[1] - normal[1] * other[0],
              ]) > 1e-4
          )
        )
      )
      .map(([key]) => key.split(",").map(Number));
  }

  function solve3D(rawConstraints, nonNeg, cVec, sense) {
    const spaces = buildHalfSpaces(3, rawConstraints, nonNeg, true);
    const realSpaces = buildHalfSpaces(3, rawConstraints, nonNeg, false);
    const feasiblePoint = findFeasiblePoint(realSpaces, 3);
    if (!feasiblePoint) {
      return {
        status: "infeasible",
        vertices: [],
        displayVertices: [],
        displayEdges: [],
        edges: [],
        faces: [],
        displayFaces: [],
        spaces,
        realSpaces: [],
        optimalPts: [],
        bestObj: null,
      };
    }
    const displayVertices = enumerateVertices3D(spaces);
    const displayGeometry = build3DGeometry(displayVertices, spaces);
    const displayEdges = displayBoundaryEdges3D(displayGeometry.faces);
    const vertices = enumerateVertices3D(realSpaces);
    const geometry = build3DGeometry(vertices, realSpaces);

    const centroid = vertices.length
      ? [0, 1, 2].map((ax) => vertices.reduce((s, v) => s + v[ax], 0) / vertices.length)
      : feasiblePoint;

    const wind = sense === "max" ? cVec : cVec.map((v) => -v);
    const dualBound = findDualBound(realSpaces, wind);
    const unboundedDirection = findImprovingRay(realSpaces, wind);
    const regionUnbounded = isRegionUnbounded(realSpaces, 3);
    const optimalPts =
      dualBound === null ? [] : vertices.filter((p) => Math.abs(dot(wind, p) - dualBound) < 1e-4);
    const bestPoint =
      dualBound === null
        ? null
        : findFeasiblePoint(
            [...realSpaces, { a: [...wind], b: dualBound }, { a: wind.map((v) => -v), b: -dualBound }],
            3
          );
    const hasAlternatives = hasAlternativeOptimum(realSpaces, wind, dualBound, bestPoint, 3);

    let status = "optimal";
    if (dualBound === null) status = "unbounded";
    else if (hasAlternatives || optimalPts.length >= 2) status = "multiple";

    return {
      status,
      vertices,
      edges: geometry.edges,
      faces: geometry.faces,
      displayVertices,
      displayFaces: displayGeometry.faces,
      displayEdges,
      spaces,
      realSpaces,
      unboundedDirection,
      regionUnbounded,
      feasiblePoint,
      bestPoint,
      optimalPts,
      bestObj: dualBound === null ? null : sense === "max" ? dualBound : -dualBound,
      centroid,
    };
  }

  /* ---------- VERTEX-WALKING SIMPLEX PIVOT COMPUTATION ---------- */
  function computeVertexWalk(solution, startPos, windDir, rule) {
    if (!solution || solution.status === "infeasible") {
      return { path: [], notes: ["No feasible vertices exist."] };
    }

    const { vertices, edges } = solution;
    if (solution.status === "unbounded") {
      const direction = solution.unboundedDirection;
      const startPoint =
        startPos && isFeasible(startPos, solution.realSpaces) ? startPos : solution.feasiblePoint;
      return {
        path: [startPoint],
        notes: [
          `Start: feasible point (${startPoint.map((x) => x.toFixed(2)).join(", ")}).`,
          direction
            ? `Unbounded step: objective improves along (${direction.map((x) => x.toFixed(2)).join(", ")}); coordinates tend to infinity.`
            : "Unbounded step: objective has a feasible improving direction.",
        ],
        unbounded: true,
      };
    }

    if (vertices.length === 0) {
      const startPoint =
        solution.bestPoint || solution.feasiblePoint;
      return startPoint
        ? {
            path: [startPoint],
            notes: [`No vertex; exact optimum at (${startPoint.map((x) => x.toFixed(2)).join(", ")}).`],
          }
        : { path: [], notes: ["No feasible vertices exist."] };
    }

    // Build adjacency list
    const adj = vertices.map(() => []);
    for (const [u, v] of edges) {
      adj[u].push(v);
      adj[v].push(u);
    }

    // Start at the feasible vertex closest to startPos. (A real simplex solver would
    // find a starting vertex by solving an auxiliary "Phase I" LP; here we just snap.)
    let curIdx = 0;
    let bestDist = Infinity;
    vertices.forEach((v, idx) => {
      const d = norm(v.map((coord, i) => coord - startPos[i]));
      if (d < bestDist) {
        bestDist = d;
        curIdx = idx;
      }
    });

    const path = [vertices[curIdx]];
    const notes = [`Start: snap to the nearest corner (${vertices[curIdx].map((x) => x.toFixed(2)).join(", ")}).`];
    const visited = new Set([curIdx]);

    for (let step = 0; step < vertices.length + 2; step++) {
      const curV = vertices[curIdx];
      const curScore = dot(windDir, curV);
      const improving = [];

      for (const nbIdx of adj[curIdx]) {
        if (visited.has(nbIdx)) continue;
        const nbV = vertices[nbIdx];
        const gain = dot(windDir, nbV) - curScore;
        if (gain > 1e-5) {
          const edgeLen = Math.max(EPS, norm(nbV.map((c, i) => c - curV[i])));
          improving.push({ nbIdx, gain, rate: gain / edgeLen });
        }
      }

      if (improving.length === 0) {
        notes.push(
          "Optimal corner reached! No adjacent edge improves c · x."
        );
        break;
      }

      if (rule === "simplex_steepest") {
        // Steepest edge: largest objective gain per unit of distance travelled.
        improving.sort((a, b) => b.rate - a.rate);
      } else if (rule === "simplex_greatest") {
        // Greatest improvement: largest total objective gain along the edge.
        improving.sort((a, b) => b.gain - a.gain);
      } else {
        // First improving: the first improving neighbour in a fixed (arbitrary) order.
        improving.sort((a, b) => a.nbIdx - b.nbIdx);
      }

      const chosen = improving[0];
      curIdx = chosen.nbIdx;
      visited.add(curIdx);
      path.push(vertices[curIdx]);
      notes.push(
        `Pivot ${path.length - 1}: Move along edge to (${vertices[curIdx].map((x) => x.toFixed(2)).join(", ")}) (Δz = +${chosen.gain.toFixed(2)}).`
      );
    }

    const exactOptimum = solution.optimalPts[0] || solution.bestPoint;
    if (exactOptimum && norm(path[path.length - 1].map((coord, i) => coord - exactOptimum[i])) > 1e-4) {
      path.push(exactOptimum);
      notes.push(
        `Move to exact optimum (${exactOptimum.map((x) => x.toFixed(2)).join(", ")}).`
      );
    }

    return { path, notes, unbounded: false };
  }

  /* ---------- WIND + WALL SLIDING PHYSICS STEP ---------- */
  // Exact Euclidean projection of a point onto the polyhedron {x : a·x ≤ b}.
  // The nearest point lies in the relative interior of some face, so it equals
  // the projection onto that face's affine hull. We try every set of at most
  // `dim` walls and keep the closest candidate that is feasible.
  function projectToPolytope(point, spaces) {
    if (isFeasible(point, spaces, 1e-9)) return point;
    const dim = point.length;
    const walls = spaces.filter((h) => dot(h.a, h.a) >= EPS);
    let best = null;
    let bestDist = Infinity;
    function consider(subset) {
      const gram = subset.map((h) => subset.map((g) => dot(h.a, g.a)));
      const resid = subset.map((h) => dot(h.a, point) - h.b);
      const lambda = solveLinearSystem(gram, resid);
      if (!lambda) return;
      const x = point.map((v, i) => v - subset.reduce((acc, h, k) => acc + lambda[k] * h.a[i], 0));
      if (!isFeasible(x, spaces, 1e-7)) return;
      const d = norm(x.map((v, i) => v - point[i]));
      if (d < bestDist) {
        bestDist = d;
        best = x;
      }
    }
    (function choose(start, subset) {
      if (subset.length) consider(subset);
      if (subset.length === dim) return;
      for (let i = start; i < walls.length; i++) choose(i + 1, [...subset, walls[i]]);
    })(0, []);
    return best || point;
  }

  // One time step of "a ball in a wind field inside a room": accelerate along
  // the wind, then project back into the feasible region. The velocity becomes
  // the displacement actually achieved, so the ball slides along walls and
  // comes to rest exactly at a corner when the wind pins it there.
  function stepBall(pos, vel, windDir, spaces, dt, windEnabled) {
    const windStrength = windEnabled ? 9.5 : 0;
    const drag = 0.88;
    const pushed = vel.map((v, i) => v * drag + windDir[i] * windStrength * dt);
    const target = pos.map((p, i) => p + pushed[i] * dt);
    const nextPos = projectToPolytope(target, spaces);
    const nextVel = nextPos.map((p, i) => (p - pos[i]) / dt);
    return { pos: nextPos, vel: nextVel };
  }

  return { dot, norm, normalize, isFeasible, solve2D, solve3D, computeVertexWalk, stepBall };
})();