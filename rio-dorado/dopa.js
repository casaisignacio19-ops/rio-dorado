// Río Dorado 3D — dopamina: críticos, PERFECTOS en llamas, Veta Madre, Gólem de Oro, racha diaria,
// tragamonedas, logros con medallas, lluvia de minerales y modo AFK
(function () {
  const T = THREE, R = RD, $ = id => document.getElementById(id), S = () => G._S(), fmt = n => G.fmt(n), esc = t => G.esc(t), now = () => Date.now();
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const tone = (...a) => G.tone(...a);
  function pop(txt, col, big) { const d = document.createElement('div'); d.className = 'pop' + (big ? ' big' : ''); d.innerHTML = txt; d.style.color = col; d.style.left = (innerWidth * rnd(.38, .58)) + 'px'; d.style.top = (innerHeight * rnd(.32, .45)) + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1300) }
  function chip(id) { let c = $(id); if (!c) { c = document.createElement('div'); c.id = id; c.className = 'dchip'; $('dchips').appendChild(c) } return c }
  const visitedBest = () => { const s = S(); let b = 1; for (const z of [1, 2, 3, 4, 5, 7, 6, 13, 8, 10, 12, 9, 11]) if (s.zones[z] && !G.digZoneOK(z)) b = z; return b };
  function mineralOf(minR, z) { const s = S(), pool = R.M.filter(m => m.r >= minR && m.r <= minR + 1 && m.z.some(q => q === z || s.zones[q])); const m = pick(pool.length ? pool : R.M.filter(m => m.r >= minR)); return { id: s.nid++, m: m.n, kg: +(rnd(.2, 1.4)).toFixed(2), mod: null, lock: G.autoLock(m.n) } }
  function give(it) { const s = S(); s.found[it.m] = 1; if (s.inv.length < G.stats().bag) s.inv.push(it); else if (s.chest.length < (G.chestCap ? G.chestCap() : 50)) s.chest.push(it); else { s.money += G.value(it); return '(vendido: bolsa y cofre llenos)' } return '' }
  const st = () => { const s = S(); s.dp = s.dp || { crit: 0, veta: 0, boss: 0, slotW: 0, slotJ: 0, rain: 0, ach: {}, fireMax: 0, ds: 0, dd: 0, rc: [0, 0, 0, 0, 0, 0, 0] }; return s.dp };

  // ================= 💥 golpes críticos =================
  G.digCrit = q => { const r = Math.random(), boost = vetaOn() ? 2 : 1; let m = r < .006 * boost ? 10 : r < .03 * boost ? 5 : r < .09 * boost ? 3 : 1; if (m > 1) critFx(m, 'pala'); return m };
  function critFx(m, what) { st().crit++; const col = m >= 10 ? '#ff4f7a' : m >= 5 ? '#ffc23d' : '#7ad8ff'; pop(`💥 CRÍTICO x${m}`, col, m >= 5); W.camShake(m >= 10 ? .9 : m >= 5 ? .5 : .25); const p = W.player(); W.burst(p.x, p.y + 1, p.z, parseInt(col.slice(1), 16), 10 + m * 3, 5, 7);
    [0, 4, 7, 12].slice(0, m >= 10 ? 4 : m >= 5 ? 3 : 2).forEach((s2, i) => tone(660 * Math.pow(2, s2 / 12), .12, 'square', .1, 0, i * .05)) }
  let panCritM = 1;
  G.panNX = () => { const r = Math.random(); panCritM = r < .01 ? 5 : r < .06 ? 3 : r < .14 ? 2 : 1; if (panCritM > 1) setTimeout(() => critFx(panCritM, 'batea'), 50); return panCritM * (vetaOn() ? 3 : 1) };

  // ================= 🔥 PERFECTOS en llamas =================
  const FIRE = [[35, 5, '#ff3ad0'], [20, 3, '#ff4f2a'], [10, 2, '#ff8a2a'], [5, 1.5, '#ffc23d']];
  const fireOf = n => FIRE.find(f => n >= f[0]);
  G.fireLuck = () => { const f = fireOf(G.streak()); return f ? (G.stats().autoPilot ? Math.min(2, f[1]) : f[1]) : 1 };
  let lastFire = 0;
  G.onStrike = (z, q, crit) => { const n = G.streak(), f = fireOf(n), p = W.player(); st().fireMax = Math.max(st().fireMax, n);
    if (f) { W.burst(p.x + Math.sin(p.face) * 1.1, p.y + .6, p.z + Math.cos(p.face) * 1.1, parseInt(f[2].slice(1), 16), 6 + f[1] * 3, 3, 6); if (f[1] !== lastFire) { pop(`🔥 RACHA x${f[1]}`, f[2], f[1] >= 3); tone(330 * f[1], .25, 'sawtooth', .08) } }
    lastFire = f ? f[1] : 0; bossHit(z, q, crit) };
  function fireTick() { const n = G.streak(), f = fireOf(n), c = chip('fireC'); if (f) { c.style.display = 'block'; c.style.borderColor = f[2]; c.innerHTML = `🔥 ${n} PERFECTOS · suerte x${G.fireLuck()}`; c.classList.toggle('hot', f[1] >= 3) } else if (n >= 2) { c.style.display = 'block'; c.style.borderColor = '#666'; c.innerHTML = `🔥 ${n} · a los 5 se prende`; c.classList.remove('hot') } else c.style.display = 'none' }

  // ================= 🌟 Veta Madre =================
  let vetaEnd = 0; const vetaOn = () => vetaEnd > now();
  G.luckX = () => vetaOn() ? 5 : 1; G.strX = () => vetaOn() ? 3 : 1;
  function startVeta() { vetaEnd = now() + 30000; st().veta++; G.big('🌟 ¡VETA MADRE!', '30 segundos: suerte x5, el triple de minerales y fuerza x3', '#ffd23f'); document.body.classList.add('veta');
    for (let i = 0; i < 12; i++) setTimeout(() => tone(523 * Math.pow(2, [0, 4, 7, 12, 16, 19][i % 6] / 12), .12, 'square', .12), i * 70); W.camShake(1); coins(40) }
  function coins(n) { for (let i = 0; i < n; i++) setTimeout(() => { const d = document.createElement('div'); d.className = 'rcoin'; d.textContent = pick(['🪙', '💰', '✨', '🪙']); d.style.left = rnd(0, 100) + 'vw'; d.style.animationDuration = rnd(1.2, 2.4) + 's'; document.body.appendChild(d); setTimeout(() => d.remove(), 2600) }, i * 45) }
  function vetaTick() { const c = chip('vetaC'); if (vetaOn()) { c.style.display = 'block'; c.innerHTML = `🌟 VETA MADRE · ${Math.ceil((vetaEnd - now()) / 1000)}s`; if (Math.random() < .05) coins(3) } else { c.style.display = 'none'; document.body.classList.remove('veta') } }
  G.onPanZ = (z, items) => { const d = st(); items.forEach(q => d.rc[q.m.r] = (d.rc[q.m.r] || 0) + 1); if (!vetaOn() && Math.random() < (S().set.auto && G.stats().autoPilot ? .004 : .009)) setTimeout(startVeta, 1600) };

  // ================= 👹 Gólem de Oro (jefe) =================
  let boss = null, nextBoss = now() + rnd(4, 7) * 60000;
  function golemMesh() { const g = new T.Group(), gold = W.mat(0xffc23d), dark = W.mat(0xa0701a), eye = new T.MeshBasicMaterial({ color: 0xff2a2a });
    const box = (w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b };
    box(2.6, 2.8, 1.8, gold, 0, 3.2, 0); box(1.8, 1.4, 1.5, gold, 0, 5.3, 0); box(.35, .25, .1, eye, -.4, 5.4, .76); box(.35, .25, .1, eye, .4, 5.4, .76);
    const aL = box(.9, 2.6, .9, dark, -1.9, 3.2, 0), aR = box(.9, 2.6, .9, dark, 1.9, 3.2, 0); box(1, 1.9, 1, dark, -.7, .95, 0); box(1, 1.9, 1, dark, .7, .95, 0);
    [[-.6, 4, .92], [.7, 2.6, .92], [0, 3.3, .92]].forEach(([x, y, z]) => { const c = new T.Mesh(new T.OctahedronGeometry(.3), W.mat(0x7ad8ff)); c.position.set(x, y, z); g.add(c) });
    const lab = W.textSprite('👹 Gólem de Oro', { size: .7, bg: 'rgba(120,20,20,.85)' }); lab.position.y = 7.2; g.add(lab); g.scale.setScalar(1.5); return { g, aL, aR } }
  function spawnBoss() { const s = S(), p = W.player(); let z = W.zoneAt(p.x, p.z).dig || G.panZone() || visitedBest(); if (!W.ZPOS[z]) z = 1;
    const d = W.ZPOS[z].dig, a = rnd(0, 6.28), x = d[0] + Math.cos(a) * 7, zz = d[1] + Math.sin(a) * 7, m = golemMesh(), hp = Math.max(40, G.stats().digStr * 45);
    m.g.position.set(x, W.H(x, zz), zz); W.scene().add(m.g); boss = { ...m, x, z: zz, zone: z, hp, max: hp, mine: 0, end: now() + 180000, t: 0 };
    G.big('👹 ¡APARECIÓ EL GÓLEM DE ORO!', `En ${R.ZONES[z].n}. Cavá cerca de él para pegarle: 3 minutos`, '#ff5a5a'); tone(110, 1, 'sawtooth', .2); W.camShake(.8) }
  function bossHit(z, q, crit) { if (!boss) return; const p = W.player(); if (Math.hypot(p.x - boss.x, p.z - boss.z) > 16) return; const dmg = G.stats().digStr * q * (crit || 1) * (G.fireLuck() > 1 ? 1.3 : 1);
    boss.hp -= dmg; boss.mine += dmg; pop(`-${fmt(dmg)}`, '#ff6a6a'); W.burst(boss.x, W.H(boss.x, boss.z) + 4, boss.z, 0xffc23d, 10, 4, 6); tone(180, .1, 'square', .1); boss.hitT = .25; if (boss.hp <= 0) bossDie() }
  function bossDie() { const b = boss; boss = null; W.scene().remove(b.g); const s = S(), share = Math.max(.1, Math.min(1, b.mine / b.max)), money = Math.round(2000 * Math.pow(s.lv, 2.1) * share), shards = Math.round(60 + 140 * share);
    s.money += money; s.shards += shards; st().boss++; const loot = [mineralOf(share > .6 ? 5 : 4, b.zone)]; if (share > .3) loot.push(mineralOf(4, b.zone)); if (Math.random() < share * .25) loot.push(mineralOf(6, b.zone)); loot.forEach(give);
    W.burst(b.x, W.H(b.x, b.z) + 3, b.z, 0xffd23f, 80, 10, 12); W.camShake(1.2); coins(35); [0, 4, 7, 12, 16].forEach((s2, i) => tone(392 * Math.pow(2, s2 / 12), .3, 'triangle', .18, 0, i * .1));
    G.big('🏆 ¡GÓLEM DERROTADO!', `Tu parte: ${Math.round(share * 100)}% · +$${fmt(money)} · 💎 ${shards}`, '#ffd23f');
    setTimeout(() => { if (!G.isOpen()) G.panel('🏆 Botín del Gólem', `<div class="bon"><span>Le pegaste el ${Math.round(share * 100)}%</span><span>+$${fmt(money)}</span><span>💎 +${shards}</span></div><div class="list">${loot.map(i => `<div class="it"><i class="gm" style="background:${R.byName[i.m].c}"></i><div class="in"><b style="color:${R.RAR[R.byName[i.m].r].c}">${esc(i.m)}</b><small>${R.RAR[R.byName[i.m].r].n}</small></div></div>`).join('')}</div>`) }, 2000); G.save() }
  function bossTick(dt) { if (!boss) { if (now() > nextBoss && !G.isOpen() && !W.afk) { nextBoss = now() + rnd(9, 13) * 60000; spawnBoss() } $('bossB').style.display = 'none'; return }
    boss.t += dt; const g = boss.g, p = W.player(); g.rotation.y = Math.atan2(p.x - boss.x, p.z - boss.z); g.position.y = W.H(boss.x, boss.z) + Math.abs(Math.sin(boss.t * 2)) * .3; boss.aL.rotation.x = Math.sin(boss.t * 3) * .6; boss.aR.rotation.x = -Math.sin(boss.t * 3) * .6;
    if (boss.hitT > 0) { boss.hitT -= dt; g.position.x = boss.x + (Math.random() - .5) * .4 } else g.position.x = boss.x;
    boss.hp -= boss.max / 220 * dt; if (Math.random() < dt * .25) { const bs = G._bots ? G._bots() : []; const b = bs.length && pick(bs); b && b.ch && W.bubble(b.ch, pick(['vamos con el gólem!!', 'le pego desde acá', 'dale que se escapa', 'que tanque es'])) } if (boss.hp <= 0) return bossDie();
    const left = boss.end - now(); if (left <= 0) { W.scene().remove(g); boss = null; G.big('💨 El Gólem se escapó', 'La próxima pegale más rápido', '#aaa'); return }
    const bb = $('bossB'); bb.style.display = 'block'; bb.innerHTML = `👹 Gólem de Oro · ${R.ZONES[boss.zone].n} · ${Math.ceil(left / 1000)}s<div class="bar"><div style="width:${Math.max(0, boss.hp / boss.max * 100)}%"></div></div><small>Tu daño: ${Math.round(boss.mine / boss.max * 100)}%</small>` }

  // ================= 🧲 lluvia de minerales =================
  let rain = null, nextRain = now() + rnd(6, 9) * 60000; const OCT = new T.OctahedronGeometry(.45);
  function startRain() { const p = W.player(), z = W.zoneAt(p.x, p.z).dig || G.panZone() || visitedBest(); rain = { gems: [], end: now() + 25000, z, got: 0, spawned: 0 }; G.big('🧲 ¡LLUVIA DE MINERALES!', 'Caen minerales del cielo: corré a juntarlos', '#7ad8ff'); tone(880, .3, 'triangle', .15) }
  function rainTick(dt) { if (!rain) { if (now() > nextRain && !G.isOpen() && !W.afk) { nextRain = now() + rnd(8, 12) * 60000; startRain() } chip('rainC').style.display = 'none'; return }
    const p = W.player(), c = chip('rainC'); c.style.display = 'block'; c.innerHTML = `🧲 Lluvia · juntaste ${rain.got} · ${Math.max(0, Math.ceil((rain.end - now()) / 1000))}s`;
    if (now() < rain.end - 6000 && rain.spawned < 30 && Math.random() < dt * 2) { const it = G.roll(rain.z, G.stats().luck * 2, G.stats()), m = R.byName[it.m], col = parseInt(m.c.slice(1), 16), x = p.x + rnd(-16, 16), zz = p.z + rnd(-16, 16), h = W.H(x, zz);
      if (h > -.5) { const mesh = new T.Mesh(OCT, new T.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: .5 })); mesh.scale.setScalar(1 + m.r * .15); mesh.position.set(x, h + 25, zz); W.scene().add(mesh); rain.gems.push({ mesh, it, m, g: h + .6, t: 0 }); rain.spawned++ } }
    for (let i = rain.gems.length - 1; i >= 0; i--) { const q = rain.gems[i]; q.t += dt; q.mesh.rotation.y += dt * 3; if (q.mesh.position.y > q.g) q.mesh.position.y = Math.max(q.g, q.mesh.position.y - dt * 22); else q.mesh.position.y = q.g + Math.sin(q.t * 4) * .15;
      if (Math.hypot(p.x - q.mesh.position.x, p.z - q.mesh.position.z) < 2.4) { W.scene().remove(q.mesh); rain.gems.splice(i, 1); rain.got++; st().rain++; const note = give(q.it); pop(`+ ${esc(q.it.m)}`, R.RAR[q.m.r].c, q.m.r >= 4); tone(1000 + q.m.r * 150, .08, 'triangle', .12); W.burst(p.x, p.y + 1, p.z, parseInt(q.m.c.slice(1), 16), 12, 3, 5); if (note && q.m.r >= 3) G.feed(note, '#ff9a5a') } }
    if (now() > rain.end) { rain.gems.forEach(q => W.scene().remove(q.mesh)); if (rain.got) G.feed(`🧲 Juntaste ${rain.got} minerales de la lluvia`, '#7ad8ff'); rain = null } }

  // ================= 🔥 racha diaria =================
  const today = () => Math.floor((now() - 3 * 36e5) / 864e5);
  const DAYR = d => { const lv = S().lv; return [{ t: `$${fmt(400 * lv * lv)}`, f: s => s.money += 400 * lv * lv }, { t: '💎 40', f: s => s.shards += 40 }, { t: `$${fmt(1200 * lv * lv)} + 🪄x2`, f: s => { s.money += 1200 * lv * lv; s.sellScrolls = (s.sellScrolls || 0) + 2 } }, { t: '💎 100', f: s => s.shards += 100 },
    { t: '🎯 Pulso Perfecto 15 min', f: s => s.pot.hperf = Math.max(now(), s.pot.hperf || 0) + 15 * 60000 }, { t: `$${fmt(5000 * lv * lv)} + 💎 150`, f: s => { s.money += 5000 * lv * lv; s.shards += 150 } }, { t: '👑 Mineral MÍTICO + 💎 500', f: s => { s.shards += 500; give(mineralOf(5, visitedBest())) } }][d] };
  G.daily = () => { G.setLast(G.daily); const d = st(), ready = d.dd !== today(), cur = ready ? (d.dd === today() - 1 ? d.ds % 7 : 0) : (d.ds - 1) % 7;
    G.panel('🔥 Racha diaria', `<p class="say">"Entrá todos los días: el premio crece. Si faltás un día, vuelve al día 1."</p><div class="days">${[0, 1, 2, 3, 4, 5, 6].map(i => `<div class="day ${i < cur || (!ready && i === cur) ? 'got' : ''} ${ready && i === cur ? 'now' : ''}"><b>Día ${i + 1}</b><small>${DAYR(i).t}</small></div>`).join('')}</div>
      <p class="mut">Racha actual: ${d.ds} día${d.ds === 1 ? '' : 's'}</p>${ready ? '<button class="big" onclick="G.claimDay()">¡Reclamar!</button>' : '<button class="big dis">Volvé mañana</button>'}`, 'wide') };
  G.claimDay = () => { const d = st(), s = S(); if (d.dd === today()) return; d.ds = d.dd === today() - 1 ? d.ds + 1 : 1; d.dd = today(); const i = (d.ds - 1) % 7, r = DAYR(i); r.f(s);
    G.big(`🔥 DÍA ${d.ds} DE RACHA`, r.t, '#ff8a2a'); coins(20); G.sfx.lvl(); G.save(); G.daily() };

  // ================= 🎰 tragamonedas =================
  const SYM = [['⛏', 30, 4], ['🪙', 25, 6], ['💎', 15, 12], ['🔮', 10, 25], ['🌟', 5, 60], ['👑', 2, 200]], TOT = SYM.reduce((a, s) => a + s[1], 0);
  const spinSym = () => { let r = Math.random() * TOT; for (const s of SYM) { r -= s[1]; if (r <= 0) return s } return SYM[0] };
  let slotBusy = false, slotBet = 10;
  G.slots = () => { G.setLast(G.slots); const s = S();
    G.panel('🎰 Tragamonedas', `<p class="say">"Tres iguales y te llevás el premio. Dos iguales: te devuelvo lo apostado."</p><div class="reels"><div class="reel" id="r0">⛏</div><div class="reel" id="r1">💎</div><div class="reel" id="r2">👑</div></div><p id="slotMsg" class="mut" style="text-align:center">💎 ${fmt(s.shards)}</p>
      <div class="row2">${[10, 50, 200, 1000].map(b => `<button class="${slotBet === b ? 'lk' : ''}" onclick="G.slotBet(${b})">💎 ${b}</button>`).join('')}</div><button class="big" onclick="G.spinSlots()">🎰 ¡GIRAR! (💎 ${slotBet})</button>
      <small class="mut">${SYM.map(q => `${q[0]}${q[0]}${q[0]} x${q[2]}`).join(' · ')}${' · 👑👑👑 también da un mineral MÍTICO'}</small>`) };
  G.slotBet = b => { slotBet = b; G.slots() };
  G.spinSlots = () => { const s = S(); if (slotBusy) return; if (s.shards < slotBet) { G.sfx.err(); return G.toast('Te faltan esquirlas 💎', '#ff5a5a') } s.shards -= slotBet; slotBusy = true; const res = [spinSym(), spinSym(), spinSym()], bet = slotBet;
    if (Math.random() < .12) res[2] = res[1] = res[0]; // un empujoncito para que se sienta vivo
    const els = [0, 1, 2].map(i => $('r' + i)); let t = 0; const iv = setInterval(() => { t++; els.forEach((e, i) => { if (e && t < 8 + i * 6) { e.textContent = pick(SYM)[0]; e.classList.add('spin') } else if (e && t === 8 + i * 6) { e.textContent = res[i][0]; e.classList.remove('spin'); tone(300 + i * 120, .08, 'square', .1) } }); if (t % 2) tone(900, .02, 'square', .04);
      if (t >= 22) { clearInterval(iv); slotBusy = false; let win = 0, msg = '';
        if (res[0] === res[1] && res[1] === res[2]) { win = bet * res[0][2]; st().slotW++; msg = `¡${res[0][0]}${res[0][0]}${res[0][0]}! +💎 ${fmt(win)}`; if (res[0][0] === '👑') { st().slotJ++; const it = mineralOf(5, visitedBest()); give(it); msg += ` + ${it.m}`; G.big('👑 ¡JACKPOT!', msg, '#ff4f7a'); coins(50); W.camShake(1) } else { G.big('🎰 ¡GANASTE!', msg, '#ffd23f'); coins(15) } [0, 4, 7, 12].forEach((q, i) => tone(523 * Math.pow(2, q / 12), .2, 'triangle', .16, 0, i * .08)) }
        else if (res[0] === res[1] || res[1] === res[2] || res[0] === res[2]) { win = bet; msg = 'Dos iguales: recuperás lo apostado' } else msg = 'Nada… ¿otra?';
        s.shards += win; const m = $('slotMsg'); if (m) m.innerHTML = `${msg}<br>💎 ${fmt(s.shards)}`; G.save() } }, 70) };

  // ================= 🏆 logros =================
  const A = []; const ach = (id, n, d, ok, rw) => A.push({ id, n, d, ok, rw });
  const tiers = (base, name, desc, val, steps, ic) => steps.forEach((v, i) => ach(base + i, `${ic} ${name} ${['I', 'II', 'III', 'IV', 'V', 'VI'][i]}`, desc.replace('#', fmt(v)), s => val(s) >= v, 20 + i * 40));
  tiers('pans', 'Batero', 'Lavá # bateas', s => s.stats.pans, [10, 100, 500, 2000, 10000], '🌀');
  tiers('earn', 'Magnate', 'Ganá $#', s => s.stats.earned, [1e4, 1e6, 1e8, 1e10, 1e12], '💰');
  tiers('perf', 'Pulso firme', 'Hacé # PERFECTOS', s => s.stats.perfects || 0, [10, 100, 1000, 5000], '🎯');
  tiers('fire', 'En llamas', 'Racha de # PERFECTOS seguidos', s => (s.dp || {}).fireMax || 0, [5, 10, 20, 35], '🔥');
  tiers('found', 'Coleccionista', 'Encontrá # minerales distintos', s => Object.keys(s.found).length, [10, 25, 50, 73], '📖');
  tiers('mus', 'Curador', 'Doná # minerales al museo', s => Object.keys(s.museum).length, [5, 20, 50, 73], '🏛');
  tiers('lv', 'Veterano', 'Llegá a nivel #', s => s.lv, [10, 25, 50, 100, 150], '⭐');
  tiers('crit', 'Golpe crítico', 'Hacé # críticos', s => (s.dp || {}).crit || 0, [1, 50, 500], '💥');
  tiers('boss', 'Cazagólems', 'Derrotá # Gólems de Oro', s => (s.dp || {}).boss || 0, [1, 5, 25], '👹');
  tiers('veta', 'Veta Madre', 'Encontrá # Vetas Madre', s => (s.dp || {}).veta || 0, [1, 5, 20], '🌟');
  tiers('rain', 'Atrapalluvia', 'Juntá # minerales de la lluvia', s => (s.dp || {}).rain || 0, [10, 100, 500], '🧲');
  tiers('day', 'Constante', 'Racha diaria de # días', s => (s.dp || {}).ds || 0, [3, 7, 30], '📅');
  tiers('zones', 'Explorador', 'Visitá # zonas', s => Object.keys(s.zones).length, [3, 7, 13], '🗺');
  ach('slot1', '🎰 Primera vez', 'Ganá en el tragamonedas', s => (s.dp || {}).slotW >= 1, 30); ach('slotJ', '👑 Jackpot', 'Sacá 👑👑👑 en el tragamonedas', s => (s.dp || {}).slotJ >= 1, 300);
  ['Épico', 'Legendario', 'Mítico', 'Exótico'].forEach((n, i) => ach('rar' + i, `💠 Primer ${n}`, `Encontrá un mineral ${n}`, s => ((s.dp || {}).rc || [])[i + 3] > 0 || R.M.some(m => m.r === i + 3 && s.found[m.n]), [40, 100, 300, 1000][i]));
  ach('legend', '👑 Leyenda del río', 'Forjá la Corona de la Leyenda', s => s.owned.pan.includes(R.PANS.findIndex(p => p.shop === 'leyenda')), 500);
  let achT = 0, medQ = [];
  function achTick(dt) { achT -= dt; if (achT > 0) return; achT = 2; const s = S(), d = st(); for (const a of A) if (!d.ach[a.id]) { let ok = false; try { ok = a.ok(s) } catch (e) { } if (ok) { d.ach[a.id] = now(); s.shards += a.rw; medQ.push(a) } } if (medQ.length) medal() }
  let medBusy = false; function medal() { if (medBusy || !medQ.length) return; const a = medQ.shift(), el = $('medal'); medBusy = true; el.innerHTML = `<div class="mi">🏅</div><div><b>${a.n}</b><small>${a.d} · +💎 ${a.rw}</small></div>`; el.className = 'on'; [0, 7, 12].forEach((q, i) => tone(784 * Math.pow(2, q / 12), .15, 'triangle', .12, 0, i * .07)); setTimeout(() => { el.className = ''; setTimeout(() => { medBusy = false; medal() }, 400) }, 2600) }
  G.achPanel = () => { G.setLast(G.achPanel); const d = st(), n = Object.keys(d.ach).length;
    G.panel(`🏅 Logros ${n}/${A.length}`, `<div class="grid">${A.map(a => `<div class="card ${d.ach[a.id] ? 'eq' : 'lockd'}"><b>${d.ach[a.id] ? '🏅' : '🔒'} ${a.n}</b><small>${a.d}</small><small>💎 ${a.rw}</small></div>`).join('')}</div>`, 'wide') };

  // ================= 😴 modo AFK =================
  let afk = null;
  G.afkOn = () => { if (G.isOpen()) G.close(); const s = S(); afk = { m0: s.money, p0: s.stats.pans, t0: now(), away: [] }; W.afk = true; $('afk').classList.add('on'); G.toast('😴 Modo AFK: tocá la pantalla para volver', '#7ad8ff') };
  G.afkAway = r => { if (!afk) return; afk.away.unshift(r); afk.away.length = Math.min(afk.away.length, 3); G.tone(784, .15, 'triangle', .1); G.tone(1175, .2, 'triangle', .1, 0, .12) };
  G.afkOff = () => { afk = null; W.afk = false; $('afk').classList.remove('on') };
  function afkTick() { if (!afk) return; const s = S(), mins = Math.floor((now() - afk.t0) / 60000), bag = `${s.inv.length}/${G.stats().bag}`;
    $('afkTxt').innerHTML = `<b>$${fmt(s.money)}</b><span>+$${fmt(s.money - afk.m0)} · ${s.stats.pans - afk.p0} bateas · ${mins} min</span><span>🎒 ${bag} · 🪄 ${s.sellScrolls || 0}${G.stats().autoPilot ? ' · 🤖 Fantasma ' + Math.ceil(((s.pot.hauto || 0) - now()) / 60000) + ' min' : ' · ⚠ sin Fantasma'}</span>${afk.away.map(r => `<div class="afkAw">💤 Mientras no estabas (${r.mins >= 60 ? Math.floor(r.mins / 60) + ' h ' + r.mins % 60 + ' min' : r.mins + ' min'}): <b>${r.done} bateas</b> · +$${fmt(r.soldV)}${r.top[0] ? ` · lo mejor: <i style="color:${R.RAR[R.byName[r.top[0].m].r].c}">${esc(r.top[0].m)}</i>` : ''}${r.stop ? ' · ⚠ se llenó la bolsa' : ''}</div>`).join('')}` }

  // ================= HUD + loop =================
  function init() { if (!window.W || !W.player || !W.player() || !G._S || !W.scene || !G.addObj || !$('premBtn')) return setTimeout(init, 300);
    const add = (id, html, cls) => { const e = document.createElement('div'); e.id = id; if (cls) e.className = cls; e.innerHTML = html || ''; document.body.appendChild(e); return e };
    add('dchips'); add('bossB'); add('medal'); const af = add('afk', '<div id="afkTxt"></div><small>Tocá para volver</small>'); af.onclick = G.afkOff;
    // tragamonedas en el pueblo
    const K = W.K, x = -30 * K, z = 52 * K, g = new T.Group(); const cab = new T.Mesh(new T.BoxGeometry(1.8, 2.6, 1.2), W.mat(0xc0202a)); cab.position.y = 1.3; g.add(cab);
    const top = new T.Mesh(new T.BoxGeometry(2, .5, 1.3), W.mat(0xffc23d)); top.position.y = 2.85; g.add(top); const scr = new T.Mesh(new T.BoxGeometry(1.3, .7, .05), new T.MeshBasicMaterial({ color: 0xfff4c0 })); scr.position.set(0, 1.9, .62); g.add(scr);
    const lev = new T.Mesh(new T.CylinderGeometry(.08, .08, 1.2), W.mat(0x888888)); lev.position.set(1.05, 2, 0); g.add(lev); const ball = new T.Mesh(new T.SphereGeometry(.2), W.mat(0xff2a2a)); ball.position.set(1.05, 2.6, 0); g.add(ball);
    const lab = W.textSprite('🎰 Tragamonedas', { size: .6, bg: 'rgba(120,20,40,.85)' }); lab.position.y = 4; g.add(lab); g.position.set(x, W.H(x, z), z); g.rotation.y = .6; W.scene().add(g);
    G.addObj({ x, z, r: 4, label: '🎰 Jugar', sub: 'Tragamonedas de esquirlas', fn: G.slots });
    // botón de logros y racha en el menú de Premios
    const oldP = G.premios; G.premios = () => { oldP(); const pb = document.querySelector('#pb .tgrid'); if (!pb) return; const d = st(), ready = d.dd !== today();
      pb.insertAdjacentHTML('afterbegin', `<div class="tz ${ready ? 'open' : ''}"><div class="ti">🔥</div><b>Racha diaria</b><small>${ready ? '¡Premio listo!' : 'Día ' + d.ds + ' · volvé mañana'}</small><button onclick="G.daily()">Abrir</button></div>`);
      pb.insertAdjacentHTML('beforeend', `<div class="tz open"><div class="ti">🏅</div><b>Logros</b><small>${Object.keys(d.ach).length}/${A.length}</small><button onclick="G.achPanel()">Abrir</button></div><div class="tz open"><div class="ti">🎰</div><b>Tragamonedas</b><small>Está en el Pueblo Dorado</small><button onclick="G.slots()">Jugar</button></div><div class="tz open"><div class="ti">😴</div><b>Modo AFK</b><small>Pantalla oscura que casi no gasta batería</small><button onclick="G.afkOn()">Activar</button></div>`) }; $('premBtn').onclick = () => G.premios();
    // primer ingreso del día: abrir la racha
    setTimeout(() => { if (st().dd !== today() && !G.isOpen() && !W.afk && S().stats.pans > 0) G.daily() }, 4500);
    // objetivo: el jefe y la lluvia mandan
    G.extraObj = () => { if (boss) return { t: '👹 ¡Pegale al Gólem de Oro!', s: `Cavá cerca de él en ${R.ZONES[boss.zone].n}. Cuanto más le pegás, mejor botín`, x: boss.x, z: boss.z, col: 0xff3a3a, prog: boss.hp / boss.max, pl: `Vida ${Math.round(boss.hp / boss.max * 100)}%` }; return null };
    let last = performance.now(); (function tick() { const t = performance.now(), dt = Math.min(.1, (t - last) / 1000); last = t; try { fireTick(); vetaTick(); bossTick(dt); rainTick(dt); achTick(dt); afkTick() } catch (e) { console.error(e) } requestAnimationFrame(tick) })();
    G._dopa = { startVeta, spawnBoss, startRain, A, bossNow: () => boss }
  }
  init();
})();
