// Offline support. Caches only this site's own files and never stores
// the address of a setup link (the list in "#d=..." never reaches the network).

const VERSION = 'pantry-v2';
const FILES = [
  './', './index.html', './css/app.css', './icon-180.png',
  './js/app.js', './js/config.js', './js/dates.js', './js/model.js', './js/store.js',
  './js/backup.js', './js/dom.js', './js/views/list.js', './js/views/sheets.js',
  './fonts/plus-jakarta-sans-latin-400-normal.woff2', './fonts/plus-jakarta-sans-latin-600-normal.woff2',
  './fonts/plus-jakarta-sans-latin-700-normal.woff2', './fonts/noto-sans-kannada-kannada-400-normal.woff2',
  './fonts/noto-sans-kannada-kannada-500-normal.woff2', './fonts/noto-sans-kannada-kannada-600-normal.woff2',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

// Remove caches from older versions.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Network first, so updates arrive; fall back to the cache when offline.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))),
  );
});
