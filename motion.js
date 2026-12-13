/* ──────────────────────────────────────────────────────────────────────────
   motion.js — scroll choreography for the home page.
   Style reference: large split headlines, halftone image treatment, hairlines
   that draw themselves, clipped image wipes. Palette stays monochrome.
   Loaded on the home page and on every case page (grip, meridiana, synaptech,
   cepia, archive); each block below does nothing when its elements are absent.

   Everything here is progressive: with reduced motion (or no JS) the page is
   fully readable, because CSS only hides things under `html.has-motion`.
   One rAF-throttled scroll handler writes CSS variables; no layout reads
   happen inside it except the hero's own height (cached on resize).
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { root.classList.remove('has-motion'); return; }
  root.classList.add('has-motion');

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ── 1. Stagger: siblings that reveal together arrive one after another ──
  document.querySelectorAll('.reveal').forEach(el => {
    if (el.dataset.delay) return;
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    const i = sibs.indexOf(el);
    if (i > 0) el.dataset.delay = (Math.min(i, 5) * 0.08).toFixed(2) + 's';
  });

  // ── 2. Count-up on the figure band ──────────────────────────────────────
  // Handles "10+", "2", "1,400+" / "1.400+" (thousands) and "1.6M" / "1,6M"
  // (decimal). Anything else is left alone.
  const parse = (txt) => {
    const m = txt.match(/^(\D*)(\d[\d.,]*)(\D*)$/);
    if (!m) return null;
    const tok = m[2];
    let kind = 'int', sep = '', dec = 0, num = parseFloat(tok);
    if (/^\d{1,3}([.,]\d{3})+$/.test(tok)) { kind = 'thou'; sep = tok.match(/[.,]/)[0]; num = parseInt(tok.replace(/[.,]/g, ''), 10); }
    else if (/^\d+[.,]\d+$/.test(tok)) { kind = 'dec'; sep = tok.match(/[.,]/)[0]; dec = tok.split(/[.,]/)[1].length; num = parseFloat(tok.replace(',', '.')); }
    else if (/^\d+$/.test(tok)) { num = parseInt(tok, 10); }
    else return null;
    return { pre: m[1], post: m[3], kind, sep, dec, num };
  };
  const fmt = (p, v) => {
    let s;
    if (p.kind === 'dec') s = v.toFixed(p.dec).replace('.', p.sep);
    else { s = String(Math.round(v)); if (p.kind === 'thou') s = s.replace(/\B(?=(\d{3})+(?!\d))/g, p.sep); }
    return p.pre + s + p.post;
  };
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      countObs.unobserve(e.target);
      const el = e.target, final = el.textContent, lang = root.lang;
      const p = parse(final);
      if (!p || p.num < 2) return;
      if (p.kind === 'int' && p.num >= 1900 && p.num <= 2100 && !p.pre && !p.post) return;   // a year, not a quantity
      const t0 = performance.now(), dur = 1400;
      const step = (t) => {
        if (root.lang !== lang) return;          // language switched: leave the node to i18n
        const k = clamp((t - t0) / dur, 0, 1);
        el.textContent = k < 1 ? fmt(p, p.num * (1 - Math.pow(1 - k, 4))) : final;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.metric__value, .case-tally__value, .archive-figure__value').forEach(c => countObs.observe(c));

  // ── 3. Scroll-linked variables ─────────────────────────────────────────
  const hero = document.getElementById('hero') || document.querySelector('.archive-hero');
  let bar = document.getElementById('scroll-progress');
  if (!bar) {                                    // case pages: same reading bar as the home page
    bar = document.createElement('div');
    bar.id = 'scroll-progress'; bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(bar, document.body.firstChild);
  }
  const timeline = document.querySelector('.timeline');
  let heroH = hero ? hero.offsetHeight : 1;
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    if (hero) {
      const p = clamp(y / (heroH * 0.85), 0, 1);
      hero.style.setProperty('--hp', p.toFixed(4));
    }
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max, 0, 1) : 0).toFixed(4) + ')';
    }
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const k = clamp((window.innerHeight * 0.65 - r.top) / r.height, 0, 1);
      timeline.style.setProperty('--tp', k.toFixed(4));
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { heroH = hero ? hero.offsetHeight : 1; onScroll(); });
  update();
})();
