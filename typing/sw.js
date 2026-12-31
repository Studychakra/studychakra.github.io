// Keeps the whole typing test on the device, so the installed app opens without internet.
// The newest version wins when there is a connection.
const CACHE = 'typing-3';
const SHELL = ['./', 'typing.css', 'manifest.webmanifest', 'fonts/anek-odia-latin.woff2', 'icons/icon.svg', 'icons/icon-192.png', '../assets/css/site.css',
  ...['app', 'theme', 'engine', 'exams', 'passages', 'lessons', 'keyboard', 'hands', 'scene', 'hand-mesh', 'watch', 'live', 'run', 'charts', 'store'].map(n => `js/${n}.js`)];
const root = new URL('./', self.location).href, keep = new Set(SHELL.map(p => new URL(p, root).href));
const keyOf = a => { const u = new URL(a, root); u.search = u.hash = ''; u.pathname = u.pathname.replace(/\/index\.html$/, '/'); return u.href; };

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => Promise.all([...keep].map(p => fetch(p, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(p); return c.put(p, r); }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('typing-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, key = keyOf(r.url);
  if (r.method !== 'GET' || !keep.has(key)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), old = await c.match(key), net = fetch(r).then(x => { if (x.ok && x.type === 'basic') c.put(key, x.clone()); return x; });
    if (!old) return net;
    return Promise.race([net.catch(() => old), new Promise(ok => setTimeout(() => ok(old), 3000))]);
  })());
});
