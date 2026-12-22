// GODHUNTER service worker — BUILD v275 (PWA: installable + offline).
// Relative URLs only so the GitHub Pages subpath (/godhunter/) works.
// v275: shell cache (index/manifest/icon) bumps every build so a fresh
// build always wins; asset chunks live in a STABLE cache that survives
// build bumps, so updating the game no longer re-downloads every sprite
// chunk the player already fetched. Navigations/index are network-first
// (cache is the offline fallback); chunks/icons are cache-first with
// runtime fill, so the game keeps working offline after the first load.
const CACHE_NAME = 'godhunter-v275';
const ASSET_CACHE = 'godhunter-assets-v1';
const PRECACHE = [
  './',
  './index.html'
];
const ASSET_PRECACHE = [
  './manifest.webmanifest',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)),
      caches.open(ASSET_CACHE).then((cache) => cache.addAll(ASSET_PRECACHE))
    ]).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME && k !== ASSET_CACHE)
          .map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isIndex = req.mode === 'navigate' ||
    url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if (isIndex) {
    // Network-first: a fresh build wins; cached shell serves offline.
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
    return;
  }

  // Cache-first for asset chunks/icons/manifest in the stable asset
  // cache, filled at runtime; survives shell cache bumps.
  event.respondWith(
    caches.open(ASSET_CACHE).then((cache) =>
      cache.match(req, { ignoreSearch: true }).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        });
      }))
  );
});
