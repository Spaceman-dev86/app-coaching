/* Service worker minimal — requis pour installabilité PWA (best-effort). */
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('fetch', () => {
  // Le handler doit exister pour l’installation Chrome.
  // Pas de respondWith : sinon chaque page repasse par le worker et ralentit Safari.
})
