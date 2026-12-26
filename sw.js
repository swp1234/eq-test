const CACHE_NAME = 'eq-test-v17-offline';
const APP_SCOPE = '/eq-test/';
const ASSETS = [
  '/eq-test/',
  '/eq-test/index.html',
  '/eq-test/js/i18n.js?v=8',
  '/eq-test/js/locales/ko.json',
  '/eq-test/js/locales/en.json',
  '/eq-test/js/locales/ja.json',
  '/eq-test/js/locales/zh.json',
  '/eq-test/js/locales/hi.json',
  '/eq-test/js/locales/ru.json',
  '/eq-test/js/locales/es.json',
  '/eq-test/js/locales/pt.json',
  '/eq-test/js/locales/id.json',
  '/eq-test/js/locales/tr.json',
  '/eq-test/js/locales/de.json',
  '/eq-test/js/locales/fr.json',
  '/eq-test/manifest.json',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' }))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('eq-test-') && k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const requestUrl = new URL(event.request.url);
  if (event.request.method !== 'GET') return;
  if (requestUrl.origin !== self.location.origin) return;
  if (!requestUrl.pathname.startsWith(APP_SCOPE)) return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (!response || !response.ok || response.type !== 'basic') {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      }).catch(() => cached);
    })
  );
});
