// Ruta de la Vida — juego de mesa 3D. Motor, reglas, rivales, menú y efectos.
(() => {
  const D = RD, T = THREE, $ = id => document.getElementById(id), K = D.K;
  const fmt = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('es-AR');
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const load = k => { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }, store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } };
  const SKEY = 'rdv_set', GKEY = 'rdv_game';
  const set = Object.assign({ bot: 2, cam: 0, spin: 1, gfx: 1, snd: 1, mus: 1, car: 0, peg: 1, name: 'Nacho', bots: 2, start: 10000 }, load(SKEY) || {});

  // ======================= SONIDO =======================
  let AC = null, musT = null;
  function ac() { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)() } catch (e) { } if (AC && AC.state !== 'running') AC.resume(); return AC }
  function tone(f, d = .1, type = 'square', v = .05, sl = 0, delay = 0) { if (!set.snd || !ac()) return; const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (sl) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + sl), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02) }
  const sfx = { tick: () => tone(1400, .02, 'square', .03), coin: () => { tone(988, .08, 'square', .05); tone(1319, .12, 'square', .05, 0, .07) }, bad: () => { tone(300, .2, 'sawtooth', .06, -150) }, hop: () => tone(520, .06, 'triangle', .05, 200), card: () => tone(660, .06, 'triangle', .05), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'square', .05, 0, i * .1)), big: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .22, 'square', .06, 0, i * .08)), click: () => tone(800, .04, 'triangle', .04) };
  const MEL = [[523, 0], [659, 1], [784, 2], [659, 3], [698, 4], [880, 5], [784, 6], [659, 7], [587, 8], [698, 9], [880, 10], [698, 11], [659, 12], [784, 13], [523, 14], [392, 15]], BASS = [131, 175, 147, 196];
  function music() { clearInterval(musT); if (!set.mus) return; let bar = 0; const play = () => { if (!set.mus || !ac() || document.hidden) return; const b = .19; MEL.forEach(([f, i]) => tone(f, .14, 'triangle', .018, 0, i * b)); for (let i = 0; i < 4; i++) tone(BASS[(bar + i) % 4] , .32, 'square', .012, 0, i * b * 4); bar++ }; play(); musT = setInterval(play, 16 * 190) }

  // ======================= ESCENA =======================
  const renderer = new T.WebGLRenderer({ canvas: $('gl'), antialias: !!set.gfx });
  renderer.setPixelRatio(Math.min(set.gfx ? 2 : 1, devicePixelRatio || 1)); renderer.shadowMap.enabled = !!set.gfx; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(); scene.background = new T.Color(0x8fd0f5); scene.fog = new T.Fog(0x8fd0f5, 120, 260);
  const cam = new T.PerspectiveCamera(55, 1, .5, 600); cam.position.set(-70, 30, 70);
  scene.add(new T.HemisphereLight(0xffffff, 0x6a8a5a, .75)); const sun = new T.DirectionalLight(0xfff2d8, .85); sun.position.set(40, 80, 30); scene.add(sun);
  if (set.gfx) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 10, far: 200 }) }
  const resize = () => { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix() }; addEventListener('resize', resize); resize();
  const M = c => new T.MeshLambertMaterial({ color: c }), box = (w, h, d, c) => new T.Mesh(new T.BoxGeometry(w, h, d), M(c));
  const add = (m, x, y, z, sh = true) => { m.position.set(x, y, z); if (set.gfx && sh) { m.castShadow = true; m.receiveShadow = true } scene.add(m); return m };
  function label(txt, o = {}) { const c = document.createElement('canvas'), x = c.getContext('2d'), fs = o.fs || 64; x.font = `900 ${fs}px Trebuchet MS, sans-serif`; const w = x.measureText(txt).width + 40; c.width = w; c.height = fs + 30; x.font = `900 ${fs}px Trebuchet MS, sans-serif`; if (o.bg) { x.fillStyle = o.bg; x.beginPath(); x.roundRect(0, 0, w, fs + 30, 20); x.fill() } x.fillStyle = o.col || '#fff'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = o.stroke || 'rgba(0,0,0,.4)'; x.strokeText(txt, 20, (fs + 30) / 2); x.fillText(txt, 20, (fs + 30) / 2);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthWrite: false })); s.scale.set(w / (fs + 30) * (o.h || 2), o.h || 2, 1); return s }

  // mesa y paisaje
  const ground = add(new T.Mesh(new T.PlaneGeometry(170, 140, 1, 1), M(0x7ac45a)), 5, 0, 6); ground.rotation.x = -Math.PI / 2;
  const edge = add(box(176, 3, 146, 0xd8b070), 5, -1.6, 6, false);
  const water = add(new T.Mesh(new T.PlaneGeometry(40, 14), M(0x3aa8e8)), -30, .06, -48, false); water.rotation.x = -Math.PI / 2;

  // ======================= TABLERO =======================
  const SP = {}; // seg -> [{type,p,dir}]
  const ICON = { pay: ['💵', 'PAGO', '#2ab35a'], act: ['🃏', 'ACCIÓN', '#ff8a1a'], risk: ['🎲', 'RIESGO', '#e8343a'], life: ['⭐', 'LIFE', '#8a4aff'], baby: ['👶', 'BEBÉ', '#4ab8ff'], twins: ['👶👶', 'MELLIZOS', '#2a8aff'], stock: ['📈', 'BOLSA', '#14a8a0'], sue: ['⚖️', 'VENGANZA', '#5a5a6a'], gold: ['✨', 'DORADO', '#ffb800'], stop: ['🛑', 'STOP', '#d81e2a'] };
  const STOPN = { grad: 'GRADUACIÓN', boda: 'CASAMIENTO', casa: 'COMPRAR CASA', fin: 'JUBILACIÓN' };
  const texCache = {};
  function tileTex(type, name) { const k = type + (name || ''); if (texCache[k]) return texCache[k]; const [ic, tx, col] = ICON[type]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = col; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, 0, 128, 10); x.textAlign = 'center'; x.font = '50px sans-serif'; x.fillText(ic, 64, 64); x.fillStyle = '#fff'; x.font = `900 ${name ? 15 : 20}px Trebuchet MS`; x.fillText(name || tx, 64, 104);
    return texCache[k] = new T.CanvasTexture(c) }
  const tileG = new T.BoxGeometry(3.4, .5, 3.4), roadPts = [];
  for (const [id, s] of Object.entries(D.SEG)) { const curve = new T.CatmullRomCurve3(s.pts.map(([x, z]) => new T.Vector3(x, 0, z))); SP[id] = [];
    const n = s.sp.length; for (let i = 0; i < n; i++) { const t = (i + .7) / (n + .4), p = curve.getPointAt(Math.min(1, t)), d = curve.getTangentAt(Math.min(1, t)); const [type, sub] = s.sp[i].split(':');
      const mats = [M(0xeeeeee), M(0xeeeeee), new T.MeshLambertMaterial({ map: tileTex(type, sub && STOPN[sub]) }), M(0xdddddd), M(0xeeeeee), M(0xeeeeee)];
      const m = add(new T.Mesh(tileG, mats), p.x, .3, p.z); m.rotation.y = Math.atan2(d.x, d.z); SP[id].push({ type, sub, p: p.clone().setY(.55), h: Math.atan2(d.x, d.z), m });
      if (type === 'stop') { const pole = add(box(.25, 4, .25, 0xffffff), p.x + 2.4, 2, p.z); const sign = add(new T.Mesh(new T.CylinderGeometry(1.1, 1.1, .2, 8), M(0xd81e2a)), p.x + 2.4, 4.3, p.z); sign.rotation.x = Math.PI / 2; sign.rotation.z = Math.PI / 8; const l = label(STOPN[sub], { fs: 48, h: 1.4, bg: '#d81e2a' }); l.position.set(p.x, 6.2, p.z); scene.add(l) } }
    for (let k = 0; k <= 40; k++) roadPts.push(curve.getPointAt(k / 40)) }
  // camino de fondo (puntos blancos de ruta)
  { const g = new T.CylinderGeometry(1.9, 1.9, .1, 10), m = new T.InstancedMesh(g, M(0xf4ead0), roadPts.length); roadPts.forEach((p, i) => { const o = new T.Object3D(); o.position.set(p.x, .1, p.z); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); if (set.gfx) m.receiveShadow = true; scene.add(m) }
  const allSpaces = Object.values(SP).flat(), farFromPath = (x, z, r) => allSpaces.every(s => Math.hypot(s.p.x - x, s.p.z - z) > r) && roadPts.every(p => Math.hypot(p.x - x, p.z - z) > r - 1);
  // árboles y montañas de juguete
  { const trunk = new T.CylinderGeometry(.3, .4, 1.6, 6), top = new T.ConeGeometry(1.8, 3.6, 7), tm = M(0x8a5a2a), lm = [M(0x2a9a3a), M(0x3ab84a), M(0x1f7a30)]; let n = 0;
    for (let i = 0; i < 400 && n < 90; i++) { const x = rnd(-78, 88), z = rnd(-60, 72); if (!farFromPath(x, z, 6) || Math.hypot(x - 24, z - 8) < 12 || Math.hypot(x + 62, z - 52) < 16) continue; n++; add(new T.Mesh(trunk, tm), x, .8, z); add(new T.Mesh(top, pick(lm)), x, 3.2, z) }
    for (const [x, z, h, c] of [[-74, -50, 22, 0x8a8aa0], [-60, -58, 16, 0x9a9ab0], [80, -50, 26, 0x8a8aa0], [86, 0, 18, 0x9a9ab0], [-80, 6, 14, 0x9a9ab0]]) { add(new T.Mesh(new T.ConeGeometry(h * .7, h, 7), M(c)), x, h / 2, z); add(new T.Mesh(new T.ConeGeometry(h * .25, h * .32, 7), M(0xffffff)), x, h * .86, z) } }
  // edificios de juguete al lado de las paradas
  function bld(x, z, w, h, d, c, roof, txt) { add(box(w, h, d, c), x, h / 2, z); if (roof) { const r = add(new T.Mesh(new T.ConeGeometry(Math.max(w, d) * .75, h * .5, 4), M(roof)), x, h + h * .25, z); r.rotation.y = Math.PI / 4 } if (txt) { const l = label(txt, { fs: 44, h: 1.6, bg: 'rgba(30,20,60,.75)' }); l.position.set(x, h + (roof ? h * .6 : 0) + 1.6, z); scene.add(l) } }
  const near = (seg, i, dx, dz) => { const s = SP[seg][i]; return [s.p.x + dx, s.p.z + dz] };
  bld(-50, 28, 8, 6, 6, 0xf2e8d8, 0xb83a3a, 'Universidad'); for (let k = 0; k < 4; k++) add(box(.6, 5, .6, 0xffffff), -53 + k * 2, 2.5, 31.4);
  bld(-46, 62, 6, 12, 6, 0x7aa0d0, null, 'Oficinas');
  { const [x, z] = near('vida1', 6, 0, -7); bld(x, z, 6, 5, 7, 0xfff4f8, 0xff8ab0, 'Salón de fiestas') }
  { const [x, z] = near('vida2', 0, -6, -6); for (let k = 0; k < 3; k++) bld(x + k * 5 - 5, z - 4, 3.5, 3, 3.5, pick([0xffd08a, 0xa0d8ff, 0xffa0a0]), 0x8a3a2a); const l = label('Inmobiliaria', { fs: 44, h: 1.6, bg: 'rgba(30,20,60,.75)' }); l.position.set(x, 7, z - 4); scene.add(l) }
  { const [x, z] = near('vida1', 4, 6, 0); bld(x, z, 5, 8, 5, 0x14a8a0, null, 'Bolsa') }
  bld(26, 66, 12, 7, 8, 0xfff4e0, 0xffc21a, 'Mansión Millonarios'); bld(46, 68, 6, 4, 5, 0xd8b890, 0x8a5a3a, 'Retiro Tranquilo');
  { add(box(.8, 8, .8, 0xffffff), -68, 4, 47); add(box(.8, 8, .8, 0xffffff), -56, 4, 47); const l = label('SALIDA', { fs: 54, h: 2, bg: '#2ab35a' }); l.position.set(-62, 9, 47); scene.add(l) }

  // ======================= RULETA =======================
  const SPX = 24, SPZ = 8, spinG = new T.Group(); spinG.position.set(SPX, 0, SPZ); scene.add(spinG);
  { { const base = new T.Mesh(new T.CylinderGeometry(8.2, 8.8, 1.4, 40), M(0x2a2a3a)); base.position.y = .7; spinG.add(base) }
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), cols = ['#e8343a', '#ffc21a', '#2a6aff', '#2ab35a', '#ff7a1a', '#8a4aff', '#3ad0ff', '#ff5ab0', '#14a8a0', '#f2f2f2'];
    for (let i = 0; i < 10; i++) { const a0 = (i / 10) * Math.PI * 2 - Math.PI / 2 - Math.PI / 10, a1 = a0 + Math.PI / 5; x.beginPath(); x.moveTo(256, 256); x.arc(256, 256, 250, a0, a1); x.fillStyle = cols[i]; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 6; x.stroke();
      const am = (a0 + a1) / 2; x.save(); x.translate(256 + Math.cos(am) * 180, 256 + Math.sin(am) * 180); x.rotate(am + Math.PI / 2); x.fillStyle = i === 9 ? '#333' : '#fff'; x.font = '900 70px Trebuchet MS'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i + 1, 0, 0); x.restore() }
    x.fillStyle = '#fff'; x.beginPath(); x.arc(256, 256, 40, 0, 7); x.fill();
    const wheel = new T.Mesh(new T.CylinderGeometry(7.5, 7.5, .5, 40), [M(0xeeeeee), new T.MeshLambertMaterial({ map: new T.CanvasTexture(c) }), M(0xeeeeee)]); wheel.position.y = 1.65; spinG.add(wheel); spinG.userData.wheel = wheel;
    const ptr = new T.Mesh(new T.ConeGeometry(.9, 2.8, 12), M(0xe8343a)); ptr.rotation.x = Math.PI / 2; ptr.position.set(0, 2.3, -7.6); spinG.add(ptr);
    const l = label('RULETA', { fs: 54, h: 2, bg: 'rgba(30,20,60,.8)' }); l.position.set(0, 5, -9); spinG.add(l) }
  // número bajo la flecha según el ángulo: la flecha está en -Z, el sector i (1..10) está centrado en ángulo i*36° medido desde -Z
  let wheelA = 0;
  const targetAngle = n => { const want = (n - 8.5) * Math.PI / 5; let a = want; while (a < wheelA + Math.PI * 2 * 4) a += Math.PI * 2; return a };

  // ======================= AUTITOS =======================
  function makeCar(col, pegCol) { const g = new T.Group(); const body = new T.Mesh(new T.BoxGeometry(2.2, .8, 3.4), M(col)); body.position.y = .7; g.add(body);
    const hood = new T.Mesh(new T.BoxGeometry(2.1, .5, 1), M(col)); hood.position.set(0, 1.25, 1.25); g.add(hood); const wind = new T.Mesh(new T.BoxGeometry(1.9, .7, .1), new T.MeshLambertMaterial({ color: 0xbfe6ff, transparent: true, opacity: .7 })); wind.position.set(0, 1.7, .72); wind.rotation.x = -.3; g.add(wind);
    const seat = new T.Mesh(new T.BoxGeometry(1.9, .12, 2.2), M(0x222222)); seat.position.set(0, 1.12, -.45); g.add(seat);
    g.userData.wheels = []; for (const [x, z] of [[-1.1, 1.05], [1.1, 1.05], [-1.1, -1.1], [1.1, -1.1]]) { const w = new T.Mesh(new T.CylinderGeometry(.42, .42, .32, 12), M(0x1a1a1a)); w.rotation.z = Math.PI / 2; w.position.set(x, .42, z); g.add(w); g.userData.wheels.push(w) }
    g.userData.pegs = []; g.userData.slots = [[-.45, .45], [.45, .45], [-.45, -.3], [.45, -.3], [-.45, -1.05], [.45, -1.05]]; addPeg(g, pegCol); g.traverse(m => { if (m.isMesh && set.gfx) m.castShadow = true }); scene.add(g); return g }
  function addPeg(g, col) { const s = g.userData.slots[g.userData.pegs.length]; if (!s) return; const p = new T.Group(); const b = new T.Mesh(new T.CylinderGeometry(.18, .2, .7, 8), M(col)); b.position.y = .35; p.add(b); const h = new T.Mesh(new T.SphereGeometry(.22, 10, 8), M(col)); h.position.y = .85; p.add(h); p.position.set(s[0], 1.15, s[1]); p.scale.setScalar(.01); g.add(p); g.userData.pegs.push(p); p.userData.grow = 0 }
  const PEGC = [['Azul', 0x2a6aff], ['Rosa', 0xff5ab0], ['Verde', 0x2ab35a], ['Amarillo', 0xffc21a]];

  // ======================= ESTADO =======================
  let G = null, cars = [], human = 0, busy = false, camMode = 'menu', camFocus = new T.Vector3(), orbitA = 0;
  const cur = () => G.players[G.turn];
  function newGame() { const ps = [{ name: (set.name || 'Vos').slice(0, 12), col: D.COLORS[set.car][1], peg: PEGC[set.peg][1], bot: false }];
    const used = new Set([set.car]); const names = [...D.BOTS].sort(() => Math.random() - .5); for (let i = 0; i < set.bots; i++) { let c; do c = Math.floor(Math.random() * D.COLORS.length); while (used.has(c)); used.add(c); ps.push({ name: names[i], col: D.COLORS[c][1], peg: pick(PEGC)[1], bot: true }) }
    G = { turn: 0, players: ps.map(p => Object.assign(p, { money: set.start, career: null, salary: 0, uni: false, seg: 'inicio', si: -1, loans: 0, life: [], kids: 0, married: false, house: null, stocks: [], done: false, retire: null, pegs: [p.peg] })), stocksLeft: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], round: 0 } }
  function buildCars() { cars.forEach(c => scene.remove(c)); cars = G.players.map((p, i) => { const c = makeCar(p.col, p.pegs[0]); for (const pc of p.pegs.slice(1)) addPeg(c, pc); c.userData.pegs.forEach(pg => pg.scale.setScalar(1)); return c }); cars.forEach((c, i) => placeCar(i, true)) }
  function posOf(p) { if (p.si < 0) return { p: new T.Vector3(-62 + (G.players.indexOf(p) - 1.5) * 3, .55, 50), h: Math.PI }; const s = SP[p.seg][p.si]; return s }
  function placeCar(i, snap) { const p = G.players[i], s = posOf(p), sameSpot = p.si < 0 ? 0 : G.players.filter((q, j) => j < i && q.seg === p.seg && q.si === p.si).length, off = new T.Vector3(Math.cos(s.h) * sameSpot * 1.4, 0, -Math.sin(s.h) * sameSpot * 1.4);
    const c = cars[i]; if (!c) return; c.userData.to = s.p.clone().add(off); c.userData.h = s.h; if (snap) { c.position.copy(c.userData.to); c.rotation.y = s.h } }
  const saveGame = () => { if (G) store(GKEY, G) };

  // ======================= UI =======================
  const show = id => { for (const s of document.querySelectorAll('.scr')) s.classList.toggle('on', s.id === id) };
  function hud() { const me = G.players[human]; $('meC').style.background = '#' + me.col.toString(16).padStart(6, '0'); $('meN').textContent = me.name + (G.turn === human ? ' · tu turno' : '');
    const m = $('meM'); if (m.dataset.v != me.money) { m.classList.add(me.money >= (+m.dataset.v || 0) ? 'up' : 'down'); setTimeout(() => m.classList.remove('up', 'down'), 300); m.dataset.v = me.money } m.textContent = fmt(me.money);
    $('meS').innerHTML = `${me.career ? me.career.n + ' · sueldo ' + fmt(me.salary) : 'Sin trabajo todavía'}<br>⭐ ${me.life.length} LIFE · 👶 ${me.kids}${me.house ? ' · 🏠' : ''}${me.stocks.length ? ' · 📈 ' + me.stocks.join(',') : ''}${me.loans ? ' · debés ' + fmt(me.loans * D.LOAN_BACK) : ''}`;
    $('others').innerHTML = G.players.map((p, i) => i === human ? '' : `<div class="${i === G.turn ? 'turn' : ''}"><i style="background:#${p.col.toString(16).padStart(6, '0')}"></i>${p.name} ${fmt(p.money)} · ⭐${p.life.length}${p.done ? ' · 🏁' : ''}</div>`).join('') }
  let msgT; function msg(b, s = '', col = '#fff') { $('msgB').textContent = b; $('msgB').style.color = col; $('msgS').textContent = s; $('msg').classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => $('msg').classList.remove('on'), 1700) }
  function modal(html, btns, timeoutBot) { return new Promise(res => { $('modalB').innerHTML = html + (btns || []).map((b, i) => `<button class="btn ${b.c || ''}" data-i="${i}">${b.t}</button>`).join(''); show('modal');
    const done = i => { show(null); res(i) }; $('modalB').querySelectorAll('[data-i]').forEach(b => b.onclick = () => { sfx.click(); done(+b.dataset.i) }); $('modalB').querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { sfx.click(); done(b.dataset.pick) });
    if (timeoutBot != null) setTimeout(() => { if ($('modal').classList.contains('on')) done(timeoutBot) }, botMs(1400)) }) }
  const botMs = ms => set.bot === 3 ? 0 : set.bot === 2 ? ms * .45 : ms;
  async function card(p, kind, title, val, col) { sfx.card(); if (p.bot && set.bot === 3) return; const html = `<div class="card" style="--c:${col}"><div class="k">${kind}</div><div class="t">${title}</div>${val != null ? `<div class="v" style="color:${val < 0 ? '#d02a2a' : '#1a8a3a'}">${typeof val === 'number' ? (val >= 0 ? '+' : '') + fmt(val) : val}</div>` : ''}</div><p class="mut" style="text-align:center">${p.bot ? p.name : 'Vos'}</p>`;
    await modal(html, [{ t: p.bot ? '…' : 'OK', c: 'y' }], p.bot ? 0 : null) }
  // efectos de dopamina
  function coins(n, fromX, fromY) { if (set.bot === 3 && !G.players[G.turn] === human) return; const fx = $('fx'), me = $('meM').getBoundingClientRect(); for (let i = 0; i < Math.min(24, n); i++) { const c = document.createElement('div'); c.className = 'coin'; c.textContent = '$'; const x0 = fromX ?? innerWidth / 2, y0 = fromY ?? innerHeight / 2; c.style.left = x0 + 'px'; c.style.top = y0 + 'px'; fx.appendChild(c);
      const a = Math.random() * 6.28, r = rnd(40, 140); c.animate([{ transform: 'translate(0,0) scale(.4)' }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(1.1)`, offset: .35 }, { transform: `translate(${me.left - x0 + 20}px,${me.top - y0 + 10}px) scale(.5)` }], { duration: 900 + i * 25, easing: 'ease-in-out' }).onfinish = () => { c.remove(); if (i % 3 === 0) sfx.tick() } } }
  function confetti(n = 80) { const fx = $('fx'), cols = ['#e8343a', '#ffc21a', '#2a6aff', '#2ab35a', '#ff5ab0', '#8a4aff']; for (let i = 0; i < n; i++) { const c = document.createElement('div'); c.className = 'conf'; c.style.background = pick(cols); c.style.left = rnd(0, innerWidth) + 'px'; c.style.top = '-20px'; fx.appendChild(c); c.animate([{ transform: `translate(0,0) rotate(0)` }, { transform: `translate(${rnd(-80, 80)}px,${innerHeight + 40}px) rotate(${rnd(360, 1080)}deg)` }], { duration: rnd(1400, 2600), easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => c.remove() } }
  function popAt(txt, col, i) { const c = cars[i]; if (!c) return; const v = c.position.clone().setY(4).project(cam); const el = document.createElement('div'); el.className = 'pop'; el.textContent = txt; el.style.color = col; el.style.left = ((v.x + 1) / 2 * innerWidth - 40) + 'px'; el.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; $('fx').appendChild(el); el.animate([{ transform: 'translateY(0) scale(.6)', opacity: 0 }, { transform: 'translateY(-20px) scale(1.15)', opacity: 1, offset: .2 }, { transform: 'translateY(-70px) scale(1)', opacity: 0 }], { duration: 1500 }).onfinish = () => el.remove() }
  function carScreen(i) { const v = cars[i].position.clone().setY(2).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] }
  function money(p, amt, why) { const i = G.players.indexOf(p); p.money += amt; if (amt > 0) { sfx.coin(); popAt('+' + fmt(amt), '#7dff9a', i); if (i === human) { const [x, y] = carScreen(i); coins(Math.ceil(Math.log10(amt + 10) * 4), x, y) } } else if (amt < 0) { sfx.bad(); popAt(fmt(amt), '#ff7a7a', i) }
    while (p.money < 0) { p.money += D.LOAN; p.loans++; if (!p.bot) msg('🏦 PRÉSTAMO', `Te prestaron ${fmt(D.LOAN)} (devolvés ${fmt(D.LOAN_BACK)} al final)`, '#ffd23f') } hud() }
  function lifeTile(p, gold) { const r = Math.random() * 100; let acc = 0, v = 50; if (gold) v = 1000; else for (const [val, w] of D.LIFE) { acc += w; if (r < acc) { v = val; break } } p.life.push(v * K); const i = G.players.indexOf(p); popAt('⭐ LIFE', '#d8b8ff', i); tone(1200, .1, 'sine', .05); tone(1600, .15, 'sine', .05, 0, .08); hud() }

  // ======================= CÁMARA =======================
  const tmpV = new T.Vector3();
  function updCam(dt) { if (camMode === 'menu') { orbitA += dt * .06; cam.position.set(Math.cos(orbitA) * 95 + 5, 55, Math.sin(orbitA) * 80 + 6); cam.lookAt(5, 0, 6); return }
    if (camMode === 'spin') { tmpV.set(SPX, 17, SPZ + 13); cam.position.lerp(tmpV, Math.min(1, dt * 4)); cam.lookAt(SPX, 1, SPZ - 1); return }
    if (camMode === 'end') { orbitA += dt * .1; cam.position.set(30 + Math.cos(orbitA) * 30, 22, 62 + Math.sin(orbitA) * 24); cam.lookAt(36, 2, 62); return }
    const c = cars[G.turn] || cars[0]; if (!c) return; const h = c.rotation.y, [back, up] = [[13, 9], [22, 15], [2, 36]][set.cam];
    tmpV.set(c.position.x - Math.sin(h) * back, up, c.position.z - Math.cos(h) * back); cam.position.lerp(tmpV, Math.min(1, dt * 3)); camFocus.lerp(c.position, Math.min(1, dt * 6)); cam.lookAt(camFocus.x, 1, camFocus.z) }

  // ======================= RULETA: girar =======================
  let spinAnim = null;
  function spin(p, special) { return new Promise(async res => { const n = 1 + Math.floor(Math.random() * 10), quick = p.bot && set.bot === 3, show3d = set.spin && !quick;
      if (!p.bot) { $('spinB').innerHTML = special ? 'GIRAR<small>premio dorado</small>' : 'GIRAR<small>la ruleta</small>'; $('spinB').classList.add('on'); await new Promise(r => { const go = e => { e.preventDefault(); $('spinB').removeEventListener('touchstart', go); $('spinB').onclick = null; r() }; $('spinB').addEventListener('touchstart', go, { passive: false }); $('spinB').onclick = go }); $('spinB').classList.remove('on'); ac() }
      if (!show3d) { finish(); return } camMode = 'spin'; await wait(p.bot ? botMs(500) : 450);
      const a0 = wheelA, a1 = targetAngle(n), dur = p.bot && set.bot === 2 ? 1500 : 2600, t0 = performance.now(); let lastSec = Math.floor(a0 / (Math.PI / 5));
      spinAnim = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); wheelA = a0 + (a1 - a0) * e; const sec = Math.floor(wheelA / (Math.PI / 5)); if (sec !== lastSec) { lastSec = sec; sfx.tick() } if (k >= 1) { spinAnim = null; finish() } };
      async function finish() { wheelA = targetAngle(n) - Math.PI * 2 * 4; while (wheelA < 0) wheelA += Math.PI * 2; tone(880 + n * 60, .2, 'square', .06); if (!quick) { msg(String(n), special ? '' : `${p.name} avanza ${n}`, n === 10 ? '#ffd23f' : '#fff'); if (n === 10 && !special) { confetti(30); sfx.win() } }
        // acciones: el que tenga ese número cobra
        if (!special) for (const q of G.players) if (q.stocks.includes(n)) { money(q, D.STOCK_PAY); if (!q.bot) setTimeout(() => msg('📈 ¡TU ACCIÓN!', `Salió el ${n}: cobrás ${fmt(D.STOCK_PAY)}`, '#7dff9a'), 700) }
        await wait(quick ? 0 : p.bot ? botMs(900) : 1100); camMode = 'play'; res(n) } }) }

  // ======================= MOVER =======================
  async function hopTo(i) { const c = cars[i], from = c.position.clone(); placeCar(i); const to = c.userData.to; if (set.bot === 3 && G.players[i].bot) { c.position.copy(to); c.rotation.y = c.userData.h; return }
    const dur = G.players[i].bot ? botMs(320) : 320, t0 = performance.now(), dh = Math.atan2(to.x - from.x, to.z - from.z); sfx.hop();
    await new Promise(r => { const f = now => { const k = Math.min(1, (now - t0) / Math.max(1, dur)); c.position.lerpVectors(from, to, k); c.position.y = to.y + Math.sin(k * Math.PI) * 1.2; let d = dh - c.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; c.rotation.y += d * Math.min(1, k * 3); c.userData.wheels.forEach(w => w.rotation.x += .4); if (k < 1) requestAnimationFrame(f); else r() }; requestAnimationFrame(f) }) }
  async function choosePath(p, sp) { if (p.bot) { const b = sp.a === 'uni' ? Math.random() < .5 : Math.random() < .45; if (set.bot < 3) msg(p.name, b ? sp.lb : sp.la); await wait(botMs(800)); return b ? sp.b : sp.a }
    const r = await modal(`<h2>${sp.q}</h2><div class="pick2"><button data-pick="a"><span style="font-size:20px">${sp.la}</span><small>${sp.da}</small></button><button data-pick="b"><span style="font-size:20px">${sp.lb}</span><small>${sp.db}</small></button></div>`); return r === 'a' ? sp.a : sp.b }
  async function move(p, n) { const i = G.players.indexOf(p); for (let k = 0; k < n; k++) { const seg = D.SEG[p.seg];
      if (p.si + 1 < SP[p.seg].length) p.si++; else { let nx = seg.next; if (seg.split) { nx = await choosePath(p, seg.split); if (nx === 'uni') await goUni(p); if (nx === 'trabajo') await chooseCareer(p, false) } if (!nx) break; p.seg = nx; p.si = 0 }
      await hopTo(i); const s = SP[p.seg][p.si], last = k === n - 1;
      if (s.type === 'stop') { if (!last && set.bot < 3 || !p.bot) msg('🛑 STOP', STOPN[s.sub]); return s }
      if (s.type === 'pay' && !last) { money(p, p.salary); if (!p.bot || set.bot < 3) popAt('💵 DÍA DE PAGO', '#7dff9a', i) } }
    return SP[p.seg][p.si] }

  // ======================= CASILLEROS =======================
  async function goUni(p) { money(p, -D.UNI_COST); p.uni = true; if (!p.bot) await card(p, 'Universidad', 'Pagaste la carrera con préstamos. ¡A estudiar!', -D.UNI_COST, '#2a6aff') }
  async function chooseCareer(p, uni) { const deck = [...(uni ? D.CAREERS_UNI : D.CAREERS)].sort(() => Math.random() - .5).slice(0, 2); let c;
    if (p.bot) c = deck[0].s > deck[1].s ? deck[0] : deck[1];
    else { const r = await modal(`<h2>${uni ? '🎓 ¡Te recibiste!' : '💼 Elegí tu trabajo'}</h2><div class="pick2">${deck.map((d, j) => `<button data-pick="${j}">${d.n}<b>${fmt(d.s)}</b><small>por día de pago</small></button>`).join('')}</div>`); c = deck[+r] }
    p.career = c; p.salary = c.s; if (!p.bot) { msg('💼 ' + c.n.toUpperCase(), 'Sueldo ' + fmt(c.s), '#ffd23f'); sfx.win() } hud() }
  async function resolve(p, s) { const i = G.players.indexOf(p), others = G.players.filter(q => q !== p);
    switch (s.type) {
      case 'pay': { const bonus = Math.round(p.salary * .5); money(p, p.salary + bonus); if (!p.bot) msg('💵 ¡DÍA DE PAGO!', `Sueldo ${fmt(p.salary)} + bonus por caer justo ${fmt(bonus)}`, '#7dff9a'); break }
      case 'act': case 'risk': { const c = pick(s.type === 'risk' ? D.RISK : D.ACT); let amt = c.m; if (c.f === 'all') { amt = 0; for (const q of others) { money(q, -c.m); amt += c.m } }
        await card(p, s.type === 'risk' ? '🎲 Riesgo' : '🃏 Acción', c.t, amt, s.type === 'risk' ? '#e8343a' : '#ff8a1a'); money(p, amt); if (c.f === 'life') lifeTile(p); if (Math.abs(amt) >= 100 * K && amt > 0 && !p.bot) { confetti(60); sfx.big() } break }
      case 'life': lifeTile(p); if (!p.bot) msg('⭐ FICHA LIFE', 'Su premio se ve al final… ¿será la dorada?', '#d8b8ff'); break;
      case 'baby': case 'twins': { const n = s.type === 'twins' ? 2 : 1; for (let k = 0; k < n; k++) { p.kids++; const col = pick([0x2a6aff, 0xff5ab0, 0x2ab35a, 0xffc21a]); p.pegs.push(col); addPeg(cars[i], col) } let g = 0; for (const q of others) { money(q, -D.BABY_GIFT * n); g += D.BABY_GIFT * n } money(p, g); lifeTile(p); if (!p.bot) { msg(n === 2 ? '👶👶 ¡MELLIZOS!' : '👶 ¡UN BEBÉ!', `Te regalan ${fmt(g)} y una ficha LIFE`, '#8ad8ff'); confetti(40) } break }
      case 'stock': { if (p.stocks.length >= 3 || !G.stocksLeft.length) break; if (p.money < D.STOCK && p.bot) break; let n = null;
        if (p.bot) { if (Math.random() < .7) n = pick(G.stocksLeft) } else { const r = await modal(`<h2>📈 La Bolsa</h2><p>Comprá una acción por <b>${fmt(D.STOCK)}</b>. Cada vez que <b>cualquier</b> jugador saque ese número en la ruleta, cobrás <b>${fmt(D.STOCK_PAY)}</b>.</p><div class="row" style="justify-content:center">${G.stocksLeft.map(k => `<button class="sw" style="width:52px;height:52px;background:#14a8a0;color:#fff;font-size:20px" data-pick="${k}">${k}</button>`).join('')}</div>`, [{ t: 'No, gracias', c: 'ghost' }]); if (typeof r === 'string') n = +r }
        if (n) { money(p, -D.STOCK); p.stocks.push(n); G.stocksLeft = G.stocksLeft.filter(k => k !== n); if (!p.bot) msg('📈 ACCIÓN ' + n, 'Ahora el ' + n + ' te paga siempre', '#7dffe8'); else if (set.bot < 3) popAt('📈 compró el ' + n, '#7dffe8', i) } break }
      case 'sue': { let t; if (p.bot) t = others.sort((a, b) => b.money - a.money)[0]; else { const r = await modal(`<h2>⚖️ Venganza</h2><p>Elegí a quién le sacás <b>${fmt(D.SUE)}</b>.</p><div class="pick2">${others.map(q => `<button data-pick="${G.players.indexOf(q)}">${q.name}<b>${fmt(q.money)}</b></button>`).join('')}</div>`); t = G.players[+r] }
        money(t, -D.SUE); money(p, D.SUE); if (!p.bot) msg('⚖️ ¡TOMÁ!', `Le sacaste ${fmt(D.SUE)} a ${t.name}`, '#ffd23f'); else if (t === G.players[human]) msg('⚖️ VENGANZA', `${p.name} te sacó ${fmt(D.SUE)}`, '#ff7a7a'); break }
      case 'gold': { if (!p.bot) msg('✨ CASILLERO DORADO', 'Girá: el número multiplica el premio', '#ffd23f'); const n = await spin(p, true); const prize = n === 10 ? 500 * K : n * 25 * K; money(p, prize); if (n === 10) lifeTile(p, Math.random() < .25);
        if (!p.bot) { msg(n === 10 ? '💰 ¡JACKPOT!' : '✨ ' + fmt(prize), n === 10 ? 'El premio máximo del juego' : '', '#ffd23f'); confetti(n === 10 ? 160 : 60); n === 10 ? sfx.big() : sfx.win() } break }
      case 'stop': await stop(p, s.sub); break }
    hud() }
  async function stop(p, sub) { const i = G.players.indexOf(p), others = G.players.filter(q => q !== p);
    if (sub === 'grad') await chooseCareer(p, true);
    if (sub === 'boda') { p.married = true; const col = p.peg === 0x2a6aff ? 0xff5ab0 : 0x2a6aff; p.pegs.push(col); addPeg(cars[i], col); if (!p.bot) { msg('💍 ¡TE CASASTE!', 'Girá para ver cuánto te regalan', '#ffb0d0'); confetti(80) }
      const n = await spin(p, true); let g = 0; for (const q of others) { money(q, -n * 2 * K); g += n * 2 * K } money(p, g); lifeTile(p); if (!p.bot) msg('🎁 REGALOS', `Cada uno te regaló ${fmt(n * 2 * K)}`, '#ffd23f') }
    if (sub === 'casa') { const deck = [...D.HOUSES].sort(() => Math.random() - .5).slice(0, 2).sort((a, b) => a.p - b.p); let h = null;
      if (p.bot) h = p.money + 200 * K > deck[1].p ? deck[1] : deck[0];
      else { const r = await modal(`<h2>🏠 Comprar casa</h2><p class="mut">Si no te alcanza, el banco te presta. Al final la vendés: girás y, si sale 6 o más, la vendés cara.</p><div class="pick2">${deck.map((d, j) => `<button data-pick="${j}">${d.n}<b>${fmt(d.p)}</b><small>la vendés entre ${fmt(d.lo)} y ${fmt(d.hi)}</small></button>`).join('')}</div>`, [{ t: 'Seguir alquilando', c: 'ghost' }]); if (typeof r === 'string') h = deck[+r] }
      if (h) { money(p, -h.p); p.house = h; if (!p.bot) { msg('🏠 ¡CASA NUEVA!', h.n, '#ffd23f'); sfx.win() } } }
    if (sub === 'fin') { let r; if (p.bot) r = G.players.every(q => q === p || q.money <= p.money) ? 'mil' : 'tra';
      else r = await modal(`<h2>🏁 ¡Te jubilaste!</h2><p>¿Dónde vivís tu retiro?</p><div class="pick2"><button data-pick="mil">🏰 Mansión Millonarios<small>Si al final sos el más rico de los que se jubilan acá, ganás 4 fichas LIFE extra. Si no, nada.</small></button><button data-pick="tra">🌳 Retiro Tranquilo<small>1 ficha LIFE extra segura.</small></button></div>`);
      p.retire = r; p.done = true; if (!p.bot) { msg('🏁 ¡JUBILADO!', 'Ahora mirá cómo terminan los demás', '#ffd23f'); sfx.win() } } }

  // ======================= TURNOS =======================
  async function turn() { if (busy || !G) return; busy = true; const p = cur(); hud(); camMode = 'play';
    if (p.si < 0 && p.seg === 'inicio' && G.round === 0 && !p.started) { p.started = true }
    if (!p.bot && set.bot < 3) msg('TU TURNO', 'Tocá GIRAR', '#ffd23f'); else if (set.bot < 3) msg(p.name, 'está jugando');
    const n = await spin(p); const s = await move(p, n); if (s) await resolve(p, s); hud(); saveGame();
    await wait(p.bot ? botMs(500) : 400); busy = false; next() }
  async function next() { if (G.players.every(p => p.done)) return end(); let k = 0; do { G.turn = (G.turn + 1) % G.players.length; if (G.turn === 0) G.round++ } while (G.players[G.turn].done && ++k < 10); saveGame(); turn() }

  // ======================= FINAL =======================
  async function end() { camMode = 'end'; store(GKEY, null); $('hud').classList.remove('on');
    const mil = G.players.filter(p => p.retire === 'mil'); const richest = mil.sort((a, b) => b.money - a.money)[0];
    const res = []; for (const p of G.players) { const sale = p.house ? (Math.random() < .5 ? p.house.lo : p.house.hi) : 0; const extra = p.retire === 'tra' ? 1 : p === richest ? 4 : 0; for (let k = 0; k < extra; k++) lifeTile(p); res.push({ p, sale, debt: p.loans * D.LOAN_BACK }) }
    for (const r of res) { const p = r.p; const tiles = p.life.map(v => `<div class="tile ${v >= 1000 * K ? 'gold' : ''}" style="transform:rotateY(180deg)" data-v="${v}">?</div>`).join('');
      await modal(`<h2>${p.bot ? p.name : 'Vos'}: la cuenta final</h2><table class="rk"><tr><td>Plata</td><td>${fmt(p.money)}</td></tr><tr><td>Venta de la casa ${p.house ? '(' + p.house.n + ')' : ''}</td><td>${fmt(r.sale)}</td></tr><tr><td>Préstamos a devolver</td><td>${fmt(-r.debt)}</td></tr><tr><td>Fichas LIFE (${p.life.length})</td><td id="lt">?</td></tr></table><div class="tiles" id="tl">${tiles}</div>`, [{ t: 'Dar vuelta las fichas', c: 'y' }]);
      show('modal'); $('modalB').querySelector('.btn')?.remove(); let sum = 0; for (const el of $('modalB').querySelectorAll('.tile')) { await wait(260); const v = +el.dataset.v; sum += v; el.style.transform = 'rotateY(0)'; el.textContent = v >= 1000 * K ? '$1M' : '$' + v / K + 'K'; if (v >= 1000 * K) { confetti(100); sfx.big() } else tone(700 + v / K * 2, .1, 'square', .05); $('lt').textContent = fmt(sum) }
      r.total = p.money + r.sale - r.debt + sum; await wait(700); await modal(`<h2>${p.bot ? p.name : 'Vos'}: ${fmt(r.total)}</h2>`, [{ t: 'Siguiente', c: 'y' }]) }
    res.sort((a, b) => b.total - a.total); const won = !res[0].p.bot; confetti(won ? 200 : 60); won ? sfx.big() : sfx.bad();
    await modal(`<h2>${won ? '🏆 ¡GANASTE!' : '🏆 Ganó ' + res[0].p.name}</h2><table class="rk">${res.map((r, k) => `<tr><td>${['🥇', '🥈', '🥉', '4°'][k]} ${r.p.bot ? r.p.name : r.p.name + ' (vos)'}</td><td>${fmt(r.total)}</td></tr>`).join('')}</table>`, [{ t: 'Jugar otra vez', c: 'g' }, { t: 'Menú', c: 'ghost' }]).then(i => { if (i === 0) startNew(); else toMenu() }) }

  // ======================= MENÚ Y OPCIONES =======================
  function segBind(id, key, cb) { const el = $(id); const sync = () => el.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v == set[key])); el.querySelectorAll('button').forEach(b => b.onclick = () => { set[key] = +b.dataset.v; store(SKEY, set); sync(); sfx.click(); cb && cb() }); sync() }
  segBind('o_bot', 'bot'); segBind('o_cam', 'cam'); segBind('o_spin', 'spin'); segBind('o_snd', 'snd'); segBind('o_mus', 'mus', music); segBind('o_gfx', 'gfx', () => msg('Gráficos', 'Se aplica al volver a abrir el juego')); segBind('botsS', 'bots'); segBind('startS', 'start');
  function swatches() { $('carC').innerHTML = D.COLORS.map(([n, c], i) => `<button class="sw ${i === set.car ? 'on' : ''}" title="${n}" style="background:#${c.toString(16).padStart(6, '0')}" data-i="${i}"></button>`).join(''); $('carC').querySelectorAll('button').forEach(b => b.onclick = () => { set.car = +b.dataset.i; store(SKEY, set); swatches(); preview() });
    $('pegC').innerHTML = PEGC.map(([n, c], i) => `<button class="sw ${i === set.peg ? 'on' : ''}" title="${n}" style="background:#${c.toString(16).padStart(6, '0')}" data-i="${i}"></button>`).join(''); $('pegC').querySelectorAll('button').forEach(b => b.onclick = () => { set.peg = +b.dataset.i; store(SKEY, set); swatches(); preview() }) }
  let prevCar = null; function preview() { if (prevCar) scene.remove(prevCar); prevCar = makeCar(D.COLORS[set.car][1], PEGC[set.peg][1]); prevCar.position.set(-62, .55, 52); prevCar.userData.pegs.forEach(p => p.scale.setScalar(1)); camMode = 'prev' }
  const toMenu = () => { saveGame(); $('hud').classList.remove('on'); show('menu'); camMode = 'menu'; $('contB').style.display = load(GKEY) ? 'block' : 'none'; $('toMenuB').style.display = 'none' };
  function startNew() { set.name = $('nameI').value.trim() || 'Vos'; store(SKEY, set); if (prevCar) { scene.remove(prevCar); prevCar = null } newGame(); buildCars(); begin() }
  function begin() { show(null); $('hud').classList.add('on'); camMode = 'play'; camFocus.copy(cars[G.turn].position); hud(); music(); busy = false; turn() }
  $('newB').onclick = () => { ac(); sfx.click(); $('nameI').value = set.name; swatches(); show('setup'); preview() };
  $('contB').onclick = () => { ac(); sfx.click(); G = load(GKEY); if (!G) return; buildCars(); begin() };
  $('optB').onclick = () => { sfx.click(); show('opts') }; $('helpB').onclick = () => { sfx.click(); show('help') };
  $('goB').onclick = () => { ac(); sfx.click(); startNew() };
  document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { if (prevCar) { scene.remove(prevCar); prevCar = null } toMenu() });
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx.click(); if (G && $('hud').classList.contains('on')) show(null); else show('menu') });
  $('pauseB').onclick = () => { sfx.click(); $('toMenuB').style.display = 'block'; show('opts') }; $('toMenuB').onclick = () => { location.reload() };
  $('contB').style.display = load(GKEY) ? 'block' : 'none';

  // ======================= BUCLE =======================
  let last = performance.now();
  function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; if (spinAnim) spinAnim(now); spinG.userData.wheel.rotation.y = wheelA;
    if (camMode === 'prev' && prevCar) { prevCar.rotation.y += dt * .8; tmpV.set(-62, 4, 60); cam.position.lerp(tmpV, Math.min(1, dt * 3)); cam.lookAt(-62, 1, 52) } else updCam(dt);
    for (const c of cars) for (const p of c.userData.pegs) if (p.scale.x < 1) p.scale.setScalar(Math.min(1, p.scale.x + dt * 2.5));
    if (!busy) for (let i = 0; i < cars.length; i++) { const c = cars[i]; if (c.userData.to && c.position.distanceTo(c.userData.to) > .05) c.position.lerp(c.userData.to, Math.min(1, dt * 8)) }
    renderer.render(scene, cam) }
  requestAnimationFrame(loop);
  window.RDG = { get G() { return G }, get cars() { return cars }, set, spin, turn, setWheel: n => { wheelA = targetAngle(n) % (Math.PI * 2); camMode = 'spin' } };
})();
