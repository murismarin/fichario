const V = 'fichario-v10', IMG = 'fichario-img';
const SHELL = ['./', 'index.html', 'style.css', 'titulo.woff2', 'texto.woff2', 'app.js', 'cloud.js', 'match.js', 'energy.js', 'energy.bin', 'pack.js', 'packs.bin', 'packs.json', 'worker.js', 'catalog.json', 'dex.json', 'model.bin', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('fichario-') && x !== V && x !== IMG).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) e.respondWith(caches.open(V).then(async c => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
  else if (u.hostname === 'assets.tcgdex.net' || u.hostname === 'raw.githubusercontent.com') e.respondWith(caches.open(IMG).then(async c => {
    const hit = await c.match(e.request); if (hit) return hit;
    const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()).catch(() => {}); return r;
  }));
});
