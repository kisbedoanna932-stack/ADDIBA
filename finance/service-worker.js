const CACHE = "addiba-finance-shell-v15";
const FILES = [
  "./", "./index.html", "./inscription.html", "./connexion.html", "./espace.html",
  "./profil.html", "./wallet.html", "./pay.html", "./cards.html", "./business.html",
  "./administration.html", "./securite.html", "./aide.html", "./assistant.html",
  "./configuration.html", "./connecteurs-mondiaux.html", "./founder-vault.html",
  "./app.css", "./assistant.css", "./founder-vault.css", "./manifest.webmanifest",
  "./icon.svg", "./finance-client.js", "./assistant.js", "./founder-vault.js",
  "./back-to-addiba.js", "./offline-status.js", "./data/regions.js",
  "./data/account-types.js", "./data/account-rules.js", "../src/lib/supabase-config.js",
  "../icons/addiba-192.svg", "../icons/addiba-512.svg"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(FILES.map(file => cache.add(file)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("addiba-finance-shell-") && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin ||
      /\/auth\/|\/rest\/|\/storage\//i.test(url.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        const cached = await caches.match(request, { ignoreSearch: true });
        if (cached) return cached;
        const path = url.pathname.split("/finance/")[1];
        const page = path ? await caches.match("./" + path, { ignoreSearch: true }) : null;
        return page || await caches.match("./index.html") ||
          new Response("ADDIBA FINANCE est hors connexion. Reconnectez-vous pour actualiser les informations.", {
            status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
      }
    })());
    return;
  }

  if (["style", "script", "image", "font"].includes(request.destination)) {
    event.respondWith((async () => {
      const cached = await caches.match(request, { ignoreSearch: true });
      if (cached) {
        fetch(request).then(response => {
          if (response && response.ok) caches.open(CACHE).then(cache => cache.put(request, response));
        }).catch(() => {});
        return cached;
      }
      try {
        const response = await fetch(request);
        if (response && response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
        return response;
      } catch {
        return new Response("Ressource indisponible hors connexion.", {
          status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }
    })());
  }
});
