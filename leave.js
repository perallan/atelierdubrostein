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

  let previewTimer;
  let departureHint;
  let hintTimer;
  function rememberDeparture(kind) {
    departureHint = kind;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { departureHint = undefined; }, 1600);
  }
  function reset() {
    clearTimeout(hintTimer);
    departureHint = undefined;
    overlay.classList.remove('is-active', 'is-releasing');
  }
  function show() {
    if (reducedMotion.matches && !preview) return;
    overlay.classList.remove('is-releasing');
    overlay.classList.add('is-active');
    // Keep the completed frame for as long as the destination takes to load.
  }
  function isExternalDocument(url) {
    return /^https?:$/.test(url.protocol) && url.origin !== location.origin;
  }

  // Native events supply a destination when available. Browser-UI departures
  // (address bar/bookmarks) do not consistently reach this event, hence the
  // passive beforeunload fallback below. Never intercept these navigations.
  if (window.navigation?.addEventListener) {
    window.navigation.addEventListener('navigate', event => {
      if (event.defaultPrevented || event.destination.sameDocument || event.downloadRequest) return;
      const target = new URL(event.destination.url);
      if (event.navigationType === 'reload' || !isExternalDocument(target)) {
        rememberDeparture('skip');
        return;
      }
      rememberDeparture('external');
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
    if (isExternalDocument(target)) {
      rememberDeparture('external');
      show();
    } else {
      // Do not mistake known internal links or protocol hand-offs for an
      // unknown bookmark departure when beforeunload follows this click.
      rememberDeparture('skip');
    }
  });

  document.addEventListener('submit', event => {
    if (event.defaultPrevented || (event.target.target && event.target.target !== '_self')) return;
    const target = new URL(event.target.action || location.href, location.href);
    rememberDeparture(isExternalDocument(target) ? 'external' : 'skip');
  });

  // Observe a departure initiated outside the document, such as a bookmark.
  // No preventDefault, returnValue or return string: no dialog or delay.
  // The destination is unavailable here. Known internal/reload departures are
  // suppressed; unclassified browser departures get the same short effect.
  window.addEventListener('beforeunload', event => {
    if (event.defaultPrevented || departureHint === 'skip') return;
    show();
  }, { passive:true });

  window.addEventListener('pageshow', reset);
  // Explicit recovery after the user stops a browser-UI navigation. There is
  // no destination/abort signal for every bookmark departure, so never infer
  // cancellation from elapsed time: a slow destination may still be loading.
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') reset();
  });
  document.addEventListener('pointerdown', () => {
    if (!preview) reset();
  }, { passive:true });
  // Do not reset on pagehide: that can erase the outgoing effect before the
  // browser paints it. pageshow clears it on BFCache/back restoration instead.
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
