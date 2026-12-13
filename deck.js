/* ──────────────────────────────────────────────────────────────────────────
   deck.js — the project cards as a 3D deck moved by a subtle handle
   (PLAN_CARDS.md, stage 4).

   Without JS, with reduced motion, or on touch / narrow screens the cards are a
   plain grid (or a swipe row on phones) and every card is a normal link. On wide
   pointer screens the cards sit on a ring: drag the handle (or the deck itself),
   press the arrow keys, or click a card behind to bring it forward. Clicking the
   card in front opens its case page. The page scroll is never hijacked.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const deck = document.getElementById('deck');
  const list = document.getElementById('deck-cards');
  if (!deck || !list) return;

  const root = document.documentElement;
  const stage = deck.querySelector('.deck__stage');
  const items = [...list.querySelectorAll('.deck__item')];
  const N = items.length;
  const nameEl = document.getElementById('deck-name');
  const nEl = document.getElementById('deck-n');
  const handle = document.getElementById('deck-handle');
  const thumb = handle.querySelector('.deck__thumb');
  const ticks = handle.querySelector('.deck__ticks');
  const glows = [...deck.querySelectorAll('.deck__ambient i')];
  const narrow = window.matchMedia('(max-width: 899px), (hover: none)');
  let row = false, lit = -1;
  // The blurred, dotted light behind the deck follows the card in front
  const light = (i) => {
    if (i === lit || !glows[i]) return;
    if (lit >= 0 && glows[lit]) glows[lit].classList.remove('is-on');
    glows[i].classList.add('is-on');
    lit = i;
  };
  const wide = window.matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = (n) => String(n).padStart(2, '0');
  const cardOf = (i) => items[i].querySelector('.pcard');
  const txt = (i, sel) => (cardOf(i).querySelector(sel) || {}).textContent || '';

  ticks.innerHTML = items.map((_, i) => `<i style="left:${(i / (N - 1)) * 100}%"></i>`).join('');

  let live = false, active = -1, pos = 0, target = 0, raf = 0;

  // ── Frame: place every card on the ring from `pos` ─────────────────────
  const render = () => {
    const R = clamp(window.innerWidth * 0.5, 520, 760);
    items.forEach((li, i) => {
      const d = i - pos, ad = Math.abs(d);
      const a = d * 30;                                   // degrees around the ring
      const o = ad > 3.4 ? 0 : clamp(1 - ad * 0.24, 0.1, 1);
      const sc = 1 + (1 - Math.min(ad, 1)) * 0.14;
      li.style.transform =
        `translate(-50%,-50%) translateZ(${-R}px) rotateY(${a}deg) translateZ(${R}px) ` +
        `translateY(${(ad * ad * 7).toFixed(1)}px) rotateZ(${(d * 2.2).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      li.style.opacity = o.toFixed(3);
      li.style.setProperty('--ang', a.toFixed(1));          // drives the chrome sheen as the card turns
      li.style.zIndex = String(100 - Math.round(ad * 10));
      li.style.pointerEvents = o < 0.2 ? 'none' : '';
      li.style.visibility = o === 0 ? 'hidden' : 'visible';
    });
    handle.style.setProperty('--k', (pos / (N - 1)).toFixed(4));
    const idx = clamp(Math.round(pos), 0, N - 1);
    const title = txt(idx, '.pcard__title');
    if (idx !== active) {
      if (active >= 0) items[active].classList.remove('is-active');
      items[idx].classList.add('is-active');
      active = idx;
      nEl.textContent = pad(idx + 1);
      handle.setAttribute('aria-valuenow', String(idx + 1));
      light(idx);
      nameEl.classList.remove('is-swap'); void nameEl.offsetWidth; nameEl.classList.add('is-swap');
    }
    if (nameEl.textContent !== title) nameEl.textContent = title;   // also follows language changes
  };

  // pos eases toward target; the loop sleeps once they meet
  const loop = () => {
    raf = 0;
    if (!live) return;
    pos += (target - pos) * 0.14;
    if (Math.abs(target - pos) < 0.002) pos = target;
    render();
    if (pos !== target) raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const goTo = (i, instant) => {
    target = clamp(Math.round(i), 0, N - 1);
    if (instant || calm.matches) pos = target;
    wake();
  };
  const nudge = (v) => { target = clamp(v, -0.25, N - 0.75); wake(); };
  const settle = () => goTo(target);

  // ── Mode switch ─────────────────────────────────────────────────────────
  const setMode = () => {
    live = wide.matches && !calm.matches && root.classList.contains('has-motion');
    deck.classList.toggle('deck--live', live);
    row = !live && narrow.matches;
    deck.classList.toggle('deck--row', row);
    items.forEach((li, i) => {
      const c = cardOf(i);
      if (!c.getAttribute('href')) { if (live) c.setAttribute('tabindex', '0'); else c.removeAttribute('tabindex'); }
      if (!live) { li.style.transform = li.style.opacity = li.style.zIndex = li.style.pointerEvents = li.style.visibility = ''; li.style.removeProperty('--ang'); li.classList.remove('is-active'); }
    });
    active = -1;
    if (live) { pos = target; render(); }
    else if (row) rowSync();
    else light(0);
  };
  wide.addEventListener('change', setMode);
  calm.addEventListener('change', setMode);
  narrow.addEventListener('change', setMode);
  window.addEventListener('resize', () => { if (live) render(); });
  document.querySelectorAll('[data-lang-code]').forEach((b) => b.addEventListener('click', () => setTimeout(() => { if (live) render(); sync(); }, 80)));

  // ── Row mode (phones, tablets): the handle scrubs the swipe row ───────
  const rowMax = () => Math.max(1, list.scrollWidth - list.clientWidth);
  let rowRaf = 0;
  const rowSync = () => {
    rowRaf = 0;
    if (!row) return;
    const k = clamp(list.scrollLeft / rowMax(), 0, 1);
    handle.style.setProperty('--k', k.toFixed(4));
    const mid = list.getBoundingClientRect().left + list.clientWidth / 2;
    let best = 0, bd = Infinity;
    items.forEach((li, i) => { const r = li.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
    if (best !== active) { active = best; handle.setAttribute('aria-valuenow', String(best + 1)); }
    handle.dataset.count = pad(best + 1) + ' / ' + pad(N);
    light(best);
  };
  list.addEventListener('scroll', () => { if (row && !rowRaf) rowRaf = requestAnimationFrame(rowSync); }, { passive: true });
  const rowGo = (i, smooth) => {
    const li = items[clamp(i, 0, N - 1)];
    const left = li.offsetLeft + li.offsetWidth / 2 - list.clientWidth / 2;
    list.scrollTo({ left, behavior: smooth && !calm.matches ? 'smooth' : 'auto' });
  };
  const rowScrub = (x) => {
    const r = handle.getBoundingClientRect();
    list.scrollLeft = clamp((x - r.left) / r.width, 0, 1) * rowMax();
  };

  // ── Drag: the handle, or the deck itself ───────────────────────────────
  const fromHandle = (x) => {
    const r = handle.getBoundingClientRect();
    return clamp((x - r.left) / r.width, 0, 1) * (N - 1);
  };
  let drag = null;
  handle.addEventListener('pointerdown', (e) => {
    if (!live && !row) return;
    e.preventDefault();
    try { handle.setPointerCapture(e.pointerId); } catch (_) { /* synthetic or ended pointer */ }
    drag = { kind: 'handle' };
    handle.classList.add('is-drag');
    if (row) { list.classList.add('is-scrub'); rowScrub(e.clientX); }
    else nudge(fromHandle(e.clientX));
  });
  handle.addEventListener('pointermove', (e) => {
    if (!drag || drag.kind !== 'handle') return;
    if (row) rowScrub(e.clientX); else nudge(fromHandle(e.clientX));
  });
  const endHandle = () => {
    if (!drag || drag.kind !== 'handle') return;
    drag = null; handle.classList.remove('is-drag');
    if (row) { list.classList.remove('is-scrub'); rowSync(); rowGo(active, true); }
    else settle();
  };
  handle.addEventListener('pointerup', endHandle);
  handle.addEventListener('pointercancel', endHandle);

  const SPACING = 240;                                       // px of drag per card
  stage.addEventListener('pointerdown', (e) => {
    if (!live || e.button !== 0 || handle.contains(e.target)) return;
    drag = { kind: 'deck', x: e.clientX, from: target, moved: false, id: e.pointerId };
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || drag.kind !== 'deck') return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 7) return;
    if (!drag.moved) { drag.moved = true; stage.setPointerCapture(drag.id); stage.classList.add('is-drag'); }
    nudge(drag.from - dx / SPACING);
  });
  const endDeck = () => {
    if (!drag || drag.kind !== 'deck') return;
    const moved = drag.moved; drag = null; stage.classList.remove('is-drag');
    if (moved) settle();
  };
  stage.addEventListener('pointerup', endDeck);
  stage.addEventListener('pointercancel', endDeck);
  stage.addEventListener('wheel', (e) => {                    // a sideways trackpad swipe also moves it
    if (!live || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    nudge(target + e.deltaX / 320);
    clearTimeout(stage.__w); stage.__w = setTimeout(settle, 140);
  }, { passive: false });

  const sync = () => {};                               // kept for the language buttons


  // Small arrows on the handle, and the keyboard arrows while the deck is on screen
  const by = (d) => { if (row) rowGo(active + d, true); else if (live) goTo(active + d); };
  [['deck-prev', -1], ['deck-next', 1]].forEach(([id, d]) => {
    const b = document.getElementById(id);
    b.addEventListener('pointerdown', (e) => e.stopPropagation());
    b.addEventListener('click', (e) => { e.stopPropagation(); by(d); });
  });
  let onScreen = false;
  new IntersectionObserver(([en]) => { onScreen = en.isIntersecting && en.intersectionRatio > 0.45; }, { threshold: [0, 0.45, 0.8] }).observe(deck);
  document.addEventListener('keydown', (e) => {
    if (!onScreen || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const t = document.activeElement;
    if (t && (deck.contains(t) || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;   // handled below, or typing
    e.preventDefault(); by(e.key === 'ArrowRight' ? 1 : -1);
  });

  handle.addEventListener('keydown', (e) => {          // the slider on phones and tablets
    if (!row) return;
    const k = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: N - 1 }[e.key];
    if (k === undefined) return;
    e.preventDefault(); rowGo(k, true);
  });

  document.addEventListener('keydown', (e) => {
    if (!live) return;
    if (!deck.contains(document.activeElement)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active - 1); }
    if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    if (e.key === 'End') { e.preventDefault(); goTo(N - 1); }
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement.classList.contains('pcard') && !document.activeElement.getAttribute('href')) {
      e.preventDefault(); document.activeElement.click();
    }
  });

  // ── Clicks on cards: bring a card forward; the one in front goes to its case ───
  list.addEventListener('click', (e) => {
    if (!live) return;
    const li = e.target.closest('.deck__item');
    if (!li) return;
    const i = items.indexOf(li);
    if (i === active) return;                            // the card in front is a plain link to its case
    e.preventDefault();
    goTo(i);
  });
  list.addEventListener('focusin', (e) => {
    if (!live) return;
    const li = e.target.closest('.deck__item');
    if (li && items.indexOf(li) !== active) goTo(items.indexOf(li));
  });

  setMode();
})();
