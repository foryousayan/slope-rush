const CACHE = 'slope-rush-3d-v30';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(async cache => {
      await cache.addAll(['./', './index.html', './manifest.webmanifest', './icon.svg']);
      try {
        const cdnReq = new Request('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js', { mode: 'cors' });
        const cdnRes = await fetch(cdnReq);
        if (cdnRes.ok) await cache.put(cdnReq, cdnRes);
      } catch (_) {}
    })
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        if (res && (res.status === 200 || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
