// Offline-Speicher für die App-Dateien. Bei neuer Version die Nummer erhöhen.
const CACHE = 'stallnotizen-v46';
const FILES = ['./', './index.html', './manifest.json', './app-symbol.svg', './app-symbol-192.png', './app-symbol-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Immer zuerst die neueste Version aus dem Netz holen (am Browser-Zwischenspeicher vorbei),
// ohne Internet die gespeicherte Version verwenden.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const same = new URL(e.request.url).origin === location.origin;
  e.respondWith(
    fetch(same ? new Request(e.request, { cache: 'no-store' }) : e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
