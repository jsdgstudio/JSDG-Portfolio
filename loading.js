/* ──────────────────────────────────────────────────────────────────────────
   loading.js — skeleton placeholders for every image on the site.
   Loaded in <head> without defer, so the observer sees each <img> as the
   parser adds it (and the archive tiles that archive.html builds later).
   An image that is not ready yet gets .is-loading (a dark shimmer drawn as
   its own background, see styles.css); when it loads it gets .is-loaded and
   fades in. Images already in the cache are left alone.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const mark = (img) => {
    if (img.__skel) return;
    img.__skel = true;
    if (img.complete && img.naturalWidth) return;
    img.classList.add('is-loading');
    img.addEventListener('load', () => {
      img.classList.remove('is-loading');
      img.classList.add('is-loaded');
    }, { once: true });
    img.addEventListener('error', () => img.classList.remove('is-loading'), { once: true });
  };
  const scan = (node) => {
    if (node.nodeType !== 1) return;
    if (node.tagName === 'IMG') mark(node);
    else node.querySelectorAll('img').forEach(mark);
  };
  new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach(scan)))
    .observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => scan(document.body));
})();
