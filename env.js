// Vida Rápida — ambiente: ciclo de día y noche, clima (lluvia, nublado, tormenta) y sonido ambiente
(function () {
  const E0 = window.ENV = { hour: 3, rain: 0, cloud: 0, wet: 0 }; E0.init = function () {
  const T = THREE, E = E0;
  const scene = W.scene(), cam = W.camera();
  const C = (h) => new T.Color(h), lerpC = (a, b, t) => a.clone().lerp(b, t);
  const SKY = { night: C(0x070b1c), dawn: C(0xc8705a), day: C(0x7fb4e6), dusk: C(0xd8684a), storm: C(0x2a3038) };
  let target = 'clear', wT = 120 + Math.random() * 120, flash = 0;
  // lluvia: segmentos alrededor de la cámara
  const N = W.quality === 'ahorro' ? 600 : 1300, rpos = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) { const x = (Math.random() - .5) * 60, y = Math.random() * 30, z = (Math.random() - .5) * 60; rpos.set([x, y, z, x + .05, y - .9, z], i * 6) }
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rpos, 3));
  const rain = new T.LineSegments(rg, new T.LineBasicMaterial({ color: 0xa8c0e0, transparent: true, opacity: 0, depthWrite: false })); rain.frustumCulled = false; scene.add(rain);
  // salpicaduras en el piso (anillos que se agrandan)
  E.setWeather = w => { target = w; wT = 200 };
  // rayos: una línea quebrada que aparece un instante en el cielo
  const boltM = new T.LineBasicMaterial({ color: 0xeaf0ff, transparent: true, opacity: 0, fog: false }), boltG = new T.BufferGeometry(); boltG.setAttribute('position', new T.Float32BufferAttribute(new Array(3 * 14).fill(0), 3)); const bolt = new T.Line(boltG, boltM); bolt.frustumCulled = false; scene.add(bolt);
  function strike() { const a = Math.random() * 6.28, r = 150 + Math.random() * 150, x0 = cam.position.x + Math.cos(a) * r, z0 = cam.position.z + Math.sin(a) * r, p = boltG.attributes.position.array; let x = x0, y = 230, z = z0;
    for (let i = 0; i < 14; i++) { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; x += (Math.random() - .5) * 22; z += (Math.random() - .5) * 22; y -= 17 } boltG.attributes.position.needsUpdate = true; boltM.opacity = 1; flash = 1; E.onThunder && E.onThunder(hyp(x0 - cam.position.x, z0 - cam.position.z)) }
  const hyp = Math.hypot;
  E.label = () => { const h = Math.floor(E.hour), m = Math.floor((E.hour % 1) * 60); const ic = E.rain > .3 ? '🌧' : E.cloud > .5 ? '☁️' : (E.hour > 6.5 && E.hour < 19.5 ? '☀️' : '🌙'); return `${ic} ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` };
  E.isNight = () => E.hour < 6.3 || E.hour > 19.6;
  let acc = 0;
  E.update = (dt, speed = 1) => {
    E.hour = (E.hour + dt / 60 * speed) % 24; // 1 hora del juego = 1 minuto real
    wT -= dt; if (E.force && E.force !== 'auto') target = E.force; else if (wT <= 0) { const r = Math.random(); target = r < .42 ? 'clear' : r < .6 ? 'cloud' : r < .8 ? 'rain' : 'storm'; wT = 150 + Math.random() * 200 }
    const tr = target === 'rain' ? .7 : target === 'storm' ? 1 : 0, tc = target === 'clear' ? 0 : target === 'cloud' ? .6 : 1;
    E.rain += (tr - E.rain) * Math.min(1, dt * .08); E.cloud += (tc - E.cloud) * Math.min(1, dt * .06); E.wet += ((E.rain > .2 ? 1 : 0) - E.wet) * Math.min(1, dt * (E.rain > .2 ? .1 : .02));
    // gotas
    if (E.rain > .02) { const p = rg.attributes.position.array, fall = dt * 38; rain.position.set(cam.position.x, cam.position.y - 8, cam.position.z);
      for (let i = 0; i < N; i++) { const o = i * 6; p[o + 1] -= fall; p[o + 4] -= fall; if (p[o + 1] < 0) { const x = (Math.random() - .5) * 60, z = (Math.random() - .5) * 60, y = 26 + Math.random() * 6; p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = x + .05; p[o + 4] = y - 1.1; p[o + 5] = z } }
      rg.attributes.position.needsUpdate = true } rain.material.opacity = E.rain * .45; rain.visible = E.rain > .02;
    if (target === 'storm' && E.rain > .5 && Math.random() < dt * .12) strike(); flash = Math.max(0, flash - dt * 3); boltM.opacity = Math.max(0, boltM.opacity - dt * 5);
    acc += dt; if (acc < .2) return; acc = 0; light() };
  function light() { const h = E.hour, sunH = Math.sin((h - 6) / 12 * Math.PI), day = Math.max(0, Math.min(1, sunH * 2.2 + .15)), tw = Math.max(0, 1 - Math.abs(sunH) * 4) * (h > 4 && h < 21 ? 1 : 0);
    let sky = lerpC(SKY.night, SKY.day, day); sky.lerp(h < 12 ? SKY.dawn : SKY.dusk, tw * .55); sky.lerp(SKY.storm, E.cloud * (.4 + day * .35)); if (flash) sky.lerp(C(0xeef2ff), flash * .8);
    scene.background.copy(sky); scene.fog.color.copy(sky).multiplyScalar(.95 + day * .05); scene.fog.far = (W.quality === 'ahorro' ? 300 : 430) * (1 - E.rain * .4) * (1 - E.cloud * .15); scene.fog.near = 40 + day * 50 - E.rain * 30;
    W.sun.intensity = .3 + day * .75 * (1 - E.cloud * .55); W.sun.color.set(day > .1 ? 0xfff0d8 : 0x9ab0ff).lerp(C(0xffa060), tw * .6); const a = (h - 6) / 12 * Math.PI; W.sun.position.set(Math.cos(a) * 200, Math.max(40, Math.sin(Math.abs(a)) * 260), -80);
    W.amb.intensity = .62 + day * .45 + flash * 1.5; W.amb.color.set(day > .4 ? 0x8a92a8 : 0x6a78b0); W.hemi.intensity = .45 + day * .55; W.hemi.color.set(day > .4 ? 0xbcd4f0 : 0x8a9ad0);
    const night = 1 - day; for (const m of W.bldMats) m.emissiveIntensity = .12 + night * .7; if (window.CITY) { CITY.shopMat.emissiveIntensity = .35 + night * .65; CITY.adMat.emissiveIntensity = .45 + night * .6 }
    W.lampGlow.opacity = night; W.lampGlow.visible = night > .05; W.lampPool.opacity = night; W.stars.material.opacity = night * (1 - E.cloud); W.moon.material.opacity = night * (1 - E.cloud * .8); W.moonGlow.material.opacity = night * (1 - E.cloud * .8) * .8;
    // calles mojadas: más oscuras y con brillo
    const gm = W.groundMat; gm.color.setScalar(1 - E.wet * .35); if (gm.specular) { gm.specular.setScalar(.07 + E.wet * .45); gm.shininess = 8 + E.wet * 60 }
    E.day = day }
  light();

  // ---------- sonido ambiente (lluvia, ciudad, truenos) ----------
  E.audio = AC => { if (E._a || !AC) return; const len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; d[i] = w } const brown = AC.createBuffer(1, len, AC.sampleRate), bd = brown.getChannelData(0); for (let i = 0; i < len; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; bd[i] = last * 3.5 }
    const src = (b, f, type) => { const s = AC.createBufferSource(); s.buffer = b; s.loop = true; const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = f; const g = AC.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(AC.destination); s.start(); return g };
    E._a = { rain: src(buf, 1400, 'lowpass'), city: src(brown, 300, 'lowpass') };
    setInterval(() => { E._a.rain.gain.value = E.rain * .07 * (E.muted ? 0 : 1); E._a.city.gain.value = (.035 + (E.day || 0) * .03) * (E.muted ? 0 : 1) }, 300) };
}; })();
