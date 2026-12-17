/* Page transitions: "soft blue ink".
   Muted paint blots spread over the old page, the page swaps underneath, then the blots break
   apart to reveal the new one. Uses the browser's cross-page View Transitions (Chrome, Edge,
   Safari). Loaded in <head> without defer so the ink is in place before the new page first paints.
   Turned off for reduced motion.

   How the new page knows to play the ink:
   - Clicking a link to another page of this site leaves a short-lived note in sessionStorage,
     which the next page reads straight away (works in every browser, including Safari).
   - Chrome and Edge also fire "pagereveal", which covers the Back and Forward buttons too. */
(function () {
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  var KEY = 'page-ink';
  var root = document.documentElement;

  // Random blots, so every page change splatters a little differently
  function blots(rMin, rMax, d0, d1) {
    var out = '';
    for (var y = 0; y < 5; y++) for (var x = 0; x < 5; x++) {
      var cx = x * 25 + (Math.random() - .5) * 14, cy = y * 25 + (Math.random() - .5) * 14;
      var r = rMin + Math.random() * (rMax - rMin), d = d0 + Math.random() * (d1 - d0);
      out += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r.toFixed(1) + '" style="animation-delay:' + d.toFixed(2) + 's"/>';
    }
    return out;
  }

  function inkSVG() {
    var cover = blots(17, 24, 0, .2);
    return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<filter id="ink-edge" x="-20%" y="-20%" width="140%" height="140%">' +
          '<feTurbulence type="fractalNoise" baseFrequency="' + (0.05 + Math.random() * 0.02).toFixed(3) + '" numOctaves="3" seed="' + Math.floor(Math.random() * 999) + '"/>' +
          '<feDisplacementMap in="SourceGraphic" scale="14" xChannelSelector="R" yChannelSelector="G"/>' +
        '</filter>' +
        '<mask id="ink-holes" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">' +
          '<rect x="-10" y="-10" width="120" height="120" fill="#fff"/>' +
          '<g class="holes" fill="#000" filter="url(#ink-edge)">' + blots(14, 21, .62, .95) + '</g>' +
        '</mask>' +
      '</defs>' +
      '<g mask="url(#ink-holes)">' +
        '<g class="ink-rim" filter="url(#ink-edge)" transform="translate(.6 .9)">' + cover + '</g>' +
        '<g class="ink-fill" filter="url(#ink-edge)">' + cover + '</g>' +
      '</g></svg>';
  }

  var started = false;
  function playInk() {
    if (started) return;
    started = true;
    var ink = document.createElement('div');
    ink.className = 'page-ink';
    ink.innerHTML = inkSVG();
    // This runs before <body> exists, so the overlay goes on <html>
    root.appendChild(ink);
    root.classList.add('inking');
    setTimeout(function () { root.classList.remove('inking'); ink.remove(); started = false; }, 1650);
  }

  // Arriving from a link click on the previous page?
  try {
    var note = sessionStorage.getItem(KEY);
    if (note) {
      sessionStorage.removeItem(KEY);
      if (Date.now() - Number(note) < 4000) playInk();
    }
  } catch (e) { /* storage blocked: Chrome still gets the ink through pagereveal */ }

  // Chrome / Edge: also covers Back and Forward
  window.addEventListener('pagereveal', function (e) { if (e.viewTransition) playInk(); });

  // Leaving: note it when a link goes to another page of this site
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page / #anchor
    if (/\.(pdf|png|jpe?g|avif|webp|svg|zip)$/i.test(url.pathname)) return; // files, not pages
    try { sessionStorage.setItem(KEY, String(Date.now())); } catch (err) {}
  });

  // Came back via the back/forward cache: no transition happened, so clear any leftover note
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) try { sessionStorage.removeItem(KEY); } catch (err) {}
  });
})();
