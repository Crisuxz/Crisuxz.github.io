  const CACHE_NAME = "todo-cache";
  const ASSETS = [
    "./",
    "./index.html",
    "./app.js",
    "./manifest.json",
    "./img/descarga_cel.png",
    "./img/installar_pc.png",
    "./img/pc_navegador.png",
    "./img/cel_navegador.png"
  ];

  // Instalación
  self.addEventListener("install", event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
    self.skipWaiting();
  });

  // Activación
  self.addEventListener("activate", event => {
    event.waitUntil(
      caches.keys().then(keys =>
        Promise.all(keys.map(key => {
          if (key !== CACHE_NAME) return caches.delete(key);
        }))
      )
    );
    self.clients.claim();
  });

  // Interceptar requests
  self.addEventListener("fetch", event => {
    const url = new URL(event.request.url);

    if (event.request.method !== "GET") return;
    if (url.protocol !== "http:" && url.protocol !== "https:") return;

    // Excluir API
    if (url.pathname.startsWith("/tasks")) return;

    event.respondWith(
      caches.match(event.request).then(cachedResponse => {
        return cachedResponse || fetch(event.request).then(response => {
          if (!response || response.status !== 200 || response.type !== "basic") return response;
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
          return response;
        });
      })
    );
  });
