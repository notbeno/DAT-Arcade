/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PWA SERVICE WORKER (Auto-Updating Network-First)
   Caches core files & lazy-loaded game packs for smooth mobile offline play
   while pulling fresh GitHub Pages updates immediately when online.
   ========================================================================== */

const CACHE_NAME = 'dewey-alttab-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './styles.css',
  './disguise.css',
  './packs-manifest.js',
  './pixel-studio.js',
  './coldcall-bank.js',
  './arcade-core.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first so new pack commits go live instantly, falling back to cache offline
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
