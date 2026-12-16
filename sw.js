// Guarda Asfalto Rider (y Río Dorado) en el celu para jugar sin internet.
// Siempre busca primero la versión nueva en internet; si no hay conexión, usa la copia guardada.
const C = 'asfalto-rider-v5';
const F = ["./", "./index.html", "./game.js?v=5", "./GLTFLoader.js", "./modelos/pack.glb", "./modelos/utilitario.glb", "./modelos/colectivo.glb", "./modelos/moto.glb", "./three.min.js", "./manifest.json", "./icon-192.png", "./icon-512.png", "./rio-dorado/", "./rio-dorado/index.html", "./rio-dorado/data.js", "./rio-dorado/world.js", "./rio-dorado/game.js", "./rio-dorado/social.js", "./rio-dorado/ux.js", "./rio-dorado/extra.js", "./rio-dorado/puzzles.js", "./rio-dorado/legend.js", "./rio-dorado/dopa.js", "./rio-dorado/cine.js", "./rio-dorado/three.min.js", "./clasico/", "./clasico/index.html"];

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
  const isPage = req.mode === 'navigate' || /\/(index\.html)?(\?.*)?$/.test(new URL(req.url).pathname);
  const save = r => { if (r && r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(req, cp)) } return r };
  if (isPage) {
    // la página: internet con límite de 2,5 s; si tarda (mala señal), la copia guardada
    const net = fetch(req, { cache: 'no-cache' }).then(save);
    const cached = caches.match(req, { ignoreSearch: true }).then(h => h || caches.match('./index.html'));
    e.respondWith(new Promise(ok => { let done = false; const go = r => { if (!done && r) { done = true; ok(r) } };
      net.then(go).catch(() => cached.then(h => h ? go(h) : null));
      setTimeout(() => cached.then(h => go(h)), 2500); net.catch(() => {}); }));
    return;
  }
  // lo nuestro (game.js, etc.): primero internet con límite de 3 s; sin señal, la copia guardada
  if (!/three\.min\.js|GLTFLoader|\.png$|\.glb$/.test(req.url)) {
    const net = fetch(req, { cache: 'no-cache' }).then(save);
    const cached = caches.match(req, { ignoreSearch: false });
    e.respondWith(new Promise(ok => { let done = false; const go = r => { if (!done && r) { done = true; ok(r) } };
      net.then(go).catch(() => cached.then(h => h ? go(h) : caches.match(req, { ignoreSearch: true }).then(go)));
      setTimeout(() => cached.then(h => go(h)), 3000); net.catch(() => {}); }));
    return;
  }
  // three.js e imágenes (no cambian): primero la copia guardada
  e.respondWith(caches.match(req).then(h => h || fetch(req).then(save).catch(() => caches.match(req, { ignoreSearch: true }))));
});
