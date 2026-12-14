const CACHE_NAME = "board-brew-static-v2";
const STATIC_ASSETS = [
  "./manifest.webmanifest",
  "./assets/logo.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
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
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.endsWith("/manifest.webmanifest") ||
    url.pathname.endsWith("/assets/logo.svg") ||
    url.pathname.endsWith("/assets/icon-192.png") ||
    url.pathname.endsWith("/assets/icon-512.png") ||
    url.pathname.endsWith("/assets/apple-touch-icon.png")
  ) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req))
    );
  }
});
