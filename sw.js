const STATIC_CACHE = 'static-cache-v1';
const DYNAMIC_CACHE = 'dynamic-cache';

const APP_SHELL = [
  './',
  './index.html',
  './calendar.html',
  './form.html',
  './main.js',
  './estilos.css'
];

const DYNAMIC_MATCHERS = [
  'cdn.jsdelivr.net/npm/fullcalendar',
  'cdn.jsdelivr.net/npm/select2',
  'cdn.jsdelivr.net/npm/jquery',
];

const shouldUseDynamicCache = requestUrl =>
  DYNAMIC_MATCHERS.some(fragment => requestUrl.includes(fragment));

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(cache => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  const allowedCaches = [STATIC_CACHE, DYNAMIC_CACHE];

  event.waitUntil(
    caches.keys().then(cacheNames =>
      Promise.all(
        cacheNames
          .filter(name => !allowedCaches.includes(name))
          .map(name => caches.delete(name))
      )
    )
  );

  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const { request } = event;

  if (request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.match(request).then(cachedResponse => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(request)
        .then(networkResponse => {
          const isCacheable =
            networkResponse &&
            (networkResponse.ok || networkResponse.type === 'opaque');

          if (!isCacheable) {
            return networkResponse;
          }

          const responseClone = networkResponse.clone();

          if (shouldUseDynamicCache(request.url)) {
            caches.open(DYNAMIC_CACHE).then(cache => cache.put(request, responseClone));
          } else if (request.url.startsWith(self.location.origin)) {
            caches.open(STATIC_CACHE).then(cache => cache.put(request, responseClone));
          }

          return networkResponse;
        })
        .catch(() => {
          if (request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return caches.match(request);
        });
    })
  );
});
