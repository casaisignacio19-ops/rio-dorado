// Guarda el juego en el celu para jugar sin internet.
// Siempre busca primero la versión nueva en internet; si no hay conexión, usa la copia guardada.
const C = 'rio-dorado-3d-v26';
const F = ['./', './index.html', './data.js', './world.js', './game.js', './social.js', './ux.js', './extra.js', './puzzles.js', './legend.js', './dopa.js', './cine.js', './three.min.js', './manifest.json', './icon-192.png', './icon-512.png', './clasico/', './clasico/index.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => Promise.all(F.map(u => fetch(u, { cache: 'reload' }).then(r => r.ok && c.put(u, r)).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin) || req.url.includes('version.json')) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(r => { if (r && r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(req, cp)) } return r })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(h => h || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
