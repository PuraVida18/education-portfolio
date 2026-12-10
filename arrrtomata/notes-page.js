/*
 * Arrrtomata — the class notes page (notes.html): the whole of notes/automata-notes.<lang>.md,
 * with a table of contents. A section the player hasn't reached in the game yet says so
 * ("Ahead of you in the game: …"); nothing is hidden.
 */
(() => {
  const lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('arghhtomata:lang');
  if (lang) I18n.setLang(lang);
  const t = I18n.t;
  document.documentElement.lang = I18n.lang;
  document.documentElement.dir = I18n.dir;
  for (const e of document.querySelectorAll('[data-i18n]')) e.textContent = t(e.dataset.i18n);
  document.title = `${t('notes.title')} · Arrrtomata`;
  const footer = document.getElementById('contact-footer');
  if (window.PortfolioContact) {
    PortfolioContact.render(footer, { project: 'Arrrtomata', text: { lead: t('contact.lead'), email: t('contact.email'), linkedin: t('contact.linkedin'), emailAria: t('contact.emailAria'), body: t('contact.body') } });
  }

  const body = document.getElementById('notes-body');
  const toc = document.getElementById('notes-toc');
  const progress = (id) => {
    const v = localStorage.getItem(`arghhtomata:progress:${id}`);
    return v === null ? null : Number(v);
  };

  Notes.load(I18n.lang).then((n) => {
    if (!n) {
      body.textContent = t('notes.failed');
      return;
    }
    // Which chapter first teaches each section (its Exam list), and whether that chapter is open.
    const quizPassed = (id) => { try { return !!(JSON.parse(localStorage.getItem(`arghhtomata:quiz:${id}`)) || {}).passed; } catch (e) { return false; } }; // ui.js recordQuiz()
    const status = Campaign.status(ArghChapters, progress, { quizPassed });
    const taughtIn = new Map();
    for (const ch of ArghChapters.filter((c) => !c.hidden)) {
      for (const a of (n.game.chapters[ch.id] || { exam: [] }).exam) if (!taughtIn.has(a)) taughtIn.set(a, ch);
    }
    const nodes = NotesMd.toDom(n.blocks);
    // After each section's heading, a note when the game hasn't reached it yet.
    let anchor = null;
    for (const node of nodes) {
      if (node.classList && node.classList.contains('notes-anchor')) anchor = node.id;
      body.appendChild(node);
      if (/^H2$/.test(node.nodeName) && anchor) {
        const ch = taughtIn.get(anchor);
        if (ch && !status.get(ch.id).unlocked) {
          const p = document.createElement('p');
          p.className = 'notes-ahead';
          p.textContent = t('notes.ahead', { chapter: t(`chapter.${ch.id}.title`) });
          body.appendChild(p);
        }
        anchor = null;
      }
    }
    // Contents: every section with an anchor.
    const h = document.createElement('h2');
    h.textContent = t('notes.contents');
    const ol = document.createElement('ul');
    for (const id of NotesMd.anchors(n.blocks)) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${id}`;
      a.textContent = NotesMd.title(n.blocks, id);
      li.appendChild(a);
      ol.appendChild(li);
    }
    toc.replaceChildren(h, ol);
    // The notes have their own contents list; the side list is for wide screens.
    toc.hidden = false;
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  });
})();
