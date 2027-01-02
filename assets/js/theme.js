// Runs before the page is drawn so that dark mode and text size never flash.
(function () {
  var d = document.documentElement, t = null, s = null, me = document.currentScript;
  try { t = localStorage.getItem('sc.theme'); s = localStorage.getItem('sc.size'); } catch (e) { }
  d.dataset.theme = t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  if (s) d.dataset.size = s;
  // The list of tests is asked for right away, not only after all scripts have come
  if (me && me.hasAttribute('data-list') && window.fetch) { window.scList = fetch('content/catalog.json', { cache: 'no-cache' }); window.scList.catch(function () { }); }
  // Anek Odia (Ek Type, open licence) covers Odia and English. As a print style first, so that a slow font never holds up the page.
  var l = document.createElement('link');
  l.rel = 'stylesheet'; l.media = 'print'; l.onload = function () { l.media = 'all'; };
  l.href = 'https://fonts.googleapis.com/css2?family=Anek+Odia:wdth,wght@75..125,300..800&display=swap';
  document.head.appendChild(l);

  // ---------- a page that stays at "Loading…" ----------
  var wait = function () { return document.querySelector('main .load:not([role])'); };
  // Loads the page again with fresh program files. Tests on the device, scores and saved items stay.
  var fresh = function () {
    var done = false, go = function () { if (!done) { done = true; location.reload(); } };
    setTimeout(go, 3000);
    try { caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n === 'study-app' || n === 'study-4'; }).map(function (n) { return caches.delete(n); })); }).then(go, go); } catch (e) { go(); }
  };
  var say = function (text, button) {
    var p = wait(); if (!p) return;
    p.textContent = text;
    if (!button) return;
    var b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = 'Try again'; b.style.cssText = 'display:block;margin-top:16px'; b.onclick = function () { b.disabled = true; fresh(); }; p.appendChild(b);
  };
  var broken = function () {       // a script did not come or does not fit: load it all again, once
    if (!wait()) return;
    var last = 0; try { last = +sessionStorage.getItem('sc.again') || 0; sessionStorage.setItem('sc.again', Date.now()); } catch (e) { last = Date.now(); }
    if (navigator.onLine !== false && Date.now() - last > 6e4) fresh(); else say('This page could not be loaded. Check your internet connection.', true);
  };
  addEventListener('error', function (e) { var x = e.target; if (x && x.tagName ? x.tagName === 'SCRIPT' : /SyntaxError|import|module/i.test(e.message || '')) setTimeout(broken, 300); }, true);
  setTimeout(function () { say('Loading… Your internet is slow right now.'); }, 5000);
  setTimeout(function () { say('The internet is not answering. This page is still trying.', true); }, 12000);
})();
