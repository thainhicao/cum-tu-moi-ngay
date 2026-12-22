// Service worker: lưu sẵn toàn bộ app để học được khi mất mạng.
// Khi sửa app, đổi số VERSION để điện thoại tải bản mới. Tiến độ học nằm ở localStorage nên không bị ảnh hưởng.
const VERSION = 'v1';
const CACHE = 'cumtu-' + VERSION;
const FILES = [
  './', 'index.html', 'cards.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  'fonts/fonts.css',
  'fonts/be-vietnam-pro-400-latin.woff2', 'fonts/be-vietnam-pro-400-latin-ext.woff2', 'fonts/be-vietnam-pro-400-vietnamese.woff2',
  'fonts/be-vietnam-pro-600-latin.woff2', 'fonts/be-vietnam-pro-600-latin-ext.woff2', 'fonts/be-vietnam-pro-600-vietnamese.woff2',
  'fonts/be-vietnam-pro-800-latin.woff2', 'fonts/be-vietnam-pro-800-latin-ext.woff2', 'fonts/be-vietnam-pro-800-vietnamese.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('cumtu-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Mở ngay từ bộ nhớ máy; có mạng thì lặng lẽ tải bản mới cho lần mở sau.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const hit = await cache.match(req, { ignoreSearch: true });
      const net = fetch(req).then(res => {
        if (res.ok) cache.put(req, res.clone());
        return res;
      }).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      return (await net) || (req.mode === 'navigate' ? cache.match('index.html') : Response.error());
    })
  );
});
