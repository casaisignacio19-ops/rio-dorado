// Río Dorado 3D — mundo, personajes, cámara y controles
window.W = (function () {
  const T = THREE, PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, hyp = Math.hypot;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) };
  // ---------- ruido determinístico ----------
  function hash(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s) }
  function noise(x, z) { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
    return lerp(lerp(hash(xi, zi), hash(xi + 1, zi), u), lerp(hash(xi, zi + 1), hash(xi + 1, zi + 1), u), v) }
  const fbm = (x, z) => noise(x * .03, z * .03) * .6 + noise(x * .08, z * .08) * .3 + noise(x * .2, z * .2) * .1;
  // ---------- forma del mundo: isla principal + isla del volcán + isla nevada ----------
  const K = 1.35; // escala del mundo
  const MAIN = { x: 0, z: 0, k: 'main' }, CALD = { x: 330, z: 30, k: 'cald' }, SNOW = { x: -20, z: -330, k: 'snow' }, SAK = { x: -250, z: 225, k: 'sak' }, DES = { x: 330, z: -320, k: 'des' }, ISLES = [MAIN, CALD, SNOW, SAK, DES];
  const coastR = (isl, a) => isl === MAIN ? 160 + 12 * Math.sin(3 * a) + 8 * Math.sin(5 * a + 1) : (isl === SAK ? 80 : isl === DES ? 86 : 92) + 7 * Math.sin(4 * a + (isl === CALD ? 0 : isl === SNOW ? 2 : isl === DES ? 5 : 4)) + 4 * Math.sin(7 * a);
  const RIVER = [[-140, 90], [-100, 58], [-65, 30], [-32, 8], [0, -14], [28, -36], [55, -60], [80, -84], [102, -106], [125, -128]];
  const SECRET = { x: -126, z: -66 }, CAVE = { x: -88, z: -70, r: 26, ent: [-60, -42] }, MASSIF = { x: -95, z: -82, h: 34, r: 62 };
  const GARD = { x: -250, z: 225, r: 24 };
  const LAKES = [{ x: -150, z: 98, r: 9, lvl: 0, d: 2.2 }, { x: -96, z: -64, r: 9, lvl: 0, d: 2.4 }, { x: -250, z: 228, r: 12, lvl: 0, d: 2.4 }, { x: -20, z: -262, r: 11, lvl: 0, d: 2.4 }, { x: 330, z: -318, r: 11, lvl: 0, d: 2.4 }, { x: -128, z: -70, r: 5, lvl: 0, d: 1.8 }];
  const FLATS = [{ x: -38, z: 36, r: 16, h: 2.4 }, { x: 42, z: -6, r: 18, h: 2.6 }, { x: 265, z: 30, r: 13, h: 2.4 }, { x: -32, z: -250, r: 9, h: 2.2 }, { x: -230, z: 200, r: 10, h: 2.6 }];
  const HIGHLAKES = [{ x: -20, z: -330, r: 8, lvl: 29.5, d: 2.2, kind: 'ice' }, { x: 338, z: 30, r: 7, lvl: 12.3, d: 1.6, kind: 'lava' }];
  function riverInfo(x, z) { let best = 1e9, bt = 0, bi = 0;
    for (let i = 0; i < RIVER.length - 1; i++) { const [ax, az] = RIVER[i], [bx, bz] = RIVER[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
      const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), d = hyp(x - (ax + dx * t), z - (az + dz * t)); if (d < best) { best = d; bt = t; bi = i } }
    return { d: best, i: bi, t: bt } }
  function riverPt(i, t, off) { const [ax, az] = RIVER[i], [bx, bz] = RIVER[i + 1], dx = bx - ax, dz = bz - az, L = hyp(dx, dz); return [ax + dx * t + (-dz / L) * off, az + dz * t + (dx / L) * off] }
  const segDist = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L2, 0, 1); return hyp(x - (a[0] + dx * t), z - (a[1] + dz * t)) };
  function island(x, z) { for (const isl of ISLES) { const d = hyp(x - isl.x, z - isl.z); if (d < coastR(isl, Math.atan2(z - isl.z, x - isl.x)) + 30) return isl } return null }
  function Hd(x, z) {
    const isl = island(x, z); if (!isl) return -6;
    const d = hyp(x - isl.x, z - isl.z), R = coastR(isl, Math.atan2(z - isl.z, x - isl.x));
    let h = 2.2 + (fbm(x + 300, z + 300) - .5) * 3;
    if (isl === MAIN) {
      // macizo con la cueva de cristal adentro
      let dm = hyp(x - MASSIF.x, z - MASSIF.z); if (dm < MASSIF.r) h += MASSIF.h * Math.pow(1 - Math.pow(dm / MASSIF.r, 2), 2) * (.85 + .3 * fbm(x, z));
      // lomas de los depósitos
      h += 5 * Math.exp(-Math.pow(hyp(x + 125, z - 105) / 18, 2));
    } else if (isl === CALD) {
      const dv = hyp(x - 338, z - 30); if (dv < 72) h += 50 * Math.pow(1 - dv / 72, 1.3);
      if (dv < 17) h = lerp(13, h, sstep(14, 17, dv));
      const av = Math.atan2(z - 30, x - 338); if (Math.abs(Math.abs(av) - PI) < .2 && dv < 75) h = Math.min(h, lerp(13, 2.4, sstep(17, 52, dv)) + 1.2 * Math.abs(Math.abs(av) - PI) * 5);
    } else if (isl === DES) {
      h += 4 * Math.sin(x * .09 + z * .03) * Math.sin(z * .05) + 3 * fbm(x * 2, z * 2); const dd = hyp(x - DES.x, z - DES.z); if (dd < 22) h = lerp(2.2, h, sstep(14, 22, dd));
    } else if (isl === SAK) {
      const dg = hyp(x - GARD.x, z - GARD.z); h += 6 * Math.exp(-Math.pow((dg - 40) / 14, 2)) + 3 * fbm(x * 1.5, z * 1.5);
    } else {
      const ds = hyp(x - SNOW.x, z - SNOW.z); if (ds < 85) h += 52 * Math.pow(1 - Math.pow(ds / 85, 2), 1.5) * (.9 + .2 * fbm(x, z));
      if (ds < 15) h = lerp(31, h, sstep(12, 15, ds));
    }
    for (const f of FLATS) { const dd = hyp(x - f.x, z - f.z); if (dd < f.r + 10) h = lerp(f.h, h, sstep(f.r, f.r + 10, dd)) }
    if (isl === MAIN) {
      // paredes de roca alrededor de la cueva y de la caverna secreta (sin huecos salvo el túnel y el pasadizo)
      const dc = hyp(x - CAVE.x, z - CAVE.z), dsr0 = hyp(x - SECRET.x, z - SECRET.z), inTun = segDist(x, z, [CAVE.x, CAVE.z], CAVE.ent) < 8, inPas = segDist(x, z, [-104, -64], [SECRET.x, SECRET.z]) < 5;
      if (!inTun && !inPas) { h = Math.max(h, 2.2 + 24 * Math.exp(-Math.pow((dc - (CAVE.r + 5)) / 5, 2))); h = Math.max(h, 2.2 + 24 * Math.exp(-Math.pow((dsr0 - 15) / 4.5, 2))) }
      // cámara de la cueva y túnel de entrada
      if (dc < CAVE.r + 4) h = lerp(1.4, h, sstep(CAVE.r - 1, CAVE.r + 3, dc));
      const dt = segDist(x, z, [CAVE.x, CAVE.z], CAVE.ent); if (dt < 9) h = lerp(1.6, h, sstep(4.5, 9, dt));
      const dsr = hyp(x - SECRET.x, z - SECRET.z); if (dsr < 13) h = lerp(1.4, h, sstep(10, 12.5, dsr)); const dps = segDist(x, z, [-104, -64], [SECRET.x, SECRET.z]); if (dps < 5) h = lerp(1.5, h, sstep(2.5, 5, dps));
      const ri = riverInfo(x, z), w = 4.5 + ri.i * .5; if (ri.d < 16 + ri.i) h = lerp(-1.9, h, sstep(w, 15 + ri.i, ri.d));
    }
    for (const l of LAKES) { const dd = hyp(x - l.x, z - l.z); if (dd < l.r + 7) h = lerp(l.lvl - l.d * (1 - Math.pow(Math.min(1, dd / l.r), 2)) - .2, h, sstep(l.r * .7, l.r + 7, dd)) }
    for (const l of HIGHLAKES) { const dd = hyp(x - l.x, z - l.z); if (dd < l.r + 4) h = lerp(l.lvl - l.d * (1 - Math.pow(Math.min(1, dd / l.r), 2)) - .2, h, sstep(l.r * .75, l.r + 4, dd)) }
    // costa
    const sc = sstep(R - 8, R + 14, d); h = h * (1 - sc) - 6 * sc;
    return h;
  }
  const H = (x, z) => Hd(x / K, z / K);
  const waterAt = (x, z) => { x /= K; z /= K; for (const l of HIGHLAKES) if (hyp(x - l.x, z - l.z) < l.r + 1) return l.lvl; return 0 };
  const coastPt = (isl, a, off) => { const R = coastR(isl, a) + off; return [isl.x + Math.cos(a) * R, isl.z + Math.sin(a) * R] };
  // Zonas: dónde se cava (orilla) y dónde se sacude (agua)
  const ZPOS = {
    1: { dig: riverPt(2, .7, 12), pan: riverPt(2, .7, 2) }, 2: { dig: riverPt(0, .5, 12), pan: riverPt(0, .5, 2) }, 3: { dig: riverPt(4, .6, 19), pan: riverPt(4, .6, 2) },
    4: { dig: coastPt(MAIN, -.35, -10), pan: coastPt(MAIN, -.35, 3) }, 5: { dig: riverPt(7, .3, 22), pan: riverPt(7, .3, 2) },
    6: { dig: [-84, -74], pan: [-96, -64] }, 12: { dig: [344, -310], pan: [330, -318] }, 13: { dig: [-122, -60], pan: [-128, -70] }, 7: { dig: coastPt(CALD, PI, -12), pan: coastPt(CALD, PI, 3) }, 8: { dig: [-6, -258], pan: [-20, -262] },
    9: { dig: [-8, -326], pan: [-20, -330] }, 10: { dig: [326, 36], pan: [338, 30] }, 11: { dig: [-236, 222], pan: [-250, 228] }
  };
  for (const k in ZPOS) { ZPOS[k].dig = ZPOS[k].dig.map(v => v * K); ZPOS[k].pan = ZPOS[k].pan.map(v => v * K) }
  const VP = riverPt(5, .4, 0), VOID = { x: VP[0] * K, z: VP[1] * K };
  const DOCKS = { main: coastPt(MAIN, -.12, -3), cald: coastPt(CALD, PI - .35, -3), snow: coastPt(SNOW, PI / 2 - .3, -3), sak: coastPt(SAK, -.6, -3), des: coastPt(DES, PI - .5, -3) };
  const MAPC = { x: 60, z: -130 }, MAPW = 880; // límites del minimapa (coordenadas de diseño)
  // ---------- motor ----------
  let renderer, scene, camera, sun, hemi, skyU, waterM, waterTex, player, clock = 0;
  const solids = [], npcs = [], labels = [], decor = {};
  let LITE = false; // modo ahorro: materiales livianos y sin luces extra
  function mat(c, o = {}) { if (LITE) { const q = { color: c }; if (o.emissive != null) { q.emissive = o.emissive; q.emissiveIntensity = o.emissiveIntensity || 1 } if (o.transparent) { q.transparent = true; q.opacity = o.opacity } if (o.side) q.side = o.side; return new T.MeshLambertMaterial(q) }
    return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, flatShading: true }, o)) }
  const SM = o => { if (!LITE) return new T.MeshStandardMaterial(o); const q = {}; for (const k of ['color', 'emissive', 'emissiveIntensity', 'transparent', 'opacity', 'side', 'map', 'vertexColors', 'depthWrite']) if (o[k] !== undefined) q[k] = o[k]; return new T.MeshLambertMaterial(q) };
  const PL = (c, i, d, dec) => LITE ? new T.Object3D() : new T.PointLight(c, i, d, dec);
  const BOX = new T.BoxGeometry(1, 1, 1), CYL = new T.CylinderGeometry(1, 1, 1, 10), SPH = new T.SphereGeometry(1, 12, 8), CONE = new T.ConeGeometry(1, 1, 8), OCT = new T.OctahedronGeometry(1), ICO = new T.IcosahedronGeometry(1, 0);
  function wrapSprite(txt, o) { const words = txt.split(' '), lines = []; let cur = ''; for (const w of words) { if ((cur + ' ' + w).trim().length > 28 && cur) { lines.push(cur); cur = w } else cur = (cur + ' ' + w).trim() } if (cur) lines.push(cur);
    const c = document.createElement('canvas'), x = c.getContext('2d'), fs = 34, lh = 42; x.font = `bold ${fs}px Arial`; const w = Math.ceil(Math.max(...lines.map(l => x.measureText(l).width))) + 36, h = lines.length * lh + 24;
    c.width = w; c.height = h + 14; const g = c.getContext('2d'); g.fillStyle = o.bg; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, 18); g.fill(); g.beginPath(); g.moveTo(w / 2 - 12, h - 3); g.lineTo(w / 2 + 12, h - 3); g.lineTo(w / 2, h + 12); g.fill();
    g.font = `bold ${fs}px Arial`; g.fillStyle = o.color; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, w / 2, 14 + lh / 2 + i * lh));
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false, depthTest: false, transparent: true })); const k = .011; s.scale.set(w * k, c.height * k, 1); s.renderOrder = 6; s.center.set(.5, 0); return s }
  function textSprite(txt, o = {}) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), fs = 44; x.font = `bold ${fs}px Lilita One, Arial`; const w = Math.ceil(x.measureText(txt).width) + 40;
    c.width = w; c.height = 72; const g = c.getContext('2d'); g.font = `bold ${fs}px Lilita One, Arial`;
    if (o.bg !== false) { g.fillStyle = o.bg || 'rgba(10,14,30,.72)'; g.beginPath(); g.roundRect(2, 2, w - 4, 68, 18); g.fill() }
    g.fillStyle = o.color || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.55)'; g.strokeText(txt, w / 2, 38); g.fillText(txt, w / 2, 38);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false, transparent: true }));
    const k = (o.size || 1) * .018; s.scale.set(w * k, 72 * k, 1); s.userData.bw = w * k; s.userData.bh = 72 * k; allLabels.push(s); s.renderOrder = 5; return s }
  let afkT = 0; const allLabels = [], _lv = new T.Vector3();
  // ---------- personajes estilo bloque ----------
  function blocky(o) {
    const g = new T.Group(), sk = mat(o.skin || 0xf2c49a), sh = mat(o.shirt), pa = mat(o.pants || 0x34425e);
    const part = (geo, m, x, y, z, sx, sy, sz, p = g) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.scale.set(sx, sy, sz); q.castShadow = true; p.add(q); return q };
    const legs = [], arms = [];
    for (const s of [-1, 1]) { const hip = new T.Group(); hip.position.set(s * .22, 1, 0); g.add(hip); part(BOX, pa, 0, -.5, 0, .4, 1, .4, hip); part(BOX, mat(0x3a2414), 0, -.98, .06, .42, .16, .5, hip); legs.push(hip) }
    part(BOX, sh, 0, 1.55, 0, .95, 1.1, .5);
    if (o.straps) { part(BOX, mat(0x5a3a20), -.25, 1.55, .26, .1, 1.08, .02); part(BOX, mat(0x5a3a20), .25, 1.55, .26, .1, 1.08, .02) }
    const head = part(BOX, sk, 0, 2.45, 0, .62, .62, .62);
    part(BOX, mat(0x111111), -.14, 2.5, .315, .08, .1, .02); part(BOX, mat(0x111111), .14, 2.5, .315, .08, .1, .02);
    if (o.beard) part(BOX, mat(o.beard), 0, 2.24, .3, .5, .22, .06);
    if (o.hat === 'cowboy') { part(CYL, mat(o.hatC || 0x8a5a2a), 0, 2.8, 0, .62, .08, .62); part(CYL, mat(o.hatC2 || 0xa06a34), 0, 2.98, 0, .34, .34, .34) }
    else if (o.hat === 'cap') { part(BOX, mat(o.hatC || 0x2a5ad0), 0, 2.82, 0, .66, .18, .66); part(BOX, mat(o.hatC || 0x2a5ad0), 0, 2.75, .4, .5, .06, .3) }
    else if (o.hat === 'hood') { part(BOX, mat(o.hatC || 0x5a2a8a), 0, 2.6, -.04, .72, .78, .72) }
    else if (o.hat === 'beanie') { part(BOX, mat(o.hatC || 0xd04a4a), 0, 2.82, 0, .66, .22, .66) }
    else if (o.hat === 'bandana') { part(BOX, mat(o.hatC || 0xc02a2a), 0, 2.74, 0, .66, .14, .66) }
    for (const s of [-1, 1]) { const sh2 = new T.Group(); sh2.position.set(s * .64, 2.02, 0); g.add(sh2); part(BOX, sh, 0, -.4, 0, .3, .9, .3, sh2); part(BOX, sk, 0, -.92, 0, .28, .22, .28, sh2); arms.push(sh2) }
    return { g, legs, arms, head, ph: Math.random() * 9 }
  }
  function animWalk(c, dt, v) { c.ph += dt * v * 2.2; const a = Math.sin(c.ph) * .7 * Math.min(1, v / 4); c.legs[0].rotation.x = a; c.legs[1].rotation.x = -a; c.arms[0].rotation.x = -a * .8; c.arms[1].rotation.x = a * .8 }
  // herramientas del jugador
  let shovelM, panM, panDirt, shovelBlade, panMat;
  function makeTools(arm) {
    shovelM = new T.Group(); const stick = new T.Mesh(CYL, mat(0x7a5230)); stick.scale.set(.06, 1.5, .06); stick.position.y = -.6; shovelM.add(stick);
    shovelBlade = new T.Mesh(BOX, mat(0x9a8a7a, { metalness: .4, roughness: .5 })); shovelBlade.scale.set(.42, .5, .06); shovelBlade.position.y = -1.45; shovelM.add(shovelBlade);
    shovelM.position.set(0, -.9, .15); shovelM.rotation.x = -.3; arm.add(shovelM);
    panM = new T.Group(); panMat = mat(0x9a6a4a, { metalness: .5, roughness: .4 }); const p = new T.Mesh(new T.CylinderGeometry(.62, .42, .16, 18), panMat); panM.add(p);
    panDirt = new T.Mesh(new T.CylinderGeometry(.46, .46, .05, 16), mat(0x8a6a4a)); panDirt.position.y = .07; panM.add(panDirt);
    panM.position.set(.64, 1.25, .75); panM.visible = false; player.c.g.add(panM);
  }
  // ---------- construcción ----------
  function build(canvasParent, quality) { LITE = quality === 'ahorro';
    renderer = new T.WebGLRenderer({ antialias: quality !== 'ahorro', powerPreference: quality === 'alta' ? 'high-performance' : 'low-power' });
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = quality === 'alta'; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality === 'alta' ? 1.6 : quality === 'normal' ? 1.25 : 1)); renderer.setSize(innerWidth, innerHeight); canvasParent.appendChild(renderer.domElement);
    scene = new T.Scene(); fogFar = quality === 'ahorro' ? 260 : 360; scene.fog = new T.Fog(0xbfdcf0, 70, fogFar);
    camera = new T.PerspectiveCamera(62, innerWidth / innerHeight, .3, quality === 'ahorro' ? 420 : 900);
    addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix() });
    hemi = new T.HemisphereLight(0xdfefff, 0x6a5a40, .65); scene.add(hemi);
    sun = new T.DirectionalLight(0xfff0d8, 1.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 }); sun.shadow.bias = -.0005; scene.add(sun, sun.target);
    // cielo
    skyU = { top: { value: new T.Color(0x4a8ad8) }, bot: { value: new T.Color(0xcfe6f8) } };
    const sky = new T.Mesh(new T.SphereGeometry(380, 24, 12), new T.ShaderMaterial({ uniforms: skyU, side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: 'uniform vec3 top;uniform vec3 bot;varying vec3 vP;void main(){float h=clamp(vP.y*1.4+.12,0.,1.);gl_FragColor=vec4(mix(bot,top,pow(h,.7)),1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' }));
    sky.renderOrder = -10; scene.add(sky); decor.sky = sky;
    // terreno: una malla por isla (menos vértices = menos batería)
    const tmat = LITE ? new T.MeshLambertMaterial({ vertexColors: true }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: true });
    const SANDC = new T.Color(0xe6cf94), GRASS1 = new T.Color(0x5fae4a), GRASS2 = new T.Color(0x8cc95a), col = new T.Color();
    for (const [isl, size, N0] of [[MAIN, 370, 190], [CALD, 215, 100], [SNOW, 215, 100], [SAK, 190, 90], [DES, 200, 90]]) { const N = LITE ? Math.round(N0 * .68) : N0;
      const geo = new T.PlaneGeometry(size * K, size * K, N, N); geo.rotateX(-PI / 2); geo.translate(isl.x * K, 0, isl.z * K);
      const pos = geo.attributes.position, cols = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i) / K, z = pos.getZ(i) / K, h = Hd(x, z); pos.setY(i, h); const n = fbm(x * 2, z * 2);
        if (isl === MAIN) { const dc = hyp(x - CAVE.x, z - CAVE.z), dm = hyp(x - MASSIF.x, z - MASSIF.z), R = coastR(MAIN, Math.atan2(z, x)), dd = hyp(x, z);
          if (h < .8) col.copy(SANDC); else if (dd > R - 22 && h < 3.2 && x > 40) col.setHex(0xf2dca2); else if (dc < CAVE.r || hyp(x - SECRET.x, z - SECRET.z) < 12) col.setHex(hyp(x - SECRET.x, z - SECRET.z) < 12 ? 0x2a6a9a : 0x5a4a7a); else if (dm < MASSIF.r && h > 6) col.setHex(h > 20 ? 0x8a8a92 : 0x7a7a6a);
          else col.copy(GRASS1).lerp(GRASS2, n) }
        else if (isl === DES) { col.setHex(h < .8 ? 0xe8c890 : hyp(x - DES.x, z - DES.z) < 20 ? 0x7ab85a : 0xf0d090).lerp(new T.Color(0xe0b870), n * .5) }
        else if (isl === SAK) { if (h < .8) col.setHex(0xf4dcc8); else col.setHex(0x7ac06a).lerp(new T.Color(0xf0b8d8), n * .55) }
        else if (isl === CALD) { const dv = hyp(x - 338, z - 30); if (h < .8) col.setHex(0x3a3230); else if (dv < 17) col.setHex(0x4a2a22); else col.setHex(h > 25 ? 0x3a2a26 : 0x5a4038) }
        else { if (h < .8) col.setHex(0xcfdde8); else if (h > 5) col.setHex(h > 24 ? 0xf6faff : 0xe4ecf2); else col.setHex(0xb8c8d0) }
        col.convertSRGBToLinear(); cols[i * 3] = col.r; cols[i * 3 + 1] = col.g; cols[i * 3 + 2] = col.b;
      }
      geo.setAttribute('color', new T.BufferAttribute(cols, 3)); geo.computeVertexNormals();
      const terr = new T.Mesh(geo, tmat); terr.receiveShadow = true; scene.add(terr);
    }
    // agua con brillo que se mueve
    const wc = document.createElement('canvas'); wc.width = wc.height = 128; const wx = wc.getContext('2d'); const id = wx.createImageData(128, 128);
    for (let i = 0; i < 128 * 128; i++) { const x = i % 128, y = i / 128 | 0, v = 128 + 50 * Math.sin(x * .2 + Math.sin(y * .15) * 2) + 30 * Math.sin(y * .23 + x * .07); id.data[i * 4] = v; id.data[i * 4 + 1] = 255 - v * .4; id.data[i * 4 + 2] = 255; id.data[i * 4 + 3] = 255 }
    wx.putImageData(id, 0, 0); waterTex = new T.CanvasTexture(wc); waterTex.wrapS = waterTex.wrapT = T.RepeatWrapping; waterTex.repeat.set(170, 170);
    waterM = LITE ? new T.MeshLambertMaterial({ color: 0x2a92c8, transparent: true, opacity: .82, emissive: 0x0a2a40, emissiveMap: waterTex }) : new T.MeshStandardMaterial({ color: 0x2a92c8, transparent: true, opacity: .8, roughness: .12, metalness: .15, normalMap: waterTex, normalScale: new T.Vector2(.35, .35) });
    const water = new T.Mesh(new T.PlaneGeometry(2600, 2600), waterM); water.rotation.x = -PI / 2; water.position.set(MAPC.x * K, 0, MAPC.z * K); scene.add(water);
    for (const l of HIGHLAKES) {
      const m = l.kind === 'lava' ? SM({ color: 0xff5a10, emissive: 0xff4a00, emissiveIntensity: 1.4, roughness: .6 }) : SM({ color: 0x9fdcf0, transparent: true, opacity: .85, roughness: .1, normalMap: waterTex });
      const w = new T.Mesh(new T.CircleGeometry((l.r + 1.4) * K, 40), m); w.rotation.x = -PI / 2; w.position.set(l.x * K, l.lvl, l.z * K); scene.add(w);
      if (l.kind === 'lava') { const pl = PL(0xff6a20, 2, 26, 2); pl.position.set(l.x * K, l.lvl + 3, l.z * K); scene.add(pl) }
    }
    // tinte helado del lago del Río Helado
    { const w = new T.Mesh(new T.CircleGeometry(13 * K, 32), SM({ color: 0xbfeaf8, transparent: true, opacity: .5, roughness: .1 })); w.rotation.x = -PI / 2; w.position.set(-20 * K, .03, -262 * K); scene.add(w) }
    scatter(); towns(); landmarks(); zoneMarks(); voidPortal(); makeWaypoints();
    player = { x: -36 * K, z: 36 * K, y: H(-36 * K, 36 * K), vy: 0, face: PI * .75, c: blocky({ shirt: 0xd94a3a, pants: 0x3a4a7a, hat: 'cowboy', beard: 0x8a5a34, straps: true }), tool: 'shovel', act: null, actT: 0 };
    scene.add(player.c.g); makeTools(player.c.arms[1]);
    return { renderer, scene, camera };
  }
  const vegByIsle = {};
  function inst(geo, m, list, cast = true) { const groups = {}; for (const v of list) { const isl = island(v[0] / K, v[2] / K), k = isl ? isl.k : 'main'; (groups[k] = groups[k] || []).push(v) }
    let last = null; for (const k in groups) { last = inst1(geo, m, groups[k], cast); (vegByIsle[k] = vegByIsle[k] || []).push(last) } return last }
  function inst1(geo, m, list, cast = true) { const im = new T.InstancedMesh(geo, m, list.length), o = new T.Object3D();
    list.forEach((v, i) => { o.position.set(v[0], v[1], v[2]); o.scale.set(v[3], v[4], v[5]); o.rotation.set(v[7] || 0, v[6] || 0, v[8] || 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix) });
    im.castShadow = cast; im.receiveShadow = true; scene.add(im); return im }
  function nearZone(x, z, r) { for (const k in ZPOS) { const p = ZPOS[k]; if (hyp(x - p.dig[0], z - p.dig[1]) < r || hyp(x - p.pan[0], z - p.pan[1]) < r) return true } return false }
  function scatter() {
    const trunks = [], crowns = [], pines = [], pineT = [], rocks = [], crys = [], mush = [], mushS = [], dead = [], palms = [], palmL = [];
    let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const zoneNear = (x, z) => nearZone(x * K, z * K, 10 * K) || FLATS.some(f => hyp(x - f.x, z - f.z) < f.r + 3);
    // isla principal
    for (let i = 0; i < 5200; i++) { const a = R() * 2 * PI, r = Math.sqrt(R()) * 165, x = Math.cos(a) * r, z = Math.sin(a) * r, h = Hd(x, z), s = .8 + R() * .7; if (h < 1.3 || zoneNear(x, z)) continue;
      if (riverInfo(x, z).d < 12 || segDist(x, z, [CAVE.x, CAVE.z], CAVE.ent) < 10) continue; const dc = hyp(x - CAVE.x, z - CAVE.z), dm = hyp(x - MASSIF.x, z - MASSIF.z), Rc = coastR(MAIN, a);
      if (dc < CAVE.r - 3) { if (R() < .35) crys.push([x * K, h + 1 * s, z * K, .6 * s, 1.8 * s, .6 * s, R() * 6, R() * .3 - .15]); continue }
      if (dc < CAVE.r + 8) continue;
      if (r > Rc - 22 && x > 40 && h < 3.5) { if (R() < .25) { palms.push([x * K, h + 2.2 * s, z * K, .18 * s, 4.4 * s, .18 * s, 0, .15]); palmL.push([(x + .3) * K, h + 4.5 * s, z * K, 2.2 * s, .5 * s, 2.2 * s, R() * 6]) } continue }
      if (dm < MASSIF.r && h > 8) { if (R() < .35) rocks.push([x * K, h + .4, z * K, 1.6 * s, 1.1 * s, 1.4 * s, R() * 6]); else if (R() < .3) crys.push([x * K, h + .8 * s, z * K, .4 * s, 1.2 * s, .4 * s, R() * 6, .2]); continue }
      if (R() < .55) { trunks.push([x * K, h + 1 * s, z * K, .24 * s, 2 * s, .24 * s]); crowns.push([x * K, h + 2.9 * s, z * K, 1.6 * s, 1.5 * s, 1.6 * s, R() * 6]) } else if (R() < .25) rocks.push([x * K, h + .3, z * K, .9 * s, .6 * s, .8 * s, R() * 6]) }
    // isla del volcán
    for (let i = 0; i < 900; i++) { const a = R() * 2 * PI, r = Math.sqrt(R()) * 90, x = CALD.x + Math.cos(a) * r, z = CALD.z + Math.sin(a) * r, h = Hd(x, z), s = .8 + R() * .7; if (h < 1.3 || zoneNear(x, z) || hyp(x - 338, z - 30) < 19) continue;
      if (Math.abs(Math.abs(Math.atan2(z - 30, x - 338)) - PI) < .3) continue; if (R() < .3 && h < 18) dead.push([x * K, h + 1.6 * s, z * K, .16 * s, 3.2 * s, .16 * s, 0, R() * .3]); else if (R() < .35) rocks.push([x * K, h + .4, z * K, 1.2 * s, .9 * s, 1.1 * s, R() * 6]) }
    // isla nevada
    for (let i = 0; i < 1100; i++) { const a = R() * 2 * PI, r = Math.sqrt(R()) * 90, x = SNOW.x + Math.cos(a) * r, z = SNOW.z + Math.sin(a) * r, h = Hd(x, z), s = .8 + R() * .7; if (h < 1.3 || zoneNear(x, z) || hyp(x - SNOW.x, z - SNOW.z) < 17) continue;
      if (h < 26 && R() < .55) { pineT.push([x * K, h + .8 * s, z * K, .22 * s, 1.6 * s, .22 * s]); pines.push([x * K, h + 3.2 * s, z * K, 1.4 * s, 4 * s, 1.4 * s]) } else if (R() < .2) rocks.push([x * K, h + .4, z * K, 1.2 * s, .9 * s, 1.1 * s, R() * 6]) }
    // isla sakura: cerezos rosas, hongos luminosos cerca del estanque
    const sakT = [], sakC = [], sakC2 = [];
    for (let i = 0; i < 900; i++) { const a = R() * 2 * PI, r = Math.sqrt(R()) * 75, x = SAK.x + Math.cos(a) * r, z = SAK.z + Math.sin(a) * r, h = Hd(x, z), s = .9 + R() * .8; if (h < 1.3 || zoneNear(x, z)) continue;
      const dg = hyp(x - GARD.x, z - GARD.z); if (dg < 18) { if (R() < .4) { mush.push([x * K, h + 1.4 * s, z * K, .25 * s, 2.8 * s, .25 * s]); mushS.push([x * K, h + 2.8 * s, z * K, 1.3 * s, .6 * s, 1.3 * s]) } continue }
      if (R() < .6) { sakT.push([x * K, h + 1.3 * s, z * K, .28 * s, 2.6 * s, .28 * s, 0, R() * .2]); (R() < .5 ? sakC : sakC2).push([x * K, h + 3.4 * s, z * K, 2.2 * s, 1.7 * s, 2.2 * s, R() * 6]) } }
    inst(CYL, mat(0x4a2a2a), sakT); inst(ICO, mat(0xffa8d0, { emissive: 0x401020, emissiveIntensity: .3 }), sakC); inst(ICO, mat(0xffc8e4, { emissive: 0x401028, emissiveIntensity: .3 }), sakC2);
    // isla del desierto: cactus y palmeras en el oasis
    const cac = [], cacA = [];
    for (let i = 0; i < 500; i++) { const a = R() * 2 * PI, r = Math.sqrt(R()) * 78, x = DES.x + Math.cos(a) * r, z = DES.z + Math.sin(a) * r, h = Hd(x, z), s = .8 + R() * .7; if (h < 1.3 || zoneNear(x, z)) continue;
      const dd = hyp(x - DES.x, z - DES.z); if (dd < 24) { if (R() < .35) { palms.push([x * K, h + 2.2 * s, z * K, .18 * s, 4.4 * s, .18 * s, 0, .15]); palmL.push([(x + .3) * K, h + 4.5 * s, z * K, 2.2 * s, .5 * s, 2.2 * s, R() * 6]) } continue }
      if (R() < .25) { cac.push([x * K, h + 1.4 * s, z * K, .4 * s, 2.8 * s, .4 * s]); cacA.push([(x + .5) * K, h + 1.8 * s, z * K, .25 * s, 1.2 * s, .25 * s]) } else if (R() < .1) rocks.push([x * K, h + .3, z * K, 1.2 * s, .8 * s, 1 * s, R() * 6]) }
    inst(CYL, mat(0x3a8a3a), cac); inst(CYL, mat(0x3a8a3a), cacA);
    // cristales azules en la caverna secreta
    for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, x = SECRET.x + Math.cos(a) * 9, z = SECRET.z + Math.sin(a) * 9; crys.push([x * K, Hd(x, z) + 1.5, z * K, .7, 2.6, .7, a, .2]) }
    // cristales gigantes en la cumbre
    for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI, x = SNOW.x + Math.cos(a) * 13, z = SNOW.z + Math.sin(a) * 13; crys.push([x * K, Hd(x, z) + 2.5, z * K, 1.2, 4.5, 1.2, a, .15]) }
    inst(CYL, mat(0x6a4a2a), trunks); inst(ICO, mat(0x3f8a3a), crowns); inst(CYL, mat(0x5a3a24), pineT); inst(CONE, mat(0x2f6a46), pines);
    inst(new T.DodecahedronGeometry(1, 0), mat(0x8a8a86), rocks); inst(CYL, mat(0x2a2220), dead);
    inst(OCT, mat(0xb46aff, { emissive: 0x7a3ad0, emissiveIntensity: .7, roughness: .3 }), crys);
    inst(CYL, mat(0xe8e0d0), mush); inst(SPH, mat(0x3ae0c0, { emissive: 0x1aa080, emissiveIntensity: .8 }), mushS);
    inst(CYL, mat(0x8a6a3a), palms); inst(SPH, mat(0x3aa04a), palmL);
    const gl = PL(0xb46aff, 1.8, 60, 2); gl.position.set(CAVE.x * K, 10, CAVE.z * K); scene.add(gl);
    const jl = PL(0x3ae0c0, 1.4, 45, 2); jl.position.set(GARD.x * K, 8, GARD.z * K); scene.add(jl);
  }
  // cueva con techo, cascada, faro, muelles y puente
  let fallTex = null;
  function landmarks() {
    // techo de la cueva con abertura hacia la entrada
    const ea = Math.atan2(CAVE.ent[1] - CAVE.z, CAVE.ent[0] - CAVE.x);
    // túnel con techo desde la entrada hasta la cámara
    { const a = [CAVE.x, CAVE.z], b = CAVE.ent, dx = b[0] - a[0], dz = b[1] - a[1], L = hyp(dx, dz), rr = CAVE.r - 2, ang = Math.atan2(dz, dx);
      const len = (L - rr + 4) * K, mx = (a[0] + dx / L * (rr + (L - rr) / 2)) * K, mz = (a[1] + dz / L * (rr + (L - rr) / 2)) * K;
      const roof = new T.Mesh(BOX, mat(0x3a3448)); roof.scale.set(len, 1.5, 11 * K); roof.position.set(mx, 9, mz); roof.rotation.y = -ang; roof.castShadow = true; scene.add(roof);
      for (const sd of [-1, 1]) { const w = new T.Mesh(BOX, mat(0x4a4458)); w.scale.set(len, 10, 1.5); w.position.set(mx + Math.sin(ang) * sd * 5.6 * K * -1, 4.5, mz + Math.cos(ang) * sd * 5.6 * K); w.rotation.y = -ang; scene.add(w) }
      const arch = new T.Mesh(new T.TorusGeometry(5.5 * K, 1.1, 8, 20, PI), mat(0x5a5468)); arch.position.set(b[0] * K, 1.5, b[1] * K); arch.rotation.y = -ang + PI / 2; scene.add(arch) }
    // estalactitas y estalagmitas
    { const st = [], sg = []; let sd = 3; const Rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 70; i++) { const a = Rn() * 2 * PI, r = Math.sqrt(Rn()) * (CAVE.r + 3), x = CAVE.x + Math.cos(a) * r, z = CAVE.z + Math.sin(a) * r, s2 = .6 + Rn() * 1.2, Rw = (CAVE.r + 7) * K, top = -1 + .62 * Math.sqrt(Math.max(0, Rw * Rw - Math.pow(r * K, 2)));
        st.push([x * K, top - 1.6 * s2, z * K, .6 * s2, 3.2 * s2, .6 * s2, 0, PI]); if (Rn() < .4 && hyp(x - LAKES[1].x, z - LAKES[1].z) > 11) sg.push([x * K, Hd(x, z) + 1 * s2, z * K, .5 * s2, 2 * s2, .5 * s2]) }
      inst(CONE, mat(0x5a5068), st, false); inst(CONE, mat(0x5a5068), sg) }
    torch = LITE ? null : new T.PointLight(0xffc88a, 0, 22, 2); if (torch) scene.add(torch);
    const dome = new T.Mesh(new T.SphereGeometry((CAVE.r + 7) * K, 28, 14, 0, 2 * PI - .9, 0, PI / 2), SM({ color: 0x3a3448, roughness: 1, side: T.DoubleSide, flatShading: true }));
    dome.scale.y = .62; dome.rotation.y = .45 - PI - ea; dome.castShadow = true; dome.position.set(CAVE.x * K, -1, CAVE.z * K); scene.add(dome);
    const dome2 = new T.Mesh(new T.SphereGeometry(15 * K, 22, 10, PI + .45, 2 * PI - .9, 0, PI / 2), SM({ color: 0x1a2a40, side: T.DoubleSide })); dome2.scale.y = .55; dome2.position.set(SECRET.x * K, -1, SECRET.z * K); dome2.castShadow = true; scene.add(dome2);
    // cascada
    const fc = document.createElement('canvas'); fc.width = 32; fc.height = 128; const fx = fc.getContext('2d'); for (let y = 0; y < 128; y += 2) { fx.fillStyle = `rgba(${200 + Math.random() * 55},${230 + Math.random() * 25},255,${.5 + Math.random() * .5})`; fx.fillRect(0, y, 32, 2) }
    fallTex = new T.CanvasTexture(fc); fallTex.wrapS = fallTex.wrapT = T.RepeatWrapping; fallTex.repeat.set(3, 2);
    const fall = new T.Mesh(new T.PlaneGeometry(7 * K, 15), new T.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: .85, side: T.DoubleSide }));
    const lk = LAKES[1]; fall.position.set((lk.x - 11) * K, 7, lk.z * K); fall.rotation.y = PI / 2; scene.add(fall);
    // faro de la playa
    const lh = coastPt(MAIN, -.62, -6), lg = new T.Group(); lg.position.set(lh[0] * K, Hd(lh[0], lh[1]), lh[1] * K);
    for (let i = 0; i < 5; i++) { const seg = new T.Mesh(new T.CylinderGeometry(2.2 - i * .25, 2.4 - i * .25, 3.2, 14), mat(i % 2 ? 0xd83a3a : 0xffffff)); seg.position.y = 1.6 + i * 3.2; seg.castShadow = true; lg.add(seg) }
    const lamp = new T.Mesh(new T.CylinderGeometry(1.3, 1.3, 2, 10), SM({ color: 0xffe08a, emissive: 0xffc040, emissiveIntensity: 1.5 })); lamp.position.y = 17; lg.add(lamp);
    const cap = new T.Mesh(new T.ConeGeometry(1.8, 2, 10), mat(0x2a2a2a)); cap.position.y = 19; lg.add(cap); scene.add(lg); decor.lamp = lamp;
    // muelles
    for (const k in DOCKS) { const [x, z] = DOCKS[k], isl = k === 'main' ? MAIN : k === 'cald' ? CALD : k === 'snow' ? SNOW : k === 'des' ? DES : SAK, a = Math.atan2(z - isl.z, x - isl.x), g = new T.Group();
      const pl = new T.Mesh(BOX, mat(0x8a5a30)); pl.scale.set(3.4, .4, 16); pl.position.set(0, .9, 6); g.add(pl);
      for (const sx of [-1.5, 1.5]) for (const sz of [0, 6, 12]) { const p = new T.Mesh(CYL, mat(0x5a3a1a)); p.scale.set(.2, 4, .2); p.position.set(sx, -.5, sz); g.add(p) }
      const boat = new T.Group(); const hull = new T.Mesh(BOX, mat(0xa0522d)); hull.scale.set(3, 1.4, 8); boat.add(hull); const sail = new T.Mesh(new T.PlaneGeometry(4, 5), SM({ color: 0xf4efe0, side: T.DoubleSide })); sail.position.set(0, 3.5, 0); boat.add(sail);
      const mast = new T.Mesh(CYL, mat(0x5a3a1a)); mast.scale.set(.12, 6, .12); mast.position.y = 3; boat.add(mast); boat.position.set(4, .4, 12); g.add(boat);
      g.position.set(x * K, 0, z * K); g.rotation.y = -a + PI / 2; scene.add(g) }
    // puente cerca del pueblo
    const bp = riverPt(2, .42, 0), [ax, az] = RIVER[2], [bx, bz] = RIVER[3], ra = Math.atan2(bz - az, bx - ax);
    const br = new T.Mesh(BOX, mat(0x8a5a30)); br.scale.set(3.6, .35, 30 * K); br.position.set(bp[0] * K, 1, bp[1] * K); br.rotation.y = -ra; br.receiveShadow = true; scene.add(br);
    for (const sd of [-1.7, 1.7]) { const rail = new T.Mesh(BOX, mat(0x6a4224)); rail.scale.set(.15, .8, 30 * K); rail.position.set(0, 0, 0); const g = new T.Group(); g.add(rail); rail.position.x = sd; rail.position.y = .6; g.position.copy(br.position); g.rotation.y = br.rotation.y; scene.add(g) }
    bridgeSeg = { x: bp[0] * K, z: bp[1] * K, ra, len: 15 * K }
  }
  let bridgeSeg = null, torch = null, cullT = 0;
  // gotas que caen en la cueva
  const drips = []; let dripT = 0;
  function caveFx(dt, k, p) { dripT -= dt; if (k > .5 && dripT <= 0) { dripT = .5 + Math.random() * 1.2; const m = new T.Mesh(pGeo, new T.MeshBasicMaterial({ color: 0x9ad8ff })); m.scale.set(.5, 1.6, .5); m.position.set(p.x + (Math.random() - .5) * 18, p.y + 12, p.z + (Math.random() - .5) * 18); scene.add(m); drips.push({ m, vy: 0 }) }
    for (let i = drips.length - 1; i >= 0; i--) { const d = drips[i]; d.vy -= 25 * dt; d.m.position.y += d.vy * dt; const g = H(d.m.position.x, d.m.position.z); if (d.m.position.y < g + .1) { ripple(d.m.position.x, Math.max(g, 0) + .05, d.m.position.z, 0x9ad8ff); scene.remove(d.m); d.m.material.dispose(); drips.splice(i, 1); W.onDrip && W.onDrip(hyp(d.m.position.x - p.x, d.m.position.z - p.z)) } } }
  const onBridge = (x, z) => { if (!bridgeSeg) return false; const dx = x - bridgeSeg.x, dz = z - bridgeSeg.z, al = -dx * Math.sin(bridgeSeg.ra) + dz * Math.cos(bridgeSeg.ra), ac = dx * Math.cos(bridgeSeg.ra) + dz * Math.sin(bridgeSeg.ra); return Math.abs(al) < bridgeSeg.len && Math.abs(ac) < 1.9 };
  // ---------- waypoints (piedras de viaje) ----------
  const ZNAMES = { 12: 'Oasis del Desierto', 13: 'Caverna Secreta', 1: 'Arroyo Manso', 2: 'Depósitos del Arroyo', 3: 'Río Fortuna', 4: 'Playa del Ocaso', 5: 'Delta Fortuna', 6: 'Cueva de Cristal', 7: 'Arenas Volcánicas', 8: 'Río Helado', 9: 'Cumbre Helada', 10: 'Horno de Magma', 11: 'Jardín Sakura' };
  const waypoints = [];
  // busca suelo a la MISMA altura que la zona (así la piedra no queda arriba de la montaña o de la cueva)
  function landNear(x, z) { const h0 = Hd(x, z); for (let r = 4; r < 14; r += 1.5) for (let a = 0; a < 6.28; a += .4) { const X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, h = Hd(X, Z); if (h > .8 && Math.abs(h - Math.max(h0, 1.4)) < 2 && !nearNPCd(X, Z)) return [X, Z] } return [x, z] }
  const nearNPCd = (x, z) => NPCDEF.some(d => hyp(d.x / K - x, d.z / K - z) < 4);
  function makeWaypoints() {
    const L = [['pueblo', 'Pueblo Dorado', -36, 44], ['fortuna', 'Fortuna', 44, -18]];
    for (const k in ZPOS) { const d = ZPOS[k].dig, q = landNear(d[0] / K, d[1] / K); L.push(['z' + k, ZNAMES[k], q[0], q[1], +k]) }
    for (const [id, n, x, z, zone] of L) { const g = new T.Group(), y = Hd(x, z); g.position.set(x * K, y, z * K);
      const base = new T.Mesh(new T.CylinderGeometry(1.1, 1.4, .6, 8), mat(0x6a6a72)); base.position.y = .3; g.add(base);
      const pil = new T.Mesh(new T.CylinderGeometry(.45, .6, 2.6, 6), mat(0x8a8a94)); pil.position.y = 1.8; g.add(pil);
      const cr = new T.Mesh(OCT, SM({ color: 0x6a7a8a, emissive: 0x000000, roughness: .3 })); cr.scale.set(.55, .8, .55); cr.position.y = 3.7; g.add(cr);
      const lab = textSprite('⚑ ' + n, { size: .6, bg: 'rgba(20,60,90,.75)' }); lab.position.y = 5; g.add(lab); scene.add(g);
      waypoints.push({ id, n, x: x * K, z: z * K, zone, isl: (island(x, z) || MAIN).k, cr, g, on: false }) } }
  function setWay(id, on) { const w = waypoints.find(q => q.id === id); if (!w) return; w.on = on; w.cr.material.color.setHex(on ? 0x6af0ff : 0x6a7a8a); w.cr.material.emissive.setHex(on ? 0x2aa0d0 : 0) }
  function nearWay(x, z, r = 4) { let b = null, bd = r; for (const w of waypoints) { const d = hyp(w.x - x, w.z - z); if (d < bd) { bd = d; b = w } } return b }
  const housesG = [];
  function house(x, z, w, d, hgt, wall, roof, ry = 0) { x *= K; z *= K;
    const g = new T.Group(), h0 = H(x, z); g.position.set(x, h0, z); g.rotation.y = ry;
    const b = new T.Mesh(BOX, mat(wall)); b.scale.set(w, hgt, d); b.position.y = hgt / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    const r = new T.Mesh(new T.ConeGeometry(1, 1, 4), mat(roof)); r.rotation.y = PI / 4; r.scale.set(Math.max(w, d) * .78, hgt * .6, Math.max(w, d) * .78); r.position.y = hgt + hgt * .3; r.castShadow = true; g.add(r);
    const dr = new T.Mesh(BOX, mat(0x5a3a22)); dr.scale.set(1.2, 2, .1); dr.position.set(0, 1, d / 2 + .05); g.add(dr);
    scene.add(g); housesG.push(g); const c = Math.cos(ry), s = Math.sin(ry), hw = Math.abs(w / 2 * c) + Math.abs(d / 2 * s), hd = Math.abs(w / 2 * s) + Math.abs(d / 2 * c);
    solids.push({ x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd }); return g }
  function stall(x, z, color, ry = 0) { const g = new T.Group(), h0 = H(x, z); g.position.set(x, h0, z); g.rotation.y = ry;
    const t = new T.Mesh(BOX, mat(0x8a5a30)); t.scale.set(3.2, 1, 1.2); t.position.set(0, .5, -1); t.castShadow = true; g.add(t);
    for (const s of [-1.5, 1.5]) { const p = new T.Mesh(BOX, mat(0x6a4224)); p.scale.set(.15, 3, .15); p.position.set(s, 1.5, -1.5); g.add(p) }
    const a = new T.Mesh(BOX, mat(color)); a.scale.set(3.6, .12, 2); a.position.set(0, 3, -1); a.rotation.x = .25; a.castShadow = true; g.add(a); scene.add(g); return g }
  // NPCs
  const NPCDEF = [
    { id: 'mercader', n: 'Mercader', x: -27, z: 30, shirt: 0x2f7a4a, hat: 'cowboy', hatC: 0x3a2a1a, role: 'sell', stall: 0x2fa84a },
    { id: 'tendero', n: 'Tienda del Pueblo', x: -50, z: 40, shirt: 0x2a5ad0, hat: 'cap', role: 'shop', shop: 'pueblo', stall: 0x2a6ad0 },
    { id: 'mecanico', n: 'Mecánico', x: -30, z: 46, shirt: 0xe8a020, hat: 'cap', hatC: 0x333333, role: 'sluice' },
    { id: 'herrero', n: 'Herrera', x: -50, z: 44, shirt: 0x4a4a4a, hat: 'bandana', hatC: 0x8a2a2a, role: 'craft' },
    { id: 'tito', n: 'Don Tito', x: -26, z: 22, shirt: 0xb86a3a, hat: 'cowboy', beard: 0xdddddd, role: 'quest' },
    { id: 'comerciante', n: 'Comerciante', x: -40, z: 48, shirt: 0x8a3ab0, hat: 'cowboy', hatC: 0x2a1a3a, role: 'quest' },
    { id: 'mercader2', n: 'Mercader', x: 34, z: -10, shirt: 0x2f7a4a, hat: 'cowboy', hatC: 0x3a2a1a, role: 'sell', stall: 0x2fa84a },
    { id: 'tendero2', n: 'Tienda del Pueblo', x: 48, z: -16, shirt: 0x2a5ad0, hat: 'cap', role: 'shop', shop: 'fortuna', stall: 0xd0402a },
    { id: 'alquimista', n: 'Alquimista', x: 56, z: -2, shirt: 0x6a2ab0, hat: 'hood', role: 'potion' },
    { id: 'esquirlas', n: 'Vendedor de Esquirlas', x: 40, z: 6, shirt: 0xc05aff, hat: 'hood', hatC: 0x2a1a4a, role: 'shards' },
    { id: 'altar', n: 'Altar de Encantar', x: 48, z: 6, role: 'enchant', altar: true },
    { id: 'curadora', n: 'Curadora del Museo', x: 58, z: -12, shirt: 0xe8e0c8, hat: 'none', role: 'museum' },
    { id: 'pescador', n: 'Pescador', x: 18, z: -6, shirt: 0x3a6aa0, hat: 'beanie', hatC: 0xe8a020, role: 'quest' },
    { id: 'ingeniero', n: 'Ingeniero', x: 30, z: 0, shirt: 0xe86a20, hat: 'cap', hatC: 0xffd23f, role: 'quest' },
    { id: 'pirata', n: 'Pirata', x: 118, z: -58, shirt: 0x2a2a2a, hat: 'bandana', role: 'quest' },
    { id: 'mercader3', n: 'Mercader de la Playa', x: 116, z: -36, shirt: 0x2f7a4a, hat: 'cowboy', role: 'sell' },
    { id: 'viejo', n: 'Viejo Buscador', x: 100, z: -58, shirt: 0x7a5a3a, hat: 'cowboy', beard: 0xeeeeee, role: 'quest' },
    { id: 'mercader4', n: 'Mercader del Delta', x: 88, z: -70, shirt: 0x2f7a4a, hat: 'cowboy', role: 'sell' },
    { id: 'guardiana', n: 'Guardiana de la Cueva', x: -56, z: -38, shirt: 0x5a3ab0, hat: 'hood', hatC: 0x3a2a6a, role: 'quest' },
    { id: 'tendero3', n: 'Tienda de la Cueva', x: -76, z: -58, shirt: 0x7a4ad0, hat: 'cap', role: 'shop', shop: 'gruta' },
    { id: 'mercader5', n: 'Mercader de la Cueva', x: -74, z: -80, shirt: 0x2f7a4a, hat: 'cowboy', role: 'sell' },
    { id: 'sacerdote', n: 'Sacerdote del Fuego', x: 266, z: 18, shirt: 0xc0301a, hat: 'hood', hatC: 0x8a1a0a, role: 'quest' },
    { id: 'mercader6', n: 'Mercader del Volcán', x: 264, z: 42, shirt: 0x2f7a4a, hat: 'cowboy', role: 'sell' },
    { id: 'tendero4', n: 'Forja del Volcán', x: 334, z: 20, shirt: 0x5a2a1a, hat: 'bandana', role: 'shop', shop: 'volcan' },
    { id: 'explorador', n: 'Exploradora', x: -34, z: -246, shirt: 0x3a8ac0, hat: 'beanie', role: 'quest' },
    { id: 'mercader7', n: 'Mercader del Campamento', x: -40, z: -254, shirt: 0x2f7a4a, hat: 'beanie', role: 'sell' },
    { id: 'tendero5', n: 'Refugio de la Cumbre', x: -26, z: -322, shirt: 0x8ab0d0, hat: 'beanie', hatC: 0x2a5ad0, role: 'shop', shop: 'cumbre' },
    { id: 'mercader8', n: 'Mercader de la Cumbre', x: -30, z: -338, shirt: 0x2f7a4a, hat: 'beanie', role: 'sell' },
    { id: 'botanica', n: 'Botánica', x: -232, z: 206, shirt: 0x2a8a4a, hat: 'cowboy', hatC: 0x2a5a2a, role: 'quest' },
    { id: 'tasador', n: 'Tasador', x: 36, z: -2, shirt: 0x2a2a4a, hat: 'cowboy', hatC: 0x1a1a2a, beard: 0x555555, role: 'appraise' },
    { id: 'abuela', n: 'Abuela Rosa', x: -20, z: 36, shirt: 0xd86a9a, hat: 'none', skin: 0xf0c8a0, role: 'quest' },
    { id: 'cartografa', n: 'Cartógrafa', x: 26, z: -6, shirt: 0x3a8a6a, hat: 'cap', hatC: 0x2a5a3a, role: 'quest' },
    { id: 'capitan', n: 'Capitán del Puerto', x: 138, z: -28, shirt: 0xf0f0f0, hat: 'cap', hatC: 0x1a2a5a, beard: 0xcccccc, role: 'quest' },
    { id: 'coleccionista', n: 'Coleccionista', x: 52, z: 12, shirt: 0x8a2a5a, hat: 'cowboy', hatC: 0x3a1a2a, role: 'quest' },
    { id: 'barquero', n: 'Barquero', x: 146, z: -17, shirt: 0x2a4a7a, hat: 'cap', hatC: 0xf0f0f0, beard: 0x8a6a4a, role: 'ferry' },
    { id: 'barquero2', n: 'Barquero', x: 258, z: 54, shirt: 0x2a4a7a, hat: 'cap', hatC: 0xf0f0f0, beard: 0x8a6a4a, role: 'ferry' },
    { id: 'barquero3', n: 'Barquero', x: 2, z: -244, shirt: 0x2a4a7a, hat: 'cap', hatC: 0xf0f0f0, beard: 0x8a6a4a, role: 'ferry' },
    { id: 'barquero4', n: 'Barquero', x: -186, z: 181, shirt: 0x2a4a7a, hat: 'cap', hatC: 0xf0f0f0, beard: 0x8a6a4a, role: 'ferry' },
    { id: 'mercader9', n: 'Mercader del Jardín', x: -228, z: 240, shirt: 0x2f7a4a, hat: 'cowboy', hatC: 0xd86a9a, role: 'sell' },
    { id: 'barquero5', n: 'Barquero', x: 262, z: -282, shirt: 0x2a4a7a, hat: 'cap', hatC: 0xf0f0f0, beard: 0x8a6a4a, role: 'ferry' },
    { id: 'mercader10', n: 'Mercader del Oasis', x: 312, z: -300, shirt: 0xe8c890, hat: 'bandana', hatC: 0xffffff, role: 'sell' },
    { id: 'recolectora', n: 'Recolectora del Oasis', x: 336, z: -278, shirt: 0xd09040, hat: 'hood', hatC: 0xf0e0b0, role: 'quest' },
    { id: 'jardinero', n: 'Jardinero Sakura', x: -226, z: 201, shirt: 0xf08ac0, hat: 'cowboy', hatC: 0x3a7a3a, role: 'quest' },
    { id: 'nomada', n: 'Nómade del Desierto', x: 348, z: -296, shirt: 0xc8a060, hat: 'hood', hatC: 0xe0d0a0, role: 'quest' },
    { id: 'retador', n: 'Retador', x: 56, z: -20, shirt: 0xd02a2a, hat: 'bandana', hatC: 0x1a1a1a, role: 'challenge' },
    { id: 'tendero6', n: 'Tienda del Jardín', x: -264, z: 204, shirt: 0x3aa06a, hat: 'cap', role: 'shop', shop: 'jardin' }
  ];
  function towns() { for (const d of NPCDEF) { d.x *= K; d.z *= K }
    // Pueblo Dorado
    house(-56, 28, 7, 6, 4.2, 0xe8d6b0, 0xa0402a, PI / 2); house(-44, 56, 6, 6, 4, 0xd8c0a0, 0x5a4a3a, PI); house(-22, 54, 6, 5, 3.6, 0xc8d6c0, 0x3a5a7a, PI); house(-60, 46, 5, 5, 3.4, 0xe0c8a8, 0x8a3a2a, PI / 2);
    // Fortuna
    house(50, -30, 7, 6, 4.5, 0xe8d8b8, 0x2a5a8a, 0); house(62, 8, 6, 5, 4, 0xd8c8a8, 0x8a3a2a, PI); house(28, 14, 5, 5, 3.6, 0xe0c8a8, 0x3a6a3a, PI);
    // Museo con columnas
    { const g = house(68, -10, 10, 8, 5.5, 0xf0ece0, 0x6a6a7a, -PI / 2); for (let i = -1; i <= 1; i++) { const c = new T.Mesh(CYL, mat(0xffffff)); c.scale.set(.3, 5, .3); c.position.set(i * 2.6, 2.5, 4.4); g.add(c) } }
    // campamentos
    house(112, -28, 5, 4, 3, 0xe0d0b0, 0x3a7aa0, PI / 2); house(78, -66, 5, 4, 3.2, 0xb08a5a, 0x5a3a2a, 0); house(-268, 190, 6, 5, 3.6, 0xf8e8f0, 0xd04a7a, 0); house(-222, 252, 5, 4, 3.2, 0xf8e8f0, 0xd04a7a, PI);
    house(272, 6, 5, 5, 3.4, 0x5a3a2a, 0x2a1a1a, 0); house(274, 50, 5, 4, 3, 0x5a3a2a, 0x3a1a1a, PI); house(-28, -238, 5, 4, 3, 0x7a5a3a, 0xe8f0f8, 0); house(300, -290, 6, 5, 3.4, 0xf0e0b0, 0xc08040, 0);
    for (const d of NPCDEF) {
      let c;
      if (d.altar) { const g = new T.Group(); const base = new T.Mesh(CYL, mat(0x8a8a90)); base.scale.set(1.6, .8, 1.6); base.position.y = .4; g.add(base);
        const cr = new T.Mesh(OCT, mat(0xc070ff, { emissive: 0x8a3ad0, emissiveIntensity: 1 })); cr.scale.setScalar(.7); cr.position.y = 2.2; g.add(cr); decor.altarCr = cr;
        g.position.set(d.x, H(d.x, d.z), d.z); scene.add(g); c = { g } }
      else { c = blocky(d); c.g.position.set(d.x, H(d.x, d.z), d.z); c.g.rotation.y = (() => { let b = FLATS[0], bd = 1e9; for (const f of FLATS) { const dd = hyp(f.x * K - d.x, f.z * K - d.z); if (dd < bd) { bd = dd; b = f } } return Math.atan2(b.x * K - d.x, b.z * K - d.z) })(); scene.add(c.g) }
      if (d.stall) stall(d.x, d.z, d.stall, c.g.rotation.y);
      const lab = textSprite(d.n, { size: .9 }); lab.position.set(d.x, H(d.x, d.z) + 3.7, d.z); scene.add(lab);
      const q = textSprite(d.role === 'quest' ? '!' : d.role === 'sell' ? '$' : d.role === 'shop' ? 'Tienda' : d.role === 'appraise' ? '⚖' : d.role === 'ferry' ? '⛵' : d.role === 'challenge' ? '⚔' : '', { bg: d.role === 'quest' ? 'rgba(255,200,40,.95)' : 'rgba(40,160,80,.9)', color: d.role === 'quest' ? '#3a2a00' : '#fff', size: .9 });
      q.position.set(d.x, H(d.x, d.z) + 4.6, d.z); q.visible = ['quest', 'sell', 'shop', 'appraise', 'ferry', 'challenge'].includes(d.role); scene.add(q);
      npcs.push({ ...d, c, mark: q, lab, y: H(d.x, d.z) });
    }
    // canaleta (sluice) en el arroyo
    const sl = new T.Group(); const tr = new T.Mesh(BOX, mat(0x8a5a30)); tr.scale.set(1.4, .6, 6); sl.add(tr); sl.position.set(-48 * K, .6, 10 * K); sl.rotation.y = .5; scene.add(sl); decor.sluice = sl; sl.visible = false;
  }
  const zsigns = [];
  function zoneMarks() {
    for (const k in ZPOS) {
      const z = RD.ZONES[k], p = ZPOS[k]; const hy = H(p.dig[0], p.dig[1]);
      const patch = new T.Mesh(new T.CircleGeometry(4.2, 20), SM({ color: z.lava ? 0x3a2a24 : k == 9 || k == 8 ? 0xc8d8e0 : 0x7a5a3a, roughness: 1, transparent: true, opacity: .85, depthWrite: false }));
      patch.rotation.x = -PI / 2; patch.position.set(p.dig[0], hy + .06, p.dig[1]); scene.add(patch);
      const sign = textSprite(z.n + ' · Dureza ' + z.t + (z.lv ? ' · Nv ' + z.lv : ''), { size: .75, bg: 'rgba(90,50,10,.85)' }); sign.position.set(p.dig[0], hy + 4.2, p.dig[1]); scene.add(sign); zsigns.push(sign);
      const post = new T.Mesh(BOX, mat(0x6a4224)); post.scale.set(.2, 3.4, .2); post.position.set(p.dig[0], hy + 1.7, p.dig[1]); scene.add(post);
    }
  }
  function voidPortal() { const g = new T.Group(); const r1 = new T.Mesh(new T.TorusGeometry(3.4, .45, 10, 36), SM({ color: 0x6a2aff, emissive: 0x5a1aff, emissiveIntensity: 1.6 }));
    r1.rotation.x = PI / 2; g.add(r1); const d = new T.Mesh(new T.CircleGeometry(3.2, 32), new T.MeshBasicMaterial({ color: 0x120020, transparent: true, opacity: .85 })); d.rotation.x = -PI / 2; d.position.y = .05; g.add(d);
    const pl = PL(0x8a3aff, 2.5, 30, 2); pl.position.y = 3; g.add(pl); g.position.set(VOID.x, .15, VOID.z); g.visible = false; scene.add(g); decor.void = g }
  // ---------- personajes extra (otros buscadores) y globos de diálogo ----------
  const chars = [], bubbles = [];
  function addChar(o) { const c = blocky(o), y = H(o.x, o.z); c.g.position.set(o.x, y, o.z); scene.add(c.g);
    const lab = textSprite(o.name, { size: .75, bg: 'rgba(20,40,90,.7)' }); scene.add(lab);
    const tool = new T.Mesh(BOX, mat(0x9a8a7a)); tool.scale.set(.1, 1.4, .1); tool.position.set(0, -.9, .2); c.arms[1].add(tool);
    const pan = new T.Mesh(new T.CylinderGeometry(.5, .34, .14, 14), mat(0x9a6a4a, { metalness: .5, roughness: .4 })); pan.position.set(.64, 1.25, .7); pan.visible = false; c.g.add(pan);
    const ch = { ...o, c, lab, tool, pan, y, face: 0, act: null, actT: 0 }; chars.push(ch); return ch }
  function walkChar(ch, dt, tx, tz, sp = 5) { const dx = tx - ch.x, dz = tz - ch.z, d = hyp(dx, dz); if (d < .4) { ch.act = ch.act === 'walk' ? null : ch.act; return true }
    const st = Math.min(d, sp * dt); ch.x += dx / d * st; ch.z += dz / d * st; let df = Math.atan2(dx, dz) - ch.face; while (df > PI) df -= 2 * PI; while (df < -PI) df += 2 * PI; ch.face += df * Math.min(1, dt * 8); ch.act = 'walk'; return false }
  function bubble(target, txt, secs = 5) { for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].target === target) { scene.remove(bubbles[i].s); bubbles.splice(i, 1) }
    const t = txt.length > 84 ? txt.slice(0, 82).replace(/\s\S*$/, '') + '…' : txt, s = wrapSprite(t, { bg: 'rgba(255,255,255,.94)', color: '#1a2440' }); scene.add(s); bubbles.push({ target, s, until: clock + secs }) }
  function updChars(dt) { const p = player;
    for (const ch of chars) { const far = hyp(ch.x - p.x, ch.z - p.z) > 115; ch.c.g.visible = ch.lab.visible = !far; if (far) continue;
      ch.y = Math.max(H(ch.x, ch.z), waterAt(ch.x, ch.z) - 1.1); ch.c.g.position.set(ch.x, ch.y, ch.z); ch.c.g.rotation.y = ch.face; ch.lab.position.set(ch.x, ch.y + 3.4, ch.z);
      const c = ch.c; ch.pan.visible = ch.act === 'shake'; ch.tool.visible = ch.act !== 'shake';
      if (ch.act === 'walk') { animWalk(c, dt, 5); c.arms[0].rotation.z = 0 }
      else if (ch.act === 'dig') { ch.actT += dt * 5; const a = Math.sin(ch.actT); c.arms[1].rotation.x = -1.2 + a * .9; c.arms[0].rotation.x = -.8 + a * .5; c.legs[0].rotation.x = c.legs[1].rotation.x = 0 }
      else if (ch.act === 'shake') { ch.actT += dt * 18; c.arms[0].rotation.x = c.arms[1].rotation.x = -1.35; ch.pan.position.x = .64 + Math.sin(ch.actT) * .1; c.legs[0].rotation.x = c.legs[1].rotation.x = 0 }
      else { c.legs[0].rotation.x = c.legs[1].rotation.x = 0; c.arms[0].rotation.x = c.arms[1].rotation.x = 0 } }
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i], t = b.target; if (clock > b.until) { scene.remove(b.s); b.s.material.map.dispose(); b.s.material.dispose(); bubbles.splice(i, 1); continue }
      const y = t.c && t.c.g ? t.c.g.position.y : t.y; b.s.position.set(t.x, y + (t.mark ? 5.2 : 3.9), t.z) } }
  // ---------- partículas y gemas ----------
  const parts = [], gems = [];
  const pGeo = new T.BoxGeometry(.18, .18, .18);
  function burst(x, y, z, color, n, sp = 4, up = 6) { for (let i = 0; i < n; i++) { const m = new T.Mesh(pGeo, new T.MeshBasicMaterial({ color })); m.position.set(x, y, z); scene.add(m);
    parts.push({ m, vx: (Math.random() - .5) * sp, vy: Math.random() * up + 1, vz: (Math.random() - .5) * sp, life: .7 + Math.random() * .5 }) } }
  function gem(color, rar) { const m = new T.Mesh(OCT, SM({ color, emissive: color, emissiveIntensity: rar >= 4 ? .9 : .3, metalness: .3, roughness: .25 }));
    m.scale.setScalar(.22 + rar * .05); const p = player.c.g.position; m.position.set(p.x + Math.sin(player.face) * 1.2, p.y + 1.6, p.z + Math.cos(player.face) * 1.2); scene.add(m);
    gems.push({ m, t: 0, ox: (Math.random() - .5) * 2.4, oz: (Math.random() - .5) * 2.4 }) }
  const ripples = [];
  function ripple(x, y, z, col = 0xffffff) { const m = new T.Mesh(new T.RingGeometry(.3, .55, 24), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .7, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -PI / 2; m.position.set(x, y + .05, z); scene.add(m); ripples.push({ m, t: 0 }) }
  function updRipples(dt) { for (let i = ripples.length - 1; i >= 0; i--) { const r = ripples[i]; r.t += dt; r.m.scale.setScalar(1 + r.t * 5); r.m.material.opacity = .7 * (1 - r.t / 1.2); if (r.t > 1.2) { scene.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); ripples.splice(i, 1) } } }
  // tótems colocados
  const totems = [];
  function placeTotem(kind, x, z, until) { const g = new T.Group(); const col = kind === 'luck' ? 0x3aff7a : 0xff7a3a;
    const p = new T.Mesh(BOX, mat(0x6a4a2a)); p.scale.set(.6, 3, .6); p.position.y = 1.5; g.add(p);
    const top = new T.Mesh(OCT, SM({ color: col, emissive: col, emissiveIntensity: 1.2 })); top.scale.setScalar(.6); top.position.y = 3.6; g.add(top);
    const ring = new T.Mesh(new T.RingGeometry(17.5, 18, 48), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .45, side: T.DoubleSide })); ring.rotation.x = -PI / 2; ring.position.y = .2; g.add(ring);
    g.position.set(x, H(x, z), z); scene.add(g); totems.push({ g, kind, x, z, until, top }) }
  // ---------- controles ----------
  const input = { jx: 0, jy: 0, jump: false }; let yaw = PI * .75, pitch = .3, camDist = 11, effD = 11;
  const Kb = {};
  addEventListener('keydown', e => { if (e.target && e.target.tagName === 'INPUT') return; Kb[e.key.toLowerCase()] = true });
  addEventListener('keyup', e => { Kb[e.key.toLowerCase()] = false });
  function bindTouch(el, joyEl, knobEl) {
    let joyId = null, lookId = null, jx0 = 0, jy0 = 0, lx = 0, ly = 0;
    el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && e.clientX < innerWidth * .42 && joyId === null) { joyId = e.pointerId; jx0 = e.clientX; jy0 = e.clientY; joyEl.style.left = jx0 + 'px'; joyEl.style.top = jy0 + 'px'; joyEl.style.display = 'block' } else if (lookId === null) { lookId = e.pointerId; lx = e.clientX; ly = e.clientY } try { el.setPointerCapture(e.pointerId) } catch (_) { } });
    el.addEventListener('pointermove', e => { if (e.pointerId === joyId) { let dx = e.clientX - jx0, dy = e.clientY - jy0; const l = hyp(dx, dy), m = 46; if (l > m) { dx = dx / l * m; dy = dy / l * m } input.jx = dx / m; input.jy = dy / m; knobEl.style.transform = `translate(${dx}px,${dy}px)` }
      else if (e.pointerId === lookId) { yaw -= (e.clientX - lx) * .006 * W.sens; pitch = clamp(pitch + (e.clientY - ly) * .004 * W.sens, -.85, 1.3); lx = e.clientX; ly = e.clientY } });
    const up = e => { if (e.pointerId === joyId) { joyId = null; input.jx = input.jy = 0; joyEl.style.display = 'none'; knobEl.style.transform = '' } if (e.pointerId === lookId) lookId = null };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { camDist = clamp(camDist + e.deltaY * .01, 5, 22) }, { passive: true });
  }
  // ---------- actualización ----------
  let shake = 0;
  function update(dt, st) {
    clock += dt; const p = player, c = p.c;
    // movimiento
    let mx = input.jx, mz = input.jy; const kx = (Kb.d || Kb.arrowright ? 1 : 0) - (Kb.a || Kb.arrowleft ? 1 : 0), kz = (Kb.s || Kb.arrowdown ? 1 : 0) - (Kb.w || Kb.arrowup ? 1 : 0); if (kx || kz) { mx = kx; mz = kz }
    if (st.frozen) { mx = 0; mz = 0 } else if (hyp(mx, mz) <= .08 && st.autoGo) { const dx = st.autoGo.x - p.x, dz = st.autoGo.z - p.z, d = hyp(dx, dz); if (d > 1) { const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx; mx = (dx * rx + dz * rz) / d; mz = -(dx * fx + dz * fz) / d } }
    const mag = Math.min(1, hyp(mx, mz)); let v = 0;
    if (mag > .08) { const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx, vx = fx * -mz + rx * mx, vz = fz * -mz + rz * mx, l = hyp(vx, vz) || 1;
      v = (mag > .92 || Kb.shift ? 15 : 9) * mag * (st.speedMult || 1); const nx = p.x + vx / l * v * dt, nz = p.z + vz / l * v * dt;
      const canGo = (x, z) => { const h0 = Math.max(H(p.x, p.z), onBridge(p.x, p.z) ? 1.2 : -9), h1 = Math.max(H(x, z), onBridge(x, z) ? 1.2 : -9), L = hyp(x - p.x, z - p.z) || .01; return h1 > -2.7 && h1 - h0 < Math.max(.3, 1.35 * L) && h0 - h1 < Math.max(.8, 2.2 * L) };
      if (canGo(nx, nz)) { p.x = nx; p.z = nz } else if (canGo(nx, p.z)) p.x = nx; else if (canGo(p.x, nz)) p.z = nz; let df = Math.atan2(vx, vz) - p.face; while (df > PI) df -= 2 * PI; while (df < -PI) df += 2 * PI; p.face += df * Math.min(1, dt * 10) }
    for (const s of solids) { const r = .6; if (p.x > s.x0 - r && p.x < s.x1 + r && p.z > s.z0 - r && p.z < s.z1 + r) { const a = p.x - (s.x0 - r), b = (s.x1 + r) - p.x, cc = p.z - (s.z0 - r), d = (s.z1 + r) - p.z, m = Math.min(a, b, cc, d); if (m === a) p.x -= a; else if (m === b) p.x += b; else if (m === cc) p.z -= cc; else p.z += d } }
    let g = Math.max(H(p.x, p.z), waterAt(p.x, p.z) - 1.1); if (bridgeSeg) { const dx = p.x - bridgeSeg.x, dz = p.z - bridgeSeg.z, al = -dx * Math.sin(bridgeSeg.ra) + dz * Math.cos(bridgeSeg.ra), ac = dx * Math.cos(bridgeSeg.ra) + dz * Math.sin(bridgeSeg.ra); if (Math.abs(al) < bridgeSeg.len && Math.abs(ac) < 1.9) g = Math.max(g, 1.2) }
    if ((input.jump || Kb[' ']) && p.y <= g + .05) { p.vy = 9; input.jump = false }
    p.vy -= 26 * dt; p.y += p.vy * dt; if (p.y < g) { p.y = g; p.vy = 0 }
    c.g.position.set(p.x, p.y, p.z); c.g.rotation.y = p.face;
    if (p.act === 'dig') { p.actT += dt * 5; const a = Math.sin(p.actT) ; c.arms[1].rotation.x = -1.2 + a * .9; c.arms[0].rotation.x = -.8 + a * .5; c.legs[0].rotation.x = c.legs[1].rotation.x = 0 }
    else if (p.act === 'shake') { p.actT += dt * 22; c.arms[0].rotation.x = c.arms[1].rotation.x = -1.35; panM.position.x = .64 + Math.sin(p.actT) * .12 * (shake > 0 ? 1 : .2); c.arms[0].rotation.z = Math.sin(p.actT) * .1 }
    else { animWalk(c, dt, v); c.arms[0].rotation.z = 0 }
    shake = Math.max(0, shake - dt);
    const usePan = p.act === 'shake'; panM.visible = usePan || (st.panFill > 0 && p.act !== 'dig'); shovelM.visible = !panM.visible;
    if (panM.visible && p.act !== 'shake') { panM.position.set(.64, 1.25, .75); c.arms[0].rotation.x = c.arms[1].rotation.x = -1.2 }
    panDirt.visible = st.panFill > 0; panDirt.scale.y = .3 + st.panFill * 2;
    // cámara
    const inCave = curBio === 'cave' || curBio === 'secret'; effD = lerp(effD, inCave ? Math.min(camDist, 6.5) : camDist, Math.min(1, dt * 4)); const ep = Math.max(.04, inCave ? Math.min(pitch, .35) : pitch), lookUp = pitch < .1 ? (.1 - pitch) * effD * 2.4 : 0;
    const hx = p.x, hy = p.y + 2.4, hz = p.z, cp = Math.cos(ep); let cx = hx + Math.sin(yaw) * effD * cp, cy = hy + effD * Math.sin(ep), cz = hz + Math.cos(yaw) * effD * cp;
    for (let k = 1; k <= 4; k++) { const f = k / 4, sx = lerp(hx, cx, f), sz = lerp(hz, cz, f), sy = lerp(hy, cy, f), gh = H(sx, sz) + 1; if (sy < gh) cy += (gh - sy) / f } cy = Math.max(cy, H(cx, cz) + 1.2, waterAt(cx, cz) + .6); camera.position.lerp(new T.Vector3(cx, cy, cz), Math.min(1, dt * 10)); camera.lookAt(hx, hy + lookUp, hz); if (W.cam) { camera.position.set(W.cam.x, W.cam.y, W.cam.z); camera.lookAt(W.cam.lx, W.cam.ly, W.cam.lz) } for (const sp of allLabels) { if (!sp.visible || !sp.parent) continue; sp.getWorldPosition(_lv); const d = camera.position.distanceTo(_lv), f = W.cam ? 1e-4 : Math.max(.32, Math.min(1, d / 20)); sp.scale.set(sp.userData.bw * f, sp.userData.bh * f, 1) } if (camShakeA > 0) { camShakeA = Math.max(0, camShakeA - dt * 2); camera.position.x += (Math.random() - .5) * camShakeA; camera.position.y += (Math.random() - .5) * camShakeA } updBeacon();
    // NPCs miran al jugador
    for (const n of npcs) { if (!n.c.legs) continue; const d = hyp(n.x - p.x, n.z - p.z); if (d < 14) { const tgt = Math.atan2(p.x - n.x, p.z - n.z); n.c.g.rotation.y += (tgt - n.c.g.rotation.y) * Math.min(1, dt * 4) } n.c.head.position.y = 2.45 + Math.sin(clock * 2 + n.c.ph) * .02 }
    for (const w of waypoints) if (w.on) w.cr.rotation.y += dt * 1.5;
    if (decor.altarCr) { decor.altarCr.rotation.y += dt; decor.altarCr.position.y = 2.2 + Math.sin(clock * 2) * .2 }
    // agua
    waterTex.offset.x = clock * .02; waterTex.offset.y = clock * .013;
    // partículas
    for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; q.vy -= 18 * dt; q.m.position.x += q.vx * dt; q.m.position.y += q.vy * dt; q.m.position.z += q.vz * dt; if (q.life <= 0) { scene.remove(q.m); q.m.geometry !== pGeo && q.m.geometry.dispose(); q.m.material.dispose(); parts.splice(i, 1) } }
    for (let i = gems.length - 1; i >= 0; i--) { const q = gems[i]; q.t += dt; q.m.rotation.y += dt * 4; q.m.position.y += dt * (2.5 - q.t * 1.6); q.m.position.x += q.ox * dt; q.m.position.z += q.oz * dt; if (q.t > 1.6) { scene.remove(q.m); q.m.material.dispose(); gems.splice(i, 1) } }
    for (let i = totems.length - 1; i >= 0; i--) { const t = totems[i]; t.top.rotation.y += dt * 2; if (Date.now() > t.until) { scene.remove(t.g); totems.splice(i, 1) } }
    updChars(dt); updRipples(dt);
    cullT -= dt; if (cullT <= 0) { cullT = .5; const pi = (island(p.x / K, p.z / K) || MAIN).k;
      for (const k in vegByIsle) for (const im of vegByIsle[k]) im.visible = k === pi;
      for (const n of npcs) { const d = hyp(n.x - p.x, n.z - p.z), v = d < 115; n.c.g.visible = v; if (n.lab) n.lab.visible = v; if (n.mark) n.mark.visible = v && n.markOn !== false }
      for (const w of waypoints) w.g.visible = hyp(w.x - p.x, w.z - p.z) < 170;
      for (const g of housesG) g.visible = hyp(g.position.x - p.x, g.position.z - p.z) < 190 }
    for (const sg of zsigns) { const d = hyp(sg.position.x - p.x, sg.position.z - p.z); sg.material.opacity = d < 9 ? .12 : d < 14 ? (d - 9) / 5 : 1 }
    // vacío
    if (decor.void) { decor.void.visible = !!st.voidOpen; decor.void.rotation.y += dt * 1.5 }
    
    decor.sluice.visible = st.sluice >= 0;
    // día y noche
    const t = (clock / 600 + .3) % 1, el = Math.sin(t * 2 * PI), day = clamp(el * 2 + .35, 0, 1);
    const top = new T.Color(0x0a1028).lerp(new T.Color(0x4a8ad8), day), bot = new T.Color(0x1a2240).lerp(new T.Color(0xcfe6f8), day);
    const ev = st.event; if (ev) { evMix = Math.min(1, evMix + dt * .6); evTop.setHex(ev.top); evBot.setHex(ev.bot); evNight = ev.night ? 1 : 0 } else evMix = Math.max(0, evMix - dt * .4);
    const nd = lerp(day, Math.min(day, .12), evMix * evNight); if (evMix > 0) { top.copy(new T.Color(0x0a1028).lerp(new T.Color(0x4a8ad8), nd)).lerp(evTop, .8 * evMix); bot.copy(new T.Color(0x1a2240).lerp(new T.Color(0xcfe6f8), nd)).lerp(evBot, .7 * evMix) }
    // ambiente de cada isla (y de la cueva)
    const bio = biomeAt(p.x, p.z), B = BIOME[bio]; bioTop.lerp(new T.Color(B ? B.top : 0), Math.min(1, dt * 1.5)); bioBot.lerp(new T.Color(B ? B.bot : 0), Math.min(1, dt * 1.5)); bioAmt = lerp(bioAmt, B ? B.a : 0, Math.min(1, dt * 1.5));
    if (bioAmt > .01) { top.lerp(bioTop, bioAmt * (1 - evMix * .6)); bot.lerp(bioBot, bioAmt * (1 - evMix * .6)) }
    scene.fog.far = lerp(fogFar, bio === 'cave' || bio === 'secret' ? 70 : fogFar, bioAmt); curBio = bio;
    weather(dt, ev, nd, p);
    skyU.top.value.copy(top); skyU.bot.value.copy(bot); scene.fog.color.copy(bot); decor.sky.position.copy(camera.position);
    sun.intensity = .25 + 1.35 * (evMix ? lerp(day, Math.min(day, .2), evMix * evNight) : day) + flash * 2; hemi.intensity = .35 + .4 * nd - evMix * evNight * .15 + flash * 1.5; if (ev && ev.k === 'blood') hemi.color.setHex(0xff8a8a); else if (ev && ev.k === 'aurora') hemi.color.setHex(0xa0ffd8); else hemi.color.setHex(0xdfefff); sun.position.set(p.x + Math.cos(t * 2 * PI) * 60, p.y + Math.max(20, el * 90), p.z + 40); sun.target.position.set(p.x, p.y, p.z);
    renderer.toneMappingExposure = .82 + (1 - day) * .3 * (1 - evMix * evNight) - evMix * evNight * .25 + flash * .8;
    const caveK = (curBio === 'cave' || curBio === 'secret') ? bioAmt : 0; if (caveK > .01) { sun.intensity *= 1 - .9 * caveK; hemi.intensity = lerp(hemi.intensity, LITE ? .32 : .12, caveK); hemi.color.setHex(0xa090ff); scene.fog.near = lerp(70, 6, caveK) } else scene.fog.near = 70;
    if (torch) { torch.intensity = 1.6 * caveK; torch.position.set(p.x, p.y + 3, p.z) } caveFx(dt, caveK, p);
    afkT += dt; if (!W.afk || afkT > 1) { afkT = 0; renderer.render(scene, camera) }
  }
  // ---------- marcador de objetivo (columna de luz) y temblor de cámara ----------
  let beacon = null, camShakeA = 0;
  function setTarget(x, z, color = 0xffd23f) { if (!beacon) { const g = new T.Group(); const m = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 120, 16, 1, true), new T.MeshBasicMaterial({ color, transparent: true, opacity: .28, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
      m.position.y = 60; g.add(m); const r = new T.Mesh(new T.RingGeometry(2.2, 2.8, 32), new T.MeshBasicMaterial({ color, transparent: true, opacity: .8, side: T.DoubleSide, depthWrite: false })); r.rotation.x = -PI / 2; r.position.y = .3; g.add(r); scene.add(g); beacon = { g, m, r } }
    if (x == null) { beacon.g.visible = false; return } beacon.g.visible = true; beacon.m.material.color.setHex(color); beacon.r.material.color.setHex(color); beacon.g.position.set(x, Math.max(H(x, z), waterAt(x, z)), z); beacon.x = x; beacon.z = z }
  function updBeacon() { if (!beacon || !beacon.g.visible) return; const d = hyp(player.x - beacon.x, player.z - beacon.z); beacon.m.material.opacity = d < 10 ? .08 : .28 + Math.sin(clock * 3) * .06; beacon.r.scale.setScalar(1 + Math.sin(clock * 4) * .15) }
  // ---------- ambientes ----------
  const BIOME = { cald: { top: 0x6a2a18, bot: 0xe8946a, a: .75, wx: 'embers' }, snow: { top: 0x7ac0f0, bot: 0xe4f6ff, a: .8, wx: 'lsnow' }, sak: { top: 0xf08ac0, bot: 0xffe2f2, a: .8, wx: 'petals' }, cave: { top: 0x140a26, bot: 0x3a2a5a, a: .9 }, secret: { top: 0x061a30, bot: 0x2a6a9a, a: .95 }, des: { top: 0xd8a050, bot: 0xfff0c8, a: .7, wx: 'dust' } };
  const bioTop = new T.Color(), bioBot = new T.Color(); let bioAmt = 0, curBio = 'main', fogFar = 360;
  function biomeAt(x, z) { x /= K; z /= K; if (hyp(x - SECRET.x, z - SECRET.z) < 13) return 'secret'; if (hyp(x - CAVE.x, z - CAVE.z) < CAVE.r + 4) return 'cave'; const isl = island(x, z); return isl ? isl.k : 'main' }
  // ---------- clima de eventos ----------
  let evMix = 0, evNight = 0, flash = 0, boltT = 5, wx = null; const evTop = new T.Color(), evBot = new T.Color();
  function makeWeather() {
    const N = 1400, g = new T.BufferGeometry(), pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 70; pos[i * 3 + 1] = Math.random() * 40; pos[i * 3 + 2] = (Math.random() - .5) * 70 }
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); const pm = new T.PointsMaterial({ color: 0xffffff, size: .35, transparent: true, opacity: .9, depthWrite: false });
    const pts = new T.Points(g, pm); pts.frustumCulled = false; pts.visible = false; scene.add(pts);
    // estrellas
    const sg = new T.BufferGeometry(), sp = new Float32Array(900 * 3); for (let i = 0; i < 900; i++) { const a = Math.random() * 6.283, e = Math.random() * 1.3 + .1, r = 450; sp[i * 3] = Math.cos(a) * Math.cos(e) * r; sp[i * 3 + 1] = Math.sin(e) * r; sp[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r }
    sg.setAttribute('position', new T.BufferAttribute(sp, 3)); const stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false })); stars.frustumCulled = false; scene.add(stars);
    // meteoritos
    const mets = []; for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.CylinderGeometry(.25, .02, 14, 6), new T.MeshBasicMaterial({ color: 0xd8b0ff, fog: false, transparent: true, opacity: .9 })); m.visible = false; scene.add(m); mets.push({ m, t: Math.random() * 3 }) }
    // luna (sangre / eclipse)
    const moon = new T.Mesh(new T.SphereGeometry(18, 24, 16), new T.MeshBasicMaterial({ color: 0xff2a2a, fog: false })); moon.visible = false; scene.add(moon);
    const corona = new T.Mesh(new T.RingGeometry(18, 30, 48), new T.MeshBasicMaterial({ color: 0xffe8b0, transparent: true, opacity: .55, side: T.DoubleSide, fog: false, blending: T.AdditiveBlending, depthWrite: false })); corona.visible = false; scene.add(corona);
    // arcoíris
    const rb = new T.Group(); ['#ff3a3a', '#ff9a2a', '#ffe83a', '#4ad04a', '#3a8aff', '#5a3ad0', '#a03ad0'].forEach((c, i) => { const m = new T.Mesh(new T.TorusGeometry(160 - i * 5, 2.6, 6, 64, PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .4, fog: false, depthWrite: false })); rb.add(m) }); rb.visible = false; scene.add(rb);
    // aurora: cortinas de luz
    const au = new T.Group(); for (let i = 0; i < 4; i++) { const gm = new T.PlaneGeometry(260, 70, 40, 1); const m = new T.Mesh(gm, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, uniforms: { t: { value: 0 }, c1: { value: new T.Color(i % 2 ? 0x3affa0 : 0x5affd0) }, c2: { value: new T.Color(i % 2 ? 0xb05aff : 0x3a8aff) } },
      vertexShader: 'uniform float t;varying vec2 vU;void main(){vU=uv;vec3 p=position;p.z+=sin(p.x*.03+t*.6)*18.+sin(p.x*.011-t*.3)*30.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: 'uniform float t;uniform vec3 c1;uniform vec3 c2;varying vec2 vU;void main(){float a=pow(vU.y,1.6)*(1.-vU.y)*2.6*(.6+.4*sin(vU.x*30.+t*2.));gl_FragColor=vec4(mix(c1,c2,vU.y),a*.55);}' }));
      m.position.set((i - 1.5) * 40, 140 + i * 12, -260 + i * 30); m.rotation.x = -.25; au.add(m) } au.visible = false; scene.add(au);
    wx = { pts, pm, stars, mets, moon, corona, rb, au } }
  function weather(dt, ev, nd, p) { if (!wx) makeWeather(); const k = (ev && ev.wx) || (BIOME[curBio] && BIOME[curBio].wx), cam = camera.position, fw = new T.Vector3(); camera.getWorldDirection(fw); fw.y = 0; fw.normalize(); const sky = (d, h, side = 0) => new T.Vector3(cam.x + fw.x * d - fw.z * side, h, cam.z + fw.z * d + fw.x * side);
    // nieve / lluvia
    const fall = k === 'snow' || k === 'lsnow' ? 'snow' : (k === 'rain' || k === 'storm') ? 'rain' : k === 'petals' ? 'petals' : k === 'embers' ? 'embers' : k === 'dust' ? 'dust' : null; const wAmt = ev && ev.wx ? evMix : bioAmt; wx.pts.visible = !!fall && wAmt > .05;
    if (wx.pts.visible) { const a = wx.pts.geometry.attributes.position, v = { snow: 3, rain: 32, petals: 1.6, embers: -2.2, dust: .5 }[fall]; wx.pm.size = { snow: .35, rain: .12, petals: .45, embers: .22, dust: .18 }[fall]; wx.pm.color.setHex({ snow: 0xffffff, rain: 0x9ac8ff, petals: 0xffa8d4, embers: 0xff8a3a, dust: 0xf0d8a0 }[fall]); wx.pm.opacity = .9 * wAmt;
      for (let i = 0; i < a.count; i++) { let y = a.getY(i) - v * dt; if (fall === 'snow' || fall === 'petals' || fall === 'dust') a.setX(i, a.getX(i) + (fall === 'dust' ? 6 : Math.sin(clock + i) * (fall === 'petals' ? 1.4 : .6)) * dt); if (y < 0) y += 40; if (y > 40) y -= 40; a.setY(i, y) } a.needsUpdate = true; wx.pts.position.set(p.x, p.y - 8, p.z) }
    // rayos
    flash = Math.max(0, flash - dt * 3); if (k === 'storm') { boltT -= dt; if (boltT <= 0) { boltT = 3 + Math.random() * 7; flash = 1; setTimeout(() => { flash = .7 }, 120); W.onThunder && setTimeout(W.onThunder, 300 + Math.random() * 900) } }
    // estrellas
    wx.stars.material.opacity = Math.max(0, 1 - nd * 1.6) * (k === 'stars' ? 1 : .7); wx.stars.position.copy(cam);
    // meteoritos
    for (const m of wx.mets) { m.m.visible = k === 'meteors' || (ev && ev.admin); if (!m.m.visible) continue; m.t -= dt; if (m.t <= 0) { m.t = 1.4 + Math.random() * 2.5; const q = sky(120 + Math.random() * 150, 0, (Math.random() - .5) * 300); m.x = q.x; m.z = q.z; m.y = 170 + Math.random() * 40 }
      m.y -= dt * 90; m.x += dt * 70; m.m.position.set(m.x, m.y, m.z); m.m.rotation.z = -.9 }
    // luna / eclipse
    const moonOn = ev && (ev.k === 'blood' || ev.k === 'eclipse'); wx.moon.visible = wx.corona.visible = false;
    if (moonOn) { wx.moon.visible = true; wx.moon.position.copy(sky(300, cam.y + 120, 90)); wx.moon.material.color.setHex(ev.k === 'blood' ? 0xc81a1a : 0x050308);
      if (ev.k === 'eclipse') { wx.corona.visible = true; wx.corona.position.copy(wx.moon.position); wx.corona.lookAt(cam); wx.corona.material.opacity = .45 + Math.sin(clock * 2) * .1 } }
    wx.rb.visible = ev && (ev.k === 'rainbow' || ev.admin); if (wx.rb.visible) { wx.rb.position.copy(sky(230, -20)); wx.rb.lookAt(cam.x, -20, cam.z); wx.rb.children.forEach(m => m.material.opacity = .38 * evMix) }
    wx.au.visible = ev && (ev.k === 'aurora' || ev.admin); if (wx.au.visible) { wx.au.position.set(cam.x, 0, cam.z); wx.au.rotation.y = Math.atan2(-fw.x, -fw.z); wx.au.children.forEach(m => m.material.uniforms.t.value = clock) } }
  // Zona donde estás: se cava en cualquier parte de la orilla cerca del cartel y se sacude en cualquier agua de la zona
  function zoneAt(x, z) { let dig = null, pan = null, bd = 1e9, bp = 1e9; const inWater = waterAt(x, z) > H(x, z) + .25;
    for (const k in ZPOS) { const q = ZPOS[k], dd = hyp(x - q.dig[0], z - q.dig[1]), dp = Math.min(hyp(x - q.pan[0], z - q.pan[1]), dd);
      if (!inWater && dd < 16 && dd < bd) { bd = dd; dig = +k } if (inWater && dp < 42 && dp < bp) { bp = dp; pan = +k } } return { dig, pan } }
  function nearNPC(x, z) { let best = null, bd = 3.6; for (const n of npcs) { const d = hyp(n.x - x, n.z - z); if (d < bd) { bd = d; best = n } } return best }
  function setGear(sc, pc) { shovelBlade.material.color.set(sc); panMat.color.set(pc) }
  function teleport(x, z) { player.x = x; player.z = z; player.y = H(x, z) + 1; player.vy = 0 }
  function minimap(cv) { const W2 = cv.width, x = cv.getContext('2d'), img = x.createImageData(W2, W2);
    for (let j = 0; j < W2; j++) for (let i = 0; i < W2; i++) { const wx = MAPC.x + (i / W2 - .5) * MAPW, wz = MAPC.z + (j / W2 - .5) * MAPW, h = Hd(wx, wz), o = (j * W2 + i) * 4; let r, g, b;
      const isl = island(wx, wz); if (h < 0) { r = 40; g = 130; b = 190 } else if (isl === SNOW) { r = g = 225; b = 240 } else if (isl === CALD) { r = 90; g = 64; b = 56; if (hyp(wx - 338, wz - 30) < 9) { r = 255; g = 90; b = 20 } } else if (hyp(wx - CAVE.x, wz - CAVE.z) < CAVE.r) { r = 110; g = 80; b = 160 } else if (h < 1) { r = 216; g = 192; b = 138 } else if (h > 10) { r = 130; g = 130; b = 125 } else { r = 95; g = 154; b = 72 }
      img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255 }
    x.putImageData(img, 0, 0); return img }
  return { scene: () => scene, solids, Hd, SECRET, CAVE, coastPt: (k, a, off) => { const isl = ISLES.find(i => i.k === k); const q = coastPt(isl, a, off); return [q[0] * K, q[1] * K] }, mat: (c, o) => mat(c, o), textSprite: (t, o) => textSprite(t, o), waypoints, setWay, nearWay, islandAt: (x, z) => { const i = island(x / K, z / K); return i ? i.k : null }, biome: () => curBio, ripple, waterAt, moving: () => hyp(input.jx, input.jy) > .08 || Kb.w || Kb.a || Kb.s || Kb.d, addChar, walkChar, bubble, chars, gemAt: (x, y, z, color, rar) => { const m = new T.Mesh(OCT, SM({ color, emissive: color, emissiveIntensity: .6 })); m.scale.setScalar(.25 + rar * .05); m.position.set(x, y, z); scene.add(m); gems.push({ m, t: 0, ox: (Math.random() - .5) * 2, oz: (Math.random() - .5) * 2 }) }, build, update, H, ZPOS, VOID, npcs, player: () => player, input, bindTouch, burst, gem, placeTotem, totems, zoneAt, nearNPC, setGear, teleport, minimap, hyp, K, mapUV: (x, z) => [(x / K - MAPC.x) / MAPW + .5, (z / K - MAPC.z) / MAPW + .5], DOCKS: Object.fromEntries(Object.entries(DOCKS).map(([k, v]) => [k, [v[0] * K, v[1] * K]])), sens: 1, _pitch: v => pitch = v, _yaw: v => yaw = v, setTarget, camShake: a => camShakeA = Math.max(camShakeA, a), shakeKick: () => shake = .15, camYaw: () => yaw };
})();
