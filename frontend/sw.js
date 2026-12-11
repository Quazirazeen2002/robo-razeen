/**
 * Vanilla Service Worker for Offline Slide Deck & App Shell Caching
 * Engineered for low-bandwidth Bangladeshi mobile networks.
 */

const CACHE_NAME = "nctb-academy-shell-v1";
const APP_SHELL = [
  "/",
  "/index.html",
  "/dashboard.html",
  "/slide-player.html",
  "/reflect.html",
  "/parent.html",
  "/css/tokens.css",
  "/css/components.css",
  "/js/api.js",
  "/js/interactive-labs.js",
  "/js/slide-engine.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first with cache fallback for API module decks
  if (url.pathname.startsWith("/api/modules")) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return res;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Cache-first with background update for static shell
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
