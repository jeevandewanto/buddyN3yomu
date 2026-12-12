// Bump CACHE_VERSION every time any file in the app changes (index.html, fonts,
// icons, manifest). A new value makes installed copies download the new files
// and delete the old cache.
const CACHE_VERSION = "v3";
const CACHE_NAME = `buddy-n3-reader-${CACHE_VERSION}`;

// Every file the app needs, relative to this script's location.
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./fonts/fonts.css",
  "./fonts/BIZUDPGothic-Regular.woff2",
  "./fonts/BIZUDPGothic-Bold.woff2",
  "./fonts/BIZUDPMincho-Regular.woff2",
  "./fonts/BIZUDPMincho-Bold.woff2",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      // cache: "reload" skips the browser's HTTP cache so a new version gets fresh files.
      .then((cache) => cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("buddy-n3-reader-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Page loads (any URL inside the app, with or without ?query) get the cached app shell.
  if (request.mode === "navigate") {
    event.respondWith(
      caches.match("./index.html", { ignoreSearch: true })
        .then((cached) => cached || fetch(request))
    );
    return;
  }

  // Everything else: cache first, then network (and keep a copy for next time).
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
