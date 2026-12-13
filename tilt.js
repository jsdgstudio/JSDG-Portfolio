/* ──────────────────────────────────────────────────────────────────────────
   tilt.js — the profile photo's tilt, as a module for any [data-tilt].
   Markup:  <a data-tilt="9"> … <span class="tilt-shine"></span> … </a>
   The value is the maximum rotation in degrees (default 7). The element itself
   rotates through --rx/--ry (with unitless --tx/--ty for effects), and a
   `.tilt-shine` child gets a light at --mx/--my that follows the pointer. Pointer only (mouse and pen): touch keeps the page scrolling.
   [data-tilt-gyro] adds the phone's orientation on Android. Off under
   prefers-reduced-motion.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lerp = (a, b, t) => a + (b - a) * t;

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

    // [data-tilt-gyro]: on phones that give orientation without a permission
    // prompt (Android), the element also follows how the phone is held.
    if ('tiltGyro' in el.dataset && typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission !== 'function') {
      let b0 = null, g0 = null;
      window.addEventListener('deviceorientation', (e) => {
        if (s.on || e.gamma == null) return;
        if (b0 === null) { b0 = e.beta; g0 = e.gamma; }
        s.ty = Math.max(-max, Math.min(max, (e.gamma - g0) * 0.28));
        s.tx = Math.max(-max, Math.min(max, -(e.beta - b0) * 0.18));
        go();
      }, { passive: true });
    }
  };

  const scan = () => document.querySelectorAll('[data-tilt]').forEach(attach);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  window.JSDGTilt = { scan };
})();
