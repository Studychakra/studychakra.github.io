// Keeps the website on the device. Used by sw.js and typing/sw.js, which list their files in self.SITE.
//
// 1. Program files (pages, scripts, styles). They always come from the device, so a page opens at once, even with a weak signal.
//    All of them belong to one version: a new version is fetched completely, each file is checked against its fingerprint, and only
//    then does it take the place of the old one. Old and new files never mix. tools/stamp.mjs writes the fingerprints.
// 2. Everything else (list of tests, questions). The newest copy wins if it comes within a second, otherwise the copy on the device.
//    Files that were never opened before have to wait for the internet. PDFs are not kept, to save space on phones.
(() => {
  const { name, files, keep = [], before = [] } = self.SITE, base = new URL(self.SITE.base, self.location).href, APP = `${name}-app`, DATA = `${name}-data`;
  const WAIT = 1000, SKIP = /\.(pdf(\.enc)?|apk|gz)$|admin/;
  const keyOf = p => `${base}${p}?v=${files[p]}`;
  const pathOf = u => u.pathname.slice(new URL(base).pathname.length).replace(/(^|\/)$/, '$1index.html');
  const print = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 6).map(x => x.toString(16).padStart(2, '0')).join('');

  async function bring(c, p) {
    const r = await fetch(keyOf(p), { cache: 'no-cache' }); if (!r.ok) throw new Error(`${p}: ${r.status}`);
    const b = await r.arrayBuffer(); if (await print(b) !== files[p]) throw new Error(`${p}: another version`);
    const x = new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'text/plain' } }); await c.put(keyOf(p), x.clone()); return x;
  }
  self.addEventListener('install', e => {
    self.skipWaiting();
    e.waitUntil((async () => {
      const c = await caches.open(APP), d = await caches.open(DATA), todo = Object.keys(files);
      // four at a time, so that the page that is open right now gets its own files first
      await Promise.all([1, 2, 3, 4].map(async () => { for (let p; (p = todo.shift());) if (!await c.match(keyOf(p))) await bring(c, p); }));
      for (const p of keep) if (!await d.match(base + p)) await fetch(base + p).then(r => r.ok && d.put(base + p, r)).catch(() => { });
    })());
  });
  self.addEventListener('activate', e => e.waitUntil((async () => {
    const c = await caches.open(APP), d = await caches.open(DATA), now = new Set(Object.keys(files).map(keyOf));
    for (const r of await c.keys()) if (!now.has(r.url)) await c.delete(r);
    for (const k of await caches.keys()) if (before.includes(k)) {      // tests that were opened with an older version stay on the device
      const o = await caches.open(k); for (const r of await o.keys()) if (!files[pathOf(new URL(r.url))] && !await d.match(r)) await d.put(r, await o.match(r));
      await caches.delete(k);
    }
    await self.clients.claim();
  })()));

  async function program(p, r) {
    const c = await caches.open(APP);
    return await c.match(keyOf(p)) || bring(c, p).catch(() => fetch(r.url, { cache: 'no-cache' }));
  }
  let slow = 0;      // after one answer that took too long, the next ones do not wait again for half a minute
  async function data(e, r, key) {
    const d = await caches.open(DATA), old = await d.match(key), was = old && key.endsWith('/catalog.json') ? old.clone() : null, net = fetch(r); let late = false;
    // The new copy is kept even when it comes too late for this page. If it is a new list of tests, the page is told.
    e.waitUntil(net.then(async x => {
      if (!x.ok || x.type !== 'basic') return; const a = x.clone(), b = late && was ? x.clone() : null; await d.put(key, a);
      if (b && await b.text() !== await was.text()) (await self.clients.get(e.clientId))?.postMessage({ list: true });
    }).catch(() => { }));
    if (!old) return net.catch(async () => (r.mode === 'navigate' && files['404.html'] && await program('404.html', r)) || Response.error());
    net.then(() => { slow = 0; }, () => { });
    return Promise.race([net.then(x => x.status < 500 ? x : old, () => old), new Promise(ok => setTimeout(() => { late = true; slow = Date.now() + 3e4; ok(old); }, Date.now() < slow ? 0 : WAIT))]);
  }
  self.addEventListener('fetch', e => {
    const r = e.request, u = new URL(r.url), go = r.mode === 'navigate';
    if (r.method !== 'GET' || !u.href.startsWith(base) || SKIP.test(u.pathname) || r.headers.has('range') || !go && u.searchParams.has('t')) return;
    const p = pathOf(u);
    e.respondWith((async () => {
      // The Owner desk always works with the newest files
      if (!go && e.clientId && /\/admin/.test((await self.clients.get(e.clientId))?.url || '')) return fetch(r.url, { cache: 'no-cache' });
      return files[p] ? program(p, r) : data(e, r, base + p);
    })());
  });
})();
