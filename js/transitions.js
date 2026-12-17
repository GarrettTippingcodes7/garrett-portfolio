/* Page transitions: "soft blue ink".
   Muted paint blots spread over the old page, the page swaps underneath, then the blots break
   apart to reveal the new one. Uses the browser's cross-page View Transitions (Chrome, Edge,
   Safari); other browsers just change pages normally. Loaded in <head> without defer so the
   pagereveal listener exists before the new page first paints. Turned off for reduced motion. */
(function () {
  if (!('onpagereveal' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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

  window.addEventListener('pagereveal', function (e) {
    if (!e.viewTransition) return;
    var root = document.documentElement;
    var ink = document.createElement('div');
    ink.className = 'page-ink';
    ink.innerHTML = inkSVG();
    // pagereveal can fire before <body> exists, so the overlay goes on <html>
    root.appendChild(ink);
    root.classList.add('inking');
    setTimeout(function () { root.classList.remove('inking'); ink.remove(); }, 1650);
  });
})();
