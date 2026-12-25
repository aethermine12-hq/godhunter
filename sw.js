// GODHUNTER service worker — BUILD v295 (PWA: installable + offline).
// Relative URLs only so the GitHub Pages subpath (/godhunter/) works.
// v275: shell cache (index/manifest/icon) bumps every build so a fresh
// build always wins; asset chunks live in a STABLE cache that survives
// build bumps, so updating the game no longer re-downloads every sprite
// chunk the player already fetched. Navigations/index are network-first
// (cache is the offline fallback); chunks/icons are cache-first with
// runtime fill, so the game keeps working offline after the first load.
// v276: DARKBOUND lives under the same /godhunter/ scope
// (/godhunter/darkbound/) but is a separate game with its own updates.
// The stable cache-first rule froze its index.js + wasm/pck data, so a
// DARKBOUND update (even ?v=8, ignoreSearch) would never reach a phone
// that had played it. /darkbound/ requests now bypass this worker
// entirely, and activate purges any /darkbound/ entries v275 already
// stored in the stable cache. GODHUNTER chunks keep the stable cache.
const CACHE_NAME = 'godhunter-v341';
const ASSET_CACHE = 'godhunter-assets-v1';
const PRECACHE = [
  './',
  './index.html'
];
const ASSET_PRECACHE = [
  './manifest.webmanifest',
  './icon.svg'
];

// True for the DARKBOUND subtree (any mount depth), e.g.
// /godhunter/darkbound/, /godhunter/darkbound/index.js, /darkbound.
function isDarkbound(url) {
  return /(^|\/)darkbound(\/|$)/.test(url.pathname);
}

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
      // Purge DARKBOUND entries v275 may have frozen into the stable
      // asset cache; GODHUNTER chunks in it are kept untouched.
      .then(() => caches.open(ASSET_CACHE))
      .then((cache) => cache.keys().then((reqs) => Promise.all(
        // v318: spr-logo.js changed under the same filename (padlock
        // cleanup); purge it from the stable cache or existing players
        // keep the old logo forever. All other v318 chunks are new names.
        reqs.filter((r) => { const pn = new URL(r.url).pathname;
            // v327: chibi chunks renamed chibi306->chibi327 (content had
            // changed under the old name since v324, cache-first froze
            // it); temple-v161/seal-v153 were syntax-broken and renamed
            // temple-v327/seal-v327. Purge the stale entries too.
            return isDarkbound(new URL(r.url)) ||
              pn.endsWith('/assets-js/spr-logo.js') ||
              /\/assets-js\/(chibi306-|temple-v161-|seal-v153-)/.test(pn); })
          .map((r) => cache.delete(r)))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // DARKBOUND bypass: never serve from or store into GODHUNTER caches;
  // the browser fetches it from the network as if no worker existed.
  if (isDarkbound(url)) return;

  const isIndex = req.mode === 'navigate' ||
    url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if (isIndex) {
    // Network-first: a fresh build wins; cached shell serves offline.
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) { // v327 never cache an error page as the shell
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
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
