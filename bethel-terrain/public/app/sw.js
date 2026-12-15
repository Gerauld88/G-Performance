// Service worker : l'application s'ouvre même sans réseau (les données passent par la file d'envoi).
const VERSION = 'bethel-terrain-v2';
const COQUILLE = ['/app/', '/app/app.js', '/app/app.css', '/app/manifest.webmanifest', '/commun/api.js', '/commun/style.css',
  '/commun/logo.png', '/icones/icone-192.png', '/icones/favicon.png', '/vendor/leaflet/leaflet.js', '/vendor/leaflet/leaflet.css'];

self.addEventListener('install', (ev) => {
  ev.waitUntil(caches.open(VERSION).then((c) => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (ev) => {
  ev.waitUntil(caches.keys().then((cles) => Promise.all(cles.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (ev) => {
  const url = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || url.pathname.startsWith('/api/')) return;        // l'API n'est jamais mise en cache ici
  if (url.hostname.endsWith('tile.openstreetmap.org')) return;                         // tuiles de carte : réseau uniquement
  // Réseau d'abord (version à jour), cache si hors ligne.
  ev.respondWith(fetch(ev.request).then((r) => {
    if (r.ok && (url.origin === location.origin || url.hostname.includes('fonts.'))) {
      const copie = r.clone(); caches.open(VERSION).then((c) => c.put(ev.request, copie));
    }
    return r;
  }).catch(() => caches.match(ev.request, { ignoreSearch: true }).then((r) => r || caches.match('/app/'))));
});
