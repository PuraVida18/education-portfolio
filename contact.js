/*
 * Portfolio contact block: a way to reach the author from every page (questions, feedback,
 * bug reports, opportunities). One file, shared by the landing page and every project.
 *
 * Plain use (English pages): add at the end of <body>
 *   <script src="../contact.js" data-project="DP Studio"></script>
 * and a small contact footer is appended to the page.
 *
 * Pages with their own language switch call it themselves, with translated text:
 *   PortfolioContact.render(element, { project, text: { lead, email, linkedin, emailAria, body } })
 *
 * The email address is assembled here, not written in any page, so simple scrapers miss it.
 * The email opens with the project in the subject and a short template (topic, and for bugs:
 * what happened and on which device), plus the page's address.
 */
const PortfolioContact = (() => {
  const user = ['ari', 'won', '18'].join('');
  const domain = ['gmail', 'com'].join('.');
  const LINKEDIN = 'https://www.linkedin.com/in/ari-wonsover';

  const EN = {
    lead: 'Questions, feedback, found a bug, or have an opportunity in mind? I’d love to hear from you.',
    email: '✉ Email me',
    linkedin: 'LinkedIn',
    emailAria: 'Email Ari Wonsover Malca',
    body: 'Hi Ari,\n\nThis is about (a question / feedback / a bug / an opportunity):\n\n\n\nIf it’s a bug: what did you do, what happened, and which device and browser?\n\n',
  };

  function mailto(project, text) {
    const subject = project ? `[${project}] ` : '[Portfolio] ';
    const body = `${text.body}\n---\n${location.href}`;
    return `mailto:${user}@${domain}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  /** Fill `box` with the contact line and its two links. */
  function render(box, { project = '', text = {} } = {}) {
    const tx = { ...EN, ...text };
    const link = (href, label, extra = {}) => {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = label;
      Object.assign(a.style, { fontWeight: '600', color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '3px', marginInlineEnd: '14px', whiteSpace: 'nowrap' });
      for (const [k, v] of Object.entries(extra)) a.setAttribute(k, v);
      return a;
    };
    const lead = document.createElement('span');
    lead.textContent = `${tx.lead} `;
    lead.style.marginInlineEnd = '10px';
    const mail = link('#', tx.email, { 'aria-label': tx.emailAria });
    // The address is only put together when it's used (also keeps it out of the page's HTML).
    const fill = () => { mail.href = mailto(project, tx); };
    mail.addEventListener('pointerdown', fill);
    mail.addEventListener('focus', fill);
    mail.addEventListener('click', fill);
    box.replaceChildren(lead, mail, link(LINKEDIN, tx.linkedin, { target: '_blank', rel: 'noopener' }));
  }

  /** A footer for pages that include this script with data-project. */
  function autoFooter(script) {
    const footer = document.createElement('footer');
    footer.className = 'portfolio-contact';
    footer.setAttribute('aria-label', 'Contact');
    Object.assign(footer.style, {
      margin: '32px auto 20px', padding: '12px 16px', maxWidth: '980px', boxSizing: 'border-box',
      border: '1px solid currentColor', borderRadius: '10px', fontSize: '14px', lineHeight: '1.6',
      opacity: '0.85', textAlign: 'center',
    });
    render(footer, { project: script.dataset.project || '' });
    (document.querySelector(script.dataset.target) || document.body).appendChild(footer);
  }

  const me = typeof document !== 'undefined' ? document.currentScript : null;
  if (me && me.hasAttribute('data-project')) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => autoFooter(me));
    else autoFooter(me);
  }

  return { render, LINKEDIN };
})();
