// Shared fixed-header behavior and URL-clean in-page navigation for the static site.
(() => {
  const header = document.querySelector('header.site-header, header.masthead');
  let scheduled = false;
  function updateHeader() {
    header?.classList.toggle('is-compact', window.scrollY > 64);
    scheduled = false;
  }
  addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateHeader); }
  }, { passive:true });
  addEventListener('pageshow', updateHeader);
  updateHeader();

  function findTarget(hash) {
    if (!hash || hash === '#') return null;
    try { return document.getElementById(decodeURIComponent(hash.slice(1))); }
    catch { return null; }
  }
  function scrollToTarget(target) {
    const isTop = target.matches('main, #top, #story');
    const compactHeight = parseFloat(getComputedStyle(document.documentElement)
      .getPropertyValue('--header-compact-height')) || 62;
    const padding = target.matches('.section, .chapter, .interlude, .finale')
      ? parseFloat(getComputedStyle(target).paddingTop) || 0 : 0;
    const top = isTop ? 0 : Math.max(0,
      scrollY + target.getBoundingClientRect().top + padding - compactHeight - 18);
    // CSS supplies smooth scrolling and the reduced-motion override.
    window.scrollTo({ top, behavior:'auto' });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll:true });
  }
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname ||
        url.search !== location.search) return;
    const target = findTarget(url.hash);
    if (!target) return;
    event.preventDefault();
    // Clean up an old fragment without adding an entry to browser history.
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    scrollToTarget(target);
  });

  // Existing bookmarked/old hash URLs still reach their target, then become clean.
  const initialTarget = findTarget(location.hash);
  if (initialTarget) {
    history.replaceState(history.state, '', location.pathname + location.search);
    const align = () => requestAnimationFrame(() => scrollToTarget(initialTarget));
    if (document.readyState === 'complete') align();
    else addEventListener('load', align, { once:true });
  }
})();
