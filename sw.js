const cachePrefix = 'senseless-brushing:';
const cacheName = cachePrefix + '5';
const appShell = [
  './',
  './index.html',
  './laundry.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './assets/lexend-latin.woff2',
  './assets/lexend-vi.woff2',
  './assets/tooth.png',
  './assets/brush.png',
  './assets/brush-active.png',
  './assets/icon-180.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(appShell)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith(cachePrefix) && key !== cacheName)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  let key = request;
  if (request.mode === 'navigate') {
    const path = new URL(request.url).pathname;
    const page = ['./', './index.html', './laundry.html'].find(
      (url) => path === new URL(url, self.registration.scope).pathname,
    );
    if (!page) return;
    key = page === './' ? './index.html' : page;
  }
  event.respondWith(caches.open(cacheName)
    .then((cache) => cache.match(key))
    .then((cached) => cached || fetch(request)));
});
