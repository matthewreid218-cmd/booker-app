// Booker service worker
// Caches a small app shell for fast repeat loads and shows an offline
// fallback page when the network is unavailable and a page isn't cached.
// Bump CACHE_VERSION whenever you ship a release so old caches are cleared
// and clients are notified that an update is available.

const CACHE_VERSION = 'booker-v1';
const APP_SHELL = [
  '/',
  '/offline.html',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() =>
        self.clients.matchAll().then((clients) => {
          clients.forEach((client) => client.postMessage({ type: 'BOOKER_SW_UPDATED', version: CACHE_VERSION }));
        })
      )
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  // Network first for navigation requests, falling back to cache, then
  // to the offline page. This keeps booking data fresh while still
  // working when the connection drops mid-session.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match(request).then((cached) => cached || caches.match('/offline.html')))
    );
    return;
  }

  // Cache first for the static app shell assets.
  if (APP_SHELL.includes(new URL(request.url).pathname)) {
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
  }
});
