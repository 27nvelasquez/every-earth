/* Every Earth: newest version when online, last saved copy when not */
const CACHE = 'every-earth-2';
const FILES = ['./', 'index.html', 'data.js', 'covers.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.pathname.endsWith('/version.txt')) return;
  const own = u.origin === location.origin, key = own ? u.origin + u.pathname : e.request.url;   /* one saved copy per file, whatever its version tag */
  const save = r => { if (r.ok) { const k = r.clone(); caches.open(CACHE).then(c => c.put(key, k)); } return r; };
  if (own) e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(save).catch(() => caches.match(key).then(r => r || caches.match('./'))));
  else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.match(key).then(r => r || fetch(e.request).then(save)));
});
