const CACHE_NAME = "moova-pro-pwa-v3";
const CORE_ASSETS = [
  "/portaria",
  "/ingressos",
  "/wallet",
  "/manifest.webmanifest",
  "/brand/Favicon.svg",
];

const OFFLINE_FALLBACK_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>MOOVA Pro — Modo Offline</title>
  <style>
    body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; background:#090A0F; color:#F8FAFC; font-family:system-ui,-apple-system,sans-serif; padding:24px; }
    .card { max-width:420px; width:100%; background:#12141E; border:1px solid rgba(255,255,255,0.12); border-radius:20px; padding:24px; text-align:center; }
    .badge { display:inline-block; padding:4px 12px; border-radius:999px; background:rgba(245,158,11,0.16); color:#FBBF24; font-size:12px; font-weight:700; letter-spacing:.04em; text-transform:uppercase; }
    h1 { margin:14px 0 8px; font-size:20px; }
    p { margin:0 0 20px; color:#94A3B8; font-size:14px; line-height:1.5; }
    button { width:100%; padding:12px 16px; border:none; border-radius:12px; background:#7C3AED; color:#fff; font-weight:700; font-size:14px; cursor:pointer; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">Offline · Cache Local</span>
    <h1>MOOVA Pro — Portaria</h1>
    <p>Sem conexão com a internet no momento. Reconecte para atualizar a página ou tente recarregar o cache local.</p>
    <button onclick="location.reload()">Tentar Novamente</button>
  </div>
</body>
</html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          CORE_ASSETS.map((url) =>
            cache.add(new Request(url, { cache: "reload" }))
          )
        )
      )
      .then(() => self.skipWaiting())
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

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (
            response &&
            response.ok &&
            (url.pathname.startsWith("/portaria") ||
              url.pathname.startsWith("/wallet"))
          ) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const cachedPortaria = await caches.match("/portaria");
          if (cachedPortaria) return cachedPortaria;
          return new Response(OFFLINE_FALLBACK_HTML, {
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        })
    );
    return;
  }

  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/brand/") ||
    url.pathname === "/manifest.webmanifest";

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
  }
});
