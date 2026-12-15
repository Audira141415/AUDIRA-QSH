const CACHE_NAME = "audira-qsh-v8";
const STATIC_ASSETS = [
  "/",
  "/quran",
  "/iqro",
  "/sholat",
  "/panduan-sholat",
  "/kiblat",
  "/dzikir",
  "/asmaul-husna",
  "/tasbih",
  "/ibadah",
  "/zakat",
  "/akun",
  "/lainnya",
  "/unduh",
  "/tentang",
  "/lisensi",
  "/privasi",
  "/ketentuan",
  "/penafian",
  "/pengembalian-dana",
  "/manifest.json",
  "/icons/icon-192.svg",
  "/icons/icon-512.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(STATIC_ASSETS.map((asset) => cache.add(asset)))
      )
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept audio streams, range requests, TTS, RSC payloads, or Next dev internals
  if (
    url.pathname.startsWith("/_next/webpack-hmr") ||
    url.pathname.startsWith("/audio/") ||
    url.pathname.startsWith("/api/tts") ||
    url.searchParams.has("_rsc") ||
    request.headers.has("range")
  ) {
    return;
  }

  // API requests: network-first, return JSON 503 if offline & uncached (never HTML!)
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then(
            (cached) =>
              cached ||
              new Response(
                JSON.stringify({
                  code: 503,
                  message: "Offline: API tidak tersedia di cache.",
                }),
                {
                  status: 503,
                  headers: { "Content-Type": "application/json" },
                }
              )
          )
        )
    );
    return;
  }

  // Navigation requests: network-first, fallback to cached page or "/"
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match("/"))
            .then((res) => res || new Response("Offline", { status: 503 }))
        )
    );
    return;
  }

  // Cache-first strictly for static immutable assets
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/manifest.json"
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response.status === 200) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => new Response("", { status: 504 }));
      })
    );
  }
});
