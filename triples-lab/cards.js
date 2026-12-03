/*
 * Triples Lab — card art (original design, SVG).
 * Features: color (teal / orange / blue), shape (circle / triangle / square),
 * fill (solid / outline / dotted), count (1 / 2 / 3).
 */
const Cards = (() => {
  const FEATURES = [
    { key: "color", name: "Color", values: ["teal", "orange", "blue"] },
    { key: "shape", name: "Shape", values: ["circle", "triangle", "square"] },
    { key: "fill", name: "Fill", values: ["solid", "outline", "dotted"] },
    { key: "count", name: "Count", values: ["one", "two", "three"] },
  ];
  const COLORS = ["#0d9488", "#ea580c", "#2563eb"];

  // Shared <defs> with one dot pattern per color, injected once into the page.
  function ensureDefs() {
    if (document.getElementById("card-defs")) return;
    const defs = COLORS.map(
      (c, k) => `<pattern id="dots-${k}" width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.05" fill="${c}" /></pattern>`
    ).join("");
    const holder = document.createElement("div");
    holder.innerHTML = `<svg id="card-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>`;
    document.body.appendChild(holder.firstChild);
  }

  function glyph(shape, cx, cy, color, fill) {
    const paint = fill === 0 ? color : fill === 1 ? "none" : `url(#dots-${COLORS.indexOf(color)})`;
    const common = `fill="${paint}" stroke="${color}" stroke-width="2"`;
    const r = 8.5;
    if (shape === 0) return `<circle cx="${cx}" cy="${cy}" r="${r}" ${common} />`;
    if (shape === 1) {
      const h = r * 1.9;
      return `<polygon points="${cx},${cy - h / 2 - 0.5} ${cx + r * 1.1},${cy + h / 2 - 0.5} ${cx - r * 1.1},${cy + h / 2 - 0.5}" ${common} stroke-linejoin="round" />`;
    }
    return `<rect x="${cx - r + 0.5}" y="${cy - r + 0.5}" width="${2 * r - 1}" height="${2 * r - 1}" rx="2" ${common} />`;
  }

  /** SVG markup for card `i` (0..80). */
  function svg(i, { width = 62 } = {}) {
    const [color, shape, fill, count] = TriplesMath.vec(i);
    const W = 60;
    const H = 84;
    const n = count + 1;
    const gap = 22;
    const y0 = H / 2 - ((n - 1) * gap) / 2;
    let glyphs = "";
    for (let k = 0; k < n; k++) glyphs += glyph(shape, W / 2, y0 + k * gap, COLORS[color], fill);
    return `<svg class="card-svg" viewBox="0 0 ${W} ${H}" width="${width}" height="${(width * H) / W}" role="img" aria-label="${describe(i)}">
      <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="7" class="card-face" />${glyphs}</svg>`;
  }

  function describe(i) {
    const [color, shape, fill, count] = TriplesMath.vec(i);
    const plural = count > 0 ? "s" : "";
    return `${FEATURES[3].values[count]} ${FEATURES[0].values[color]} ${FEATURES[2].values[fill]} ${FEATURES[1].values[shape]}${plural}`;
  }

  /** Per-feature verdict for three cards: [{ name, ok, values, verdict }]. */
  function explainTriple(a, b, c) {
    const [u, v, w] = [a, b, c].map(TriplesMath.vec);
    return FEATURES.map((f, k) => {
      const vals = [u[k], v[k], w[k]];
      const distinct = new Set(vals).size;
      const names = vals.map((x) => f.values[x]);
      // Count reads better as "1 symbol"; the other features as adjectives.
      const say = (x) => (f.key === "count" ? `${x + 1} symbol${x ? "s" : ""}` : f.values[x]);
      const many = (x) => (f.key === "shape" ? `${f.values[x]}s` : say(x)); // "two circles", but "two teal"
      let verdict;
      if (distinct === 1) verdict = f.key === "count" ? `all have ${say(vals[0])}` : `all ${say(vals[0])}`;
      else if (distinct === 3) verdict = "all different";
      else {
        const odd = vals.find((x) => vals.filter((y) => y === x).length === 1);
        const pair = vals.find((x) => vals.filter((y) => y === x).length === 2);
        verdict = f.key === "count" ? `two have ${say(pair)}, one has ${say(odd)}` : `two ${many(pair)}, one ${say(odd)}`;
      }
      return { name: f.name, ok: distinct !== 2, values: names, verdict, coords: vals };
    });
  }

  /** The card as a vector in F₃⁴, e.g. "(0, 2, 1, 0)". */
  const vecStr = (i) => `(${TriplesMath.vec(i).join(", ")})`;

  /** Table of the encoding: which version of each feature is 0, 1 and 2. */
  function encodingTable() {
    const rows = FEATURES.map(
      (f, k) => `<tr><td>${f.name}</td>${f.values.map((v, x) => `<td>${v} = <strong>${x}</strong></td>`).join("")}<td class="muted">coordinate ${k + 1}</td></tr>`
    ).join("");
    return `<div class="table-scroll"><table class="coord-table">${rows}</table></div>`;
  }

  return { FEATURES, COLORS, svg, describe, explainTriple, ensureDefs, vecStr, encodingTable };
})();
