const CACHE_NAME = "pwa-ar-prototype-v1";
const ASSETS_TO_CACHE = [
  "/",
  "/index.html",
  "/src/main.tsx",
  "/favicon.ico",
  "/placeholder.svg",
  // A few model URLs to speed up AR testing (best-effort)
  "https://modelviewer.dev/shared-assets/models/Astronaut.glb",
  "https://modelviewer.dev/shared-assets/models/Astronaut.usdz",
  "https://modelviewer.dev/shared-assets/models/DamagedHelmet.glb",
  "https://modelviewer.dev/shared-assets/models/DamagedHelmet.usdz"
];

self.addEventListener("install", (event) => {
  // eslint-disable-next-line no-console
  console.log("[sw] install");
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        // ignore individual failures - some hosts may reject cross-origin caching
        // eslint-disable-next-line no-console
        console.warn("[sw] cache addAll failed:", err);
      });
    })
  );
});

self.addEventListener("activate", (event) => {
  // eslint-disable-next-line no-console
  console.log("[sw] activate");
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
});

self.addEventListener("fetch", (event) => {
  // Serve cached responses first, then try network.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        // Optionally cache same-origin assets
        if (
          event.request.method === "GET" &&
          response &&
          response.status === 200 &&
          response.type !== "opaque"
        ) {
          const respClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, respClone).catch(() => {
              /* ignore cache put errors */
            });
          });
        }
        return response;
      }).catch(() => {
        // Fallback: return a simple Response for navigation requests
        if (event.request.mode === "navigate") {
          return caches.match("/index.html");
        }
        return new Response(null, { status: 404 });
      });
    })
  );
});