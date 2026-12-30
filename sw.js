// Service worker: guarda la app para que funcione sin conexión en el gimnasio o la cancha.
const CACHE = 'pftenis-v10';
const ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/app.js',
  'js/audio.js',
  'js/alts.js',
  'js/charts.js',
  'js/info.js',
  'js/plan.js',
  'js/store.js',
  'js/timer.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

// SplitStep vive en el mismo dominio: solo se borran los cachés viejos de esta app.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('pftenis-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Solo caché: cada versión se baja entera al instalarse, así nunca se mezclan archivos viejos y nuevos.
// Para publicar un cambio hay que subir la versión de CACHE.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const cached = await c.match(e.request, { ignoreSearch: true });
      if (cached) return cached;
      try {
        const res = await fetch(e.request);
        if (res.ok) c.put(e.request, res.clone()); // si el caché se perdió, se vuelve a llenar
        return res;
      } catch {
        return (await c.match('index.html')) || Response.error();
      }
    })
  );
});
