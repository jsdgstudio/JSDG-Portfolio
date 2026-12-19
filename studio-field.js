/* ──────────────────────────────────────────────────────────────────────────
   studio-field.js: the Studio section borrows TT estudio's hero.
   A light take on its contour field: rounded-square rings around the TT
   isotipo, in the studio's peach, breathing slowly and bending away from
   the pointer (or the finger). Drawn on one canvas behind the section,
   at 30 fps, only while the section is on screen. Off under reduced
   motion (one still frame).
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const section = document.getElementById('estudio');
  const canvas = section && section.querySelector('.studio-field');
  const mark = section && section.querySelector('.studio-mark');
  if (!canvas || !mark || !canvas.getContext) return;

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  const RINGS = 26;
  let w, h, dpr, cx, cy, size, raf = 0, last = 0, on = false;
  const ptr = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4 };

  const layout = () => {
    const r = section.getBoundingClientRect();
    const m = mark.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    cx = m.left - r.left + m.width / 2;
    cy = m.top - r.top + m.height / 2;
    size = m.width / 2;
  };

  // One point of the field: bent away from the pointer, nothing else, so the
  // rings stay straight and square until a hand comes near.
  const plot = (x, y, first) => {
    const dx = x - ptr.x, dy = y - ptr.y, d2 = dx * dx + dy * dy;
    if (d2 < 90000) {
      const d = Math.sqrt(d2) || 1, push = 2600 / (d2 / 900 + 60);
      x += (dx / d) * push; y += (dy / d) * push;
    }
    first ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  };

  // A square ring of half-size s centred on the isotipo: straight sides,
  // corner radius r, sampled every ~6px so the pointer can bend it.
  const ring = (s, r) => {
    const e = s - r;                       // half-length of a straight side
    const seg = Math.max(2, Math.ceil((2 * e) / 6));
    const arc = Math.max(3, Math.ceil((r * Math.PI) / 2 / 6));
    // corners: centre offset and start angle, clockwise from top-right
    const corners = [[e, -e, -Math.PI / 2], [e, e, 0], [-e, e, Math.PI / 2], [-e, -e, Math.PI]];
    ctx.beginPath();
    let first = true;
    for (let c = 0; c < 4; c++) {
      const [ox, oy, a0] = corners[c];
      // straight side leading into this corner
      const [px, py] = c ? [corners[c - 1][0], corners[c - 1][1]] : [-e, -e];
      const sx = px + Math.cos(a0) * r, sy = py + Math.sin(a0) * r;
      const ex = ox + Math.cos(a0) * r, ey = oy + Math.sin(a0) * r;
      for (let i = 0; i <= seg; i++) {
        const u = i / seg;
        plot(cx + sx + (ex - sx) * u, cy + sy + (ey - sy) * u, first);
        first = false;
      }
      for (let i = 1; i <= arc; i++) {
        const a = a0 + (i / arc) * (Math.PI / 2);
        plot(cx + ox + Math.cos(a) * r, cy + oy + Math.sin(a) * r, false);
      }
    }
    ctx.closePath();
  };

  // Re-centre on the isotipo every frame: the header slides in on reveal, so
  // a one-off measure would leave the rings off-centre.
  const centre = () => {
    const r = section.getBoundingClientRect();
    const m = mark.getBoundingClientRect();
    cx = m.left - r.left + m.width / 2;
    cy = m.top - r.top + m.height / 2;
    size = m.width / 2;
  };

  const draw = (t) => {
    centre();
    ptr.x += (ptr.tx - ptr.x) * 0.12;
    ptr.y += (ptr.ty - ptr.y) * 0.12;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    const reach = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.05;
    const s0 = size * 1.16;                // first ring just outside the mark
    const r0 = size * 0.08;                // corner radius of the mark's frame
    const step = Math.max(14, size * 0.36);
    for (let k = 0; k < RINGS; k++) {
      // even rhythm that opens slightly outward; a slow wave runs out from
      // the logo and moves every ring the same way, so the sides stay true
      const off = k * step * (1 + k * 0.035) + Math.sin(t * 0.0005 - k * 0.32) * 1.6;
      const s = s0 + off;
      if (s > reach) break;
      const fade = 1 - k / RINGS;
      ctx.strokeStyle = `rgba(252, 202, 183, ${(0.06 + 0.5 * fade * fade).toFixed(3)})`;
      ring(s, r0 + off * 0.12);
      ctx.stroke();
    }
  };

  const loop = (t) => {
    raf = 0;
    if (!on) return;
    if (t - last >= 33) { last = t; draw(t); }
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!on && !still) { on = true; raf = requestAnimationFrame(loop); } };
  const stop = () => { on = false; if (raf) cancelAnimationFrame(raf); raf = 0; };

  const toLocal = (x, y) => {
    const r = section.getBoundingClientRect();
    ptr.tx = x - r.left; ptr.ty = y - r.top;
  };
  section.addEventListener('pointermove', (e) => toLocal(e.clientX, e.clientY), { passive: true });
  section.addEventListener('pointerleave', () => { ptr.tx = ptr.ty = -1e4; });
  section.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) toLocal(t.clientX, t.clientY); }, { passive: true });
  section.addEventListener('touchend', () => { ptr.tx = ptr.ty = -1e4; }, { passive: true });

  const init = () => { layout(); draw(0); };
  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: '100px' }).observe(section);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : null));
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(init, 120); }).observe(section);
  if (document.readyState === 'complete') init(); else window.addEventListener('load', init, { once: true });
})();
