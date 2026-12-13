/* ──────────────────────────────────────────────────────────────────────────
   tilt.js — the profile photo's tilt, as a module for any [data-tilt].
   Markup:  <a data-tilt="9"> … <span class="tilt-shine"></span> … </a>
   The value is the maximum rotation in degrees (default 7). The element itself
   rotates through --rx/--ry (with unitless --tx/--ty for effects), and a
   `.tilt-shine` child gets a light at --mx/--my that follows the pointer. Pointer only (mouse and pen): touch keeps the page scrolling.
   On phones every card also follows the gyroscope. Off under
   prefers-reduced-motion.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lerp = (a, b, t) => a + (b - a) * t;

  const gyroEls = [];
  const attach = (el) => {
    if (el.__tilt) return;
    const max = parseFloat(el.dataset.tilt) || 7;
    const shine = el.querySelector('.tilt-shine');
    const s = { tx: 0, ty: 0, x: 0, y: 0, on: false, raf: 0 };
    el.__tilt = s;

    const tick = () => {
      s.x = lerp(s.x, s.tx, 0.09);
      s.y = lerp(s.y, s.ty, 0.09);
      el.style.setProperty('--rx', s.x.toFixed(3) + 'deg');
      el.style.setProperty('--ry', s.y.toFixed(3) + 'deg');
      el.style.setProperty('--tx', s.x.toFixed(3));          // unitless copies for the chrome sheen
      el.style.setProperty('--ty', s.y.toFixed(3));
      if (shine) {                                           // pointer light position, read by CSS
        el.style.setProperty('--mx', (50 + s.y * 4).toFixed(1) + '%');
        el.style.setProperty('--my', (50 - s.x * 4).toFixed(1) + '%');
      }
      s.raf = (Math.abs(s.x - s.tx) > 0.01 || Math.abs(s.y - s.ty) > 0.01) ? requestAnimationFrame(tick) : 0;
    };
    const go = () => { if (!s.raf) s.raf = requestAnimationFrame(tick); };

    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; s.on = true; el.classList.add('is-tilting'); go(); });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      s.ty = nx * max * 2;
      s.tx = -ny * max * 2;
      go();
    });
    el.addEventListener('pointerleave', () => { s.on = false; s.tx = 0; s.ty = 0; el.classList.remove('is-tilting'); go(); });

    gyroEls.push({ el, s, max, go });
  };

  // Phones: every card follows how the phone is held. One listener for all
  // cards; only cards on screen are updated. The neutral angle drifts toward
  // however the phone is being held, so the cards settle flat after a moment
  // and only react to movement, like a real foil card in the hand.
  // iOS asks for permission, which needs a tap: the first tap anywhere asks.
  const touch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  let watch = () => {};
  if (touch && typeof DeviceOrientationEvent !== 'undefined') {
    const seen = new Set();
    const io = 'IntersectionObserver' in window
      ? new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)))
      : null;
    let b0 = null, g0 = null;
    const onTurn = (e) => {
      if (e.gamma == null || e.beta == null) return;
      if (b0 === null) { b0 = e.beta; g0 = e.gamma; }
      b0 += (e.beta - b0) * 0.015;                         // slow re-centre
      g0 += (e.gamma - g0) * 0.015;
      const dg = e.gamma - g0, db = e.beta - b0;
      gyroEls.forEach(({ el, s, max, go }) => {
        if (s.on || (io && !seen.has(el))) return;
        s.ty = Math.max(-max, Math.min(max, dg * 0.45));
        s.tx = Math.max(-max, Math.min(max, -db * 0.3));
        el.classList.toggle('is-tilting', Math.abs(dg) + Math.abs(db) > 1.5);
        go();
      });
    };
    // Listen right away (Android sends events with no prompt). Where the
    // browser has requestPermission (iOS, some newer Chromium), the first tap
    // asks too; adding the same listener twice is a no-op.
    const listen = () => window.addEventListener('deviceorientation', onTurn, { passive: true });
    listen();
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      window.addEventListener('touchend', () => {
        DeviceOrientationEvent.requestPermission()
          .then((r) => { if (r === 'granted') listen(); })
          .catch(() => {});
      }, { once: true, passive: true });
    }
    if (io) watch = () => gyroEls.forEach(({ el }) => io.observe(el));
  }

  const scan = () => {
    document.querySelectorAll('[data-tilt]').forEach(attach);
    watch();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  window.JSDGTilt = { scan };
})();
