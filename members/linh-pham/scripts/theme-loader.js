/* =============================================================================
   theme-loader.js — reads the `theme:` key from config/site.yaml and injects
   the matching stylesheet <link href="styles/themes/<theme>.css">.
   Runs before main.js; the body carries .theme-loading (hidden) until the
   theme CSS is attached, to avoid a flash of unthemed content.
   No dependencies. Only a shallow regex read of site.yaml happens here —
   full YAML parsing lives in main.js.
   ============================================================================= */
(function () {
  var FALLBACK = 'default';

  function applyTheme(name) {
    var safe = /^[a-z0-9-]+$/.test(name) ? name : FALLBACK;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'styles/themes/' + safe + '.css';
    link.id = 'theme-css';
    var done = function () { document.body && document.body.classList.remove('theme-loading'); };
    link.onload = done;
    link.onerror = function () {
      // theme file missing -> fall back to default so the page stays usable
      if (safe !== FALLBACK) { link.href = 'styles/themes/' + FALLBACK + '.css'; }
      else { done(); }
    };
    document.head.appendChild(link);
    document.documentElement.classList.add('theme-' + safe);
    // safety net: never leave the page invisible
    setTimeout(done, 2500);
  }

  fetch('config/site.yaml')
    .then(function (r) { return r.text(); })
    .then(function (text) {
      var m = text.match(/^\s*theme:\s*["']?([A-Za-z0-9-]+)["']?\s*(?:#.*)?$/m);
      applyTheme(m ? m[1] : FALLBACK);
    })
    .catch(function () { applyTheme(FALLBACK); });
})();
