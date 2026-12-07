// Río Dorado 3D — guía de progreso, equipo, viajar y efectos (dopamina)
(function () {
  const $ = id => document.getElementById(id), R = RD;
  const S = () => G._S(), fmt = n => G.fmt(n), esc = t => G.esc(t);
  const ORDER = [1, 2, 3, 4, 5, 7, 6, 13, 8, 10, 12, 9, 11];
  const ZICON = { 12: '🏜', 13: '💠', 1: '🏞', 2: '🪨', 3: '🌊', 4: '🏖', 5: '🌿', 6: '💎', 7: '🌋', 8: '🧊', 9: '🏔', 10: '🔥', 11: '🌸' };
  // ================= efectos =================
  const bigQ = []; let bigBusy = false;
  G.big = (title, sub, col) => { bigQ.push([title, sub, col]); if (!bigBusy) nextBig() };
  function nextBig() { if (G.isOpen && G.isOpen() && bigQ.length) { bigBusy = true; setTimeout(nextBig, 400); return } const b = bigQ.shift(); if (!b) { bigBusy = false; return } bigBusy = true; const el = $('big'); el.innerHTML = `<b style="color:${b[2]};text-shadow:0 0 18px ${b[2]},0 4px 0 #000">${b[0]}</b>${b[1] ? `<small>${b[1]}</small>` : ''}`;
    el.className = ''; void el.offsetWidth; el.className = 'on'; setTimeout(() => { if (el.className === 'on') el.className = 'out'; setTimeout(nextBig, 260) }, 1700) }
  function flash(col, a = .55) { const f = $('flash'); f.style.background = `radial-gradient(circle, ${col}00 20%, ${col})`; f.style.opacity = a; f.style.transition = 'none'; void f.offsetWidth; f.style.transition = 'opacity 1s'; f.style.opacity = 0 }
  function floatTxt(txt, col, x, y) { const d = document.createElement('div'); d.className = 'float'; d.textContent = txt; d.style.color = col; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1300) }
  G.onSell = (v, n) => { const r = $('money').getBoundingClientRect(); floatTxt('+$' + fmt(v), '#5fff8a', r.left + 10, r.bottom); const steps = Math.min(8, 2 + Math.floor(Math.log10(Math.max(10, v))));
    for (let i = 0; i < steps; i++) G.tone(880 * Math.pow(1.12, i), .09, 'square', .07); for (let i = 0; i < Math.min(12, n); i++) setTimeout(() => coin(), i * 50); $('mcard').classList.remove('pulse'); void $('mcard').offsetWidth; $('mcard').classList.add('pulse') };
  function coin() { const d = document.createElement('div'); d.className = 'coin'; d.textContent = '🪙'; const r = $('money').getBoundingClientRect(); d.style.left = (innerWidth / 2 + (Math.random() - .5) * 120) + 'px'; d.style.top = (innerHeight / 2) + 'px';
    document.body.appendChild(d); requestAnimationFrame(() => { d.style.left = r.left + 20 + 'px'; d.style.top = r.top + 10 + 'px'; d.style.opacity = .2 }); setTimeout(() => d.remove(), 800) }
  // ===== revelación de hallazgos (animación grande) =====
  const revQ = []; let revBusy = false;
  function reveal(it, isNew, small) { if (S().set.anim === 'off') return floatTxt(`${it.m}${it.mod ? ' ' + it.mod : ''}`, R.RAR[R.byName[it.m].r].c, innerWidth / 2 - 60, innerHeight * .4); revQ.length = 0; revQ.push([it, isNew, small]); if (!revBusy) nextReveal() }
  function nextReveal() { const r = revQ.shift(); if (!r) { revBusy = false; return } revBusy = true; const [it, isNew, small] = r, m = R.byName[it.m], rar = R.RAR[m.r], md = it.mod ? R.MODS.find(q => q.n === it.mod) : null, el = $('reveal');
    el.style.setProperty('--rc', rar.c); el.innerHTML = `<div class="rays"></div><div class="rcard"><div class="rtag" style="background:${rar.c}">${rar.n.toUpperCase()}</div>${isNew ? '<div class="rnew">¡NUEVO!</div>' : ''}<canvas id="rgem" width="200" height="200"></canvas>
      <b class="rname">${esc(it.m)}</b>${md ? `<div class="rmod" style="color:${md.c};border-color:${md.c}">✨ ${md.n} x${md.x}</div>` : ''}<div class="rinfo">${G.kgf(it.kg)} · <span>$${fmt(G.value(it))}</span></div></div>`;
    el.className = 'on r' + m.r + (small ? ' small' : ''); drawGem($('rgem'), m, md); if (!small) for (let i = 0; i < 18 + m.r * 10; i++) confetti(rar.c, md ? md.c : '#fff');
    const base = 523 + m.r * 60; [0, 4, 7, 12, 16].slice(0, 2 + Math.min(3, m.r)).forEach((s2, i) => G.tone(base * Math.pow(2, s2 / 12), .25, 'triangle', .18, 0, i * .09)); if (m.r >= 4) { W.camShake(1); G.tone(base / 2, 1.2, 'sine', .25, 0, .1) }
    const close = () => { if (!el.classList.contains('on')) return; el.className = 'out'; setTimeout(() => { el.className = ''; nextReveal() }, 250) }; setTimeout(close, small ? 900 : Math.min(2200, 1100 + m.r * 180)) }
  function drawGem(cv, m, md) { const x = cv.getContext('2d'), c = 100; let t0 = performance.now(); const sides = m.r >= 4 ? 8 : m.r >= 2 ? 6 : 5;
    (function fr() { if (!cv.isConnected) return; const t = (performance.now() - t0) / 1000, s = Math.min(1, t * 3) * (1 + Math.sin(t * 3) * .04); x.clearRect(0, 0, 200, 200); x.save(); x.translate(c, c); x.scale(s, s);
      x.shadowColor = md ? md.c : m.c; x.shadowBlur = 40; x.rotate(t * .6); x.fillStyle = m.c; x.beginPath(); for (let i = 0; i < sides; i++) { const a = i / sides * 6.283, rr = i % 2 ? 54 : 70; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) } x.closePath(); x.fill(); x.shadowBlur = 0;
      x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.moveTo(-30, -40); x.lineTo(10, -50); x.lineTo(-10, -10); x.closePath(); x.fill(); x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 3; x.stroke();
      for (let i = 0; i < 4; i++) { const a = t * 2 + i * 1.57, r = 85; x.fillStyle = '#fff'; x.globalAlpha = .5 + .5 * Math.sin(t * 5 + i); x.beginPath(); x.arc(Math.cos(a) * r, Math.sin(a) * r, 3, 0, 7); x.fill() } x.restore(); requestAnimationFrame(fr) })() }
  function confetti(c1, c2) { const d = document.createElement('i'); d.className = 'conf'; d.style.background = Math.random() < .5 ? c1 : c2; d.style.left = '50%'; d.style.top = '45%'; document.body.appendChild(d);
    const a = Math.random() * 6.28, v = 120 + Math.random() * 260; requestAnimationFrame(() => { d.style.transform = `translate(${Math.cos(a) * v}px,${Math.sin(a) * v + 120}px) rotate(${Math.random() * 720}deg)`; d.style.opacity = 0 }); setTimeout(() => d.remove(), 1500) }
  // la animación depende de la rareza: épico o más = completa, raro = corta, el resto = texto chiquito
  G.onPan = (items, best) => { if (!best) return; const s = S(); s.foundN = s.foundN || {}; const isNew = it => s.foundN[it.m] === undefined;
    const big = items.map(q => q.it).filter(it => R.byName[it.m].r >= 3).sort((a, b) => G.value(b) - G.value(a)).slice(0, 3);
    const mid = items.map(q => q.it).filter(it => R.byName[it.m].r === 2).sort((a, b) => G.value(b) - G.value(a)).slice(0, big.length ? 0 : 1);
    if (big.length) reveal(big[0], isNew(big[0])); else if (mid.length) reveal(mid[0], isNew(mid[0]), true); big.slice(1).forEach((it, i) => floatTxt(`${it.m}${it.mod ? ' ' + it.mod : ''}`, R.RAR[R.byName[it.m].r].c, innerWidth / 2 - 60, innerHeight * (.62 + i * .06)));
    let k = 0; for (const q of items) if (q.m.r <= 1 && (q.it.mod || isNew(q.it)) && k < 3) { floatTxt(`${isNew(q.it) ? '📖 ' : ''}${q.it.m}${q.it.mod ? ' ' + q.it.mod : ''}`, R.RAR[q.m.r].c, innerWidth / 2 - 60, innerHeight * (.34 + k * .06)); k++ }
    for (const q of items) s.foundN[q.it.m] = 1;
    if (!big.length && !mid.length && !k) { const m = R.byName[best.m]; floatTxt(`${best.m}`, R.RAR[m.r].c, innerWidth / 2 - 40, innerHeight * .38) } };
  G.unlocksAt = lv => { const z = ORDER.filter(z => R.ZONES[z].lv === lv).map(z => R.ZONES[z].n), g = [...R.PANS, ...R.SHOVELS].filter(x => x.lv === lv).map(x => x.n); const all = [...z, ...g]; return all.length ? '<br>🔓 ' + all.join(', ') : '' };
  // dinero que sube contando
  let shown = null; function moneyTick(dt) { const t = S().money; if (shown === null) shown = t; shown += (t - shown) * Math.min(1, dt * 7); if (Math.abs(t - shown) < 1) shown = t; $('money').textContent = '$' + fmt(shown) }
  // ================= objetivo =================
  const shopNPC = k => G.npcById(G.NPC_SHOP[k]);
  const shopName = k => ({ pueblo: 'la Tienda del Pueblo Dorado', fortuna: 'la Tienda de Fortuna', gruta: 'la Tienda de la Cueva', volcan: 'la Forja del Volcán', cumbre: 'el Refugio de la Cumbre', jardin: 'la Tienda del Jardín' }[k]);
  function nearest(role) { const p = W.player(); let b = null, bd = 1e9; for (const n of W.npcs) if (n.role === role) { const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < bd) { bd = d; b = n } } return b }
  function bestZone() { let b = 1; for (const z of ORDER) if (!G.digZoneOK(z)) b = z; return b }
  function nextLocked() { return ORDER.find(z => G.digZoneOK(z)) }
  function req(z) { const Z = R.ZONES[z], s = S(), st = G.stats(); if (Z.t > st.t) return { k: 't', sh: R.SHOVELS.find(x => x.t >= Z.t) }; if (s.lv < Z.lv) return { k: 'lv' }; if (Z.key && !s.keys[Z.key]) return { k: 'key', q: R.QUESTS.find(q => q.rw.key === Z.key) }; return null }
  let manual = null;
  function objective() {
    const s = S(), st = G.stats(), fill = G.fill(), Z1 = W.ZPOS[1]; if (G.extraObj) { const eo = G.extraObj(); if (eo) return eo }
    if (manual) { if (s.zones[manual]) manual = null; else { const p = W.ZPOS[manual].dig; return { t: `Ir a la zona marcada`, s: G.digZoneOK(manual) ? 'Ojo: ' + G.digZoneOK(manual).toLowerCase() : 'Descubrila para poder viajar', x: p[0], z: p[1], col: 0x7ad8ff } } }
    if (!s.stats.pans && !s.inv.length) { if (fill <= 0) return { t: 'Cavá en la orilla', s: 'Andá al cartel del Arroyo Manso. Mantené apretado Cavar y soltá cuando la barra llegue al verde', x: Z1.dig[0], z: Z1.dig[1] };
      if (fill < st.cap) return { t: 'Llená la batea', s: `Seguí cavando (${Math.floor(fill)}/${st.cap}). Los PERFECTO seguidos dan bonus`, x: Z1.dig[0], z: Z1.dig[1], prog: fill / st.cap };
      return { t: 'Sacudí en el agua', s: 'Metete al agua y girá la rueda de la derecha con el dedo', x: Z1.pan[0], z: Z1.pan[1] } }
    if (!s.stats.sold) { const n = nearest('sell'); return { t: 'Vendé lo que sacaste', s: 'Hablá con el Mercader ($)', x: n.x, z: n.z } }
    if (!s.quests.q1) { const n = G.npcById('tito'); return { t: 'Hablá con Don Tito', s: 'Tiene tu primera recompensa', x: n.x, z: n.z } }
    if (s.inv.length >= st.bag) { const free = s.inv.filter(i => !i.lock).length; if (!free) { const n = G.npcById('curadora'); return { t: 'Bolsa llena de cosas bloqueadas 🔒', s: 'Guardalas en el 📦 Cofre (Menú → Cofre), donalas al museo o usalas para forjar', x: n.x, z: n.z, col: 0xff9a3a } }
      const n = nearest('sell'); return { t: '¡Bolsa llena!', s: `Vendé al Mercader, usá el 🪄 o guardá en el 📦 Cofre (${s.inv.length}/${st.bag})`, x: n.x, z: n.z, col: 0xff9a3a } }
    const qr = R.QUESTS.find(q => !s.quests[q.id] && (!q.req || s.quests[q.req]) && !q.special && G.questReady(q)); if (qr) { const n = G.npcById(qr.npc); return { t: `${qr.col ? "Reclamá" : "Entregá"}: ${qr.t}`, s: `${n.n} te espera con la recompensa`, x: n.x, z: n.z, col: 0x5fff8a } }
    const up = [[R.PANS[s.pan + 1], 'pan'], [R.SHOVELS[s.shovel + 1], 'shovel']].filter(([it, k]) => it && !['pase', 'leyenda'].includes(it.shop) && !s.owned[k].includes(s[k] + 1) && !G.canBuy(it));
    if (up.length) { const [it] = up[0], n = shopNPC(it.shop); return { t: `¡Te alcanza! Comprá ${it.n}`, s: `En ${shopName(it.shop)} · $${fmt(it.p)}`, x: n.x, z: n.z, col: 0x5fff8a } }
    // te alcanza la plata pero faltan minerales: decir cuáles y dónde salen
    const needy = [[R.PANS[s.pan + 1], 'pan'], [R.SHOVELS[s.shovel + 1], 'shovel']].find(([it]) => it && it.need && !['pase', 'leyenda'].includes(it.shop) && s.money >= it.p && s.lv >= (it.lv || 0) && !G.hasAll(it.need));
    if (needy) { const it = needy[0], miss = Object.keys(it.need).filter(n => G.count(n) < it.need[n]), m = R.byName[miss[0]], zz = m.z.filter(z => z !== 99 && !G.digZone(z)), tz = zz.length ? zz[zz.length - 1] : m.z[0], p = W.ZPOS[tz] ? W.ZPOS[tz].dig : [0, 0];
      return { t: `Conseguí ${miss.join(', ')}`, s: `Para la ${it.n}. ${m.n} sale en ${m.z.map(z => z === 99 ? 'el Vacío' : R.ZONES[z].n).join(', ')}${zz.length ? '' : ' (todavía no podés entrar)'}`, x: p[0], z: p[1], col: 0xb46aff } }
    const bz = bestZone(); if (bz === 9 && !s.zones[9] && G.liftPos) { const l = G.liftPos(); return { t: 'Nueva zona: Cumbre Helada', s: 'Subí con el 🚡 Teleférico que está al lado del Río Helado', x: l.x, z: l.z, col: 0x7ad8ff } } if (!s.zones[bz]) { const p = W.ZPOS[bz].dig; return { t: `Nueva zona: ${R.ZONES[bz].n}`, s: '¡Ya la podés trabajar! Ahí salen cosas mejores', x: p[0], z: p[1], col: 0x7ad8ff } }
    const nz = nextLocked(), farm = W.ZPOS[bz].dig;
    if (nz) { const Z = R.ZONES[nz], r = req(nz);
      if (r && r.k === 't') { const sh = r.sh, why = G.canBuy(sh); return { t: `Juntá para la ${sh.n}`, s: `Dureza ${sh.t} → abre ${Z.n}. Se compra en ${shopName(sh.shop)}${sh.lv && s.lv < sh.lv ? ` (nivel ${sh.lv})` : ''}${sh.need ? ' + minerales' : ''}. Trabajá en ${R.ZONES[bz].n}`, x: farm[0], z: farm[1], prog: Math.min(1, s.money / sh.p), pl: `$${fmt(s.money)} / $${fmt(sh.p)}` } }
      if (r && r.k === 'lv') { const tot = Z.lv - 1, cur = s.lv - 1 + s.xp / G.xpNeed(s.lv); return { t: `Llegá a nivel ${Z.lv}`, s: `Abre ${Z.n}. Ganás XP encontrando minerales (los raros dan mucha) y con misiones. Trabajá en ${R.ZONES[bz].n}`, x: farm[0], z: farm[1], prog: cur / tot, pl: `Nivel ${s.lv} / ${Z.lv}` } }
      if (r && r.k === 'key') { const q = r.q, n = G.npcById(q.npc), tot = Object.values(q.need || {}).reduce((a, b) => a + b, 0), got = Object.keys(q.need || {}).reduce((a, k) => a + Math.min(q.need[k], G.qGot(q, k) + G.count(k)), 0);
        return { t: `Conseguí la llave: ${q.t}`, s: G.canPart(q) ? `Podés entregarle a ${n.n} lo que ya tenés y seguir de a poco. Abre ${Z.n}` : `${n.n} te la da si le llevás lo que pide. Abre ${Z.n}`, x: n.x, z: n.z, prog: tot ? got / tot : null, pl: tot ? `${got} / ${tot}` : null } } }
    // final del juego
    const nm = Object.keys(s.museum).length; if (nm < R.M.length) { const n = G.npcById('curadora'); return { t: `Completá el museo`, s: `Cada mineral donado te da bonus para siempre`, x: n.x, z: n.z, prog: nm / R.M.length, pl: `${nm} / ${R.M.length}` } }
    return { t: 'Sos una leyenda del río', s: 'Buscá mutaciones en los eventos y encantá con Eterita', x: farm[0], z: farm[1] } }
  const ISLE_N = { main: 'la Isla Principal', cald: 'la Isla del Volcán', snow: 'la Isla Nevada', sak: 'la Isla Sakura', des: 'la Isla del Desierto' };
  function viaBoat(o) { if (!o) return o; const p = W.player(), here = W.islandAt(p.x, p.z), there = W.islandAt(o.x, o.z); if (!here || !there || here === there) return o;
    let b = null, bd = 1e9; for (const n of W.npcs) if (n.role === 'ferry') { const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < bd && W.islandAt(n.x, n.z) === here) { bd = d; b = n } }
    return b ? { t: `⛵ Tomá el barco a ${ISLE_N[there]}`, s: o.t + ' · ' + o.s, x: b.x, z: b.z, prog: o.prog, pl: o.pl, col: 0x7ad8ff } : o }
  let obj = null, objT = 0, lastObjT = '', objMiniT = 0;
  function objTick(dt) { objT -= dt; if (objT <= 0) { objT = .5; obj = viaBoat(objective()); if (obj.t !== lastObjT) { if (lastObjT) { G.tone(784, .1, 'triangle', .12); G.tone(1175, .18, 'triangle', .12, 0, .1); $('obj').classList.remove('new'); void $('obj').offsetWidth; $('obj').classList.add('new') } lastObjT = obj.t; $('obj').classList.remove('mini'); clearTimeout(objMiniT); objMiniT = setTimeout(() => $('obj').classList.add('mini'), 9000) }
      $('ot').textContent = obj.t; $('os').textContent = obj.s; $('opw').style.display = obj.prog != null ? 'block' : 'none'; if (obj.prog != null) { $('opb').style.width = Math.max(2, obj.prog * 100) + '%'; $('opl').textContent = obj.pl || Math.round(obj.prog * 100) + '%' } W.setTarget(obj.x, obj.z, obj.col || 0xffd23f) }
    if (!obj) return; const p = W.player(), dx = obj.x - p.x, dz = obj.z - p.z, d = Math.hypot(dx, dz), yaw = W.camYaw(), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx;
    const ang = Math.atan2(dx * rx + dz * rz, dx * fx + dz * fz); $('oarr').style.transform = `rotate(${ang}rad)`; $('odist').textContent = d < 8 ? '¡acá!' : Math.round(d) + ' m'; $('oarr').style.opacity = d < 8 ? .3 : 1 }
  // ================= paneles =================
  const statsLine = (o, keys) => keys.filter(k => o[k]).map(k => `<span>${k === 'luck' ? '🍀' : k === 'cap' ? '📦' : k === 'shk' ? '💪' : k === 'spd' ? '⏱' : k === 'str' ? '⛏' : k === 't' ? '🪨' : ''} ${o[k]}</span>`).join('');
  let eqOpen = '';
  G.equipo = () => { G.setLast(G.equipo); const s = S(), st = G.stats(), pan = R.PANS[s.pan], sh = R.SHOVELS[s.shovel], e = G.ench(), bag = R.BAGS[s.bag], sl = s.sluice >= 0 ? R.SLUICES[s.sluice] : null;
    const slot = (key, icon, label, name, sub, empty) => `<div class="slot ${empty ? 'empty' : ''} ${eqOpen === key ? 'sel' : ''}" onclick="G.eqPick('${key}')"><div class="si">${icon}</div><div class="sn"><small>${label}</small><b>${name}</b><div class="ss">${sub || ''}</div></div></div>`;
    const jew = i => { if (i < 0 || !s.gear[i]) return null; const g = s.gear[i], r = R.RECIPES[g.r]; return { n: r.n + ' ' + '★'.repeat(g.q), sub: Object.keys(r.fx).map(k => G.statName(k) + ' +' + G.fmtStat(k, r.fx[k] * [.6, .8, 1, 1.2, 1.5][g.q - 1])).join(' · ') } };
    let h = `<div class="eqwrap"><div class="eqslots">`;
    h += slot('pan', '🥘', 'Batea', esc(pan.n) + (e ? ` <span class="ench">✨ ${e.n}</span>` : ''), statsLine({ luck: pan.luck, cap: pan.cap, shk: pan.shk, spd: pan.spd }, ['luck', 'cap', 'shk', 'spd']));
    h += slot('shovel', '⛏', 'Pala', esc(sh.n), statsLine({ str: sh.str, spd: sh.spd, t: sh.t }, ['str', 'spd', 't']));
    h += slot('bag', '🎒', 'Bolsa', bag.n, `<span>${s.inv.length}/${bag.c} lugares</span>`);
    h += slot('sluice', '🪵', 'Canaleta', sl ? sl.n : 'Ninguna', sl ? `<span>${s.sl.n}/${sl.cap} listos</span>` : '<span>La vende el Mecánico</span>', !sl);
    const c = jew(s.eq.collar), a = jew(s.eq.amuleto); h += slot('collar', '📿', 'Collar', c ? c.n : 'Vacío', c ? c.sub : 'Forjalo con la Herrera', !c); h += slot('amuleto', '🧿', 'Amuleto', a ? a.n : 'Vacío', a ? a.sub : 'Forjalo con la Herrera', !a);
    s.eq.anillo.forEach((ri, i) => { const j = jew(ri); h += slot('anillo' + i, '💍', 'Anillo ' + (i + 1), j ? j.n : 'Vacío', j ? j.sub : '', !j) });
    h += `</div><div class="eqside"><h4>Tus stats</h4><div class="stl">
      <div><span>🍀 Suerte</span><b>${st.luck.toFixed(1)}</b></div><div><span>📦 Capacidad</span><b>${st.cap}</b></div><div><span>💪 Fuerza sacudir</span><b>${st.shk.toFixed(1)}</b></div><div><span>⏱ Vel. sacudir</span><b>${st.shkSpd.toFixed(2)}</b></div>
      <div><span>⛏ Fuerza cavar</span><b>${st.digStr.toFixed(1)}</b></div><div><span>⚡ Vel. cavar</span><b>${st.digSpd.toFixed(2)}</b></div><div><span>🪨 Dureza</span><b>${st.t}</b></div><div><span>📏 Tamaño</span><b>+${Math.round(st.size * 100)}%</b></div>
      <div><span>✨ Modificadores</span><b>+${Math.round(st.mod * 100)}%</b></div><div><span>💰 Venta</span><b>+${Math.round(st.sell * 100)}%</b></div><div><span>🏃 Velocidad</span><b>x${st.speed.toFixed(2)}</b></div></div></div></div>`;
    // selector del slot elegido
    if (eqOpen) { h += '<div class="eqpick">';
      if (eqOpen === 'pan' || eqOpen === 'shovel') { const L = eqOpen === 'pan' ? R.PANS : R.SHOVELS; h += `<h4>Tus ${eqOpen === 'pan' ? 'bateas' : 'palas'}</h4><div class="grid">` + s.owned[eqOpen].map(i => { const it = L[i]; return `<div class="card ${s[eqOpen] === i ? 'eq' : ''}"><b>${esc(it.n)}</b><div class="ss">${eqOpen === 'pan' ? statsLine({ luck: it.luck, cap: it.cap, shk: it.shk, spd: it.spd }, ['luck', 'cap', 'shk', 'spd']) : statsLine({ str: it.str, spd: it.spd, t: it.t }, ['str', 'spd', 't'])}</div>${s[eqOpen] === i ? '<button disabled>Equipada</button>' : `<button onclick="G.equip('${eqOpen}',${i})">Equipar</button>`}</div>` }).join('') + '</div>';
        const nx = L[s[eqOpen] + 1]; if (nx) h += `<p class="mut">Próxima: <b>${esc(nx.n)}</b> · $${fmt(nx.p)} en ${shopName(nx.shop)}${nx.lv ? ' · nivel ' + nx.lv : ''}</p>` }
      else if (eqOpen === 'sluice') h += s.owned.sluice.length ? '<div class="grid">' + s.owned.sluice.map(i => `<div class="card ${s.sluice === i ? 'eq' : ''}"><b>${R.SLUICES[i].n}</b>${s.sluice === i ? '<button disabled>Puesta</button>' : `<button onclick="G.equip('sluice',${i})">Poner</button>`}</div>`).join('') + '</div>' : '<p class="mut">Comprá una canaleta en el Mecánico del Pueblo Dorado: junta minerales sola, aunque cierres el juego.</p>';
      else if (eqOpen === 'bag') { const nb = R.BAGS[s.bag + 1]; h += nb ? `<p class="mut">Próxima: <b>${nb.n}</b> (${nb.c} lugares) · $${fmt(nb.p)} en la tienda del Pueblo Dorado o Fortuna</p>` : '<p class="mut">Tenés la bolsa más grande.</p>' }
      else { const slotT = eqOpen.startsWith('anillo') ? 'anillo' : eqOpen, mine = s.gear.map((g, i) => ({ g, i })).filter(x => R.RECIPES[x.g.r].slot === slotT);
        h += mine.length ? '<div class="grid">' + mine.map(({ g, i }) => { const j = jew(i); return `<div class="card ${G.isEq(i) ? 'eq' : ''}"><b>${j.n}</b><div class="ss"><span>${j.sub}</span></div><button onclick="G.wear(${i})">${G.isEq(i) ? 'Sacar' : 'Poner'}</button></div>` }).join('') + '</div>' : `<p class="mut">No tenés ${slotT === 'anillo' ? 'anillos' : slotT + 's'}. La Herrera del Pueblo Dorado los forja con minerales.</p>` }
      h += '</div>' }
    G.panel('Equipo', h, 'wide') };
  G.eqPick = k => { eqOpen = eqOpen === k ? '' : k; G.sfx.click(); G.equipo() };
  G.travelOld = () => { const s = S(); let h = `<p class="mut">Las zonas que ya pisaste te llevan al toque. Las ??? todavía no las descubriste: tocá "Marcar" y te guío.</p><div class="tgrid">`;
    h += `<div class="tz open"><div class="ti">🏘</div><b>Pueblo Dorado</b><small>Tiendas, Herrera, Mecánico</small><button onclick="G.tp(0)">Viajar</button></div><div class="tz open"><div class="ti">🏛</div><b>Fortuna</b><small>Museo, Altar, Alquimista</small><button onclick="G.tp(-1)">Viajar</button></div>`;
    for (const z of ORDER) { const Z = R.ZONES[z], v = s.zones[z], why = G.digZoneOK(z), reqs = [`Dureza ${Z.t}`]; if (Z.lv) reqs.push('Nv ' + Z.lv); if (Z.key) reqs.push('🗝');
      h += v ? `<div class="tz open ${why ? 'warn' : ''}"><div class="ti">${ZICON[z]}</div><b>${Z.n}</b><small>${reqs.join(' · ')}${why ? '<br><span class="no">' + why + '</span>' : ''}</small><button onclick="G.tp(${z})">Viajar</button></div>`
        : `<div class="tz lock"><div class="ti">❔</div><b>???</b><small>${reqs.join(' · ')}</small><button class="${manual === z ? '' : 'dis'}" onclick="G.mark(${z})">${manual === z ? 'Marcada' : 'Marcar'}</button></div>` }
    h += '</div>'; G.panel('Viajar', h, 'wide') };
  G.travel = () => G.map();
  G.mark = z => { manual = manual === z ? null : z; objT = 0; G.sfx.click(); G.travel() };
  G.route = () => { G.setLast(G.route); const s = S(), st = G.stats(); let h = `<div class="say">Así se avanza: cada zona pide una pala más dura, más nivel o una llave. Las zonas de más abajo dan minerales más caros.</div><div class="route">`;
    ORDER.forEach((z, i) => { const Z = R.ZONES[z], r = req(z), v = s.zones[z]; let status, how = '';
      if (!r) status = v ? '<span class="ok">✔ Abierta</span>' : '<span class="ok">🟢 ¡Podés ir!</span>';
      else { status = '<span class="no">🔒</span>'; if (r.k === 't') how = `Necesitás la <b>${r.sh.n}</b> (dureza ${r.sh.t}) · $${fmt(r.sh.p)} en ${shopName(r.sh.shop)}${r.sh.need ? ' + ' + Object.keys(r.sh.need).join(', ') : ''}`; else if (r.k === 'lv') how = `Necesitás nivel <b>${Z.lv}</b> (estás en ${s.lv})`; else how = `Necesitás la llave: misión "${r.q.t}" de ${G.npcById(r.q.npc).n}` }
      const best = R.M.filter(m => m.z.includes(z)).sort((a, b) => b.r - a.r).slice(0, 2).map(m => `<span style="color:${R.RAR[m.r].c}">${v ? m.n : '???'}</span>`).join(', ');
      h += `<div class="rz ${r ? 'lock' : ''}"><div class="rn">${i + 1}</div><div class="ri">${ZICON[z]}</div><div class="rt"><b>${v || !r ? Z.n : '???'}</b> ${status}<small>${how || 'Lo más raro: ' + best}</small></div></div>` });
    G.panel('Ruta del buscador', h + '</div>') };
  // ================= ranking =================
  const BOTZ = { SrPepita: 1, Lucas_09: 1, NoobMaster: 2, 'Martu.uwu': 3, Rocky_Mineiro: 4, Zafiro_King: 5, MegaPala3000: 6, xXGoldHunterXx: 7, ElCapoDelRio: 8, Dino_Digger: 10 };
  function rankList() { const s = S(); s.created = s.created || Date.now(); const h = (Date.now() - s.created) / 36e5, i0 = Object.keys(BOTZ);
    const L = i0.map((n, i) => ({ n, v: Math.round(600 * Math.pow(4.2, BOTZ[n] - 1) * Math.pow(1 + h, 1.5) * (1 + .05 * Math.sin(Date.now() / 6e4 + i))), bot: true }));
    for (const r of (G.realRank || [])) L.push({ n: '🌐 ' + String(r.nick || 'Jugador').slice(0, 16), v: Number(r.earned) || 0, real: true });
    L.push({ n: s.nick || 'Vos', v: s.stats.earned, me: true }); return L.sort((a, b) => b.v - a.v) }
  G.myRank = () => rankList().findIndex(x => x.me) + 1;
  G.rank = () => { G.setLast(G.rank); const L = rankList(), s = S(), me = L.findIndex(x => x.me);
    if (me === 0 && !s.rank1) { s.rank1 = 1; s.shards += 500; G.save(); G.big('👑 ¡TOP 1!', 'Sos el mejor buscador del servidor · 💎 500', '#ffd23f') }
    G.panel('Ranking', `<p class="mut">Plata ganada en total. Los 🌐 son jugadores reales (tus amigos); los demás son buscadores del servidor que siguen juntando aunque no juegues.${s.rank1 ? '' : ' Llegá al #1 y ganás 💎 500.'}</p><div class="list">${L.map((x, i) => `<div class="it" style="${x.me ? 'background:rgba(255,210,63,.22);border:2px solid #ffd23f' : ''}"><b style="width:28px;text-align:center;font-size:15px">${i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</b><div class="in"><b>${esc(x.n)}${x.me ? ' (vos)' : ''}</b></div><span class="v">$${fmt(x.v)}</span></div>`).join('')}</div>`) };
  // ================= arranque =================
  function init() { if (!window.W || !W.player || !W.player() || !G._S) return setTimeout(init, 200);
    let last = performance.now(); (function tick(t) { if (t - last < 33) { requestAnimationFrame(tick); return } const dt = Math.min(.05, (t - last) / 1000); last = t; try { moneyTick(dt); objTick(dt) } catch (e) { console.error(e) } requestAnimationFrame(tick) })(last) }
  init();
  G._objective = objective;
})();
