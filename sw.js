/* =====================================================================
   ZAHLENZAUBER – Service Worker
   Macht das Spiel offline spielbar und installierbar (Home-Bildschirm).
   Strategie „erst Netz, dann Speicher“: Mit Internet kommt immer die neueste
   Version, ohne Internet die zuletzt geladene. Der Spielstand (localStorage)
   wird hier nicht angefasst und bleibt bei Updates erhalten.
   ===================================================================== */
const CACHE = 'zahlenzauber-v2';
const START = ['./', './index.html', './manifest.webmanifest', './bilder/symbol-192.png', './bilder/symbol-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(START)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(namen => Promise.all(namen.filter(n => n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const eigen = url.origin === self.location.origin;
  const schrift = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!eigen && !schrift) return;
  // Eigene Dateien immer beim Server nachfragen (kein veralteter Browser-Zwischenspeicher nach Updates)
  const frisch = eigen ? fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })) : fetch(req);
  e.respondWith(
    frisch.then(antwort => {
      if (antwort && (antwort.ok || antwort.type === 'opaque')) {
        const kopie = antwort.clone();
        caches.open(CACHE).then(c => c.put(req, kopie));
      }
      return antwort;
    }).catch(() => caches.match(req, { ignoreSearch: true })
      .then(treffer => treffer || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))
      .then(treffer => treffer || new Response('', { status: 504 })))
  );
});
