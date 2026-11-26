// Cache-first service worker for the whole hub.
// IMPORTANT: bump VERSION every time you change or add files,
// otherwise the installed app keeps serving the old copies.
const VERSION = 'v7';
const CACHE = 'memory-games-' + VERSION;

// Add every new game's files here.
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './shared/style.css',
  './shared/common.js',
  './icons/icon.svg',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './games/visual-memory/index.html',
  './games/sequence-memory/index.html',
  './games/number-memory/index.html',
  './games/mental-math/index.html',
  './games/n-back/index.html',
  './games/triples/index.html',
  './games/brain-melt/index.html',
  './games/fireflies/index.html',
  './games/card-ladder/index.html'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
      // Also cache Google Fonts and any same-origin file not listed above.
      const url = new URL(e.request.url);
      if (res.ok && (url.origin === location.origin || url.host.endsWith('gstatic.com') || url.host.endsWith('googleapis.com'))) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
