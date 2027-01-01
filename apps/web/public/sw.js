const STATIC_CACHE = "openmeet-static-v3";
const STATIC_SHELL = [
  "/icon.svg", "/manifest.webmanifest", "/icons/icon-192.png",
  "/icons/icon-512.png", "/icons/icon-maskable-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(STATIC_SHELL)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((key) => key.startsWith("openmeet-static-") && key !== STATIC_CACHE)
        .map((key) => caches.delete(key)),
    )),
  );
  self.clients.claim();
});

// Cache storage is shared by every account on the origin. A file extension
// alone says nothing about the privacy of a route or its response.
function isStaticAsset(url) {
  return url.pathname.startsWith("/_next/static/") || STATIC_SHELL.includes(url.pathname);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    request.mode === "navigate" ||
    url.pathname.startsWith("/api/") ||
    request.headers.has("authorization") ||
    request.cache === "no-store" ||
    !isStaticAsset(url)
  ) {
    return;
  }

  event.respondWith(
    caches.open(STATIC_CACHE).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      const policy = response.headers.get("cache-control") ?? "";
      if (response.status === 200 && response.type === "basic" && !response.redirected &&
          !/\b(?:private|no-store|no-cache)\b/i.test(policy)) {
        // A full browser cache must not prevent loading the application.
        await cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    }),
  );
});
