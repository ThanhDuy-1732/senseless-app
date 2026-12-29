const cachePrefix = 'senseless-brushing:';
const cacheName = cachePrefix + '41';
const pages = [
  './',
  './index.html',
  './laundry.html',
  './face-mask.html',
  './youtube.html',
  './commute.html',
  './work.html',
  './eat.html',
  './drink.html',
  './sleep.html',
  './chant.html',
  './emotion.html',
  './grazing.html',
  './cheer.html',
  './squishy.html',
  './hammer.html',
  './snack.html',
];
const appShell = [
  ...pages,
  './styles.css',
  './app.js',
  './fullscreen.js',
  './pwa.mjs',
  './mascot.mjs',
  './frame-stage.mjs',
  './emotion.mjs',
  './emotion-scene.mjs',
  './emotion-tasks.mjs',
  './grazing-scene.mjs',
  './cheer-scene.mjs',
  './squishy.mjs',
  './hammer.mjs',
  './snack.mjs',
  './snack-scene.mjs',
  './assets/snack-ready.webp',
  './assets/snack-running.webp',
  './assets/snack-done.webp',
  './hammer-scene.mjs',
  ...['bear', 'bunny', 'cat', 'duck'].flatMap((toy) =>
    ['ready', 'running', 'done'].map((state) => `./assets/hammer-${toy}-${state}.webp`)),
  ...['cat', 'star', 'heart', 'bunny', 'pudding', 'press'].map((shape) => `./assets/squishy-${shape}.webp`),
  './tooth-scene.mjs',
  './laundry-scene.mjs',
  './face-mask-scene.mjs',
  './youtube.js',
  './youtube-scene.mjs',
  './cow-scenes.mjs',
  './cat-scenes.mjs',
  './scene-parts.mjs',
  './manifest.webmanifest',
  './assets/lexend-latin.woff2',
  './assets/lexend-vi.woff2',
  './assets/three-r187.min.mjs',
  './assets/tooth-ready.webp',
  './assets/tooth-scrub.webp',
  './assets/tooth-cheer.webp',
  './assets/laundry-ready.webp',
  './assets/laundry-spin.webp',
  './assets/laundry-done.webp',
  './assets/face-mask-ready.webp',
  './assets/face-mask-running.webp',
  './assets/face-mask-done.webp',
  './assets/youtube-ready.webp',
  './assets/commute-ready.webp',
  './assets/commute-running.webp',
  './assets/commute-done.webp',
  './assets/work-ready.webp',
  './assets/work-running.webp',
  './assets/work-done.webp',
  './assets/work-fire.webp',
  './assets/work-payday.webp',
  './assets/work-embers.webp',
  './assets/eat-ready.webp',
  './assets/eat-running.webp',
  './assets/eat-done.webp',
  './assets/drink-ready.webp',
  './assets/drink-running.webp',
  './assets/drink-done.webp',
  './assets/sleep-ready.webp',
  './assets/sleep-running.webp',
  './assets/sleep-done.webp',
  './assets/chant-ready.webp',
  './assets/chant-running.webp',
  './assets/chant-done.webp',
  './assets/grazing-ready.webp',
  './assets/grazing-running.webp',
  './assets/cheer-ready.webp',
  './assets/cheer-running.webp',
  './assets/cheer-done.webp',
  ...['cat', 'dog', 'cow', 'snake', 'chicken'].flatMap((animal) =>
    ['joy', 'sadness', 'anger', 'fear', 'surprise', 'disgust']
      .map((emotion) => `./assets/emotion-${animal}-${emotion}.webp`)),
  './assets/icon-180.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName)
    .then((cache) => cache.addAll(appShell.map((url) => new Request(url, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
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
    const page = pages.find(
      (url) => path === new URL(url, self.registration.scope).pathname,
    );
    if (!page) return;
    key = page === './' ? './index.html' : page;
  }
  event.respondWith(caches.open(cacheName)
    .then((cache) => cache.match(key))
    .then((cached) => cached || fetch(request)));
});
