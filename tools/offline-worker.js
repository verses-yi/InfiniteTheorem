const prefix = 'infinite-theorem-shell-';
const cacheName = prefix + 'BUILD_REVISION';
const assets = PRECACHE_URLS;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(assets.map(url => new Request(url, {cache: 'reload'})))));
});

// Wait for the previous version's tabs to close before switching shells.
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  const scopePath = new URL('./', self.location).pathname;
  const path = event.request.mode === 'navigate' && url.pathname === scopePath
    ? `${scopePath}index.html` : url.pathname;
  if (!assets.includes(path)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(path)) ?? fetch(event.request)));
});
