/* ──────────────────────────────────────────────────────────────────────────
   hero-ascii.js: loads the hero video and opens it with a character transition.
   On load, a swarm types the portrait in characters: several origins grow
   patches at the same time, and the leading cells scramble through code glyphs
   before they settle on one of 12 characters, from "." to "@", by brightness.
   Then the characters melt into the real footage: each cell steps down the
   ramp and clears, brightest first, until only the video is left. After that
   the canvas is removed and nothing runs. About 4.5 s in all.
   Phones get the video too. Under reduced motion or save-data: the poster
   only, and no transition.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const video = document.querySelector('.hero__video');
  if (!video) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
                (navigator.connection && navigator.connection.saveData);
  const hero = video.closest('.hero');
  const reveal = () => hero && hero.classList.add('is-revealed');   // CSS keeps the footage hidden until then
  if (still) { reveal(); return; }

  // Phones get the 1080 encode (0.9 MB); wider screens the full 1440 one.
  const small = window.matchMedia('(max-width: 767px)').matches && video.dataset.srcM;
  video.src = small ? video.dataset.srcM : video.dataset.src;
  video.play().catch(() => {});

  const canvas = document.createElement('canvas');
  canvas.className = 'hero__ascii';
  canvas.setAttribute('aria-hidden', 'true');
  video.after(canvas);
  const ctx = canvas.getContext('2d');
  const layer = document.createElement('canvas');      // settled glyphs, tinted
  const lctx = layer.getContext('2d');
  const probe = document.createElement('canvas');
  const pctx = probe.getContext('2d', { willReadFrequently: true });

  const RAMP = '.,-~:;=!*#$@';                         // 12 steps, dark to light
  const CODE = '01<>/{}[]';                            // what the swarm types
  const BUILD = 2000, SCRAMBLE = 380, HOLD = 250, MELT = 1600, STEP = 80;

  let cell, cols, rows, dpr, atlas, born, melt, t0, raf = 0, last = 0;

  const layout = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cell = r.width < 600 ? 9 : 12;
    cols = Math.ceil(r.width / cell);
    rows = Math.ceil(r.height / cell);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    probe.width = cols; probe.height = rows;
    layer.width = canvas.width; layer.height = canvas.height;

    // Glyph atlas: row 0 settled ink, row 1 the bright "being typed" ink.
    const glyphs = RAMP + CODE;
    atlas = document.createElement('canvas');
    atlas.width = glyphs.length * cell * dpr;
    atlas.height = cell * dpr * 2;
    const a = atlas.getContext('2d');
    a.scale(dpr, dpr);
    a.font = `600 ${Math.round(cell * 0.95)}px ui-monospace, Menlo, Consolas, monospace`;
    a.textAlign = 'center';
    a.textBaseline = 'middle';
    [...glyphs].forEach((g, i) => {
      a.fillStyle = '#d9e3ec';
      a.fillText(g, i * cell + cell / 2, cell / 2 + 1);
      a.fillStyle = '#ffffff';
      a.fillText(g, i * cell + cell / 2, cell * 1.5 + 1);
    });
    atlas.at = {};
    [...glyphs].forEach((g, i) => (atlas.at[g] = i));

    // Swarm: a cell is born at its distance to the nearest of 7 origins.
    const seeds = Array.from({ length: 7 }, () => [Math.random() * cols, Math.random() * rows]);
    const span = Math.hypot(cols, rows) / 2.6;
    born = new Float32Array(cols * rows);
    melt = new Float32Array(cols * rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let d = Infinity;
      for (const [sx, sy] of seeds) d = Math.min(d, Math.hypot(x - sx, (y - sy) * 1.15));
      born[y * cols + x] = Math.min(1, d / span) * BUILD + Math.random() * 260;
    }
  };

  const sample = () => {
    const src = video.readyState >= 2 ? video : null;
    if (!src) return null;
    const sw = src.videoWidth, sh = src.videoHeight;
    const s = Math.max(cols / sw, rows / sh);
    pctx.drawImage(src, (cols - sw * s) / 2, (rows - sh * s) / 2, sw * s, sh * s);
    return pctx.getImageData(0, 0, cols, rows).data;
  };

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (now - last < 40) return;                               // 25 fps
    last = now;
    const px = sample();
    if (!px) return;
    if (!t0) t0 = now;
    const age = now - t0;
    const meltStart = BUILD + SCRAMBLE + 260 + HOLD;
    const c = cell * dpr;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#080808';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, layer.width, layer.height);
    const typing = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x, p = i * 4;
        const life = age - born[i];
        let l = (0.2126 * px[p] + 0.7152 * px[p + 1] + 0.0722 * px[p + 2]) / 255;
        l = Math.min(1, Math.max(0, (l - 0.02) * 2.2)) ** 0.75;
        let lvl = Math.round(l * (RAMP.length - 1));
        // Melt: brightest cells go first; each steps down the ramp, then clears
        // to the footage underneath.
        const m = age - meltStart - (1 - l) * MELT * 0.35 - born[i] * 0.15;
        if (m > 0) {
          lvl -= Math.floor(m / STEP);
          if (lvl < 0) continue;
        }
        if (life < 0) continue;
        if (life < SCRAMBLE) { typing.push(x, y); continue; }
        if (l < 0.04 && m <= 0) continue;
        lctx.drawImage(atlas, atlas.at[RAMP[Math.max(0, lvl)]] * c, 0, c, c, x * c, y * c, c, c);
      }
    }
    // Tint the settled glyphs with the footage's own colours, lifted.
    lctx.globalCompositeOperation = 'source-in';
    lctx.imageSmoothingEnabled = false;
    lctx.filter = 'brightness(2.1) saturate(1.25)';
    lctx.drawImage(probe, 0, 0, cols * c, rows * c);
    lctx.filter = 'none';
    ctx.drawImage(layer, 0, 0);
    // The swarm's leading edge: bright code glyphs, untinted.
    for (let k = 0; k < typing.length; k += 2) {
      const g = CODE[(Math.random() * CODE.length) | 0];
      ctx.drawImage(atlas, atlas.at[g] * c, c, c, c, typing[k] * c, typing[k + 1] * c, c, c);
    }
    // The whole layer dissolves into the footage while the glyphs step down.
    const fade = Math.min(1, Math.max(0, (age - meltStart) / MELT));
    if (fade > 0) reveal();
    canvas.style.opacity = (1 - fade * fade * (3 - 2 * fade)).toFixed(3);
    if (fade >= 1) {                                           // done: the footage alone
      cancelAnimationFrame(raf);
      canvas.remove();
    }
  };

  const begin = () => {
    layout();
    raf = requestAnimationFrame(frame);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin, { once: true });
  else begin();
})();
