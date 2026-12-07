// Río Dorado 3D — vetas brillantes, mecánicas propias por zona y la Leyenda del Río Dorado
(function () {
  const T = THREE, $ = id => document.getElementById(id), R = RD, S = () => G._S(), fmt = n => G.fmt(n), now = () => Date.now();
  // ================= vetas brillantes =================
  // Cada zona tiene 1 veta (2 en las cuevas) que cambia de lugar cada 4 minutos. Cavar encima: doble de arena y suerte x1.6 en esa batea.
  const VP = 4 * 60000; let vetaMesh = [], panBoost = 1, panVeta = false;
  const hash = k => { const s = Math.sin(k * 127.1) * 43758.5453; return s - Math.floor(s) };
  function vetasOf(z) { const slot = Math.floor(now() / VP), d = W.ZPOS[z].dig, cave = z === 6 || z === 13, out = [];
    for (let i = 0; i < (cave ? 2 : 1); i++) for (let t = 0; t < 12; t++) { const a = hash(slot * 31 + z * 7 + i * 13 + t) * 6.283, r = 3 + hash(slot * 17 + z * 3 + i * 5 + t) * 9, x = d[0] + Math.cos(a) * r, zz = d[1] + Math.sin(a) * r;
      const h = W.H(x, zz); if (h > W.waterAt(x, zz) + .4 && Math.abs(h - W.H(d[0], d[1])) < 2.5) { out.push([x, zz]); break } }
    return out }
  function buildVetas() { const sc = W.scene(); for (let i = 0; i < 2; i++) { const g = new T.Group(); const ring = new T.Mesh(new T.RingGeometry(1.4, 2.1, 28), new T.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: .75, side: T.DoubleSide, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = .12; g.add(ring); const gems = []; for (let k = 0; k < 5; k++) { const m = new T.Mesh(new T.OctahedronGeometry(.18), new T.MeshBasicMaterial({ color: 0xfff3a0 })); g.add(m); gems.push(m) }
      g.visible = false; sc.add(g); vetaMesh.push({ g, ring, gems }) } }
  function onVeta(p, z) { if (!z) return false; return vetasOf(z).some(v => Math.hypot(v[0] - p.x, v[1] - p.z) < 2.6) }
  // ================= mecánicas por zona =================
  let ice = 0, iceZone = 0, heat = 0, heatLock = false;
  G.digHook = (z, q) => { const s = S(), p = W.player(), st = G.stats(); let mult = 1;
    // hielo: hay que romper la capa antes de sacar arena (menos golpes con mejor pala)
    if ((z === 8 || z === 9) && G.fill() <= 0 && !G._iceDone) { if (iceZone !== z || ice <= 0) { ice = st.digStr >= 16 ? 1 : 2; iceZone = z } ice--; W.burst(p.x + Math.sin(p.face) * 1.2, p.y + .4, p.z + Math.cos(p.face) * 1.2, 0xdff6ff, 16, 4, 5); G.tone(1800, .08, 'square', .08); G.tone(1200, .12, 'triangle', .08, 0, .04);
      if (ice > 0) { G.toast(`🧊 Rompé el hielo (${ice} golpe${ice > 1 ? 's' : ''} más)`, '#9ad8ff'); return { block: true } } G._iceDone = true; G.toast('🧊 ¡Rompiste el hielo!', '#9ad8ff'); return { block: true } }
    // calor del Horno de Magma
    if (z === 10) { if (heatLock) { G.sfx.err(); G.toast('🔥 ¡Demasiado calor! Salí del horno un rato para enfriarte', '#ff7a3a'); return { block: true } } heat = Math.min(100, heat + 11 + (q === 1.5 ? -4 : 0)); if (heat >= 100) { heatLock = true; G.toast('🔥 ¡Te quemaste! Salí del horno un rato para enfriarte', '#ff5a2a'); W.camShake(.3) } }
    // vetas brillantes
    if (onVeta(p, z)) { mult = z === 6 || z === 13 ? 2.5 : 2; if (!panVeta) { panVeta = true; G.toast('✨ ¡Veta brillante! Esta batea tiene más suerte', '#ffe066') } W.burst(p.x, p.y + .5, p.z, 0xffe066, 10, 3, 5) }
    return { mult } };
  G.panLuck = () => { const b = panVeta ? 1.6 : 1; return b };
  // ================= HUD del calor =================
  function heatTick(dt) { const p = W.player(), z = W.zoneAt(p.x, p.z), inW = W.waterAt(p.x, p.z) > W.H(p.x, p.z) + .2, here = z.dig === 10 || z.pan === 10;
    const lava = z.pan === 10 || z.dig === 10; heat = Math.max(0, heat - dt * (lava ? 3 : inW ? 40 : 14)); if (heatLock && heat < 35) { heatLock = false; G.toast('Ya te enfriaste, ¡a cavar!', '#7ad8ff') }
    const el = $('heatB'); if (here || heat > 1) { el.style.display = 'block'; $('heatF').style.width = heat + '%'; $('heatF').style.background = heatLock ? '#ff2a2a' : heat > 70 ? '#ff7a2a' : '#ffb84a' } else el.style.display = 'none' }
  // ================= vetas: dibujo =================
  function vetaTick(dt) { const p = W.player(), z0 = W.zoneAt(p.x, p.z); let z = z0.dig || z0.pan; if (!z) { let bd = 40 * W.K; for (const k in W.ZPOS) { const d = Math.hypot(W.ZPOS[k].dig[0] - p.x, W.ZPOS[k].dig[1] - p.z); if (d < bd) { bd = d; z = +k } } }
    const vs = z ? vetasOf(z) : [], t = performance.now() / 1000; vetaMesh.forEach((m, i) => { const v = vs[i]; m.g.visible = !!v; if (!v) return; m.g.position.set(v[0], W.H(v[0], v[1]), v[1]); m.ring.material.opacity = .5 + .3 * Math.sin(t * 4); m.ring.scale.setScalar(1 + .12 * Math.sin(t * 3));
      m.gems.forEach((g, k) => { const a = t * 1.5 + k * 1.26; g.position.set(Math.cos(a) * 1.2, .6 + .4 * Math.sin(t * 3 + k), Math.sin(a) * 1.2); g.rotation.y = t * 3 }) }) }
  // ================= Leyenda del Río Dorado =================
  const FRAG = [
    { id: 'faro', n: 'Fragmento del Faro', d: 'Abrí el tesoro escondido de la isla principal', ok: s => s.doors && s.doors.chest },
    { id: 'cristal', n: 'Fragmento de Cristal', d: 'Abrí la Puerta de Cristal de la cueva', ok: s => s.doors && s.doors.secret },
    { id: 'museo', n: 'Fragmento del Museo', d: 'Doná 25 minerales distintos al museo', ok: s => Object.keys(s.museum).length >= 25, p: s => `${Math.min(25, Object.keys(s.museum).length)}/25` },
    { id: 'reto', n: 'Fragmento del Retador', d: 'Superá 5 desafíos del Retador', ok: s => (s.stats.chalWins || 0) >= 5, p: s => `${Math.min(5, s.stats.chalWins || 0)}/5` },
    { id: 'mitico', n: 'Fragmento Mítico', d: 'Encontrá un mineral mítico o exótico', ok: s => (s.stats.bestR || 0) >= 5 },
    { id: 'cumbre', n: 'Fragmento de la Cumbre', d: 'Llegá a la Cumbre Helada', ok: s => !!s.zones[9] },
    { id: 'islas', n: 'Fragmento del Viajero', d: 'Pisá las 5 islas', ok: s => ['cald', 'snow', 'sak', 'des'].every(k => s.isles && s.isles[k]), p: s => `${1 + ['cald', 'snow', 'sak', 'des'].filter(k => s.isles && s.isles[k]).length}/5` }];
  const fragCount = s => FRAG.filter(f => f.ok(s)).length;
  // ===== el Código del Río: 7 letras al azar, distintas para cada partida. Nadie más las sabe. =====
  function secret(s) { if (!s.secret || s.secret.length !== 7) { const A = 'ABCDEFGHJKLMNPRSTUVWXYZ'; let c = ''; for (let i = 0; i < 7; i++) c += A[Math.floor(Math.random() * A.length)]; const pos = [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - .5); s.secret = c; s.secretPos = pos; G.save() } return s.secret }
  const letterOf = (s, i) => { const p = s.secretPos[i]; return `Letra ${p + 1}: <b style="color:#ffd23f;font-size:16px">${secret(s)[p]}</b>` };
  const REQS = [['👑 Armar la Corona de la Leyenda', s => !!s.legendDone], ['🏆 Ser Top 1 del ranking', s => G.myRank && G.myRank() === 1, () => G.myRank ? '#' + G.myRank() : ''], ['⭐ Llegar a nivel 100', s => s.lv >= 100, s => 'Nv ' + s.lv],
    ['👹 Derrotar 3 Gólems de Oro', s => ((s.dp || {}).boss || 0) >= 3, s => ((s.dp || {}).boss || 0) + '/3'], ['📖 Descubrir 60 minerales', s => Object.keys(s.found).length >= 60, s => Object.keys(s.found).length + '/60']];
  const reqHTML = s => `<div class="list">${REQS.map(([n, ok, pr]) => { const o = ok(s); return `<div class="it" style="${o ? 'border:2px solid #5fd16a' : ''}"><b style="width:26px;text-align:center">${o ? '✔' : '✖'}</b><div class="in"><b style="white-space:normal">${n}</b></div><span class="v">${o ? '' : pr ? pr(s) : ''}</span></div>` }).join('')}</div>`;
  G.secretCode = c => { const s = S(); if (!s.secret || c !== s.secret) return false; if (s.secretDone) { G.toast('Ya liberaste el Código del Río', '#ff9a5a'); return true }
    const miss = REQS.filter(r => !r[1](s)); if (miss.length) { G.sfx.err(); G.toast(`🔒 El código es correcto… pero el río todavía no te reconoce. Te falta: ${miss.map(r => r[0]).join(', ')}`, '#ff9a5a'); return true }
    s.secretDone = 1; s.shards += 10000; const ex = R.M.filter(m => m.r === 6), m = ex[Math.floor(Math.random() * ex.length)], it = { id: s.nid++, m: m.n, kg: 1.5, mod: null, lock: true }; s.inv.push(it); s.found[m.n] = 1; G.save(); G.close && G.close();
    W.camShake(1.5); [0, 300, 600, 900, 1200, 1500].forEach((d, i) => setTimeout(() => { [523, 659, 784, 1047].forEach((f, k) => G.tone(f * (1 + i * .08), .35, 'triangle', .17, 0, k * .06)); const p = W.player(); W.burst(p.x, p.y + 2, p.z, [0xffd23f, 0xff4f7a, 0x7ad8ff, 0xffffff][i % 4], 60, 10, 12) }, d));
    setTimeout(() => G.cinematic ? G.cinematic() : G.big('🌊 ¡EL RÍO TE ELIGIÓ!', `El Elegido del Río · suerte +25% para siempre · 💎 10.000 · ${m.n}`, '#ffffff'), 1600); return true };
  G.legend = () => { G.setLast(G.legend); const s = S(), n = fragCount(s), done = s.legendDone; secret(s);
    G.panel('👑 Leyenda del Río Dorado', `<p class="say"><i>"Hace mucho, la Corona del Río se partió en siete pedazos que el agua escondió por todas las islas. Quien la vuelva a armar será la leyenda de este río."</i></p>
      <div class="bar" style="height:16px;margin:6px 0"><div style="height:100%;width:${n / 7 * 100}%;background:linear-gradient(90deg,#ffd23f,#ff8a2a)"></div></div><p><b>${n} de 7 fragmentos</b>${done ? ' · 👑 ¡Sos la Leyenda del Río!' : ''}</p>
      <div class="list">${FRAG.map(f => { const ok = f.ok(s); return `<div class="it" style="${ok ? 'border:2px solid #ffd23f' : ''}"><b style="font-size:22px;width:30px;text-align:center">${ok ? '🔶' : '◇'}</b><div class="in"><b style="white-space:normal">${f.n}</b><small style="white-space:normal">${f.d}</small></div><span class="v">${ok ? '✔' : f.p ? f.p(s) : ''}</span></div>` }).join('')}</div>
      ${n >= 7 && !done ? '<button class="big" onclick="G.forgeCrown()">👑 Armar la Corona</button>' : ''}
      <h4>🔤 El Código del Río</h4><p class="mut">${s.secretDone ? '🌊 Lo liberaste: sos <b>El Elegido del Río, Soberano del Oro Eterno</b> (suerte +25% para siempre). <button onclick="G.cinematic()">🎬 Ver la cinemática otra vez</button>' : 'Cada fragmento esconde una letra. Juntá las 7, cumplí los requisitos de abajo y escribí el código en Ajustes → Código. Es distinto para cada buscador: nadie te lo puede decir.'}</p>
      <div class="bon">${FRAG.map((f, i) => `<span>${f.ok(s) ? letterOf(s, i) : '🔒 ?'}</span>`).join('')}</div>${s.secretDone ? '' : '<h4>Para que el río te reconozca</h4>' + reqHTML(s)}`) };
  G.forgeCrown = () => { const s = S(); if (fragCount(s) < 7 || s.legendDone) return; s.legendDone = 1; const id = R.PANS.findIndex(p => p.shop === 'leyenda'); if (id >= 0 && !s.owned.pan.includes(id)) s.owned.pan.push(id); s.shards += 5000; G.save(); G.close();
    W.camShake(1.2); [0, 400, 800, 1200].forEach((d, i) => setTimeout(() => [523, 659, 784, 1047, 1319].forEach((f, k) => G.tone(f * (1 + i * .06), .3, 'triangle', .16, 0, k * .07)), d));
    G.big('👑 ¡SOS LA LEYENDA DEL RÍO!', 'Armaste la Corona. Ganaste la Batea de la Leyenda y 💎 5000', '#ffd23f') };
  let lastFrag = -1;
  function legendTick() { const s = S(), n = fragCount(s); if (lastFrag >= 0 && n > lastFrag) { G.sfx.lvl(); G.big('🔶 ¡FRAGMENTO DE LA CORONA!', `${n} de 7 · ¡y una letra del Código del Río! Mirá la Leyenda en Premios`, '#ffd23f') } lastFrag = n }
  // ================= botón Premios (Ruleta + Pase + Leyenda) =================
  G.premios = () => { G.setLast(G.premios); const s = S(), wheel = s.wheelDay !== Math.floor((now() - 3 * 36e5) / 864e5), pl = Math.min(30, Math.floor(((s.pass || {}).xp || 0) / 150)), pc = Object.keys((s.pass || {}).got || {}).length;
    G.panel('🏆 Premios', `<div class="tgrid"><div class="tz ${wheel ? 'open' : ''}"><div class="ti">🎁</div><b>Ruleta diaria</b><small>${wheel ? '¡Lista para girar!' : 'Volvé mañana'}</small><button onclick="G.wheel()">Abrir</button></div>
      <div class="tz ${pl > pc ? 'open' : ''}"><div class="ti">🎟</div><b>Pase del Río</b><small>Nivel ${pl}/30${pl > pc ? ' · hay premios para reclamar' : ''}</small><button onclick="G.passPanel()">Abrir</button></div>
      <div class="tz open"><div class="ti">👑</div><b>Leyenda</b><small>${fragCount(s)}/7 fragmentos</small><button onclick="G.legend()">Abrir</button></div></div>`, 'wide') };
  function init() { if (!window.W || !W.player || !W.player() || !G._S || !W.scene || !document.getElementById('wheelBtn')) return setTimeout(init, 300);
    buildVetas(); const hb = document.createElement('div'); hb.id = 'heatB'; hb.innerHTML = '🔥<div class="bar"><div id="heatF"></div></div>'; document.body.appendChild(hb);
    // juntar Ruleta y Pase en un solo botón
    $('wheelBtn').remove(); $('passBtn').remove(); const icons = $('icons'), b = document.createElement('button'); b.className = 'ib'; b.id = 'premBtn'; b.innerHTML = '🏆<i>Premios</i>'; b.onclick = G.premios; icons.insertBefore(b, icons.firstChild);
    // seguir el mejor hallazgo y los desafíos ganados
    const op = G.onPan; G.onPan = (items, best) => { const s = S(); for (const q of items) s.stats.bestR = Math.max(s.stats.bestR || 0, q.m.r); panVeta = false; G._iceDone = false; op && op(items, best) };
    const oc = G.chalWon; G.chalWon = () => { const s = S(); s.stats.chalWins = (s.stats.chalWins || 0) + 1; oc && oc() };
    lastFrag = fragCount(S());
    let last = performance.now(); (function tick(t) { if (t - last < 33) { requestAnimationFrame(tick); return } const dt = Math.min(.1, (t - last) / 1000); last = t; try { vetaTick(dt); heatTick(dt) } catch (e) { console.error(e) } requestAnimationFrame(tick) })(last);
    setInterval(() => { try { legendTick(); const s = S(), wheel = s.wheelDay !== Math.floor((now() - 3 * 36e5) / 864e5), pl = Math.min(30, Math.floor(((s.pass || {}).xp || 0) / 150)), pc = Object.keys((s.pass || {}).got || {}).length; $('premBtn').classList.toggle('glow', wheel || pl > pc) } catch (e) { } }, 1500) }
  init();
})();
