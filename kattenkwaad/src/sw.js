// Sjabloon: vite.config.ts vult versie en bestandenlijst in bij `npm run build`.
const CACHE = 'kattenkwaad-__VERSION__';
const FILES = ['__FILES__'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })))),
  );
});

// Een nieuwe versie wacht tot de speler op 'Vernieuwen' tikt.
self.addEventListener('message', (event) => {
  if (event.data === 'activate') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key.startsWith('kattenkwaad-') && key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const key = request.mode === 'navigate' ? '/' : request;
  event.respondWith(
    caches
      .open(CACHE)
      // Scripts vragen met een Origin-header; `Vary: Origin` mag een treffer niet blokkeren.
      .then((cache) => cache.match(key, { ignoreVary: true }))
      .then((hit) => hit ?? fetch(request)),
  );
});
