// Guarda el juego en el celu para jugar sin internet.
// La página se busca primero en internet (para recibir actualizaciones) y, si no hay conexión, se usa la copia guardada.
const C = 'rio-dorado-3d-v2';
const F = ['./', './index.html', './data.js', './world.js', './game.js', './social.js', './three.min.js', './manifest.json', './icon-192.png', './icon-512.png', './clasico/', './clasico/index.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(F)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))));
  self.clients.claim();
});

function guardar(req, res) {
  if (res && (res.ok || res.type === 'opaque')) {
    const cp = res.clone();
    caches.open(C).then(c => c.put(req, cp));
  }
  return res;
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then(r => guardar(e.request, r))
        .catch(() => caches.match(e.request).then(h => h || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(h => h || fetch(e.request).then(r => guardar(e.request, r)))
  );
});
