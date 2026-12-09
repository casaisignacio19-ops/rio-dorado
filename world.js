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
    W.amb = new T.AmbientLight(0x6a78b0, .95); scene.add(W.amb); W.hemi = new T.HemisphereLight(0x8a9ad0, 0x20202a, .7); scene.add(W.hemi);
    W.sun = new T.DirectionalLight(0x9ab0ff, .35); W.sun.position.set(-100, 200, -60); scene.add(W.sun); W.renderer = renderer;
    W.quality = quality; buildSky(); buildGround(); buildCity(); buildLamps(); buildWater();
    return { scene, camera, renderer } };
  W.scene = () => scene; W.camera = () => camera;
  W.render = () => renderer.render(scene, camera);

  // ---------- texturas por código ----------
  function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping } t.anisotropy = 4; return t }
  // dos texturas con el mismo dibujo: de día (paredes claras, vidrios oscuros) y de noche (solo ventanas prendidas)
  const winTex = (lit, col) => { const on = [], cs = []; for (let k = 0; k < 16; k++) { on.push(Math.random() < lit); cs.push(col[Math.floor(Math.random() * col.length)]) }
    const day = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#c8c4bc'; g.fillRect(0, 0, w, h); g.fillStyle = '#b0aca4'; for (let j = 0; j < 4; j++) g.fillRect(0, 14 + j * 16, w, 2); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = on[i * 4 + j] ? '#5a6a7a' : '#3a4a5c'; g.fillRect(3 + i * 16, 4 + j * 16, 9, 8); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(3 + i * 16, 4 + j * 16, 3, 8) } g.fillStyle = '#555'; g.fillRect(0, 0, 3, 3) }, true);
    const emi = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = on[i * 4 + j] ? cs[i * 4 + j] : '#06080c'; g.fillRect(3 + i * 16, 4 + j * 16, 9, 8) } }, true);
    return { day, emi } };
  W.glowTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64) });

  function buildSky() { const sg = new T.BufferGeometry(), p = [];
    for (let i = 0; i < 900; i++) { const a = Math.random() * 6.28, e = Math.random() * 1.4 + .1, r = 700; p.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r) }
    sg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const st = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true })); scene.add(st); W.stars = st;
    const moon = new T.Sprite(new T.SpriteMaterial({ map: W.glowTex, color: 0xdfe8ff, fog: false, transparent: true })); moon.scale.set(90, 90, 1); moon.position.set(-300, 380, -500); scene.add(moon); W.moonGlow = moon;
    const m2 = new T.Mesh(new T.CircleGeometry(16, 24), new T.MeshBasicMaterial({ color: 0xf4f6ff, fog: false, transparent: true })); m2.position.copy(moon.position); m2.lookAt(0, 0, 0); scene.add(m2); W.moon = m2 }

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
    W.groundMat = W.quality === 'ahorro' ? new T.MeshLambertMaterial({ map: tex }) : new T.MeshPhongMaterial({ map: tex, shininess: 8, specular: 0x111111 }); const gm = new T.Mesh(new T.PlaneGeometry(size, size), W.groundMat); gm.rotation.x = -Math.PI / 2; scene.add(gm);
    const far = new T.Mesh(new T.PlaneGeometry(3000, 3000), new T.MeshLambertMaterial({ color: 0x0e1410 })); far.rotation.x = -Math.PI / 2; far.position.y = -.05; scene.add(far) }

  // ---------- edificios (una sola geometría unida: rápido en celu) ----------
  W.solids = []; // {x0,z0,x1,z1}
  const blocks = []; // {cx,cz,d,kind}
  W.blocks = blocks;
  function buildCity() {
    const groups = { warm: [], cold: [], neon: [] }, col = new T.Color();
    W.bldgs = []; const pushBox = (arr, x, z, w, d, h, c) => { const o = { x, z, w, d, h, c, blk: blocks[blocks.length - 1] }; arr.push(o); W.bldgs.push(o) };
    const special = { '-2,1': 'home', '-1,1': 'taller', '1,2': 'galpon', '-2,-2': 'conce', '2,1': 'park', '-3,-1': 'park', '1,-3': 'park', '0,0': 'plaza', '-1,-1': 'bar', '2,0': 'gas', '-4,-3': 'gas', '-3,-2': 'parking', '-3,2': 'super', '3,-4': 'mansion' };
    for (let i = -HALF; i < HALF; i++) for (let j = -HALF; j < HALF; j++) {
      const cx = (i + .5) * CELL, cz = (j + .5) * CELL, d = W.district(cx, cz), key = i + ',' + j, kind = special[key] || 'normal'; blocks.push({ cx, cz, d, kind, i, j });
      const inner = BLK - 8, x0 = cx - inner / 2, z0 = cz - inner / 2;
      if (kind === 'park' || kind === 'plaza') { addPark(cx, cz, inner, kind === 'plaza'); continue } if (kind === 'gas' || kind === 'parking') continue;
      if (kind === 'mansion') { addMansion(cx, cz, inner); continue }
      if (kind === 'super') { col.setHSL(.58, .1, .7); pushBox(groups.cold, cx, cz, inner, inner, 9, col.clone()); continue }
      if (kind !== 'gas' && kind !== 'parking') W.solids.push({ x0: cx - BLK / 2 + 4, z0: cz - BLK / 2 + 4, x1: cx + BLK / 2 - 4, z1: cz + BLK / 2 - 4, b: blocks[blocks.length - 1] });
      if (d === 'centro') { const n = 2; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const w = inner / n - 3, h = srr(28, 95) * (kind === 'conce' ? .4 : 1); col.setHSL(srr(.55, .62), srr(.12, .25), srr(.38, .58)); pushBox(srnd() < .5 ? groups.cold : groups.neon, x0 + (a + .5) * inner / n, z0 + (b + .5) * inner / n, w, w, h, col.clone()) } }
      else if (d === 'sur') { const n = 3; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { if (a === 1 && b === 1) continue; const w = inner / n - 2, h = srr(7, 20); col.setHSL(srr(.0, .12), srr(.3, .5), srr(.4, .6)); pushBox(groups.warm, x0 + (a + .5) * inner / n, z0 + (b + .5) * inner / n, w, w, h, col.clone()) } }
      else if (d === 'puerto') { for (let a = 0; a < 2; a++) { const w = inner - 4, dd = inner / 2 - 4, h = srr(8, 14); col.setHSL(srr(.48, .58), .18, srr(.36, .5)); pushBox(groups.cold, cx, z0 + (a + .5) * inner / 2, w, dd, h, col.clone()) } }
      else { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const w = inner / 2 - 10, h = srr(6, 11); col.setHSL(srr(.08, .14), .25, srr(.72, .86)); pushBox(groups.warm, x0 + (a + .5) * inner / 2, z0 + (b + .5) * inner / 2, w, w, h, col.clone()) } addHedge(cx, cz, inner - 4) }
    }
    const mk = (arr, tx) => { if (!arr.length) return; const pos = [], uv = [], cl = [], idx = []; let v = 0;
      for (const b of arr) { const { x, z, w, d, h, c } = b, x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
        const face = (p, uw, uh) => { pos.push(...p); uv.push(0, 0, uw, 0, uw, uh, 0, uh); for (let k = 0; k < 4; k++) cl.push(c.r, c.g, c.b); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4 };
        face([x0, 0, z1, x1, 0, z1, x1, h, z1, x0, h, z1], w / 9, h / 9); face([x1, 0, z0, x0, 0, z0, x0, h, z0, x1, h, z0], w / 9, h / 9);
        face([x1, 0, z1, x1, 0, z0, x1, h, z0, x1, h, z1], d / 9, h / 9); face([x0, 0, z0, x0, 0, z1, x0, h, z1, x0, h, z0], d / 9, h / 9);
        pos.push(x0, h, z1, x1, h, z1, x1, h, z0, x0, h, z0); uv.push(0, 0, .02, 0, .02, .02, 0, .02); for (let k = 0; k < 4; k++) cl.push(c.r * .5, c.g * .5, c.b * .5); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4 }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.setIndex(idx); g.computeVertexNormals();
      const mat = new T.MeshLambertMaterial({ map: tx.day, vertexColors: true, emissive: 0xffffff, emissiveMap: tx.emi, emissiveIntensity: .8 }); W.bldMats.push(mat); const m = new T.Mesh(g, mat); scene.add(m) };
    W.bldMats = [];
    mk(groups.warm, winTex(.35, ['#ffcf7a', '#ffb050', '#ffe0a0'])); mk(groups.cold, winTex(.45, ['#bfe0ff', '#fff4d0', '#9ad0ff'])); mk(groups.neon, winTex(.55, ['#ff70d0', '#70f0ff', '#fff4d0', '#ffd070']));
    // bordes: agua al sur, muros invisibles
    // carteles de neón
    const neon = [['HOTEL', -2, -3, '#ff4fd0'], ['CASINO', -1, -2, '#ffd23f'], ['BAR LA NOCHE', -1, -1, '#4ff0ff'], ['MOTEL', -3, 2, '#ff5a5a'], ['GALPÓN 9', 1, 2, '#ff9a2a'], ['TALLER DEL TANO', -1, 1, '#5fff8a'], ['AUTOS PREMIUM', -2, -2, '#9ad0ff'], ['FARMACIA', -4, 0, '#5fff8a'], ['PIZZA', -3, 3, '#ff9a2a'], ['DISCO', 0, -2, '#c070ff']];
    for (const [t, i, j, c] of neon) { const s = W.textSprite(t, { color: c, glow: c, size: 1.2, bg: 'rgba(0,0,0,0)' }); s.position.set((i + .5) * CELL + 26, 16, (j + .5) * CELL + 30); scene.add(s) } }

  // la mansión de Las Lomas (Acto 2): muro, jardín, pileta y casa grande. Se entra por el portón oeste.
  function addMansion(cx, cz, inner) { const P = [], B = new T.BoxGeometry(1, 1, 1), m = VM.mx, h = inner / 2 + 3, box = (x, y, z, w, hh, d, c) => P.push({ geo: B, m: m(cx + x, y, cz + z, 0, 0, 0, w, hh, d), c });
    box(0, .02, 0, inner + 6, .04, inner + 6, 0x2a5a2a); // pasto
    for (const s of [-1, 1]) { box(0, 1.3, s * h, inner + 6, 2.6, .5, 0xa8a090); box(-h, 1.3, s * (h + 4) / 2, .5, 2.6, h - 4, 0xa8a090) } box(h, 1.3, 0, .5, 2.6, inner + 6, 0xa8a090);
    box(-h, 2.75, 0, .3, .3, 8, 0x2a2a2a); box(-h, 1.3, -4.6, 1.2, 3.4, 1.2, 0xe8e0d0); box(-h, 1.3, 4.6, 1.2, 3.4, 1.2, 0xe8e0d0); // portón
    box(-h / 2 + 2, .03, 0, h - 4, .05, 6, 0x9a9488); // camino
    box(6, 4, 0, 30, 8, 26, 0xd0cabe); box(8, 10.5, 0, 22, 5, 20, 0xc4beb2); box(6, 8.15, 0, 31, .3, 27, 0x5a5a60); box(8, 13.15, 0, 23, .3, 21, 0x5a5a60);
    for (let k = -2; k <= 2; k++) box(-9.4, 3.6, k * 3, .7, 7.2, .7, 0xffffff);
    for (const y of [2.4, 5.6, 10.5]) for (let k = -5; k <= 5; k++) { box(-9.05, y, k * 2.2, .1, 1.5, 1.2, 0xffd88a) }
    box(6, .1, -h + 7, 16, .2, 7, 0x2a9ad8); box(6, .05, -h + 7, 17.5, .1, 8.5, 0xcfc8b8);
    const mesh = new T.Mesh(VM.merge(P), new T.MeshLambertMaterial({ vertexColors: true })); scene.add(mesh);
    const glow = new T.Mesh(new T.PlaneGeometry(16, 7), new T.MeshBasicMaterial({ color: 0x40c0ff, transparent: true, opacity: .35 })); glow.rotation.x = -Math.PI / 2; glow.position.set(cx + 6, .22, cz - h + 7); scene.add(glow);
    for (const s of [-1, 1]) { const l = new T.Mesh(new T.SphereGeometry(.35, 8, 6), new T.MeshBasicMaterial({ color: 0xfff0c0 })); l.position.set(cx - h, 3.3, cz + s * 4.6); scene.add(l) }
    // sólidos: muro (con hueco en el portón) y la casa
    const t = .6; W.solids.push({ x0: cx - h - t, z0: cz - h - t, x1: cx + h + t, z1: cz - h + t }, { x0: cx - h - t, z0: cz + h - t, x1: cx + h + t, z1: cz + h + t }, { x0: cx + h - t, z0: cz - h, x1: cx + h + t, z1: cz + h }, { x0: cx - h - t, z0: cz - h, x1: cx - h + t, z1: cz - 4 }, { x0: cx - h - t, z0: cz + 4, x1: cx - h + t, z1: cz + h }, { x0: cx + 6 - 15.5, z0: cz - 13.5, x1: cx + 6 + 15.5, z1: cz + 13.5 });
    W.mansion = { x: cx - h - 6, z: cz, door: [cx - 10.5, cz] } }
  function addPark(cx, cz, inner, plaza) { const g = new T.Mesh(new T.PlaneGeometry(inner + 6, inner + 6), new T.MeshLambertMaterial({ color: plaza ? 0x3a3a44 : 0x1a3a1e })); g.rotation.x = -Math.PI / 2; g.position.set(cx, .03, cz); scene.add(g);
    if (plaza) { const f = new T.Mesh(new T.CylinderGeometry(5, 6, 1.2, 12), new T.MeshLambertMaterial({ color: 0x8a8a90 })); f.position.set(cx, .6, cz); scene.add(f); const w = new T.Mesh(new T.CylinderGeometry(4.4, 4.4, .2, 12), new T.MeshBasicMaterial({ color: 0x2a7aff })); w.position.set(cx, 1.25, cz); scene.add(w); W.solids.push({ x0: cx - 6, z0: cz - 6, x1: cx + 6, z1: cz + 6 }); return }
    for (let k = 0; k < 14; k++) { const x = cx + srr(-inner / 2 + 4, inner / 2 - 4), z = cz + srr(-inner / 2 + 4, inner / 2 - 4); addTree(x, z); W.solids.push({ x0: x - .8, z0: z - .8, x1: x + .8, z1: z + .8 }) } }
  const trunkG = new T.CylinderGeometry(.35, .5, 3, 6), leafG = new T.ConeGeometry(2.6, 6, 7), trunkM = new T.MeshLambertMaterial({ color: 0x3a2a1a }), leafM = new T.MeshLambertMaterial({ color: 0x1e4a26 });
  function addTree(x, z) { const t = new T.Mesh(trunkG, trunkM); t.position.set(x, 1.5, z); scene.add(t); const l = new T.Mesh(leafG, leafM); l.position.set(x, 5.5, z); scene.add(l) }
  function addHedge(cx, cz, inner) { const m = new T.Mesh(new T.BoxGeometry(inner + 4, 1.4, inner + 4), new T.MeshLambertMaterial({ color: 0x1a3a1e })); m.position.set(cx, .7, cz); scene.add(m) }

  // ---------- faroles: postes + luz falsa (sin luces reales: rápido) ----------
  function buildLamps() { const pts = [];
    for (let i = -HALF; i <= HALF; i++) for (let j = -HALF; j <= HALF; j++) { const x = i * CELL, z = j * CELL; for (const [a, b] of [[1, 1], [-1, -1]]) { const px = x + a * (ROADW / 2 + 1.5), pz = z + b * (ROADW / 2 + 1.5); pts.push([px, pz]) }
      for (const off of [-30, 30]) { pts.push([x + ROADW / 2 + 1.5, z + off]); pts.push([x + off, z - ROADW / 2 - 1.5]) } }
    const pole = new T.InstancedMesh(new T.BoxGeometry(.3, 7, .3), new T.MeshLambertMaterial({ color: 0x2a2a30 }), pts.length), m4 = new T.Matrix4();
    pts.forEach(([x, z], k) => { m4.makeTranslation(x, 3.5, z); pole.setMatrixAt(k, m4) }); scene.add(pole);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts.flatMap(([x, z]) => [x, 7.2, z]), 3));
    const lp = new T.Points(g, new T.PointsMaterial({ map: W.glowTex, color: 0xffd8a0, size: 5, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); scene.add(lp); W.lampGlow = lp.material;
    const pool = new T.InstancedMesh(new T.PlaneGeometry(14, 14), new T.MeshBasicMaterial({ map: W.glowTex, color: 0x8a6a3a, transparent: true, depthWrite: false, blending: T.AdditiveBlending }), pts.length);
    pts.forEach(([x, z], k) => { m4.makeRotationX(-Math.PI / 2); m4.setPosition(x, .06, z); pool.setMatrixAt(k, m4) }); scene.add(pool); W.lampPool = pool.material; W.lampPts = pts; for (const [x, z] of pts) W.solids.push({ x0: x - .25, z0: z - .25, x1: x + .25, z1: z + .25 }) }

  function buildWater() { const w = new T.Mesh(new T.PlaneGeometry(1400, 300), new T.MeshLambertMaterial({ color: 0x0a1a3a, emissive: 0x06102a })); w.rotation.x = -Math.PI / 2; w.position.set(0, -.3, EDGE + 150); scene.add(w); W.water = w;
    for (let k = 0; k < 8; k++) { const c = new T.Mesh(new T.BoxGeometry(12, 5, 5), new T.MeshLambertMaterial({ color: [0xa03a2a, 0x2a6aa0, 0x3a8a3a, 0xc08a2a][k % 4] })); c.position.set(80 + (k % 4) * 14, 2.5 + Math.floor(k / 4) * 5, EDGE - 10); scene.add(c) } }

  // ---------- carteles de texto ----------
  W.textSprite = (txt, o = {}) => { const c = document.createElement('canvas'), g = c.getContext('2d'), fs = 64; g.font = `900 ${fs}px system-ui,sans-serif`; const w = Math.ceil(g.measureText(txt).width) + 40; c.width = w; c.height = 96;
    g.font = `900 ${fs}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (o.bg && o.bg !== 'rgba(0,0,0,0)') { g.fillStyle = o.bg; g.fillRect(0, 0, w, 96) }
    if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = 24 } g.fillStyle = o.color || '#fff'; g.fillText(txt, w / 2, 50); g.fillText(txt, w / 2, 50);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, fog: !o.nofog })); const k = (o.size || 1) * .05; s.scale.set(w * k, 96 * k, 1); return s };

  // ---------- autos ----------
  // autos y personas: modelos detallados de models.js
  const beamM = new T.MeshBasicMaterial({ map: W.glowTex, color: 0x6a6040, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  W.carMesh = (type, color, o = {}) => { const g = VM.car(type, color, o); if (o.beam !== false) { const b = VM.BODY[type], bm = new T.Mesh(new T.PlaneGeometry(6, 13), beamM); bm.rotation.x = -Math.PI / 2; bm.position.set(0, .07, b.L / 2 + 6.5); g.add(bm); g.userData.beam = bm } return g };
  W.policeMesh = () => VM.car('sedan', 0xf2f2f2, { police: 1, rim: 0x333333 });
  W.personMesh = (shirt, o = {}) => VM.person(Object.assign({ shirt }, o));

  // ---------- colisiones ----------
  // grilla espacial: solo reviso los sólidos cercanos (rápido aunque haya cientos)
  const GS = 30, grid = new Map(); let gridN = -1;
  const gkey = (a, b) => a * 1000 + b;
  function rebuildGrid() { grid.clear(); for (const s of W.solids) { if (s.x1 - s.x0 > 2000 || s.z1 - s.z0 > 2000) continue; for (let a = Math.floor(s.x0 / GS); a <= Math.floor(s.x1 / GS); a++) for (let b = Math.floor(s.z0 / GS); b <= Math.floor(s.z1 / GS); b++) { const k = gkey(a, b); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s) } } gridN = W.solids.length }
  const big = [{ x0: -9999, z0: -9999, x1: 9999, z1: -EDGE }, { x0: -9999, z0: EDGE, x1: 9999, z1: 9999 }, { x0: -9999, z0: -9999, x1: -EDGE, z1: 9999 }, { x0: EDGE, z0: -9999, x1: 9999, z1: 9999 }];
  W.collide = (x, z, r) => { if (gridN !== W.solids.length) rebuildGrid(); let hit = null; const list = (grid.get(gkey(Math.floor(x / GS), Math.floor(z / GS))) || []).concat(x > 1500 && z > 1500 ? [] : big); const seen = new Set();
    for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { if (!a && !b) continue; const L = grid.get(gkey(Math.floor(x / GS) + a, Math.floor(z / GS) + b)); if (L) for (const s of L) list.push(s) }
    for (const s of list) { if (seen.has(s)) continue; seen.add(s); if (x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1) { const dl = x + r - s.x0, dr = s.x1 - (x - r), dt = z + r - s.z0, db = s.z1 - (z - r), m = Math.min(dl, dr, dt, db);
      if (m === dl) { x = s.x0 - r; hit = [-1, 0] } else if (m === dr) { x = s.x1 + r; hit = [1, 0] } else if (m === dt) { z = s.z0 - r; hit = [0, -1] } else { z = s.z1 + r; hit = [0, 1] } } } return { x, z, hit } };
  // calle más cercana (para tráfico y para ubicar cosas en la calle)
  W.snapRoad = (x, z) => { const ix = Math.round(x / CELL) * CELL, iz = Math.round(z / CELL) * CELL; return Math.abs(x - ix) < Math.abs(z - iz) ? [ix, z] : [x, iz] };
  W.node = (i, j) => [i * CELL, j * CELL];

  // ---------- tráfico ----------
  const traffic = []; W.traffic = traffic;
  const TCOL = [0x8a8a90, 0x2a4a8a, 0x8a2a2a, 0xe8e8e8, 0x1a1a1a, 0x3a6a3a, 0xc0a040, 0x5a3a2a, 0x9aa0a8], TTYPE = ['sedan', 'sedan', 'hatch', 'hatch', 'sedan', 'taxi', 'van', 'coupe', 'pickup', 'suv'];
  W.spawnTraffic = n => { for (let k = 0; k < n; k++) { const type = TTYPE[k % TTYPE.length], g = W.carMesh(type, type === 'taxi' ? 0xf2c21a : TCOL[k % TCOL.length], { beam: k % 2 === 0 }); scene.add(g);
      const i = Math.floor(rnd(-HALF, HALF + 1)), j = Math.floor(rnd(-HALF, HALF + 1)), dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], d = dirs[k % 4];
      traffic.push({ g, i, j, d, t: Math.random(), v: rnd(9, 14), sp: 0, x: 0, z: 0, h: 0, stop: 0, honk: 0 }) } };
  // semáforos: fase global (verde norte-sur / verde este-oeste)
  let lightT = 0; W.lightAt = (i, j) => Math.abs(i) < HALF && Math.abs(j) < HALF;
  W.lightState = axis => { const p = lightT % 22; const ns = p < 9 ? 'g' : p < 11 ? 'y' : 'r', ew = p < 11 ? 'r' : p < 20 ? 'g' : 'y'; return axis === 'ns' ? ns : ew };
  W.updateTraffic = (dt, px, pz, onFoot) => { lightT += dt; for (const c of traffic) { const [ax, az] = W.node(c.i, c.j), bi = c.i + c.d[0], bj = c.j + c.d[1];
      if (Math.abs(bi) > HALF || Math.abs(bj) > HALF) { c.d = [-c.d[0], -c.d[1]]; continue }
      const [bx, bz] = W.node(bi, bj), lane = 4.5, nx = -c.d[1], nz = c.d[0];
      const tx = ax + (bx - ax) * c.t - nx * lane, tz = az + (bz - az) * c.t - nz * lane;
      let want = c.v; const fx = tx + c.d[0] * 7, fz = tz + c.d[1] * 7;
      if (hyp(px - fx, pz - fz) < 5.5) { want = 0; c.honk += dt; if (c.honk > 2.2) { c.honk = -5; W.onHonk && W.onHonk(c) } } else c.honk = Math.max(0, c.honk - dt);
      if (onFoot && hyp(px - tx, pz - tz) < 5.5) want = 0; // un peatón al lado: frena (así lo podés robar)
      if (c.t > .72 && c.t < .84 && W.lightAt(bi, bj) && W.lightState(c.d[0] ? 'ew' : 'ns') !== 'g') want = 0;
      for (const o of traffic) { if (o === c || o.d[0] !== c.d[0] || o.d[1] !== c.d[1]) continue; const dx = o.x - tx, dz = o.z - tz, along = dx * c.d[0] + dz * c.d[1], side = Math.abs(dx * nx + dz * nz); if (along > 0 && along < 9 && side < 2) { want = Math.min(want, o.sp * .8) } }
      if (W.pedBlock && W.pedBlock(fx, fz)) want = 0;
      c.sp += clamp(want - c.sp, -dt * 14, dt * 4); c.t += c.sp * dt / CELL;
      if (c.t >= 1) { c.i = bi; c.j = bj; c.t = 0; const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => !(d[0] === -c.d[0] && d[1] === -c.d[1]) && Math.abs(c.i + d[0]) <= HALF && Math.abs(c.j + d[1]) <= HALF); c.d = opts[Math.floor(Math.random() * opts.length)] || [-c.d[0], -c.d[1]] }
      c.x = tx; c.z = tz; const th = Math.atan2(c.d[0], c.d[1]); let dh = th - c.h; while (dh > Math.PI) dh -= 6.2832; while (dh < -Math.PI) dh += 6.2832; c.h += clamp(dh, -dt * 5, dt * 5);
      const vis = hyp(c.x - px, c.z - pz) < 240; c.g.visible = vis; if (vis) { c.g.position.set(c.x, 0, c.z); c.g.rotation.y = c.h; for (const w of c.g.userData.wheels) w.w.rotation.x += c.sp * dt / .36 } } };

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
