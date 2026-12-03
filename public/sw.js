// Cache-first untuk frame (T4.3). GitHub Pages tidak bisa mengatur header cache,
// jadi frame disimpan di Cache Storage agar kunjungan kedua cepat.
// Ubah VERSION saat frame di public/frames berubah.
const VERSION = 'v1';
const CACHE = `ztb-frames-${VERSION}`;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('ztb-frames-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !/\/frames\/scene-\d+\/\d+\.webp$/.test(url.pathname)) return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const hit = await cache.match(e.request);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    }),
  );
});
