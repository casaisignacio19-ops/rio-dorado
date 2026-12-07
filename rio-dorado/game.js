// Río Dorado 3D — sistemas del juego
(function () {
  const $ = id => document.getElementById(id), R = RD, now = () => Date.now();
  const SAVE = 'rd3d_v1', MIN = 60000;
  const fmt = n => { n = Math.floor(n); const u = [[1e15, 'Qa'], [1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]; for (let i = 0; i < u.length; i++) { const [v, s] = u[i]; if (n >= v * .9995) { const q = n / v, t = q.toFixed(q < 10 ? 2 : q < 100 ? 1 : 0); if (+t >= 1000 && i > 0) return (n / u[i - 1][0]).toFixed(2) + u[i - 1][1]; return t + s } } return '' + n };
  const kgf = k => k >= 1 ? k.toFixed(2) + ' kg' : Math.round(k * 1000) + ' g';
  const rnd = (a, b) => a + Math.random() * (b - a), gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) };
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // ---------- estado ----------
  function fresh() { return { v: 1, money: 0, shards: 0, xp: 0, lv: 1, pan: 0, shovel: 0, bag: 0, sluice: -1, owned: { pan: [0], shovel: [0], sluice: [] }, ench: -1,
    inv: [], nid: 1, museum: {}, gear: [], eq: { collar: -1, amuleto: -1, anillo: [-1, -1, -1, -1] }, quests: {}, keys: {}, found: {}, zones: { 1: 1 },
    pot: {}, totems: { tluck: 0, tstr: 0 }, sl: { n: 0, t: now() }, sellB: 0, daily: 0, codes: {}, stats: { sold: 0, earned: 0, pans: 0, best: null, play: 0 },
    lockM: {}, lockR: 4, chest: [], chestLv: 0, qprog: {},
    pos: null, set: { q: 'alta', sens: 1, snd: 1, mus: 1, auto: false }, nick: 'Buscador', admin: 0, adminCD: 0, last: now() } }
  let S = fresh();
  try { const t = localStorage.getItem(SAVE); if (t) S = Object.assign(fresh(), JSON.parse(t)) } catch (e) { }
  const save = () => { S.last = now(); S.fillSave = typeof fill === 'number' ? fill : 0; const p = W.player && W.player(); if (p) S.pos = [p.x, p.z]; try { localStorage.setItem(SAVE, JSON.stringify(S)) } catch (e) { } };
  // ---------- sonido ----------
  let AC = null, MG = null;
  function unlockAudio() { if (AC) { AC.state === 'suspended' && AC.resume(); return } try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch (e) { }
    AC = new (window.AudioContext || window.webkitAudioContext)(); MG = AC.createGain(); MG.gain.value = .5; MG.connect(AC.destination); const b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0) }
  function tone(f, d = .12, type = 'sine', vol = .3, slide = 0, delay = 0) { if (!AC || !S.set.snd) return; const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(MG); o.start(t); o.stop(t + d + .02) }
  function noiseHit(d = .12, vol = .3, f = 900) { if (!AC || !S.set.snd) return; const n = AC.createBuffer(1, AC.sampleRate * d, AC.sampleRate), a = n.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length);
    const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); fl.type = 'lowpass'; fl.frequency.value = f; g.gain.value = vol; s.buffer = n; s.connect(fl); fl.connect(g); g.connect(MG); s.start() }
  const sfx = { dig: q => { noiseHit(.16, .4, 500 + q * 300); q >= 1.5 && tone(880, .1, 'triangle', .15) }, shake: () => noiseHit(.09, .18, 2500), coin: () => { tone(988, .08, 'square', .12); tone(1319, .18, 'square', .12, 0, .08) },
    find: r => { const b = 520 + r * 90; tone(b, .12, 'triangle', .22); tone(b * 1.25, .12, 'triangle', .2, 0, .1); if (r >= 3) tone(b * 1.5, .3, 'triangle', .22, 0, .2); if (r >= 5) tone(b * 2, .5, 'sine', .2, 0, .32) },
    lvl: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, 'triangle', .2, 0, i * .1)), err: () => tone(180, .15, 'sawtooth', .12), click: () => tone(700, .04, 'square', .06) };
  // ---------- stats ----------
  const ench = () => S.ench >= 0 ? R.ENCH[S.ench] : null;
  function museumBonus() { const b = {}; for (const n in S.museum) { const it = S.museum[n], m = R.byName[n]; if (!m) continue; const v = [2, 3, 5, 8, 12, 18, 30][m.r] * (it.mod ? 1.5 : 1) / 100;
      if (m.ms === 'luckcap') { b.luck = (b.luck || 0) + v; b.cap = (b.cap || 0) + v } else b[m.ms] = (b[m.ms] || 0) + v;
      if (it.mod) { const md = R.MODS.find(x => x.n === it.mod); if (md && md.ms !== 'luckcap') b[md.ms] = (b[md.ms] || 0) + v * .5 } } return b }
  function gearFx() { const f = {}; const add = i => { if (i < 0 || !S.gear[i]) return; const g = S.gear[i], r = R.RECIPES[g.r], k = [.6, .8, 1, 1.2, 1.5][g.q - 1]; for (const s in r.fx) f[s] = (f[s] || 0) + r.fx[s] * k };
    add(S.eq.collar); add(S.eq.amuleto); S.eq.anillo.forEach(add); return f }
  function potFx() { const f = {}; for (const id in S.pot) { if (S.pot[id] < now()) { delete S.pot[id]; continue } const p = R.POTIONS.find(x => x.id === id); for (const k in p.fx) f[k] = Math.max(f[k] || 0, p.fx[k]) } return f }
  function totemAt(kind) { const p = W.player(); return W.totems.some(t => t.kind === kind && W.hyp(t.x - p.x, t.z - p.z) < 18) }
  function stats() {
    const pan = R.PANS[S.pan], sh = R.SHOVELS[S.shovel], e = ench() ? ench().fx : {}, g = gearFx(), mu = museumBonus(), po = potFx(), ev = eventNow();
    const st = {}; S.up = S.up || { pan: {}, shovel: {} }; const pu = 1 + .1 * (S.up.pan[S.pan] || 0), su = 1 + .12 * (S.up.shovel[S.shovel] || 0);
    st.luck = (S.secretDone ? 1.25 : 1) * (pan.luck * pu + (e.luck || 0) + (g.luck || 0)) * (1 + (mu.luck || 0)) * (1 + (po.luckP || 0)) * (totemAt('luck') ? 2 : 1) * (ev && ev.luck || 1) * (ev && ev.coldLuck && [8, 9].includes(lastZone) ? ev.coldLuck : 1) * (S.admin > now() ? 10 : 1) * (G.luckX ? G.luckX() : 1);
    st.cap = Math.round((pan.cap * pu + (e.cap || 0) + (g.cap || 0)) * (1 + (mu.cap || 0)) * (1 + (po.capP || 0) + (ev && ev.cap || 0)));
    st.shk = (pan.shk * pu + (e.shk || 0) + (g.shk || 0)) * (1 + (mu.shakeStr || 0));
    st.shkSpd = pan.spd * (1 + (e.shakeSpdP || 0) + (mu.shakeSpd || 0)) * (1 + (po.shkSpdP || 0));
    st.digStr = (sh.str * su + (g.digStr || 0)) * (1 + (mu.digStr || 0)) * (1 + (po.strP || 0)) * (totemAt('str') ? 2 : 1) * (G.strX ? G.strX() : 1);
    st.digSpd = sh.spd * (1 + (mu.digSpd || 0));
    st.size = (pan.pas.size || 0) + (e.size || 0) + (g.size || 0) + (mu.size || 0) + (ev && ev.size || 0);
    st.mod = ((pan.pas.mod || 0) + (e.mod || 0) + (g.mod || 0) + (mu.mod || 0) + 1) * (po.modX || 1) - 1;
    st.sell = (S.admin > now() ? 1 : 0) + (e.sell || 0) + S.sellB + (mu.sell || 0) + (po.sellP || 0) + (ev && ev.sell || 0);
    st.speed = (1 + (g.speed || 0) + (mu.speed || 0)) * (1 + (po.speedP || 0)); st.perfect = !!po.perfect; st.autoPilot = !!po.auto;
    st.t = sh.t; st.bag = Math.round(R.BAGS[S.bag].c * (1 + (po.bagP || 0)));
    return st;
  }
  // ---------- eventos (cada 15 min, duran 6) ----------
  const EVP = 8 * MIN, EVD = 5 * MIN; const evIdx = slot => { const h = k => Math.floor(Math.abs(Math.sin(k * 91.7) * 1e4) % 1 * R.EVENTS.length); let i = h(slot); if (i === h(slot - 1)) i = (i + 1 + Math.floor(Math.abs(Math.sin(slot * 7.3)) * (R.EVENTS.length - 1))) % R.EVENTS.length; return i };
  function eventNow(t = now()) { const slot = Math.floor(t / EVP), into = t % EVP; if (into > EVD) return null; return Object.assign({ end: slot * EVP + EVD }, R.EVENTS[evIdx(slot)]) }
  // ---------- tablas de botín ----------
  const LT = {}; function table(z) { if (LT[z]) return LT[z]; const t = R.lootTable(z); let tot = 0; t.forEach(e => tot += e.p); const com = t.filter(e => e.m.r === 0), cs = com.reduce((a, e) => a + e.p, 0);
    if (tot < 1) com.forEach(e => e.p += (1 - tot) * e.p / cs); let c = 0; t.forEach(e => { c += e.p; e.c = c }); return LT[z] = t }
  function roll(z, luck, st) {
    const t = table(z), L = Math.random() < .15 ? Math.sqrt(luck) : luck, x = 1 - Math.pow(Math.random(), 1 / Math.max(1, L));
    let m = t[t.length - 1].m; for (const e of t) if (x < e.c) { m = e.m; break }
    const qb = z !== 99 && Math.random() < .3 ? questPick(z) : null; if (qb) m = qb;
    const kg = Math.max(.01, .18 * Math.exp(gauss() * .7) * (1 + st.size) * (.6 + Math.sqrt(st.cap) / 12) * (m.r >= 4 ? .8 : 1));
    let mod = null; const ev = eventNow();
    if (z === 99 && Math.random() < .25) mod = 'del Vacío';
    else if (Math.random() < .04 * (1 + st.mod) * (ev && ev.modX || 1)) { const ws = R.MODS.filter(q => q.w), tot = ws.reduce((a, q) => a + q.w, 0); let r = Math.random() * tot; for (const q of ws) { r -= q.w; if (r <= 0) { mod = q.n; break } } }
    if (!mod && ev && ev.mut && z !== 99 && Math.random() < ev.mc) mod = ev.mut;
    if (!mod && S.admin > now() && z !== 99 && Math.random() < .25) { const em = R.MODS.filter(q => !q.w && q.n !== 'del Vacío'); mod = em[Math.floor(Math.random() * em.length)].n }
    return { id: S.nid++, m: m.n, kg, mod, lock: autoLock(m.n) };
  }
  const modX = n => n ? R.MODS.find(q => q.n === n).x : 1;
  const value = it => R.byName[it.m].v * it.kg * modX(it.mod) * (1 + stats().sell);
  const rarOf = it => R.byName[it.m].r;
  // ---------- estado de juego en vivo ----------
  const G = window.G = {}; let lastApPan = 0, autoGoT = null, apZone = 0, apSellT = 0, apStuck = 0, apLast = null, apWarn = 0; let combo = 0, comboT = 0, digHold = false, digV = 0, spinActive = false, spinRate = 0, panRot = 0, stepT = 0, streak = 0, lastEv = null, panItems = null, panZoneR = 0, panShow = 0, panKick = 0, fill = 0, shakeP = 0, shakeCd = 0, holding = false, digPh = 0, panZone = 0, msg = '', lastZone = 0;
  const ADMIN_EV = { k: 'admin', n: '👑 ADMIN ABUSE', d: 'Suerte x10, venta x2 y mutaciones de todos los eventos', top: 0x2a0a60, bot: 0xff9ae8, night: true, wx: 'meteors', admin: true, col: '#c89a10' };
  const curEv = () => S.admin > now() ? Object.assign({ end: S.admin }, ADMIN_EV) : eventNow();
  const live = () => ({ panFill: fill / Math.max(1, stats().cap), keys: S.keys, sluice: S.sluice, voidOpen: eventNow() && eventNow().k === 'void', event: curEv(), frozen: !!openP || !!G.cineOn, speedMult: stats().speed, autoGo: autoGoT });
  // ---------- UI helpers ----------
  let toastT = 0; function toast(t, c) { const el = $('toast'); el.innerHTML = t; el.style.borderColor = c || '#ffd23f'; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600) }
  function feed(html, c) { const el = document.createElement('div'); el.className = 'fi'; el.style.borderLeftColor = c || '#fff'; el.innerHTML = html; $('feed').prepend(el); setTimeout(() => el.classList.add('out'), 3200); setTimeout(() => el.remove(), 3800); while ($('feed').children.length > 3) $('feed').lastChild.remove() }
  let openP = null, curNPC = null;
  function panel(title, html, cls = '') { const keep = openP && openP.replace(/[\d.,KMB]+/g, '') === title.replace(/[\d.,KMB]+/g, '') && $('panel').classList.contains('on') ? $('pb').scrollTop : 0; openP = title; const bg = $('big'); if (bg.className === 'on') bg.className = 'out'; $('toast').classList.remove('on'); if (curNPC && G.npcChatHTML) html += G.npcChatHTML(curNPC); $('pt').textContent = title; $('pb').innerHTML = html; $('panel').className = 'on ' + cls; $('pb').scrollTop = keep }
  G.close = () => { openP = null; curNPC = null; $('panel').className = ''; sfx.click() };
  function itemRow(it, btns = '') { const m = R.byName[it.m], r = R.RAR[m.r]; return `<div class="it"><i class="gm" style="background:${m.c};box-shadow:0 0 8px ${m.c}"></i><div class="in"><b style="color:${r.c}">${esc(it.mod ? it.m + ' ' + it.mod : it.m)}</b><small>${r.n} · ${kgf(it.kg)}${it.mod ? ' · <span style="color:' + R.MODS.find(q => q.n === it.mod).c + '">x' + modX(it.mod) + '</span>' : ''}</small></div><span class="v">$${fmt(value(it))}</span>${btns}</div>` }
  function count(name) { return S.inv.filter(i => i.m === name).length }
  function take(need) { const used = []; for (const n in need) { const pool = S.inv.filter(i => i.m === n).sort((a, b) => (a.lock - b.lock) || (a.kg - b.kg)); for (let k = 0; k < need[n]; k++) { const it = pool[k]; used.push(it); S.inv.splice(S.inv.indexOf(it), 1) } } return used }
  // las misiones activas ayudan: lo común/raro que te falta sale más seguido en las zonas donde existe
  function questPick(z) { const w = []; let tot = 0; for (const q of R.QUESTS) { if (S.quests[q.id] || q.goal || q.special || (q.req && !S.quests[q.req]) || !q.need) continue;
      for (const n in q.need) { const m = R.byName[n]; if (!m || m.r > 2 || !m.z.includes(z)) continue; const left = q.need[n] - qGot(q, n) - avail(n); if (left > 0) { w.push([m, left]); tot += left } } }
    // también lo que pide la Puerta de Cristal (si todavía no la abriste y no lo tenés)
    if (!(S.doors && S.doors.secret)) for (const n of ['Malaquita', 'Azurita', 'Amatista']) { const m = R.byName[n]; if (m.z.includes(z) && !avail(n)) { w.push([m, 3]); tot += 3 } }
    if (!tot) return null; let r = Math.random() * tot; for (const [m, k] of w) { r -= k; if (r <= 0) return m } return w[0][0] }
  function autoLock(n) { const m = R.byName[n]; return !!(m && (m.r >= S.lockR || S.lockM[n])) }
  const CHEST = [[50, 0], [100, 50e3], [200, 2e6], [400, 60e6], [800, 2e9]], chestCap = () => CHEST[Math.min(S.chestLv, CHEST.length - 1)][0];
  // misiones de a poco: lo entregado queda guardado en S.qprog
  const qGot = (q, n) => (S.qprog[q.id] || {})[n] || 0;
  const avail = n => S.inv.filter(i => i.m === n).length + S.chest.filter(i => i.m === n).length;
  function giveTo(q, n, k) { const pick = arr => arr.filter(i => i.m === n).sort((a, b) => (a.lock - b.lock) || (value(a) - value(b))); let got = 0;
    for (const src of [S.inv, S.chest]) for (const it of pick(src)) { if (got >= k) break; src.splice(src.indexOf(it), 1); got++ }
    const pr = S.qprog[q.id] || (S.qprog[q.id] = {}); pr[n] = (pr[n] || 0) + got; return got }
  const qNeedTxt = q => Object.keys(q.need).map(n => { const g = qGot(q, n), a = avail(n), tot = Math.min(q.need[n], g + a); return `<span class="${tot >= q.need[n] ? 'ok' : 'no'}">${n} ${tot}/${q.need[n]}${g ? ` <i class="mut">(${g} ya entregados)</i>` : ''}</span>` }).join(' ');
  const hasAll = need => Object.keys(need || {}).every(n => count(n) >= need[n]);
  const needTxt = need => Object.keys(need).map(n => `<span class="${count(n) >= need[n] ? 'ok' : 'no'}">${n} ${Math.min(count(n), need[n])}/${need[n]}</span>`).join(' ');
  // ---------- niveles ----------
  const xpNeed = l => Math.round(60 * Math.pow(l, 1.55));
  function addXP(x) { S.xp += x; while (S.xp >= xpNeed(S.lv)) { S.xp -= xpNeed(S.lv); S.lv++; sfx.lvl(); G.onLevel && G.onLevel(S.lv); const rm = Math.round(150 * Math.pow(S.lv, 2.3)), rs = 5 + S.lv; S.money += rm; S.shards += rs; G.big && G.big(`¡NIVEL ${S.lv}!`, `Premio: $${fmt(rm)} · 💎 ${rs}${G.unlocksAt ? G.unlocksAt(S.lv) : ''}`, '#7ad8ff'); const p = W.player(); W.burst(p.x, p.y + 2, p.z, 0x7ad8ff, 30, 6, 8) } }
  // ---------- cavar y sacudir ----------
  function digZoneOK(z) { const Z = R.ZONES[z], st = stats(); if (Z.t > st.t) return `Tu pala no es tan dura: necesitás Dureza ${Z.t}`; if (S.lv < Z.lv) return `Necesitás nivel ${Z.lv}`; if (Z.key && !S.keys[Z.key]) return Z.key === 'cumbre' ? 'El paso está cerrado: hablá con la Exploradora' : Z.key === 'secreta' ? 'Necesitás la Llave de Cristal (la vende el Comerciante Viajero)' : 'Necesitás la llave del jardín'; return '' }
  function digCheck() { const z = W.zoneAt(W.player().x, W.player().z).dig, st = stats(); if (!z) return 0; const err = digZoneOK(z); if (err) { sfx.err(); toast(err, '#ff5a5a'); return 0 }
    if (fill >= st.cap) { toast('La batea está llena: andá al agua a sacudirla', '#7ad8ff'); return 0 } if (panItems) { toast('Terminá de sacudir la batea primero', '#7ad8ff'); return 0 } return z }
  let greenA = .8; const qualOf = v => v >= greenA && v <= greenA + .12 ? 1.5 : (v >= greenA - .17 && v <= greenA + .27) ? 1 : .3;
  function newGreen() { greenA = .42 + Math.random() * .44; const g = greenA * 100, w = 12; $('dm').style.background = `linear-gradient(90deg,rgba(120,40,30,.85) 0 ${g - 17}%,rgba(200,160,40,.9) ${g - 17}% ${g}%,#3ad07a ${g}% ${g + w}%,rgba(200,160,40,.9) ${g + w}% ${Math.min(100, g + w + 15)}%,rgba(120,40,30,.85) ${Math.min(100, g + w + 15)}%)` }
  function strike(q) {
    const z = digCheck(), st = stats(); if (!z) return; streak = q === 1.5 ? streak + 1 : 0; if (q === 1.5) S.stats.perfects = (S.stats.perfects || 0) + 1; S.stats.bestStreak = Math.max(S.stats.bestStreak || 0, streak); if (streak >= 2) tone(660 + Math.min(streak, 12) * 70, .12, 'triangle', .14);
    const dmod = G.digHook ? G.digHook(z, q) : null; if (dmod && dmod.block) { newGreen(); return }
    newGreen(); const crit = G.digCrit ? G.digCrit(q) : 1; fill = Math.min(st.cap, Math.round((fill + st.digStr * q * crit * (1 + Math.min(streak, 10) * .1) * (dmod ? dmod.mult : 1)) * 100) / 100); G.onStrike && G.onStrike(z, q, crit); if (fill > st.cap - .02) fill = st.cap; panZone = z; sfx.dig(q); const p = W.player(); W.player().act = 'dig'; W.player().actT = 0;
    const dc = R.ZONES[z].lava ? 0x3a2a24 : [8, 9].includes(z) ? 0xdfe8ef : 0x8a6a4a; W.burst(p.x + Math.sin(p.face) * 1.2, p.y + .3, p.z + Math.cos(p.face) * 1.2, dc, 14, 4, 6); W.burst(p.x + Math.sin(p.face) * 1.2, p.y + .2, p.z + Math.cos(p.face) * 1.2, 0xc8b89a, 6, 1.5, 1.5);
    $('dq').textContent = q === 1.5 ? (streak >= 2 ? `¡PERFECTO x${streak}! +${Math.min(streak, 10) * 10}%` : '¡PERFECTO!') : q === 1 ? 'Bien' : 'Flojo'; $('dq').className = ''; void $('dq').offsetWidth; $('dq').className = 'q' + (q * 10 | 0) + ' pop'; setTimeout(() => $('dq').textContent = '', 500);
    if (fill >= st.cap) toast('¡Batea llena! Metete al agua y sacudí', '#7ad8ff');
  }
  function shakeZone() { const pp = W.player(), zz = W.zoneAt(pp.x, pp.z), ev = eventNow(); let z = zz.pan; if (ev && ev.k === 'void' && W.hyp(pp.x - W.VOID.x, pp.z - W.VOID.z) < 7) z = 99; return z }
  let shakeErrT = 0, spinSnd = 0, splashT = 0;
  // turns = vueltas de batea (girando el dedo); cada vuelta lava una parte
  function shakeTurns(turns, fromSpin) {
    if (!panItems && S.inv.length >= stats().bag && fill > 0) { if (shakeErrT <= 0) { sfx.err(); toast('🎒 Bolsa llena: vendé o usá el 🪄 antes de sacudir', '#ff9a5a'); shakeErrT = 2 } return }
    const pp = W.player(), z = shakeZone(); if (!z || fill <= 0 || turns <= 0) return; if (z !== 99) { const err = digZoneOK(z); if (err) { if (shakeErrT <= 0) { sfx.err(); toast(err, '#ff5a5a'); shakeErrT = 2 } return } }
    const st = stats(); pp.act = 'shake'; panKick = Math.min(1, panKick + turns * 3); if (fromSpin) { combo += turns; comboT = .8 } if (!panItems) { panItems = rollPan(z); panZoneR = z }
    shakeP += turns * (.12 + st.shk * .6) / (1 + fill / 60);
    spinSnd += turns; if (spinSnd > .25) { spinSnd = 0; noiseHit(.12, .14 + Math.min(.2, turns * 3), 1800 + Math.random() * 1200); W.shakeKick() }
    splashT += turns; if (splashT > .5) { splashT = 0; const wx = pp.x + Math.sin(pp.face) * .9, wz = pp.z + Math.cos(pp.face) * .9; W.ripple(wx, W.waterAt(wx, wz), wz, 0xcff4ff); W.burst(wx, pp.y + 1.2, wz, 0x9ad8ff, 6, 2.5, 3) }
    if (shakeP >= .999) finishPan(panZoneR);
  }
  function shakeOnce() { shakeTurns(.18) }
  // minerales que van a salir de esta batea (se ven aparecer mientras sacudís)
  function rollPan(z) { const st = stats(), ev = eventNow(), gold = Math.random() < .05; const plm = (G.panLuck ? G.panLuck() : 1) * (G.fireLuck ? G.fireLuck() : 1); let n = Math.max(1, Math.round(Math.sqrt(fill) * 1.25 * rnd(.85, 1.2) * (G.panNX ? G.panNX() : 1))); if (ev && ev.k === 'rapids' && (z === 3 || z === 5)) n *= 2; if (gold) { n = Math.ceil(n * 2); G.big && G.big('✨ ¡BATEA DORADA!', 'El doble de minerales y suerte x2', '#ffd23f'); sfx.lvl() }
    const out = []; out.gold = gold; for (let i = 0; i < n; i++) { const it = roll(z, st.luck * (gold ? 2 : 1) * plm, st), m = R.byName[it.m], a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * .62;
      out.push({ it, m, x: Math.cos(a) * r, y: Math.sin(a) * r, rot: Math.random() * 6.3, sz: Math.min(1.9, .55 + m.r * .12 + Math.sqrt(it.kg) * .5), thr: Math.min(.9, .12 + m.r * .1 + Math.random() * .25) }) }
    out.dirt = Array.from({ length: 130 }, () => { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * .72; return { x: Math.cos(a) * r, y: Math.sin(a) * r, s: .07 + Math.random() * .08, k: Math.random(), c: Math.floor(Math.random() * 3) } }); return out }
  function colAdd(names, show) { for (const q of R.QUESTS) if (q.col && !S.quests[q.id] && (!q.req || S.quests[q.req])) { const cp = (S.colp = S.colp || {})[q.id] || (S.colp[q.id] = {}); let any = 0; for (const n of names) if (q.col[n] && (cp[n] || 0) < q.col[n]) { cp[n] = (cp[n] || 0) + 1; any++ } if (any && show) feed(`⛏ ${esc(q.t)}: ${Object.keys(q.col).map(n => Math.min(q.col[n], cp[n] || 0) + '/' + q.col[n]).join(' · ')}`, '#ffb04a') } }
  function finishPan(z) {
    const st = stats(), ev = eventNow(); const items = panItems || rollPan(z), n = items.length; const cbn = Math.min(15, Math.floor(combo));
    if (cbn >= 3) { const boost = 1 + cbn * .08; let up = 0; for (const q of items) { const alt = roll(z, st.luck * boost, st); if (value(alt) > value(q.it)) { q.it = alt; q.m = R.byName[alt.m]; up++ } } feed(`🌀 Combo x${cbn}: suerte +${Math.round((boost - 1) * 100)}%${up ? ` · ${up} mejoraron` : ''}`, '#ff9aff') } combo = 0; panShow = 1.8; panShowItems = items; panItems = null;
    fill = 0; shakeP = 0; S.stats.pans++; if (S.set.auto && st.autoPilot) { const tn = now(); if (lastApPan && tn - lastApPan > 1500 && tn - lastApPan < 60000) S.apSpp = S.apSpp ? S.apSpp * .8 + (tn - lastApPan) * .2 : tn - lastApPan; lastApPan = tn } let xp = 0, best = null, lost = 0, overV = 0;
    for (let i = 0; i < n; i++) { const it = items[i].it, m = items[i].m; xp += 4 * Math.pow(3, m.r);
      if (!S.found[it.m]) { S.found[it.m] = 1; feed(`📖 Nuevo: <b style="color:${R.RAR[m.r].c}">${esc(it.m)}</b>`, R.RAR[m.r].c); const nf = Object.keys(S.found).length; if (nf % 5 === 0) { const rw = Math.round(400 * Math.pow(nf, 1.8)); S.money += rw; S.shards += 20; setTimeout(() => G.big && G.big(`📖 ${nf} MINERALES`, `Colección: +$${fmt(rw)} · 💎 20`, '#ffd23f'), 1600) } }
      if (m.r >= 3) S.shards += m.r * 2;
      if (S.inv.length >= st.bag) { lost++; overV += value(it); continue } S.inv.push(it); if (!best || value(it) > value(best)) best = it;
      if (m.r >= 2 || it.mod) feed(`<b style="color:${R.RAR[m.r].c}">${esc(it.m)}${it.mod ? ' ' + it.mod : ''}</b> · ${kgf(it.kg)}`, R.RAR[m.r].c);
      if (i < 6 || m.r >= 2) W.gem(parseInt(m.c.slice(1), 16), m.r);
      if (m.r >= 4) { toast(`✨ ¡${R.RAR[m.r].n.toUpperCase()}! ${esc(it.m)}${it.mod ? ' ' + it.mod : ''}`, R.RAR[m.r].c); const p = W.player(); W.burst(p.x, p.y + 2, p.z, parseInt(m.c.slice(1), 16), 40, 7, 9) }
      if (m.r >= 4 && G.onFind) G.onFind(it, m); if (!S.stats.best || value(it) > S.stats.best.v) S.stats.best = { m: it.m, mod: it.mod, kg: it.kg, v: value(it) } }
    if (ev && ev.k === 'meteor') S.shards += 1 + Math.floor(Math.random() * 3); G.onPanZ && G.onPanZ(z, items); colAdd(items.map(x => x.it.m), true);
    const nm = items.filter(q => q.it.mod && q.it.mod !== 'del Vacío' && !(R.MODS.find(m => m.n === q.it.mod) || {}).w).length; if (nm) { S.stats.mut = (S.stats.mut || 0) + nm; feed(`🌌 ¡Mutación ${ev ? ev.mut : ''}!`, ev ? ev.col : '#fff') }
    const maxR = best ? rarOf(best) : 0; sfx.find(maxR); addXP(xp); G.onPan && G.onPan(items, best);
    if (lost) { S.money += overV; S.stats.earned += overV } feed(`🪙 ${n} minerales${lost ? ` · <span style="color:#ffd23f">${lost} no entraban: se vendieron solos (+$${fmt(overV)})</span>` : ''}`, '#ffd23f');
    if (lost) toast(`🎒 Bolsa llena: ${lost} minerales se vendieron solos (+$${fmt(overV)})`, '#ffd23f'); save();
  }
  // ---------- canaleta (sluice) ----------
  function sluiceTick() { if (S.sluice < 0) return; const sl = R.SLUICES[S.sluice], per = 20 / sl.eff * 1000, dt = now() - S.sl.t; if (dt < per) return; const k = Math.floor(dt / per); S.sl.t += k * per; S.sl.n = Math.min(sl.cap, S.sl.n + k) }
  function bestZoneFor(t) { let z = 1; for (let i = 1; i <= 13; i++) { const Z = R.ZONES[i]; if (Z.t <= t && !Z.key && S.lv >= Z.lv) z = i } return z }
  G.collect = () => { sluiceTick(); const sl = R.SLUICES[S.sluice], st = stats(), z = bestZoneFor(sl.t); let got = 0;
    while (S.sl.n > 0 && S.inv.length < st.bag) { const it = roll(z, sl.luck * (1 + (museumBonus().luck || 0)), st); S.inv.push(it); S.found[it.m] = 1; S.sl.n--; got++ }
    sfx.coin(); toast(`Recogiste ${got} minerales de la canaleta${S.sl.n ? ' (bolsa llena)' : ''}`); save(); talk(npcById('mecanico')) };
  // ---------- tienda ----------
  const npcById = id => W.npcs.find(n => n.id === id);
  function canBuy(it) { if (it.lv && S.lv < it.lv) return `Nivel ${it.lv}`; if (it.need && !hasAll(it.need)) return 'Faltan minerales'; if (S.money < it.p) return 'Sin plata'; return '' }
  function gearCard(kind, i, it) {
    const own = S.owned[kind].includes(i), eq = S[kind] === i;
    const statL = kind === 'pan' ? `🍀 ${it.luck} · 📦 ${it.cap} · 💪 ${it.shk} · ⏱ ${it.spd}${it.pas.size ? ' · Tamaño ' + (it.pas.size > 0 ? '+' : '') + it.pas.size * 100 + '%' : ''}${it.pas.mod ? ' · Mod +' + it.pas.mod * 100 + '%' : ''}`
      : kind === 'shovel' ? `⛏ Fuerza ${it.str} · ⚡ Vel ${it.spd} · 🪨 Dureza ${it.t}` : `🍀 ${it.luck} · 📦 ${it.cap} · Dureza ${it.t} · x${it.eff}`;
    const why = own ? '' : canBuy(it);
    return `<div class="card ${eq ? 'eq' : ''}"><b>${esc(it.n)}</b><small>${statL}</small>${it.need ? `<small class="need">${needTxt(it.need)}</small>` : ''}${it.lv ? `<small>Nivel ${it.lv}</small>` : ''}
      ${eq ? '<button disabled>Equipado</button>' : own ? `<button onclick="G.equip('${kind}',${i})">Equipar</button>` : `<button ${why ? 'class="dis"' : ''} onclick="G.buy('${kind}',${i})">$${fmt(it.p)}${why ? ' · ' + why : ''}</button>`}</div>` }
  G.buy = (kind, i) => { const list = kind === 'pan' ? R.PANS : kind === 'shovel' ? R.SHOVELS : R.SLUICES, it = list[i], why = canBuy(it); if (why) { sfx.err(); toast(why, '#ff5a5a'); return }
    S.money -= it.p; if (it.need) take(it.need); S.owned[kind].push(i); G.equip(kind, i, true); sfx.coin(); toast(`Compraste ${it.n}`); save(); reopen() };
  G.equip = (kind, i, q) => { if (kind === 'pan' && S.pan !== i) { S.ench = -1 } S[kind] = i; if (kind === 'sluice') S.sl.t = now(); if (!q) { sfx.click(); reopen() } updGear() };
  G.buyBag = i => { const b = R.BAGS[i]; if (S.money < b.p) { sfx.err(); return toast('Sin plata', '#ff5a5a') } S.money -= b.p; S.bag = i; sfx.coin(); toast(`Ahora tenés ${b.n} (${b.c} lugares)`); save(); reopen() };
  let lastOpen = null; const reopen = () => lastOpen && lastOpen();
  function shop(id) {
    lastOpen = () => shop(id); let h = '<h4>Bateas</h4><div class="grid">'; R.PANS.forEach((p, i) => { if (p.shop === id) h += gearCard('pan', i, p) }); h += '</div><h4>Palas</h4><div class="grid">';
    R.SHOVELS.forEach((p, i) => { if (p.shop === id) h += gearCard('shovel', i, p) }); h += '</div>';
    if (id === 'pueblo' || id === 'fortuna') { h += '<h4>Bolsas</h4><div class="grid">'; R.BAGS.forEach((b, i) => { if (i === 0) return; h += `<div class="card ${S.bag >= i ? 'eq' : ''}"><b>${b.n}</b><small>🎒 ${b.c} lugares</small>${S.bag >= i ? '<button disabled>Tuya</button>' : `<button onclick="G.buyBag(${i})">$${fmt(b.p)}</button>`}</div>` }); h += '</div>' }
    panel(npcById(NPC_SHOP[id]).n, h, 'wide') }
  const NPC_SHOP = { pueblo: 'tendero', fortuna: 'tendero2', gruta: 'tendero3', volcan: 'tendero4', cumbre: 'tendero5', jardin: 'tendero6' };
  // ---------- vender ----------
  function sellPanel() { lastOpen = sellPanel; const items = S.inv.slice().sort((a, b) => value(b) - value(a)); let tot = 0; items.forEach(i => { if (!i.lock) tot += value(i) });
    panel('Mercader', `<p class="say">"Te compro todo lo que encuentres. Lo bloqueado 🔒 no lo toco."</p><button class="big" onclick="G.sellAll()">Vender todo · $${fmt(tot)}</button>
      <div class="list">${items.map(i => itemRow(i, `<button class="sm ${i.lock ? 'lk' : ''}" onclick="G.lock(${i.id})">${i.lock ? '🔒' : '🔓'}</button><button class="sm" onclick="G.sell(${i.id})">Vender</button>`)).join('') || '<p class="mut">No tenés nada para vender.</p>'}</div>`) }
  function doSell(list) { let v = 0; list.forEach(it => { v += value(it); S.inv.splice(S.inv.indexOf(it), 1) }); if (!list.length) return; S.money += v; S.stats.sold += list.length; S.stats.earned += v; G.onSell && G.onSell(v, list.length); addXP(Math.round(Math.sqrt(v) / 3));
    sfx.coin(); toast(`+$${fmt(v)}`, '#5fd16a'); const p = W.player(); W.burst(p.x, p.y + 2, p.z, 0xffd23f, 18, 5, 7); save() }
  G.sellAll = () => { doSell(S.inv.filter(i => !i.lock)); reopen() };
  G.sell = id => { doSell(S.inv.filter(i => i.id === id)); reopen() };
  G.lock = id => { const i = S.inv.find(x => x.id === id); if (i) i.lock = !i.lock; sfx.click(); reopen() };
  // ---------- museo ----------
  function museumPanel() { lastOpen = museumPanel; const mb = museumBonus(); const cand = {}; S.inv.forEach(i => { const c = cand[i.m], sc = i.kg * modX(i.mod); if (!c || sc > c.kg * modX(c.mod)) cand[i.m] = i });
    let h = `<p class="say">"Donanos un ejemplar de cada mineral y te damos bonus permanentes. Si traés uno con modificador, vale más."</p><div class="bon">${Object.keys(mb).map(k => `<span>${R.MSTAT[k] || k} +${(mb[k] * 100).toFixed(0)}%</span>`).join('') || '<span>Sin bonus todavía</span>'}</div>`;
    const ready = Object.values(cand).filter(i => { const cur = S.museum[i.m]; return !cur || (i.mod && !cur.mod) });
    h += ready.length ? `<h4>Podés donar</h4><div class="list">${ready.map(i => itemRow(i, `<button class="sm" onclick="G.donate(${i.id})">Donar</button>`)).join('')}</div>` : '<p class="mut">No tenés minerales nuevos para donar.</p>';
    h += `<h4>Vitrinas (${Object.keys(S.museum).length}/${R.M.length})</h4><div class="mus">${R.M.map(m => { const it = S.museum[m.n]; return `<div class="vit ${it ? 'on' : ''}" style="${it ? 'border-color:' + R.RAR[m.r].c : ''}"><i class="gm" style="background:${it ? m.c : '#333'}"></i><small>${it ? esc(m.n) + (it.mod ? ' ★' : '') : '???'}</small></div>` }).join('')}</div>`;
    panel('Museo', h, 'wide') }
  G.donate = id => { const it = S.inv.find(i => i.id === id); if (!it) return; S.inv.splice(S.inv.indexOf(it), 1); S.museum[it.m] = { kg: it.kg, mod: it.mod }; const m = R.byName[it.m];
    sfx.find(m.r); toast(`Donaste ${it.m}: ${R.MSTAT[m.ms]} +${[2, 3, 5, 8, 12, 18, 30][m.r] * (it.mod ? 1.5 : 1)}%`, R.RAR[m.r].c); save(); reopen() };
  // ---------- crafteo ----------
  function craftPanel() { lastOpen = craftPanel; const gf = gearFx();
    let h = `<p class="say">"Traeme minerales y te forjo joyas. Cuanto más pesados, más estrellas."</p><div class="bon">${Object.keys(gf).map(k => `<span>${statName(k)} +${fmtStat(k, gf[k])}</span>`).join('') || '<span>Sin joyas equipadas</span>'}</div><h4>Recetas</h4><div class="grid">`;
    S.eliteUnl = S.eliteUnl || {}; R.RECIPES.forEach((r, i) => { if (r.elite && !S.eliteUnl[i]) { if (i === R.RECIPES.findIndex(x => x.elite)) h += `</div><h4>📜 Las 4 mejores recetas</h4><p class="mut">Se desbloquean con Pergaminos de Forja (misiones de recolección de la Isla Sakura y del Desierto). Tenés ${S.forgeScrolls || 0}.</p><div class="grid">`; h += `<div class="card lockd"><b>🔒 ${esc(r.n)}</b><small>${r.slot} · ${Object.keys(r.fx).map(k => statName(k) + ' +' + fmtStat(k, r.fx[k])).join(', ')}</small><button ${S.forgeScrolls ? '' : 'class="dis"'} onclick="G.unlockElite(${i})">📜 Desbloquear</button></div>`; return } if (r.elite && i === R.RECIPES.findIndex(x => x.elite)) h += `</div><h4>📜 Las 4 mejores recetas</h4><div class="grid">`; const ok = hasAll(r.need); h += `<div class="card ${r.elite ? 'eq' : ''}"><b>${esc(r.n)}</b><small>${r.slot} · ${Object.keys(r.fx).map(k => statName(k) + ' +' + fmtStat(k, r.fx[k])).join(', ')}</small><small class="need">${needTxt(r.need)}</small><button ${ok ? '' : 'class="dis"'} onclick="G.craft(${i})">Forjar</button></div>` });
    h += '</div><h4>Tus joyas</h4><div class="list">' + (S.gear.map((g, i) => { const r = R.RECIPES[g.r], on = isEq(i); return `<div class="it"><i class="gm" style="background:#ffd23f"></i><div class="in"><b>${esc(r.n)} ${'★'.repeat(g.q)}</b><small>${r.slot}</small></div><button class="sm" onclick="G.wear(${i})">${on ? 'Sacar' : 'Poner'}</button></div>` }).join('') || '<p class="mut">Todavía no forjaste nada.</p>') + '</div>';
    h += `<h4>Mejorar herramientas</h4><div class="grid">${upHTML()}</div>`; panel('Herrera', h, 'wide') }
  const statName = k => ({ luck: 'Suerte', cap: 'Capacidad', shk: 'Fuerza sacudir', digStr: 'Fuerza cavar', size: 'Tamaño', mod: 'Modificadores', speed: 'Velocidad', sell: 'Venta', shakeSpdP: 'Vel. sacudir' }[k] || k);
  const fmtStat = (k, v) => ['size', 'mod', 'speed', 'sell', 'shakeSpdP'].includes(k) ? Math.round(v * 100) + '%' : (Math.round(v * 10) / 10);
  const isEq = i => S.eq.collar === i || S.eq.amuleto === i || S.eq.anillo.includes(i);
  G.unlockElite = i => { if (!S.forgeScrolls) { sfx.err(); return toast('Necesitás un 📜 Pergamino de Forja: hacé las misiones de recolección del Jardín y del Oasis', '#ff9a5a') } S.forgeScrolls--; S.eliteUnl[i] = 1; sfx.lvl(); G.big && G.big('📜 ¡RECETA DESBLOQUEADA!', R.RECIPES[i].n, '#ffb04a'); save(); reopen() };
  G.craft = i => { const r = R.RECIPES[i]; if (r.elite && !(S.eliteUnl || {})[i]) { sfx.err(); return toast('Primero desbloqueala con un 📜 Pergamino de Forja', '#ff9a5a') } if (!hasAll(r.need)) { sfx.err(); return toast('Te faltan minerales', '#ff5a5a') } const used = take(r.need), avg = used.reduce((a, b) => a + b.kg, 0) / used.length;
    const q = 1 + [.12, .22, .4, .8].filter(t => avg >= t).length; S.gear.push({ r: i, q }); const gi = S.gear.length - 1; G.wear(gi, true); sfx.lvl(); toast(`Forjaste ${r.n} ${'★'.repeat(q)}`, '#ffd23f'); save(); reopen() };
  G.wear = (i, q) => { const r = R.RECIPES[S.gear[i].r]; if (isEq(i)) { if (S.eq.collar === i) S.eq.collar = -1; if (S.eq.amuleto === i) S.eq.amuleto = -1; S.eq.anillo = S.eq.anillo.map(x => x === i ? -1 : x) }
    else if (r.slot === 'anillo') { const f = S.eq.anillo.indexOf(-1); S.eq.anillo[f >= 0 ? f : 0] = i } else S.eq[r.slot] = i; if (!q) { sfx.click(); reopen() } };
  // ---------- encantar ----------
  function enchPanel() { lastOpen = enchPanel; const e = ench();
    let h = `<p class="say">El cristal brilla. Ofrecé un mineral catalizador para encantar tu batea (<b>${esc(R.PANS[S.pan].n)}</b>). El encantamiento anterior se pierde.</p>
      <div class="bon"><span>Actual: ${e ? `<b>${e.n}</b> (${Object.keys(e.fx).map(k => statName(k) + ' +' + fmtStat(k, e.fx[k])).join(', ')})` : 'ninguno'}</span></div>
      <div class="grid"><div class="card"><b>Con Prismita</b><small>Encantamientos comunes a raros</small><small class="need">${needTxt({ 'Prismita': 1 })}</small><button onclick="G.enchant('Prismita')">Encantar</button></div>
      <div class="card"><b>Con Eterita</b><small>Sin los comunes. Puede salir Divino o Cósmico</small><small class="need">${needTxt({ 'Eterita': 1 })}</small><button onclick="G.enchant('Eterita')">Encantar</button></div></div>
      <h4>Posibles</h4><div class="bon">${R.ENCH.map(x => `<span>${x.n}: ${Object.keys(x.fx).map(k => statName(k) + ' +' + fmtStat(k, x.fx[k])).join(', ')}${x.only === 'e' ? ' (solo Eterita)' : x.only === 'a' ? ' (solo Prismita)' : ''}</span>`).join('')}</div>`;
    panel('Altar de Encantar', h, 'wide') }
  G.enchant = cat => { if (!count(cat)) { sfx.err(); return toast(`Necesitás ${cat}`, '#ff5a5a') } take({ [cat]: 1 });
    const pool = R.ENCH.map((x, i) => ({ i, w: cat === 'Prismita' ? (x.only === 'e' ? 0 : x.w) : (x.only === 'a' ? 0 : x.only === 'e' ? x.we * 20 : x.w) })), tot = pool.reduce((a, b) => a + b.w, 0); let r = Math.random() * tot, pick = 0;
    for (const p of pool) { r -= p.w; if (r <= 0) { pick = p.i; break } } S.ench = pick; const e = R.ENCH[pick]; sfx.find(e.w <= 1 ? 5 : e.w <= 5 ? 3 : 1); toast(`✨ Tu batea ahora es <b>${e.n}</b>`, '#c070ff');
    const a = npcById('altar'); W.burst(a.x, a.y + 2.4, a.z, 0xc070ff, 40, 6, 7); save(); reopen() };
  // ---------- pociones, esquirlas, tótems ----------
  const spellCards = () => { const po = S.pot; return `<div class="card wide ${S.set.autoSell ? 'eq' : ''}"><b>🪄 Venta automática ${S.set.autoSell ? '(PRENDIDA)' : ''}</b><small>Cuando se llena la bolsa vendo solo, gastando un Pergamino (tenés ${S.sellScrolls || 0}) o el Hechizo de Venta${S.sellSpell ? ' (lo sabés)' : ''}. Lo bloqueado 🔒 nunca se vende.</small><button onclick="G.toggleAutoSell()">${S.set.autoSell ? 'Apagar' : 'Prender'}</button><button onclick="G.buyScroll()">+1 Pergamino 💎 30</button></div>` +
    R.POTIONS.filter(p => p.spell).map(p => { const on = po[p.id] && po[p.id] > now(); return `<div class="card ${on ? 'eq' : ''}"><b>${p.ic} ${p.n}</b><small>${p.d} · ${p.min} min</small>${on ? `<small>Activo: ${Math.ceil((po[p.id] - now()) / 60000)} min</small>` : ''}<button onclick="G.potion('${p.id}')">💎 ${p.cost}${on ? ' (sumar)' : ''}</button></div>` }).join('') };
  G.spells = () => { lastOpen = G.spells; curNPC = null; sfx.click(); panel(`✨ Hechizos · 💎 ${fmt(S.shards)}`, `<p class="mut">Se pagan con esquirlas 💎 y se activan al instante, estés donde estés. Si comprás uno que ya tenés, se suma el tiempo.</p><div class="grid">${spellCards()}</div>`, 'wide') };
  function potionPanel() { lastOpen = potionPanel; const po = S.pot;
    panel('Alquimista', `<p class="say">"Burbujeantes y recién hechas. Duran unos minutos."</p><div class="grid"><div class="card ${S.sellSpell ? 'eq' : ''}"><b>🪄 Hechizo de Venta</b><small>Para siempre: vendé desde cualquier lugar, cada 3 minutos</small>${S.sellSpell ? '<button disabled>Ya lo sabés</button>' : '<button onclick="G.learnSell()">$1.50M</button>'}</div>${R.POTIONS.filter(p => !p.spell).map(p => { const on = po[p.id] && po[p.id] > now();
      return `<div class="card ${on ? 'eq' : ''}"><b>${p.n}</b><small>${Object.keys(p.fx).map(k => ({ luckP: 'Suerte', capP: 'Capacidad', strP: 'Fuerza de cavar', sellP: 'Venta' }[k]) + ' +' + p.fx[k] * 100 + '%').join(', ')} · ${p.min} min</small>${on ? `<small>Activa: ${Math.ceil((po[p.id] - now()) / 1000)} s</small>` : ''}<button onclick="G.potion('${p.id}')">${p.cur === 'f' ? '💎 ' + p.cost : '$' + fmt(p.cost)}</button></div>` }).join('')}</div><h4>✨ Hechizos</h4><div class="grid">${spellCards()}</div>`, 'wide') }
  G.potion = id => { const p = R.POTIONS.find(x => x.id === id); if (p.cur === 'f' ? S.shards < p.cost : S.money < p.cost) { sfx.err(); return toast('No te alcanza', '#ff5a5a') }
    if (p.cur === 'f') S.shards -= p.cost; else S.money -= p.cost; S.pot[id] = Math.max(now(), S.pot[id] || 0) + p.min * MIN; sfx.find(2); if (p.fx.auto) { S.set.auto = true; apZone = 0; G.big && G.big('🤖 BUSCADOR FANTASMA', 'AUTO prendido: cava, camina, sacude y vuelve solo', '#9ae8ff') } else toast(`${p.ic ? p.ic + ' ' : ''}${p.n} activado`, '#c070ff'); save(); reopen() };
  function shardPanel() { lastOpen = shardPanel;
    panel('Vendedor de Esquirlas', `<p class="say">"Esquirlas de meteorito 💎. Las conseguís con misiones, minerales épicos o más, y en la lluvia de meteoritos."</p><div class="grid">${R.TOTEMS.map(t => `<div class="card"><b>${t.n}</b><small>${t.fx === 'luck' ? 'Suerte' : 'Fuerza de cavar'} x2 en un área, 10 minutos. Tenés ${S.totems[t.id]}</small><button onclick="G.buyTotem('${t.id}')">💎 ${t.cost}</button>${S.totems[t.id] ? `<button onclick="G.useTotem('${t.id}')">Plantar acá</button>` : ''}</div>`).join('')}
      <div class="card"><b>🪄 Pergamino de Venta</b><small>Vendé todo desde donde estés, una vez. Tenés ${S.sellScrolls || 0}</small><button onclick="G.buyScroll()">💎 30</button></div>
      <div class="card"><b>Bolsa de plata</b><small>Cambiá 100 💎 por plata según tu nivel</small><button onclick="G.shardCash()">💎 100</button></div></div>`, 'wide') }
  G.buyTotem = id => { const t = R.TOTEMS.find(x => x.id === id); if (S.shards < t.cost) { sfx.err(); return toast('Te faltan esquirlas', '#ff5a5a') } S.shards -= t.cost; S.totems[id]++; sfx.coin(); save(); reopen() };
  G.useTotem = id => { if (!S.totems[id]) return; S.totems[id]--; const p = W.player(); W.placeTotem(R.TOTEMS.find(x => x.id === id).fx, p.x + Math.sin(p.face) * 2, p.z + Math.cos(p.face) * 2, now() + 10 * MIN); sfx.lvl(); toast('Tótem plantado: x2 en el círculo durante 10 min', '#3aff7a'); save(); G.close() };
  G.shardCash = () => { if (S.shards < 100) { sfx.err(); return toast('Te faltan esquirlas', '#ff5a5a') } S.shards -= 100; const v = Math.round(800 * Math.pow(S.lv, 2.4)); S.money += v; sfx.coin(); toast(`+$${fmt(v)}`, '#5fd16a'); save(); reopen() };
  // ---------- canaleta ----------
  function sluicePanel() { lastOpen = sluicePanel; sluiceTick(); let h = `<p class="say">"Una canaleta lava sedimento sola, aunque cierres el juego. Se pone en el arroyo de acá al lado."</p>`;
    if (S.sluice >= 0) { const sl = R.SLUICES[S.sluice]; h += `<div class="bon"><span><b>${sl.n}</b> · ${S.sl.n}/${sl.cap} minerales · 1 cada ${Math.round(20 / sl.eff)} s · sacando de ${R.ZONES[bestZoneFor(sl.t)].n}</span></div><button class="big" onclick="G.collect()">Recoger ${S.sl.n}</button>` }
    h += '<div class="grid">' + R.SLUICES.map((s, i) => gearCard('sluice', i, s)).join('') + '</div>'; panel('Mecánico', h, 'wide') }
  // ---------- misiones ----------
  function questsOf(npc) { return R.QUESTS.filter(q => q.npc === npc && !S.quests[q.id] && (!q.req || S.quests[q.req])) }
  const GOALT = { museum: ['Minerales en el museo', () => Object.keys(S.museum).length], zones: ['Zonas visitadas', () => Object.keys(S.zones).length], pans: ['Bateas lavadas', () => S.stats.pans], streak: ['Mejor racha de PERFECTO', () => S.stats.bestStreak || 0], found: ['Minerales distintos', () => Object.keys(S.found).length], mut: ['Mutaciones de evento', () => S.stats.mut || 0], earn: ['Plata ganada', () => S.stats.earned] };
  const colGot = (q, n) => ((S.colp || {})[q.id] || {})[n] || 0;
  const colTxt = q => Object.keys(q.col).map(n => { const g = Math.min(q.col[n], colGot(q, n)); return `<span class="${g >= q.col[n] ? 'ok' : 'no'}">⛏ ${n} ${g}/${q.col[n]}</span>` }).join(' ');
  const questReady = q => q.col ? Object.keys(q.col).every(n => colGot(q, n) >= q.col[n]) : q.special === 'tutorial' ? S.stats.sold > 0 : q.goal ? GOALT[q.goal.type][1]() >= q.goal.n : Object.keys(q.need).every(n => qGot(q, n) + avail(n) >= q.need[n]);
  const canPart = q => !q.special && !q.goal && !q.col && Object.keys(q.need).some(n => qGot(q, n) < q.need[n] && avail(n) > 0);
  const goalTxt = q => { const g = GOALT[q.goal.type], v = g[1](), ok = v >= q.goal.n; return `<span class="${ok ? 'ok' : 'no'}">${g[0]}: ${q.goal.type === 'earn' ? '$' + fmt(Math.min(v, q.goal.n)) + ' / $' + fmt(q.goal.n) : Math.min(v, q.goal.n) + ' / ' + q.goal.n}</span>` };
  function questPanel(npc) { lastOpen = () => questPanel(npc); const q = questsOf(npc)[0], name = npcById(npc).n;
    if (!q) return panel(name, `<p class="say">"¡Gracias por todo, buscador! Por ahora no necesito nada más."</p>`);
    const ok = questReady(q), rw = q.rw;
    panel(name, `<h4>${esc(q.t)}</h4><p class="say">"${esc(q.d)}"</p>${q.special ? `<small class="need"><span class="${ok ? 'ok' : 'no'}">Vender algo al Mercader</span></small>` : q.col ? `<small class="need">${colTxt(q)}</small><small class="mut">Solo recolectar: no se entrega nada. Cuenta lo que sacás mientras la misión está activa.</small>` : q.goal ? `<small class="need">${goalTxt(q)}</small>` : `<small class="need">${qNeedTxt(q)}</small>`}
      <div class="bon">${rw.money ? `<span>Premio: $${fmt(rw.money)}</span>` : ''}<span>⭐ ${fmt(rw.xp)} XP</span><span>💎 ${rw.shards}</span>${rw.sell ? `<span>Venta +${rw.sell * 100}% permanente</span>` : ''}${rw.scroll ? '<span>📜 Pergamino de Forja</span>' : ''}${rw.key ? `<span>🗝 Llave: ${rw.key === 'jardin' ? 'Jardín Perdido' : 'Cumbre Helada'}</span>` : ''}</div>
      ${ok ? `<button class="big" onclick="G.turnIn('${q.id}')">Entregar y terminar</button>` : canPart(q) ? `<button class="big" onclick="G.partIn('${q.id}')">📦 Entregar lo que tengo</button><small class="mut">Lo que entregues queda guardado: podés traer el resto de a poco (de la bolsa y del cofre).</small>` : `<button class="big dis">Todavía no tenés nada para entregar</button>`}`) }
  G.partIn = id => { const q = R.QUESTS.find(x => x.id === id); let n = 0; for (const k in q.need) n += giveTo(q, k, q.need[k] - qGot(q, k)); if (!n) { sfx.err(); return toast('No tenés nada de lo que pide', '#ff5a5a') }
    sfx.coin(); const left = Object.keys(q.need).reduce((a, k) => a + Math.max(0, q.need[k] - qGot(q, k)), 0); toast(`📦 Entregaste ${n}. ${left ? `Faltan ${left}` : '¡Listo!'}`, '#5fd16a'); if (!left) return G.turnIn(id); save(); reopen() };
  G.turnIn = id => { const q = R.QUESTS.find(x => x.id === id), ok = questReady(q); if (!ok) { sfx.err(); return toast('Todavía te falta', '#ff5a5a') }
    if (!q.special && !q.goal && !q.col) { for (const k in q.need) giveTo(q, k, q.need[k] - qGot(q, k)); delete S.qprog[id] } S.quests[id] = 1; const rw = q.rw; S.money += rw.money; S.shards += rw.shards; if (rw.sell) S.sellB += rw.sell; if (rw.key) S.keys[rw.key] = 1; if (rw.scroll) { S.forgeScrolls = (S.forgeScrolls || 0) + 1; setTimeout(() => G.big && G.big('📜 ¡PERGAMINO DE FORJA!', 'Llevalo a la Herrera: desbloquea una de las 4 mejores recetas', '#ffb04a'), 900) } addXP(rw.xp);
    sfx.lvl(); toast(`✅ ${q.t}: +$${fmt(rw.money)}${rw.key ? ' · ¡llave nueva!' : ''}`, '#5fd16a'); save(); reopen() };
  // ---------- barquero ----------
  const FERRY = [['main', 'Isla Principal', '🏝', 'Pueblo Dorado, Fortuna, la playa y la Cueva de Cristal', {}], ['cald', 'Isla del Volcán', '🌋', 'Arenas Volcánicas y el Horno de Magma', { t: 4 }],
    ['snow', 'Isla Nevada', '🏔', 'Río Helado y Cumbre Helada', { t: 5 }], ['sak', 'Isla Sakura', '🌸', 'El Jardín Sakura y sus cerezos', { t: 6, lv: 35, key: 'jardin' }], ['des', 'Isla del Desierto', '🏜', 'El Oasis del Desierto', { t: 6, lv: 30 }]];
  function ferryNeeds(r) { const st = stats(), out = []; if (r.t) out.push([st.t >= r.t, `Pala de dureza ${r.t}`]); if (r.lv) out.push([S.lv >= r.lv, `Nivel ${r.lv}`]); if (r.key) out.push([!!S.keys[r.key], 'Llave del jardín (Guardiana de la Cueva)']); return out }
  function ferryPanel() { lastOpen = ferryPanel; const here = W.islandAt(W.player().x, W.player().z);
    panel('Barquero', `<p class="say">"Te llevo a cualquier isla, pero solo si estás preparado. Allá la tierra es más dura y los minerales más caros."</p><div class="tgrid">${FERRY.filter(f => f[0] !== here).map(([k, n, ic, d, r]) => { const nd = ferryNeeds(r), ok = nd.every(x => x[0]);
      return `<div class="tz ${ok ? 'open' : 'lock'}"><div class="ti">${ic}</div><b>${n}</b><small>${d}</small><small class="need">${nd.map(([o, t]) => `<span class="${o ? 'ok' : 'no'}">${o ? '✔' : '✖'} ${t}</span>`).join('')}</small><button ${ok ? '' : 'class="dis"'} onclick="G.sail('${k}')">Zarpar</button></div>` }).join('')}</div>`, 'wide') }
  G.sail = k => { const f0 = FERRY.find(f => f[0] === k), nd = ferryNeeds(f0[4]); if (!nd.every(x => x[0])) { sfx.err(); return toast('Te falta: ' + nd.filter(x => !x[0]).map(x => x[1]).join(', '), '#ff5a5a') }
    S.isles = S.isles || {}; const first = !S.isles[k]; S.isles[k] = 1; const d = W.DOCKS[k]; G.close(); fadeTo(() => { const c = { main: [0, 0], cald: [330, 30], snow: [-20, -330], sak: [-250, 225], des: [330, -320] }[k]; const vx = c[0] * W.K - d[0], vz = c[1] * W.K - d[1], L = Math.hypot(vx, vz); W.teleport(d[0] + vx / L * 9, d[1] + vz / L * 9);
      if (first && k !== 'main') G.big && G.big(`${f0[2]} ${f0[1].toUpperCase()}`, '¡Isla nueva desbloqueada!', '#7ad8ff'); else toast('⛵ ¡Llegaste!', '#7ad8ff'); save() }) };
  function fadeTo(fn) { const f = $('flash'); f.style.transition = 'none'; f.style.background = '#000'; f.style.opacity = 1; tone(220, .6, 'sine', .15); setTimeout(() => { fn(); f.style.transition = 'opacity 1.2s'; f.style.opacity = 0 }, 650) }
  // ---------- waypoints ----------
  const islandOK = k => k === 'main' || (S.isles && S.isles[k]);
  function wayPanel() { lastOpen = wayPanel; S.ways = S.ways || {}; const here = W.nearWay(W.player().x, W.player().z, 6), IN = { main: '🏝 Isla Principal', cald: '🌋 Isla del Volcán', snow: '🏔 Isla Nevada', sak: '🌸 Isla Sakura', des: '🏜 Isla del Desierto' };
    let h = `<p class="mut">Tocaste la piedra de viaje. Podés ir a cualquier piedra que ya hayas activado (las que no, aparecen como ???). Para ir a otra isla primero tenés que llegar en barco.</p>`;
    for (const k of ['main', 'cald', 'snow', 'sak', 'des']) { const L = W.waypoints.filter(w => w.isl === k); h += `<h4>${IN[k]}${islandOK(k) ? '' : ' 🔒'}</h4><div class="tgrid">` + L.map(w => { const on = S.ways[w.id] && islandOK(k), cur = here && here.id === w.id;
      return on ? `<div class="tz open"><div class="ti">⚑</div><b>${w.n}</b>${cur ? '<small>Estás acá</small>' : `<button onclick="G.wayGo('${w.id}')">Viajar</button>`}</div>` : `<div class="tz lock"><div class="ti">❔</div><b>???</b><small>${islandOK(k) ? 'Encontrá esta piedra caminando' : 'Llegá en barco primero'}</small></div>` }).join('') + '</div>' }
    panel('Piedra de viaje', h, 'wide') }
  G.wayGo = id => { const w = W.waypoints.find(q => q.id === id); if (!w || !(S.ways && S.ways[id]) || !islandOK(w.isl)) return; G.close(); fadeTo(() => { const h0 = W.H(w.x, w.z); let bx = w.x + 2, bz = w.z, bd = 1e9; for (let a = 0; a < 6.28; a += .5) { const x = w.x + Math.cos(a) * 2.6, z = w.z + Math.sin(a) * 2.6, d = Math.abs(W.H(x, z) - h0); if (d < bd && W.H(x, z) > .3) { bd = d; bx = x; bz = z } } W.teleport(bx, bz); toast(`⚑ ${w.n}`, '#7ad8ff') }) };
  G.wayPanel = wayPanel;
  // ---------- hechizo de venta ----------
  G.castSell = quiet => { S.sellScrolls = S.sellScrolls || 0; const cd = (S.sellCD || 0) - now();
    if (!S.sellSpell && !S.sellScrolls) return toast('Comprá Pergaminos de Venta (Esquirlas) o aprendé el hechizo (Alquimista)', '#ff9a5a');
    if (S.sellSpell && cd > 0 && !S.sellScrolls) return toast(`El hechizo se recarga en ${Math.ceil(cd / 1000)} s`, '#ff9a5a');
    const list = S.inv.filter(i => !i.lock); if (!list.length) return toast('No tenés nada para vender (lo bloqueado 🔒 no se vende)', '#ff9a5a');
    if (S.sellSpell && cd <= 0) S.sellCD = now() + 3 * MIN; else S.sellScrolls--;
    const p = W.player(); W.burst(p.x, p.y + 1.5, p.z, 0xc070ff, 40, 7, 9); W.burst(p.x, p.y + 1.5, p.z, 0xffd23f, 30, 6, 8); tone(523, .15, 'triangle', .2); tone(784, .2, 'triangle', .2, 0, .12); tone(1047, .3, 'triangle', .2, 0, .24);
    if (quiet === true) feed(`🪄 Venta automática: ${list.length} minerales`, '#c070ff'); else G.big && G.big('🪄 ¡VENTA MÁGICA!', `${list.length} minerales vendidos sin moverte`, '#c070ff'); doSell(list) };
  const sellReady = () => S.sellScrolls > 0 || (S.sellSpell && (S.sellCD || 0) <= now());
  // ---------- el Fantasma sigue trabajando aunque el celu congele el juego ----------
  function awayStart() { const st = stats(); S.away = S.set.auto && st.autoPilot && apZone ? { t: now(), z: apZone, end: S.pot.hauto || 0 } : null }
  function awayResume() { const a = S.away; S.away = null; lastApPan = 0; if (!a) return; const tEnd = Math.min(now(), a.end), el = tEnd - a.t; if (el < 20000) return;
    const st = stats(), spp = Math.max(3000, S.apSpp || 9000), nPer = Math.max(1, Math.round(Math.sqrt(st.cap) * 1.25)); let pans = Math.min(2000, Math.floor(el / spp)); if (!pans) return;
    let got = 0, sold = 0, soldV = 0, xp = 0, sells = 0, stop = false, shards = 0; const best = [], nf = [];
    const sellNow = tt => { const list = S.inv.filter(i => !i.lock); if (!list.length) return false; if (S.sellSpell && (S.sellCD || 0) <= tt) S.sellCD = tt + 3 * MIN; else if (S.sellScrolls > 0) S.sellScrolls--; else return false;
      let v = 0; list.forEach(i => { v += value(i); S.inv.splice(S.inv.indexOf(i), 1) }); soldV += v; sold += list.length; sells++; xp += Math.sqrt(v) / 3; return true };
    let done = 0; for (; done < pans && !stop; done++) { const tt = a.t + done * spp;
      for (let k = 0; k < nPer; k++) { const it = roll(a.z, st.luck, st), m = R.byName[it.m]; xp += 4 * Math.pow(3, m.r); if (m.r >= 3) shards += m.r * 2; if (!S.found[it.m]) { S.found[it.m] = 1; nf.push(it.m) }
        if (S.inv.length >= st.bag && !(S.set.autoSell && sellNow(tt))) { stop = true; break } colAdd([it.m]); S.inv.push(it); got++; best.push(it); if (!S.stats.best || value(it) > S.stats.best.v) S.stats.best = { m: it.m, mod: it.mod, kg: it.kg, v: value(it) } } }
    S.stats.pans += done; S.money += soldV; S.stats.sold += sold; S.stats.earned += soldV; S.shards += shards; addXP(Math.round(xp));
    const top = best.sort((x, y) => value(y) - value(x)).slice(0, 4), mins = Math.round(el / MIN);
    const h = `<p class="say">"Mientras mirabas otra cosa, tu Buscador Fantasma siguió trabajando en ${R.ZONES[a.z].n}."</p><div class="bon"><span>⏱ ${mins >= 60 ? Math.floor(mins / 60) + ' h ' + (mins % 60) + ' min' : mins + ' min'}</span><span>🌀 ${done} bateas</span><span>💎 +${shards}</span><span>🎒 ${S.inv.length}/${st.bag}</span></div>
      ${sold ? `<div class="bon"><span>🪄 Vendió ${sold} minerales (${sells} veces): +$${fmt(soldV)}</span></div>` : ''}${nf.length ? `<div class="bon"><span>📖 Nuevos: ${nf.map(esc).join(', ')}</span></div>` : ''}
      <h4>Lo mejor que encontró</h4><div class="list">${top.map(i => itemRow(i)).join('') || '<p class="mut">Nada guardado.</p>'}</div>${stop ? '<p class="no">🎒 Se llenó la bolsa y paró. Prendé la 🪄 venta automática y tené pergaminos para que siga.</p>' : ''}`;
    if (W.afk && G.afkAway) { G.afkAway({ mins, done, soldV, top, stop }); save(); return } sfx.lvl(); G.big && G.big('💤 MIENTRAS NO ESTABAS', `${done} bateas · +$${fmt(soldV)}`, '#9ae8ff'); setTimeout(() => { if (!openP) { lastOpen = null; panel('💤 Mientras no estabas', h, 'wide') } }, 1900); save() }
  G._away = (ms) => { S.away = { t: now() - ms, z: apZone || 1, end: now() + 1e6 }; awayResume() };
  G.toggleAutoSell = () => { S.set.autoSell = !S.set.autoSell; sfx.click(); toast(S.set.autoSell ? '🪄 Venta automática: cuando se llene la bolsa uso tus hechizos/pergaminos' : 'Venta automática apagada', '#c070ff'); save(); reopen() };
  // ---------- Buscador Fantasma (piloto automático) ----------
  function autoPilot(dt, st, z, inVoid) {
    // venta automática al llenarse la bolsa (con o sin fantasma)
    apSellT -= dt; if (S.set.autoSell && !openP && apSellT <= 0 && S.inv.length >= st.bag) { apSellT = 1.5; if (S.inv.some(i => !i.lock) && sellReady()) G.castSell(true); else if (apWarn <= 0) { apWarn = 20; toast(S.inv.some(i => !i.lock) ? '🪄 Sin pergaminos: comprá más (💎 30) o esperá el hechizo' : '🎒 Bolsa llena de cosas bloqueadas: guardalas en el 📦', '#ff9a5a') } } apWarn -= dt;
    autoGoT = null; if (!S.set.auto || !st.autoPilot || openP || G.cineOn) { apZone = 0; return }
    const here = z.dig || z.pan; if (here && here !== apZone && !apZone) apZone = here; if (here && here !== apZone && W.moving()) apZone = here;
    if (!apZone) { if (apWarn <= 0) { apWarn = 8; toast('🤖 Andá a una zona de cavar: el fantasma trabaja ahí', '#7ad8ff') } return }
    if (S.inv.length >= st.bag && !panItems) return; // espera la venta
    const Zp = W.ZPOS[apZone], toPan = fill >= st.cap || panItems || (fill > 0 && z.pan === apZone);
    if (toPan) { if (z.pan === apZone || inVoid) return; autoGoT = { x: Zp.pan[0], z: Zp.pan[1] } } else { if (z.dig === apZone) return; autoGoT = { x: Zp.dig[0], z: Zp.dig[1] } }
    // si se traba, lo acomodo
    const p = W.player(); if (apLast && W.hyp(p.x - apLast[0], p.z - apLast[1]) < .05 * 60 * dt) apStuck += dt; else apStuck = 0; apLast = [p.x, p.z]; if (apStuck > 3) { apStuck = 0; W.teleport(autoGoT.x, autoGoT.z) } }
  G.buyScroll = () => { if (S.shards < 30) { sfx.err(); return toast('Te faltan esquirlas', '#ff5a5a') } S.shards -= 30; S.sellScrolls = (S.sellScrolls || 0) + 1; sfx.coin(); toast('🪄 +1 Pergamino de Venta'); save(); reopen() };
  G.learnSell = () => { if (S.sellSpell) return; if (S.money < 1.5e6) { sfx.err(); return toast('Te falta plata', '#ff5a5a') } S.money -= 1.5e6; S.sellSpell = 1; sfx.lvl(); G.big && G.big('🪄 HECHIZO APRENDIDO', 'Vendé desde cualquier lugar cada 3 minutos', '#c070ff'); save(); reopen() };
  // ---------- tasador ----------
  function appraisePanel() { lastOpen = appraisePanel; const items = S.inv.slice().sort((a, b) => value(b) - value(a)).slice(0, 40);
    panel('Tasador', `<p class="say">"Puedo volver a tasar tus piedras. El peso puede subir o bajar. El modificador: a veces sale uno mejor, a veces se pierde. Las mutaciones de evento no las toco."</p>
      <div class="list">${items.map(i => { const v = value(i), cw = Math.max(100, Math.round(v * .25)), cm = Math.max(250, Math.round(v * .6)), ev = i.mod && !(R.MODS.find(m => m.n === i.mod) || {}).w;
        return itemRow(i, `<button class="sm" onclick="G.appraise(${i.id},'kg')">⚖ $${fmt(cw)}</button>${ev ? '' : `<button class="sm" onclick="G.appraise(${i.id},'mod')">✨ $${fmt(cm)}</button>`}`) }).join('') || '<p class="mut">No tenés minerales.</p>'}</div>`, 'wide') }
  G.appraise = (id, k) => { const it = S.inv.find(i => i.id === id); if (!it) return; const v = value(it), c = k === 'kg' ? Math.max(100, Math.round(v * .25)) : Math.max(250, Math.round(v * .6)); if (S.money < c) { sfx.err(); return toast('Sin plata', '#ff5a5a') }
    S.money -= c; const before = v;
    if (k === 'kg') it.kg = Math.max(.01, it.kg * Math.exp(gauss() * .38)); else { if (Math.random() < .5) { const ws = R.MODS.filter(q => q.w), tot = ws.reduce((a, q) => a + q.w, 0); let r = Math.random() * tot; for (const q of ws) { r -= q.w; if (r <= 0) { it.mod = q.n; break } } } else it.mod = null }
    const after = value(it), up = after > before; up ? sfx.find(3) : sfx.err(); toast(`${up ? '📈' : '📉'} ${esc(it.m)}${it.mod ? ' ' + it.mod : ''}: $${fmt(before)} → <b style="color:${up ? '#5fff8a' : '#ff7a7a'}">$${fmt(after)}</b>`, up ? '#5fd16a' : '#ff5a5a'); save(); reopen() };
  // ---------- mejorar herramientas ----------
  function upCost(kind) { const L = kind === 'pan' ? R.PANS : R.SHOVELS, i = S[kind], it = L[i], st = (S.up[kind][i] || 0); if (st >= 5) return null; const k = st + 1;
    return { money: Math.round(Math.max(400, it.p * .3) * Math.pow(k, 1.6)), r: Math.min(4, k - 1), n: k, stars: st } }
  const upHave = c => S.inv.filter(i => rarOf(i) >= c.r && !i.lock).length;
  function upHTML() { S.up = S.up || { pan: {}, shovel: {} }; return ['pan', 'shovel'].map(kind => { const L = kind === 'pan' ? R.PANS : R.SHOVELS, it = L[S[kind]], c = upCost(kind), st = S.up[kind][S[kind]] || 0;
      return `<div class="card"><b>${esc(it.n)} ${'★'.repeat(st)}${'☆'.repeat(5 - st)}</b><small>Cada estrella: +${kind === 'pan' ? '10% suerte, capacidad y fuerza' : '12% fuerza de cavar'}</small>${c ? `<small class="need"><span class="${S.money >= c.money ? 'ok' : 'no'}">$${fmt(c.money)}</span><span class="${upHave(c) >= c.n ? 'ok' : 'no'}">${c.n} minerales ${R.RAR[c.r].n.toLowerCase()} o más (${Math.min(upHave(c), c.n)}/${c.n})</span></small><button onclick="G.upgrade('${kind}')">Mejorar</button>` : '<small>¡Al máximo!</small>'}</div>` }).join('') }
  G.upgrade = kind => { const c = upCost(kind); if (!c) return; if (S.money < c.money || upHave(c) < c.n) { sfx.err(); return toast('Te falta plata o minerales', '#ff5a5a') } S.money -= c.money;
    const pool = S.inv.filter(i => rarOf(i) >= c.r && !i.lock).sort((a, b) => value(a) - value(b)).slice(0, c.n); pool.forEach(i => S.inv.splice(S.inv.indexOf(i), 1)); S.up[kind][S[kind]] = c.stars + 1;
    sfx.lvl(); G.big && G.big('⭐ ¡MEJORADA!', `${(kind === 'pan' ? R.PANS : R.SHOVELS)[S[kind]].n} ${'★'.repeat(c.stars + 1)}`, '#ffd23f'); save(); reopen() };
  // ---------- notas ----------
  G.addNote = t => { t = String(t).trim().slice(0, 200); if (!t) return; S.notes = S.notes || []; S.notes.push(t); save(); toast('📝 Nota guardada') };
  G.notes = () => { lastOpen = G.notes; const L = S.notes || [];
    panel('Mis notas', `<p class="mut">Anotá lo que querés que tenga el juego. También podés escribir en el chat <b>nota: lo que sea</b>. Después tocá Copiar y pegámelas en Claude.</p>
      <div class="nform"><input id="noteIn" maxlength="200" placeholder="Ej: que la gruta tenga cuevas"><button onclick="G.addNote(document.getElementById('noteIn').value);G.notes()">Agregar</button></div>
      <div class="list" style="margin-top:8px">${L.map((t, i) => `<div class="it"><div class="in"><b style="white-space:normal">${i + 1}. ${esc(t)}</b></div><button class="sm red" onclick="G.delNote(${i})">✕</button></div>`).join('') || '<p class="mut">Todavía no anotaste nada.</p>'}</div>
      ${L.length ? `<button class="big" onclick="G.copyNotes()">📋 Copiar todas</button>` : ''}`) };
  G.delNote = i => { S.notes.splice(i, 1); save(); G.notes() };
  G.copyNotes = () => { const t = 'Notas para Río Dorado:\n' + (S.notes || []).map((x, i) => `${i + 1}. ${x}`).join('\n'); try { navigator.clipboard.writeText(t).then(() => toast('Copiado: pegalo en el chat con Claude'), () => prompt('Copiá esto:', t)) } catch (e) { prompt('Copiá esto:', t) } };
  // ---------- hablar ----------
  function talk(n) { sfx.click(); unlockAudio(); curNPC = n; G.onTalk && G.onTalk(n);
    if (n.role === 'sell') return sellPanel(); if (n.role === 'appraise') return appraisePanel(); if (n.role === 'challenge') return G.challengePanel && G.challengePanel(); if (n.role === 'ferry') return ferryPanel(); if (n.role === 'shop') return shop(n.shop); if (n.role === 'museum') return museumPanel(); if (n.role === 'craft') return craftPanel();
    if (n.role === 'enchant') return enchPanel(); if (n.role === 'potion') return potionPanel(); if (n.role === 'shards') return shardPanel(); if (n.role === 'sluice') return sluicePanel(); if (n.role === 'quest') return questPanel(n.id) }
  // ---------- menú ----------
  G.menu = () => { sfx.click(); curNPC = null; lastOpen = G.menu; const st = stats(), e = ench();
    panel('Menú', `<div class="tabs"><button onclick="G.inv()">🎒 Bolsa</button><button onclick="G.spells()">✨ Hechizos</button><button onclick="G.chest()">📦 Cofre</button><button onclick="G.book()">📖 Colección</button><button onclick="G.qlog()">📜 Misiones</button><button onclick="G.map()">🗺 Mapa</button><button onclick="G.rank && G.rank()">🏆 Ranking</button><button onclick="G.notes()">📝 Notas</button><button onclick="G.route && G.route()">🧭 Ruta</button><button onclick="G.opts()">⚙ Ajustes</button></div>
      <h4>Tus stats</h4><div class="bon"><span>🍀 Suerte ${st.luck.toFixed(1)}</span><span>📦 Capacidad ${st.cap}</span><span>💪 Fuerza sacudir ${st.shk.toFixed(1)}</span><span>⏱ Vel. sacudir ${st.shkSpd.toFixed(2)}</span><span>⛏ Fuerza cavar ${st.digStr.toFixed(1)}</span><span>⚡ Vel. cavar ${st.digSpd.toFixed(2)}</span><span>🪨 Dureza ${st.t}</span><span>📏 Tamaño +${Math.round(st.size * 100)}%</span><span>✨ Modificadores +${Math.round(st.mod * 100)}%</span><span>💰 Venta +${Math.round(st.sell * 100)}%</span><span>🎒 Bolsa ${S.inv.length}/${st.bag}</span></div>
      <div class="bon"><span>Batea: ${esc(R.PANS[S.pan].n)}${e ? ' (' + e.n + ')' : ''}</span><span>Pala: ${esc(R.SHOVELS[S.shovel].n)}</span><span>Bolsa: ${R.BAGS[S.bag].n}</span>${S.sluice >= 0 ? `<span>Canaleta: ${R.SLUICES[S.sluice].n}</span>` : ''}</div>
      <div class="bon"><span>Bateas lavadas: ${S.stats.pans}</span><span>Ganado: $${fmt(S.stats.earned)}</span>${S.stats.best ? `<span>Mejor hallazgo: ${esc(S.stats.best.m)}${S.stats.best.mod ? ' ' + S.stats.best.mod : ''} ($${fmt(S.stats.best.v)})</span>` : ''}</div>`, 'wide') };
  G.inv = () => { lastOpen = G.inv; const items = S.inv.slice().sort((a, b) => value(b) - value(a));
    let h = `<div class="bon"><span>🎒 ${S.inv.length}/${stats().bag}</span>${Object.keys(S.totems).filter(k => S.totems[k]).map(k => `<span>${R.TOTEMS.find(t => t.id === k).n} x${S.totems[k]} <button class="sm" onclick="G.useTotem('${k}')">Plantar</button></span>`).join('')}</div>`;
    h += `<div class="row2"><button onclick="G.chest()">📦 Abrir cofre (${S.chest.length}/${chestCap()})</button><button onclick="G.storeLocked()">📦 Guardar todo lo bloqueado</button></div>`;
    h += '<div class="list">' + (items.map(i => itemRow(i, `<button class="sm ${i.lock ? 'lk' : ''}" onclick="G.lock(${i.id})">${i.lock ? '🔒' : '🔓'}</button><button class="sm" onclick="G.store(${i.id})">📦</button>`)).join('') || '<p class="mut">Bolsa vacía.</p>') + '</div>'; panel('Bolsa', h, 'wide') };
  // ---------- cofre ----------
  G.chest = () => { lastOpen = G.chest; sfx.click(); const items = S.chest.slice().sort((a, b) => value(b) - value(a)), cap = chestCap(), nx = CHEST[S.chestLv + 1];
    let h = `<p class="say">"Lo que guardes acá no ocupa la bolsa y no se vende. Las misiones también agarran de acá."</p><div class="bon"><span>📦 ${S.chest.length}/${cap}</span><span>🎒 ${S.inv.length}/${stats().bag}</span>${nx ? `<span>Ampliar a ${nx[0]} <button class="sm" onclick="G.chestUp()">$${fmt(nx[1])}</button></span>` : ''}</div>
    <div class="row2"><button onclick="G.storeLocked()">Guardar lo bloqueado de la bolsa</button><button onclick="G.takeAll()">Sacar todo a la bolsa</button></div>`;
    h += '<div class="list">' + (items.map(i => itemRow(i, `<button class="sm ${i.lock ? 'lk' : ''}" onclick="G.lockC(${i.id})">${i.lock ? '🔒' : '🔓'}</button><button class="sm" onclick="G.unstore(${i.id})">Sacar</button>`)).join('') || '<p class="mut">El cofre está vacío. Guardá cosas desde la Bolsa con 📦.</p>') + '</div>'; panel('Cofre', h, 'wide') };
  G.store = id => { const i = S.inv.find(x => x.id === id); if (!i) return; if (S.chest.length >= chestCap()) { sfx.err(); return toast('📦 El cofre está lleno: ampliálo', '#ff9a5a') } S.inv.splice(S.inv.indexOf(i), 1); S.chest.push(i); sfx.click(); save(); reopen() };
  G.storeLocked = () => { const l = S.inv.filter(i => i.lock); let n = 0; for (const i of l) { if (S.chest.length >= chestCap()) break; S.inv.splice(S.inv.indexOf(i), 1); S.chest.push(i); n++ }
    if (!l.length) return toast('No tenés nada bloqueado 🔒 en la bolsa', '#ff9a5a'); sfx.coin(); toast(`📦 Guardaste ${n}${n < l.length ? ' (cofre lleno)' : ''}`, '#5fd16a'); save(); reopen() };
  G.unstore = id => { const i = S.chest.find(x => x.id === id); if (!i) return; if (S.inv.length >= stats().bag) { sfx.err(); return toast('🎒 La bolsa está llena', '#ff9a5a') } S.chest.splice(S.chest.indexOf(i), 1); S.inv.push(i); sfx.click(); save(); reopen() };
  G.takeAll = () => { let n = 0; const l = S.chest.slice().sort((a, b) => value(b) - value(a)); for (const i of l) { if (S.inv.length >= stats().bag) break; S.chest.splice(S.chest.indexOf(i), 1); S.inv.push(i); n++ } toast(n ? `Sacaste ${n}` : '🎒 La bolsa está llena', n ? '#5fd16a' : '#ff9a5a'); save(); reopen() };
  G.lockC = id => { const i = S.chest.find(x => x.id === id); if (i) i.lock = !i.lock; sfx.click(); reopen() };
  G.chestUp = () => { const nx = CHEST[S.chestLv + 1]; if (!nx) return; if (S.money < nx[1]) { sfx.err(); return toast('Sin plata', '#ff5a5a') } S.money -= nx[1]; S.chestLv++; sfx.lvl(); toast(`📦 Cofre ampliado a ${nx[0]} lugares`, '#5fd16a'); save(); reopen() };
  // ---------- candados automáticos ----------
  const LOCKR = [[3, 'Épico+'], [4, 'Legendario+'], [5, 'Mítico+'], [6, 'Exótico'], [7, 'Nada']];
  const lockBar = () => `<div class="card wide"><b>🔒 Bloqueo automático</b><small>Lo que consigas de esta rareza para arriba se bloquea solo (no se vende por error). Además podés poner candado a cada mineral abajo.</small><div class="row2">${LOCKR.map(([r, t]) => `<button class="${S.lockR === r ? 'lk' : ''}" onclick="G.setLockR(${r})">${t}</button>`).join('')}</div></div>`;
  G.setLockR = r => { S.lockR = r; let n = 0; [...S.inv, ...S.chest].forEach(i => { if (!i.lock && autoLock(i.m)) { i.lock = true; n++ } }); sfx.click(); toast(`🔒 Bloqueo: ${LOCKR.find(x => x[0] === r)[1]}${n ? ` · bloqueé ${n} que ya tenías` : ''}`, '#7ad8ff'); save(); reopen() };
  G.lockM = n => { n = decodeURIComponent(n); const on = S.lockM[n] = !S.lockM[n]; if (!on) delete S.lockM[n]; else [...S.inv, ...S.chest].forEach(i => { if (i.m === n) i.lock = true }); sfx.click(); save(); reopen() };
  G.book = () => { lastOpen = G.book; const n = Object.keys(S.found).length;
    panel(`Colección ${n}/${R.M.length}`, lockBar() + R.RAR.map((r, ri) => `<h4 style="color:${r.c}">${r.n}${ri >= S.lockR ? ' 🔒' : ''}</h4><div class="mus">${R.M.filter(m => m.r === ri).map(m => { const f = S.found[m.n], byR = m.r >= S.lockR, on = byR || S.lockM[m.n]; return `<div class="vit ${f ? 'on' : ''}"><button class="lkb ${on ? 'lk' : ''}" ${byR ? 'disabled title="por rareza"' : `onclick="G.lockM('${encodeURIComponent(m.n)}')"`}>${on ? '🔒' : '🔓'}</button><i class="gm" style="background:${f ? m.c : '#333'}"></i><small>${f ? esc(m.n) : '???'}</small><small class="mut">${f ? '$' + fmt(m.v) + '/kg' : ''}</small><small class="mut">${m.z.map(z => z === 99 ? 'Vacío' : (S.zones[z] ? R.ZONES[z].n : '?')).join(', ')}</small></div>` }).join('')}</div>`).join(''), 'wide') };
  G.qlog = () => { lastOpen = G.qlog; const act = R.QUESTS.filter(q => !S.quests[q.id] && (!q.req || S.quests[q.req]));
    panel('Misiones', (act.map(q => `<div class="card wide"><b>${esc(q.t)}</b><small>De: ${npcById(q.npc).n}</small><small>${esc(q.d)}</small>${q.special ? '' : q.col ? `<small class="need">${colTxt(q)}</small>` : q.goal ? `<small class="need">${goalTxt(q)}</small>` : `<small class="need">${qNeedTxt(q)}</small>`}</div>`).join('') || '<p class="mut">¡Completaste todas!</p>') + `<p class="mut">Completadas: ${Object.keys(S.quests).length}/${R.QUESTS.length}</p>`) };
  G.evInfo = () => { const e = G._ev; if (e) toast(`<b>${e.n}</b><br><small>${e.d}</small>`, e.col) };
  G.map = () => { lastOpen = G.map; let h = `<p class="mut">Para viajar usá las piedras de viaje ⚑ o el Barquero ⛵.</p><div class="mapw"><canvas id="bigmap" width="300" height="300"></canvas></div><div class="grid">`;
    for (let z = 1; z <= 13; z++) { const Z = R.ZONES[z], v = S.zones[z], why = digZoneOK(z); h += `<div class="card ${v ? '' : 'lockd'}"><b>${v ? Z.n : '???'}</b><small>Dureza ${Z.t}${Z.lv ? ' · Nivel ' + Z.lv : ''}${Z.key ? ' · 🗝' : ''}</small>${why ? `<small class="no">${why}</small>` : ''}</div>` }
    h += `</div>`; panel('Mapa', h, 'wide'); drawMap($('bigmap'), true) };
  G.tp = z => { if (z > 0 && !S.zones[z]) { sfx.err(); return toast('Primero tenés que llegar caminando', '#ff5a5a') } const p = z === 0 ? [-36 * W.K, 36 * W.K] : z === -1 ? [42 * W.K, -6 * W.K] : W.ZPOS[z].dig;
    W.teleport(p[0] + 1, p[1] + 1); G.close(); sfx.lvl() };
  G.opts = () => { lastOpen = G.opts; panel('Ajustes', `<div class="grid"><div class="card"><b>Gráficos y batería</b><small>Ahora: ${{ ahorro: '🔋 Ahorro (30 fps, casi no calienta)', normal: 'Normal (45 fps)', alta: 'Alta (60 fps, sombras, gasta más)' }[S.set.q]}</small><button onclick="G.setQ()">Cambiar (recarga)</button></div>
      <div class="card"><b>Sonido</b><button onclick="G.setSnd()">${S.set.snd ? 'Apagar' : 'Prender'}</button></div><div class="card"><b>Animación de hallazgos</b><small>${S.set.anim === 'off' ? 'Solo texto' : 'Corta (no te frena)'}</small><button onclick="G.setAnim()">Cambiar</button></div><div class="card"><b>Música jazz</b><button onclick="G.setMus()">${S.set.mus ? 'Apagar' : 'Prender'}</button></div><div class="card"><b>Tu nombre en el chat</b><input id="nick" maxlength="16" value="${esc(S.nick)}"><button onclick="G.setNick()">Guardar</button></div><div class="card"><b>Sensibilidad de cámara</b><small>${S.set.sens.toFixed(1)}</small><button onclick="G.sens(-.2)">−</button><button onclick="G.sens(.2)">+</button></div>
      <div class="card"><b>🔒 Bloqueo automático</b><small>Ahora: ${LOCKR.find(x => x[0] === S.lockR)[1]}</small><button onclick="G.book()">Elegir (en Colección)</button></div><div class="card"><b>🪄 Venta automática</b><small>${S.set.autoSell ? 'Prendida' : 'Apagada'}</small><button onclick="G.toggleAutoSell()">${S.set.autoSell ? 'Apagar' : 'Prender'}</button></div><div class="card"><b>📦 Cofre</b><small>${S.chest.length}/${chestCap()} guardados</small><button onclick="G.chest()">Abrir</button></div>
      <div class="card"><b>Versión</b><small>v${window.RD_VER || 'claude'}</small><button onclick="G.forceUpdate()">Buscar actualización</button></div><div class="card"><b>🎬 Música de la cinemática final</b><small id="cmName">${S.cineMusic ? "🎵 " + esc(S.cineMusic) : "Música original del juego"}</small><label class="btnlike">Elegir canción<input type="file" style="display:none" onchange="G.setCineMusic(this)"></label>${S.cineMusic ? '<button onclick="G.clearCineMusic()">Usar la original</button>' : ''}</div><div class="card"><b>Código</b><input id="code" placeholder="Escribí un código"><button onclick="G.code()">Canjear</button></div>
      <div class="card"><b>Guardar partida</b><small>Copiá el código para pasarla a otro lado</small><button onclick="G.exp()">Exportar</button><button onclick="G.imp()">Importar</button></div>
      ${/github\.io$/.test(location.hostname) ? '<div class="card"><b>Río Dorado clásico (2D)</b><small>Tu partida vieja sigue ahí</small><button onclick="location.href=\'./clasico/\'">Abrir</button></div>' : ''}<div class="card"><b>Empezar de cero</b><button class="red" onclick="G.wipe()">Borrar partida</button></div></div><textarea id="sv" rows="3" placeholder="Código de partida"></textarea>`, 'wide') };
  G.setQ = () => { S.set.q = { ahorro: 'normal', normal: 'alta', alta: 'ahorro' }[S.set.q] || 'ahorro'; save(); location.reload() };
  G.setAnim = () => { S.set.anim = S.set.anim === 'off' ? 'on' : 'off'; save(); reopen() };
  G.setMus = () => { S.set.mus = S.set.mus ? 0 : 1; save(); G.music && G.music(S.set.mus); reopen() };
  G.setNick = () => { const v = ($('nick').value || '').trim().replace(/[<>]/g, '').slice(0, 16); if (v) { S.nick = v; save(); toast('Ahora te llamás ' + esc(v)) } };
  G.setSnd = () => { S.set.snd = S.set.snd ? 0 : 1; save(); reopen() };
  G.sens = d => { S.set.sens = Math.max(.4, Math.min(2.4, S.set.sens + d)); W.sens = S.set.sens; save(); reopen() };
  G.code = () => { const c = ($('code').value || '').trim().toUpperCase().replace(/\s+/g, ''), lv2 = S.lv * S.lv, pot = (id, min) => () => { S.pot[id] = Math.max(now(), S.pot[id] || 0) + min * MIN; if (id === 'hauto') S.set.auto = true },
      C = { RIODORADO: { money: 1000, shards: 25 }, PEPITA: { money: 2500, shards: 50 }, METEORO: { shards: 100 },
        CAVAR: { money: 3000 * lv2, t: 'plata' }, ESQUIRLAS: { shards: 500 }, PERGAMINOS: { t: '🪄 x10 Pergaminos de Venta', f: () => S.sellScrolls = (S.sellScrolls || 0) + 10 },
        FANTASMA: { t: '🤖 Buscador Fantasma 20 min', f: pot('hauto', 20) }, TREBOL: { t: '🍀 Trébol Arcano 15 min', f: pot('hluck', 15) }, MIDAS: { t: '💰 Toque de Midas 15 min', f: pot('hmidas', 15) },
        GOLEM: { shards: 300, money: 5000 * lv2 }, LLUVIADEORO: { money: 10000 * lv2, shards: 200 } }[c];
    if (!C && G.secretCode && G.secretCode(c)) return; if (!C) { sfx.err(); return toast('Código inválido', '#ff5a5a') } if (S.codes[c]) return toast('Ya lo usaste', '#ff9a5a'); S.codes[c] = 1; S.money += C.money || 0; S.shards += C.shards || 0; C.f && C.f(); sfx.lvl();
    G.big && G.big('🎁 ¡CÓDIGO CANJEADO!', [C.money ? '$' + fmt(C.money) : '', C.shards ? '💎 ' + C.shards : '', C.f ? C.t : ''].filter(Boolean).join(' · '), '#ffd23f'); save() };
  G.exp = () => { save(); const t = 'RD3D' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); $('sv').value = t; $('sv').select(); try { navigator.clipboard.writeText(t); toast('Copiado') } catch (e) { } };
  G.imp = () => { try { const t = $('sv').value.trim(); if (!t.startsWith('RD3D')) throw 0; const o = JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))); S = Object.assign(fresh(), o); localStorage.setItem(SAVE, JSON.stringify(S)); location.reload() } catch (e) { sfx.err(); toast('Código de partida inválido', '#ff5a5a') } };
  G.wipe = () => { if (!confirm('¿Borrar toda la partida?')) return; localStorage.removeItem(SAVE); location.reload() };
  // ---------- mapa ----------
  let mapBG = null;
  function drawMap(cv, big) { if (!cv) return; const x = cv.getContext('2d'), w = cv.width; if (!mapBG) { const c = document.createElement('canvas'); c.width = c.height = 240; W.minimap(c); mapBG = c }
    x.imageSmoothingEnabled = true; if (big) x.drawImage(mapBG, 0, 0, w, w); else { const M = mapBG.width, sw = M / 3.2; x.fillStyle = '#2882be'; x.fillRect(0, 0, w, w); const pu = W.mapUV(W.player().x, W.player().z); x.drawImage(mapBG, pu[0] * M - sw / 2, pu[1] * M - sw / 2, sw, sw, 0, 0, w, w) } const pl0 = W.player(), zoom = big ? 1 : 3.2, c0 = W.mapUV(pl0.x, pl0.z), P = (a, b) => { const u = W.mapUV(a, b); return [((u[0] - (big ? .5 : c0[0])) * zoom + .5) * w, ((u[1] - (big ? .5 : c0[1])) * zoom + .5) * w] };
    for (let z = 1; z <= 13; z++) { const [px, py] = P(...W.ZPOS[z].dig); x.fillStyle = S.zones[z] ? '#ffd23f' : '#777'; x.beginPath(); x.arc(px, py, big ? 5 : 2.5, 0, 7); x.fill(); if (big && S.zones[z]) { x.fillStyle = '#fff'; x.font = 'bold 10px sans-serif'; x.fillText(R.ZONES[z].n, px + 6, py + 3) } }
    for (const n of W.npcs) if (n.role === 'quest' && questsOf(n.id).length) { const [px, py] = P(n.x, n.z); x.fillStyle = '#ffcc00'; x.fillRect(px - 1.5, py - 4, 3, 5) }
    const ev = eventNow(); if (ev && ev.k === 'void') { const [px, py] = P(W.VOID.x, W.VOID.z); x.fillStyle = '#a05aff'; x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill() }
    const p = W.player(), [px, py] = P(p.x, p.z); x.save(); x.translate(px, py); x.rotate(-p.face + Math.PI); x.fillStyle = '#ff3a3a'; x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, -6); x.lineTo(4.5, 5); x.lineTo(-4.5, 5); x.closePath(); x.fill(); x.stroke(); x.restore();
    if (false) cv.onclick = e => { const r = cv.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width * w, my = (e.clientY - r.top) / r.height * w; let best = 0, bd = 18; for (let z = 1; z <= 13; z++) { const [a, b] = P(...W.ZPOS[z].dig), d = Math.hypot(a - mx, b - my); if (d < bd) { bd = d; best = z } } if (best) G.tp(best) } }
  // ---------- batea vista desde arriba ----------
  let panShowItems = null; const DIRT = [['#8a6a44', '#6f5434', '#a3825a'], ['#3a2e2a', '#2a2220', '#4a3a34'], ['#cfdde6', '#b8cad6', '#e6f0f6']];
  function gemPath(x, c, sides, r, rot) { x.beginPath(); for (let i = 0; i < sides; i++) { const a = rot + i / sides * 6.283, rr = r * (i % 2 ? .78 : 1); x.lineTo(c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr) } x.closePath() }
  const PREV = Array.from({ length: 130 }, () => { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * .72; return { x: Math.cos(a) * r, y: Math.sin(a) * r, s: .07 + Math.random() * .08, k: Math.random(), c: Math.floor(Math.random() * 3) } });
  function drawPan(dt) {
    const cv = $('pancv'), showing = panShow > 0; let items = showing ? panShowItems : panItems; panShow = Math.max(0, panShow - dt); panKick = Math.max(0, panKick - dt * 3);
    const vis = (showing || (spinActive && fill > 0)) && !openP; cv.style.display = vis ? 'block' : 'none'; cv.style.pointerEvents = 'none'; $('spin').style.display = spinActive && !openP ? 'flex' : 'none'; $('act').style.visibility = spinActive && !openP ? 'hidden' : ''; $('feed').style.visibility = vis ? 'hidden' : ''; $('spw').style.visibility = vis ? 'hidden' : ''; if (!vis) return;
    const dirt = items ? items.dirt : PREV, list = items || [], gold = items && items.gold;
    const x = cv.getContext('2d'), WW = cv.width, HH = cv.height, t = performance.now() / 1000, prog = showing ? 1 : shakeP;
    const jx = Math.sin(t * 30) * panKick * 7, jy = Math.cos(t * 23) * panKick * 4, cx = WW / 2 + jx, cy = HH * .43 + jy, rx = WW * .4, ry = HH * .33;
    x.clearRect(0, 0, WW, HH);
    // brazos y manos
    const arm = (sx, ang) => { x.save(); x.translate(cx + sx * rx * 1.02, cy + ry * .15); x.rotate(ang); x.fillStyle = '#d94a3a'; x.fillRect(-26, 20, 52, HH); x.fillStyle = '#f2c49a'; x.beginPath(); x.roundRect(-24, -18, 48, 46, 14); x.fill(); x.restore() };
    arm(-1, .25); arm(1, -.25);
    // borde de la batea (perspectiva)
    const ell = (k, dy = 0) => { x.beginPath(); x.ellipse(cx, cy + dy, rx * k, ry * k, 0, 0, 7) };
    let g = x.createLinearGradient(0, cy - ry, 0, cy + ry); if (gold) { g.addColorStop(0, '#fff6b0'); g.addColorStop(.5, '#ffc800'); g.addColorStop(1, '#8a5a00') } else { g.addColorStop(0, '#e0bc90'); g.addColorStop(.5, '#9a6a44'); g.addColorStop(1, '#4a2e1a') }
    ell(1, 10); x.fillStyle = '#2a1a0e'; x.fill(); ell(1); x.fillStyle = g; x.fill();
    // agua dentro
    g = x.createRadialGradient(cx, cy - ry * .2, 0, cx, cy, rx * .86); g.addColorStop(0, 'rgba(150,215,245,.97)'); g.addColorStop(1, 'rgba(40,120,175,.97)'); ell(.86); x.fillStyle = g; x.fill();
    x.save(); ell(.86); x.clip();
    const slx = Math.sin(panRot) * 8, sly = Math.cos(panRot) * 4;
    x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 2; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(cx + slx, cy + sly, rx * (.25 + i * .17 + (t * .08 % .17)), ry * (.25 + i * .17 + (t * .08 % .17)), 0, panRot * .5 + i, panRot * .5 + i + 4.2); x.stroke() }
    const P = (u, v) => { const c = Math.cos(panRot), sn = Math.sin(panRot), a = u * c - v * sn, b = u * sn + v * c; return [cx + a * rx * .86, cy + b * ry * .86] };
    // minerales
    for (const q of list) { const al = Math.max(0, Math.min(1, (prog - q.thr) / .18)); if (al <= 0) continue; const p = P(q.x, q.y), r = q.sz * rx * .055, col = q.m.c, sides = q.m.r >= 4 ? 8 : q.m.r >= 2 ? 6 : 5, mc = q.it.mod ? (R.MODS.find(m => m.n === q.it.mod) || {}).c || '#fff' : null;
      x.globalAlpha = al; if (q.m.r >= 3 || mc) { x.shadowColor = mc || col; x.shadowBlur = 16 + Math.sin(t * 6) * 6 }
      x.save(); x.translate(p[0], p[1]); x.scale(1, .75); x.fillStyle = col; gemPath(x, [0, 0], sides, r, q.rot + panRot); x.fill(); x.shadowBlur = 0;
      x.fillStyle = 'rgba(255,255,255,.55)'; gemPath(x, [-r * .25, -r * .25], 4, r * .35, q.rot); x.fill(); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1.5; gemPath(x, [0, 0], sides, r, q.rot + panRot); x.stroke();
      if (mc) { x.strokeStyle = mc; x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, r * 1.5 + Math.sin(t * 8) * 2, 0, 7); x.stroke() } x.restore() }
    x.globalAlpha = 1;
    // arena que se lava
    const dz = panZoneR === 7 || panZoneR === 10 ? 1 : panZoneR === 8 || panZoneR === 9 ? 2 : 0;
    x.globalAlpha = Math.max(0, .9 - prog * 1.3); x.fillStyle = DIRT[dz][0]; ell(.8); x.fill(); x.globalAlpha = 1;
    for (const d of dirt) { if (d.k < prog) continue; const fade = Math.min(1, (d.k - prog) / .12), p = P(d.x, d.y); x.globalAlpha = .95 * fade; x.fillStyle = DIRT[dz][d.c]; x.beginPath(); x.ellipse(p[0], p[1], d.s * rx * (1 + (1 - prog) * .4), d.s * ry * (1 + (1 - prog) * .4), 0, 0, 7); x.fill() }
    x.globalAlpha = 1; x.restore();
    // medidor de velocidad de giro (como arrancar el auto)
    if (!showing) { const st = stats(), rate = Math.min(1, spinRate / (2 * st.shkSpd)), gx = WW - 44, gy = 44;
      x.lineWidth = 9; x.strokeStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.arc(gx, gy, 28, Math.PI * .75, Math.PI * 2.25); x.stroke();
      x.strokeStyle = rate > .8 ? '#3aff8a' : rate > .4 ? '#ffd23f' : '#ff7a3a'; x.beginPath(); x.arc(gx, gy, 28, Math.PI * .75, Math.PI * (.75 + 1.5 * rate)); x.stroke();
      x.fillStyle = '#fff'; x.font = 'bold 11px system-ui'; x.textAlign = 'center'; x.fillText(Math.round(prog * 100) + '%', gx, gy + 4);
      if (spinRate < .3 && !S.set.auto) { x.save(); x.translate(cx, cy); x.rotate(t * 3); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, ry * .55, 0, 4.6); x.stroke(); x.beginPath(); x.moveTo(ry * .55 * Math.cos(4.6) - 10, ry * .55 * Math.sin(4.6) - 2); x.lineTo(ry * .55 * Math.cos(4.6) + 4, ry * .55 * Math.sin(4.6) - 14); x.lineTo(ry * .55 * Math.cos(4.6) + 10, ry * .55 * Math.sin(4.6) + 6); x.fillStyle = '#fff'; x.fill(); x.restore();
        x.font = 'bold 16px system-ui'; x.lineWidth = 4; x.strokeStyle = '#000'; x.strokeText('Girá la rueda de la derecha ↻', cx, cy + ry + 30); x.fillStyle = '#fff'; x.fillText('Girá la rueda de la derecha ↻', cx, cy + ry + 30) } }
    // nombres al terminar
    if (showing) { const top = list.slice().sort((a, b) => b.m.r - a.m.r || value(b.it) - value(a.it)).slice(0, 3); x.font = 'bold 15px system-ui'; x.textAlign = 'center';
      top.forEach((q, i) => { const tx = (q.it.mod ? q.it.m + ' ' + q.it.mod : q.it.m), y = cy + ry + 26 + i * 18; x.lineWidth = 4; x.strokeStyle = '#000'; x.strokeText(tx, cx, y); x.fillStyle = R.RAR[q.m.r].c; x.fillText(tx, cx, y) }) }
  }
  // ---------- HUD ----------
  function updGear() { const pc = ['#9a6a4a', '#5a8aff', '#9aa0aa', '#d8dfe8', '#ffd23f', '#c04a4a', '#7a5aff', '#cff4ff', '#7ad8ff', '#3ad07a', '#ff6a1a', '#bfeaff', '#ff7af0'][S.pan], sc = ['#8a7a6a', '#9aa0aa', '#c0c8d0', '#e8eef4', '#7a8090', '#e8a020', '#ffd23f', '#7a5aff', '#cff4ff', '#bfe8ff', '#3ad07a', '#ff6a1a', '#bfeaff', '#3aff7a'][S.shovel]; W.setGear(sc, pc) }
  let hudT = 0, mmT = 0;
  function hud(dt) {
    const p = W.player(), st = stats(), z = W.zoneAt(p.x, p.z), n = openP ? null : W.nearNPC(p.x, p.z), ev = curEv();
    const inVoid = ev && ev.k === 'void' && W.hyp(p.x - W.VOID.x, p.z - W.VOID.z) < 7;
    const zoneHere = z.dig || z.pan; if (zoneHere && zoneHere !== lastZone) { if (!S.zones[zoneHere]) { S.zones[zoneHere] = 1; const Z = R.ZONES[zoneHere], rm = Math.round(300 * Math.pow(3.2, Z.t)); S.money += rm; S.shards += 10; G.big ? G.big(`📍 ${Z.n.toUpperCase()}`, `¡Zona nueva! +$${fmt(rm)} · 💎 10 · ya podés viajar acá`, '#7ad8ff') : toast(`📍 Descubriste ${Z.n}`); sfx.lvl(); save() } $('zn').textContent = R.ZONES[zoneHere].n } lastZone = zoneHere || lastZone;
    if (!zoneHere && !inVoid) $('zn').textContent = W.hyp(p.x + 38 * W.K, p.z - 36 * W.K) < 30 * W.K ? 'Pueblo Dorado' : W.hyp(p.x - 42 * W.K, p.z + 6 * W.K) < 28 * W.K ? 'Fortuna' : ''; if (inVoid) $('zn').textContent = 'Grieta del Vacío';
    // acción contextual
    let act = '', sub = '';
    const ob = !n && G.nearObj ? G.nearObj(p) : null, nc = G.nearChar && G.nearChar(p), nbt = !n && nc && nc.merchant ? nc : null; $('tradeBtn').style.display = nc && !nc.merchant && !openP && !spinActive && !digHold ? 'flex' : 'none'; G._nearBot = nc && !nc.merchant ? nc : null; const wp = !n && !nbt && W.nearWay(p.x, p.z, 3.2); if (wp) { S.ways = S.ways || {}; if (!S.ways[wp.id]) { S.ways[wp.id] = 1; W.setWay(wp.id, true); sfx.lvl(); G.big ? G.big('⚑ PIEDRA DE VIAJE', `${wp.n}: ya podés viajar acá desde cualquier piedra`, '#6af0ff') : toast('⚑ ' + wp.n); save() } }
    if (n) { act = 'talk'; sub = n.n } else if (ob) { act = 'obj'; sub = ob.sub } else if (nbt) { act = 'char'; sub = nbt.name } else if (wp) { act = 'way'; sub = 'Piedra de viaje' } else if ((z.pan || inVoid) && fill > 0) { act = 'shake'; sub = S.set.auto ? 'Sacudiendo solo…' : 'Girá la rueda con el dedo ↻' } else if (z.dig) { act = 'dig'; sub = fill >= st.cap ? 'Batea llena: andá al agua' : S.set.auto ? 'Cavando solo…' : 'Mantené apretado y soltá en el verde' } else if (z.pan && fill <= 0) { sub = 'Primero cavá en la orilla' }
    const ab = $('act'); ab.dataset.a = act; ab.className = act ? 'on ' + (act === 'char' || act === 'way' || act === 'obj' ? 'talk' : act) : ''; $('actl').textContent = act === 'obj' ? ob.label : act === 'char' ? (nbt.merchant ? '🧳 Ver' : '🤝 Cambiar') : act === 'way' ? '⚑ Viajar' : act === 'talk' ? 'Hablar' : act === 'shake' ? '🌀 Girá' : act === 'dig' ? 'Cavar' : ''; if (S.stats.pans >= 8 && /^(Mantené apretado|Girá la rueda|Cavando solo|Sacudiendo solo)/.test(sub)) sub = ''; $('hint').textContent = sub;
    // medidor de cavar
    const dm = $('dm'); shakeErrT -= dt;
    if (act === 'dig' && fill < st.cap && !panItems) { const auto = S.set.auto; if (auto && !digHold) { digHold = 'auto'; digV = 0 } if (!digHold) digV = 0;
      if (digHold) { digV += dt * 1.15 * st.digSpd; if (digHold === 'auto' && digV >= (st.perfect ? greenA + .06 : greenA - .1)) { digHold = false; strike(st.perfect ? 1.5 : 1); digV = 0 } else if (digV > 1.02) { digHold = false; strike(.3); digV = 0 } }
      dm.style.display = 'block'; dm.classList.toggle('idle', !digHold); $('dfill').style.width = Math.min(100, digV * 100) + '%'; $('dp').style.left = Math.min(100, digV * 100) + '%' } else { dm.style.display = 'none'; if (digHold === 'auto') digHold = false }
    // sacudir: girando el dedo, auto o tecla
    spinActive = act === 'shake'; if (act === 'shake') { if (S.set.auto && st.autoPilot) shakeTurns(dt * 1.7 * st.shkSpd, true); else if (S.set.auto) shakeTurns(dt * 1.1 * st.shkSpd); if (holding) shakeTurns(dt * 1.2 * st.shkSpd) }
    spinRate *= Math.pow(.02, dt); comboT -= dt; if (comboT <= 0 && combo > 0) combo = Math.max(0, combo - dt * 6); const cb = Math.floor(combo); $('comboS').textContent = cb >= 2 ? 'COMBO x' + cb : ''; $('comboS').style.color = cb >= 10 ? '#ff5aff' : cb >= 5 ? '#ffd23f' : '#fff'; if (act !== 'shake' && act !== 'dig' && p.act) p.act = null; if (act === 'shake' && p.act === 'shake' && spinRate < .2 && !S.set.auto && !holding) p.act = null; if (p.act === 'dig' && p.actT > 3) p.act = null;
    // pasos
    stepT -= dt; if (W.moving() && !openP && stepT <= 0) { stepT = .34; const inW = W.waterAt(p.x, p.z) > W.H(p.x, p.z) + .2; noiseHit(.05, inW ? .08 : .05, inW ? 2200 : 700) }
    $('autoBtn').className = S.set.auto ? 'on' : ''; const gh = S.set.auto && st.autoPilot; $('autoBtn').textContent = gh ? '🤖 FANTASMA' : 'AUTO'; $('autoBtn').classList.toggle('ghost', gh); autoPilot(dt, st, z, inVoid); const sb = $('spellBtn'); if (S.sellSpell || S.sellScrolls) { sb.style.display = 'flex'; const cd = (S.sellCD || 0) - now(); $('spellN').textContent = S.sellSpell && cd > 0 && !S.sellScrolls ? Math.ceil(cd / 1000) + 's' : S.sellScrolls ? 'x' + S.sellScrolls : 'Vender' } else sb.style.display = 'none';
    $('pf').style.width = Math.min(100, fill / st.cap * 100) + '%'; $('pfl').textContent = `Batea ${Math.floor(fill)}/${st.cap}`; $('sp').style.width = (shakeP * 100) + '%'; $('spw').style.display = fill > 0 ? 'block' : 'none';
    drawPan(dt);
    hudT -= dt; if (hudT > 0) return; hudT = .2;
    $('shards').textContent = '💎 ' + fmt(S.shards); $('lvl').textContent = 'Nv ' + S.lv; $('xpb').style.width = (S.xp / xpNeed(S.lv) * 100) + '%';
    $('bag').textContent = `${S.inv.length}/${st.bag}`; $('bag').className = S.inv.length >= st.bag ? 'full' : '';
    let evt = ''; if (ev) { evt = `<b>${ev.n}</b> · ${Math.ceil((ev.end - now()) / 1000 / 60)} min`; G._ev = ev } else { const nx = (Math.floor(now() / EVP) + 1) * EVP, ne = eventNow(nx); evt = `Próximo: ${ne.n} · ${Math.ceil((nx - now()) / MIN)} min`; G._ev = ne }
    $('ev').innerHTML = evt; $('ev').className = ev ? 'live' : ''; $('ev').style.background = ev ? ev.col : ''; if (ev && ev.k !== lastEv) { toast(`🌌 ${ev.n}: ${ev.d}`, ev.col); sfx.lvl() } lastEv = ev ? ev.k : null;
    const tfmt = ms => { const t = Math.ceil(ms / 1000); return t >= 3600 ? Math.floor(t / 3600) + 'h' + String(Math.floor(t / 60) % 60).padStart(2, '0') : t >= 60 ? Math.floor(t / 60) + 'm' : t + 's' };
    const potIc = p => p.ic || ({ luckP: '🍀', capP: '📦', strP: '⛏', sellP: '💰' }[Object.keys(p.fx)[0]] || '🧪') + (p.cur === 'f' ? '⁺' : '');
    const ps = Object.keys(S.pot).filter(k => S.pot[k] > now()).sort((a, b) => S.pot[a] - S.pot[b]).map(k => `<span>${potIc(R.POTIONS.find(x => x.id === k))} ${tfmt(S.pot[k] - now())}</span>`); if (totemAt('luck')) ps.push('<span>🟢 Tótem</span>'); if (S.admin > now()) ps.unshift(`<span style="background:linear-gradient(90deg,#c89a10,#c040ff);font-weight:800">👑 ADMIN ${tfmt(S.admin - now())}</span>`); if (totemAt('str')) ps.push('<span>🟠 Tótem</span>');
    if (ps.length > 4) { const n = ps.length - 3; ps.length = 3; ps.push(`<span>+${n}</span>`) } { const h = ps.join(''); if ($('buffs')._h !== h) { $('buffs')._h = h; $('buffs').innerHTML = h } }
    for (const q of W.npcs) if (q.role === 'quest') { q.markOn = questsOf(q.id).length > 0; q.mark.visible = q.markOn && q.c.g.visible }
    mmT -= .2; if (mmT <= 0) { mmT = .6; drawMap($('mm')) }
    if (openP === 'Mecánico' || openP === 'Alquimista') { /* refresco liviano */ }
  }
  // ---------- entrada ----------
  function press(down, key) { const a = $('act').dataset.a;
    if (down) { unlockAudio(); if (a === 'dig') { if (digCheck() && !S.set.auto) { digHold = true; digV = 0 } } else if (a === 'talk') { const p = W.player(), n = W.nearNPC(p.x, p.z); n && talk(n) } else if (a === 'way') wayPanel(); else if (a === 'obj') { const o = G.nearObj(W.player()); o && o.fn() } else if (a === 'char') { const c = G.nearChar(W.player()); c && G.charTalk(c) } else if (a === 'shake') { if (key) holding = true; else toast('🌀 Girá la rueda con el dedo', '#7ad8ff') } }
    else { holding = false; if (digHold === true) { const q = stats().perfect ? 1.5 : qualOf(digV); digHold = false; strike(q); digV = 0 } } }
  G.toggleAuto = () => { S.set.auto = !S.set.auto; save(); sfx.click(); toast(S.set.auto ? (stats().autoPilot ? '🤖 Buscador Fantasma trabajando: cava perfecto, va al agua, sacude y vuelve' : '🤖 AUTO prendido: cava y sacude solo (sin PERFECTO). Con el ✨ Hechizo Fantasma hace todo perfecto y camina solo') : 'AUTO apagado', '#7ad8ff') };
  // giro del dedo sobre la batea
  function bindSpin() { const cv = $('spin'); let id = null, prevA = 0, prevT = 0;
    const ang = e => { const r = cv.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); unlockAudio(); id = e.pointerId; prevA = ang(e); prevT = performance.now(); try { cv.setPointerCapture(id) } catch (_) { } });
    cv.addEventListener('pointermove', e => { if (e.pointerId !== id || !spinActive) return; e.preventDefault(); const a = ang(e), t = performance.now(), dtt = Math.max(.001, (t - prevT) / 1000); let d = a - prevA; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      const st = stats(), maxV = 4 * Math.PI * st.shkSpd, credit = Math.min(Math.abs(d), maxV * dtt); spinRate = Math.max(spinRate * .7, Math.abs(d) / dtt / (2 * Math.PI)); panRot += d * .7; prevA = a; prevT = t; $('knobS').style.transform = `rotate(${a + Math.PI / 2}rad)`; shakeTurns(credit / (2 * Math.PI), true) });
    const up = e => { if (e.pointerId === id) id = null }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up) }
  // ---------- arranque ----------
  function start() {
    if (!S.set.qv) { S.set.qv = 1; S.set.q = 'ahorro' } if (!['ahorro', 'normal', 'alta'].includes(S.set.q)) S.set.q = 'ahorro';
    W.sens = S.set.sens; W.build($('world'), S.set.q); W.onThunder = () => { if (!AC || !S.set.snd) return; noiseHit(1.6, .5, 220); noiseHit(.9, .3, 600) }; updGear(); W.bindTouch($('touch'), $('joy'), $('knob'));
    if (S.fillSave > 0) fill = Math.min(stats().cap, S.fillSave);
    if (S.pos && S.mapv === 4) W.teleport(S.pos[0], S.pos[1]); S.mapv = 4; S.ways = S.ways || {}; for (const id in S.ways) W.setWay(id, true);
    const ab = $('act'); ab.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); press(true) }); ab.addEventListener('pointerup', () => press(false)); ab.addEventListener('pointercancel', () => press(false)); ab.addEventListener('pointerleave', () => press(false));
    $('jump').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); W.input.jump = true });
    addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return; if ((e.key === 'e' || e.key === 'E') && !e.repeat) press(true, true); if (e.key === 'Escape') G.close(); if (e.key === 'Tab') { e.preventDefault(); G.menu() } });
    addEventListener('keyup', e => { if (e.key === 'e' || e.key === 'E') press(false, true) }); bindSpin(); newGreen(); $('autoBtn').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); G.toggleAuto() });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { awayStart(); save() } else setTimeout(awayResume, 300) }); addEventListener('pagehide', () => { awayStart(); save() }); setTimeout(awayResume, 2500);
    // canaleta offline + diario
    sluiceTick(); const off = now() - (S.last || now()); if (S.sluice >= 0 && off > 2 * MIN && S.sl.n) setTimeout(() => toast(`Tu canaleta juntó ${S.sl.n} minerales mientras no estabas. Pasá por el Mecánico.`, '#7ad8ff'), 1500);
    const day = Math.floor(now() / 864e5); if (false) { const first = !S.daily; S.daily = day; if (!first) { const v = Math.round(500 * Math.pow(S.lv, 2)); S.money += v; S.shards += 20; setTimeout(() => toast(`🎁 Premio diario: $${fmt(v)} y 💎 20`, '#ffd23f'), 3500) } }
    if (!S.quests.q1 && S.stats.pans === 0) setTimeout(() => { $('tut').classList.add('on') }, 600);
    let last = performance.now(), saveT = 0;
    const FPS = { ahorro: 30, normal: 45, alta: 60 }[S.set.q] || 30; let acc = 0;
    function loop(t) { const raw = (t - last) / 1000; acc += raw; last = t; if (acc < 1 / FPS - .002) { requestAnimationFrame(loop); return } const dt = Math.min(.05, acc); acc = 0; try { W.update(dt, live()); hud(dt) } catch (e) { console.error(e) } saveT += dt; if (saveT > 15) { saveT = 0; sluiceTick(); S.stats.play += 15; save() } requestAnimationFrame(loop) }
    requestAnimationFrame(loop); save(); setTimeout(() => { const ld = document.getElementById('loading'); if (ld) { ld.classList.add('out'); setTimeout(() => ld.remove(), 500) } }, 300);
  }
  G.tutOff = () => { $('tut').classList.remove('on'); unlockAudio(); sfx.click() };
  G.buffInfo = () => { const l = Object.keys(S.pot).filter(k => S.pot[k] > now()).map(k => { const p = R.POTIONS.find(x => x.id === k), m = Math.ceil((S.pot[k] - now()) / 60000); return `${p.ic || '🧪'} ${p.n}: ${m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'}` }); toast(l.length ? l.join('<br>') : 'No tenés pociones ni hechizos activos', '#c070ff') };
  G.forceUpdate = () => { save(); toast('Actualizando…', '#7ad8ff'); const go = () => location.reload(); try { navigator.serviceWorker && navigator.serviceWorker.getRegistration().then(r => r ? r.update().finally(go) : go()).catch(go) } catch (e) { go() } };
  G._S = () => S; G.streak = () => streak; G.panZone = () => panZone; G.autoLock = autoLock; G.canPart = canPart; G.qGot = qGot; G.chestCap = chestCap; G._fill = v => { fill = v }; G._stats = () => stats(); G.questReady = q => questReady(q); G.roll = roll; G.rarOf = rarOf; G.doSell = doSell; G.take = take; G.addXPp = x => addXP(x); G.fadeTo = fadeTo; G.reopen = () => reopen(); G.digZone = z => digZoneOK(z); G.panel = panel; G.setLast = f => lastOpen = f; G.value = value; G.gearFx = gearFx; G.isEq = isEq; G.NPC_SHOP = NPC_SHOP; G.xpNeed = xpNeed; G.ench = ench; G.canBuy = canBuy; G.esc = esc; G.kgf = kgf; G.hasAll = hasAll; G.fill = () => fill; G.statName = statName; G.fmtStat = fmtStat; G.talkTo = n => talk(n); G.curNPC = () => curNPC; G.tone = tone; G.save = save; G.toast = toast; G.feed = feed; G.sfx = sfx; G.stats = stats; G.eventNow = eventNow; G.questsOf = questsOf; G.fmt = fmt; G.count = count; G.unlock = unlockAudio; G.audio = () => AC && { AC, MG }; G.isOpen = () => !!openP || !!G.cineOn; G.npcById = npcById; G.digZoneOK = digZoneOK; G.museumBonus = museumBonus;
  G.adminAbuse = () => { if (now() < S.adminCD) return Math.ceil((S.adminCD - now()) / MIN); S.adminCD = now() + 60 * MIN; S.admin = now() + 10 * MIN; save(); sfx.lvl(); [0, 300, 600, 900].forEach((d, i) => setTimeout(() => [523, 659, 784, 1047].forEach((f, k) => tone(f * (1 + i * .12), .25, 'triangle', .15, 0, k * .06)), d)); G.big && G.big('👑 ¡ADMIN ABUSE!', '10 minutos: suerte x10, venta x2, mutaciones de todos los eventos, meteoritos y aurora', '#ffd23f'); const f = $('flash'); f.style.transition = 'none'; f.style.background = 'radial-gradient(circle,#fff0,#ffd23f)'; f.style.opacity = .8; setTimeout(() => { f.style.transition = 'opacity 1.5s'; f.style.opacity = 0 }, 50); return 0 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
