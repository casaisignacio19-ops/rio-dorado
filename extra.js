// Río Dorado 3D — ruleta diaria, pase de temporada, comerciante viajero, intercambios, desafíos y ranking real
(function () {
  const $ = id => document.getElementById(id), R = RD, MIN = 60000, now = () => Date.now();
  const S = () => G._S(), fmt = n => G.fmt(n), esc = t => G.esc(t), pick = a => a[Math.floor(Math.random() * a.length)];
  const day = () => Math.floor((now() - 3 * 36e5) / 864e5);
  const lvMoney = k => Math.round(k * 250 * Math.pow(S().lv, 2.1));
  // ================= ruleta diaria =================
  const WHEEL = [
    { t: 'Plata', c: '#5fd16a', w: 24, f: () => { const v = lvMoney(4); S().money += v; return `$${fmt(v)}` } },
    { t: '💎 50', c: '#c070ff', w: 18, f: () => { S().shards += 50; return '50 esquirlas' } },
    { t: '🪄 x2', c: '#9a6aff', w: 14, f: () => { S().sellScrolls = (S().sellScrolls || 0) + 2; return '2 Pergaminos de Venta' } },
    { t: '🧪 Suerte', c: '#3ad0c0', w: 14, f: () => { const s = S(); s.pot.luck2 = Math.max(now(), s.pot.luck2 || 0) + 15 * MIN; return 'Gran Poción de Suerte (15 min)' } },
    { t: 'Plata x5', c: '#2fa84a', w: 10, f: () => { const v = lvMoney(20); S().money += v; return `$${fmt(v)}` } },
    { t: '🟢 Tótem', c: '#3aff7a', w: 8, f: () => { S().totems.tluck++; return 'Tótem de Suerte' } },
    { t: '💎 200', c: '#d080ff', w: 8, f: () => { S().shards += 200; return '200 esquirlas' } },
    { t: '⭐ JACKPOT', c: '#ffd23f', w: 4, f: () => { const s = S(); s.shards += 500; const v = lvMoney(60); s.money += v; return `¡JACKPOT! $${fmt(v)} y 💎 500` } }];
  let spinning = false;
  G.wheel = () => { G.setLast(G.wheel); const can = S().wheelDay !== day();
    G.panel('Ruleta diaria', `<div class="wheelw"><canvas id="wheelc" width="300" height="300"></canvas><div class="wptr">▼</div></div><button class="big ${can ? '' : 'dis'}" onclick="G.spinWheel()">${can ? '🎰 ¡Girar!' : 'Volvé mañana para girar de nuevo'}</button>`); drawWheel(0) };
  function drawWheel(rot) { const cv = $('wheelc'); if (!cv) return; const x = cv.getContext('2d'), c = 150, tot = WHEEL.reduce((a, b) => a + b.w, 0); let a0 = rot - Math.PI / 2; x.clearRect(0, 0, 300, 300);
    WHEEL.forEach(sl => { const a1 = a0 + sl.w / tot * 2 * Math.PI; x.fillStyle = sl.c; x.beginPath(); x.moveTo(c, c); x.arc(c, c, 140, a0, a1); x.closePath(); x.fill(); x.strokeStyle = '#1a2440'; x.lineWidth = 3; x.stroke();
      x.save(); x.translate(c, c); x.rotate((a0 + a1) / 2); x.fillStyle = '#111'; x.font = 'bold 14px system-ui'; x.textAlign = 'right'; x.fillText(sl.t, 130, 5); x.restore(); a0 = a1 });
    x.fillStyle = '#fff'; x.beginPath(); x.arc(c, c, 18, 0, 7); x.fill() }
  G.spinWheel = () => { const s = S(); if (spinning || s.wheelDay === day()) return; spinning = true; s.wheelDay = day(); G.save(); G.unlock();
    const tot = WHEEL.reduce((a, b) => a + b.w, 0); let r = Math.random() * tot, idx = 0; for (let i = 0; i < WHEEL.length; i++) { r -= WHEEL[i].w; if (r <= 0) { idx = i; break } }
    let st = 0; for (let i = 0; i < idx; i++) st += WHEEL[i].w; const mid = (st + WHEEL[idx].w / 2) / tot * 2 * Math.PI, final = 8 * Math.PI - mid; const t0 = performance.now(), D = 3800; let lastTick = 0;
    (function fr(t) { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 4), rot = final * e; drawWheel(rot); const tick = Math.floor(rot / (Math.PI / 8)); if (tick !== lastTick) { lastTick = tick; G.tone(900, .03, 'square', .05) }
      if (k < 1) requestAnimationFrame(fr); else { spinning = false; const prize = WHEEL[idx].f(); G.save(); G.sfx.lvl(); G.big('🎁 ¡PREMIO!', prize, WHEEL[idx].c); addPass(40) } })(t0) };
  // ================= pase de temporada =================
  const TIERS = 30, TXP = 150;
  const PASSR = i => i === 30 ? { t: '🥘 Batea de Temporada (exclusiva)', f: s => { const id = R.PANS.findIndex(p => p.shop === 'pase'); if (!s.owned.pan.includes(id)) s.owned.pan.push(id) } }
    : i === 20 ? { t: '✨ Encantamiento Prismático (se aplica en el Altar)', f: s => { s.passEnch = 1 } } : i === 10 ? { t: '💎 1000 esquirlas', f: s => { s.shards += 1000 } }
    : i % 5 === 0 ? { t: '🟢 Tótem de Suerte x2', f: s => { s.totems.tluck += 2 } } : i % 3 === 0 ? { t: '🪄 Pergaminos x3', f: s => { s.sellScrolls = (s.sellScrolls || 0) + 3 } }
    : i % 2 === 0 ? { t: `💎 ${30 + i * 5}`, f: s => { s.shards += 30 + i * 5 } } : { t: '💰 Plata (según tu nivel)', f: () => { S().money += lvMoney(3 + i) } };
  function addPass(x) { const s = S(); s.pass = s.pass || { xp: 0, got: {} }; const before = Math.floor(s.pass.xp / TXP); s.pass.xp += x; const after = Math.floor(s.pass.xp / TXP); if (after > before && after <= TIERS) { G.toast(`🎟 ¡Nivel ${after} del Pase! Reclamá tu premio`, '#ffd23f'); G.sfx.lvl() } }
  G.addPass = addPass;
  G.passPanel = () => { G.setLast(G.passPanel); const s = S(); s.pass = s.pass || { xp: 0, got: {} }; const lv = Math.min(TIERS, Math.floor(s.pass.xp / TXP));
    let h = `<p class="mut">Ganás puntos lavando bateas, encontrando cosas raras, con la ruleta, los desafíos y las misiones. Cada ${TXP} puntos subís un nivel.</p><div class="bar" style="height:16px;margin:6px 0"><div style="height:100%;width:${Math.min(100, (s.pass.xp % TXP) / TXP * 100)}%;background:linear-gradient(90deg,#ffd23f,#ff9a2a)"></div></div><p><b>Nivel ${lv} / ${TIERS}</b> · ${s.pass.xp % TXP}/${TXP}</p><div class="pgrid">`;
    for (let i = 1; i <= TIERS; i++) { const r = PASSR(i), got = s.pass.got[i], ok = lv >= i; h += `<div class="pt ${got ? 'got' : ok ? 'ok' : ''} ${i % 10 === 0 ? 'big' : ''}"><b>${i}</b><small>${r.t}</small>${got ? '<span>✔</span>' : ok ? `<button onclick="G.claimPass(${i})">Reclamar</button>` : '<span>🔒</span>'}</div>` }
    G.panel('🎟 Pase del Río', h + '</div>', 'wide') };
  G.claimPass = i => { const s = S(), lv = Math.floor(s.pass.xp / TXP); if (lv < i || s.pass.got[i]) return; s.pass.got[i] = 1; const r = PASSR(i); r.f(s); G.save(); G.sfx.lvl(); G.big('🎟 PREMIO DEL PASE', r.t, '#ffd23f'); G.reopen() };
  // encantamiento prismático del pase (se aplica en el altar gratis)
  G.applyPassEnch = () => { const s = S(); if (!s.passEnch) return; s.ench = R.ENCH.findIndex(e => e.n === 'Prismático'); s.passEnch = 0; G.save(); G.big('✨ PRISMÁTICO', 'Tu batea brilla con todos los colores', '#ff9af0') };
  // ================= comerciante viajero =================
  const SPOTS = ['pueblo', 'fortuna', 'z4', 'z5', 'z6', 'z7', 'z8', 'z12'];
  const STOCK = [
    { id: 'kcrist', n: '🗝 Llave de Cristal', d: 'Abre la Caverna Secreta detrás de la cascada', cost: 400, cur: 'f', ok: s => !s.keys.secreta, f: s => { s.keys.secreta = 1 } },
    { id: 'eb', n: '📕 Libro: Bendito', d: 'Encanta tu batea con Bendito (capacidad +25, suerte +10)', cost: 250, cur: 'f', f: s => { s.ench = R.ENCH.findIndex(e => e.n === 'Bendito') } },
    { id: 'em', n: '📕 Libro: Midas', d: 'Encanta tu batea con Midas (venta +50%)', cost: 300, cur: 'f', f: s => { s.ench = R.ENCH.findIndex(e => e.n === 'Midas') } },
    { id: 'et', n: '📕 Libro: Titánico', d: 'Encanta tu batea con Titánico (tamaño +20%, capacidad +25)', cost: 250, cur: 'f', f: s => { s.ench = R.ENCH.findIndex(e => e.n === 'Titánico') } },
    { id: 'ed', n: '📗 Libro: Divino', d: 'Encanta tu batea con Divino (suerte +20, capacidad +40)', cost: 900, cur: 'f', f: s => { s.ench = R.ENCH.findIndex(e => e.n === 'Divino') } },
    { id: 'pl', n: '🧪 Gran Poción de Suerte x3', d: '30 minutos de suerte +100%', cost: 0, cur: '$', price: () => lvMoney(8), f: s => { s.pot.luck2 = Math.max(now(), s.pot.luck2 || 0) + 30 * MIN } },
    { id: 'ps', n: '🪄 Pergaminos de Venta x5', d: 'Vendé desde cualquier lugar 5 veces', cost: 120, cur: 'f', f: s => { s.sellScrolls = (s.sellScrolls || 0) + 5 } },
    { id: 'tt', n: '🟢 Tótem de Suerte x2', d: 'Suerte x2 en un área por 10 minutos', cost: 450, cur: 'f', f: s => { s.totems.tluck += 2 } }];
  const TM = { P: 20 * MIN, D: 7 * MIN }; let tmCh = null, tmAnn = -1;
  function tmNow() { const slot = Math.floor(now() / TM.P); if (now() % TM.P > TM.D) return null; const h = k => Math.floor(Math.abs(Math.sin(slot * 13.7 + k * 7.1)) * 1e4);
    const s = S(); s.isles = s.isles || {}; const spots = SPOTS.filter(id => { const w = W.waypoints.find(q => q.id === id); return w && (w.isl === 'main' || s.isles[w.isl]) }); const sp = W.waypoints.find(q => q.id === spots[h(1) % spots.length]);
    const pool = STOCK.filter(x => !x.ok || x.ok(s)); const items = []; if (!s.keys.secreta && h(2) % 2 === 0) items.push(STOCK[0]); while (items.length < 4) { const it = pool[h(3 + items.length * 5) % pool.length + 0]; if (!items.includes(it)) items.push(it); else items.push(pool.find(q => !items.includes(q))) }
    return { slot, sp, items: items.filter(Boolean).slice(0, 4), end: slot * TM.P + TM.D } }
  function tmTick() { const tm = tmNow(); if (!tmCh) tmCh = W.addChar({ name: '🧳 Comerciante Viajero', shirt: 0x8a3a1a, hat: 'cowboy', hatC: 0x5a1a0a, beard: 0x6a4a2a, straps: true, x: 1e5, z: 1e5 });
    if (tm && tm.sp) { tmCh.x = tm.sp.x + 3; tmCh.z = tm.sp.z - 3; tmCh.merchant = true; if (tmAnn !== tm.slot) { tmAnn = tm.slot; G.big('🧳 COMERCIANTE VIAJERO', `Llegó a ${tm.sp.n} por ${Math.round((tm.end - now()) / MIN)} minutos`, '#ff9a3a'); G.sfx.lvl() } }
    else { tmCh.x = 1e5; tmCh.z = 1e5 } }
  G.travelMerchant = () => tmNow();
  function merchantPanel() { const tm = tmNow(); if (!tm) return; const s = S(); G.setLast(merchantPanel);
    G.panel('🧳 Comerciante Viajero', `<p class="say">"¡Pasá, pasá! Me quedo poquito: ${Math.ceil((tm.end - now()) / MIN)} minutos. Cosas que no vas a encontrar en ninguna tienda."</p><div class="grid">${tm.items.map(it => { const bought = (s.tmBought || {})[tm.slot + it.id], price = it.cur === '$' ? it.price() : it.cost;
      return `<div class="card ${bought ? 'eq' : ''}"><b>${it.n}</b><small>${it.d}</small>${bought ? '<button disabled>Comprado</button>' : `<button onclick="G.tmBuy('${it.id}')">${it.cur === '$' ? '$' + fmt(price) : '💎 ' + price}</button>`}</div>` }).join('')}</div>`, 'wide') }
  G.tmBuy = id => { const tm = tmNow(); if (!tm) return; const it = tm.items.find(q => q.id === id), s = S(); s.tmBought = s.tmBought || {}; if (!it || s.tmBought[tm.slot + id]) return; const price = it.cur === '$' ? it.price() : it.cost;
    if (it.cur === '$' ? s.money < price : s.shards < price) { G.sfx.err(); return G.toast('No te alcanza', '#ff5a5a') } if (it.cur === '$') s.money -= price; else s.shards -= price; it.f(s); s.tmBought[tm.slot + id] = 1; G.save(); G.sfx.lvl(); G.big('🧳 ¡COMPRADO!', it.n, '#ff9a3a'); G.reopen() };
  // ================= intercambio con bots =================
  const offers = {};
  G.nearChar = p => { for (const c of W.chars) { if (Math.hypot(c.x - p.x, c.z - p.z) < 3.4) return c } return null };
  G.charTalk = c => { if (c.merchant) return merchantPanel(); tradePanel(c) };
  function makeOffer(c) { const s = S(), mine = s.inv.filter(i => !i.lock); if (mine.length < 2) return null; const zone = (G._bots().find(b => b.ch === c) || {}).z || 1;
    const want = []; let v = 0; const pool = mine.slice().sort(() => Math.random() - .5); for (const it of pool) { if (want.length >= 2 + Math.floor(Math.random() * 3)) break; want.push(it); v += G.value(it) }
    let give = null; for (let k = 0; k < 40; k++) { const it = G.roll(zone, 30 + Math.random() * 300, G.stats()); const gv = G.value(it); if (gv > v * .95 && gv < v * 1.6) { give = it; break } if (!give || Math.abs(gv - v * 1.2) < Math.abs(G.value(give) - v * 1.2)) give = it }
    return { want: want.map(i => i.id), give } }
  function tradePanel(c) { const b = G._bots().find(x => x.ch === c), s = S(); let o = offers[c.name]; if (!o || o.want.some(id => !s.inv.find(i => i.id === id))) o = offers[c.name] = makeOffer(c);
    G.setLast(() => tradePanel(c)); if (!o) return G.panel(c.name, `<p class="say">"${b ? 'jaja no tenés nada para cambiar, andá a cavar' : '...'}"</p>`);
    const want = o.want.map(id => s.inv.find(i => i.id === id)), wv = want.reduce((a, i) => a + G.value(i), 0), gv = G.value(o.give), m = R.byName[o.give.m];
    G.panel(`🤝 ${c.name}`, `<p class="say">"te cambio esto, ${gv > wv ? 'te conviene eh' : 'es justo'}"</p><div class="trade"><div><h4>Vos das</h4>${want.map(i => `<div class="it"><i class="gm" style="background:${R.byName[i.m].c}"></i><div class="in"><b>${esc(i.m)}${i.mod ? ' ' + i.mod : ''}</b><small>${G.kgf(i.kg)}</small></div><span class="v">$${fmt(G.value(i))}</span></div>`).join('')}<p class="mut">Total $${fmt(wv)}</p></div>
      <div class="tarr">⇄</div><div><h4>Recibís</h4><div class="it"><i class="gm" style="background:${m.c};box-shadow:0 0 10px ${m.c}"></i><div class="in"><b style="color:${R.RAR[m.r].c}">${esc(o.give.m)}${o.give.mod ? ' ' + o.give.mod : ''}</b><small>${R.RAR[m.r].n} · ${G.kgf(o.give.kg)}</small></div><span class="v">$${fmt(gv)}</span></div></div></div>
      <button class="big" onclick="G.acceptTrade('${esc(c.name)}')">🤝 Aceptar</button><button class="big dis" onclick="G.newTrade('${esc(c.name)}')">Otra oferta</button>`) }
  G.acceptTrade = name => { const c = W.chars.find(x => x.name === name), o = offers[name], s = S(); if (!o) return; const want = o.want.map(id => s.inv.find(i => i.id === id)); if (want.some(x => !x)) { delete offers[name]; return tradePanel(c) }
    want.forEach(i => s.inv.splice(s.inv.indexOf(i), 1)); o.give.id = s.nid++; o.give.lock = R.byName[o.give.m].r >= 4; s.inv.push(o.give); s.found[o.give.m] = 1; delete offers[name]; G.save(); G.sfx.lvl(); W.bubble(c, pick(['trato hecho!', 'gracias!!', 'buen cambio jaja'])); G.big('🤝 ¡CAMBIO HECHO!', `Recibiste ${o.give.m}`, '#5fd16a'); addPass(15); tradePanel(c) };
  G.newTrade = name => { delete offers[name]; tradePanel(W.chars.find(x => x.name === name)) };
  // ================= desafíos =================
  const CH = [
    { k: 'pans', txt: 'Lavá {n} bateas', n: l => 3 + Math.floor(l / 8), dur: 3, cur: s => s.stats.pans },
    { k: 'earn', txt: 'Ganá ${n} vendiendo', n: l => Math.round(600 * Math.pow(l, 2.2)), dur: 4, cur: s => s.stats.earned, money: true },
    { k: 'perf', txt: 'Hacé {n} PERFECTO', n: () => 6, dur: 2, cur: s => s.stats.perfects || 0 },
    { k: 'rare', txt: 'Encontrá {n} minerales raros o mejores', n: l => 1 + Math.floor(l / 25), dur: 5, cur: s => s.stats.rares || 0 }];
  G.challengePanel = () => { G.setLast(G.challengePanel); const s = S(), c = s.chal;
    if (c && now() < c.end) { const d = CH.find(x => x.k === c.k), cur = d.cur(s) - c.base; return G.panel('⚔ Retador', `<p class="say">"¡Dale que se termina el tiempo!"</p><div class="bon"><span>${chText(c)}</span><span>Progreso: ${d.money ? '$' + fmt(cur) : cur} / ${d.money ? '$' + fmt(c.goal) : c.goal}</span><span>⏱ ${Math.ceil((c.end - now()) / 1000)} s</span></div><button class="big red" onclick="G.quitChal()">Rendirse</button>`) }
    const lv = s.lv; G.panel('⚔ Retador', `<p class="say">"¿Te animás? Si lo lográs a tiempo te llevás un buen premio. Si no, no pasa nada."</p><div class="grid">${CH.map(d => `<div class="card"><b>${d.txt.replace('{n}', d.money ? fmt(d.n(lv)) : d.n(lv))}</b><small>⏱ ${d.dur} minutos</small><small>Premio: $${fmt(lvMoney(6))} · 💎 ${40 + lv * 3} · 🎟 100</small><button onclick="G.startChal('${d.k}')">¡Acepto!</button></div>`).join('')}</div>`, 'wide') };
  const chText = c => { const d = CH.find(x => x.k === c.k); return d.txt.replace('{n}', d.money ? fmt(c.goal) : c.goal) };
  G.startChal = k => { const s = S(), d = CH.find(x => x.k === k); s.chal = { k, goal: d.n(s.lv), base: d.cur(s), end: now() + d.dur * MIN }; G.save(); G.close(); G.big('⚔ ¡DESAFÍO!', chText(s.chal) + ` en ${d.dur} minutos`, '#ff5a5a') };
  G.quitChal = () => { S().chal = null; G.save(); G.close() };
  function chalTick() { const s = S(), c = s.chal; if (!c) { $('chalB').style.display = 'none'; return } const d = CH.find(x => x.k === c.k), cur = d.cur(s) - c.base, left = c.end - now();
    $('chalB').style.display = 'block'; $('chalB').innerHTML = `⚔ ${chText(c)}: <b>${d.money ? '$' + fmt(Math.min(cur, c.goal)) : Math.min(cur, c.goal)}/${d.money ? '$' + fmt(c.goal) : c.goal}</b> · ${Math.max(0, Math.ceil(left / 1000))}s`;
    if (cur >= c.goal) { s.chal = null; G.chalWon && G.chalWon(); const v = lvMoney(6), sh = 40 + s.lv * 3; s.money += v; s.shards += sh; addPass(100); G.save(); G.sfx.lvl(); G.big('⚔ ¡DESAFÍO SUPERADO!', `+$${fmt(v)} · 💎 ${sh} · 🎟 100`, '#5fff8a') }
    else if (left <= 0) { s.chal = null; G.save(); G.toast('⏱ Se terminó el tiempo del desafío. ¡Probá otra vez!', '#ff9a5a') } }
  // ================= ranking real (solo en la versión de Claude) =================
  let DB = null, UID = null, writing = false; G.realRank = [];
  async function initDB(tries = 0) { if (!window.claude || !window.claude.use) { if (tries < 5) setTimeout(() => initDB(tries + 1), 1500); return }
    try { const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db) return; try { UID = user ? await user.id() : null } catch (_) { }
      db.collection('ranking').orderBy('earned', 'desc').limit(30).onSnapshot(sn => { G.realRank = sn.docs.filter(d => d.exists).map(d => ({ id: d.id, ...d.data() })).filter(d => d.id !== UID) }, () => { });
      DB = db; pushRank(); setInterval(pushRank, 60000) } catch (e) { } }
  async function pushRank() { const s = S(); if (!DB || !UID || writing) return; writing = true; try { await DB.doc('ranking/' + UID).set({ nick: String(s.nick || 'Buscador').slice(0, 16), earned: Math.floor(s.stats.earned), lv: s.lv, t: now() }) } catch (e) { if (e && e.code === 'invalid_argument') DB = null } writing = false }
  // ================= arranque =================
  function init() { if (!window.W || !W.player || !W.player() || !G._S || !G._bots) return setTimeout(init, 300);
    const icons = $('icons'), mk = (id, ic, lab, fn) => { const b = document.createElement('button'); b.className = 'ib'; b.id = id; b.innerHTML = `${ic}<i>${lab}</i>`; b.onclick = fn; icons.insertBefore(b, icons.firstChild); return b };
    mk('passBtn', '🎟', 'Pase', G.passPanel); const wb = mk('wheelBtn', '🎁', 'Ruleta', G.wheel);
    const cb = document.createElement('div'); cb.id = 'chalB'; document.body.appendChild(cb);
    // enganchar puntos del pase y raros a los hallazgos
    const op = G.onPan; G.onPan = (items, best) => { const s = S(); addPass(10 + items.reduce((a, q) => a + (q.m.r >= 2 ? q.m.r * 8 : 0), 0)); s.stats.rares = (s.stats.rares || 0) + items.filter(q => q.m.r >= 2).length; op && op(items, best) };
    const oq = G.turnIn; G.turnIn = id => { const s = S(), had = s.quests[id]; oq(id); if (!had && s.quests[id]) addPass(80) };
    // el altar aplica el encantamiento del pase
    const oe = G.enchant; G.enchant = cat => { if (S().passEnch) return G.applyPassEnch(); oe(cat) };
    let t1 = 0; setInterval(() => { try { wb.classList.toggle('glow', S().wheelDay !== day()); tmTick(); chalTick() } catch (e) { console.error(e) } }, 1000);
    initDB() }
  init();
})();
