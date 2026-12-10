/*
 * Arrrtomata — the class notes in the game.
 *
 * The notes (notes/automata-notes.<lang>.md) and the per-level CS text (notes/levels.<lang>.md)
 * are plain Markdown files that the author edits. This file reads them:
 *
 *   NotesMd.parse(md)            → a small tree of blocks (pure, no DOM; tested in node)
 *   NotesMd.inline(text)         → inline pieces: text, **bold**, *italic*, `code`, [links](#id)
 *   NotesMd.toDom(blocks, opts)  → DOM nodes (built with createElement, never innerHTML)
 *   NotesMd.gameText(md)         → { levels: {id: {during, after, usedFor, see}}, chapters: {id: {summary, exam}} }
 *   NotesMd.checks(blocks, id)   → the "Check yourself" questions of a section, with their answers
 *   Notes.load(lang)             → Promise of { blocks, game } (browser; English if the language has none)
 *
 * The Markdown subset: # headings, paragraphs, - and 1. lists (nested by indenting), | tables |,
 * ``` code blocks ``` (```automaton: a drawn automaton, notesfigure.js), > quotes, ---, <a id="…"></a> anchors, <details><summary>…</summary> …
 * </details>, <!-- comments -->, and the backslash escapes \* \| \_ \` \\ \[ \].
 */
