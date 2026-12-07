// Vida Rápida — ciudad viva: negocios con vidrieras, carteles, estacionados, semáforos, mobiliario, estaciones de servicio y peatones
(function () {
  const C0 = window.CITY = {}; C0.init = function () {
  const T = THREE, C = C0, CELL = W.CELL, H = 4, R2 = 13, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], hyp = Math.hypot;
  let seed = 11; const sr = () => (seed = (seed * 16807) % 2147483647) / 2147483647, spick = a => a[Math.floor(sr() * a.length)];
  const scene = W.scene();

  // ---------- atlas de vidrieras (8 x 4) ----------
  const SHOPS = {
    sur: [['KIOSCO 24H', '#e02a2a', 'shop'], ['ALMACÉN DON JOSÉ', '#2a7a3a', 'shop'], ['PIZZERÍA NAPOLI', '#d06a1a', 'food'], ['FARMACIA', '#1a9a4a', 'pharma'], ['PELUQUERÍA', '#8a3ab0', 'hair'], ['VERDULERÍA', '#3a9a2a', 'veg'], ['LAVADERO', '#2a6ab0', 'shop'], ['FERRETERÍA', '#b06a1a', 'shop'], ['ROTISERÍA', '#c04a1a', 'food'], ['LOTERÍA', '#d0a010', 'shop']],
    centro: [['CAFÉ CENTRAL', '#5a3a2a', 'food'], ['ROPA URBANA', '#111111', 'cloth'], ['BANCO ÁGUILA', '#1a3a7a', 'bank'], ['SUSHI KO', '#c01a2a', 'food'], ['JOYERÍA BRILLO', '#1a1a1a', 'jewel'], ['CELULARES', '#1a6ad0', 'shop'], ['HELADERÍA', '#e05aa0', 'food'], ['LIBRERÍA', '#6a4a2a', 'shop'], ['GYM POWER', '#d01a1a', 'gym'], ['PERFUMERÍA', '#9a2a8a', 'shop']],
    puerto: [['BAR EL ANCLA', '#2a4a6a', 'bar'], ['PESCADERÍA', '#1a6a8a', 'food'], ['TATUAJES', '#111111', 'hair'], ['REPUESTOS', '#c06a10', 'shop'], ['CANTINA', '#8a1a1a', 'bar'], ['DEPÓSITO 7', '#3a3a3a', 'garage']]
  };
  const SPECIAL = [['TALLER DEL TANO', '#1a7a3a', 'garage'], ['BAR LA NOCHE', '#4a1a6a', 'bar'], ['AUTOS PREMIUM', '#0a2a5a', 'show'], ['GALPÓN 9', '#3a2a1a', 'garage'], ['SUPER DÍA', '#d01a1a', 'super'], ['PETRO SUR 24H', '#1a5ab0', 'shop'], ['ARMERÍA EL TIRO', '#3a3a2a', 'guns']];
  const all = [...SHOPS.sur, ...SHOPS.centro, ...SHOPS.puerto, ...SPECIAL], cellOf = {};
  const atlas = document.createElement('canvas'); atlas.width = 1024; atlas.height = 512; const g = atlas.getContext('2d');
  all.forEach((s, k) => { const cx = (k % 8) * 128, cy = Math.floor(k / 8) * 128; cellOf[s[0]] = k; drawShop(g, cx, cy, s) });
  function drawShop(g, x, y, [name, col, kind]) { g.save(); g.translate(x, y);
    g.fillStyle = '#1a1a1e'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = col; g.fillRect(2, 2, 124, 30); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(2, 2, 124, 6);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 17; g.font = `900 ${fs}px system-ui,sans-serif`; while (g.measureText(name).width > 116 && fs > 8) { fs--; g.font = `900 ${fs}px system-ui,sans-serif` } g.shadowColor = '#fff'; g.shadowBlur = 6; g.fillText(name, 64, 18); g.shadowBlur = 0;
    // interior iluminado
    const warm = kind === 'bar' ? ['#ffb070', '#a04020'] : kind === 'pharma' ? ['#e0fff0', '#80c0a0'] : kind === 'bank' ? ['#f0f4ff', '#a0a8c0'] : kind === 'garage' ? ['#d0c8b0', '#605a50'] : kind === 'gym' ? ['#ffe0e0', '#c08080'] : ['#fff4d8', '#d0a868'];
    const gr = g.createLinearGradient(0, 36, 0, 126); gr.addColorStop(0, warm[0]); gr.addColorStop(1, warm[1]); g.fillStyle = gr; g.fillRect(4, 36, 120, 88);
    g.fillStyle = 'rgba(0,0,0,.35)';
    if (kind === 'garage') { for (let i = 0; i < 9; i++) g.fillRect(4, 38 + i * 10, 120, 3); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(4, 96, 120, 28) }
    else if (kind === 'food' || kind === 'bar') { for (let i = 0; i < 3; i++) { g.fillRect(12 + i * 38, 92, 24, 4); g.fillRect(22 + i * 38, 96, 4, 22) } g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(8, 50, 112, 4); for (let i = 0; i < 10; i++) { g.fillStyle = ['#c03020', '#3a8a3a', '#d0a020', '#2a4aa0'][i % 4]; g.fillRect(12 + i * 11, 40, 6, 10) } }
    else if (kind === 'cloth') { g.fillRect(8, 52, 112, 3); for (let i = 0; i < 9; i++) { g.fillStyle = ['#d02a2a', '#2a6ad0', '#f0f0f0', '#1a1a1a', '#e0b020'][i % 5]; g.fillRect(12 + i * 12, 55, 9, 30) } g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(30, 95, 10, 28); g.fillRect(86, 95, 10, 28) }
    else if (kind === 'show') { g.fillStyle = '#c01020'; g.beginPath(); g.moveTo(14, 112); g.lineTo(24, 96); g.lineTo(60, 90); g.lineTo(84, 98); g.lineTo(114, 102); g.lineTo(114, 112); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(34, 113, 7, 0, 7); g.arc(98, 113, 7, 0, 7); g.fill() }
    else if (kind === 'guns') { g.fillStyle = 'rgba(0,0,0,.6)'; for (let r = 0; r < 3; r++) { g.fillRect(10, 50 + r * 22, 108, 3); for (let i = 0; i < 5; i++) { g.fillRect(14 + i * 21, 42 + r * 22, 16, 5); g.fillRect(14 + i * 21, 42 + r * 22, 4, 9) } } }
    else if (kind === 'pharma') { g.fillStyle = '#1aa050'; g.fillRect(54, 52, 20, 52); g.fillRect(38, 68, 52, 20) }
    else if (kind === 'jewel') { for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,230,120,.9)'; g.beginPath(); g.arc(18 + i * 19, 80, 4, 0, 7); g.fill() } g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(8, 86, 112, 8) }
    else if (kind === 'super') { for (let r = 0; r < 4; r++) for (let i = 0; i < 14; i++) { g.fillStyle = ['#e03a2a', '#2a9a4a', '#f0c020', '#2a6ad0', '#f0f0f0'][(i + r) % 5]; g.fillRect(6 + i * 8.5, 42 + r * 18, 6, 12) } }
    else { for (let r = 0; r < 3; r++) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(8, 56 + r * 22, 112, 3); for (let i = 0; i < 12; i++) { g.fillStyle = ['#d04030', '#3a8ad0', '#e0c030', '#4ab050'][(i + r) % 4]; g.fillRect(10 + i * 9.4, 45 + r * 22, 6, 10) } } }
    g.fillStyle = 'rgba(0,0,0,.45)'; if (kind !== 'garage' && kind !== 'show') g.fillRect(96, 70, 22, 54);
    g.strokeStyle = '#0a0a0a'; g.lineWidth = 4; g.strokeRect(4, 36, 120, 88); g.lineWidth = 2; g.beginPath(); g.moveTo(64, 36); g.lineTo(64, 124); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(8, 40); g.lineTo(40, 40); g.lineTo(14, 120); g.lineTo(8, 120); g.fill();
    g.restore() }
  const atlasTex = new T.CanvasTexture(atlas); atlasTex.anisotropy = 4;
  C.shopMat = new T.MeshLambertMaterial({ map: atlasTex, emissive: 0xffffff, emissiveMap: atlasTex, emissiveIntensity: .95 });

  // ---------- carteles publicitarios ----------
  const ADS = [['VELOCE SF', 'SENTÍ LA NOCHE', '#c01020', '#fff'], ['CERVEZA PAMPA', 'BIEN FRÍA', '#d0a010', '#1a1a1a'], ['GRUPO MAGNUS', 'CONSTRUIMOS EL FUTURO', '#0a1a3a', '#ffd23f'], ['CELU X12', 'YA LLEGÓ', '#1a1a1a', '#5ad0ff'], ['LOTERÍA DEL RÍO', 'HOY $10.000.000', '#1a8a3a', '#fff'], ['RADIO 104.5', 'LA DE LA NOCHE', '#6a1a8a', '#fff'], ['PERFUME NOIR', 'PARA ÉL', '#111', '#e0c080'], ['HOTEL LUNA', 'VISTA AL RÍO', '#1a3a6a', '#fff']];
  const adC = document.createElement('canvas'); adC.width = 1024; adC.height = 512; const ag = adC.getContext('2d');
  ADS.forEach(([a, b, bg, fg], k) => { const x = (k % 2) * 512, y = Math.floor(k / 2) * 128; ag.fillStyle = bg; ag.fillRect(x, y, 512, 128); const gr = ag.createLinearGradient(x, y, x + 512, y + 128); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); ag.fillStyle = gr; ag.fillRect(x, y, 512, 128);
    ag.fillStyle = fg; ag.textAlign = 'left'; ag.textBaseline = 'middle'; ag.font = '900 50px system-ui,sans-serif'; ag.fillText(a, x + 24, y + 48); ag.font = '700 26px system-ui,sans-serif'; ag.globalAlpha = .85; ag.fillText(b, x + 26, y + 96); ag.globalAlpha = 1;
    if (k === 0) { ag.fillStyle = '#fff'; ag.beginPath(); ag.moveTo(x + 330, y + 100); ag.lineTo(x + 360, y + 70); ag.lineTo(x + 440, y + 62); ag.lineTo(x + 490, y + 80); ag.lineTo(x + 495, y + 100); ag.fill() }
    ag.strokeStyle = 'rgba(255,255,255,.5)'; ag.lineWidth = 4; ag.strokeRect(x + 3, y + 3, 506, 122) });
  const adTex = new T.CanvasTexture(adC); C.adMat = new T.MeshLambertMaterial({ map: adTex, emissive: 0xffffff, emissiveMap: adTex, emissiveIntensity: 1 });

  // quads con UV de atlas → una sola malla
  function quadMesh(list, mat, cols, rows) { const pos = [], uv = [], nor = [], idx = []; let v = 0;
    for (const q of list) { const { x, y, z, w, h, nx, nz, k } = q, tx = nz, tz = -nx, u0 = (k % cols) / cols, v0 = 1 - (Math.floor(k / cols) + 1) / rows, du = 1 / cols, dv = 1 / rows;
      const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]; for (const [a, b] of pts) { pos.push(x + tx * a + nx * .06, y + b, z + tz * a + nz * .06); nor.push(nx, 0, nz) }
      uv.push(u0 + .004, v0 + .004, u0 + du - .004, v0 + .004, u0 + du - .004, v0 + dv - .004, u0 + .004, v0 + dv - .004); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4 }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); const m = new T.Mesh(geo, mat); scene.add(m); return m }

  // ---------- fachadas: negocios en planta baja ----------
  const fronts = [], awn = [], props = [], solids = W.solids; C.fronts = fronts;
  const specialName = { taller: 'TALLER DEL TANO', bar: 'BAR LA NOCHE', conce: 'AUTOS PREMIUM', galpon: 'GALPÓN 9', super: 'SUPER DÍA' };
  const BOX = new T.BoxGeometry(1, 1, 1), CYL = new T.CylinderGeometry(1, 1, 1, 8), ICO = new T.IcosahedronGeometry(1, 0), mx = VM.mx;
  for (const b of W.bldgs) { const blk = b.blk; if (blk.d === 'lomas' || blk.kind === 'home') continue; const edge = 28;
    const faces = [[0, 1, b.z + b.d / 2, blk.cz + edge, b.w], [0, -1, b.z - b.d / 2, blk.cz - edge, b.w], [1, 0, b.x + b.w / 2, blk.cx + edge, b.d], [-1, 0, b.x - b.w / 2, blk.cx - edge, b.d]];
    for (const [nx, nz, fpos, epos, len] of faces) { if (Math.abs(fpos - epos) > 3) continue; const n = len > 15 ? 2 : 1;
      for (let s = 0; s < n; s++) { const off = n === 1 ? 0 : (s - .5) * len / 2, fw = Math.min(len / n - 1.2, 8.5); const name = specialName[blk.kind] && s === 0 ? specialName[blk.kind] : spick(SHOPS[blk.d] || SHOPS.sur)[0];
        const x = nx ? fpos : b.x + off, z = nz ? fpos : b.z + off; fronts.push({ x, y: .15, z, w: fw, h: 3.6, nx, nz, k: cellOf[name], name, d: blk.d });
        const ac = new T.Color(spick(['#a02a2a', '#2a6a3a', '#2a4a8a', '#a07a1a', '#5a2a6a', '#1a1a1a'])); awn.push({ geo: BOX, m: mx(x + nx * .55, 3.95, z + nz * .55, nz ? -nz * .35 : 0, 0, nx ? nx * .35 : 0, nx ? 1.1 : fw + .3, .12, nz ? 1.1 : fw + .3), c: ac }) } } }
  // estación de servicio, estacionamiento y súper
  const gasSpots = []; C.gas = gasSpots;
  for (const blk of W.blocks) { const { cx, cz } = blk;
    if (blk.kind === 'gas') { gasSpots.push([cx, cz]); props.push({ geo: BOX, m: mx(cx, .02, cz, 0, 0, 0, 60, .04, 60), c: 0x55565c }, { geo: BOX, m: mx(cx, 6.2, cz, 0, 0, 0, 26, .7, 16), c: 0xf0f0f0 }, { geo: BOX, m: mx(cx, 6.65, cz, 0, 0, 0, 26.2, .25, 16.2), c: 0x1a5ab0 });
      for (const [a, b] of [[-11, -6], [11, -6], [-11, 6], [11, 6]]) { props.push({ geo: CYL, m: mx(cx + a, 3, cz + b, 0, 0, 0, .3, 6, .3), c: 0xd8d8d8 }); solids.push({ x0: cx + a - .4, z0: cz + b - .4, x1: cx + a + .4, z1: cz + b + .4 }) }
      for (const a of [-6, 0, 6]) { props.push({ geo: BOX, m: mx(cx + a, .9, cz, 0, 0, 0, 1.1, 1.8, .7), c: 0xe8e8e8 }, { geo: BOX, m: mx(cx + a, 1.5, cz + .36, 0, 0, 0, .8, .5, .05), c: 0x1a5ab0 }); solids.push({ x0: cx + a - .6, z0: cz - .4, x1: cx + a + .6, z1: cz + .4 }) }
      props.push({ geo: BOX, m: mx(cx, 2.2, cz - 20, 0, 0, 0, 18, 4.4, 8), c: 0xe0e0e4 }); solids.push({ x0: cx - 9, z0: cz - 24, x1: cx + 9, z1: cz - 16 }); fronts.push({ x: cx, y: .15, z: cz - 16, w: 9, h: 3.6, nx: 0, nz: 1, k: cellOf['PETRO SUR 24H'], name: 'PETRO SUR 24H' });
      props.push({ geo: BOX, m: mx(cx + 24, 5, cz + 24, 0, 0, 0, .4, 10, .4), c: 0x888888 }, { geo: BOX, m: mx(cx + 24, 9.5, cz + 24, 0, 0, 0, 3.5, 4, .5), c: 0x1a5ab0 });
      C.gasLight = C.gasLight || []; C.gasLight.push([cx, cz]) }
    if (blk.kind === 'parking') { props.push({ geo: BOX, m: mx(cx, .02, cz, 0, 0, 0, 60, .04, 60), c: 0x2a2a30 }); for (let r = -2; r <= 2; r++) for (const s of [-1, 1]) props.push({ geo: BOX, m: mx(cx + r * 9 + 4.5, .05, cz + s * 12, 0, 0, 0, .15, .02, 6), c: 0xd0d0d0 }) } }
  // negocios fijos que se usan en el juego: Ropa Urbana (Centro) y Pizzería Napoli (Barrio Sur)
  const fix = (name, x, z) => { let best = null, bd = 1e9; for (const f of fronts) { if (f.name === 'PETRO SUR 24H' || Object.values(specialName).includes(f.name)) continue; const d = hyp(f.x - x, f.z - z); if (d < bd) { bd = d; best = f } } if (best) { best.name = name; best.k = cellOf[name] } };
  fix('ROPA URBANA', -135, -88); fix('PIZZERÍA NAPOLI', -238, 128); fix('CAFÉ CENTRAL', -50, -95); fix('ARMERÍA EL TIRO', 190, 198);
  quadMesh(fronts, C.shopMat, 8, 4);

  // ---------- autos estacionados (una sola malla) ----------
  const parked = [], PCOL = [0x8a8a90, 0x1a2a5a, 0x6a1a1a, 0xe0e0e0, 0x161616, 0x2a4a2a, 0xb09040, 0x4a3a5a, 0x9a5a2a, 0x2a6a8a], PTYP = ['sedan', 'hatch', 'sedan', 'hatch', 'coupe', 'van', 'taxi', 'muscle', 'pickup', 'suv'];
  const dens = { centro: .3, sur: .28, puerto: .16, lomas: .2 };
  const addParked = (x, z, h) => { const type = spick(PTYP), c = type === 'taxi' ? 0xf2c21a : spick(PCOL); parked.push({ x, z, h, type, c }); const L = VM.BODY[type].L / 2 + .1, Wd = VM.BODY[type].W / 2 + .1, along = Math.abs(Math.sin(h)) > .5; solids.push(along ? { x0: x - L, z0: z - Wd, x1: x + L, z1: z + Wd } : { x0: x - Wd, z0: z - L, x1: x + Wd, z1: z + L }) };
  for (let i = -H; i <= H; i++) for (let j = -H; j < H; j++) for (const sd of [-1, 1]) { // calles norte-sur (x = i*CELL)
    const x = i * CELL + sd * 11.3, d = W.district(x, j * CELL + 45); for (let t = 22; t < 70; t += 7.5) if (sr() < dens[d]) addParked(x, j * CELL + t, sd > 0 ? 0 : Math.PI) }
  for (let j = -H; j <= H; j++) for (let i = -H; i < H; i++) for (const sd of [-1, 1]) { const z = j * CELL + sd * 11.3, d = W.district(i * CELL + 45, z); for (let t = 22; t < 70; t += 7.5) if (sr() < dens[d]) addParked(i * CELL + t, z, sd > 0 ? -Math.PI / 2 : Math.PI / 2) }
  for (const blk of W.blocks) if (blk.kind === 'parking') for (let r = -2; r <= 2; r++) for (const s of [-1, 1]) if (sr() < .7) addParked(blk.cx + r * 9, blk.cz + s * 12, s > 0 ? Math.PI : 0);
  // la calle de largada del Rulo y las esquinas de carrera quedan libres
  // en 9 pedazos: lo que no se ve no se dibuja
  C.chunks = []; const chunkOf = (x, z) => (Math.min(2, Math.max(0, Math.floor((x + 400) / 270)))) * 3 + Math.min(2, Math.max(0, Math.floor((z + 400) / 270)));
  for (let k = 0; k < 9; k++) { const L = parked.filter(p => chunkOf(p.x, p.z) === k); if (L.length) { const m = VM.parkedMesh(L); scene.add(m); C.chunks.push(m) } } C.parked = parked;

  // ---------- veredas: bancos, tachos, hidrantes, árboles, paradas de colectivo ----------
  const ads = [];
  const sideItems = (x, z, axis, d) => { // x,z en la vereda; axis: 'x' si la vereda corre a lo largo de x
    const rot = axis === 'x' ? 0 : Math.PI / 2, r = sr();
    if (r < .16) { props.push({ geo: BOX, m: mx(x, .45, z, 0, rot, 0, 1.8, .08, .5), c: 0x6a4a2a }, { geo: BOX, m: mx(x, .75, z, 0, rot, 0, 1.8, .5, .06), c: 0x6a4a2a }, { geo: BOX, m: mx(x, .22, z, 0, rot, 0, 1.6, .44, .4), c: 0x2a2a2a }) }
    else if (r < .3) props.push({ geo: CYL, m: mx(x, .45, z, 0, 0, 0, .28, .9, .28), c: 0x2a5a3a })
    else if (r < .38) props.push({ geo: CYL, m: mx(x, .4, z, 0, 0, 0, .14, .8, .14), c: 0xd02020 }, { geo: CYL, m: mx(x, .85, z, 0, 0, 0, .1, .12, .1), c: 0xd02020 })
    else if (r < .48 && d !== 'puerto') { props.push({ geo: CYL, m: mx(x, 1.6, z, 0, 0, 0, .14, 3.2, .14), c: 0x4a3420 }, { geo: ICO, m: mx(x, 3.9, z, 0, sr() * 6, 0, 1.7, 1.5, 1.7), c: d === 'lomas' ? 0x2a6a2a : 0x2a5a2a }, { geo: ICO, m: mx(x + .4, 4.8, z - .3, 0, 0, 0, 1.1, 1, 1.1), c: 0x3a7a32 }); solids.push({ x0: x - .3, z0: z - .3, x1: x + .3, z1: z + .3 }) }
    else if (r < .53) { // parada de colectivo con publicidad iluminada
      props.push({ geo: BOX, m: mx(x, 2.6, z, 0, rot, 0, 3.6, .12, 1.6), c: 0x2a3a4a }, { geo: BOX, m: mx(x - (axis === 'x' ? 1.7 : 0), 1.3, z - (axis === 'x' ? 0 : 1.7), 0, rot, 0, .1, 2.6, .1), c: 0x3a3a3a }, { geo: BOX, m: mx(x + (axis === 'x' ? 1.7 : 0), 1.3, z + (axis === 'x' ? 0 : 1.7), 0, rot, 0, .1, 2.6, .1), c: 0x3a3a3a }, { geo: BOX, m: mx(x, .5, z, 0, rot, 0, 2.8, .1, .45), c: 0x5a5a5a }, { geo: BOX, m: mx(x + (axis === 'x' ? 2.4 : 0), 1.6, z + (axis === 'x' ? 0 : 2.4), 0, 0, 0, .1, 3.2, .1), c: 0x3a3a3a }, { geo: BOX, m: mx(x + (axis === 'x' ? 2.4 : 0), 3.1, z + (axis === 'x' ? 0 : 2.4), 0, rot, 0, .6, .6, .05), c: 0x2a6ad0 });
      const nx = axis === 'x' ? 0 : 1, nz = axis === 'x' ? 1 : 0; ads.push({ x: x - nx * .7, y: .9, z: z - nz * .7, w: 1.3, h: 1.6, nx: nz ? 0 : 0, nz: 0, k: Math.floor(sr() * 8), bus: [axis] }); C.busStops = (C.busStops || []).concat([[x, z]]) } };
  for (let i = -H; i <= H; i++) for (let j = -H; j < H; j++) for (const sd of [-1, 1]) { const x = i * CELL + sd * 15.3; for (let t = 20; t < 72; t += 9) { if (Math.abs(t - 30) < 3 || Math.abs(t - 60) < 3) continue; sideItems(x, j * CELL + t, 'z', W.district(x, j * CELL + 45)) } }
  for (let j = -H; j <= H; j++) for (let i = -H; i < H; i++) for (const sd of [-1, 1]) { const z = j * CELL + sd * 15.3; for (let t = 20; t < 72; t += 9) { if (Math.abs(t - 30) < 3 || Math.abs(t - 60) < 3) continue; sideItems(i * CELL + t, z, 'x', W.district(i * CELL + 45, z)) } }

  // ---------- carteles en las terrazas ----------
  const bills = [];
  for (const b of W.bldgs) { const d = b.blk.d; if (d === 'lomas' || b.h > 60 || sr() > (d === 'centro' ? .35 : .18)) continue; const face = sr() < .5 ? [0, 1] : [1, 0], w = Math.min(14, (face[0] ? b.d : b.w) * .85), x = b.x + face[0] * b.w / 2 * .2, z = b.z + face[1] * b.d / 2 * .2;
    bills.push({ x, y: b.h + 2.2, z, w, h: w / 4, nx: face[0], nz: face[1], k: Math.floor(sr() * 8) }, { x, y: b.h + 2.2, z, w, h: w / 4, nx: -face[0], nz: -face[1], k: Math.floor(sr() * 8) });
    props.push({ geo: BOX, m: mx(x, b.h + 1.1, z, 0, 0, 0, face[0] ? .3 : w * .9, 2.2, face[1] ? .3 : w * .9), c: 0x2a2a2a }, { geo: BOX, m: mx(x, b.h + 2.2 + w / 8, z, 0, 0, 0, face[0] ? .1 : w + .4, w / 4 + .4, face[1] ? .1 : w + .4), c: 0x111111 }) }
  // pantallas gigantes en las torres del Centro
  for (const b of W.bldgs) if (b.blk.d === 'centro' && b.h > 60 && sr() < .5) { const nz = sr() < .5 ? 1 : -1, w = b.w * .8; bills.push({ x: b.x, y: b.h * .55, z: b.z + nz * b.d / 2, w, h: w / 4, nx: 0, nz, k: Math.floor(sr() * 8) }) }
  for (const a of ads) { a.nx = a.bus[0] === 'x' ? 0 : 1; a.nz = a.bus[0] === 'x' ? 1 : 0; bills.push(a) }
  quadMesh(bills, C.adMat, 2, 4);
  if (awn.length) scene.add(new T.Mesh(VM.merge(awn), new T.MeshLambertMaterial({ vertexColors: true })));

  // ---------- semáforos ----------
  const bulbs = { ns: { r: [], y: [], g: [] }, ew: { r: [], y: [], g: [] } };
  for (let i = -H + 1; i < H; i++) for (let j = -H + 1; j < H; j++) { const X = i * CELL, Z = j * CELL;
    for (const [sx, sz] of [[1, -1], [-1, 1]]) { const px = X + sx * 14.2, pz = Z + sz * 14.2; props.push({ geo: CYL, m: mx(px, 2.6, pz, 0, 0, 0, .12, 5.2, .12), c: 0x222226 }); solids.push({ x0: px - .25, z0: pz - .25, x1: px + .25, z1: pz + .25 });
      // cabeza para los que vienen por la calle norte-sur (mira hacia -sz) y para los de este-oeste (mira hacia -sx)
      for (const [axis, fx, fz] of [['ns', 0, -sz], ['ew', -sx, 0]]) { const hx = px + fx * .35, hz = pz + fz * .35; props.push({ geo: BOX, m: mx(hx, 4.6, hz, 0, 0, 0, fx ? .3 : .42, 1.25, fz ? .3 : .42), c: 0x16161a });
        ['r', 'y', 'g'].forEach((c, k) => bulbs[axis][c].push([hx + fx * .17, 5.0 - k * .4, hz + fz * .17])) } } }
  const bulbG = new T.SphereGeometry(.15, 8, 6), BCOL = { r: 0xff2a1a, y: 0xffc21a, g: 0x2aff6a };
  const bulbMesh = {}; for (const axis of ['ns', 'ew']) for (const c of ['r', 'y', 'g']) { const L = bulbs[axis][c], im = new T.InstancedMesh(bulbG, new T.MeshBasicMaterial({ color: BCOL[c] }), L.length), m4 = new T.Matrix4(); L.forEach((p, k) => { m4.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(k, m4) }); scene.add(im); bulbMesh[axis + c] = im;
    const off = new T.InstancedMesh(bulbG, new T.MeshBasicMaterial({ color: 0x1a1a1a }), L.length); L.forEach((p, k) => { m4.makeTranslation(p[0], p[1], p[2]); off.setMatrixAt(k, m4) }); off.scale.setScalar(.999); scene.add(off) }
  // todo el mobiliario en una malla
  const pmat = new T.MeshLambertMaterial({ vertexColors: true }); for (let k = 0; k < 9; k++) { const L = props.filter(p => { const e = p.m.elements; return chunkOf(e[12], e[14]) === k }); if (L.length) scene.add(new T.Mesh(VM.merge(L), pmat)) }
  // luz de la estación de servicio (falsa, en el piso)
  for (const [x, z] of gasSpots) { const p = new T.Mesh(new T.PlaneGeometry(30, 22), new T.MeshBasicMaterial({ map: W.glowTex, color: 0x9a9aa0, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); p.rotation.x = -Math.PI / 2; p.position.set(x, .08, z); scene.add(p) }

  // ---------- PEATONES ----------
  const peds = []; C.peds = peds;
  const SHIRTS = [0xc03a3a, 0x3a6ac0, 0xe0e0e0, 0x1a1a1a, 0x3a8a4a, 0xe0b030, 0x8a3ab0, 0xe07a2a, 0x5a5a6a, 0xd05a8a], PANTS = [0x22283a, 0x1a1a1a, 0x4a4a5a, 0x3a2a1a, 0x5a6a8a, 0xb0a080];
  const bubbleTex = {}; const say = (p, txt) => { if (p.bub) scene.remove(p.bub); const s = W.textSprite(txt, { color: '#fff', size: .38, bg: 'rgba(0,0,0,.65)' }); scene.add(s); p.bub = s; p.bubT = 2 };
  function placeOnSide(p) { // elegí un tramo de vereda al azar cerca del jugador
    const c = C.player || { x: 0, z: 0 }, i = Math.max(-H, Math.min(H - 1, Math.round(c.x / CELL + rnd(-1.5, 1.5)) - (sr() < .5 ? 1 : 0))), j = Math.max(-H, Math.min(H - 1, Math.round(c.z / CELL + rnd(-1.5, 1.5)) - (sr() < .5 ? 1 : 0)));
    p.axis = sr() < .5 ? 'x' : 'z'; p.side = sr() < .5 ? 1 : -1; p.i = i; p.j = j; p.t = rnd(18, 72); p.dir = sr() < .5 ? 1 : -1 }
  function pedPos(p) { return p.axis === 'x' ? [p.i * CELL + p.t, p.j * CELL + p.side * 15.6 + (p.lane || 0)] : [p.i * CELL + p.side * 15.6 + (p.lane || 0), p.j * CELL + p.t] }
  C.spawnPeds = n => { for (let k = 0; k < n; k++) { const g = VM.person({ shirt: pick(SHIRTS), pants: pick(PANTS), jacket: Math.random() < .25 ? pick([0x2a2a2a, 0x4a3a2a, 0x2a3a5a]) : undefined, cap: Math.random() < .2 ? pick([0x111111, 0xc02020, 0x1a3a8a]) : undefined }); scene.add(g);
      const r = Math.random(), type = r < .55 ? 'walk' : r < .7 ? 'jog' : r < .85 ? 'phone' : 'talk'; const p = { g, type, sp: type === 'jog' ? rnd(3, 3.8) : type === 'phone' ? rnd(.8, 1.1) : rnd(1.1, 1.6), st: 'walk', tt: 0, lane: rnd(-.6, .6) }; placeOnSide(p); peds.push(p) } };
  // ¿hay un peatón cruzando delante de este auto?
  W.pedBlock = (x, z) => { for (const p of peds) if (p.crossing && p.g.visible && hyp(p.g.position.x - x, p.g.position.z - z) < 4) return true; return false };
  C.updatePeds = (dt, pl, car) => { C.player = pl; for (const p of peds) {
      // muy lejos: reaparece cerca del jugador (la ciudad siempre parece llena)
      if (hyp(p.g.position.x - pl.x, p.g.position.z - pl.z) > 150 && p.st !== 'shop') { placeOnSide(p); const [x, z] = pedPos(p); p.g.position.set(x, 0, z) }
      let sp = 0;
      if (p.st === 'shop') { p.tt -= dt; p.g.visible = false; if (p.tt <= 0) { const f = pick(C.fronts.filter(f => hyp(f.x - pl.x, f.z - pl.z) < 120)) || C.fronts[0]; // sale de un negocio
          if (f.nz) { const rz = Math.round(f.z / CELL) * CELL; p.axis = 'x'; p.side = Math.sign(f.z - rz) || 1; p.j = rz / CELL; p.i = Math.floor(f.x / CELL); p.t = f.x - p.i * CELL }
          else { const rx = Math.round(f.x / CELL) * CELL; p.axis = 'z'; p.side = Math.sign(f.x - rx) || 1; p.i = rx / CELL; p.j = Math.floor(f.z / CELL); p.t = f.z - p.j * CELL } p.dir = Math.random() < .5 ? 1 : -1; p.st = 'walk'; p.g.visible = true } continue }
      if (p.st === 'fall') { p.tt -= dt; p.g.rotation.x = Math.max(-1.45, p.g.rotation.x - dt * 6); p.g.position.y = .25; if (p.tt <= 0) { p.st = 'walk'; p.g.rotation.x = 0; p.g.position.y = 0; if (p.down) { p.down = false; placeOnSide(p) } else say(p, pick(p.punched ? ['¡Ay! ¿Qué te pasa?', '¡Te voy a denunciar!', '¡Loco de mierda!'] : ['¡¿Estás loco?!', '¡Mirá por dónde vas!', 'Ay, mi espalda…'])); p.punched = false } p.g.userData.anim(dt, 0); continue }
      const [x0, z0] = pedPos(p);
      // reacción a un auto que viene rápido
      if (car && car.sp > 8) { const d = hyp(car.x - x0, car.z - z0); if (d < 2.2 && car.sp > 5) { p.st = 'fall'; p.tt = 3; C.onPedHit && C.onPedHit(p); continue } if (d < 9 && p.st !== 'flee') { p.st = 'flee'; p.tt = 2; p.dir = (car.vx * (p.axis === 'x' ? 1 : 0) + car.vz * (p.axis === 'z' ? 1 : 0)) > 0 ? 1 : -1; if (Math.random() < .5) say(p, pick(['¡EY!', '¡Cuidado!', '¡Pará, loco!', '¡AAH!'])) } }
      if (p.st === 'flee') { p.tt -= dt; sp = 6.5; if (p.tt <= 0) p.st = 'walk' } else sp = p.sp;
      if (p.st === 'idle') { p.tt -= dt; sp = 0; if (p.tt <= 0) p.st = 'walk' }
      p.t += p.dir * sp * dt; p.crossing = p.t < 14 || p.t > 76;
      if (p.t > 72 && !p.cross) { const r = Math.random(); if (r < .35) p.cross = true; else if (r < .55 && p.st === 'walk') { p.st = 'shop'; p.tt = rnd(6, 16); continue } else p.dir = -1 } if (p.t < 18 && !p.cross && p.dir < 0) { const r = Math.random(); if (r < .35) p.cross = true; else p.dir = 1 }
      if (p.t > 108) { p.t -= CELL; if (p.axis === 'x') p.i++; else p.j++; p.cross = false } if (p.t < -18) { p.t += CELL; if (p.axis === 'x') p.i--; else p.j--; p.cross = false }
      if ((p.axis === 'x' ? p.i : p.j) > H - 1 || (p.axis === 'x' ? p.i : p.j) < -H) { p.dir = -p.dir; p.i = Math.max(-H, Math.min(H - 1, p.i)); p.j = Math.max(-H, Math.min(H - 1, p.j)) }
      if (p.st === 'walk' && Math.random() < dt * (p.type === 'talk' ? .3 : .03)) { p.st = 'idle'; p.tt = p.type === 'talk' ? rnd(4, 9) : rnd(1.5, 4) }
      const [x, z] = pedPos(p), vis = hyp(x - pl.x, z - pl.z) < 95; p.g.visible = vis; if (!vis) continue;
      p.g.position.set(x, 0, z); const face = p.axis === 'x' ? (p.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (p.dir > 0 ? 0 : Math.PI); p.g.rotation.y += ((face - p.g.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 8);
      p.g.userData.anim(dt, sp, p.st === 'flee' ? null : p.type === 'phone' ? 'phone' : p.st === 'idle' && p.type === 'talk' ? 'talk' : null) }
    for (const p of peds) if (p.bub) { p.bubT -= dt; p.bub.position.set(p.g.position.x, 2.7, p.g.position.z); if (p.bubT <= 0) { scene.remove(p.bub); p.bub = null } } };

  // ---------- actualización: semáforos ----------
  C.update = dt => { for (const axis of ['ns', 'ew']) { const s = W.lightState(axis); bulbMesh[axis + 'r'].visible = s === 'r'; bulbMesh[axis + 'y'].visible = s === 'y'; bulbMesh[axis + 'g'].visible = s === 'g' } };
  C.SHOPS = SHOPS; C.say = say;
}; })();
