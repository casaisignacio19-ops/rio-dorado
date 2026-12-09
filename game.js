// Vida Rápida — juego: jugador, autos, controles, HUD, misiones, picadas, encargos, peleas, policía
(function () {
  const T = THREE, D = VD, $ = id => document.getElementById(id);
  const G = window.G = {};
  const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.?0+$/, '') + 'M' : Math.round(n).toLocaleString('es-AR');
  const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return d };
  const CELL = 90;
  G.fmt = fmt;

  // ---------- partida ----------
  const KEY = 'vr_v1';
  const fresh = () => ({ money: 250, rep: 0, stars: 0, car: 'cachila', cars: { cachila: { up: { m: 0, t: 0, n: 0, r: 0 }, col: 0x8a7a5a } }, house: 'mono', houses: { mono: 1 }, m: 0, hasCar: false, freeWins: 0, fights: 0, sur: false, incomeT: 0, stats: { races: 0, wins: 0, earned: 0, deliveries: 0, km: 0 }, set: { q: 'normal', sound: 1, music: 1 }, pos: null, carPos: null, intro: false, hour: 3, outfit: { shirt: 0x2a2a2a, jacket: null, cap: 0x111111, pants: 0x1a2a4a, chain: 0 }, owned: {}, fed: 0, weapons: { puño: 1 }, wpn: 'puño', ammo: 0, robbed: {}, chap: 0 });
  try { if (localStorage.getItem('vr_reset') !== '1') { localStorage.removeItem(KEY); localStorage.setItem('vr_reset', '1') } } catch (e) { }
  let S; try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')) } catch (e) { S = fresh() } delete S.cars.robado; if (S.car === 'robado' || !S.cars[S.car]) S.car = 'cachila';
  let wiping = false; const save = () => { if (wiping) return; try { if (window.ENV) S.hour = ENV.hour; const oc = ownCar || car; if (oc && oc.id !== 'robado') { S.carPos = [oc.x, oc.z, oc.h]; S.car = oc.id } S.pos = inside ? [inside.ox, inside.oz] : [P.x, P.z]; localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { } };
  G.save = save; G._S = () => S;
  setInterval(save, 15000); addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => document.hidden && save());

  const { scene, camera } = W.init(S.set.q); CITY.init(); ENV.init();
  const LOC = (i, j, side) => { const cx = (i + .5) * CELL, cz = (j + .5) * CELL; return side === 's' ? [cx, (j + 1) * CELL - 9] : side === 'n' ? [cx, j * CELL + 9] : side === 'e' ? [(i + 1) * CELL - 9, cz] : [i * CELL + 9, cz] };
  const P_ = { home: LOC(-2, 1, 'n'), taller: LOC(-1, 1, 'e'), galpon: LOC(1, 2, 'w'), conce: LOC(-2, -2, 's'), bar: LOC(-1, -1, 's'), rulo: LOC(2, 3, 'n'), inmo: LOC(-1, -2, 'e'), ruso: LOC(-3, 0, 'e'), ropa: [-135, -88], parking: [-225, -135], hotel: LOC(3, 1, 'w'), diario: LOC(-2, -4, 's'), plaza: LOC(0, 0, 'n') };
  Object.defineProperty(P_, 'mansion', { get: () => [W.mansion.x, W.mansion.z] });
  G.P = P_;

  S.look = Object.assign({ skin: 0xe0b090, hair: 0x1a1210, bald: false, female: false }, S.look || {});
  // ---------- jugador a pie ----------
  const mkPlayer = () => VM.person({ shirt: S.outfit.shirt, jacket: S.outfit.jacket == null ? undefined : S.outfit.jacket, cap: S.outfit.cap == null ? undefined : S.outfit.cap, pants: S.outfit.pants, chain: S.outfit.chain, skin: S.look.skin, hair: S.look.hair, bald: S.look.bald, female: S.look.female, shoes: 0xf0f0f0 });
  const P = { x: P_.home[0], z: P_.home[1] - 2, h: 0, inCar: false, mesh: mkPlayer(), walkT: 0, spd: 0 };
  G.rebuildPlayer = () => { scene.remove(P.mesh); P.mesh = mkPlayer(); scene.add(P.mesh) };
  if (S.pos) { P.x = S.pos[0]; P.z = S.pos[1] }
  scene.add(P.mesh);

  // ---------- autos ----------
  const carSpec = id => D.CARS.find(c => c.id === id);
  function stats(id) { const c = carSpec(id), u = S.cars[id].up; return { vmax: c.vmax * (1 + u.m * .07), acc: c.acc * (1 + u.t * .15), grip: c.grip * (1 + u.r * .13), nitro: u.n * 2.5, steer: c.steer, brake: c.brake, mass: c.mass, drift: c.drift, snd: c.snd } }
  let car = null; // auto del jugador
  const neonTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv) })();
  function dressCar(g, id) { const n = S.cars[id] && S.cars[id].neon; if (n != null) { const b = VM.BODY[g.userData.type], m = new THREE.Mesh(new THREE.PlaneGeometry(b.W + 2.4, b.L + 2.6), new THREE.MeshBasicMaterial({ map: neonTex, color: n, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .06; g.add(m); g.userData.neon = m } return g }
  function makeCar(id, x, z, h) { if (ownCar) scene.remove(ownCar.g); if (car && car !== ownCar && car.id !== 'robado') scene.remove(car.g); const c = carSpec(id), g = dressCar(W.carMesh(c.type, S.cars[id].col, { rim: S.cars[id].rim }), id); scene.add(g); if (S.cars[id].fuel == null) S.cars[id].fuel = 1; car = { id, g, x, z, h, v: 0, vx: 0, vz: 0, nitro: stats(id).nitro, drift: 0, steerS: 0 }; ownCar = car; S.car = id; return car }
  let ownCar = null; const abandoned = [];
  G.car = () => car;
  if (S.hasCar) { const cp = S.carPos || [P_.taller[0], P_.taller[1] + 6, 0]; makeCar(S.car, cp[0], cp[1], cp[2]) }

  // ---------- controles ----------
  const I = { jx: 0, jy: 0, gas: 0, brake: 0, nitro: 0, hb: 0, keys: {} };
  const joy = $('joy'), knob = $('knob'); let joyId = null, jc = [0, 0];
  joy.addEventListener('touchstart', e => { const t = e.changedTouches[0]; joyId = t.identifier; const r = joy.getBoundingClientRect(); jc = [r.left + r.width / 2, r.top + r.height / 2]; moveJoy(t); e.preventDefault() }, { passive: false });
  addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === joyId) moveJoy(t) }, { passive: false });
  addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === joyId) { joyId = null; I.jx = I.jy = 0; knob.style.transform = '' } });
  function moveJoy(t) { let dx = t.clientX - jc[0], dy = t.clientY - jc[1]; const m = hyp(dx, dy), R = 46; if (m > R) { dx *= R / m; dy *= R / m } I.jx = dx / R; I.jy = -dy / R; knob.style.transform = `translate(${dx}px,${dy}px)` }
  const hold = (id, k) => { const b = $(id); const on = e => { I[k] = 1; b.classList.add('down'); e.preventDefault(); audio() }, off = e => { I[k] = 0; b.classList.remove('down') };
    b.addEventListener('touchstart', on, { passive: false }); b.addEventListener('touchend', off); b.addEventListener('touchcancel', off); b.addEventListener('mousedown', on); addEventListener('mouseup', off) };
  hold('gasB', 'gas'); hold('brkB', 'brake'); hold('nitB', 'nitro'); hold('hbB', 'hb');
  addEventListener('keydown', e => { I.keys[e.key.toLowerCase()] = 1; if (e.key.toLowerCase() === 'e') G.enterExit(); audio() }); addEventListener('keyup', e => I.keys[e.key.toLowerCase()] = 0);
  // girar la cámara arrastrando en la mitad derecha
  let camYaw = -Math.PI / 2, camPitch = .32, camDragId = null, lastCX = 0, lastCY = 0, camIdle = 0;
  $('touch').addEventListener('touchstart', e => { const t = e.changedTouches[0]; if (t.clientX > innerWidth * .35) { camDragId = t.identifier; lastCX = t.clientX; lastCY = t.clientY } audio() }, { passive: true });
  addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === camDragId) { camYaw -= (t.clientX - lastCX) * .006; camPitch = clamp(camPitch + (t.clientY - lastCY) * .004, .05, 1.1); lastCX = t.clientX; lastCY = t.clientY; camIdle = 0 } }, { passive: true });
  addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === camDragId) camDragId = null });
  let md = false; $('touch').addEventListener('mousedown', e => { md = true; lastCX = e.clientX; lastCY = e.clientY; audio() }); addEventListener('mouseup', () => md = false);
  addEventListener('mousemove', e => { if (!md) return; camYaw -= (e.clientX - lastCX) * .006; camPitch = clamp(camPitch + (e.clientY - lastCY) * .004, .05, 1.1); lastCX = e.clientX; lastCY = e.clientY; camIdle = 0 });

  // ---------- sonido ----------
  let AC = null, eng = null;
  function audio() { if (AC || !S.set.sound) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(AC.destination); o.start(); o2.start(); eng = { o, o2, g, f }; ENV.audio(AC); RADIO.init(AC); if (S.radio) RADIO.set(S.radio) } catch (e) { } }
  const tone = (f, d = .12, type = 'square', v = .1, slide = 0, delay = 0) => { if (!AC) return; const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.linearRampToValueAtTime(f + slide, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .05) };
  const sfx = { coin: () => { tone(988, .08, 'square', .1); tone(1318, .15, 'square', .1, 0, .08) }, bad: () => tone(160, .3, 'sawtooth', .15, -60), click: () => tone(700, .04, 'square', .06), win: () => [0, 4, 7, 12].forEach((s, i) => tone(523 * Math.pow(2, s / 12), .2, 'triangle', .15, 0, i * .1)), crash: () => tone(90, .25, 'sawtooth', .2, -40), hit: () => tone(140, .1, 'square', .2, -60) };
  G.tone = tone; G.sfx = sfx;
  let sirenT = 0;

  // ---------- UI: avisos, diálogos, paneles ----------
  const toast = (t, c = '#fff') => { const e = $('toast'); e.innerHTML = t; e.style.borderColor = c; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on') };
  const big = (t, s, c = '#ffd23f') => { const e = $('big'); e.innerHTML = `<b style="color:${c}">${t}</b>${s ? `<small>${s}</small>` : ''}`; e.className = ''; void e.offsetWidth; e.className = 'on'; setTimeout(() => e.className = '', 2600) };
  G.toast = toast; G.big = big;
  let talking = null;
  function talk(lines) { return new Promise(ok => { talking = { lines: lines.slice(), ok }; nextLine() }) }
  const VOICE = { yo: [230, 'triangle'], tano: [150, 'square'], rulo: [255, 'square'], pibe: [340, 'square'], ruso: [118, 'sawtooth'], toro: [100, 'sawtooth'], bar: [290, 'triangle'], cana: [200, 'square'], lucia: [310, 'triangle'] };
  function blip(who) { const v = VOICE[who]; if (!AC || !v || !S.set.sound) return; const t = AC.currentTime, o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
    o.type = v[1]; o.frequency.setValueAtTime(v[0] * (1 + (Math.random() - .5) * .45), t); o.frequency.linearRampToValueAtTime(v[0] * (1 + (Math.random() - .5) * .3), t + .06); f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 700; f.Q.value = 3;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + .07); o.connect(f); f.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .09) }
  let typing = null;
  function nextLine() { const t = talking; if (!t) return; if (typing) { clearInterval(typing.iv); $('dlgP').textContent = typing.txt; typing = null; return }
    const l = t.lines.shift(); if (!l) { $('dlg').className = ''; talking = null; t.ok(); return } const w = D.WHO[l[0]] || D.WHO.narr;
    $('dlg').innerHTML = `<div class="pt">${w.ic}</div><div class="tx">${w.n ? `<b style="color:${w.c}">${w.n}</b>` : ''}<p id="dlgP"></p><small>tocá para seguir ▸</small></div>`; $('dlg').className = 'on';
    const txt = l[1].replace(/<[^>]+>/g, ''); let k = 0; dlgT0 = performance.now(); if (l[0] === 'tel') tone(1400, .08, 'square', .05);
    typing = { txt, iv: setInterval(() => { k++; $('dlgP').textContent = txt.slice(0, k); const ch = txt[k - 1]; if (ch && /[a-záéíóúñ0-9]/i.test(ch) && k % 2) blip(l[0]); if (k >= txt.length) { clearInterval(typing.iv); typing = null } }, 26) } }
  // un mismo toque (el que abrió el diálogo) no puede saltar el texto: hay que esperar un instante
  let dlgT0 = 0; const dlgTap = e => { if (e) e.preventDefault(); audio(); if (performance.now() - dlgT0 < 450) return; nextLine() };
  $('dlg').addEventListener('touchstart', dlgTap, { passive: false }); $('dlg').addEventListener('click', () => { if (performance.now() - lastTouch > 800) dlgTap() });
  let lastTouch = 0; addEventListener('touchstart', () => { lastTouch = performance.now(); unlockAudio() }, { passive: true, capture: true }); addEventListener('mousedown', unlockAudio, { capture: true });
  // iPhone: con la llave de silencio, Safari calla el audio web. Este truco lo pasa a modo "reproducción" (como un video).
  let unlocked = false; function unlockAudio() { audio(); if (AC && AC.state !== 'running') AC.resume(); if (unlocked) return; unlocked = true; try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch (e) { }
    try { const a = document.createElement('audio'); a.setAttribute('playsinline', ''); a.loop = true; a.volume = .01; const n = 8000, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true); a.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); a.play().catch(() => { }) } catch (e) { } }
  let openP = null;
  const panel = (title, html) => { openP = title; $('pt').textContent = title; $('pb').innerHTML = html; $('panel').classList.add('on') };
  G.close = () => { openP = null; $('panel').classList.remove('on'); if (panelClose) { const f = panelClose; panelClose = null; f() } };
  let panelClose = null;
  G.isBusy = () => !!openP || !!talking || !!fightOn || !!camCine;

  // ---------- objetivos / marcadores ----------
  let goal = null; // {x,z,r,text,car,ok}
  let goalMark = null;
  function goTo(x, z, text, o = {}) { return new Promise(ok => { if (goalMark) scene.remove(goalMark); goalMark = W.marker(x, z, o.color || 0xffd23f, o.label); goal = { x, z, r: o.r || 6, text, needCar: o.car, ok }; }) }
  function clearGoal() { if (goalMark) scene.remove(goalMark); goalMark = null; goal = null }

  // ---------- policía ----------
  const cops = []; let starT = 0, bustT = 0;
  G.addStar = n => { S.stars = clamp(S.stars + n, 0, 5); starT = 0; if (n > 0) { toast(`🚨 ${'★'.repeat(S.stars)} ¡La policía te busca!`, '#ff5a5a'); sfx.bad() } };
  function spawnCop() { const p = cur(), a = Math.random() * 6.28, [x, z] = W.snapRoad(p.x + Math.cos(a) * 150, p.z + Math.sin(a) * 150); const g = W.policeMesh(); scene.add(g); cops.push({ g, x: clamp(x, -350, 350), z: clamp(z, -350, 350), h: 0, v: 0, grace: 3 }) }
  function updateCops(dt) { if (inside || mansionIn) return; const p = cur(), want = S.stars ? Math.min(6, S.stars + 1) : 0;
    while (cops.length < want) spawnCop(); while (cops.length > want) { const c = cops.pop(); scene.remove(c.g) }
    let near = 999; const st = car ? stats(car.id) : { vmax: 20 };
    for (const c of cops) { const tx = p.x + (car && P.inCar ? car.vx * .6 : 0), tz = p.z + (car && P.inCar ? car.vz * .6 : 0), d = hyp(tx - c.x, tz - c.z), th = Math.atan2(tx - c.x, tz - c.z);
      c.h += clamp(angDiff(c.h, th), -dt * 2.6, dt * 2.6); const top = Math.min(st.vmax * .7 + S.stars * .8, 50) * (c.grace > 0 ? 0 : 1); c.grace = Math.max(0, (c.grace || 0) - dt); c.v += ((c.dis > 0 ? 0 : d > 8 ? top : 4) - c.v) * dt * 1.2; if (c.dis > 0) { c.dis -= dt; if (Math.random() < .2) W.puff(c.x, 1.4, c.z, 0x333333, 1, 1, 1, 1) }
      let nx = c.x + Math.sin(c.h) * c.v * dt, nz = c.z + Math.cos(c.h) * c.v * dt; const col = W.collide(nx, nz, 1.8); if (col.hit) { c.v *= .5; c.h += (Math.random() - .5) * 1.5 } c.x = col.x; c.z = col.z;
      c.g.position.set(c.x, 0, c.z); c.g.rotation.y = c.h; const on = Math.floor(W.time() * 6) % 2; c.g.userData.siren[0].visible = !!on; c.g.userData.siren[1].visible = !on; near = Math.min(near, hyp(p.x - c.x, p.z - c.z));
      c.bump = Math.max(0, (c.bump || 0) - dt); if (car && P.inCar && hyp(car.x - c.x, car.z - c.z) < 3.6 && !c.bump) { c.bump = 1.2; const k = .75; car.vx *= k; car.vz *= k; c.v *= .2; shake = .3; sfx.crash(); if (Math.random() < .03) W.puff(c.x, 1, c.z, 0xffd050, 3, 3, .3, .5) } }
    if (!S.stars) return;
    // escapar: lejos de todos por 9 s
    if (near > 70) { starT += dt; if (starT > 5) { starT = 0; S.stars--; toast(S.stars ? `Quedan ${'★'.repeat(S.stars)}` : '😮‍💨 ¡Los perdiste!', '#5fd16a'); if (!S.stars) sfx.win() } } else starT = 0;
    // atrapado: quieto con un patrullero al lado
    const spd = P.inCar && car ? hyp(car.vx, car.vz) : 3; if (near < 6 && spd < 2) { bustT += dt; $('trick').innerHTML = `<b style="color:#ff5a5a">🚔 ¡TE ESTÁN AGARRANDO!</b>¡Arrancá! ${Math.round(bustT / 4.5 * 100)}%`; $('trick').className = 'on'; if (bustT > 4.5) { $('trick').className = ''; busted() } } else if (bustT > 0) { bustT = Math.max(0, bustT - dt * 2); if (!bustT) $('trick').className = '' }
    sirenT -= dt; if (sirenT <= 0 && near < 120) { sirenT = .5; tone(Math.floor(W.time() * 2) % 2 ? 900 : 700, .45, 'sine', .035 * (1 - near / 130)) } }
  function busted() { bustT = 0; const fine = Math.max(100, Math.round(S.money * .1)); S.money = Math.max(0, S.money - fine); S.stars = 0; big('🚔 ¡TE AGARRARON!', `Multa: $${fmt(fine)}`, '#ff5a5a'); sfx.bad(); failCur && failCur('busted');
    const h = P_.home; if (car) { car.x = P_.taller[0]; car.z = P_.taller[1] + 8; car.v = car.vx = car.vz = 0 } P.inCar = false; P.x = h[0]; P.z = h[1] - 2; snapCam = true; save() }
  let failCur = null;

  // ---------- subir / bajar ----------
  G.enterExit = () => { if (G.isBusy()) return; if (P.inCar) { if (hyp(car.vx, car.vz) > 6) return toast('Frená para bajarte'); P.inCar = false; P.x = car.x + Math.cos(car.h) * 2.4; P.z = car.z - Math.sin(car.h) * 2.4; sfx.click(); return }
    const near = nearDrivable(); if (near) { if (near.spec) { const k = D.CARS.findIndex(c => c.id === 'robado'); if (k >= 0) D.CARS[k] = near.spec; else D.CARS.push(near.spec); S.cars.robado = S.cars.robado || { up: { m: 0, t: 0, n: 0, r: 0 }, col: 0, fuel: .8 } } car = near; P.inCar = true; sfx.click(); audio() } };
  const nearDrivable = () => { let best = null, bd = 5.5; for (const c of [car, ownCar, ...abandoned]) if (c) { const d = hyp(c.x - P.x, c.z - P.z); if (d < bd) { bd = d; best = c } } return best };
  const cur = () => P.inCar && car ? car : P;
  G.cur = cur;

  // ---------- física del auto (arcade) ----------
  let dScore = 0, dHold = 0; function trick(a, b) { $('trick').innerHTML = `<b>${a}</b>${b}`; $('trick').className = 'on pay'; tone(880, .07, 'square', .04); tone(1320, .1, 'square', .04, 0, .08); clearTimeout(trick.t); trick.t = setTimeout(() => $('trick').className = '', 1300) }
  function driveCar(dt) { const st = stats(car.id), k = I.keys, fuel = S.cars[car.id].fuel;
    let thr = I.gas || k.w || k.arrowup ? 1 : 0, brk = I.brake || k.s || k.arrowdown ? 1 : 0, steerIn = -(I.jx || 0) + ((k.a || k.arrowleft ? 1 : 0) - (k.d || k.arrowright ? 1 : 0)), hb = I.hb || k[' '], nit = (I.nitro || k.shift) && car.nitro > 0 && thr;
    let hold = false; if (!P.inCar || G.isBusy() || raceCount > 0) { thr = 0; brk = 0; steerIn = 0; hb = 0; nit = 0; hold = true }
    // dirección suave (no se va de golpe al tope): se siente el peso
    car.steerS += (Math.max(-1, Math.min(1, steerIn)) - car.steerS) * Math.min(1, dt * (5.5 / st.mass)); const steer = car.steerS;
    const fx = Math.sin(car.h), fz = Math.cos(car.h); let v = car.vx * fx + car.vz * fz;
    const wet = window.ENV ? ENV.wet : 0, vmax = st.vmax * (nit ? 1.28 : 1) * (fuel <= 0 ? .18 : 1);
    if (thr) { if (v < -.5) v += st.brake * dt; else { const r = Math.max(0, v) / vmax; v += st.acc / st.mass * (nit ? 1.7 : 1) * Math.max(0, 1 - r * r) * dt * 1.25 } }
    if (hold) v *= Math.max(0, 1 - dt * 4); else if (brk) { if (v > .5) v -= st.brake * dt; else v -= 9 * dt } if (!thr && !brk) v -= (v * .22 + Math.sign(v) * .6) * dt; if (!thr && !brk && Math.abs(v) < .3) v = 0;
    v = clamp(v, -11, vmax); if (nit) { car.nitro = Math.max(0, car.nitro - dt); if (Math.random() < .7) W.puff(car.x - fx * 2.5, .5, car.z - fz * 2.5, 0x5ac8ff, 1, 1, .3, .6) } else if (st.nitro) car.nitro = Math.min(st.nitro, car.nitro + dt * .1);
    if (P.inCar && thr) { S.cars[car.id].fuel = Math.max(0, fuel - dt / 720); if (fuel > .15 && S.cars[car.id].fuel <= .15) toast('⛽ Te queda poca nafta: buscá una estación ⛽', '#ffb04a'); if (fuel > 0 && S.cars[car.id].fuel <= 0) toast('⛽ ¡Sin nafta! El auto apenas se mueve', '#ff5a5a') }
    // giro: más cerrado a baja velocidad, más abierto a alta; el freno de mano lo hace patinar
    const sp0 = Math.abs(v), sf = clamp(sp0 / 7, 0, 1), turn = steer * st.steer * sf * (v >= 0 ? 1 : -1) * (1 - .5 * clamp(sp0 / 65, 0, 1)) * (hb ? 1.55 : 1); car.h += turn * dt;
    const nfx = Math.sin(car.h), nfz = Math.cos(car.h), grip = (hb ? 1.3 / st.drift : st.grip * (1 + S.sk.manejo / 400)) * (1 - wet * .3) / Math.sqrt(st.mass), a = Math.min(1, grip * dt);
    car.vx += (nfx * v - car.vx) * a; car.vz += (nfz * v - car.vz) * a; if (hb) { car.vx *= 1 - dt * .45; car.vz *= 1 - dt * .45 }
    const sp = hyp(car.vx, car.vz), slip = sp > 6 ? Math.abs(Math.sin(Math.atan2(car.vx, car.vz) - car.h)) : 0; car.drift = slip;
    if (!race && P.inCar) { if (slip > .3 && sp > 13) { dScore += dt * sp * 9 * (1 + slip); dHold = .6 } else if (dHold > 0) { dHold -= dt; if (dHold <= 0 && dScore > 0) { if (dScore > 120) { const pay = Math.round(dScore / 12); S.money += pay; S.stats.earned += pay; trick(`🔥 DERRAPE ${fmt(Math.round(dScore))}`, `+$${pay}`) } else $('trick').className = ''; dScore = 0 } } if (dScore > 60) $('trick').innerHTML = `<b>🔥 DERRAPE</b>${fmt(Math.round(dScore))}`, $('trick').className = 'on';
      if (sp > 24) for (const t of W.traffic) { const d = hyp(t.x - car.x, t.z - car.z); if (d < 3.4 && d > 1.9 && !t.nm) { t.nm = 4; S.money += 25; trick('😱 ¡CASI!', '+$25') } if (t.nm) t.nm = Math.max(0, t.nm - dt) } }
    if (slip > .28 && Math.random() < .6) { W.puff(car.x - nfx * 1.8 + nfz * .9, .3, car.z - nfz * 1.8 - nfx * .9, 0x9a9a9a, 1, .8, .8, .9); if (AC && Math.random() < .05) tone(1600 + Math.random() * 300, .08, 'sawtooth', .015) }
    let nx = car.x + car.vx * dt, nz = car.z + car.vz * dt; const col = W.collide(nx, nz, 1.7);
    if (col.hit) { const imp = Math.abs(col.hit[0] ? car.vx : car.vz); if (col.hit[0]) car.vx *= -.25; else car.vz *= -.25; car.vx *= .85; car.vz *= .85; if (imp > 9) { sfx.crash(); shake = Math.min(1, imp / 35); W.puff(col.x, 1, col.z, 0xffd050, 6, 4, .4, .5) } }
    car.x = col.x; car.z = col.z;
    for (const t of W.traffic) { const d = hyp(t.x - car.x, t.z - car.z); if (d < 3.4) { const nx2 = (car.x - t.x) / d, nz2 = (car.z - t.z) / d; car.x = t.x + nx2 * 3.4; car.z = t.z + nz2 * 3.4; const imp = sp; car.vx = car.vx * .45 + nx2 * 3; car.vz = car.vz * .45 + nz2 * 3; t.sp = 0; if (imp > 12) { sfx.crash(); shake = .5; if (Math.random() < .4) honk() } } }
    for (const c of cops) { const d = hyp(c.x - car.x, c.z - car.z); if (d < 3.2 && sp > 14 && !S.stars) G.addStar(1) }
    car.g.position.set(car.x, 0, car.z); car.g.rotation.y = car.h; car.g.rotation.z = clamp(-turn * .045 * sf * st.mass, -.07, .07); car.g.rotation.x = clamp((thr && v < vmax * .6 ? -.025 : 0) + (brk && v > 3 ? .035 : 0), -.04, .04);
    const wr = v * dt / .36; car.g.userData.wheels.forEach((w, i) => { w.w.rotation.x += wr; if (i < 2) w.pivot.rotation.y = steer * .42 });
    S.stats.km += sp * dt / 1000;
    if (eng && AC) { const gear = st.vmax / 5, g0 = Math.min(4, Math.floor(Math.abs(v) / gear)), rpm = .25 + ((Math.abs(v) - g0 * gear) / gear) * .75 * (Math.abs(v) > 1 ? 1 : .2); const base = st.snd; eng.o.frequency.value = base + rpm * base * 2.6 + Math.abs(v) * .5; eng.o2.frequency.value = (base + rpm * base * 2.6) * .5; eng.f.frequency.value = 350 + rpm * 1000 + (nit ? 900 : 0); eng.g.gain.value = P.inCar && S.set.sound ? .045 + thr * .035 : 0 }
    return { v, sp, nit } }
  function honk() { tone(420, .18, 'square', .05); tone(520, .18, 'square', .05) }
  W.onHonk = c => { if (hyp(c.x - cur().x, c.z - cur().z) < 40) { honk(); setTimeout(honk, 230) } };
  let shake = 0;
  function walk(dt) { const k = I.keys; let mx = I.jx + ((k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0)), my = I.jy + ((k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0)); if (G.isBusy()) mx = my = 0;
    const m = Math.min(1, hyp(mx, my)); let sp = 0;
    if (m > .1) { const a = camYaw + Math.PI - Math.atan2(mx, my); sp = (m > .85 ? (G.canRun() ? 8.5 : 5.5) : 4) * m; P.running = m > .85 && G.canRun(); P.h += angDiff(P.h, a) * Math.min(1, dt * 12); const col = W.collide(P.x + Math.sin(a) * sp * dt, P.z + Math.cos(a) * sp * dt, .45); P.x = col.x; P.z = col.z }
    for (const t of W.traffic) { const d = hyp(t.x - P.x, t.z - P.z); if (d < 2) { P.x = t.x + (P.x - t.x) / d * 2; P.z = t.z + (P.z - t.z) / d * 2; if (t.sp > 6 && !P.hitT) { P.hitT = 1.2; G.hurt(Math.round(t.sp * 2), 'Te atropelló un auto'); sfx.crash() } } } P.hitT = Math.max(0, (P.hitT || 0) - dt); for (const o of [ownCar, car, ...abandoned]) { if (!o || o === (P.inCar && car)) continue; const dx = P.x - o.x, dz = P.z - o.z, fx = Math.sin(o.h), fz = Math.cos(o.h), lo = dx * fx + dz * fz, la = dx * fz - dz * fx; if (Math.abs(lo) < 2.4 && Math.abs(la) < 1.25) { const pl = 2.4 - Math.abs(lo), pa = 1.25 - Math.abs(la); if (pa < pl) { const s2 = Math.sign(la) || 1; P.x += fz * pa * s2; P.z -= fx * pa * s2 } else { const s2 = Math.sign(lo) || 1; P.x += fx * pl * s2; P.z += fz * pl * s2 } } }
    if (window.CITY) for (const p of CITY.peds) { if (!p.g.visible) continue; const d = hyp(p.g.position.x - P.x, p.g.position.z - P.z); if (d < .8 && d > 0) { P.x = p.g.position.x + (P.x - p.g.position.x) / d * .8; P.z = p.g.position.z + (P.z - p.g.position.z) / d * .8 } }
    P.spd += (sp - P.spd) * Math.min(1, dt * 10); P.mesh.position.set(P.x, 0, P.z); P.mesh.rotation.y = P.h; P.mesh.userData.anim(dt, P.spd, atkT > 0 && S.wpn !== 'pistola' ? 1 - atkT / .35 : aimT > 0 ? 'aim' : null);
    if (eng) eng.g.gain.value = 0 }

  // ---------- cámara ----------
  const camPos = new T.Vector3(P.x, 6, P.z + 10);
  function updateCam(dt) { if (camCine) { camCine.step(dt); if (camCine && camCine.pos) { camera.position.set(...camCine.pos); camera.lookAt(...camCine.look); camera.fov = 55; camera.updateProjectionMatrix() } return } const c = cur(); let dist, hgt, yaw;
    if (P.inCar) { const sp = hyp(car.vx, car.vz); camIdle += dt; if (camIdle > 1.5 && sp > 3) camYaw += angDiff(camYaw, 0) * Math.min(1, dt * 2); dist = 8.5 + sp * .06; hgt = 2.8 + camPitch * 6; yaw = car.h + camYaw }
    else { dist = inside ? 4.2 : 6.5; hgt = (inside ? 1.2 : 1.5) + camPitch * (inside ? 3 : 6); yaw = camYaw + Math.PI }
    // que la cámara no se meta adentro de un edificio: la acerco hasta antes de chocar
    let f = 1; for (let s = .15; s <= 1.001; s += .15) { const q = W.collide(c.x - Math.sin(yaw) * dist * s, c.z - Math.cos(yaw) * dist * s, .3); if (q.hit) { f = Math.max(.2, s - .15); break } }
    const tx = c.x - Math.sin(yaw) * dist * f, tz = c.z - Math.cos(yaw) * dist * f; let ty = inside ? Math.min(3.2, hgt) : hgt + (1 - f) * 3; const k = snapCam ? 1 : Math.min(1, dt * (P.inCar ? 6 : 8)); snapCam = false;
    camPos.x += (tx - camPos.x) * k; camPos.z += (tz - camPos.z) * k; camPos.y += (ty - camPos.y) * k;
    // que la cámara no se meta adentro de un edificio
    camera.position.copy(camPos); if (shake > 0) { camera.position.x += (Math.random() - .5) * shake; camera.position.y += (Math.random() - .5) * shake; shake = Math.max(0, shake - dt * 2) }
    camera.lookAt(c.x, P.inCar ? 1.4 : 1.8, c.z); if (P.inCar) { const sp = hyp(car.vx, car.vz); camera.fov += ((62 + sp * .35 + (lastNit ? 8 : 0)) - camera.fov) * dt * 3; camera.updateProjectionMatrix() } }
  let lastNit = false, snapCam = false;

  // ---------- HUD ----------
  const mm = $('mm'), mg = mm.getContext('2d');
  function drawMini() { const c = cur(), Wm = mm.width, sc = .36, cx = Wm / 2; mg.fillStyle = '#0d1424'; mg.fillRect(0, 0, Wm, Wm); mg.save(); mg.translate(cx, cx);
    mg.strokeStyle = '#3a4456'; mg.lineWidth = 26 * sc; for (let k = -4; k <= 4; k++) { mg.beginPath(); mg.moveTo((k * CELL - c.x) * sc, (-380 - c.z) * sc); mg.lineTo((k * CELL - c.x) * sc, (380 - c.z) * sc); mg.stroke(); mg.beginPath(); mg.moveTo((-380 - c.x) * sc, (k * CELL - c.z) * sc); mg.lineTo((380 - c.x) * sc, (k * CELL - c.z) * sc); mg.stroke() }
    mg.fillStyle = '#0a2a5a'; mg.fillRect((-500 - c.x) * sc, (380 - c.z) * sc, 1000 * sc, 200 * sc);
    const dot = (x, z, col, r = 4, txt) => { let dx = (x - c.x) * sc, dz = (z - c.z) * sc; const m = Math.max(Math.abs(dx), Math.abs(dz)), lim = cx - 6; if (m > lim) { dx *= lim / m; dz *= lim / m } mg.fillStyle = col; mg.beginPath(); mg.arc(dx, dz, r, 0, 6.3); mg.fill(); if (txt) { mg.font = 'bold 9px system-ui'; mg.fillStyle = '#fff'; mg.textAlign = 'center'; mg.fillText(txt, dx, dz + 3) } };
    for (const m of markers) dot(m.x, m.z, m.col, 6, m.ic);
    if (car && !P.inCar) dot(car.x, car.z, '#5ac8ff', 3);
    for (const cp of cops) dot(cp.x, cp.z, Math.floor(W.time() * 4) % 2 ? '#ff3030' : '#3060ff', 3.5);
    if (race) for (const r of race.ai) dot(r.x, r.z, '#ff9a2a', 3);
    if (gpsPts.length > 1) { mg.strokeStyle = '#c06aff'; mg.lineWidth = 4; mg.beginPath(); gpsPts.forEach((p, i) => { const x = (p[0] - c.x) * sc, z = (p[1] - c.z) * sc; i ? mg.lineTo(x, z) : mg.moveTo(x, z) }); mg.stroke() }
    if (S.wp) dot(S.wp[0], S.wp[1], '#c06aff', 6, '📍');
    if (goal) dot(goal.x, goal.z, '#ffd23f', 6, '★');
    const h = P.inCar ? car.h : P.h; mg.rotate(-h + Math.PI); mg.fillStyle = '#fff'; mg.beginPath(); mg.moveTo(0, -7); mg.lineTo(5, 6); mg.lineTo(-5, 6); mg.fill(); mg.restore() }
  let shownMoney = S.money; function hud(dt, dr) { const dm = S.money - shownMoney; if (dm > 0 && !hud.pop) { hud.pop = 1; const e = document.createElement('div'); e.className = 'mpop'; e.textContent = '+$' + fmt(dm); document.body.appendChild(e); setTimeout(() => e.remove(), 1400); setTimeout(() => hud.pop = 0, 250) } if (dm !== 0) { shownMoney += dm > 0 ? Math.max(1, Math.ceil(dm * Math.min(1, dt * 6))) : dm; $('money').classList.toggle('up', dm > 0) } else $('money').classList.remove('up'); $('money').textContent = '$ ' + fmt(shownMoney); $('stars').innerHTML = S.stars ? '<span class="on">' + '★'.repeat(S.stars) + '</span>' + '☆'.repeat(5 - S.stars) : '';
    $('zone').textContent = W.DNAME[W.district(cur().x, cur().z)]; $('clock').textContent = ENV.label(); if (P.inCar && car) $('carN').textContent = carSpec(car.id).n;
    const inC = P.inCar; document.body.classList.toggle('driving', inC); const near = !inC && !!nearDrivable() && !inside; $('exitB').style.display = inC || near ? 'flex' : 'none'; $('exitB').textContent = inC ? 'Bajar' : '🚗 Subir';
    if (inC && dr) { $('spd').innerHTML = `${Math.round(dr.sp * 3.6)}<small>km/h</small>`; const st = stats(car.id); $('nitW').style.display = st.nitro ? 'block' : 'none'; $('nitF').style.width = (car.nitro / Math.max(1, st.nitro) * 100) + '%'; $('nitB').style.display = st.nitro ? 'flex' : 'none'; const fu = S.cars[car.id].fuel; $('fuelF').style.width = (fu * 100) + '%'; $('fuelF').style.background = fu < .15 ? '#ff4a3a' : '#ffb04a' }
    const nx = STORY[S.m]; let ob = goal ? (goal.needCar && !P.inCar && goal.r ? ((ownCar || car) ? '🚗 Primero subite a tu auto (el celeste en el mapa) o robá uno' : '🚗 Conseguí un auto: robá uno de la calle') : goal.text) : activeMission ? `${activeMission.ic} ${activeMission.title}` : (S.m < STORY.length ? (nx.need && S.money < nx.need ? `Juntá $${fmt(nx.need)} para «${nx.title}» · te faltan $${fmt(nx.need - S.money)}: picadas 🏁 · encargos 📦 · peleas 🥊` : `Misión: ${nx.ic} ${nx.title} · andá al ★ amarillo y tocá ▶`) : 'Recorré la ciudad: picadas 🏁, encargos 📦 y peleas 🥊'); if (inside) ob = `🏪 ${inside.f.name} · acercate al mostrador`; if (race) ob = race.hudTxt; $('obj').innerHTML = ob;
    if (goal) { const tg = carMark ? (ownCar || car) : goal, d = hyp(tg.x - cur().x, tg.z - cur().z); $('odist').textContent = Math.round(d) + ' m' } else $('odist').textContent = '' }

  // ---------- marcadores de lugares (misiones y actividades) ----------
  let markers = []; const markMeshes = [];
  function refreshMarkers() { markMeshes.forEach(m => scene.remove(m)); markMeshes.length = 0; markers = [];
    const add = (x, z, col, ic, label, fn, o = {}) => { markers.push({ x, z, col: '#' + new T.Color(col).getHexString(), ic, fn, r: o.r || 8, foot: o.foot, label, need: o.need }); const m = W.marker(x, z, col, `${ic} ${label}${o.need && S.money < o.need ? ` ($${fmt(o.need)})` : ''}`); markMeshes.push(m) };
    if (!activeMission && S.m < STORY.length) { const st = STORY[S.m], at = st.at(); add(at[0], at[1], 0xffd23f, st.ic, st.title, () => runMission(S.m), { need: st.need }); markers[0].story = true }
    if (S.m >= 2) add(...P_.taller, 0x5fff8a, '🔧', 'Taller', () => tallerShop());
    add(...P_.conce, 0x9ad0ff, '🚗', 'Autos', () => dealer());
    add(...P_.inmo, 0xc070ff, '🏠', 'Casas', () => houses());
    if (S.m >= 2) for (const k of ['fsur', 'fcen', 'flom']) { const r = D.RACES[k], [i, j] = r.at; add(i * CELL + 0, j * CELL + 14, 0xff9a2a, '🏁', r.n, () => freeRace(k)) }
    if (S.m > 3) add(...P_.bar, 0x4ff0ff, '📦', 'Encargos', () => freeDelivery());
    if (S.m > 4) add(...P_.galpon, 0xff5a5a, '🥊', 'Peleas', () => fightMenu());
    for (const [x, z] of CITY.gas) add(x, z, 0x5ab0ff, '⛽', 'Nafta', () => gasStation(), { r: 12 });
    const near = (name, fx, fz) => { let best = null, bd = 1e9; for (const f of CITY.fronts) if (f.name === name) { const d = hyp(f.x - fx, f.z - fz); if (d < bd) { bd = d; best = f } } return best };
    const ropa = near('ROPA URBANA', -135, -88), comida = near('PIZZERÍA NAPOLI', -238, 128);
    if (ropa) add(ropa.x + ropa.nx * 6, ropa.z + ropa.nz * 6, 0xff6ab0, '👕', 'Ropa', () => clothes());
    if (comida) add(comida.x + comida.nx * 6, comida.z + comida.nz * 6, 0xffa040, '🍕', 'Comida', () => food());
    const arm = near('ARMERÍA EL TIRO', 190, 198); if (arm) add(arm.x + arm.nx * 6, arm.z + arm.nz * 6, 0xc8c8a0, '🔫', 'Armería', () => armeria());
    const c = cur(); inMarker = markers.find(m => !m.story && hyp(m.x - c.x, m.z - c.z) < m.r) || null }
  let inMarker = null;
  function checkMarkers() { if (G.isBusy() || race || activeMission && !freeAct) return; const c = cur(); let hit = null; for (const m of markers) if (!hit && hyp(m.x - c.x, m.z - c.z) < m.r) hit = m;
    if (hit && hit !== inMarker) { inMarker = hit; const sp = P.inCar ? hyp(car.vx, car.vz) : 0; if (sp < 14) { if (P.inCar) { car.vx *= .1; car.vz *= .1 } hit.fn() } } if (!hit) inMarker = null }
  let freeAct = false;

  // ================= HISTORIA: ACTO 1 =================
  let activeMission = null, carMark = null;
  // ================= ACCIÓN DE LA HISTORIA: enemigos, persecuciones, caja fuerte, disco =================
  const ticks = new Set(); // funciones que corren cada frame mientras dura algo de la historia
  const foes = [];
  function foeSay(f, txt) { if (f.bub) f.g.remove(f.bub); const s = W.textSprite(txt, { color: '#fff', size: .34, bg: 'rgba(120,0,0,.7)' }); s.position.y = 2.4; f.g.add(s); f.bub = s; setTimeout(() => { if (f.bub === s) { f.g.remove(s); f.bub = null } }, 1800) }
  function spawnFoe(x, z, o = {}) { const g = VM.person({ shirt: o.shirt || 0x15151a, pants: 0x101012, skin: pick([0xe0b090, 0xc08a60, 0x8a5a3a]), hair: 0x111111, shoes: 0x111111 }); g.position.set(x, 0, z); scene.add(g);
    const f = { g, x, z, h: o.h || 0, hp: o.hp || 2, gun: !!o.gun, sight: o.sight || 15, patrol: o.patrol, pi: 0, atk: 1.2 + Math.random(), alert: !!o.alert, dmg: o.dmg || 7, down: false };
    if (o.gun) { const gm = new T.Mesh(new T.BoxGeometry(.08, .14, .34), new T.MeshLambertMaterial({ color: 0x111111 })); gm.position.set(0, -.38, .12); g.userData.hand.add(gm) } foes.push(f); return f }
  function clearFoes() { for (const f of foes) scene.remove(f.g); foes.length = 0 }
  const foesLeft = () => foes.filter(f => !f.down).length;
  function hitFoe(f, dmg) { f.hp -= dmg; f.alert = true; sfx.hit(); W.puff(f.x, 1.2, f.z, 0xffffff, 3, 2, .3, .4); if (f.hp <= 0 && !f.down) { f.down = true; if (f.bub) f.g.remove(f.bub); trick('💥 ¡AL PISO!', foesLeft() ? `Quedan ${foesLeft()}` : '¡Limpio!'); G.skill('fuerza', 2) } else foeSay(f, pick(['¡Ay!', '¡Te voy a matar!', '¡Agárrenlo!'])) }
  function updFoes(dt) { for (const f of foes) { if (f.down) { f.g.rotation.x += (-Math.PI / 2 - f.g.rotation.x) * Math.min(1, dt * 8); f.g.position.y = .28; continue }
      const dx = P.x - f.x, dz = P.z - f.z, d = hyp(dx, dz), sight = S.disguise && !f.alert ? 5 : f.sight;
      if (!f.alert && !P.inCar && d < sight) { f.alert = true; foeSay(f, pick(['¡Eh! ¡Vos!', '¡Alto ahí!', '¡Intruso!', '¡Lo encontré!'])); for (const o of foes) if (!o.alert && hyp(o.x - f.x, o.z - f.z) < 22) o.alert = true }
      let sp = 0, ex = null;
      if (f.alert && !P.inCar) { f.h = Math.atan2(dx, dz); const range = f.gun ? 13 : 1.4; if (d > range) sp = f.gun ? 2.4 : 4.6; f.atk -= dt;
        if (d <= range + .4 && f.atk <= 0) { f.atk = f.gun ? 1.5 : 1.25; if (f.gun) { tracer(f.x + Math.sin(f.h) * .6, 1.45, f.z + Math.cos(f.h) * .6, P.x, 1.2, P.z); tone(180, .1, 'square', .14, -80); if (Math.random() < .5) { G.hurt(f.dmg, 'Te dieron un tiro'); shake = .25 } } else { G.hurt(f.dmg, 'Te dieron una paliza'); sfx.hit(); shake = .25 } }
        ex = f.gun ? 'aim' : f.atk > .95 ? (f.atk - .95) / .3 : null }
      else if (f.patrol) { const t = f.patrol[f.pi], tx = t[0] - f.x, tz = t[1] - f.z; if (hyp(tx, tz) < 1) f.pi = (f.pi + 1) % f.patrol.length; else { f.h = Math.atan2(tx, tz); sp = 1.4 } }
      if (sp) { const c = W.collide(f.x + Math.sin(f.h) * sp * dt, f.z + Math.cos(f.h) * sp * dt, .4); f.x = c.x; f.z = c.z }
      f.g.position.set(f.x, 0, f.z); f.g.rotation.y = f.h; f.g.userData.anim(dt, sp, ex) } }
  // pegarle o dispararle a un enemigo (lo usa G.attack antes que a la gente común)
  function attackFoes(pistol, reach) { const fx = Math.sin(P.h), fz = Math.cos(P.h); let best = null, bs = pistol ? .86 - S.sk.punteria * .0015 : .2, bd = reach;
    for (const f of foes) { if (f.down) continue; const dx = f.x - P.x, dz = f.z - P.z, d = hyp(dx, dz); if (d > bd || d < .3) continue; const dot = (dx * fx + dz * fz) / d; if (pistol ? dot > bs : dot > bs) { if (pistol) bs = dot; else bd = d; best = f } }
    if (!best) return false; if (pistol) { tracer(P.x + fx * .6, 1.45, P.z + fz * .6, best.x, 1.2, best.z); hitFoe(best, 2) } else { const f = best; P.h = Math.atan2(f.x - P.x, f.z - P.z); setTimeout(() => hitFoe(f, S.wpn === 'bate' ? 2 : 1 + (S.sk.fuerza >= 50 ? 1 : 0)), 120) } return true }
  function fightFoes(txt) { return new Promise((ok, no) => { const f = () => { if (!goal) goal = { x: P.x, z: P.z, r: 0, text: '' }; goal.text = `${txt} · quedan ${foesLeft()}`; const a = foes.find(o => !o.down); if (a) { goal.x = a.x; goal.z = a.z } if (!foesLeft()) { ticks.delete(f); failCur = null; goal = null; ok() } }; ticks.add(f); failCur = () => { ticks.delete(f); clearFoes(); no('lose') } }) }

  // autos que te persiguen (seguridad, matones)
  const hunters = [];
  function spawnHunter(x, z, o = {}) { const g = W.carMesh(o.type || 'suv', o.col || 0x0c0c10); scene.add(g); const h = { g, x, z, h: 0, v: 0, hit: 0 }; hunters.push(h); return h }
  function clearHunters() { for (const h of hunters) scene.remove(h.g); hunters.length = 0 }
  function updHunters(dt) { if (!hunters.length) return; const p = cur(), st = car ? stats(car.id) : { vmax: 30 };
    for (const c of hunters) { const tx = p.x + (P.inCar && car ? car.vx * .5 : 0), tz = p.z + (P.inCar && car ? car.vz * .5 : 0), d = hyp(tx - c.x, tz - c.z); c.h += clamp(angDiff(c.h, Math.atan2(tx - c.x, tz - c.z)), -dt * 2.4, dt * 2.4);
      const top = Math.min(st.vmax * .86, 52); c.v += ((d > 7 ? top : 5) - c.v) * dt * 1.1; const col = W.collide(c.x + Math.sin(c.h) * c.v * dt, c.z + Math.cos(c.h) * c.v * dt, 1.8); if (col.hit) { c.v *= .5; c.h += (Math.random() - .5) * 1.4 } c.x = col.x; c.z = col.z; c.hit = Math.max(0, c.hit - dt);
      c.g.position.set(c.x, 0, c.z); c.g.rotation.y = c.h; c.g.userData.wheels && c.g.userData.wheels.forEach(w => w.w.rotation.x += c.v * dt / .36);
      if (P.inCar && car && hyp(car.x - c.x, car.z - c.z) < 3.6 && c.hit <= 0) { c.hit = 1.2; car.vx *= .55; car.vz *= .55; G.hurt(5, 'Te chocaron hasta desmayarte'); shake = .45; sfx.crash() }
      if (!P.inCar && hyp(P.x - c.x, P.z - c.z) < 2.6 && c.v > 8 && c.hit <= 0) { c.hit = 1.5; G.hurt(30, 'Te atropellaron') } } }
  function escapeHunters(n, txt, o = {}) { return new Promise((ok, no) => { const p = cur(); for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, [x, z] = W.snapRoad(clamp(p.x + Math.cos(a) * (o.d || 70), -350, 350), clamp(p.z + Math.sin(a) * (o.d || 70), -350, 350)); spawnHunter(x, z, o) }
      let far = 0; const f = dt => { const c = cur(); let near = 999, nh = null; for (const h of hunters) { const d = hyp(h.x - c.x, h.z - c.z); if (d < near) { near = d; nh = h } } far = near > (o.dist || 140) ? far + dt : Math.max(0, far - dt * 2);
        goal = { x: nh.x, z: nh.z, r: 0, text: `${txt} · ${far > 0 ? `perdiéndolos ${Math.min(100, Math.round(far / (o.secs || 6) * 100))}%` : 'alejate más'}`, ok() { } };
        if (far >= (o.secs || 6)) { ticks.delete(f); failCur = null; goal = null; clearHunters(); trick('😮‍💨 ¡LOS PERDISTE!', ''); sfx.win(); ok() } };
      ticks.add(f); failCur = () => { ticks.delete(f); clearHunters(); no('lose') } }) }

  // un auto que se escapa: chocalo hasta que pare
  function chaseCar(o) { return new Promise((ok, no) => { const g = W.carMesh(o.type || 'van', o.col || 0xf0f0f0); scene.add(g); const [x0, z0] = W.snapRoad(o.at[0], o.at[1]);
      const t = { g, x: x0, z: z0, h: 0, v: 0, hits: 0, stun: 0, node: null, prev: null, go: false }; let lost = 0; const need = o.need || 3, CELLc = 90;
      const pickNode = () => { const i = Math.round(t.x / CELLc), j = Math.round(t.z / CELLc), c = cur(), opts = [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]].filter(([a, b]) => Math.abs(a) <= 4 && Math.abs(b) <= 4 && !(t.prev && t.prev[0] === a && t.prev[1] === b));
        opts.sort((A, B) => hyp(B[0] * CELLc - c.x, B[1] * CELLc - c.z) - hyp(A[0] * CELLc - c.x, A[1] * CELLc - c.z) + (Math.random() - .5) * 120); t.prev = [i, j]; t.node = [opts[0][0] * CELLc, opts[0][1] * CELLc] };
      const f = dt => { const c = cur(), d = hyp(t.x - c.x, t.z - c.z);
        if (!t.go) { goal = { x: t.x, z: t.z, r: .001, text: `${o.text} · acercate`, ok() { } }; if (d < 45) { t.go = true; trick('🚨 ¡TE VIO!', '¡Chocalo hasta que pare!'); pickNode() } }
        else { if (!t.node || hyp(t.node[0] - t.x, t.node[1] - t.z) < 7) pickNode(); const th = Math.atan2(t.node[0] - t.x, t.node[1] - t.z), turn = Math.abs(angDiff(t.h, th));
          t.h += clamp(angDiff(t.h, th), -dt * 2.8, dt * 2.8); const rub = d > 90 ? .72 : d > 50 ? .9 : 1.04, top = (turn > .5 ? 13 : o.top || 28) * rub * (t.stun > 0 ? .35 : 1) * (1 - t.hits * .08);
          t.v += (top - t.v) * dt * 1.6; const col = W.collide(t.x + Math.sin(t.h) * t.v * dt, t.z + Math.cos(t.h) * t.v * dt, 1.6); if (col.hit) t.v *= .6; t.x = col.x; t.z = col.z; t.stun = Math.max(0, t.stun - dt);
          if (P.inCar && car && d < 4.3 && t.stun <= 0) { t.hits++; t.stun = 1.4; t.v *= .3; car.vx *= .7; car.vz *= .7; sfx.crash(); shake = .5; W.puff(t.x, 1, t.z, 0xffd050, 6, 3, .4, .5); trick(`💥 ¡LE DISTE! ${t.hits}/${need}`, t.hits < need ? 'Otra vez' : '¡Se clavó!');
            if (t.hits >= need) { ticks.delete(f); failCur = null; goal = null; t.v = 0; W.puff(t.x, 1.4, t.z, 0x333333, 10, 2, 1.5, 1); ok(t); return } }
          lost = d > 230 ? lost + dt : 0; if (lost > 5) { ticks.delete(f); scene.remove(g); goal = null; big('💨 Se escapó', '', '#ff5a5a'); sfx.bad(); no('lose'); return }
          goal = { x: t.x, z: t.z, r: .001, text: `${o.text} · 💥 ${t.hits}/${need}${d > 120 ? ' · ¡se te escapa!' : ''}`, ok() { } } }
        g.position.set(t.x, 0, t.z); g.rotation.y = t.h; g.userData.wheels && g.userData.wheels.forEach(w => w.w.rotation.x += t.v * dt / .36) };
      ticks.add(f); t.remove = () => scene.remove(g); failCur = () => { ticks.delete(f); scene.remove(g); no('lose') } }) }

  // quedarse en un punto unos segundos (fotos, vigilar)
  function holdSpot(x, z, txt, secs = 2.5) { return new Promise(ok => { const mk = W.marker(x, z, 0x5ac8ff, '📸'); let t = 0; const f = dt => { const d = hyp(P.x - x, P.z - z); goal = { x, z, r: .001, text: txt, ok() { } };
      if (d < 4 && !P.inCar) { t += dt; $('trick').innerHTML = `<b>📸 SACANDO FOTO</b>${Math.min(100, Math.round(t / secs * 100))}%`; $('trick').className = 'on' } else t = Math.max(0, t - dt);
      if (t >= secs) { ticks.delete(f); scene.remove(mk); goal = null; $('fade').className = 'on'; tone(2400, .05, 'square', .08); setTimeout(() => $('fade').className = '', 90); trick('📸 ¡FOTO!', ''); ok() } }; ticks.add(f) }) }
  function loseCops() { return new Promise((ok, no) => { const f = () => { if (!goal || goal.cops) goal = { x: cur().x, z: cur().z, r: 0, text: `🚨 Perdé a la policía (${'★'.repeat(S.stars)})`, cops: 1, ok() { } }; if (!S.stars) { ticks.delete(f); failCur = null; goal = null; ok() } }; ticks.add(f); failCur = () => { ticks.delete(f); no('lose') } }) }

  // caja fuerte: tocá cuando la aguja está en lo verde, 3 veces
  function crackSafe() { return new Promise(ok => { let stage = 0, pos = 0, dir = 1, zone = rnd(.25, .7), alive = true, misses = 0;
      panel('🔐 Caja fuerte', `<p class="mut">Tocá <b>ABRIR</b> cuando la aguja esté en lo verde. Necesitás 3.</p><div style="position:relative;height:40px;border-radius:10px;background:#1a1a22;overflow:hidden;margin:12px 0;border:2px solid #555"><i id="szone" style="position:absolute;top:0;bottom:0;background:linear-gradient(#5fff8a,#2aa050)"></i><b id="sneedle" style="position:absolute;top:-3px;bottom:-3px;width:5px;background:#fff;box-shadow:0 0 10px #fff"></b></div><div id="spips" style="text-align:center;font-size:26px;letter-spacing:8px">○○○</div><button class="big" id="sbtn" style="background:#ffd23f;color:#000;font-size:20px">ABRIR</button>`);
      $('px').style.display = 'none'; const w = () => .2 - stage * .045;
      const draw = () => { $('szone').style.left = zone * 100 + '%'; $('szone').style.width = w() * 100 + '%'; $('spips').textContent = '●'.repeat(stage) + '○'.repeat(3 - stage) };
      draw(); let last = performance.now(); const anim = now => { if (!alive) return; const dt = Math.min(.05, (now - last) / 1000); last = now; pos += dir * dt * (.7 + stage * .35); if (pos > 1) { pos = 1; dir = -1 } if (pos < 0) { pos = 0; dir = 1 } $('sneedle').style.left = `calc(${pos * 100}% - 2px)`; requestAnimationFrame(anim) }; requestAnimationFrame(anim);
      $('sbtn').addEventListener('touchstart', e => { e.preventDefault(); press() }, { passive: false }); $('sbtn').onclick = press;
      function press() { if (pos >= zone && pos <= zone + w()) { stage++; tone(600 + stage * 300, .12, 'square', .1); shake = .1; if (stage >= 3) { alive = false; tone(1500, .3, 'sine', .12, 0, .1); $('px').style.display = ''; setTimeout(() => { G.close(); ok(misses) }, 350); return } zone = rnd(.1, .75) } else { misses++; tone(120, .25, 'sawtooth', .14); $('sbtn').style.background = '#ff5a5a'; setTimeout(() => $('sbtn').style.background = '#ffd23f', 200) } draw() } }) }

  // el contenido del disco: se insinúa, no se muestra todo
  function partyPhoto(seed) { const cv = document.createElement('canvas'); cv.width = 240; cv.height = 150; const x = cv.getContext('2d'); let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    x.fillStyle = '#120a1a'; x.fillRect(0, 0, 240, 150); for (let i = 0; i < 6; i++) { const gr = x.createRadialGradient(r() * 240, r() * 60, 2, r() * 240, r() * 60, 60); gr.addColorStop(0, ['rgba(255,80,200,.7)', 'rgba(80,160,255,.7)', 'rgba(255,200,80,.7)'][i % 3]); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 240, 150) }
    for (let i = 0; i < 7; i++) { const px = 15 + r() * 210, h = 55 + r() * 35; x.fillStyle = 'rgba(10,6,14,.9)'; x.beginPath(); x.arc(px, 150 - h - 10, 9, 0, 7); x.fill(); x.fillRect(px - 12, 150 - h, 24, h); if (r() < .5) { x.fillStyle = 'rgba(255,230,160,.8)'; x.fillRect(px + 10, 150 - h + 8, 3, 9) } }
    x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '10px monospace'; x.fillText(`IMG_${4400 + seed} · 03:1${seed % 10}`, 8, 144); return cv.toDataURL() }
  G._disk = tab => { const tabs = [['fotos', '📷 Fotos'], ['lista', '📄 Invitados'], ['audio', '🎙 Audio'], ['pagos', '💸 Pagos']]; tab = tab || 'fotos'; let body = '';
    if (tab === 'fotos') body = `<p class="mut">Carpeta "QUINTA_19". Están movidas, oscuras… pero se reconocen caras que salen en la tele.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">${[3, 7, 11, 19].map(k => `<img src="${partyPhoto(k)}" style="width:100%;border-radius:6px;filter:blur(${k % 2 ? 2.5 : 1.6}px) saturate(1.3)">`).join('')}</div>`;
    else if (tab === 'lista') body = `<p class="mut">"Invitados — no circular"</p><div class="list" style="font-family:monospace;font-size:12px">${['M. Bertolotti — Grupo Magnus (anfitrión)', 'J. Arrieta — Juzgado Federal ██', 'Sen. ██████ ███ — Comisión de Obras', 'Dr. C. Valdés — Estudio Valdés & Asoc.', 'Crio. ████ — Policía de la Ciudad', 'R. ███████ — Ministerio de ███████', '+ 14 nombres tachados con marcador'].map(n => `<div class="it" style="padding:6px">${n}</div>`).join('')}</div>`;
    else if (tab === 'audio') body = `<p class="mut">"nota_de_voz_0312.m4a" — se escucha mal, hay música de fondo.</p><button class="big" onclick="G._diskAudio()">▶ Reproducir</button><p class="say" style="font-style:italic">—…lo de la licitación ya está, el juez firma el lunes…<br>—¿Y si alguien habla?<br>—Nadie habla. Acá estamos todos adentro. Si se cae uno, nos caemos todos…</p>`;
    else body = `<p class="mut">Planilla "Horizonte_pagos.xls"</p><div class="list" style="font-family:monospace;font-size:12px">${[['Grupo Magnus → Fundación Horizonte', '$ 2.400.000'], ['Fundación Horizonte → Estudio Valdés', '$ 1.100.000'], ['Estudio Valdés → "J.A." (efectivo)', '$ 600.000'], ['Grupo Magnus → Consultora ██████', '$ 950.000'], ['"Evento quinta" — catering y seguridad', '$ 85.000']].map(([a, b]) => `<div class="it" style="padding:6px"><div style="flex:1">${a}</div><b>${b}</b></div>`).join('')}</div>`;
    panel('💽 Disco duro', `<div class="tabs">${tabs.map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" onclick="G._disk('${k}')">${n}</button>`).join('')}</div>${body}`) };
  G._diskAudio = () => { audio(); for (let i = 0; i < 26; i++) tone(rnd(90, 240), .18, 'sawtooth', .05, rnd(-40, 40), i * .16) };

  // fin del juego: créditos
  function credits(title, sub) { return new Promise(ok => { const c = $('card'); c.innerHTML = `<small>VIDA RÁPIDA</small><b>${title}</b><span>${sub}</span>`; c.className = 'on'; sfx.win(); setTimeout(() => { c.className = '';
      const r = document.createElement('div'); r.id = 'roll'; r.innerHTML = `<div><b style="font-size:34px">VIDA RÁPIDA</b><br><br>Idea y dirección<br><b>casaisignacio19-ops</b><br><br>Programación, ciudad, autos, música y voces<br><b>Claude</b><br><br>Con<br><b>El Tano · Rulo · El Ruso · Pibe Nafta · Toro Medina<br>Lucía Ferro · M. Bertolotti</b><br><br>Todos los personajes, empresas y hechos son inventados.<br><br><br><b>Gracias por jugar.</b><br><br><small>La ciudad sigue. Vos también.</small></div>`; document.body.appendChild(r);
      const end = () => { r.remove(); ok() }; r.onclick = end; setTimeout(end, 23000) }, 5500) }) }
  const STORY = [
    { id: 'intro', chap: 1, title: 'Una noche cualquiera', ic: '📱', at: () => P_.home, run: async () => {
      await talk([['narr', 'Barrio Sur. Tres de la mañana. La heladera hace ruido, el alquiler vence el viernes y en la billetera hay $250.'], ['tel', '📱 *Bzzz… bzzz…*'], ['tano', '¡Che! ¿Estás despierto? Vení al taller ya. Tengo algo para vos.'], ['yo', '¿A esta hora, Tano?'], ['tano', 'Confiá en mí. Nunca te fallé, ¿o no?']]);
      await goTo(...P_.taller, 'Caminá hasta el Taller del Tano', { label: '🔧 Taller' });
      clearGoal(); makeCar('cachila', P_.taller[0] + 2, P_.taller[1] + 7, 0); S.hasCar = true;
      await talk([['tano', '¡Ahí está! La Cachila. 1.3, cuatro puertas, una sola que cierra bien.'], ['tano', 'Le cambié el embrague y le puse un escape que suena a avión. Es tuya.'], ['yo', '¿En serio? ¿Por qué?'], ['tano', 'Porque los dos vamos a salir de este barrio. Juntos. Rulo te espera en el Puerto: tiene una picada para vos.'], ['narr', '👉 Acercate al auto y tocá 🚗 SUBIR. Acelerás con ⬆ y frenás con ⬇. Doblás con el joystick.']]);
      await goTo(...P_.rulo, 'Manejá hasta el Puerto: Rulo te espera', { label: '😎 Rulo', car: 1, r: 8 });
      clearGoal(); await talk([['rulo', '¡Llegó la estrella! Mirá esa nave… bueno, algo es.'], ['rulo', 'Escuchá: en Las Lomas un chetito dejó un coupé rojo en la calle. Alarma de juguete.'], ['rulo', 'Lo traés al taller del Tano y te llevás $800. Fácil.'], ['yo', '¿Y si me ven?'], ['rulo', 'Te van a ver. Por eso tenés que manejar rápido.']]) } },
    { id: 'robo1', title: 'Auto ajeno', ic: '🚗', at: () => P_.rulo, run: async () => {
      await talk([['rulo', 'El coupé rojo está en Las Lomas. Seguí la línea violeta.'], ['narr', '👉 Acercate al coupé y tocá 🚗 ROBAR (o SUBIR).']]);
      const [x, z] = W.snapRoad(150, -200), g = W.carMesh('coupe', 0xd01020); scene.add(g); const ab = { id: 'robado', g, x: x + 9, z, h: 0, v: 0, vx: 0, vz: 0, nitro: 0, drift: 0, steerS: 0, type: 'coupe' }; g.position.set(ab.x, 0, z); ab.spec = Object.assign({}, carSpec('kaze'), { id: 'robado', n: 'Coupé robado', type: 'coupe' }); abandoned.push(ab);
      goal = { x: ab.x, z: ab.z, r: .001, text: '🚗 Robale el coupé rojo al cheto', ok() { } }; const mk = W.marker(ab.x, ab.z, 0xff3a3a, '🚗 Coupé');
      await new Promise(ok => { const f = () => { if (car === ab && P.inCar) { ticks.delete(f); ok() } }; ticks.add(f) }); scene.remove(mk); goal = null;
      await talk([['narr', '🚨 ¡La alarma! Dos camionetas negras de seguridad privada arrancan detrás tuyo.']]);
      await escapeHunters(2, '🚙 Perdé a la seguridad privada', { d: 60, secs: 6 });
      await goTo(...P_.taller, 'Llevá el coupé al Taller del Tano', { label: '🔧 Taller', car: 1, r: 9 }); clearGoal();
      P.inCar = false; P.x = car.x + 3; P.z = car.z; scene.remove(ab.g); abandoned.splice(abandoned.indexOf(ab), 1); if (ownCar) { car = ownCar; ownCar.x = P_.taller[0] + 2; ownCar.z = P_.taller[1] + 7; ownCar.vx = ownCar.vz = 0; ownCar.g.position.set(ownCar.x, 0, ownCar.z) }
      S.money += 800; S.stats.earned += 800; save();
      await talk([['tano', '¡Pero mirá lo que trajiste! Un Kaze. En dos horas no queda ni el volante.'], ['tano', 'Tomá: $800. Y tu Cachila te la traje acá, la dejaste tirada en Lomas.'], ['rulo', 'Te dije que era fácil.']]) } },
    { id: 'taller', title: 'Mejoras en el taller', ic: '🔧', at: () => P_.taller, run: async () => {
      await talk([['tano', 'Ahora invertí esa plata en tu auto. Motor, turbo, ruedas… lo que quieras.'], ['narr', '💡 Las picadas 🏁 del mapa son opcionales: si te gustan, ganás plata extra.']]);
      freeAct = true; refreshMarkers(); await new Promise(ok => { tallerCb = ok; tallerShop() }); freeAct = false;
      await talk([['tano', 'Así me gusta. Ahora Rulo tiene otro trabajito en el Bar La Noche, en el Centro.'], ['tano', 'Bien pagado. No hagas preguntas.']]) } },
    { id: 'encargo1', chap: 2, title: 'Un paquete sin preguntas', ic: '📦', at: () => P_.bar, run: async () => {
      await talk([['rulo', 'Acá está. Esta mochila va al Galpón 9, en el Puerto. Tenés menos de 2 minutos.'], ['yo', '¿Qué hay adentro?'], ['rulo', 'Plata. Mucha. Y si la policía te para, no me conocés.']]);
      const ok = await doDelivery(P_.galpon, 150, 1500, { cops: 0, label: '📦 Galpón 9' }); if (!ok) throw 'lose';
      await talk([['narr', 'Un hombre de traje abre la mochila, cuenta en silencio y asiente. Te da un sobre: $1.500.'], ['rulo', '¿Viste? Fácil. Y esto recién empieza.']]) } },
    { id: 'pelea1', title: 'Galpón 9', ic: '🥊', at: () => P_.galpon, run: async () => {
      await talk([['tano', 'Ya que estás acá… los viernes en el Galpón 9 se pelea. Con las manos.'], ['tano', 'Hoy pelea Toro Medina. Es grandote, pero lento. Si le ganás, te hacés nombre.'], ['narr', '👊 Golpeá cuando baje la guardia. 🛡 Cubrite cuando veas el ⚠. Después de bloquear, ¡contraataque doble!']]);
      const ok = await doFight(0); if (!ok) throw 'lose';
      await talk([['toro', 'Uff… pegás como un camión, pibe.'], ['tano', '¡Ese es mi amigo!'], ['tel', '📱 Llamada del Tano… desde el taller.'], ['tano', '¡Pibe! ¡Entraron los del Ruso al taller y se llevaron toda la recaudación! ¡Vení!']]) } },
    { id: 'fama', title: 'Lo que es del Tano', ic: '🚐', at: () => P_.taller, run: async () => {
      await talk([['tano', 'Una camioneta blanca. Dos tipos del Ruso. Se llevaron $1.200 y me rompieron la vidriera.'], ['tano', 'Están dando vueltas por Barrio Sur, haciéndose los vivos.'], ['narr', '👉 Subite a un auto, alcanzá la camioneta y CHOCALA 3 veces hasta que se pare.']]);
      if (!P.inCar) await goTo(cur().x, cur().z, '', { r: 99999, car: 1 }); clearGoal();
      const t = await chaseCar({ at: [-300, 180], type: 'van', col: 0xf0f0f0, top: 27, need: 3, text: '🚐 Alcanzá la camioneta del Ruso' });
      await talk([['narr', 'La camioneta queda humeando contra un poste. Los dos tipos se bajan con las manos arriba.'], ['yo', 'La plata del Tano. Toda.'], ['narr', 'Te tiran un bolso y salen corriendo. Adentro: $1.200 y una tarjeta: "EL RUSO — Avenida".']]);
      t.remove(); S.money += 1200; S.stats.earned += 1200; save();
      await talk([['tel', '📱 Número desconocido.'], ['ruso', 'Así que vos sos el que le rompió la camioneta a mis muchachos.'], ['ruso', 'Te espero en la avenida. Vení solo. Vamos a charlar.']]) } },
    { id: 'rey', chap: 3, title: 'El Rey del Barrio Sur', ic: '👑', at: () => P_.ruso, run: async () => {
      await talk([['ruso', 'Mirá quién vino. El nene del Tano.'], ['yo', 'Vine a charlar, como dijiste.'], ['ruso', 'Yo no charlo con nadie. ¡Muchachos!'], ['narr', '👊 Botón de pelea para pegar. Si los tenés de frente, el golpe va directo.']]);
      const c = cur(); for (let k = 0; k < 3; k++) { const a = k * 2.1; spawnFoe(c.x + Math.cos(a) * 9, c.z + Math.sin(a) * 9, { alert: true, hp: 2, dmg: 6 }) }
      await fightFoes('👊 Bajá a los matones del Ruso'); clearFoes();
      await talk([['ruso', '¿Qué…? ¡Inútiles!'], ['narr', '🚗 El Ruso se sube a su muscle negro y arranca. ¡Seguilo y chocalo!']]);
      if (!P.inCar) await goTo(cur().x, cur().z, '', { r: 99999, car: 1 }); clearGoal();
      const t = await chaseCar({ at: [P_.ruso[0], P_.ruso[1] - 30], type: 'muscle', col: 0x101010, top: 31, need: 3, text: '👑 Alcanzá al Ruso' });
      await talk([['ruso', '¡Pará, pará! ¡Está bien!'], ['ruso', 'El barrio es tuyo. Pero escuchá: hay gente mucho más grande que yo arriba. Cuidate.']]); t.remove();
      S.sur = true; big('👑 ¡REY DEL BARRIO SUR!', 'Ahora el barrio te deja $250 cada 5 minutos', '#ffd23f') } },
    { id: 'final1', title: 'El trabajo grande', ic: '🌙', at: () => P_.taller, run: async () => {
      await talk([['tano', 'Mirate. Hace un mes no tenías ni para el colectivo. Hoy sos el Rey del Barrio Sur.'], ['rulo', 'Y ahora viene lo grande.'], ['rulo', 'Hay un tipo en Las Lomas. Empresario, amigo de ministros, jueces, de todos. Tiene una mansión con vista al río.'], ['tano', 'Nos pagan una fortuna por entrar y sacar algo de una caja fuerte. Un solo trabajo y nos retiramos los tres.'], ['yo', '¿Qué hay en la caja?'], ['tano', '…No sé. Pero dicen que vale millones de dólares.'], ['rulo', 'Confiá en nosotros. Como siempre.']]);
      $('card').innerHTML = '<small>VIDA RÁPIDA</small><b>FIN DEL ACTO 1</b><span>Acto 2: La Cima</span>'; $('card').className = 'on'; sfx.win(); await new Promise(r => setTimeout(r, 4200)); $('card').className = '' } },
    // ===================== ACTO 2: LA CIMA =====================
    { id: 'plan', chap: 4, title: 'El plan', ic: '🗺', at: () => P_.galpon, run: async () => {
      await talk([['tano', 'Este es el plan. El viernes Bertolotti, el de Grupo Magnus, hace una fiesta en la mansión de Las Lomas.'], ['rulo', 'Entran mozos de catering. Uno de esos mozos vas a ser vos.'], ['tano', 'Primero: un traje de mozo. En ROPA URBANA del Centro te lo tienen listo.']]);
      await goTo(...P_.ropa, 'Buscá el traje de mozo en ROPA URBANA', { label: '👔 Traje', r: 6 }); clearGoal();
      S.disguise = 1; save(); big('👔 TRAJE DE MOZO', 'Los guardias te van a ver mucho más tarde', '#ffd23f');
      await talk([['narr', 'La vendedora te pasa una bolsa sin mirarte. "Ya está pago", dice.'], ['tel', '📱 Rulo: "Ahora necesitamos un auto que no llame la atención."']]) } },
    { id: 'auto2', title: 'Algo negro y discreto', ic: '🚙', at: () => P_.parking, run: async () => {
      await talk([['rulo', 'En el estacionamiento del Centro hay una Monarca negra. Vidrios polarizados. Perfecta.'], ['rulo', 'Llevala al Galpón 9. Que no te vea la cana.']]);
      const [x, z] = P_.parking, g = W.carMesh('suv', 0x0c0c10); scene.add(g); const ab = { id: 'robado', g, x, z, h: Math.PI / 2, v: 0, vx: 0, vz: 0, nitro: 0, drift: 0, steerS: 0, type: 'suv' }; g.position.set(x, 0, z); g.rotation.y = ab.h; ab.spec = Object.assign({}, carSpec('monarca'), { id: 'robado', n: 'Monarca negra', type: 'suv' }); abandoned.push(ab);
      const mk = W.marker(x, z, 0xff3a3a, '🚙 Monarca'); goal = { x, z, r: .001, text: '🚙 Robá la Monarca negra', ok() { } };
      await new Promise(ok => { const f = () => { if (car === ab && P.inCar) { ticks.delete(f); ok() } }; ticks.add(f) }); scene.remove(mk); goal = null; G.addStar(1);
      await loseCops();
      await goTo(...P_.galpon, 'Escondé la Monarca en el Galpón 9', { label: '📦 Galpón 9', car: 1, r: 9 }); clearGoal();
      S.cars.monarca = S.cars.monarca || { up: { m: 0, t: 0, n: 0, r: 0 }, col: 0x0c0c10, fuel: 1 }; save();
      await talk([['tano', 'Linda. Después del trabajo, quedátela. Te la ganaste.'], ['narr', '🚙 ¡La Monarca SUV ya está en tu garaje!']]) } },
    { id: 'ojos', title: 'Ojos en Las Lomas', ic: '📸', at: () => P_.galpon, run: async () => {
      await talk([['rulo', 'Falta saber dónde están los guardias. Andá a la mansión y sacá 3 fotos desde afuera del muro.'], ['narr', '👉 Bajate del auto y quedate quieto en cada 📸 un momento.']]);
      const m = W.mansion; for (const g of [[m.x + 2, m.z - 22], [m.x + 26, m.z - 41], [m.x + 26, m.z + 41]]) await holdSpot(g[0], g[1], '📸 Sacá fotos de la mansión desde afuera');
      await talk([['narr', 'En las fotos: tres guardias en el jardín, uno armado. Una puerta de servicio adelante. Cámaras viejas.'], ['tano', 'Perfecto. El viernes entramos.']]) } },
    { id: 'golpe', chap: 5, title: 'La Cima', ic: '💎', at: () => P_.galpon, run: async () => {
      await talk([['tano', 'Es ahora. Rulo y yo te esperamos acá con el motor prendido. Vos entrás, abrís la caja y salís.'], ['rulo', 'Lo que sea que haya en esa caja, lo traés sin abrir. ¿Entendido?'], ['yo', 'Entendido.']]);
      await goTo(...P_.mansion, 'Andá a la mansión de Las Lomas', { label: '🏛 Mansión', r: 10 }); clearGoal();
      const m = W.mansion; spawnFoe(m.x + 18, m.z - 18, { patrol: [[m.x + 18, m.z - 18], [m.x + 18, m.z + 18]] }); spawnFoe(m.x + 30, m.z + 22, { patrol: [[m.x + 30, m.z + 22], [m.x + 50, m.z + 22]] }); spawnFoe(m.x + 28, m.z - 24, { gun: 1, hp: 3, patrol: [[m.x + 28, m.z - 24], [m.x + 50, m.z - 24]] });
      await talk([['narr', S.disguise ? '👔 Con el traje de mozo los guardias tardan en darse cuenta. Caminá tranquilo hasta la puerta.' : 'Hay guardias en el jardín. Si te ven, vas a tener que pelear.']]);
      await goTo(...m.door, 'Entrá a la mansión por la puerta principal', { label: '🚪 Puerta', r: 3 }); clearGoal(); clearFoes();
      await new Promise(r => fade(() => { mansionIn = true; P.inCar = false; P.x = MX; P.z = MZ + 7; P.h = Math.PI; camYaw = 0; snapCam = true; r() }));
      spawnFoe(MX - 6, MZ - 2, { alert: 1, hp: 3, dmg: 8 }); spawnFoe(MX + 7, MZ - 5, { alert: 1, gun: 1, hp: 3 });
      await talk([['narr', '¡Dos guardias en el living! Sacalos del medio.']]);
      await fightFoes('🥊 Bajá a los guardias de la mansión'); clearFoes();
      await goTo(MX, MZ - 7.5, 'Abrí la caja fuerte del escritorio', { label: '🔐 Caja', r: 2.5 }); clearGoal();
      const miss = await crackSafe();
      big('💽 ¡EL DISCO!', miss ? 'Sonó la alarma' : 'Ni un ruido', '#c06aff'); S.disk = 1; save();
      await talk([['narr', 'Adentro no hay plata ni joyas. Solo un disco duro negro con una etiqueta: "QUINTA 19 — NO COPIAR".'], ['yo', '¿Esto vale millones?'], ['narr', '🚨 Se escuchan sirenas. Alguien llamó a la policía.']]);
      await new Promise(r => fade(() => { mansionIn = false; P.x = m.door[0] - 8; P.z = m.door[1]; snapCam = true; r() }));
      { const [rx, rz] = W.snapRoad(m.x - 6, m.z + 10); if (S.cars.monarca) { makeCar('monarca', rx, rz, 0); S.car = 'monarca' } else if (ownCar) { ownCar.x = rx; ownCar.z = rz; ownCar.vx = ownCar.vz = 0; ownCar.g.position.set(rx, 0, rz); car = ownCar } }
      await talk([['narr', '🚙 La Monarca te espera en la calle, al lado del portón. ¡Corré, subite y perdé a la policía!']]);
      G.addStar(3); await loseCops();
      await goTo(...P_.galpon, 'Llevá el disco al Galpón 9', { label: '📦 Galpón 9', r: 9 }); clearGoal();
      $('card').innerHTML = '<small>VIDA RÁPIDA</small><b>FIN DEL ACTO 2</b><span>Acto 3: Vida Rápida</span>'; $('card').className = 'on'; sfx.win(); await new Promise(r => setTimeout(r, 4200)); $('card').className = '' } },
    // ===================== ACTO 3: VIDA RÁPIDA =====================
    { id: 'traicion', chap: 6, title: 'Socios', ic: '🗡', at: () => P_.galpon, run: async () => {
      await talk([['tano', '¿Lo tenés?'], ['yo', 'Acá está. ¿Qué es esto, Tano? No había plata. Solo un disco.'], ['narr', 'Rulo no te mira. Detrás de él, del fondo del galpón, salen tres hombres de traje.'], ['rulo', 'Perdoname, hermano. Bertolotti paga el triple si le devolvemos el disco… y a vos con él.'], ['tano', 'Yo no quería, pibe. Te lo juro. Pero es mucha plata.'], ['yo', '¿Vos también, Tano?'], ['rulo', 'La cana ya viene en camino. Dale el disco y no te pasa nada.'], ['narr', '🏃 Agarrás el disco y salís corriendo. Te tiran. Las sirenas llegan desde todos lados.']]);
      const c = cur(); for (let k = 0; k < 3; k++) spawnFoe(c.x + 6 + k * 2, c.z - 4 + k * 3, { alert: 1, gun: 1, hp: 2, dmg: 5 });
      G.addStar(5); setTimeout(clearFoes, 14000);
      await loseCops(); clearFoes();
      await goTo(...P_.hotel, 'Escondete en el Hotel Paraíso (Puerto)', { label: '🏨 Hotel Paraíso', r: 8 }); clearGoal();
      await talk([['narr', 'Pieza 14. Cortina cerrada. El ventilador hace ruido. No te buscó nadie… todavía.']]) } },
    { id: 'disco', title: 'Lo que hay en el disco', ic: '💽', at: () => P_.hotel, run: async () => {
      await talk([['narr', 'Enchufás el disco en una notebook vieja del hotel.']]);
      await new Promise(r => { G._disk('fotos'); panelClose = r });
      await talk([['yo', 'Jueces. Senadores. Policías. Todos en la misma fiesta, todos cobrando de Magnus.'], ['tel', '📱 Mensaje de un número privado.'], ['narr', '✉️ "Soy M. Bertolotti. Ese disco es mío. Te pago $2.000.000 por él. Plaza Central, mañana. Venís solo."'], ['tel', '📱 Otro mensaje.'], ['narr', '✉️ "Me llamo Lucía Ferro, soy periodista. Sé lo que tenés. Si me lo traés al diario, sale en la tapa y nadie te puede tocar."'], ['yo', 'Y el Tano y Rulo… siguen sueltos.']]);
      G.msg('tel', 'Bertolotti: $2.000.000 por el disco. Plaza Central.'); G.msg('tel', 'Lucía Ferro (periodista): traelo al diario.') } },
    { id: 'final', chap: 7, title: 'Vida Rápida', ic: '🏁', at: () => P_.hotel, run: async () => {
      const pickEnd = await new Promise(r => { panel('🏁 ¿Qué hacés con el disco?', `<p class="say">Es la última decisión. No hay vuelta atrás.</p><div class="list">
        <button class="big" onclick="G._end='verdad';G.close()">📰 La verdad<br><small>Llevárselo a Lucía al diario. Los hombres de Magnus te van a perseguir.</small></button>
        <button class="big" onclick="G._end='plata';G.close()">💰 La plata<br><small>Vendérselo a Bertolotti por $2.000.000.</small></button>
        <button class="big" onclick="G._end='cuentas';G.close()">🗡 Ajuste de cuentas<br><small>Ir a buscar al Tano y a Rulo antes que nada.</small></button></div>`); $('px').style.display = 'none'; G._end = null; panelClose = () => { $('px').style.display = ''; r(G._end || 'verdad') } });
      S.ending = pickEnd; save();
      if (pickEnd === 'verdad') {
        await talk([['narr', 'Apenas salís del hotel, tres camionetas negras doblan la esquina.']]);
        await escapeHunters(3, '🚙 Perdé a los hombres de Magnus', { d: 70, secs: 8 });
        await goTo(...P_.diario, 'Llevá el disco al Diario La Ciudad', { label: '📰 Diario', r: 8 }); clearGoal();
        await talk([['lucia', 'Llegaste. Dámelo… Dios mío. Esto es todo.'], ['lucia', 'Mañana sale en la tapa. Después de esto no te pueden tocar: si te pasa algo, todos saben por qué.'], ['narr', 'Una semana después: Bertolotti preso. Tres jueces renunciaron. El Tano y Rulo, prófugos.'], ['narr', 'Vos volviste a Barrio Sur. Sin millones. Pero durmiendo tranquilo.']]);
        S.money += 50000; await credits('FINAL: LA VERDAD', 'Recompensa del diario: $50.000') }
      else if (pickEnd === 'plata') {
        await goTo(...P_.plaza, 'Andá a la Plaza Central', { label: '💰 Bertolotti', r: 8 }); clearGoal();
        await talk([['narr', 'Un auto blanco. Bertolotti baja la ventanilla. No se saca los anteojos.'], ['ruso', '…'], ['narr', 'Un hombre te da un bolso. $2.000.000. Vos le das el disco.'], ['narr', 'Bertolotti sonríe: "Bienvenido a la cima, pibe. Acá arriba se respira distinto."'], ['narr', 'Esa noche te comprás el auto más caro de la ciudad. Pero cada vez que una camioneta negra pasa despacio, te quedás quieto.']]);
        S.money += 2000000; S.stats.earned += 2000000; await credits('FINAL: LA PLATA', '+$2.000.000 · rico, pero nunca libre') }
      else {
        await goTo(...P_.taller, 'Andá al Taller del Tano', { label: '🗡 Taller', r: 9 }); clearGoal();
        await talk([['rulo', '¡¿Vos acá?! ¡Muchachos!']]);
        const c = cur(); for (let k = 0; k < 4; k++) spawnFoe(c.x + Math.cos(k * 1.6) * 9, c.z + Math.sin(k * 1.6) * 9, { alert: 1, hp: 2, gun: k === 3, dmg: 6 });
        await fightFoes('🗡 Bajá a los matones de Rulo'); clearFoes();
        await talk([['narr', 'Rulo se sube a su auto y escapa. ¡Que no se vaya!']]);
        if (!P.inCar) await goTo(cur().x, cur().z, '', { r: 99999, car: 1 }); clearGoal();
        const t = await chaseCar({ at: [P_.taller[0], P_.taller[1] + 40], type: 'coupe', col: 0xffd23f, top: 33, need: 3, text: '🗡 Alcanzá a Rulo' }); t.remove();
        await talk([['rulo', '¡Pará! ¡Fue idea del Tano! ¡Yo solo quería salir del barrio, como vos!'], ['tano', '(llega corriendo) Basta. Fue idea mía. Hacé lo que tengas que hacer.'], ['yo', 'Lo que voy a hacer es esto: el disco se queda conmigo. Si a mí me pasa algo, sale en todos los diarios.'], ['yo', 'Y ustedes dos se van de mi barrio. Hoy.'], ['narr', 'Nadie te volvió a traicionar. Nadie se animaba. El Rey del Barrio Sur ahora tenía el seguro más caro de la ciudad.']]);
        S.money += 250000; await credits('FINAL: AJUSTE DE CUENTAS', 'El disco es tu seguro · +$250.000') }
      big('🌃 LA CIUDAD SIGUE', 'Seguí jugando: autos, casas, trabajos, picadas', '#ffd23f') } }
  ];
  G._retry = i => { G.close(); const st = STORY[i], [mx, mz] = st.at(); fade(() => { if (car && S.hasCar) { const [rx, rz] = W.snapRoad(mx, mz); car.x = rx; car.z = rz; car.vx = car.vz = 0; car.g.position.set(rx, 0, rz); P.inCar = true } else { P.x = mx; P.z = mz; P.inCar = false } snapCam = true }); setTimeout(() => runMission(i), 700) };
  async function runMission(i) { if (activeMission) return; const st = STORY[i]; if (st.need && S.money < st.need) return; activeMission = st; refreshMarkers(); let ok = true;
    if (st.chap && (S.chap || 0) < st.chap) { await chapterIntro(st.chap); S.chap = st.chap; save() }
    try { await activeMission.run() } catch (e) { ok = false; clearGoal(); if (e === 'lose') setTimeout(() => panel('❌ Misión fallida', `<p class="say">${st.ic} ${st.title}</p><p class="mut">No pasa nada: podés volver a intentarlo ya mismo desde el principio de la misión.</p><button class="big" style="background:#ffd23f;color:#000" onclick="G._retry(${i})">🔁 Reintentar ahora</button><button class="big" onclick="G.close()">Más tarde (el ★ amarillo te espera)</button>`), 2600) }
    if (ok) { S.m = i + 1; if (i > 0) big('✅ MISIÓN CUMPLIDA', activeMission.title, '#5fd16a'); sfx.win() } activeMission = null; clearGoal(); refreshMarkers(); save() }

  // ---------- picadas ----------
  let race = null, raceCount = 0;
  function doRace(id, bet, rivalName, story) { return new Promise(ok => { const R = D.RACES[id], pts = R.route.map(([i, j]) => [i * CELL, j * CELL]);
      if (!car) { toast('Necesitás un auto'); return ok(false) } if (S.money < bet) { toast(`Necesitás $${fmt(bet)} para apostar`, '#ff9a5a'); return ok(false) } if (!P.inCar) { P.inCar = true }
      S.money -= bet; S.stats.races++;
      // largada: un poco antes del primer punto, mirando al segundo
      const [ax, az] = pts[0], [bx, bz] = pts[1], h = Math.atan2(bx - ax, bz - az), len = hyp(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
      car.x = ax + ux * 12 - uz * 4.5; car.z = az + uz * 12 + ux * 4.5; car.h = h; car.vx = car.vz = car.v = 0;
      const st = stats(car.id), aiG = W.carMesh(({ hatch: 'sedan', sedan: 'coupe' })[carSpec(car.id).type] || carSpec(car.id).type, 0xff6a1a); scene.add(aiG);
      const sk = Math.min(1.02, R.skill + (bet >= 5000 ? .06 : bet >= 1000 ? .03 : 0)); const ai = { g: aiG, x: ax + ux * 12 + uz * 4.5, z: az + uz * 12 - ux * 4.5, h, v: 0, cp: 1, done: false, top: st.vmax * sk, acc: st.acc / st.mass * sk * .85, cornerV: 13 + st.grip * .7 * sk };
      const gates = pts.slice(1).map((p, k) => { const q = pts[k], hh = Math.atan2(p[0] - q[0], p[1] - q[1]); return W.gate(p[0], p[1], hh, k === pts.length - 2 ? 0xffffff : 0xff9a2a) });
      race = { id, story, pts, cp: 1, ai: [ai], gates, bet, t: 0, name: rivalName, copsDone: !R.cops, hudTxt: '', ok, lap: 0 };
      raceCount = 3.5; camYaw = 0; snapCam = true; failCur = () => { if (race) endRace(false) } }) }
  function updateRace(dt) { const r = race; if (!r) return;
    if (raceCount > 0) { const before = Math.ceil(raceCount); raceCount -= dt; const now = Math.ceil(raceCount); if (now !== before || raceCount <= 0) { if (raceCount > 0 && now <= 3) { big(String(now), '', '#ffd23f'); tone(440, .2, 'square', .15) } else if (raceCount <= 0) { big('¡YA!', '', '#5fd16a'); tone(880, .4, 'square', .18) } } r.hudTxt = `🏁 ${D.RACES[r.id].n} · vs ${r.name} · apuesta $${fmt(r.bet)}`; return }
    r.t += dt; const n = r.pts.length - 1;
    // jugador
    let tp = r.pts[r.cp]; if (hyp(car.x - tp[0], car.z - tp[1]) < 15) { r.gates[r.cp - 1].visible = false; r.cp++; sfx.click(); trick('✔ PUNTO ' + (r.cp - 1) + '/' + n, ''); if (r.cp > n) return endRace(true); tp = r.pts[r.cp] }
    // rival
    for (const a of r.ai) { if (a.done) continue; const t = r.pts[a.cp], d = hyp(t[0] - a.x, t[1] - a.z), th = Math.atan2(t[0] - a.x, t[1] - a.z);
      const nxt = r.pts[a.cp + 1], corner = nxt ? Math.abs(angDiff(th, Math.atan2(nxt[0] - t[0], nxt[1] - t[1]))) : 0, brakeD = corner > .6 ? Math.max(0, (a.v * a.v - a.cornerV * a.cornerV) / 40) + 8 : 0, slow = d < brakeD ? a.cornerV / a.top : 1;
      const myProg = r.cp * 1000 - hyp(car.x - tp[0], car.z - tp[1]), aiProg = a.cp * 1000 - d, gap = aiProg - myProg, rubber = gap > 40 ? .82 : gap < -60 ? 1.08 : 1; let jam = 1; for (const tc of W.traffic) { const dx = tc.x - a.x, dz = tc.z - a.z, dd = hyp(dx, dz); if (dd < 10 && (dx * Math.sin(a.h) + dz * Math.cos(a.h)) > 0) jam = .45 }
      const want = a.top * slow * rubber * jam; if (want > a.v) { const rr = a.v / (a.top * rubber); a.v += Math.min(want - a.v, a.acc * Math.max(.05, 1 - rr * rr) * dt * 1.25) } else a.v = Math.max(want, a.v - 26 * dt); a.h += clamp(angDiff(a.h, th), -dt * 3, dt * 3); a.x += Math.sin(a.h) * a.v * dt; a.z += Math.cos(a.h) * a.v * dt;
      const dd = hyp(car.x - a.x, car.z - a.z); if (dd < 3.3) { const nx = (car.x - a.x) / dd, nz = (car.z - a.z) / dd; car.x = a.x + nx * 3.3; car.z = a.z + nz * 3.3; car.vx += nx * 2; car.vz += nz * 2 }
      if (d < 7) { a.cp++; if (a.cp > n) { a.done = true; return endRace(false) } } a.g.position.set(a.x, 0, a.z); a.g.rotation.y = a.h; a.g.userData.wheels.forEach(w => w.w.rotation.x += a.v * dt / .36) }
    // la policía cae a la picada
    if (!r.copsDone && r.cp >= Math.floor(n / 2)) { r.copsDone = true; G.addStar(1); toast('🚨 ¡Llegó la policía a la picada! Ganá igual y perdelos después', '#ff5a5a') }
    const a = r.ai[0], pos = (a.cp > r.cp || (a.cp === r.cp && hyp(r.pts[a.cp][0] - a.x, r.pts[a.cp][1] - a.z) < hyp(tp[0] - car.x, tp[1] - car.z))) ? 2 : 1;
    r.hudTxt = `🏁 ${pos}° de 2 · punto ${r.cp}/${n} · ${Math.floor(r.t / 60)}:${String(Math.floor(r.t % 60)).padStart(2, '0')}`;
    if (r.markCp !== r.cp) { r.markCp = r.cp; if (goalMark) scene.remove(goalMark); goalMark = W.marker(tp[0], tp[1], 0xff9a2a); goal = { x: tp[0], z: tp[1], r: 0, text: '', ok: () => { } } } }
  function endRace(won) { const r = race; race = null; failCur = null; r.gates.forEach(g => scene.remove(g)); r.ai.forEach(a => scene.remove(a.g)); clearGoal();
    if (won) { const prize = r.bet * 2; S.money += prize; S.stats.wins++; S.stats.earned += r.bet; S.rep += 1; big('🏆 ¡GANASTE!', `+$${fmt(prize)}`, '#5fd16a'); sfx.win() } else if (r.story) { S.money += r.bet; big('😤 Perdiste', 'Tranqui: en la historia no perdés la apuesta', '#ff5a5a'); sfx.bad() } else { big('😤 Perdiste', `Se llevó tus $${fmt(r.bet)}`, '#ff5a5a'); sfx.bad() } save(); r.ok(won) }
  function freeRace(id) { const R = D.RACES[id], name = pick(D.RIVALS), bets = [100, 500, 1000, 5000, 20000].filter(b => b <= S.money);
    if (!car) return; if (!bets.length) return toast('No tenés plata para apostar', '#ff9a5a');
    panel(`🏁 ${R.n}`, `<p class="say">${name}: "¿Corremos? El que gana se lleva todo."</p><p class="mut">Cuanto más apostás, mejor maneja el rival.</p><div class="row">${bets.map(b => `<button onclick="G._fr('${id}',${b},'${name}')">$${fmt(b)}</button>`).join('')}</div>`) }
  G._fr = async (id, b, name) => { G.close(); const pv = freeAct; freeAct = true; const won = await doRace(id, b, name); freeAct = pv; if (won) S.freeWins++; refreshMarkers() };

  // ---------- encargos ----------
  function doDelivery(to, secs, pay, o = {}) { return new Promise(ok => { let t = secs, copsFired = false; const p0 = cur(), d0 = hyp(to[0] - p0.x, to[1] - p0.z);
      goTo(to[0], to[1], '', { label: o.label || '📦 Entrega', r: 7 }); const iv = setInterval(() => { if (G.isBusy()) return; t -= .25; const c = cur(), d = hyp(to[0] - c.x, to[1] - c.z);
        if (!copsFired && o.cops && d < d0 * (1 - o.cops)) { copsFired = true; G.addStar(1) }
        goal.text = `📦 Llevá el paquete · ⏱ ${Math.max(0, Math.ceil(t))} s${S.stars ? ' · <b style="color:#ff5a5a">¡Perdé a la policía antes de entregar!</b>' : ''}`;
        if (d < 7 && !S.stars) { clearInterval(iv); failCur = null; clearGoal(); S.money += pay; S.stats.deliveries++; S.stats.earned += pay; big('📦 ¡ENTREGADO!', `+$${fmt(pay)}${t > secs * .4 ? ' · ¡rápido!' : ''}`, '#5fd16a'); sfx.coin(); save(); ok(true) }
        else if (t <= 0) { clearInterval(iv); failCur = null; clearGoal(); big('⏱ Se acabó el tiempo', 'El cliente se fue', '#ff5a5a'); sfx.bad(); ok(false) } }, 250);
      failCur = () => { clearInterval(iv); clearGoal(); ok(false) } }) }
  async function freeDelivery() { const spots = [P_.galpon, P_.conce, LOC(2, -2, 's'), LOC(-4, 3, 'e'), LOC(3, 0, 'w'), LOC(-3, -4, 's'), LOC(0, 2, 'n')], to = pick(spots), d = hyp(to[0] - cur().x, to[1] - cur().z), secs = Math.round(d / 9 + 25), pay = Math.round(300 + d * 3 + S.rep * 40);
    panel('📦 Encargos', `<p class="say">Mozo: "Hay un paquete para llevar. ${Math.round(d)} metros, ${secs} segundos. Paga $${fmt(pay)}."</p><button class="big" onclick="G._fd(${to[0]},${to[1]},${secs},${pay})">Lo llevo</button>`) }
  G._fd = async (x, z, s, p) => { G.close(); const pv = freeAct; freeAct = true; await doDelivery([x, z], s, p, { cops: Math.random() < .3 ? .5 : 0 }); freeAct = pv; failCur = null; refreshMarkers() };

  // ---------- peleas clandestinas ----------
  let fightOn = null;
  function doFight(idx) { return new Promise(ok => { const F = D.FIGHTERS[idx]; if (S.money < F.bet) { toast(`Necesitás $${fmt(F.bet)} para apostar`, '#ff9a5a'); return ok(false) } S.money -= F.bet;
      const fed = S.fed > Date.now(); fightOn = { F, hp: fed ? 130 : 100, hpMax: fed ? 130 : 100, ehp: F.hp, st: 'idle', t: rnd(.8, 1.4), guard: false, block: 0, open: 0, cd: 0, ok };
      $('fight').innerHTML = `<div class="fh"><div><b>Vos</b><div class="bar"><i id="php"></i></div></div><div class="vs">VS</div><div><b>${F.n}</b><div class="bar e"><i id="ehp"></i></div></div></div>
        <div class="ring"><div class="f me" id="fme">🧍</div><div class="f en" id="fen">${F.ic}</div><div id="fwarn">⚠</div><div id="fmsg"></div></div>
        <div class="fb"><button id="fBlk">🛡 Cubrirse</button><button id="fHit">👊 Golpe</button></div>`;
      $('fight').className = 'on'; const tap = (id, fn) => { const b = $(id); b.addEventListener('touchstart', e => { e.preventDefault(); fn() }, { passive: false }); b.addEventListener('mousedown', fn) };
      tap('fHit', () => fightAct('hit')); tap('fBlk', () => fightAct('blk')); audio() }) }
  function fightAct(a) { const f = fightOn; if (!f || f.cd > 0) return;
    if (a === 'blk') { f.block = .5; f.cd = .25; $('fme').className = 'f me blk'; return }
    f.cd = .32; const dmg = Math.round((f.open > 0 ? 12 : f.guard ? 1 : 6) * (1 + S.sk.fuerza / 150)); G.skill('fuerza', .3); f.ehp -= dmg; $('fme').className = 'f me hit'; setTimeout(() => $('fme') && ($('fme').className = 'f me'), 150);
    $('fen').classList.add('hurt'); setTimeout(() => $('fen') && $('fen').classList.remove('hurt'), 150); sfx.hit(); fmsg(f.open > 0 ? '¡CONTRA! -12' : f.guard ? 'bloqueó' : '-6'); if (f.ehp <= 0) endFight(true) }
  const fmsg = t => { const e = $('fmsg'); if (!e) return; e.textContent = t; e.className = ''; void e.offsetWidth; e.className = 'on' };
  function updateFight(dt) { const f = fightOn; if (!f) return; f.cd -= dt; f.block -= dt; f.open -= dt; f.t -= dt * f.F.speed; if (f.block <= 0 && $('fme').classList.contains('blk')) $('fme').className = 'f me';
    if (f.st === 'idle') { if (f.t <= 0) { if (Math.random() < .35) { f.guard = !f.guard; f.t = rnd(.6, 1.2) } else { f.st = 'wind'; f.t = .75; $('fwarn').className = 'on' } } $('fen').classList.toggle('guard', f.guard) }
    else if (f.st === 'wind') { if (f.t <= 0) { $('fwarn').className = ''; $('fen').classList.add('atk'); setTimeout(() => $('fen') && $('fen').classList.remove('atk'), 200);
        if (f.block > 0) { fmsg('🛡 ¡BLOQUEADO! Contraataque'); f.open = 1.2; f.guard = false; tone(300, .1, 'square', .12) } else { f.hp -= f.F.dmg; shakeEl(); sfx.hit(); fmsg(`-${f.F.dmg}`); if (f.hp <= 0) return endFight(false) } f.st = 'idle'; f.t = rnd(.9, 1.6) } }
    $('php').style.width = Math.max(0, f.hp / f.hpMax * 100) + '%'; $('ehp').style.width = Math.max(0, f.ehp / f.F.hp * 100) + '%' }
  const shakeEl = () => { const e = $('fight'); e.classList.add('shk'); setTimeout(() => e.classList.remove('shk'), 250) };
  function endFight(won) { const f = fightOn; fightOn = null; $('fight').className = ''; if (won) { const prize = f.F.bet * 2; S.money += prize; S.stats.earned += f.F.bet; S.fights = Math.max(S.fights, D.FIGHTERS.indexOf(f.F) + 1); big('🥊 ¡GANASTE LA PELEA!', `+$${fmt(prize)}`, '#5fd16a'); sfx.win() } else { big('😵 Te noquearon', `Perdiste $${fmt(f.F.bet)}`, '#ff5a5a'); sfx.bad() } save(); f.ok(won) }
  function fightMenu() { panel('🥊 Galpón 9', `<p class="say">"Acá no hay reglas. El que queda parado cobra el doble de lo que apostó."</p><div class="list">${D.FIGHTERS.map((f, i) => `<div class="it"><span class="ic">${f.ic}</span><div><b>${f.n}</b><small>Apuesta $${fmt(f.bet)} · premio $${fmt(f.bet * 2)}</small></div><button ${i > S.fights || S.money < f.bet ? 'class="dis"' : ''} onclick="G._fi(${i})">${i > S.fights ? '🔒' : 'Pelear'}</button></div>`).join('')}</div>`) }
  G._fi = async i => { if (i > S.fights || S.money < D.FIGHTERS[i].bet) return toast(i > S.fights ? 'Primero ganale al anterior' : 'No te alcanza para apostar', '#ff9a5a'); G.close(); const pv = freeAct; freeAct = true; await doFight(i); freeAct = pv };

  // ---------- taller ----------
  let tallerCb = null;
  function tallerShop(cb, story) { if (cb) tallerCb = cb; if (!car) return; if (car.id === 'robado') return panel('🔧 Taller del Tano', `<p class="say">El Tano mira el auto y sonríe: "¿Y este de dónde salió? Mejor no me digas."</p><p class="mut">En el desarmadero te pagan por las partes. Tu auto queda donde lo dejaste.</p><button class="big" onclick="G._chop()">💸 Desarmar y cobrar $${fmt(G.chopValue())}</button>`); const id = car.id, u = S.cars[id].up, c = carSpec(id);
    panel(`🔧 Taller del Tano · ${c.n}`, `<p class="mut">Tenés $${fmt(S.money)}</p><div class="list">${D.UPG.map(g => { const lv = u[g.id], cost = g.cost[lv] && Math.round(g.cost[lv] * (1 + D.CARS.indexOf(c) * .6)); return `<div class="it"><span class="ic">${['⚙️', '🌀', '🔥', '🛞'][D.UPG.indexOf(g)]}</span><div><b>${g.n} <span style="color:#5fff8a">${'●'.repeat(lv)}</span><span style="opacity:.35">${'●'.repeat(g.max - lv)}</span></b><small>${g.d}</small></div>${lv < g.max ? `<button ${S.money < cost ? 'class="dis"' : ''} onclick="G._up('${g.id}',${cost})">$${fmt(cost)}</button>` : '<span class="mut">MÁX</span>'}</div>` }).join('')}</div>
      <h4>🎨 Pintura (gratis)</h4><div class="row">${D.PAINT.map(p => `<button class="sw" style="background:#${p.toString(16).padStart(6, '0')}" onclick="G._paint(${p})"></button>`).join('')}</div>
      <h4>💡 Neón bajo el auto ($1.500)</h4><div class="row">${[null, 0x00e5ff, 0xff2bd6, 0x39ff14, 0xffd23f, 0xff3030, 0x8a5cff].map(c => `<button class="sw" style="background:${c == null ? '#333' : '#' + c.toString(16).padStart(6, '0')}" onclick="G._neon(${c})">${c == null ? '✕' : S.cars[car.id].neon === c ? '✓' : ''}</button>`).join('')}</div><h4>🛞 Llantas ($800)</h4><div class="row">${[0xb8bcc4, 0x111111, 0xd4af37, 0xff3030, 0x2a8aff, 0xffffff].map(c => `<button class="sw" style="background:#${c.toString(16).padStart(6, '0')}" onclick="G._rim(${c})">${(S.cars[car.id].rim == null ? 0xb8bcc4 : S.cars[car.id].rim) === c ? '✓' : ''}</button>`).join('')}</div><h4>🚗 Tu garaje</h4><div class="row">${Object.keys(S.cars).map(k => `<button ${k === id ? 'class="dis"' : ''} onclick="G._use('${k}')">${carSpec(k).n}</button>`).join('')}</div>`) }
  G._up = (k, cost) => { if (S.money < cost) return toast('No te alcanza', '#ff5a5a'); S.money -= cost; S.cars[car.id].up[k]++; sfx.coin(); big('🔧 ¡MEJORADO!', D.UPG.find(g => g.id === k).n, '#5fff8a'); if (k === 'n') car.nitro = stats(car.id).nitro; save(); tallerShop(); if (tallerCb) { const f = tallerCb; tallerCb = null; setTimeout(() => { G.close(); f() }, 700) } };
  const restyle = () => { const o = car, g = dressCar(W.carMesh(carSpec(o.id).type, S.cars[o.id].col, { rim: S.cars[o.id].rim }), o.id); scene.remove(o.g); o.g = g; g.position.set(o.x, 0, o.z); g.rotation.y = o.h; scene.add(g); save(); tallerShop() };
  G._neon = c => { const s = S.cars[car.id]; if (s.neon === c) return; if (c != null && !s.neonOwned) { if (S.money < 1500) return toast('No te alcanza', '#ff5a5a'); S.money -= 1500; s.neonOwned = 1; sfx.coin() } s.neon = c; restyle() };
  G._rim = c => { const s = S.cars[car.id]; if (s.rim === c) return; if (S.money < 800) return toast('No te alcanza', '#ff5a5a'); S.money -= 800; s.rim = c; sfx.coin(); restyle() };
  G._paint = c => { S.cars[car.id].col = c; car.g.userData.setPaint(c); sfx.click(); save() };
  G._use = k => { const x = car.x, z = car.z, h = car.h; makeCar(k, x, z, h); sfx.click(); save(); tallerShop() };

  // ---------- concesionaria ----------
  function dealer() { panel('🚗 Autos Premium', `<p class="mut">Tenés $${fmt(S.money)}. El auto que comprás aparece acá afuera.</p><div class="list">${D.CARS.filter(c => c.id !== 'robado').map(c => { const own = !!S.cars[c.id]; return `<div class="it"><span class="ic" style="color:#${c.col.toString(16).padStart(6, '0')}">🚘</span><div><b>${c.n}</b><small>Velocidad ${Math.round(c.vmax * 3.6)} km/h · Aceleración ${c.acc}</small></div>${own ? `<button onclick="G._use2('${c.id}')">Usar</button>` : `<button ${S.money < c.price ? 'class="dis"' : ''} onclick="G._buy('${c.id}')">$${fmt(c.price)}</button>`}</div>` }).join('')}</div>`) }
  G._buy = id => { const c = carSpec(id); if (S.money < c.price) return toast('No te alcanza', '#ff5a5a'); S.money -= c.price; S.cars[id] = { up: { m: 0, t: 0, n: 0, r: 0 }, col: c.col }; makeCar(id, P_.conce[0] + 6, P_.conce[1], Math.PI / 2); S.hasCar = true; big('🚘 ¡AUTO NUEVO!', c.n, '#9ad0ff'); sfx.win(); save(); G.close() };
  G._use2 = id => { makeCar(id, P_.conce[0] + 6, P_.conce[1], Math.PI / 2); save(); G.close(); toast(`Te trajeron el ${carSpec(id).n}`) };

  // ---------- casas ----------
  function houses() { panel('🏠 Inmobiliaria', `<div class="list">${D.HOUSES.map(h => { const own = S.houses[h.id]; return `<div class="it"><span class="ic">${['🏚', '🏢', '🏙'][D.HOUSES.indexOf(h)]}</span><div><b>${h.n}${S.house === h.id ? ' · vivís acá' : ''}</b><small>${h.d}</small></div>${own ? (S.house === h.id ? '' : `<button onclick="G._move('${h.id}')">Mudarme</button>`) : `<button ${S.money < h.price ? 'class="dis"' : ''} onclick="G._house('${h.id}')">$${fmt(h.price)}</button>`}</div>` }).join('')}</div>`) }
  G._house = id => { const h = D.HOUSES.find(x => x.id === id); if (S.money < h.price) return toast('No te alcanza', '#ff5a5a'); S.money -= h.price; S.houses[id] = 1; S.house = id; big('🏠 ¡CASA NUEVA!', h.n, '#c070ff'); sfx.win(); save(); houses() };
  G._move = id => { S.house = id; save(); houses() };

  // ---------- estación de servicio ----------
  function gasStation() { if (!car) return; const fu = S.cars[car.id].fuel, cost = Math.ceil((1 - fu) * 120);
    panel('⛽ Petro Sur 24H', `<p class="say">Playero: "¿Qué le cargo, jefe?"</p><div class="list"><div class="it"><span class="ic">⛽</span><div><b>Llenar el tanque</b><small>Tenés ${Math.round(fu * 100)}% · ${carSpec(car.id).n}</small></div><button ${fu > .98 ? 'class="dis"' : ''} onclick="G._fuel(${cost})">$${fmt(cost)}</button></div>
      <div class="it"><span class="ic">🔥</span><div><b>Recargar nitro</b><small>Solo si tu auto tiene nitro</small></div><button ${stats(car.id).nitro ? '' : 'class="dis"'} onclick="G._nitro()">$150</button></div><div class="it"><span class="ic">🧽</span><div><b>Lavado rápido</b><small>Queda brillando (y la policía se olvida un poco de vos)</small></div><button onclick="G._wash()">$300</button></div></div>`) }
  G._fuel = c => { if (S.money < c) return toast('No te alcanza', '#ff5a5a'); S.money -= c; S.cars[car.id].fuel = 1; sfx.coin(); toast('⛽ Tanque lleno', '#ffb04a'); save(); gasStation() };
  G._nitro = () => { if (!stats(car.id).nitro) return; if (S.money < 150) return toast('No te alcanza', '#ff5a5a'); S.money -= 150; car.nitro = stats(car.id).nitro; sfx.coin(); toast('🔥 Nitro cargado') };
  G._wash = () => { if (S.money < 300) return toast('No te alcanza', '#ff5a5a'); S.money -= 300; if (S.stars) { S.stars = Math.max(0, S.stars - 1); toast('🧽 Auto limpio: la policía te pierde una estrella', '#5fd16a') } else toast('🧽 ¡Brilla!'); sfx.coin(); save() };
  // ---------- ropa ----------
  const ONAME = { shirt: 'Remera', jacket: 'Campera', cap: 'Gorra', pants: 'Pantalón', chain: 'Cadena de oro' };
  function clothes() { const o = S.outfit, hex = c => '#' + (c || 0).toString(16).padStart(6, '0');
    panel('👕 Ropa Urbana', `<p class="mut">Lo que comprás queda tuyo para siempre. Tenés $${fmt(S.money)}</p>${Object.keys(D.OUTFIT).map(k => `<h4>${ONAME[k]}</h4><div class="row">${D.OUTFIT[k].map(([c, p], i) => { const id = k + i, own = !p || S.owned[id], on = o[k] === c; return `<button class="${on ? 'dis' : ''}" style="${c !== null && k !== 'chain' ? `border:3px solid ${hex(c)};` : ''}" onclick="G._wear('${k}',${i})">${k === 'chain' ? (c ? '⛓ Sí' : 'Sin cadena') : c === null ? 'Sin' : '■'} ${own ? '' : '$' + fmt(p)}</button>` }).join('')}</div>`).join('')}`) }
  G._wear = (k, i) => { const [c, p] = D.OUTFIT[k][i], id = k + i; if (p && !S.owned[id]) { if (S.money < p) return toast('No te alcanza', '#ff5a5a'); S.money -= p; S.owned[id] = 1; sfx.coin() } S.outfit[k] = c; G.rebuildPlayer(); save(); clothes() };
  // ---------- comida ----------
  function food() { panel('🍕 Pizzería Napoli', `<p class="say">"La mejor muzza del barrio. Con el estómago lleno se pelea mejor."</p><div class="list"><div class="it"><span class="ic">🍕</span><div><b>Muzza grande + gaseosa</b><small>+30% de vida en las peleas por 10 minutos</small></div><button onclick="G._eat()">$60</button></div></div>${S.fed > Date.now() ? `<p class="mut">Estás lleno por ${Math.ceil((S.fed - Date.now()) / 60000)} min más.</p>` : ''}`) }
  G._eat = () => { if (S.money < 60) return toast('No te alcanza', '#ff5a5a'); S.money -= 60; S.fed = Date.now() + 600000; sfx.coin(); toast('🍕 ¡Qué rica! +30% de vida en las peleas', '#ffa040'); save(); food() };
  // atropellar gente trae problemas
  CITY.onPedHit = p => { sfx.hit(); shake = .4; const copNear = cops.some(c => hyp(c.x - p.g.position.x, c.z - p.g.position.z) < 70); if (copNear || Math.random() < .35) { if (S.stars < 2) G.addStar(1); toast('🚨 Alguien llamó a la policía', '#ff5a5a') } };
  // ================= BOTÓN DE ACCIÓN: nada arranca solo, todo se toca =================
  let acts = [], actT = 0;
  function computeActs() { const c = cur(), L = []; if (G.isBusy() || race || camCine) return L;
    if (inside) { const I = inside; if (hyp(P.x - I.cx, P.z - I.cz) < 2.6) { if (I.fn) L.push({ t: I.fnLabel, fn: I.fn }); else L.push({ t: '🛒 Comprar', fn: shopMenu }); if (!I.noRob) L.push({ t: '💰 Robar la caja', fn: robStore, red: 1 }) } if (hyp(P.x - I.dx, P.z - I.dz) < 2.4) L.push({ t: '🚪 Salir', fn: exitInterior }); return L }
    for (const m of markers) if (hyp(m.x - c.x, m.z - c.z) < m.r) { if (m.story && activeMission) continue; if (activeMission && !freeAct && !m.story) continue; L.push({ t: m.need && S.money < m.need ? `🔒 ${m.ic} ${m.label} · faltan $${fmt(m.need - S.money)}` : m.story ? `▶ Empezar: ${m.label}` : `${m.ic} ${m.label}`, fn: m.need && S.money < m.need ? () => needMoney(m) : () => { if (P.inCar) { car.vx *= .1; car.vz *= .1 } m.fn() }, main: m.story }); break }
    if (!P.inCar) { const t = W.traffic.find(t => t.g.visible && hyp(t.x - P.x, t.z - P.z) < 5.2); if (t && !race && !nearDrivable()) L.push({ t: '🚗 Robar auto', fn: () => stealCar(t), red: 1 });
      const f = nearFront(); if (f) L.push({ t: `🚪 Entrar · ${f.name}`, fn: () => enterInterior(f) }) }
    return L }
  function needMoney(m) { talk([['narr', `Para esto necesitás $${fmt(m.need)} y tenés $${fmt(S.money)}.`], ['narr', 'Conseguí plata con picadas 🏁, encargos 📦 o peleas 🥊. También podés robar un negocio… si te animás.']]) }
  function drawActs() { const b1 = $('actB'), b2 = $('act2B'); const a = acts[0], b = acts[1];
    b1.style.display = a ? 'flex' : 'none'; b2.style.display = b ? 'flex' : 'none'; if (a) { b1.textContent = a.t; b1.className = 'hud abtn' + (a.red ? ' red' : '') + (a.main ? ' main' : '') } if (b) { b2.textContent = b.t; b2.className = 'hud abtn' + (b.red ? ' red' : '') } }
  // en el iPhone el 'click' a veces no llega si tenés otro dedo en el joystick: uso touchstart
  const tapBtn = (id, fn) => { const b = $(id); let t = 0; b.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); t = Date.now(); fn() }, { passive: false }); b.addEventListener('click', () => { if (Date.now() - t > 600) fn() }) };
  tapBtn('actB', () => { const a = acts[0]; if (a) { sfx.click(); a.fn(); actT = 0 } }); tapBtn('act2B', () => { const a = acts[1]; if (a) { sfx.click(); a.fn(); actT = 0 } });

  // ================= ARMAS Y PELEA A PIE =================
  const WPN = { 'puño': { ic: '👊', n: 'Puños', r: 1.9 }, bate: { ic: '🏏', n: 'Bate', r: 2.6 }, pistola: { ic: '🔫', n: 'Pistola', r: 40 } };
  let atkT = 0, aimT = 0, held = null;
  function holdItem() { const h = P.mesh.userData.hand; if (held) { held.parent && held.parent.remove(held); held = null } if (S.wpn === 'pistola') { held = new T.Group(); const a = new T.Mesh(new T.BoxGeometry(.07, .12, .26), new T.MeshLambertMaterial({ color: 0x1a1a1a })); a.position.set(0, -.3, .1); const g2 = new T.Mesh(new T.BoxGeometry(.06, .16, .07), a.material); g2.position.set(0, -.36, 0); held.add(a, g2) }
    else if (S.wpn === 'bate') { held = new T.Mesh(new T.CylinderGeometry(.045, .03, .9, 7), new T.MeshLambertMaterial({ color: 0x9a6a3a })); held.position.set(0, -.3, .38); held.rotation.x = Math.PI / 2 } if (held) h.add(held) }
  const oldRebuild = G.rebuildPlayer; G.rebuildPlayer = () => { oldRebuild(); holdItem() };
  const witness = (x, z, n) => { const copNear = cops.some(c => hyp(c.x - x, c.z - z) < 80); if (copNear) G.addStar(n + 1); else if (Math.random() < .45) { G.addStar(n); toast('🚨 Un testigo llamó a la policía', '#ff5a5a') } };
  function scare(x, z, r) { for (const p of CITY.peds) { if (!p.g.visible || p.st === 'fall') continue; if (hyp(p.g.position.x - x, p.g.position.z - z) < r) { p.st = 'flee'; p.tt = 3 + Math.random() * 2; p.dir = Math.random() < .5 ? 1 : -1; if (Math.random() < .3) CITY.say(p, pick(['¡AAAH!', '¡Corran!', '¡Socorro!', '¡Llamen a la policía!'])) } } }
  G.attack = () => { if (P.inCar || G.isBusy() || inside || atkT > 0) return; const w = WPN[S.wpn], fx = Math.sin(P.h), fz = Math.cos(P.h); audio();
    if (S.wpn === 'pistola') { if (S.ammo <= 0) { toast('Sin balas: comprá en la Armería 🔫', '#ff9a5a'); return } S.ammo--; atkT = .22; aimT = 1.2;
      tone(160, .12, 'square', .25, -100); if (attackFoes(true, w.r)) { aimT = 1.2; return }
      let best = null, bs = .9 - S.sk.punteria * .0018; for (const p of CITY.peds) { if (!p.g.visible || p.st === 'fall') continue; const dx = p.g.position.x - P.x, dz = p.g.position.z - P.z, d = hyp(dx, dz); if (d > w.r || d < .5) continue; const dot = (dx * fx + dz * fz) / d; if (dot > bs) { bs = dot; best = { p, d } } }
      let tc = null; for (const c of cops) { const dx = c.x - P.x, dz = c.z - P.z, d = hyp(dx, dz); if (d < w.r && (dx * fx + dz * fz) / d > .9) tc = c }
      const hx = P.x + fx * .6, hz = P.z + fz * .6, tx = best ? best.p.g.position.x : tc ? tc.x : P.x + fx * 30, tz = best ? best.p.g.position.z : tc ? tc.z : P.z + fz * 30; tracer(hx, 1.45, hz, tx, best ? 1.2 : 1, tz);
      tone(160, .12, 'square', .25, -100); tone(900, .03, 'sawtooth', .12); W.puff(hx, 1.45, hz, 0xffd060, 3, 2, .12, .4); shake = .2;
      if (best) { G.skill('punteria', 1.2); const p = best.p; p.st = 'fall'; p.tt = 9; p.down = true; W.puff(p.g.position.x, .8, p.g.position.z, 0x5a1010, 4, 1, .5, .5) } else if (tc) { tc.dis = 7; W.puff(tc.x, 1.5, tc.z, 0x444444, 6, 2, 1.2, 1) }
      scare(P.x, P.z, 35); witness(P.x, P.z, 1); return }
    atkT = .35; tone(200, .06, 'triangle', .1);
    let best = null, bd = w.r; for (const p of CITY.peds) { if (!p.g.visible || p.st === 'fall') continue; const dx = p.g.position.x - P.x, dz = p.g.position.z - P.z, d = hyp(dx, dz); if (d < bd && (dx * fx + dz * fz) / Math.max(.01, d) > .3) { bd = d; best = p } }
    if (attackFoes(false, w.r + .6)) return;
    if (best) { setTimeout(() => { sfx.hit(); shake = .15; best.st = 'fall'; best.tt = (S.wpn === 'bate' ? 7 : 3.5) * (1 + S.sk.fuerza / 100); best.punched = true; G.skill('fuerza', 1.5); best.down = S.wpn === 'bate'; scare(P.x, P.z, 12); witness(P.x, P.z, S.wpn === 'bate' ? 1 : 0) }, 120) } };
  G.nextWeapon = () => { const own = Object.keys(WPN).filter(k => S.weapons[k]); S.wpn = own[(own.indexOf(S.wpn) + 1) % own.length]; holdItem(); sfx.click(); toast(`${WPN[S.wpn].ic} ${WPN[S.wpn].n}${S.wpn === 'pistola' ? ` · ${S.ammo} balas` : ''}`) };
  $('atkB').addEventListener('touchstart', e => { e.preventDefault(); G.attack() }, { passive: false }); $('atkB').addEventListener('mousedown', () => G.attack()); $('wpnB').onclick = () => G.nextWeapon();
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'f') G.attack(); if (e.key.toLowerCase() === 'q') G.nextWeapon(); if (e.key === 'Escape') { if (paused) G.close(); else G.pause('mapa') } });
  const tracers = []; function tracer(x0, y0, z0, x1, y1, z1) { const g = new T.BufferGeometry().setFromPoints([new T.Vector3(x0, y0, z0), new T.Vector3(x1, y1, z1)]), l = new T.Line(g, new T.LineBasicMaterial({ color: 0xffe080, transparent: true })); scene.add(l); tracers.push({ l, t: .09 }) }
  function updCombat(dt) { atkT = Math.max(0, atkT - dt); aimT = Math.max(0, aimT - dt); for (let i = tracers.length - 1; i >= 0; i--) { const t = tracers[i]; t.t -= dt; if (t.t <= 0) { scene.remove(t.l); t.l.geometry.dispose(); tracers.splice(i, 1) } }
    $('atkB').textContent = WPN[S.wpn].ic; $('wpnB').innerHTML = `${WPN[S.wpn].ic}<small>${S.wpn === 'pistola' ? S.ammo : WPN[S.wpn].n}</small>` }
  function armeria() { panel('🔫 Armería El Tiro', `<p class="say">Dueño: "Acá no preguntamos nombres. Pagás y te vas."</p><div class="list">
    <div class="it"><span class="ic">🏏</span><div><b>Bate de béisbol</b><small>Golpe fuerte, deja a la gente en el piso</small></div>${S.weapons.bate ? '<span class="mut">Tuyo</span>' : `<button onclick="G._gun('bate',500)">$500</button>`}</div>
    <div class="it"><span class="ic">🔫</span><div><b>Pistola 9 mm</b><small>Incluye 24 balas. Apuntá con el cuerpo: dispara a lo que tenés adelante</small></div>${S.weapons.pistola ? '<span class="mut">Tuya</span>' : `<button onclick="G._gun('pistola',3000)">$3.000</button>`}</div>
    <div class="it"><span class="ic">📦</span><div><b>24 balas</b><small>Tenés ${S.ammo}</small></div><button onclick="G._gun('ammo',200)">$200</button></div></div>`) }
  G._gun = (k, p) => { if (S.money < p) return toast('No te alcanza', '#ff5a5a'); if (k === 'ammo') { if (!S.weapons.pistola) return toast('Primero comprá la pistola'); S.ammo += 24 } else { S.weapons[k] = 1; S.wpn = k; if (k === 'pistola') S.ammo += 24; holdItem(); big(`${WPN[k].ic} ¡${WPN[k].n.toUpperCase()}!`, 'Botón 👊 para atacar · tocá el arma para cambiar', '#ffd23f') } S.money -= p; sfx.coin(); save(); armeria() };

  // ================= INTERIORES: entrar a los negocios =================
  const IX = 2600, IZ = 2600; let inside = null;
  (function buildInterior() { const g = new T.Group(), L = c => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .35 }), box = (w, h, d, x, y, z, c) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), L(c)); m.position.set(x, y, z); g.add(m); return m };
    box(16, .2, 12, 0, -.1, 0, 0xb8b0a0); box(16, 4, .3, 0, 2, -6, 0xe8e0d0); box(.3, 4, 12, -8, 2, 0, 0xe8e0d0); box(.3, 4, 12, 8, 2, 0, 0xe8e0d0); box(6.5, 4, .3, -4.75, 2, 6, 0xe8e0d0); box(6.5, 4, .3, 4.75, 2, 6, 0xe8e0d0); box(16, .2, 12, 0, 4, 0, 0xf4f0e8);
    box(5, 1.1, 1, 0, .55, -3.6, 0x6a4a2a); box(5.1, .08, 1.1, 0, 1.12, -3.6, 0x3a2a1a); const reg = box(.6, .4, .5, -1.4, 1.36, -3.6, 0x2a2a2a);
    for (const sx of [-1, 1]) for (let r = 0; r < 3; r++) { box(.6, 2.2, 3.2, sx * 7.4, 1.1, -2 + r * 3.4, 0x8a8a90); for (let k = 0; k < 4; k++) for (let q = 0; q < 6; q++) box(.3, .3, .3, sx * 7.1, .45 + k * .52, -3.3 + r * 3.4 + q * .5, [0xd04030, 0x3a8ad0, 0xe0c030, 0x4ab050, 0xf0f0f0][(k + q + r) % 5]) }
    for (const x of [-3.5, 3.5]) { box(.8, 2.2, 1.6, x, 1.1, 1.2, 0xd8d8e0); box(.06, 1.8, 1.4, x + .42, 1.2, 1.2, 0x9ae0ff) }
    const lamp = new T.Mesh(new T.BoxGeometry(6, .05, .4), new T.MeshBasicMaterial({ color: 0xfffff0 })); lamp.position.set(0, 3.95, 0); g.add(lamp);
    g.position.set(IX, 0, IZ); scene.add(g);
    for (const s of [[-8.5, -6.5, 8.5, -5.7], [-8.5, -6.5, -7.6, 6.5], [7.6, -6.5, 8.5, 6.5], [-8.5, 5.8, -1.5, 6.4], [1.5, 5.8, 8.5, 6.4], [-2.6, -4.2, 2.6, -3.0], [-8, -4, -6.8, 4], [6.8, -4, 8, 4], [-1.5, 6.4, 1.5, 7]]) W.solids.push({ x0: IX + s[0], z0: IZ + s[1], x1: IX + s[2], z1: IZ + s[3] });
    const k = VM.person({ shirt: 0xd0402a, pants: 0x222222 }); k.position.set(IX, 0, IZ - 4.6); scene.add(k); G._cashier = k; G._ilabel = null; G._igroup = g })();
  // interior de la mansión (Acto 2)
  const MX = 3200, MZ = 3200; let mansionIn = false;
  (function buildMansion() { const g = new T.Group(), L = c => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .12 }), box = (w, h, d, x, y, z, c) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), L(c)); m.position.set(x, y, z); g.add(m); return m };
    box(26, .2, 20, 0, -.1, 0, 0xe8e2d6); box(8, .05, 16, 0, .03, 1, 0x5a1010); box(26, 6, .4, 0, 3, -10, 0x4a2e1a); box(.4, 6, 20, -13, 3, 0, 0x4a2e1a); box(.4, 6, 20, 13, 3, 0, 0x4a2e1a); box(11, 6, .4, -7.5, 3, 10, 0x4a2e1a); box(11, 6, .4, 7.5, 3, 10, 0x4a2e1a);
    box(5, 1, 2, 0, .5, -6.5, 0x2a1a10); box(5.2, .08, 2.2, 0, 1.02, -6.5, 0x1a1008); const safe = box(1.4, 1.6, .6, 0, 1.6, -9.5, 0x3a3a44); box(.5, .5, .1, 0, 1.7, -9.15, 0xc0c0c8);
    for (const [x, c] of [[-8, 0xc04040], [-4, 0x3060a0], [5, 0xd0a030], [9, 0x40a060]]) { box(2.6, 1.8, .1, x, 3.4, -9.75, 0xc8a050); box(2.2, 1.4, .12, x, 3.4, -9.7, c) }
    box(1.2, .8, 6, -10, .4, 2, 0x2a2a30); box(1.2, .8, 6, 10, .4, 2, 0x2a2a30); for (const x of [-11, 11]) box(.6, 3.5, .6, x, 1.75, -8, 0xfff0d0);
    const ch = new T.Mesh(new T.SphereGeometry(.8, 10, 8), new T.MeshBasicMaterial({ color: 0xfff2c0 })); ch.position.set(0, 5.2, 0); g.add(ch);
    const lbl = W.textSprite('MANSIÓN BERTOLOTTI', { color: '#fff', glow: '#c06aff', size: .4 }); lbl.position.set(0, 5, -9.6); g.add(lbl);
    g.position.set(MX, 0, MZ); scene.add(g);
    for (const s of [[-13.5, -10.5, 13.5, -9.6], [-13.5, -10.5, -12.6, 10.5], [12.6, -10.5, 13.5, 10.5], [-13.5, 9.6, -2, 10.4], [2, 9.6, 13.5, 10.4], [-2.6, -7.6, 2.6, -5.4], [-10.7, -1, -9.3, 5], [9.3, -1, 10.7, 5], [-2, 10.4, 2, 11]]) W.solids.push({ x0: MX + s[0], z0: MZ + s[1], x1: MX + s[2], z1: MZ + s[3] }) })();
  function nearFront() { if (P.inCar) return null; for (const f of CITY.fronts) { const dx = f.x + f.nx * 1.2 - P.x, dz = f.z + f.nz * 1.2 - P.z; if (hyp(dx, dz) < 2.6) return f } return null }
  const fade = (fn) => { const f = $('fade'); f.className = 'on'; setTimeout(() => { fn(); setTimeout(() => f.className = '', 120) }, 260) };
  function enterInterior(f) { fade(() => { inside = { f, ox: f.x + f.nx * 2.2, oz: f.z + f.nz * 2.2, cx: IX, cz: IZ - 2.6, dx: IX, dz: IZ + 5.2, noRob: ['PETRO SUR 24H', 'TALLER DEL TANO', 'GALPÓN 9', 'AUTOS PREMIUM'].includes(f.name) };
      if (f.name === 'ROPA URBANA') { inside.fn = clothes; inside.fnLabel = '👕 Ver ropa' } else if (f.name === 'PIZZERÍA NAPOLI') { inside.fn = food; inside.fnLabel = '🍕 Pedir comida' } else if (f.name === 'ARMERÍA EL TIRO') { inside.fn = armeria; inside.fnLabel = '🔫 Ver armas' } else if (f.name === 'BAR LA NOCHE') { inside.fn = () => freeDelivery(); inside.fnLabel = '📦 Pedir un encargo' }
      if (G._ilabel) G._igroup.remove(G._ilabel); G._ilabel = W.textSprite(f.name, { color: '#fff', glow: '#ffd23f', size: .38 }); G._ilabel.position.set(0, 3.2, -5.7); G._igroup.add(G._ilabel);
      P.x = IX; P.z = IZ + 4.4; P.h = Math.PI; camYaw = 0; snapCam = true; G._cashier.userData.robbed = 0; toast(`🚪 ${f.name}`) }) }
  function exitInterior() { const I = inside; fade(() => { inside = null; P.x = I.ox; P.z = I.oz; P.h = Math.atan2(I.f.nx, I.f.nz); camYaw = P.h + Math.PI; snapCam = true }) }
  function buySnack() { if (S.money < 5) return toast('No te alcanza'); S.money -= 5; sfx.coin(); toast(pick(['🥤 Gaseosa bien fría', '🍫 Un alfajor', '🍬 Caramelos', '☕ Un cafecito']) + ' · -$5') }
  function robStore() { const I = inside, key = Math.round(I.f.x) + ',' + Math.round(I.f.z); if ((S.robbed[key] || 0) > Date.now()) return toast('La caja está vacía. Volvé más tarde', '#ff9a5a');
    const armed = S.wpn !== 'puño'; if (!armed && Math.random() < .5) { talk([['narr', 'El cajero agarra el teléfono: "¡Andate o llamo a la policía!"']]); G.addStar(1); return }
    const base = { centro: 900, sur: 400, puerto: 650 }[I.f.d] || 500, got = Math.round(base * (S.wpn === 'pistola' ? 1.6 : S.wpn === 'bate' ? 1.2 : .7) * (.7 + Math.random() * .6));
    S.money += got; S.stats.earned += got; S.robbed[key] = Date.now() + 5 * 60000; G._cashier.userData.robbed = 1; big('💰 ¡ROBO!', `+$${fmt(got)} · ¡salí rápido!`, '#5fd16a'); sfx.coin(); G.addStar(S.wpn === 'pistola' ? 2 : 1); save() }

  // ================= ROBAR AUTOS =================
  const TSTAT = { hatch: 'cachila', sedan: 'bolido', taxi: 'bolido', van: 'cachila', coupe: 'kaze', muscle: 'toro', super: 'veloce', pickup: 'pampa', suv: 'monarca' }, TVAL = { hatch: 600, sedan: 900, taxi: 700, van: 800, coupe: 2500, muscle: 2000, super: 9000, pickup: 1400, suv: 3500 };
  function stealCar(t) { const i = W.traffic.indexOf(t); if (i < 0) return; W.traffic.splice(i, 1); const type = t.g.userData.type, base = carSpec(TSTAT[type] || 'bolido');
    const spec = Object.assign({}, base, { id: 'robado', n: `${({ hatch: 'Hatch', sedan: 'Sedán', taxi: 'Taxi', van: 'Utilitario', coupe: 'Coupé', muscle: 'Muscle', super: 'Superauto', pickup: 'Pickup', suv: 'SUV' })[type]} robado`, type, vmax: base.vmax * (type === 'van' ? .8 : .95) });
    const k = D.CARS.findIndex(c => c.id === 'robado'); if (k >= 0) D.CARS[k] = spec; else D.CARS.push(spec); S.cars.robado = { up: { m: 0, t: 0, n: 0, r: 0 }, col: 0, fuel: .4 + Math.random() * .5 };
    if (car && car.id === 'robado') { abandoned.push(car); if (abandoned.length > 2) scene.remove(abandoned.shift().g) }
    car = { id: 'robado', g: t.g, x: t.x, z: t.z, h: t.h, v: 0, vx: 0, vz: 0, nitro: 0, drift: 0, steerS: 0, type }; P.inCar = true; audio();
    // el conductor sale corriendo
    const d = VM.person({ shirt: pick([0x3a5a8a, 0x8a3a3a, 0xe0e0e0]) }); d.position.set(t.x + Math.cos(t.h) * 2, 0, t.z - Math.sin(t.h) * 2); scene.add(d); CITY.say({ g: d, bub: null }, '¡MI AUTO!'); let tt = 0; const run = () => { tt += .05; d.position.x += Math.cos(t.h) * .35; d.position.z -= Math.sin(t.h) * .35; d.userData.anim(.05, 7); if (tt < 3) setTimeout(run, 50); else scene.remove(d) }; run();
    toast(`🚗 Te llevaste un ${spec.n.toLowerCase()} · vendelo en el Taller 🔧`, '#ffd23f'); sfx.crash(); witness(t.x, t.z, 1); W.spawnTraffic(1) }
  G.chopValue = () => car && car.id === 'robado' ? TVAL[car.type] || 800 : 0;
  G._chop = () => { const v = G.chopValue(); if (!v) return; S.money += v; S.stats.earned += v; scene.remove(car.g); car = ownCar; P.inCar = false; P.x = P_.taller[0] + 3; P.z = P_.taller[1]; big('🔧 ¡DESARMADO!', `El Tano te dio $${fmt(v)} por las partes`, '#5fd16a'); sfx.coin(); G.close(); save() };

  // ================= CAPÍTULOS: cinemática + título =================
  let camCine = null;
  const CHAP = { 1: { roman: 'I', t: 'Desde abajo', weather: 'cloud', hour: 3, shots: [[[-320, 140, 320], [-150, 25, 150], [-135, 5, 90]], [[-150, 25, 150], [-140, 4, 108], [-135, 2, 90]]], lines: ['Hay ciudades que nunca duermen.', 'Y gente que no duerme porque no tiene con qué pagar el alquiler.', 'Esta es la historia de cómo pasé de no tener nada… a tenerlo todo.', '…y de cómo lo perdí.'] },
    2: { roman: 'II', t: 'La calle', hour: 23, shots: [[[-30, 170, -380], [-80, 60, -150], [-45, 20, -40]], [[-80, 60, -150], [-60, 8, -40], [-45, 2, -9]]], lines: ['La plata fácil tiene un olor raro.', 'Rulo decía que era perfume.', 'El Tano no decía nada.'] },
    3: { roman: 'III', t: 'El Rey del Barrio Sur', weather: 'rain', hour: 1, shots: [[[-370, 30, -6], [-200, 10, -6], [-100, 3, 0]], [[-200, 10, -6], [-150, 5, 0], [-135, 1.5, 0]]], lines: ['En Barrio Sur hay una sola ley:', 'la del Ruso.', 'Hasta esta noche.'] },
    4: { roman: 'IV', t: 'La Cima', weather: 'clear', hour: 19, shots: [[[420, 120, -420], [320, 40, -330], [300, 12, -315]], [[330, 30, -260], [300, 8, -300], [306, 4, -315]]], lines: ['Arriba de la ciudad hay otra ciudad.', 'Con pileta, seguridad privada y amigos en todos lados.', 'Nosotros íbamos a entrar.'] },
    5: { roman: 'V', t: 'El golpe', weather: 'cloud', hour: 23, shots: [[[200, 60, -200], [270, 20, -300], [290, 4, -315]], [[260, 6, -330], [285, 3, -318], [304, 2, -315]]], lines: ['Un traje prestado.', 'Una caja fuerte.', 'Y nadie sabía qué había adentro.'] },
    6: { roman: 'VI', t: 'Socios', weather: 'storm', hour: 2, shots: [[[200, 80, 400], [150, 25, 230], [135, 4, 200]], [[160, 10, 240], [140, 4, 215], [135, 2, 205]]], lines: ['El Tano decía que nunca me había fallado.', 'Tenía razón.', 'Hasta esa noche.'] },
    7: { roman: 'VII', t: 'Vida Rápida', weather: 'rain', hour: 5, shots: [[[-380, 140, -380], [0, 60, 0], [279, 10, 135]], [[300, 20, 160], [285, 5, 140], [279, 2, 135]]], lines: ['Todo lo que conseguí, lo conseguí rápido.', 'Ahora tenía que decidir rápido también.', 'Qué hacer con la verdad.'] } };
  function chapterIntro(n) { return new Promise(ok => { const C = CHAP[n]; if (C.weather) ENV.setWeather(C.weather); if (C.hour != null) ENV.hour = C.hour; document.body.classList.add('cine'); $('cineBars').className = 'on';
      let t = 0, li = -1; const dur = 13, per = dur / C.lines.length; camCine = { t: 0 }; const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], ease = k => k * k * (3 - 2 * k);
      let done = false; const end = () => { if (done) return; done = true; camCine = null; $('cineTxt2').className = ''; $('chap').innerHTML = `<small>CAPÍTULO</small><b>${C.roman}</b><span>${C.t}</span>`; $('chap').className = 'on'; sfx.win(); setTimeout(() => { $('chap').className = ''; $('cineBars').className = ''; document.body.classList.remove('cine'); ok() }, 3600) };
      $('cineSkip2').onclick = () => { t = dur; };
      camCine.step = dt => { t += dt; const half = dur / 2, s = t < half ? C.shots[0] : C.shots[1], k = ease(Math.min(1, (t < half ? t : t - half) / half)); camCine.pos = lerp3(s[0], s[1], k); camCine.look = lerp3(s[2], s[2], 0);
        const ni = Math.min(C.lines.length - 1, Math.floor(t / per)); if (ni !== li) { li = ni; const e = $('cineTxt2'); e.textContent = C.lines[ni]; e.className = ''; void e.offsetWidth; e.className = 'on' } if (t >= dur) end() } }) }
  G.chapter = chapterIntro; G._I = I; G._race = (id, bet, n) => doRace(id, bet, n); G._raceObj = () => race;
  // ---------- menú del celular ----------
  G.phone = () => { panel('📱 Celular', `<div class="row"><button onclick="G._map()">🗺 Mapa</button><button onclick="G._stats()">📊 Mi vida</button><button onclick="G._opts()">⚙️ Ajustes</button></div><p class="mut">Misión actual: ${S.m < STORY.length ? STORY[S.m].ic + ' ' + STORY[S.m].title : 'Acto 1 terminado'}</p>`) };
  G._stats = () => { const st = S.stats, h = D.HOUSES.find(x => x.id === S.house); panel('📊 Mi vida', `<div class="list"><div class="it"><span class="ic">💰</span><div><b>$${fmt(S.money)}</b><small>Ganaste en total $${fmt(st.earned)}</small></div></div><div class="it"><span class="ic">🏠</span><div><b>${h.n}</b></div></div><div class="it"><span class="ic">🚗</span><div><b>${Object.keys(S.cars).map(k => carSpec(k).n).join(', ')}</b></div></div><div class="it"><span class="ic">🏁</span><div><b>${st.wins} picadas ganadas de ${st.races}</b><small>${st.deliveries} encargos · ${S.fights} peleas ganadas · ${st.km.toFixed(1)} km manejados</small></div></div>${S.sur ? '<div class="it"><span class="ic">👑</span><div><b>Rey del Barrio Sur</b></div></div>' : ''}</div>`) };
  G._opts = () => panel('⚙️ Ajustes', `<div class="row"><button onclick="G._q('ahorro')" ${S.set.q === 'ahorro' ? 'class="dis"' : ''}>🔋 Ahorro</button><button onclick="G._q('normal')" ${S.set.q === 'normal' ? 'class="dis"' : ''}>Normal</button><button onclick="G._q('alta')" ${S.set.q === 'alta' ? 'class="dis"' : ''}>✨ Alta</button></div><p class="mut">La calidad se aplica al reabrir el juego.</p><h4>🌦 Clima</h4><div class="row">${[['auto', '🔄 Cambia solo'], ['storm', '⛈ Tormenta'], ['rain', '🌧 Lluvia'], ['clear', '☀️ Despejado']].map(([k, t]) => `<button ${(S.set.wx || 'auto') === k ? 'class="dis"' : ''} onclick="G._wx('${k}')">${t}</button>`).join('')}</div><div class="row"><button onclick="G._snd()">${S.set.sound ? '🔊 Sonido sí' : '🔇 Sonido no'}</button><button onclick="G._wipeAsk()">🗑 Empezar de cero</button></div><p class="mut"><a href="rio-dorado/" style="color:#ffd23f">⛏ Jugar Río Dorado</a></p>`);
  G._q = q => { S.set.q = q; save(); G._opts() };
  G._wipeAsk = () => panel('🗑 Empezar de cero', `<p class="say">¿Seguro? Se borra toda tu partida de Vida Rápida: plata, autos, casas y misiones. Río Dorado no se toca.</p><button class="big" style="background:#c03a3a;color:#fff" onclick="G._wipe()">Sí, borrar todo</button><button class="big dis" onclick="G._opts()">No, volver</button>`);
  G._wipe = () => { wiping = true; try { localStorage.removeItem(KEY) } catch (e) { } location.reload() }; G._wx = k => { S.set.wx = k; ENV.force = k; if (k !== 'auto') ENV.setWeather(k); save(); G._opts() }; G._snd = () => { S.set.sound = S.set.sound ? 0 : 1; ENV.muted = !S.set.sound; if (!S.set.sound && eng) eng.g.gain.value = 0; save(); G._opts() };
  G._map = () => { const SZ = 600, c = `<canvas id="bigmap" width="${SZ}" height="${SZ}" style="width:min(64vh,82vw);height:min(64vh,82vw);border-radius:14px;border:2px solid #444;touch-action:none"></canvas>`;
    panel('🗺 Mapa · tocá para marcar un destino', `<div style="text-align:center">${c}</div><div class="row" style="justify-content:center;margin-top:6px"><button onclick="G._wpClear()">✖ Quitar marca</button><span class="mut">📍 marca · ★ misión · ⛽ 🔧 🚗 🏠 🔫 lugares</span></div>`);
    const cv = $('bigmap'), g = cv.getContext('2d'), sc = SZ / 820, o = SZ / 2;
    const draw = () => { g.fillStyle = '#0d1424'; g.fillRect(0, 0, SZ, SZ); const dc = { sur: '#3a2a20', centro: '#22283e', puerto: '#1e3038', lomas: '#223a22' };
      for (const b of W.blocks) { g.fillStyle = b.kind === 'park' ? '#1e4a24' : dc[b.d]; g.fillRect(o + (b.cx - 32) * sc, o + (b.cz - 32) * sc, 64 * sc, 64 * sc) }
      g.fillStyle = '#0a2a5a'; g.fillRect(0, o + 382 * sc, SZ, 80); g.font = 'bold 16px system-ui'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.4)'; [['BARRIO SUR', -180, 180], ['CENTRO', -180, -180], ['EL PUERTO', 180, 180], ['LAS LOMAS', 180, -180]].forEach(([t, x, z]) => g.fillText(t, o + x * sc, o + z * sc));
      const rt = gpsPts; if (rt.length > 1) { g.strokeStyle = '#c06aff'; g.lineWidth = 5; g.beginPath(); rt.forEach((p, i) => i ? g.lineTo(o + p[0] * sc, o + p[1] * sc) : g.moveTo(o + p[0] * sc, o + p[1] * sc)); g.stroke() }
      g.font = '15px system-ui'; for (const m of markers) { g.fillStyle = m.col; g.beginPath(); g.arc(o + m.x * sc, o + m.z * sc, 11, 0, 6.3); g.fill(); g.fillText(m.ic, o + m.x * sc, o + m.z * sc + 5) }
      if (S.wp) { g.fillStyle = '#c06aff'; g.font = '26px system-ui'; g.fillText('📍', o + S.wp[0] * sc, o + S.wp[1] * sc) }
      const p = cur(); g.save(); g.translate(o + p.x * sc, o + p.z * sc); g.rotate(-(P.inCar ? car.h : P.h) + Math.PI); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 8); g.lineTo(-8, 8); g.fill(); g.restore() };
    draw(); const pickPt = e => { const r = cv.getBoundingClientRect(), t = e.changedTouches ? e.changedTouches[0] : e, x = ((t.clientX - r.left) / r.width * SZ - o) / sc, z = ((t.clientY - r.top) / r.height * SZ - o) / sc; S.wp = [Math.max(-370, Math.min(370, x)), Math.max(-370, Math.min(370, z))]; setWp(); updGps(true); draw(); sfx.click(); toast('📍 Marca puesta: seguí la línea violeta') };
    cv.addEventListener('touchstart', e => { e.preventDefault(); pickPt(e) }, { passive: false }); cv.addEventListener('mousedown', pickPt) };
  G._wpClear = () => { S.wp = null; setWp(); updGps(true); G._map() };


  // ---------- personajes en la ciudad ----------
  const npcAt = (pt, shirt, name, o) => { const g = W.personMesh(shirt, o), [x, z] = pt; g.position.set(x + 3, 0, z); const lab = W.textSprite(name, { color: '#fff', size: .45, bg: 'rgba(0,0,0,.55)' }); lab.position.y = 3; g.add(lab); scene.add(g); return g };
  const npcs = [npcAt([P_.taller[0] + 4, P_.taller[1] - 4], 0x2a8a3a, 'El Tano', { cap: 0x1a1a1a }), npcAt([P_.rulo[0] - 4, P_.rulo[1] - 3], 0xd0a020, 'Rulo', { pants: 0x2a2a2a }), npcAt([P_.bar[0] + 5, P_.bar[1] - 3], 0x6a2a8a, 'Mozo'), npcAt([P_.ruso[0] - 3, P_.ruso[1] + 5], 0x9ad8ff, 'El Ruso', { cap: 0xffffff }), npcAt([P_.galpon[0] - 3, P_.galpon[1] + 5], 0x8a2a2a, 'Galpón 9')];
  const npcAnim = dt => { const c = cur(); npcs.forEach((n, i) => { const d = hyp(c.x - n.position.x, c.z - n.position.z); n.visible = d < 120; if (!n.visible) return; n.rotation.y += angDiff(n.rotation.y, Math.atan2(c.x - n.position.x, c.z - n.position.z)) * Math.min(1, dt * 3); n.userData.anim(dt, 0, d < 9 && !P.inCar && Math.sin(W.time() * .7 + i) > .3 ? 'wave' : null) }) };
  ENV.force = S.set.wx || 'auto'; holdItem();
  ENV.onThunder = d => { if (!AC || !S.set.sound) return; const len = AC.sampleRate * 2.5, b = AC.createBuffer(1, len, AC.sampleRate), x = b.getChannelData(0); let l = 0; for (let i = 0; i < len; i++) { l = (l + .04 * (Math.random() * 2 - 1)) / 1.04; x[i] = l * 6 * Math.pow(1 - i / len, 2) }
    const s = AC.createBufferSource(); s.buffer = b; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; const g = AC.createGain(); g.gain.value = Math.max(.15, .8 - d / 500); s.connect(f); f.connect(g); g.connect(AC.destination); s.start(AC.currentTime + Math.min(2, d / 340)) };
  // ================= NOTIFICACIONES (estilo celular) =================
  G.notif = (ic, title, txt, col = '#5ac8ff') => { const n = document.createElement('div'); n.className = 'ntf'; n.innerHTML = `<span class="ni" style="background:${col}">${ic}</span><div><b>${title}</b>${txt ? `<small>${txt}</small>` : ''}</div>`; $('notifs').prepend(n); tone(1320, .06, 'sine', .04); tone(1760, .08, 'sine', .04, 0, .07);
    while ($('notifs').children.length > 3) $('notifs').lastChild.remove(); setTimeout(() => { n.classList.add('out'); setTimeout(() => n.remove(), 400) }, 4200) };

  // ================= VIDA, RESISTENCIA Y HABILIDADES =================
  S.hp = S.hp == null ? 100 : S.hp; S.sk = Object.assign({ manejo: 0, punteria: 0, fuerza: 0, resistencia: 0 }, S.sk || {}); S.inv = Object.assign({ botiquin: 0, snack: 0 }, S.inv || {}); S.msgs = S.msgs || [];
  let stamina = 100, tired = false; const SKN = { manejo: '🚗 Manejo', punteria: '🎯 Puntería', fuerza: '💪 Fuerza', resistencia: '🏃 Resistencia' };
  G.skill = (k, n) => { const before = Math.floor(S.sk[k] / 25); S.sk[k] = Math.min(100, S.sk[k] + n); if (Math.floor(S.sk[k] / 25) > before) G.notif('⭐', `${SKN[k]} subió a nivel ${Math.floor(S.sk[k] / 25)}`, k === 'manejo' ? 'Más agarre en las curvas' : k === 'punteria' ? 'Apuntás mejor y más lejos' : k === 'fuerza' ? 'Tus golpes tiran más fuerte' : 'Corrés más tiempo sin cansarte', '#ffd23f') };
  G.hurt = (n, why) => { S.hp = Math.max(0, S.hp - n); shake = .4; if (S.hp <= 0) hospital(why) };
  function hospital(why) { const fc = failCur; failCur = null; if (fc) setTimeout(() => fc('ko'), 300); fade(() => { mansionIn = false; const bill = Math.min(S.money, 200); S.money -= bill; S.hp = 100; S.stars = 0; if (car && P.inCar) P.inCar = false; P.x = -90 + 15; P.z = -135; snapCam = true; inside = null; G.notif('🏥', 'Te despertaste en el hospital', `${why || 'Te desmayaste'} · cuenta: $${bill}`, '#ff5a5a') }) }
  G.heal = (n) => { S.hp = Math.min(100, S.hp + n) };
  function useItem(k) { if (!S.inv[k]) return toast('No tenés'); if (S.hp >= 100) return toast('Estás con la vida llena'); S.inv[k]--; G.heal(k === 'botiquin' ? 60 : 15); sfx.coin(); toast(k === 'botiquin' ? '🩹 +60 de vida' : '🥪 +15 de vida', '#5fd16a'); save() }
  G._useItem = useItem;
  function updLife(dt, running) { if (running && !tired) { stamina -= dt * 5.5 * (1 - S.sk.resistencia / 160); G.skill('resistencia', dt * .03); if (stamina <= 0) tired = true } else stamina = Math.min(100, stamina + dt * 14); if (tired && stamina > 25) tired = false;
    if (P.inCar && car && hyp(car.vx, car.vz) > 22) G.skill('manejo', dt * .012);
    $('hpF').style.width = S.hp + '%'; $('hpF').style.background = S.hp < 30 ? '#ff3a3a' : '#5fd16a'; $('stF').style.width = stamina + '%' }
  G.canRun = () => !tired;

  // ================= TIENDA DE ADENTRO (lo que vende cada negocio) =================
  function shopMenu() { if (!inside) return G.close(); const n = inside.f.name, pharm = /FARMACIA/.test(n), list = [['snack', '🥪 Sándwich', 'Recupera 15 de vida', 40]]; if (pharm || /SUPER|KIOSCO/.test(n)) list.push(['botiquin', '🩹 Botiquín', 'Recupera 60 de vida', pharm ? 150 : 220]);
    panel(`🛒 ${n}`, `<p class="mut">Lo que comprás va a tu inventario (⏸ → Personaje).</p><div class="list">${list.map(([k, t, d, p]) => `<div class="it"><span class="ic">${t.split(' ')[0]}</span><div><b>${t.slice(3)}</b><small>${d} · tenés ${S.inv[k]}</small></div><button onclick="G._buyIt('${k}',${p})">$${p}</button></div>`).join('')}</div>`) }
  G._buyIt = (k, p) => { if (S.money < p) return toast('No te alcanza', '#ff5a5a'); S.money -= p; S.inv[k]++; sfx.coin(); save(); shopMenu() };

  // ================= CELULAR: apps =================
  G.phone = () => { const apps = [['🗺', 'Mapa', 'G._map()'], ['📞', 'Contactos', 'G._contacts()'], ['💼', 'Trabajos', 'G._jobs()'], ['✉️', 'Mensajes', 'G._msgs()'], ['📊', 'Mi vida', 'G._stats()'], ['⚙️', 'Ajustes', 'G._opts()']];
    panel('📱 Celular', `<div class="apps">${apps.map(([i, n, f]) => `<button class="app" onclick="${f}"><span>${i}</span><small>${n}</small></button>`).join('')}</div><p class="mut" style="text-align:center">Misión: ${S.m < STORY.length ? STORY[S.m].ic + ' ' + STORY[S.m].title : 'Acto 1 terminado'}</p>`) };
  G.msg = (from, txt) => { S.msgs.unshift({ from, txt, t: Date.now() }); S.msgs.length = Math.min(S.msgs.length, 30); G.notif('✉️', D.WHO[from] ? D.WHO[from].n : from, txt, '#5fd16a'); save() };
  G._msgs = () => panel('✉️ Mensajes', S.msgs.length ? `<div class="list">${S.msgs.map(m => `<div class="it"><span class="ic">${(D.WHO[m.from] || {}).ic || '👤'}</span><div><b>${(D.WHO[m.from] || {}).n || m.from}</b><small>${m.txt}</small></div></div>`).join('')}</div>` : '<p class="mut">No tenés mensajes.</p>');
  G._contacts = () => panel('📞 Contactos', `<div class="list">
    <div class="it"><span class="ic">🧔</span><div><b>El Tano</b><small>Te dice qué hacer ahora</small></div><button onclick="G._call('tano')">Llamar</button></div>
    <div class="it"><span class="ic">😎</span><div><b>Rulo</b><small>${S.m > 3 ? 'Te pasa un encargo' : 'Todavía no confía en vos'}</small></div><button onclick="G._call('rulo')">Llamar</button></div>
    <div class="it"><span class="ic">🔧</span><div><b>Mecánico a domicilio</b><small>Te trae tu auto adonde estés · $100</small></div><button onclick="G._call('meca')">Llamar</button></div>
    <div class="it"><span class="ic">🚕</span><div><b>Remís</b><small>Te lleva a tu marca 📍 o a la misión · $${fmt(80)}</small></div><button onclick="G._call('remis')">Llamar</button></div></div>`);
  G._call = who => { G.close(); tone(440, .3, 'sine', .05); tone(440, .3, 'sine', .05, 0, .5);
    setTimeout(() => { if (who === 'tano') { const st = STORY[S.m]; talk([['tano', st ? (st.need && S.money < st.need ? `Necesitás $${fmt(st.need)} para lo del Ruso. Hacé picadas, encargos o laburá de taxi, que el celu tiene trabajos.` : `Lo que sigue es «${st.title}». Seguí la línea violeta del GPS y tocá ▶ cuando llegues.`) : 'Ya está todo tranquilo. Disfrutá la plata… mientras dure.']]) }
      else if (who === 'rulo') { if (S.m > 3) { talk([['rulo', 'Tengo algo. Te mando la dirección.']]).then(() => freeDelivery()) } else talk([['rulo', 'Todavía no, hermano. Primero ganá la picada.']]) }
      else if (who === 'meca') { if (!ownCar) return talk([['narr', 'No tenés auto todavía.']]); if (S.money < 100) return toast('No te alcanza', '#ff5a5a'); S.money -= 100; const c = cur(), [rx, rz] = W.snapRoad(c.x + 8, c.z + 8); ownCar.x = rx; ownCar.z = rz; ownCar.vx = ownCar.vz = 0; ownCar.g.position.set(rx, 0, rz); G.notif('🔧', 'Tu auto llegó', 'Está estacionado acá cerca', '#5fff8a') }
      else if (who === 'remis') { const t = gpsTarget(); if (!t) return toast('Poné una marca 📍 en el mapa primero'); if (S.money < 80) return toast('No te alcanza', '#ff5a5a'); S.money -= 80; fade(() => { const [rx, rz] = W.snapRoad(t[0], t[1]); P.inCar = false; P.x = rx + 2; P.z = rz + 2; snapCam = true; G.notif('🚕', 'Llegaste', 'El remís te dejó en destino', '#ffd23f') }) } }, 900) };

  // ================= TRABAJOS: taxi y reparto =================
  let job = null, jobMark = null; G._jobObj = () => job;
  G._jobs = () => panel('💼 Trabajos', `<div class="list">
    <div class="it"><span class="ic">🚕</span><div><b>Taxista</b><small>Llevá pasajeros. Paga por distancia y propina si llegás rápido. Necesitás un auto.</small></div><button onclick="G._job('taxi')">${job && job.type === 'taxi' ? 'Dejar' : 'Empezar'}</button></div>
    <div class="it"><span class="ic">🍕</span><div><b>Repartidor</b><small>Retirás en la Pizzería Napoli y entregás caliente. Necesitás un auto.</small></div><button onclick="G._job('pizza')">${job && job.type === 'pizza' ? 'Dejar' : 'Empezar'}</button></div></div>
    <p class="mut">Hechos: ${S.jobsDone || 0} viajes · ganaste $${fmt(S.jobsEarned || 0)} trabajando</p>`);
  const randSpot = (minD, maxD) => { const c = cur(); for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28, d = rnd(minD, maxD), [x, z] = W.snapRoad(clamp(c.x + Math.cos(a) * d, -350, 350), clamp(c.z + Math.sin(a) * d, -350, 350)); if (!W.collide(x, z, 1).hit) return [x, z] } return W.snapRoad(0, 0) };
  function jobMarker(x, z, col, label) { if (jobMark) scene.remove(jobMark); jobMark = W.marker(x, z, col, label) }
  G._job = type => { G.close(); if (job) { endJob('Dejaste el trabajo'); return } if (!car) return toast('Necesitás un auto'); job = { type, stage: 'pick', n: 0 };
    if (type === 'taxi') { job.pt = randSpot(120, 280); jobMarker(job.pt[0], job.pt[1], 0xffd23f, '🙋 Pasajero') } else { const f = CITY.fronts.filter(f => f.name === 'PIZZERÍA NAPOLI').sort((a, b) => hyp(a.x + 238, a.z - 128) - hyp(b.x + 238, b.z - 128))[0]; job.pt = [f.x + f.nx * 6, f.z + f.nz * 6]; jobMarker(job.pt[0], job.pt[1], 0xffa040, '🍕 Retirar pedido') }
    G.notif(type === 'taxi' ? '🚕' : '🍕', type === 'taxi' ? 'Trabajo de taxi' : 'Trabajo de reparto', 'Seguí la línea violeta', '#ffd23f'); updGps(true) };
  function endJob(msg) { if (jobMark) scene.remove(jobMark); jobMark = null; job = null; if (msg) G.notif('💼', msg, '', '#aaa'); updGps(true) }
  function updJob(dt) { if (!job) return; const c = cur(), d = hyp(job.pt[0] - c.x, job.pt[1] - c.z), sp = P.inCar && car ? hyp(car.vx, car.vz) : 0;
    if (job.stage === 'drop') { job.t -= dt; if (job.t <= 0) { G.notif('⏱', 'Se te acabó el tiempo', job.type === 'taxi' ? 'El pasajero se bajó enojado' : 'La pizza llegó fría: no pagan', '#ff5a5a'); return endJob() } }
    if (d < 8 && P.inCar && sp < 5) { if (job.stage === 'pick') { job.stage = 'drop'; job.from = [c.x, c.z]; job.pt = randSpot(180, 420); const dist = hyp(job.pt[0] - c.x, job.pt[1] - c.z); job.t = dist / 9 + 25; job.max = job.t; jobMarker(job.pt[0], job.pt[1], 0x5fd16a, job.type === 'taxi' ? '🏁 Destino' : '🏠 Cliente');
          G.notif(job.type === 'taxi' ? '🙋' : '🍕', job.type === 'taxi' ? pick(['"Al centro, por favor"', '"Rápido que llego tarde"', '"¿Sabe dónde queda esto?"']) : 'Pedido listo', `Tenés ${Math.round(job.t)} s`, '#ffd23f'); sfx.click() }
      else { const dist = hyp(job.from[0] - c.x, job.from[1] - c.z), tip = job.t > job.max * .4 ? Math.round(dist * .8) : 0, pay = Math.round(60 + dist * 2.2) + tip; S.money += pay; S.stats.earned += pay; S.jobsDone = (S.jobsDone || 0) + 1; S.jobsEarned = (S.jobsEarned || 0) + pay; sfx.coin();
        G.notif('💵', `+$${fmt(pay)}${tip ? ' (con propina)' : ''}`, job.type === 'taxi' ? 'Viaje terminado · buscá el próximo pasajero' : 'Entregado · volvé a la pizzería', '#5fd16a'); const type = job.type; job = null; G._job(type) } }
    if (job && job.stage === 'drop') $('jobT').textContent = `${job.type === 'taxi' ? '🚕' : '🍕'} ${Math.ceil(job.t)} s`; $('jobT').style.display = job && job.stage === 'drop' ? 'block' : 'none' }

  // ================= EVENTOS AL AZAR =================
  let evT = 120 + Math.random() * 90, ev = null;
  function updEvents(dt) { if (ev) return ev.step(dt); if (activeMission || race || job || inside || camCine) return; evT -= dt; if (evT > 0) return; evT = 160 + Math.random() * 120; (Math.random() < .55 ? evThief : evCar)() }
  function evThief() { const p = CITY.peds.find(p => p.g.visible && p.st === 'walk' && hyp(p.g.position.x - cur().x, p.g.position.z - cur().z) < 60); if (!p) return; let t = 40; p.st = 'flee'; p.tt = 999; p.sp0 = p.sp; CITY.say(p, '¡JAJA! ¡Me la llevo!');
    const v = CITY.peds.find(q => q !== p && q.g.visible); if (v) CITY.say(v, '¡Ladrón! ¡Me robó la cartera!'); G.notif('🚨', '¡Un ladrón!', 'Atrapalo y pegale: hay recompensa', '#ff5a5a'); const m = W.marker(p.g.position.x, p.g.position.z, 0xff3a3a, '🏃 Ladrón');
    ev = { step: dt => { t -= dt; p.tt = 9; m.position.set(p.g.position.x, 0, p.g.position.z); if (p.st === 'fall') { const r = 300 + Math.floor(Math.random() * 500); S.money += r; S.rep++; G.notif('🦸', `¡Atrapaste al ladrón! +$${fmt(r)}`, 'La señora te agradece', '#5fd16a'); sfx.win(); done() } else if (t <= 0) { G.notif('💨', 'El ladrón se escapó', '', '#aaa'); p.st = 'walk'; p.tt = 0; done() } } };
    const done = () => { scene.remove(m); ev = null } }
  function evCar() { const [x, z] = randSpot(60, 140), type = pick(['super', 'coupe', 'muscle']), g = W.carMesh(type, pick([0xd01020, 0xff9a10, 0x1a1a1a, 0xf0f0f0, 0x2a6aff])); scene.add(g); const ab = { id: 'robado', g, x, z, h: Math.random() * 6, v: 0, vx: 0, vz: 0, nitro: 0, drift: 0, steerS: 0, type, rare: 1 }; g.position.set(x, 0, z); g.rotation.y = ab.h;
    const spec = Object.assign({}, carSpec(TSTAT[type]), { id: 'robado', n: 'Deportivo abandonado', type }); const k = D.CARS.findIndex(c => c.id === 'robado'); abandoned.push(ab); ab.spec = spec;
    G.notif('👀', 'Dicen que hay un deportivo abandonado', 'Fijate en el mapa: el ícono 💎', '#c06aff'); const m = W.marker(x, z, 0xc06aff, '💎 Deportivo'); let t = 120; ev = { step: dt => { t -= dt; if (car === ab || t <= 0) { scene.remove(m); ev = null; if (car === ab) { G.notif('💎', '¡Es tuyo!', 'Vendelo en el taller o quedate a pasear', '#c06aff') } } } } }
  G._event = n => (n ? evCar : evThief)();
  // ================= MENÚ PRINCIPAL Y PAUSA =================
  let paused = false, inMenu = false; G.isPaused = () => paused;
  const hasSave = !!S.intro;
  function menuCam() { let a = 0; camCine = { step: dt => { a += dt * .045; camCine.pos = [Math.cos(a) * 230, 95, Math.sin(a) * 230]; camCine.look = [0, 10, 0] } } }
  function showMenu() { inMenu = true; document.body.classList.add('cine', 'menu'); menuCam(); $('menu').innerHTML = `<div class="mlogo"><small>UNA HISTORIA DE BARRIO SUR</small><b>VIDA<br>RÁPIDA</b></div><div class="mbtns">
      ${hasSave ? `<button class="mb main" onclick="G._play()">▶ Continuar<small>${S.m < STORY.length ? 'Capítulo ' + ['I', 'II', 'III'][(S.chap || 1) - 1] + ' · ' + STORY[S.m].title : 'Acto 1 terminado'} · $${fmt(S.money)}</small></button>` : ''}
      <button class="mb ${hasSave ? '' : 'main'}" onclick="${hasSave ? 'G._newAsk()' : 'G._play()'}">✦ Nueva partida</button>
      <button class="mb" onclick="G._look(1)">👤 Personaje</button><button class="mb" onclick="G._opts()">⚙️ Configuración</button><button class="mb" onclick="G._credits()">📜 Créditos</button></div><div class="mver">v${window.VR_VER || ''}</div>`; $('menu').className = 'on' }
  G._newAsk = () => panel('✦ Nueva partida', `<p class="say">Empezar de cero borra tu partida actual (plata, autos, casas y misiones).</p><button class="big" style="background:#c03a3a;color:#fff" onclick="sessionStorage.setItem('vr_go','1');G._wipe()">Sí, empezar de nuevo</button><button class="big" onclick="G.close()">Cancelar</button>`);
  G._credits = () => panel('📜 Créditos', `<p class="say">Vida Rápida — un juego hecho desde un celular.</p><p class="mut">Idea y dirección: casaisignacio19-ops<br>Programación, modelos y música generada: Claude<br>Motor: three.js<br>Todos los personajes, marcas y lugares son inventados.</p>`);
  G._play = () => { G.close(); sfx.click(); audio(); $('menu').className = 'out'; setTimeout(() => $('menu').className = '', 600); inMenu = false; camCine = null; snapCam = true; document.body.classList.remove('cine', 'menu');
    if (!S.intro) { S.intro = true; setTimeout(() => runMission(0), 700) } else G.notif('💾', 'Partida cargada', S.m < STORY.length ? 'Próxima misión: ' + STORY[S.m].title : '', '#5ac8ff') };
  // pausa con pestañas
  const TABS = [['mapa', '🗺 Mapa', () => G._map()], ['pj', '👤 Personaje', () => G._char()], ['est', '📊 Estadísticas', () => G._stats()], ['cfg', '⚙️ Configuración', () => G._opts()], ['juego', '🎮 Juego', () => G._game()]];
  G.pause = (tab = 'mapa') => { if (inMenu || camCine || talking || fightOn) return; paused = true; G._tab(tab) };
  G._tab = k => { const t = TABS.find(x => x[0] === k); t[2](); if (!paused) return; $('pt').textContent = 'PAUSA'; $('pb').insertAdjacentHTML('afterbegin', `<div class="tabs">${TABS.map(([id, n]) => `<button class="${id === k ? 'on' : ''}" onclick="G._tab('${id}')">${n}</button>`).join('')}</div>`); panelClose = () => { paused = false } };
  G._game = () => panel('🎮 Juego', `<div class="list"><button class="big" onclick="G.close()">▶ Seguir jugando</button><button class="big" onclick="G._save()">💾 Guardar partida</button><button class="big" onclick="G._toMenu()">🏠 Menú principal</button></div>
    <h4>Controles</h4><p class="mut">🕹 Joystick izquierdo: moverte · arrastrá la derecha de la pantalla para girar la cámara · los botones grandes de abajo a la derecha cambian según lo que tengas cerca (subirte, robar, entrar, hablar) · empujá el joystick a fondo para correr (gasta resistencia).</p>`);
  G._save = () => { save(); G.notif('💾', 'Partida guardada', '', '#5ac8ff') };
  G._toMenu = () => { save(); paused = false; panelClose = null; G.close(); showMenu() };
  // personaje: aspecto + habilidades + inventario
  const SKINS = [0xf2d0b0, 0xe0b090, 0xc08a60, 0x8a5a3a, 0x5a3a24], HAIRS = [0x1a1210, 0x5a3418, 0xc89a50, 0x9a2a1a, 0xd8d8d8, 0x3a6aff];
  const sw = (c, on, f) => `<button class="sw" style="background:#${c.toString(16).padStart(6, '0')}" onclick="${f}">${on ? '✓' : ''}</button>`;
  const lookHTML = () => `<h4>Piel</h4><div class="row">${SKINS.map(c => sw(c, S.look.skin === c, `G._lk('skin',${c})`)).join('')}</div>
    <h4>Pelo</h4><div class="row">${HAIRS.map(c => sw(c, S.look.hair === c && !S.look.bald, `G._lk('hair',${c})`)).join('')}<button class="sw" style="background:#333" onclick="G._lk('bald',1)">${S.look.bald ? '✓' : '🥚'}</button></div>
    <h4>Estilo</h4><div class="row"><button onclick="G._lk('female',0)" class="${S.look.female ? '' : 'dis'}">Pelo corto</button><button onclick="G._lk('female',1)" class="${S.look.female ? 'dis' : ''}">Pelo largo</button></div><p class="mut">La ropa se compra en ROPA URBANA (Centro).</p>`;
  let lookFrom = 0;
  G._look = fromMenu => { lookFrom = fromMenu; panel('👤 Tu personaje', lookHTML() + (fromMenu ? `<button class="big" onclick="G.close()">Listo</button>` : '')); if (fromMenu) { document.body.classList.add('look'); const p = { x: P.x, z: P.z }; let ang = P.h; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; if (!W.collide(P.x + Math.sin(a) * 2, P.z + Math.cos(a) * 2, .6).hit && !W.collide(P.x + Math.sin(a) * 4, P.z + Math.cos(a) * 4, .6).hit) { ang = a; break } } P.h = ang + Math.PI; P.mesh.rotation.y = P.h; const fx = Math.sin(ang), fz = Math.cos(ang); camCine = { step: () => { }, pos: [p.x + fx * 4.2, 1.45, p.z + fz * 4.2], look: [p.x + fz * 2.4, 1.0, p.z - fx * 2.4] }; panelClose = () => { document.body.classList.remove('look'); if (inMenu) menuCam() } } };
  G._lk = (k, v) => { if (k === 'bald') S.look.bald = !S.look.bald; else if (k === 'female') S.look.female = !!v; else { S.look[k] = v; if (k === 'hair') S.look.bald = false } G.rebuildPlayer(); save(); sfx.click(); if (paused) G._tab('pj'); else G._look(lookFrom) };
  G._char = () => panel('👤 Personaje', `<div class="sk">${Object.keys(SKN).map(k => `<div><span>${SKN[k]} · nivel ${Math.floor(S.sk[k] / 25)}</span><i><em style="width:${S.sk[k]}%"></em></i></div>`).join('')}</div>
    <p class="mut">Mejoran solas: manejá rápido, disparale a cosas, pegá y corré.</p>
    <h4>❤️ Vida ${Math.round(S.hp)}/100</h4><h4>🎒 Inventario</h4><div class="list">
    <div class="it"><span class="ic">🩹</span><div><b>Botiquín × ${S.inv.botiquin}</b><small>+60 de vida · se compra en farmacias</small></div><button onclick="G._useItem('botiquin');G._tab('pj')">Usar</button></div>
    <div class="it"><span class="ic">🥪</span><div><b>Sándwich × ${S.inv.snack}</b><small>+15 de vida · en cualquier negocio</small></div><button onclick="G._useItem('snack');G._tab('pj')">Usar</button></div>
    <div class="it"><span class="ic">🔫</span><div><b>Armas</b><small>${Object.keys(S.weapons).filter(w => S.weapons[w]).map(w => w === 'pistola' ? `pistola (${S.ammo} balas)` : w).join(' · ')}</small></div></div></div>${lookHTML()}`);
  // ================= GPS: ruta por las calles hasta tu marca o la misión =================
  let gpsPts = [], gpsT = 0, wpMesh = null; const gpsLine = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xc06aff, transparent: true, opacity: .85, depthTest: false })); gpsLine.renderOrder = 9; scene.add(gpsLine);
  function setWp() { if (wpMesh) scene.remove(wpMesh); wpMesh = S.wp ? W.marker(S.wp[0], S.wp[1], 0xc06aff, '📍 Tu marca') : null }
  function gpsTarget() { if (S.wp) return S.wp; if (job) return job.pt; if (carMark) { const oc = ownCar || car; return [oc.x, oc.z] } if (goal && (goal.r || race)) return [goal.x, goal.z]; const m = markers.find(m => m.story); return m ? [m.x, m.z] : null }
  function updGps(force) { gpsT -= .5; if (gpsT > 0 && !force) return; gpsT = 1; const t = gpsTarget(), c = inside ? null : cur(); gpsPts = [];
    if (t && c) { if (S.wp && hyp(S.wp[0] - c.x, S.wp[1] - c.z) < 10) { S.wp = null; setWp(); toast('📍 Llegaste a tu marca'); return }
      const ri = v => Math.max(-4, Math.min(4, Math.round(v / CELL))); let i = ri(c.x), j = ri(c.z); const ti = ri(t[0]), tj = ri(t[1]); gpsPts.push([c.x, c.z]);
      // andá primero por la calle en la que estás
      const onX = Math.abs(c.z - Math.round(c.z / CELL) * CELL) < 14; if (onX) { j = Math.round(c.z / CELL); i = ri(c.x + Math.sign(t[0] - c.x) * 40) } else { i = Math.round(c.x / CELL); j = ri(c.z + Math.sign(t[1] - c.z) * 40) }
      // si el destino está al lado de una calle, terminá por esa calle (sin pasarte a la esquina siguiente)
      const onV = Math.abs(t[0] - Math.round(t[0] / CELL) * CELL) < 20, onH = Math.abs(t[1] - Math.round(t[1] / CELL) * CELL) < 20;
      if (Math.abs(c.x - t[0]) < 20 && onV && Math.abs(c.x - Math.round(c.x / CELL) * CELL) < 14 || Math.abs(c.z - t[1]) < 20 && onH && Math.abs(c.z - Math.round(c.z / CELL) * CELL) < 14) { gpsPts.push(t) }
      else if (onV) { const I2 = Math.round(t[0] / CELL); gpsPts.push([i * CELL, j * CELL]); while (i !== I2) { i += Math.sign(I2 - i); gpsPts.push([i * CELL, j * CELL]) } gpsPts.push([I2 * CELL, t[1]]); gpsPts.push(t) }
      else if (onH) { const J2 = Math.round(t[1] / CELL); gpsPts.push([i * CELL, j * CELL]); while (j !== J2) { j += Math.sign(J2 - j); gpsPts.push([i * CELL, j * CELL]) } gpsPts.push([t[0], J2 * CELL]); gpsPts.push(t) }
      else { gpsPts.push([i * CELL, j * CELL]); while (i !== ti) { i += Math.sign(ti - i); gpsPts.push([i * CELL, j * CELL]) } while (j !== tj) { j += Math.sign(tj - j); gpsPts.push([i * CELL, j * CELL]) } gpsPts.push(t) } }
    gpsLine.geometry.dispose(); gpsLine.geometry = new T.BufferGeometry().setFromPoints(gpsPts.map(p => new T.Vector3(p[0], .35, p[1]))); gpsLine.visible = gpsPts.length > 1 }
  G._run = i => runMission(i); G._foes = () => foes; G._hitFoe = hitFoe; G._hunters = () => hunters; G._mis = () => activeMission && activeMission.id; G._goal = () => goal;
  G._gps = () => gpsPts; G._dbg = () => ({ goal, race: !!race, inside: !!inside, mission: activeMission && activeMission.id, camYaw, job: !!job });
  setWp();
  // ================= RADIO =================
  const radioB = $('radioB'); tapBtn('radioB', () => { audio(); RADIO.init(AC); const s = RADIO.next(); S.radio = RADIO.st; radioB.textContent = s ? '📻' : '🔇'; toast(s ? `📻 ${s.n}` : '📻 Radio apagada', '#c06aff'); save() });
  RADIO.onSong = s => { if (P.inCar) toast(`📻 ${s.n} · tema nuevo`, '#c06aff') };
  tapBtn('mapB', () => { sfx.click(); G.pause('mapa') }); tapBtn('mm', () => { sfx.click(); G.pause('mapa') });
  // ---------- inicio ----------
  W.spawnTraffic(S.set.q === 'ahorro' ? 16 : 26); CITY.spawnPeds(S.set.q === 'ahorro' ? 16 : 28); ENV.hour = S.hour || 3;
  refreshMarkers();
  tapBtn('exitB', () => G.enterExit()); tapBtn('phoneB', () => { sfx.click(); G.phone() }); $('mm').onclick = () => G.pause('mapa');
  if (sessionStorage.getItem('vr_go')) { sessionStorage.removeItem('vr_go'); setTimeout(G._play, 300) } else showMenu(); tapBtn('pauseB', () => { sfx.click(); G.pause('mapa') });
  // ingreso del Barrio Sur
  setInterval(() => { if (!S.sur) return; S.incomeT += 5; if (S.incomeT >= 300) { S.incomeT = 0; S.money += 250; toast('👑 El Barrio Sur te dejó $250', '#ffd23f'); sfx.coin() } }, 5000);

  // ---------- bucle ----------
  let lastT = performance.now(), acc = 0; const FPS = S.set.q === 'ahorro' ? 30 : 60;
  function loop(now) { requestAnimationFrame(loop); const raw = (now - lastT) / 1000; if (raw < 1 / FPS - .002) return; lastT = now; const dt = Math.min(.05, raw); if (paused) return;
    let dr = null; if (car) dr = driveCar(dt); if (!P.inCar) walk(dt); P.mesh.visible = !P.inCar; lastNit = dr && dr.nit;
    const c = cur(); W.updateTraffic(dt, c.x, c.z, !P.inCar); CITY.updatePeds(dt, c, P.inCar && dr ? { x: car.x, z: car.z, vx: car.vx, vz: car.vz, sp: dr.sp } : null); CITY.update(dt); ENV.update(dt); npcAnim(dt); W.updateParts(dt); updateCops(dt); updateRace(dt); updateFight(dt);
    if (goal && goal.r && hyp(goal.x - c.x, goal.z - c.z) < goal.r && (!goal.needCar || P.inCar)) { const f = goal.ok; goal.r = 0; f() }
    { const need = goal && goal.r && goal.needCar && !P.inCar && (ownCar || car) && !inside, oc = ownCar || car; if (need && !carMark) { carMark = W.marker(oc.x, oc.z, 0x5ac8ff, '🚗 Tu auto'); updGps(true) } if (!need && carMark) { scene.remove(carMark); carMark = null; updGps(true) } if (carMark) carMark.position.set(oc.x, 0, oc.z) }
    const fadeB = m => { m.userData.ring.rotation.z += dt; const d = hyp(m.position.x - camera.position.x, m.position.z - camera.position.z); m.userData.beam.material.opacity = clamp((d - 10) / 40, .02, .16) }; if (goalMark) fadeB(goalMark); markMeshes.forEach(fadeB);
    for (const f of ticks) f(dt); updFoes(dt); updHunters(dt); updLife(dt, !P.inCar && P.running && P.spd > 5); updJob(dt); updEvents(dt); updGps(); if (AC && RADIO.st) RADIO.volume(P.inCar && S.set.sound && !camCine ? .55 : 0);
    actT -= dt; if (actT <= 0) { actT = .15; acts = computeActs(); drawActs() } updCombat(dt); if (inside) G._cashier.userData.anim(dt, 0, G._cashier.userData.robbed ? 'hands' : null); updateCam(dt); hud(dt, dr); if (Math.floor(now / 250) !== Math.floor((now - raw * 1000) / 250)) drawMini(); W.render() }
  requestAnimationFrame(loop);
  setTimeout(() => { const l = $('loading'); if (l) { l.classList.add('out'); setTimeout(() => l.remove(), 500) } }, 200);
})();
