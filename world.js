// Vida Rápida — mundo: ciudad de noche, autos, gente, tráfico, colisiones
(function () {
  const T = THREE, W = window.W = {};
  const CELL = 90, ROADW = 26, HALF = 4, BLK = CELL - ROADW, EDGE = HALF * CELL + 20; // calles en k*90, k=-4..4
  W.CELL = CELL; W.EDGE = EDGE;
  const rnd = (a, b) => a + Math.random() * (b - a), hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let seed = 7; const srnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, srr = (a, b) => a + srnd() * (b - a);
  // barrios por cuadrante
  W.district = (x, z) => x < 0 ? (z > 0 ? 'sur' : 'centro') : (z > 0 ? 'puerto' : 'lomas');
  W.DNAME = { sur: 'Barrio Sur', centro: 'Centro', puerto: 'El Puerto', lomas: 'Las Lomas' };

  let renderer, scene, camera, clock = new T.Clock();
  W.init = (quality) => {
    renderer = new T.WebGLRenderer({ antialias: quality === 'alta', powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, quality === 'ahorro' ? 1 : 1.6)); renderer.setSize(innerWidth, innerHeight);
    document.getElementById('world').appendChild(renderer.domElement);
    scene = new T.Scene(); scene.background = new T.Color(0x070b1c); scene.fog = new T.Fog(0x0a1024, 60, quality === 'ahorro' ? 300 : 420);
    camera = new T.PerspectiveCamera(62, innerWidth / innerHeight, .3, 900);
    addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix() });
    scene.add(new T.AmbientLight(0x6a78b0, .95)); scene.add(new T.HemisphereLight(0x8a9ad0, 0x20202a, .7));
    const moon = new T.DirectionalLight(0x9ab0ff, .35); moon.position.set(-100, 200, -60); scene.add(moon);
    buildSky(); buildGround(); buildCity(); buildLamps(); buildWater(); W.quality = quality;
    return { scene, camera, renderer } };
  W.scene = () => scene; W.camera = () => camera;
  W.render = () => renderer.render(scene, camera);

  // ---------- texturas por código ----------
  function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping } t.anisotropy = 4; return t }
  const winTex = (lit, col) => canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#0c0e14'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const on = Math.random() < lit; g.fillStyle = on ? col[Math.floor(Math.random() * col.length)] : '#151a26'; g.fillRect(3 + i * 16, 4 + j * 16, 9, 8) }
    g.fillStyle = '#000'; g.fillRect(0, 0, 3, 3) }, true);
  W.glowTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64) });

  function buildSky() { const sg = new T.BufferGeometry(), p = [];
    for (let i = 0; i < 900; i++) { const a = Math.random() * 6.28, e = Math.random() * 1.4 + .1, r = 700; p.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r) }
    sg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const st = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false })); scene.add(st); W.stars = st;
    const moon = new T.Sprite(new T.SpriteMaterial({ map: W.glowTex, color: 0xdfe8ff, fog: false })); moon.scale.set(90, 90, 1); moon.position.set(-300, 380, -500); scene.add(moon);
    const m2 = new T.Mesh(new T.CircleGeometry(16, 24), new T.MeshBasicMaterial({ color: 0xf4f6ff, fog: false })); m2.position.copy(moon.position); m2.lookAt(0, 0, 0); scene.add(m2) }

  function buildGround() {
    const tex = canvasTex(256, 256, (g, w) => { const s = w / CELL, rw = ROADW * s, c = w / 2;
      g.fillStyle = '#26262c'; g.fillRect(0, 0, w, w); // vereda/manzana
      g.fillStyle = '#3a3a44'; g.fillRect(0, 0, w, w);
      g.fillStyle = '#17181d'; g.fillRect(c - rw / 2, 0, rw, w); g.fillRect(0, c - rw / 2, w, rw); // asfalto
      g.fillStyle = '#4a4a52'; g.fillRect(c - rw / 2 - 3, 0, 3, w); g.fillRect(c + rw / 2, 0, 3, w); g.fillRect(0, c - rw / 2 - 3, w, 3); g.fillRect(0, c + rw / 2, w, 3);
      g.fillStyle = '#d8b030'; for (let y = 0; y < w; y += 22) { if (Math.abs(y - c) > rw / 2 + 4) { g.fillRect(c - 1, y, 2, 11); g.fillRect(y, c - 1, 11, 2) } }
      g.fillStyle = '#c8c8c8'; for (let i = -rw / 2 + 3; i < rw / 2 - 3; i += 6) { g.fillRect(c + i, c - rw / 2 - 16, 3, 12); g.fillRect(c + i, c + rw / 2 + 4, 3, 12); g.fillRect(c - rw / 2 - 16, c + i, 12, 3); g.fillRect(c + rw / 2 + 4, c + i, 12, 3) }
    }, true);
    const N = HALF * 2 + 1, size = N * CELL; tex.repeat.set(N, N);
    const gm = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshLambertMaterial({ map: tex })); gm.rotation.x = -Math.PI / 2; scene.add(gm);
    const far = new T.Mesh(new T.PlaneGeometry(3000, 3000), new T.MeshLambertMaterial({ color: 0x0e1410 })); far.rotation.x = -Math.PI / 2; far.position.y = -.05; scene.add(far) }

  // ---------- edificios (una sola geometría unida: rápido en celu) ----------
  W.solids = []; // {x0,z0,x1,z1}
  const blocks = []; // {cx,cz,d,kind}
  W.blocks = blocks;
  function buildCity() {
    const groups = { warm: [], cold: [], neon: [] }, col = new T.Color();
    const pushBox = (arr, x, z, w, d, h, c) => arr.push({ x, z, w, d, h, c });
    const special = { '-2,1': 'home', '-1,1': 'taller', '1,2': 'galpon', '-2,-2': 'conce', '2,1': 'park', '-3,-1': 'park', '1,-3': 'park', '0,0': 'plaza', '-1,-1': 'bar' };
    for (let i = -HALF; i < HALF; i++) for (let j = -HALF; j < HALF; j++) {
      const cx = (i + .5) * CELL, cz = (j + .5) * CELL, d = W.district(cx, cz), key = i + ',' + j, kind = special[key] || 'normal'; blocks.push({ cx, cz, d, kind, i, j });
      const inner = BLK - 8, x0 = cx - inner / 2, z0 = cz - inner / 2;
      if (kind === 'park' || kind === 'plaza') { addPark(cx, cz, inner, kind === 'plaza'); continue }
      W.solids.push({ x0: cx - BLK / 2 + 2, z0: cz - BLK / 2 + 2, x1: cx + BLK / 2 - 2, z1: cz + BLK / 2 - 2, b: blocks[blocks.length - 1] });
      if (d === 'centro') { const n = 2; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const w = inner / n - 3, h = srr(28, 95) * (kind === 'conce' ? .4 : 1); col.setHSL(srr(.55, .65), .15, srr(.2, .35)); pushBox(srnd() < .5 ? groups.cold : groups.neon, x0 + (a + .5) * inner / n, z0 + (b + .5) * inner / n, w, w, h, col.clone()) } }
      else if (d === 'sur') { const n = 3; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { if (a === 1 && b === 1) continue; const w = inner / n - 2, h = srr(7, 20); col.setHSL(srr(.02, .1), srr(.3, .5), srr(.18, .3)); pushBox(groups.warm, x0 + (a + .5) * inner / n, z0 + (b + .5) * inner / n, w, w, h, col.clone()) } }
      else if (d === 'puerto') { for (let a = 0; a < 2; a++) { const w = inner - 4, dd = inner / 2 - 4, h = srr(8, 14); col.setHSL(srr(.5, .6), .2, srr(.15, .28)); pushBox(groups.cold, cx, z0 + (a + .5) * inner / 2, w, dd, h, col.clone()) } }
      else { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const w = inner / 2 - 10, h = srr(6, 11); col.setHSL(srr(.08, .14), .2, srr(.55, .75)); pushBox(groups.warm, x0 + (a + .5) * inner / 2, z0 + (b + .5) * inner / 2, w, w, h, col.clone()) } addHedge(cx, cz, inner) }
    }
    const mk = (arr, tex) => { if (!arr.length) return; const pos = [], uv = [], cl = [], idx = []; let v = 0;
      for (const b of arr) { const { x, z, w, d, h, c } = b, x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
        const face = (p, uw, uh) => { pos.push(...p); uv.push(0, 0, uw, 0, uw, uh, 0, uh); for (let k = 0; k < 4; k++) cl.push(c.r, c.g, c.b); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4 };
        face([x0, 0, z1, x1, 0, z1, x1, h, z1, x0, h, z1], w / 9, h / 9); face([x1, 0, z0, x0, 0, z0, x0, h, z0, x1, h, z0], w / 9, h / 9);
        face([x1, 0, z1, x1, 0, z0, x1, h, z0, x1, h, z1], d / 9, h / 9); face([x0, 0, z0, x0, 0, z1, x0, h, z1, x0, h, z0], d / 9, h / 9);
        pos.push(x0, h, z1, x1, h, z1, x1, h, z0, x0, h, z0); uv.push(0, 0, .02, 0, .02, .02, 0, .02); for (let k = 0; k < 4; k++) cl.push(c.r * .5, c.g * .5, c.b * .5); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4 }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new T.Mesh(g, new T.MeshLambertMaterial({ map: tex, vertexColors: true, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .8 })); scene.add(m) };
    mk(groups.warm, winTex(.35, ['#ffcf7a', '#ffb050', '#ffe0a0'])); mk(groups.cold, winTex(.45, ['#bfe0ff', '#fff4d0', '#9ad0ff'])); mk(groups.neon, winTex(.55, ['#ff70d0', '#70f0ff', '#fff4d0', '#ffd070']));
    // bordes: agua al sur, muros invisibles
    W.solids.push({ x0: -9999, z0: -9999, x1: 9999, z1: -EDGE }, { x0: -9999, z0: EDGE, x1: 9999, z1: 9999 }, { x0: -9999, z0: -9999, x1: -EDGE, z1: 9999 }, { x0: EDGE, z0: -9999, x1: 9999, z1: 9999 });
    // carteles de neón
    const neon = [['HOTEL', -2, -3, '#ff4fd0'], ['CASINO', -1, -2, '#ffd23f'], ['BAR LA NOCHE', -1, -1, '#4ff0ff'], ['MOTEL', -3, 2, '#ff5a5a'], ['GALPÓN 9', 1, 2, '#ff9a2a'], ['TALLER DEL TANO', -1, 1, '#5fff8a'], ['AUTOS PREMIUM', -2, -2, '#9ad0ff'], ['FARMACIA', -4, 0, '#5fff8a'], ['PIZZA', -3, 3, '#ff9a2a'], ['DISCO', 0, -2, '#c070ff']];
    for (const [t, i, j, c] of neon) { const s = W.textSprite(t, { color: c, glow: c, size: 1.2, bg: 'rgba(0,0,0,0)' }); s.position.set((i + .5) * CELL + 26, 16, (j + .5) * CELL + 30); scene.add(s) } }

  function addPark(cx, cz, inner, plaza) { const g = new T.Mesh(new T.PlaneGeometry(inner + 6, inner + 6), new T.MeshLambertMaterial({ color: plaza ? 0x3a3a44 : 0x1a3a1e })); g.rotation.x = -Math.PI / 2; g.position.set(cx, .03, cz); scene.add(g);
    if (plaza) { const f = new T.Mesh(new T.CylinderGeometry(5, 6, 1.2, 12), new T.MeshLambertMaterial({ color: 0x8a8a90 })); f.position.set(cx, .6, cz); scene.add(f); const w = new T.Mesh(new T.CylinderGeometry(4.4, 4.4, .2, 12), new T.MeshBasicMaterial({ color: 0x2a7aff })); w.position.set(cx, 1.25, cz); scene.add(w); W.solids.push({ x0: cx - 6, z0: cz - 6, x1: cx + 6, z1: cz + 6 }); return }
    for (let k = 0; k < 14; k++) { const x = cx + srr(-inner / 2 + 4, inner / 2 - 4), z = cz + srr(-inner / 2 + 4, inner / 2 - 4); addTree(x, z); W.solids.push({ x0: x - .8, z0: z - .8, x1: x + .8, z1: z + .8 }) } }
  const trunkG = new T.CylinderGeometry(.35, .5, 3, 6), leafG = new T.ConeGeometry(2.6, 6, 7), trunkM = new T.MeshLambertMaterial({ color: 0x3a2a1a }), leafM = new T.MeshLambertMaterial({ color: 0x1e4a26 });
  function addTree(x, z) { const t = new T.Mesh(trunkG, trunkM); t.position.set(x, 1.5, z); scene.add(t); const l = new T.Mesh(leafG, leafM); l.position.set(x, 5.5, z); scene.add(l) }
  function addHedge(cx, cz, inner) { const m = new T.Mesh(new T.BoxGeometry(inner + 4, 1.4, inner + 4), new T.MeshLambertMaterial({ color: 0x1a3a1e })); m.position.set(cx, .7, cz); scene.add(m) }

  // ---------- faroles: postes + luz falsa (sin luces reales: rápido) ----------
  function buildLamps() { const pts = [], pools = [];
    for (let i = -HALF; i <= HALF; i++) for (let j = -HALF; j <= HALF; j++) { const x = i * CELL, z = j * CELL; for (const [a, b] of [[1, 1], [-1, -1]]) { const px = x + a * (ROADW / 2 + 1.5), pz = z + b * (ROADW / 2 + 1.5); pts.push([px, pz]) }
      for (const off of [-30, 30]) { pts.push([x + ROADW / 2 + 1.5, z + off]); pts.push([x + off, z - ROADW / 2 - 1.5]) } }
    const pole = new T.InstancedMesh(new T.BoxGeometry(.3, 7, .3), new T.MeshLambertMaterial({ color: 0x2a2a30 }), pts.length), m4 = new T.Matrix4();
    pts.forEach(([x, z], k) => { m4.makeTranslation(x, 3.5, z); pole.setMatrixAt(k, m4) }); scene.add(pole);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts.flatMap(([x, z]) => [x, 7.2, z]), 3));
    scene.add(new T.Points(g, new T.PointsMaterial({ map: W.glowTex, color: 0xffd8a0, size: 5, transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
    const pool = new T.InstancedMesh(new T.PlaneGeometry(14, 14), new T.MeshBasicMaterial({ map: W.glowTex, color: 0x8a6a3a, transparent: true, depthWrite: false, blending: T.AdditiveBlending }), pts.length);
    pts.forEach(([x, z], k) => { m4.makeRotationX(-Math.PI / 2); m4.setPosition(x, .06, z); pool.setMatrixAt(k, m4) }); scene.add(pool) }

  function buildWater() { const w = new T.Mesh(new T.PlaneGeometry(1400, 300), new T.MeshLambertMaterial({ color: 0x0a1a3a, emissive: 0x06102a })); w.rotation.x = -Math.PI / 2; w.position.set(0, -.3, EDGE + 150); scene.add(w); W.water = w;
    for (let k = 0; k < 8; k++) { const c = new T.Mesh(new T.BoxGeometry(12, 5, 5), new T.MeshLambertMaterial({ color: [0xa03a2a, 0x2a6aa0, 0x3a8a3a, 0xc08a2a][k % 4] })); c.position.set(80 + (k % 4) * 14, 2.5 + Math.floor(k / 4) * 5, EDGE - 10); scene.add(c) } }

  // ---------- carteles de texto ----------
  W.textSprite = (txt, o = {}) => { const c = document.createElement('canvas'), g = c.getContext('2d'), fs = 64; g.font = `900 ${fs}px system-ui,sans-serif`; const w = Math.ceil(g.measureText(txt).width) + 40; c.width = w; c.height = 96;
    g.font = `900 ${fs}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (o.bg && o.bg !== 'rgba(0,0,0,0)') { g.fillStyle = o.bg; g.fillRect(0, 0, w, 96) }
    if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = 24 } g.fillStyle = o.color || '#fff'; g.fillText(txt, w / 2, 50); g.fillText(txt, w / 2, 50);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, fog: !o.nofog })); const k = (o.size || 1) * .05; s.scale.set(w * k, 96 * k, 1); return s };

  // ---------- autos ----------
  const wheelG = new T.CylinderGeometry(.42, .42, .32, 10); wheelG.rotateZ(Math.PI / 2); const wheelM = new T.MeshLambertMaterial({ color: 0x111111 });
  const hlM = new T.MeshBasicMaterial({ color: 0xfff4d0 }), tlM = new T.MeshBasicMaterial({ color: 0xff2020 }), glassM = new T.MeshLambertMaterial({ color: 0x14202e, emissive: 0x050810 });
  W.carMesh = (spec, color) => { const g = new T.Group(), L = spec.L || 4.2, Wd = spec.Wd || 1.9, H = spec.H || .7, cab = spec.cab || .6, bm = new T.MeshLambertMaterial({ color });
    const body = new T.Mesh(new T.BoxGeometry(Wd, H, L), bm); body.position.y = .45 + H / 2; g.add(body);
    const c = new T.Mesh(new T.BoxGeometry(Wd * .86, cab, L * (spec.cabL || .48)), glassM); c.position.set(0, .45 + H + cab / 2, -L * (spec.cabZ || .02)); g.add(c);
    const roof = new T.Mesh(new T.BoxGeometry(Wd * .8, .08, L * (spec.cabL || .48) * .9), bm); roof.position.set(0, .45 + H + cab + .04, -L * (spec.cabZ || .02)); g.add(roof);
    if (spec.spoiler) { const s = new T.Mesh(new T.BoxGeometry(Wd, .08, .5), new T.MeshLambertMaterial({ color: 0x111111 })); s.position.set(0, .45 + H + .45, -L / 2 + .3); g.add(s); [-.7, .7].forEach(x => { const p = new T.Mesh(new T.BoxGeometry(.08, .4, .08), s.material); p.position.set(x, .45 + H + .22, -L / 2 + .3); g.add(p) }) }
    const wheels = []; [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => { const w = new T.Mesh(wheelG, wheelM); w.position.set(a * (Wd / 2 - .05), .42, b * (L / 2 - .8)); g.add(w); wheels.push(w) });
    [-1, 1].forEach(a => { const h = new T.Mesh(new T.BoxGeometry(.4, .18, .05), hlM); h.position.set(a * (Wd / 2 - .35), .45 + H * .6, L / 2 + .01); g.add(h); const t = new T.Mesh(new T.BoxGeometry(.45, .16, .05), tlM); t.position.set(a * (Wd / 2 - .3), .45 + H * .6, -L / 2 - .01); g.add(t) });
    // luz falsa de faros en el piso
    const beam = new T.Mesh(new T.PlaneGeometry(6, 12), new T.MeshBasicMaterial({ map: W.glowTex, color: 0x6a6040, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); beam.rotation.x = -Math.PI / 2; beam.position.set(0, .08, L / 2 + 6); g.add(beam);
    g.userData = { wheels, body: bm }; return g };
  W.policeMesh = () => { const g = W.carMesh({ L: 4.4 }, 0xf0f0f0), bar = new T.Group(), r = new T.Mesh(new T.BoxGeometry(.5, .2, .3), new T.MeshBasicMaterial({ color: 0xff2020 })), b = new T.Mesh(new T.BoxGeometry(.5, .2, .3), new T.MeshBasicMaterial({ color: 0x2050ff }));
    r.position.x = -.3; b.position.x = .3; bar.add(r, b); bar.position.y = 1.95; g.add(bar); const stripe = new T.Mesh(new T.BoxGeometry(1.95, .25, 4.45), new T.MeshLambertMaterial({ color: 0x1a3aa0 })); stripe.position.y = .95; g.add(stripe); g.userData.siren = [r, b]; return g };

  // ---------- personas ----------
  const skin = [0xf0c8a0, 0xc89070, 0x8a5a3a, 0xe0b090];
  W.personMesh = (shirt, o = {}) => { const g = new T.Group(), m = c => new T.MeshLambertMaterial({ color: c });
    const legs = new T.Mesh(new T.BoxGeometry(.6, .9, .35), m(o.pants || 0x1a2030)); legs.position.y = .45; g.add(legs);
    const body = new T.Mesh(new T.BoxGeometry(.75, .85, .42), m(shirt)); body.position.y = 1.32; g.add(body);
    const head = new T.Mesh(new T.BoxGeometry(.5, .5, .5), m(o.skin || skin[Math.floor(Math.random() * 4)])); head.position.y = 2.0; g.add(head);
    if (o.cap) { const c = new T.Mesh(new T.BoxGeometry(.55, .15, .6), m(o.cap)); c.position.set(0, 2.3, .05); g.add(c) }
    const aL = new T.Mesh(new T.BoxGeometry(.22, .8, .25), m(shirt)); aL.position.set(-.5, 1.3, 0); g.add(aL); const aR = aL.clone(); aR.position.x = .5; g.add(aR);
    g.userData = { aL, aR, legs }; return g };

  // ---------- colisiones ----------
  W.collide = (x, z, r) => { let hit = null; for (const s of W.solids) { if (x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1) { const dl = x + r - s.x0, dr = s.x1 - (x - r), dt = z + r - s.z0, db = s.z1 - (z - r), m = Math.min(dl, dr, dt, db);
      if (m === dl) { x = s.x0 - r; hit = [-1, 0] } else if (m === dr) { x = s.x1 + r; hit = [1, 0] } else if (m === dt) { z = s.z0 - r; hit = [0, -1] } else { z = s.z1 + r; hit = [0, 1] } } } return { x, z, hit } };
  // calle más cercana (para tráfico y para ubicar cosas en la calle)
  W.snapRoad = (x, z) => { const ix = Math.round(x / CELL) * CELL, iz = Math.round(z / CELL) * CELL; return Math.abs(x - ix) < Math.abs(z - iz) ? [ix, z] : [x, iz] };
  W.node = (i, j) => [i * CELL, j * CELL];

  // ---------- tráfico ----------
  const traffic = []; W.traffic = traffic;
  const TCOL = [0x8a8a90, 0x2a4a8a, 0x8a2a2a, 0xe0e0e0, 0x1a1a1a, 0x3a6a3a, 0xc0a040];
  W.spawnTraffic = n => { for (let k = 0; k < n; k++) { const g = W.carMesh({ L: rnd(3.8, 4.6) }, TCOL[k % TCOL.length]); scene.add(g);
      const i = Math.floor(rnd(-HALF, HALF + 1)), j = Math.floor(rnd(-HALF, HALF + 1)), dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], d = dirs[k % 4];
      traffic.push({ g, i, j, d, t: Math.random(), v: rnd(9, 15), x: 0, z: 0, h: 0, stop: 0 }) } };
  W.updateTraffic = (dt, px, pz, pr) => { for (const c of traffic) { const [ax, az] = W.node(c.i, c.j), bi = c.i + c.d[0], bj = c.j + c.d[1];
      if (Math.abs(bi) > HALF || Math.abs(bj) > HALF) { c.d = [-c.d[0], -c.d[1]]; continue }
      const [bx, bz] = W.node(bi, bj), lane = 4.5, nx = -c.d[1], nz = c.d[0];
      let tx = ax + (bx - ax) * c.t - nx * lane, tz = az + (bz - az) * c.t - nz * lane;
      const ahead = hyp(px - (tx + c.d[0] * 6), pz - (tz + c.d[1] * 6)) < 6; const sp = ahead ? 0 : c.v;
      c.t += sp * dt / CELL; if (c.t >= 1) { c.i = bi; c.j = bj; c.t = 0; const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => !(d[0] === -c.d[0] && d[1] === -c.d[1]) && Math.abs(c.i + d[0]) <= HALF && Math.abs(c.j + d[1]) <= HALF); c.d = opts[Math.floor(Math.random() * opts.length)] || [-c.d[0], -c.d[1]] }
      c.x = tx; c.z = tz; const th = Math.atan2(c.d[0], c.d[1]); let dh = th - c.h; while (dh > Math.PI) dh -= 6.2832; while (dh < -Math.PI) dh += 6.2832; c.h += clamp(dh, -dt * 5, dt * 5);
      c.g.position.set(c.x, 0, c.z); c.g.rotation.y = c.h; c.g.visible = hyp(c.x - px, c.z - pz) < 260 } };

  // peatones (decorado)
  const peds = []; W.spawnPeds = n => { for (let k = 0; k < n; k++) { const g = W.personMesh([0x8a3a3a, 0x3a5a8a, 0x5a8a3a, 0x8a7a3a, 0x6a3a8a][k % 5]); scene.add(g);
      const i = Math.floor(rnd(-HALF, HALF)), j = Math.floor(rnd(-HALF, HALF)), ax = Math.random() < .5; peds.push({ g, i, j, ax, t: Math.random(), v: rnd(.8, 1.4) * (Math.random() < .5 ? 1 : -1) }) } };
  W.updatePeds = (dt, px, pz) => { const tt = clock.elapsedTime, len = CELL - 36; for (const p of peds) { p.t += p.v * dt / len; if (p.t > 1 || p.t < 0) { p.v = -p.v; p.t = clamp(p.t, 0, 1) }
      const x = p.ax ? p.i * CELL + ROADW / 2 + 2.5 : p.i * CELL + 18 + p.t * len, z = p.ax ? p.j * CELL + 18 + p.t * len : p.j * CELL + ROADW / 2 + 2.5;
      p.g.position.set(x, 0, z); p.g.rotation.y = p.ax ? (p.v > 0 ? 0 : Math.PI) : (p.v > 0 ? Math.PI / 2 : -Math.PI / 2); const s = Math.sin(tt * 8 + p.i * 3 + p.j) * .5; p.g.userData.aL.rotation.x = s; p.g.userData.aR.rotation.x = -s; p.g.visible = hyp(x - px, z - pz) < 140 } };

  // ---------- marcadores (círculos de misión, checkpoints) ----------
  W.marker = (x, z, color, label) => { const g = new T.Group(); const ring = new T.Mesh(new T.TorusGeometry(3, .18, 6, 28), new T.MeshBasicMaterial({ color })); ring.rotation.x = Math.PI / 2; ring.position.y = .2; g.add(ring);
    const beam = new T.Mesh(new T.CylinderGeometry(2.6, 2.6, 40, 16, 1, true), new T.MeshBasicMaterial({ color, transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); beam.position.y = 20; g.add(beam); g.userData.beam = beam;
    if (label) { const s = W.textSprite(label, { color: '#fff', glow: '#' + new T.Color(color).getHexString(), size: .9 }); s.position.y = 6; g.add(s) } g.position.set(x, 0, z); scene.add(g); g.userData.ring = ring; return g };
  W.gate = (x, z, h, color) => { const g = new T.Group(), m = new T.MeshBasicMaterial({ color, transparent: true, opacity: .85 }); [-1, 1].forEach(a => { const p = new T.Mesh(new T.BoxGeometry(.6, 7, .6), m); p.position.set(a * 11, 3.5, 0); g.add(p) }); const t = new T.Mesh(new T.BoxGeometry(22.6, .6, .6), m); t.position.y = 7; g.add(t); g.position.set(x, 0, z); g.rotation.y = h; scene.add(g); return g };

  // ---------- partículas (humo, chispas) ----------
  const parts = []; const pg = new T.BoxGeometry(.5, .5, .5);
  W.puff = (x, y, z, color, n = 1, sp = 2, life = .8, size = 1) => { for (let k = 0; k < n; k++) { if (parts.length > 160) break; const m = new T.Mesh(pg, new T.MeshBasicMaterial({ color, transparent: true, opacity: .7, depthWrite: false })); m.position.set(x, y, z); m.scale.setScalar(size); scene.add(m); parts.push({ m, vx: rnd(-sp, sp), vy: rnd(.3, sp), vz: rnd(-sp, sp), t: life, life }) } };
  W.updateParts = dt => { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t -= dt; p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.m.scale.multiplyScalar(1 + dt * 1.5); p.m.material.opacity = Math.max(0, p.t / p.life) * .7; if (p.t <= 0) { scene.remove(p.m); p.m.material.dispose(); parts.splice(i, 1) } } };
  W.time = () => clock.elapsedTime; W.dt = () => Math.min(.05, clock.getDelta());
})();
