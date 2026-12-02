// Río Dorado 3D — acertijos: la Puerta de Cristal y el Cofre del Faro
(function () {
  const T = THREE, S = () => G._S(), esc = t => G.esc(t), fmt = n => G.fmt(n);
  const objs = []; let door = null, chest = null;
  G.nearObj = p => { let b = null, bd = 1e9; for (const o of objs) { if (o.hide && o.hide()) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < o.r && d < bd) { bd = d; b = o } } return b };
  // ================= Puerta de Cristal (Caverna Secreta) =================
  const ORDER = ['Malaquita', 'Azurita', 'Amatista']; let slots = [];
  function buildDoor() { const K = W.K, x = -114 * K, z = -64.9 * K, y = W.H(x, z), sc = W.scene(), g = new T.Group();
    const slab = new T.Mesh(new T.BoxGeometry(1.4, 9, 8 * K), W.mat(0x5a5a6a)); slab.position.y = 4.5; slab.castShadow = true; g.add(slab);
    const frame = new T.Mesh(new T.BoxGeometry(2, 1.2, 9 * K), W.mat(0x3a3a48)); frame.position.y = 9.4; g.add(frame);
    const gems = [0, 1, 2].map(i => { const m = new T.Mesh(new T.OctahedronGeometry(.45), new T.MeshLambertMaterial({ color: 0x2a2a34, emissive: 0x000000 })); m.position.set(.8, 5.2, (i - 1) * 1.6); g.add(m); return m });
    const lock = new T.Mesh(new T.OctahedronGeometry(.55), new T.MeshLambertMaterial({ color: 0x9ad8ff, emissive: 0x103040 })); lock.scale.set(.6, 1.2, .6); lock.position.set(.8, 3.2, 0); g.add(lock);
    const lab = W.textSprite('🚪 Puerta de Cristal', { size: .6, bg: 'rgba(30,40,70,.8)' }); lab.position.y = 10.8; g.add(lab);
    g.position.set(x, y, z); sc.add(g); const sol = { x0: x - 1.2, x1: x + 1.2, z0: z - 4.6 * K, z1: z + 4.6 * K };
    door = { g, slab, gems, lock, sol, x, z, y }; if (S().doors && S().doors.secret) openDoor(true); else W.solids.push(sol);
    objs.push({ x: x + 2.5, z, r: 5, label: '🚪 Puerta', sub: 'Una puerta de piedra con tres huecos', fn: doorPanel, hide: () => S().doors && S().doors.secret }) }
  function openDoor(instant) { const s = S(); s.doors = s.doors || {}; s.doors.secret = 1; const i = W.solids.indexOf(door.sol); if (i >= 0) W.solids.splice(i, 1);
    door.gems.forEach((m, k) => { const c = R.byName[ORDER[k]].c; m.material.color.set(c); m.material.emissive.set(c) }); door.lock.material.emissive.setHex(0x40a0ff);
    if (instant) { door.slab.position.y = -5; return } const t0 = performance.now(); (function fr(t) { const k = Math.min(1, (t - t0) / 2500); door.slab.position.y = 4.5 - 9.5 * k; W.camShake(.25); if (k < 1) requestAnimationFrame(fr) })(t0) }
  const R = RD;
  function doorPanel() { G.setLast(doorPanel); const s = S(), have = [...new Set(s.inv.map(i => i.m))].sort((a, b) => R.byName[a].r - R.byName[b].r), key = !!s.keys.secreta;
    const slotH = [0, 1, 2].map(i => { const n = slots[i], m = n && R.byName[n]; return `<div class="slotp ${n ? 'on' : ''}" style="${m ? `border-color:${m.c};box-shadow:0 0 12px ${m.c}` : ''}">${m ? `<i class="gm" style="background:${m.c}"></i><small>${esc(n)}</small>` : '<small>vacío</small>'}</div>` }).join('');
    G.panel('🚪 Puerta de Cristal', `<p class="say">Tallado en la piedra: <i>"Tres piedras de esta cueva abren el paso. Ponelas como se despide el arcoíris: sus tres últimos colores, en orden."</i></p>
      <p class="mut">Abajo hay una cerradura con forma de cristal. ${key ? '🗝 Tu Llave de Cristal brilla al acercarla.' : 'No tenés nada que entre ahí… todavía.'}</p>
      <div class="slotrow">${slotH}</div>
      <div class="bon">${have.length ? have.map(n => `<button class="sm" style="border:2px solid ${R.byName[n].c}" onclick="G.doorPut('${esc(n)}')">${esc(n)}</button>`).join('') : '<span>No tenés minerales para poner</span>'}</div>
      <button class="big ${slots.length === 3 ? '' : 'dis'}" onclick="G.doorTry()">Empujar la puerta</button><button class="big dis" onclick="G.doorClear()">Sacar las piedras</button>`) }
  G.doorPut = n => { if (slots.length >= 3) return; slots.push(n); G.sfx.click(); door.gems[slots.length - 1].material.color.set(R.byName[n].c); doorPanel() };
  G.doorClear = () => { slots = []; door.gems.forEach(m => m.material.color.setHex(0x2a2a34)); doorPanel() };
  G.doorTry = () => { const s = S(); if (slots.length < 3) return; const ok = slots.every((n, i) => n === ORDER[i]);
    if (!ok) { G.sfx.err(); W.camShake(.3); G.toast('Las piedras se apagan y caen al suelo. Ese no es el orden…', '#ff9a5a'); G.doorClear(); return }
    if (!s.keys.secreta) { G.sfx.err(); G.toast('Las piedras brillan… pero la cerradura de cristal sigue cerrada. Falta la Llave de Cristal', '#7ad8ff'); return }
    for (const n of ORDER) { const it = s.inv.find(i => i.m === n); if (!it) { G.toast(`Te falta ${n} en la bolsa`, '#ff5a5a'); return } }
    for (const n of ORDER) { const it = s.inv.find(i => i.m === n); s.inv.splice(s.inv.indexOf(it), 1) } slots = []; G.close(); openDoor(false); G.save();
    G.sfx.lvl(); G.big('🚪 ¡LA PUERTA SE ABRE!', 'Descubriste el camino a la Caverna Secreta', '#9ad8ff'); G.addPass && G.addPass(150) };
  // ================= Cofre del Faro y las piedras viejas =================
  const SYM = ['🌊', '☀️', '⭐', '🌙'], DECOY = ['🔥', '🍀'];
  function buildChest() { const K = W.K, sc = W.scene(); const c = W.coastPt('main', -.62, -16), y = W.H(c[0], c[1]), g = new T.Group();
    const box = new T.Mesh(new T.BoxGeometry(1.8, 1.1, 1.2), W.mat(0x7a4a22)); box.position.y = .55; g.add(box); const lid = new T.Mesh(new T.BoxGeometry(1.9, .45, 1.3), W.mat(0x8a5a2a)); lid.position.y = 1.3; g.add(lid);
    const band = new T.Mesh(new T.BoxGeometry(1.95, .15, 1.35), W.mat(0xd8b040, { metalness: .6 })); band.position.y = 1.08; g.add(band); g.position.set(c[0], y, c[1]); sc.add(g); chest = { g, lid };
    if (S().doors && S().doors.chest) lid.rotation.x = -1.2;
    objs.push({ x: c[0], z: c[1], r: 3.5, label: '🧰 Cofre', sub: 'Un cofre viejo al pie del faro', fn: chestPanel });
    // cuatro piedras con pistas, repartidas por la isla
    const spots = [[2, 7, 0], [1, -8, 1], [5, 9, 2], [6, -6, 3]];
    for (const [zn, off, idx] of spots) { const d = W.ZPOS[zn].dig, ang = idx * 1.7 + .5; let x = d[0] + Math.cos(ang) * Math.abs(off) * K, z = d[1] + Math.sin(ang) * Math.abs(off) * K; if (zn === 6) { x = (CAVEENT[0] + 5) * K; z = (CAVEENT[1] + 3) * K }
      const yy = W.H(x, z), st = new T.Mesh(new T.CylinderGeometry(.7, .9, 2.2, 6), W.mat(0x8a8a80)); st.position.set(x, yy + 1.1, z); st.rotation.z = .08; sc.add(st);
      const rune = new T.Mesh(new T.PlaneGeometry(.8, .8), new T.MeshBasicMaterial({ color: 0x9ae8ff, transparent: true, opacity: .7 })); rune.position.set(x, yy + 1.5, z); rune.lookAt(x + 5, yy + 1.5, z); sc.add(rune);
      const num = ['I', 'II', 'III', 'IV'][idx], sym = SYM[idx];
      objs.push({ x, z, r: 3, label: '📜 Leer', sub: 'Una piedra muy vieja', fn: () => { G.sfx.click(); const s = S(); s.runes = s.runes || {}; s.runes[idx] = 1; G.save(); G.big(`${num} · ${sym}`, 'Grabado en una piedra antigua', '#9ae8ff') } }) } }
  const CAVEENT = [-60, -42];
  let code = [];
  function chestPanel() { G.setLast(chestPanel); const s = S(); if (s.doors && s.doors.chest) return G.panel('🧰 Cofre del Faro', '<p class="say">Está vacío. Ya te llevaste el tesoro del faro.</p>');
    const seen = Object.keys(s.runes || {}).length;
    G.panel('🧰 Cofre del Faro', `<p class="say">En la tapa dice: <i>"Cuatro piedras viejas guardan el orden. Están donde el agua trabaja."</i></p><p class="mut">Piedras que leíste: ${seen} / 4</p>
      <div class="slotrow">${[0, 1, 2, 3].map(i => `<div class="slotp ${code[i] ? 'on' : ''}"><b style="font-size:26px">${code[i] || '?'}</b><small>${['I', 'II', 'III', 'IV'][i]}</small></div>`).join('')}</div>
      <div class="bon">${[...SYM, ...DECOY].sort().map(x => `<button class="sm" style="font-size:20px" onclick="G.chestPut('${x}')">${x}</button>`).join('')}</div>
      <button class="big ${code.length === 4 ? '' : 'dis'}" onclick="G.chestTry()">Abrir</button><button class="big dis" onclick="G.chestClear()">Borrar</button>`) }
  G.chestPut = x => { if (code.length < 4) { code.push(x); G.sfx.click(); chestPanel() } };
  G.chestClear = () => { code = []; chestPanel() };
  G.chestTry = () => { const s = S(); if (code.join('') !== SYM.join('')) { G.sfx.err(); G.toast('El candado no se mueve. Ese no es el orden…', '#ff9a5a'); code = []; return chestPanel() }
    s.doors = s.doors || {}; s.doors.chest = 1; code = []; const v = Math.round(3000 * Math.pow(s.lv, 2.2)); s.money += v; s.shards += 600; s.totems.tluck += 3; G.save(); G.close();
    const t0 = performance.now(); (function fr(t) { const k = Math.min(1, (t - t0) / 800); chest.lid.rotation.x = -1.2 * k; if (k < 1) requestAnimationFrame(fr) })(t0);
    G.sfx.lvl(); G.big('🧰 ¡EL TESORO DEL FARO!', `+$${fmt(v)} · 💎 600 · 3 Tótems de Suerte`, '#ffd23f'); G.addPass && G.addPass(150) };
  // sonido de gotas en la cueva
  W.onDrip = d => { if (d < 14) G.tone(1400 + Math.random() * 900, .08, 'sine', .05 * (1 - d / 14)) };
  function init() { if (!window.W || !W.player || !W.player() || !G._S || !W.scene) return setTimeout(init, 300); buildDoor(); buildChest() }
  init();
})();
