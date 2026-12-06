// Progressive enhancement: ordinary links, browser history and navigation remain
// native. Never delay departure or use unload/beforeunload confirmation dialogs.
(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const preview = new URLSearchParams(location.search).get('leave') === 'preview';
  const overlay = document.createElement('div');
  overlay.className = 'adb-leave';
  overlay.setAttribute('aria-hidden', 'true');
  const stamp = document.createElement('div');
  stamp.className = 'adb-leave__stamp';
  const wordmark = document.createElement('div');
  wordmark.className = 'adb-leave__wordmark';
  const brand = document.querySelector('header .brand');
  // Reuse the site's wordmark, including its period, without cloning the link.
  wordmark.innerHTML = brand?.innerHTML || 'ATELIER DU<br>BROSTEIN.';
  const rule = document.createElement('span');
  rule.className = 'adb-leave__rule';
  const motto = document.createElement('p');
  motto.className = 'adb-leave__motto';
  motto.textContent = 'Fint tøy. Stygt vær.';
  stamp.append(wordmark, rule, motto);
  overlay.append(stamp);
  document.body.append(overlay);

  let watchdog;
  let releaseTimer;
  let previewTimer;
  function reset() {
    clearTimeout(watchdog);
    clearTimeout(releaseTimer);
    overlay.classList.remove('is-active', 'is-releasing');
  }
  function show() {
    if (reducedMotion.matches && !preview) return;
    clearTimeout(releaseTimer);
    overlay.classList.remove('is-releasing');
    overlay.classList.add('is-active');
    // A blocked/cancelled navigation must not leave the current page obscured.
    clearTimeout(watchdog);
    watchdog = setTimeout(reset, 1600);
  }
  function isExternalDocument(url) {
    return /^https?:$/.test(url.protocol) && url.origin !== location.origin;
  }

  // Current browsers expose the start of browser and link navigations. Observe
  // only: do not intercept, preventDefault or add an artificial timer to links.
  if (window.navigation?.addEventListener) {
    window.navigation.addEventListener('navigate', event => {
      if (event.defaultPrevented || event.destination.sameDocument || event.downloadRequest) return;
      const target = new URL(event.destination.url);
      if (!isExternalDocument(target)) return;
      show();
      event.signal?.addEventListener('abort', reset, { once:true });
    });
    window.navigation.addEventListener('navigateerror', reset);
  }

  // Fallback for ordinary outbound links in browsers without Navigation API.
  // Also harmless alongside it: show() does not restart an active animation.
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const target = new URL(link.href, location.href);
    if (isExternalDocument(target)) show();
  });

  window.addEventListener('pageshow', reset);
  window.addEventListener('pagehide', reset);
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) reset(); });

  if (preview) {
    let previewOpen = true;
    const panel = document.createElement('div');
    panel.className = 'adb-leave-preview';
    panel.setAttribute('aria-label', 'Forhåndsvisning av avskjedsanimasjon');
    const label = document.createElement('span');
    label.textContent = 'ADB / Leave preview';
    const replay = document.createElement('button');
    replay.type = 'button';
    replay.textContent = 'Spill igjen';
    function playPreview() {
      clearTimeout(previewTimer);
      reset();
      // A frame in the reset state lets the CSS animation replay reliably.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (!previewOpen) return;
        show();
        clearTimeout(watchdog);
        previewTimer = setTimeout(() => {
          overlay.classList.add('is-releasing');
          releaseTimer = setTimeout(reset, reducedMotion.matches ? 0 : 200);
        }, 1100);
      }));
    }
    replay.addEventListener('click', playPreview);
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Lukk';
    close.addEventListener('click', () => {
      previewOpen = false;
      clearTimeout(previewTimer);
      reset();
      panel.remove();
      const url = new URL(location.href);
      url.searchParams.delete('leave');
      history.replaceState(history.state, '', url);
    });
    panel.append(label, replay, close);
    document.body.append(panel);
    previewTimer = setTimeout(playPreview, 350);
  }
})();
