// Río Dorado 3D — cinemática final: "El Elegido del Río"
// Música original (compuesta para el juego) o una canción que el jugador elija de su celu.
(function () {
  const T = THREE, R = RD, $ = id => document.getElementById(id), S = () => G._S(), fmt = n => G.fmt(n), esc = t => G.esc(t);
  const lerp = (a, b, t) => a + (b - a) * t, ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t), clamp01 = t => Math.max(0, Math.min(1, t));

  // ===== guardar la canción elegida (IndexedDB, funciona sin internet) =====
  const DB = () => new Promise((ok, no) => { const r = indexedDB.open('rd3d_media', 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => ok(r.result); r.onerror = no });
  const put = (k, v) => DB().then(d => new Promise(ok => { const t = d.transaction('m', 'readwrite'); t.objectStore('m').put(v, k); t.oncomplete = ok }));
  const get = k => DB().then(d => new Promise(ok => { const q = d.transaction('m').objectStore('m').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null) })).catch(() => null);
  G.setCineMusic = inp => { const f = inp.files && inp.files[0]; if (!f) return; if (!/^audio\//.test(f.type) && !/\.(mp3|m4a|wav|aac|ogg|flac|opus)$/i.test(f.name)) { inp.value = ''; return G.toast('Ese archivo no es una canción. Elegí un .mp3, .m4a o .wav', '#ff9a5a') }
    const test = new Audio(URL.createObjectURL(f)); test.onerror = () => G.toast('El celu no puede reproducir ese archivo. Probá con .mp3 o .m4a', '#ff9a5a'); put('cine', f).then(() => { S().cineMusic = f.name.slice(0, 40); G.save(); G.toast('🎵 Canción guardada para la cinemática', '#7ad8ff'); G.reopen() }) };
  G.clearCineMusic = () => { put('cine', null).then(() => { delete S().cineMusic; G.save(); G.reopen() }) };

  // ===== música original =====
  function score(A, out) { const t0 = A.currentTime + .1, N = n => 440 * Math.pow(2, (n - 69) / 12);
    const note = (n, t, d, type, vol, atk = .01) => { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.value = N(n); g.gain.setValueAtTime(0, t0 + t); g.gain.linearRampToValueAtTime(vol, t0 + t + atk); g.gain.exponentialRampToValueAtTime(.0008, t0 + t + d); o.connect(g); g.connect(out); o.start(t0 + t); o.stop(t0 + t + d + .1) };
    const box = (n, t, d = 1.6, v = .12) => { note(n, t, d, 'sine', v); note(n + 12, t, d * .6, 'triangle', v * .25) };
    const pad = (ns, t, d, v = .05, atk = 1.5) => ns.forEach(n => [-6, 6].forEach(c => { const o = A.createOscillator(), g = A.createGain(), f = A.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = N(n); o.detune.value = c; f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(0, t0 + t); g.gain.linearRampToValueAtTime(v, t0 + t + atk); g.gain.setValueAtTime(v, t0 + t + d - 1); g.gain.linearRampToValueAtTime(0, t0 + t + d); o.connect(f); f.connect(g); g.connect(out); o.start(t0 + t); o.stop(t0 + t + d + .1) }));
    const boom = (t, v = .6) => { const o = A.createOscillator(), g = A.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(90, t0 + t); o.frequency.exponentialRampToValueAtTime(35, t0 + t + 1.2); g.gain.setValueAtTime(v, t0 + t); g.gain.exponentialRampToValueAtTime(.001, t0 + t + 1.8); o.connect(g); g.connect(out); o.start(t0 + t); o.stop(t0 + t + 2) };
    // A (0-20s): cajita de música en Re menor, lenta y misteriosa
    const b = .83, melA = [74, 77, 81, 79, 77, 76, 74, 0, 72, 74, 76, 69, 0, 70, 69, 67, 65, 64, 62, 0, 74, 77, 81, 82, 81, 79, 77, 0];
    melA.forEach((n, i) => n && box(n, .5 + i * b * .7, 1.8, .11));
    pad([50, 57], 0, 20, .03, 4); [0, 5, 10, 15].forEach((t, i) => pad([[62, 65, 69], [58, 62, 65], [60, 64, 67], [57, 61, 64]][i], t, 5, .025, 2));
    // B (18-24s): subida hasta la corona
    for (let i = 0; i < 24; i++) box([62, 65, 69, 74, 77, 81, 86, 89][i % 8], 18 + i * .25, .5, .05 + i * .004);
    pad([50, 57, 62, 65], 18, 6, .045, 5); boom(23.2, .35);
    // C (24-40s): ¡Re mayor! épico
    boom(24, .8); pad([38, 50, 57, 62, 66, 69], 24, 8, .06, .05); pad([43, 55, 59, 62, 67, 71], 32, 4, .055, .5); pad([45, 57, 61, 64, 69, 73], 36, 4, .055, .5);
    const melC = [74, 78, 81, 86, 85, 81, 78, 81, 79, 78, 76, 74, 76, 78, 79, 81];
    melC.forEach((n, i) => { box(n, 24.3 + i, 1.4, .14); note(n - 12, 24.3 + i, .9, 'triangle', .05) }); boom(32, .45); boom(36, .45);
    // D (40-58s): créditos, cajita en mayor y final suave
    pad([50, 57, 62, 66], 40, 18, .03, 3); const melD = [74, 78, 81, 78, 79, 76, 74, 0, 71, 74, 78, 76, 74, 0, 78, 81, 86];
    melD.forEach((n, i) => n && box(n, 40.5 + i * 1.0, 2, .09)) }

  function fiestaMusic(A, out, from, until) { const N = n => 440 * Math.pow(2, (n - 69) / 12); let t = A.currentTime + from, stop = false;
    const nt = (n, at, d, type, v) => { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.value = N(n); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .01); g.gain.exponentialRampToValueAtTime(.0008, at + d); o.connect(g); g.connect(out); o.start(at); o.stop(at + d + .05) };
    const prog = [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]], mel = [[78, 81, 83, 81], [78, 76, 74, 76], [74, 78, 79, 81], [81, 79, 78, 76]];
    const chunk = () => { if (stop) return; for (let bar = 0; bar < 4; bar++) { const c = prog[bar], b0 = t + bar * 2; nt(c[0] - 24, b0, 1.8, 'triangle', .14); nt(c[0] - 12, b0 + 1, .8, 'triangle', .08);
        for (let i = 0; i < 8; i++) nt(c[i % 3] + 12, b0 + i * .25, .3, 'sine', .05); mel[bar].forEach((n, i) => { nt(n, b0 + i * .5, .45, 'square', .035); nt(n, b0 + i * .5, .6, 'sine', .07) });
        const k = A.createBufferSource(), buf = A.createBuffer(1, A.sampleRate * .08, A.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); k.buffer = buf; const g = A.createGain(); g.gain.value = .12; k.connect(g); g.connect(out); [0, 1].forEach(q => { const kk = A.createBufferSource(); kk.buffer = buf; kk.connect(g); kk.start(b0 + q + .5) }) }
      t += 8; if (t - A.currentTime < until) setTimeout(chunk, 6000) };
    chunk(); return () => stop = true }
  // ===== escena =====
  let run = null;
  function crownMesh() { const g = new T.Group(), gold = new T.MeshLambertMaterial({ color: 0xffd23f, emissive: 0x8a5a00 });
    const band = new T.Mesh(new T.CylinderGeometry(.42, .38, .22, 10, 1, true), gold); band.material.side = T.DoubleSide; g.add(band);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, s = new T.Mesh(new T.ConeGeometry(.09, .32, 4), gold); s.position.set(Math.cos(a) * .4, .24, Math.sin(a) * .4); g.add(s); const j = new T.Mesh(new T.OctahedronGeometry(.06), new T.MeshBasicMaterial({ color: [0xff2a4a, 0x2a8aff, 0x3ad07a][i % 3] })); j.position.set(Math.cos(a) * .42, .02, Math.sin(a) * .42); g.add(j) }
    return g }
  function wearCrown() { const p = W.player(); if (!p || !p.c || p.c.g.userData.crown) return; const c = crownMesh(); c.position.y = 3.12; p.c.g.add(c); p.c.g.userData.crown = c }
  function spirit() { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: 0x9af0ff, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending }), part = (w, h, d, x, y) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, 0); g.add(b) };
    part(.9, 1.3, .5, 0, 1.6); part(.62, .62, .62, 0, 2.6); part(.25, 1.1, .25, -.6, 1.6); part(.25, 1.1, .25, .6, 1.6); part(.8, .9, .45, 0, .6);
    const robe = new T.Mesh(new T.ConeGeometry(.9, 1.6, 8, 1, true), m); robe.position.y = .5; g.add(robe); g.scale.setScalar(1.6); return { g, m } }
  function line(txt, cls = '') { const el = $('cineTxt'); el.className = ''; void el.offsetWidth; el.innerHTML = txt; el.className = 'on ' + cls }

  G.cinematic = () => { if (run) return; G.close && G.close(); const s = S(), p = W.player(), sc = W.scene(), nick = esc(s.nick || 'Buscador');
    G.cineOn = true; if (G.afkOff) G.afkOff(); document.body.classList.add('cine'); const el = $('cine'); el.className = 'on'; $('cineTitle').className = ''; $('cineCred').className = ''; $('cineTxt').className = '';
    const A = G.audio && G.audio(); if (G.music) G.music(0);
    let out = null, audioEl = null;
    get('cine').then(f => { if (f && s.cineMusic) { audioEl = new Audio(URL.createObjectURL(f)); audioEl.volume = 1; audioEl.play().catch(() => { }) } else if (A) { out = A.AC.createGain(); out.gain.value = .9; out.connect(A.AC.destination); score(A.AC, out) } });
    const px = p.x, py = p.y, pz = p.z, frags = [];
    for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.OctahedronGeometry(.35), new T.MeshBasicMaterial({ color: 0xffc23d })); m.visible = false; sc.add(m); frags.push(m) }
    const pill = new T.Mesh(new T.CylinderGeometry(.9, .9, 120, 16, 1, true), new T.MeshBasicMaterial({ color: 0xffe680, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); pill.position.set(px, py + 60, pz); sc.add(pill);
    const sp = spirit(); sp.g.visible = false; sc.add(sp.g);
    const said = {}; const at = (k, t, fn) => { if (run.t >= t && !said[k]) { said[k] = 1; fn() } };
    run = { t: 0, last: performance.now() };
    const t0Real = performance.now();
    const end = () => { if (!run) return; const elapsed = (performance.now() - t0Real) / 1000; run = null; W.cam = null; G.cineOn = false; document.body.classList.remove('cine'); el.className = ''; [...frags, pill, sp.g].forEach(o => sc.remove(o)); wearCrown(); G.save();
      const stopMus = () => { if (audioEl) audioEl.pause(); if (out) { try { out.gain.setTargetAtTime(0, A.AC.currentTime, .4) } catch (e) { } } if (G.music && s.set.mus) G.music(1) };
      // la fiesta sigue hasta que termina la canción (la original dura 2:45)
      let left = 165 - elapsed; if (audioEl && audioEl.duration && isFinite(audioEl.duration)) left = audioEl.duration - audioEl.currentTime; left = Math.max(30, Math.min(left, 360));
      let stopF = null; if (out && !audioEl) { try { out.gain.cancelScheduledValues(A.AC.currentTime); out.gain.setValueAtTime(.9, A.AC.currentTime) } catch (e) { } stopF = fiestaMusic(A.AC, out, Math.max(0, 58 - elapsed), left) }
      fiesta(left, () => { stopF && stopF(); stopMus() }) };
    $('cineSkip').onclick = end;
    (function fr() { if (!run) return; const n = performance.now(), dt = Math.min(.1, (n - run.last) / 1000); run.last = n; run.t += dt; const t = run.t, hy = py + 2.4;
      // cámara
      let cx, cy, cz, lx = px, ly = hy, lz = pz;
      if (t < 8) { const k = ease(t / 8); cx = lerp(px + 70, px + 11, k); cy = lerp(py + 55, py + 5, k); cz = lerp(pz + 70, pz + 11, k) }
      else if (t < 20) { const a = .785 + (t - 8) * .1; cx = px + Math.cos(a) * 9; cz = pz + Math.sin(a) * 9; cy = py + 3.5 }
      else if (t < 24) { const k = ease((t - 20) / 4), a = 1.985 + k * .4; cx = px + Math.cos(a) * lerp(9, 4.5, k); cz = pz + Math.sin(a) * lerp(9, 4.5, k); cy = py + lerp(3.5, 1.2, k); ly = hy + .6 }
      else if (t < 34) { const k = ease((t - 24) / 3), a = 2.385 + (t - 24) * .22; cx = px + Math.cos(a) * lerp(4.5, 13, k); cz = pz + Math.sin(a) * lerp(4.5, 13, k); cy = py + lerp(1.2, 6, k); ly = hy + 1 }
      else if (t < 40) { const a = 4.585 + (t - 34) * .08; cx = px + Math.cos(a) * 8; cz = pz + Math.sin(a) * 8; cy = py + 2.8; ly = hy + .8 }
      else { const k = ease((t - 40) / 14), a = 5.065 + (t - 40) * .05; cx = px + Math.cos(a) * lerp(8, 40, k); cz = pz + Math.sin(a) * lerp(8, 40, k); cy = py + lerp(2.8, 45, k); ly = hy + lerp(.8, 6, k) }
      W.cam = { x: cx, y: cy, z: cz, lx, ly, lz }; const camA = Math.atan2(cz - pz, cx - px);
      // fragmentos girando y juntándose
      frags.forEach((m, i) => { const on = t > 9 && t < 20.2; m.visible = on; if (!on) return; const k = clamp01((t - 9) / 11), a = i / 7 * 6.283 + t * (1 + k * 3), r = lerp(7, .3, k * k); m.position.set(px + Math.cos(a) * r, lerp(py + 1 + (i % 3) * .8, hy + .9, k), pz + Math.sin(a) * r); m.rotation.y += dt * 4; m.scale.setScalar(1 + Math.sin(t * 6 + i) * .15) });
      if (t > 9 && t < 20 && Math.random() < dt * 6) { const m = frags[Math.floor(Math.random() * 7)]; W.burst(m.position.x, m.position.y, m.position.z, 0xffd23f, 4, 2, 3) }
      // corona + pilar de luz
      at('crown', 20.2, () => { const f = $('flash'); f.style.transition = 'none'; f.style.background = '#fff'; f.style.opacity = 1; setTimeout(() => { f.style.transition = 'opacity 1.6s'; f.style.opacity = 0 }, 80); wearCrown(); W.camShake(1.4); for (let i = 0; i < 4; i++) W.burst(px, hy + 1, pz, [0xffd23f, 0xffffff, 0xff8a2a, 0x7ad8ff][i], 60, 10, 14) });
      pill.material.opacity = t > 20.2 ? Math.max(0, .32 * (1 - (t - 21) / 16)) * (1 + Math.sin(t * 5) * .1) : 0;
      if (t > 20.2 && t < 34 && Math.random() < dt * 8) W.burst(px + (Math.random() - .5) * 16, py + .5, pz + (Math.random() - .5) * 16, Math.random() < .5 ? 0xffd23f : 0xfff4c0, 8, 4, 8);
      // Espíritu del Río
      if (t > 25 && t < 35) { sp.g.visible = true; const k = ease((t - 25) / 3), fade = t > 33 ? 1 - (t - 33) / 2 : 1, a = (run.spA = run.spA == null ? camA + .7 : run.spA + (camA + .7 - run.spA) * Math.min(1, dt * 1.5)); sp.g.position.set(px + Math.cos(a) * 3.4, lerp(py + 14, py + .3, k) + Math.sin(t * 2) * .15, pz + Math.sin(a) * 3.4); sp.g.lookAt(px, sp.g.position.y, pz); sp.m.opacity = .8 * fade; if (t > 29.5 && t < 31.5) sp.g.rotation.x = Math.sin((t - 29.5) / 2 * Math.PI) * .35 } else sp.g.visible = false;
      // textos
      at('l1', .6, () => line('Hace mucho tiempo, la Corona del Río Dorado se partió en siete pedazos…'));
      at('l2', 4.8, () => line('…y el agua los escondió en todas las islas.'));
      at('l3', 9.2, () => line('Muchos buscadores lo intentaron. Ninguno los encontró.'));
      at('l4', 13.6, () => line(`Hasta que llegó <b>${nick}</b>.`, 'gold'));
      at('l5', 17, () => line('Siete fragmentos. Siete letras. Un solo código.'));
      at('l6', 20.2, () => line(''));
      at('l7', 25, () => line('El río despertó.', 'gold'));
      at('l8', 28.4, () => line('<i>Espíritu del Río:</i> «Ningún buscador llegó tan lejos.»', 'blue'));
      at('l9', 31.4, () => line('«Desde hoy, el oro del río obedece a un solo nombre.»', 'blue'));
      at('ti', 34.2, () => { line(''); $('cineTitle').innerHTML = `<small>👑</small><b>EL ELEGIDO DEL RÍO</b><em>Soberano del Oro Eterno</em><span>${nick}</span>`; $('cineTitle').className = 'on' });
      at('cr', 40, () => { $('cineTitle').className = ''; const st = s.stats; $('cineCred').innerHTML = `<div class="roll"><h2>RÍO DORADO 3D</h2><p><small>Protagonista</small>${nick}</p><p><small>Idea, diseño y pruebas</small>${nick}</p><p><small>Programado junto a</small>Claude</p>
        <p><small>Bateas lavadas</small>${fmt(st.pans)}</p><p><small>Plata ganada</small>$${fmt(st.earned)}</p><p><small>Minerales descubiertos</small>${Object.keys(s.found).length} / ${R.M.length}</p><p><small>Nivel</small>${s.lv}</p>${st.best ? `<p><small>Mejor hallazgo</small>${esc(st.best.m)}${st.best.mod ? ' ' + esc(st.best.mod) : ''}</p>` : ''}
        <p><small>Música</small>${s.cineMusic ? esc(s.cineMusic) : 'Original de Río Dorado'}</p><h3>Gracias por jugar</h3><p class="mut">El río sigue fluyendo…</p></div>`; $('cineCred').className = 'on' });
      if (t > 57) return end(); requestAnimationFrame(fr) })() };


  // ===== 🎉 Fiesta del Guardián: todos vienen a alabarte =====
  const PRAISE = n => [`¡${n}! ¡${n}!`, '¡EL ELEGIDO!', `¡Viva ${n}!`, 'nunca vi algo así', 'una leyenda de verdad', '¡qué crack!', 'el río te eligió 🙌', '¡SOBERANO DEL ORO ETERNO!', 'me firmás la batea?', 'sos el mejor buscador', '👑👑👑', 'quiero ser como vos'];
  function fiesta(secs, onEnd) { const s = S(), p = W.player(), nick = s.nick || 'Buscador', moved = [], bots = (G._bots ? G._bots() : []);
    G.fiesta = true; const near = W.npcs.slice().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).slice(0, 14);
    near.forEach((n, i) => { const a = i / near.length * 6.283, r = 7 + (i % 2) * 2.5, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; moved.push([n, n.c.g.position.clone(), { x, z, c: n.c }]); n.c.g.position.set(x, W.H(x, z), z) });
    bots.forEach((b, i) => { const a = (i + .5) / bots.length * 6.283; b.fx = p.x + Math.cos(a) * 4.5; b.fz = p.z + Math.sin(a) * 4.5 });
    const chipE = document.createElement('div'); chipE.id = 'fiestaC'; document.body.appendChild(chipE);
    G.big('🎉 ¡LA FIESTA DEL ELEGIDO!', 'Todo el río vino a festejarte', '#ffd23f');
    let t = 0, fw = 0, bub = 0, last = performance.now(), done = false;
    const finish = () => { if (done) return; done = true; G.fiesta = false; moved.forEach(([n, pos]) => n.c.g.position.copy(pos)); chipE.remove(); onEnd(); G.toast('👑 Gracias por jugar, Elegido del Río', '#ffd23f') };
    G.endFiesta = finish;
    (function fr() { if (done) return; const n = performance.now(), dt = Math.min(.1, (n - last) / 1000); last = n; t += dt; const pp = W.player();
      chipE.innerHTML = `🎉 Fiesta del Elegido · ${Math.floor((secs - t) / 60)}:${String(Math.max(0, Math.floor(secs - t) % 60)).padStart(2, '0')} <button onclick="G.endFiesta()">Terminar</button>`;
      // fuegos artificiales en el cielo
      fw -= dt; if (fw <= 0) { fw = .35 + Math.random() * .6; const a = Math.random() * 6.283, r = 10 + Math.random() * 25, x = pp.x + Math.cos(a) * r, z = pp.z + Math.sin(a) * r, y = pp.y + 18 + Math.random() * 14, c = [0xffd23f, 0xff4f7a, 0x7ad8ff, 0x5fd16a, 0xc070ff, 0xffffff][Math.floor(Math.random() * 6)];
        W.burst(x, y, z, c, 45, 9, 12); G.tone(120 + Math.random() * 60, .3, 'sawtooth', .05); G.tone(1800 + Math.random() * 900, .25, 'sine', .03, -1200, .05) }
      // NPCs y bots alrededor tuyo, saltando y gritando
      bots.forEach(b => { if (b.fx == null) return; if (W.walkChar(b.ch, dt, b.fx, b.fz, 6)) { b.ch.act = null; b.ch.face = Math.atan2(pp.x - b.ch.x, pp.z - b.ch.z) } });
      moved.forEach(([np], i) => { np.c.g.position.y = W.H(np.c.g.position.x, np.c.g.position.z) + Math.abs(Math.sin(t * 5 + i)) * .5 });
      bub -= dt; if (bub <= 0) { bub = .9 + Math.random() * 1.2; const all = [...bots.map(b => b.ch), ...moved.map(m => m[2])].filter(Boolean), who = all[Math.floor(Math.random() * all.length)], L = PRAISE(nick); who && W.bubble(who, L[Math.floor(Math.random() * L.length)]) }
      if (Math.random() < dt * .4) W.burst(pp.x, pp.y + 3.4, pp.z, 0xffd23f, 12, 3, 5);
      if (t >= secs) return finish(); requestAnimationFrame(fr) })() }
  function init() { if (!window.W || !W.player || !W.player() || !G._S) return setTimeout(init, 300);
    const d = document.createElement('div'); d.id = 'cine'; d.innerHTML = '<div class="vig"></div><div class="lb t"></div><div class="lb b"></div><div id="cineTxt"></div><div id="cineTitle"></div><div id="cineCred"></div><button id="cineSkip">Saltar ⏭</button>'; document.body.appendChild(d);
    if (S().secretDone) wearCrown() }
  init();
})();