const NotesMd = (() => {
  // ---------------------------------------------------------------- inline

  const ESC = new Set(['*', '|', '_', '`', '\\', '[', ']', '(', ')', '#', '-', '.', '!', '<', '>']);

  /** Inline Markdown → [{t:'text',v}|{t:'b',c}|{t:'i',c}|{t:'code',v}|{t:'a',href,c}]. */
  function inline(src) {
    const out = [];
    let text = '';
    const flush = () => { if (text) out.push({ t: 'text', v: text }); text = ''; };
    // The index of the closing `mark` at or after `from`, skipping escaped characters; -1 if none.
    const find = (mark, from) => {
      for (let j = from; j < src.length; j++) {
        if (src[j] === '\\') { j++; continue; }
        if (src.startsWith(mark, j)) return j;
      }
      return -1;
    };
    let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (c === '\\' && ESC.has(src[i + 1])) { text += src[i + 1]; i += 2; continue; }
      if (c === '`') {
        const j = src.indexOf('`', i + 1);
        if (j > i) { flush(); out.push({ t: 'code', v: src.slice(i + 1, j) }); i = j + 1; continue; }
      }
      if (src.startsWith('**', i)) {
        const j = find('**', i + 2);
        if (j > i + 2) { flush(); out.push({ t: 'b', c: inline(src.slice(i + 2, j)) }); i = j + 2; continue; }
      }
      if (c === '*' && src[i + 1] && !/\s/.test(src[i + 1]) && src[i + 1] !== '*') {
        let j = find('*', i + 1);
        while (j > 0 && src[j + 1] === '*') j = find('*', j + 2); // not the start of **
        if (j > i + 1 && !/\s/.test(src[j - 1])) { flush(); out.push({ t: 'i', c: inline(src.slice(i + 1, j)) }); i = j + 1; continue; }
      }
      if (c === '[') {
        const close = find(']', i + 1);
        if (close > i && src[close + 1] === '(') {
          const end = src.indexOf(')', close + 2);
          if (end > close) { flush(); out.push({ t: 'a', href: src.slice(close + 2, end), c: inline(src.slice(i + 1, close)) }); i = end + 1; continue; }
        }
      }
      text += c;
      i++;
    }
    flush();
    return out;
  }

  /** The plain text of inline pieces. */
  const plain = (pieces) => pieces.map((p) => (p.v !== undefined ? p.v : plain(p.c))).join('');

  // ---------------------------------------------------------------- blocks

  const LIST = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
  const isTableSep = (line) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);
  const cells = (line) => line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/).map((s) => inline(s.trim()));
  const indentOf = (line) => line.match(/^\s*/)[0].length;

  /** Markdown → blocks: {t:'h',level,c} {t:'p',c} {t:'ul'|'ol',start,items:[blocks]} {t:'table',head,rows}
   *  {t:'code',v} {t:'quote',blocks} {t:'hr'} {t:'anchor',id} {t:'details',summary,blocks}. */
  function parse(md) {
    const clean = String(md).replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
    return blocks(clean.split('\n'));
  }

  function blocks(lines) {
    const out = [];
    let i = 0;
    const startsBlock = (l) => /^\s*$/.test(l) || /^#{1,6}\s/.test(l) || /^```/.test(l) || /^>/.test(l) || /^---+\s*$/.test(l)
      || /^<a id="[^"]+"><\/a>\s*$/.test(l) || /^<\/?details>/.test(l) || LIST.test(l) || /^\s*\|/.test(l);
    while (i < lines.length) {
      const line = lines[i];
      let m;
      if (/^\s*$/.test(line)) { i++; continue; }
      if ((m = line.match(/^<a id="([^"]+)"><\/a>\s*$/))) { out.push({ t: 'anchor', id: m[1] }); i++; continue; }
      if ((m = line.match(/^<details><summary>(.*)<\/summary>\s*$/))) {
        let depth = 1;
        let j = i + 1;
        for (; j < lines.length; j++) {
          if (/^<details>/.test(lines[j])) depth++;
          if (/^<\/details>\s*$/.test(lines[j]) && --depth === 0) break;
        }
        out.push({ t: 'details', summary: inline(m[1]), blocks: blocks(lines.slice(i + 1, j)) });
        i = j + 1;
        continue;
      }
      if (/^```/.test(line)) {
        let j = i + 1;
        while (j < lines.length && !/^```/.test(lines[j])) j++;
        const lang = line.slice(3).trim();
        out.push({ t: 'code', v: lines.slice(i + 1, j).join('\n'), ...(lang ? { lang } : {}) });
        i = j + 1;
        continue;
      }
      if ((m = line.match(/^(#{1,6})\s+(.*?)\s*$/))) { out.push({ t: 'h', level: m[1].length, c: inline(m[2]) }); i++; continue; }
      if (/^---+\s*$/.test(line)) { out.push({ t: 'hr' }); i++; continue; }
      if (/^>/.test(line)) {
        const inner = [];
        while (i < lines.length && /^>/.test(lines[i])) inner.push(lines[i++].replace(/^>\s?/, ''));
        out.push({ t: 'quote', blocks: blocks(inner) });
        continue;
      }
      if (/^\s*\|/.test(line) && isTableSep(lines[i + 1] || '')) {
        const head = cells(line);
        const rows = [];
        i += 2;
        while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
        out.push({ t: 'table', head, rows });
        continue;
      }
      if ((m = line.match(LIST))) {
        const base = m[1].length;
        const ordered = /\d/.test(m[2]);
        const items = [];
        while (i < lines.length) {
          const lm = lines[i].match(LIST);
          if (!lm || lm[1].length !== base || /\d/.test(lm[2]) !== ordered) break;
          const body = [lm[3]];
          const column = lm[0].length - lm[3].length; // where the item's text starts ("- " is 2 wide, "2. " 3)
          i++;
          // The item goes on while lines are indented past the marker (blank lines inside are kept
          // only if more indented text follows).
          while (i < lines.length) {
            const l = lines[i];
            if (/^\s*$/.test(l)) {
              const nxt = lines.slice(i + 1).find((x) => !/^\s*$/.test(x));
              if (nxt !== undefined && indentOf(nxt) > base) { body.push(''); i++; continue; }
              break;
            }
            if (indentOf(l) <= base) break;
            body.push(l.slice(Math.min(indentOf(l), column)));
            i++;
          }
          items.push(blocks(body));
        }
        out.push({ t: ordered ? 'ol' : 'ul', start: ordered ? parseInt(m[2], 10) : 1, items });
        continue;
      }
      const para = [line.trim()];
      i++;
      while (i < lines.length && !startsBlock(lines[i])) para.push(lines[i++].trim());
      out.push({ t: 'p', c: inline(para.join(' ')) });
    }
    return out;
  }

  // ---------------------------------------------------------------- DOM

  /**
   * Blocks → DOM nodes. opts: { doc, link(href) → href } (link rewrites "#id" links, e.g. to the
   * notes page).
   */
  function toDom(list, opts = {}) {
    const doc = opts.doc || document;
    const link = opts.link || ((h) => h);
    const el = (tag, attrs = {}) => {
      const e = doc.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
      return e;
    };
    const inl = (pieces, into) => {
      for (const p of pieces) {
        if (p.t === 'text') into.appendChild(doc.createTextNode(p.v));
        else if (p.t === 'code') { const c = el('code'); c.textContent = p.v; into.appendChild(c); }
        else if (p.t === 'b' || p.t === 'i') into.appendChild(inl(p.c, el(p.t === 'b' ? 'strong' : 'em')));
        else if (p.t === 'a') {
          const safe = /^(#|https?:\/\/|[\w./-]+(#[\w-]*)?$)/.test(p.href) ? link(p.href) : '#';
          const a = inl(p.c, el('a', { href: safe }));
          if (/^https?:/.test(safe)) a.setAttribute('rel', 'noopener');
          into.appendChild(a);
        }
      }
      return into;
    };
    const blk = (b) => {
      switch (b.t) {
        case 'h': return inl(b.c, el(`h${b.level}`));
        case 'p': return inl(b.c, el('p'));
        case 'anchor': return el('a', { id: b.id, class: 'notes-anchor' });
        case 'hr': return el('hr');
        case 'code': {
          if (b.lang === 'automaton' && typeof NotesFigure !== 'undefined') {
            // A drawn automaton (F004); one that doesn't parse stays visible as text.
            const fig = NotesFigure.parse(b.v);
            if (!fig.errors.length) {
              const f = el('figure', { class: 'nf' });
              const row = el('div', { class: 'nf-row', dir: 'ltr' });
              for (const part of fig.parts) row.appendChild(NotesFigure.draw(part));
              f.appendChild(row);
              if (fig.caption) f.appendChild(inl(inline(fig.caption), el('figcaption')));
              return f;
            }
          }
          const pre = el('pre'); const c = el('code'); c.textContent = b.v; pre.appendChild(c); return pre; }
        case 'quote': { const q = el('blockquote'); for (const x of b.blocks) q.appendChild(blk(x)); return q; }
        case 'ul': case 'ol': {
          const l = el(b.t, b.t === 'ol' && b.start !== 1 ? { start: b.start } : {});
          for (const item of b.items) {
            const li = el('li');
            // A one-paragraph item shows its text directly (no paragraph margins).
            if (item.length === 1 && item[0].t === 'p') inl(item[0].c, li);
            else for (const x of item) li.appendChild(blk(x));
            l.appendChild(li);
          }
          return l;
        }
        case 'table': {
          const wrap = el('div', { class: 'notes-table' });
          const tb = el('table');
          const tr = el('tr');
          for (const h of b.head) tr.appendChild(inl(h, el('th')));
          const thead = el('thead');
          thead.appendChild(tr);
          const tbody = el('tbody');
          for (const r of b.rows) {
            const row = el('tr');
            for (const c of r) row.appendChild(inl(c, el('td')));
            tbody.appendChild(row);
          }
          tb.append(thead, tbody);
          wrap.appendChild(tb);
          return wrap;
        }
        case 'details': {
          const d = el('details');
          d.appendChild(inl(b.summary, el('summary')));
          for (const x of b.blocks) d.appendChild(blk(x));
          return d;
        }
        default: return doc.createTextNode('');
      }
    };
    return list.map(blk);
  }

  // ---------------------------------------------------------------- the game's text

  const FIELDS = { 'During:': 'during', 'After:': 'after', 'Used for:': 'usedFor', 'See:': 'see', 'Summary:': 'summary', 'Exam:': 'exam' };

  /** levels.<lang>.md → { levels: {id: {during, after, usedFor, see:[ids]}}, chapters: {id: {summary, exam:[ids]}} }.
   *  during/after/usedFor/summary are inline pieces. */
  function gameText(md) {
    const out = { levels: {}, chapters: {} };
    let cur = null;
    let field = null;
    const clean = String(md).replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
    const raw = {};
    for (const line of clean.split('\n')) {
      const h = line.match(/^##\s+(level|chapter):\s*([\w-]+)\s*$/);
      if (h) {
        cur = { kind: h[1], id: h[2], f: {} };
        raw[`${h[1]}:${h[2]}`] = cur;
        field = null;
        continue;
      }
      if (/^#/.test(line)) { cur = null; continue; }
      if (!cur) continue;
      const f = line.match(/^\*\*(During:|After:|Used for:|See:|Summary:|Exam:)\*\*\s*(.*)$/);
      if (f) { field = FIELDS[f[1]]; cur.f[field] = f[2].trim(); continue; }
      if (field && line.trim()) cur.f[field] += ` ${line.trim()}`;
    }
    const anchors = (s) => (s || '').match(/#[\w-]+/g)?.map((a) => a.slice(1)) || [];
    for (const r of Object.values(raw)) {
      if (r.kind === 'level') {
        out.levels[r.id] = { during: inline(r.f.during || ''), after: inline(r.f.after || ''), usedFor: inline(r.f.usedFor || ''), see: anchors(r.f.see) };
      } else {
        out.chapters[r.id] = { summary: inline(r.f.summary || ''), exam: anchors(r.f.exam) };
      }
    }
    return out;
  }

  /** The blocks of one section: from its <a id> anchor to the next anchor. */
  function section(list, id) {
    const at = list.findIndex((b) => b.t === 'anchor' && b.id === id);
    if (at < 0) return [];
    const end = list.findIndex((b, k) => k > at && b.t === 'anchor');
    return list.slice(at + 1, end < 0 ? list.length : end);
  }

  /** The section's heading text ("3. Deterministic finite automata (DFAs)"), or the id. */
  function title(list, id) {
    const h = section(list, id).find((b) => b.t === 'h');
    return h ? plain(h.c) : id;
  }

  /**
   * A section's "Check yourself" questions, paired with the answers of the <details> that
   * follows them: [{ q: blocks, a: blocks }].
   */
  function checks(list, id) {
    const sec = section(list, id);
    const at = sec.findIndex((b) => b.t === 'p' && /^Check yourself/.test(plain(b.c)));
    if (at < 0) return [];
    const qs = sec.slice(at + 1).find((b) => b.t === 'ol');
    const det = sec.slice(at + 1).find((b) => b.t === 'details');
    const as = det ? det.blocks.find((b) => b.t === 'ol') : null;
    if (!qs) return [];
    return qs.items.map((q, k) => ({ q, a: as && as.items[k] ? as.items[k] : [] }));
  }

  /** Every anchor id in the notes. */
  const anchors = (list) => list.filter((b) => b.t === 'anchor').map((b) => b.id);

  return { inline, plain, parse, toDom, gameText, section, title, checks, anchors };
})();

/** Loading the notes in the browser (cached per language; English when a language has none). */
const Notes = (() => {
  const cache = new Map();
  const get = (path) => fetch(path, { cache: 'no-cache' }).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`${path}: ${r.status}`))));
  function load(lang = 'en') {
    if (!cache.has(lang)) {
      const pick = (name) => get(`notes/${name}.${lang}.md`).catch(() => (lang === 'en' ? Promise.reject() : get(`notes/${name}.en.md`)));
      cache.set(lang, Promise.all([pick('automata-notes'), pick('levels')])
        .then(([notes, levels]) => ({ blocks: NotesMd.parse(notes), game: NotesMd.gameText(levels) }))
        .catch((e) => { console.warn('Class notes not loaded.', e); return null; }));
    }
    return cache.get(lang);
  }
  return { load };
})();

if (typeof module !== 'undefined') module.exports = NotesMd;
