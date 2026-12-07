// Vida Rápida — modelos: personas articuladas y autos con carrocería (pocas llamadas de dibujo)
(function () {
  const T = THREE, M = window.VM = {};

  // ---------- unir geometrías con color por vértice (1 llamada de dibujo para muchas piezas) ----------
  M.merge = parts => { const pos = [], nor = [], col = []; const c = new T.Color();
    for (const p of parts) { let g = p.geo.clone(); if (p.m) g.applyMatrix4(p.m); if (g.index) g = g.toNonIndexed(); if (!g.attributes.normal) g.computeVertexNormals();
      const P = g.attributes.position.array, N = g.attributes.normal.array; c.set(p.c); p.start = pos.length / 3;
      for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]) } for (let i = 0; i < P.length / 3; i++) col.push(c.r, c.g, c.b); p.count = P.length / 3; g.dispose() }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g };
  const mx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
  M.mx = mx;
  const BOX = new T.BoxGeometry(1, 1, 1), CYL = new T.CylinderGeometry(1, 1, 1, 10), SPH = new T.SphereGeometry(1, 10, 8);

  // ================= PERSONAS =================
  const SKIN = [0xf1c9a5, 0xe0ac85, 0xc68863, 0x8d5a3b, 0x5c3a24], HAIR = [0x1a1210, 0x3a2416, 0x6a4a2a, 0xc8a060, 0x101010, 0x8a8a8a];
  const matCache = {}; const lam = c => matCache[c] || (matCache[c] = new T.MeshLambertMaterial({ color: c }));
  const limb = (r1, r2, len) => { const g = new T.CylinderGeometry(r1, r2, len, 7); g.translate(0, -len / 2, 0); return g };
  const G = { torso: (() => { const g = new T.CylinderGeometry(.25, .2, .58, 8); g.scale(1, 1, .58); g.translate(0, .29, 0); return g })(), hips: (() => { const g = new T.CylinderGeometry(.2, .19, .2, 8); g.scale(1, 1, .62); return g })(),
    head: (() => { const g = new T.SphereGeometry(.16, 12, 10); g.scale(.95, 1.12, 1.02); return g })(), hair: (() => { const g = new T.SphereGeometry(.168, 12, 8, 0, 6.3, 0, 1.6); g.scale(.98, 1.1, 1.06); return g })(),
    neck: limb(.065, .07, .12), uarm: limb(.068, .058, .3), farm: limb(.056, .045, .27), hand: (() => { const g = new T.SphereGeometry(.055, 7, 6); g.scale(.9, 1.2, .7); return g })(),
    thigh: limb(.095, .075, .45), shin: limb(.074, .058, .43), foot: (() => { const g = new T.BoxGeometry(.11, .08, .26); g.translate(0, -.04, .06); return g })(), eye: new T.BoxGeometry(.035, .028, .02),
    cap: (() => { const g = new T.SphereGeometry(.172, 12, 6, 0, 6.3, 0, 1.35); g.scale(1, .9, 1.05); return g })(), brim: new T.BoxGeometry(.24, .025, .16), chain: new T.TorusGeometry(.1, .012, 4, 14) };
  // o: {shirt, pants, shoes, skin, hair, cap, chain, jacket, female}
  M.person = (o = {}) => { const root = new T.Group(), skin = o.skin != null ? o.skin : SKIN[Math.floor(Math.random() * SKIN.length)], hair = o.hair != null ? o.hair : HAIR[Math.floor(Math.random() * HAIR.length)];
    const shirt = o.shirt != null ? o.shirt : 0x3a5a8a, pants = o.pants != null ? o.pants : 0x22283a, shoes = o.shoes != null ? o.shoes : 0x111111, sleeve = o.jacket != null ? o.jacket : shirt;
    const mesh = (geo, c, parent, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, lam(c)); m.position.set(x, y, z); parent.add(m); return m };
    const hip = new T.Group(); hip.position.y = .93; root.add(hip); mesh(G.hips, pants, hip, 0, .02, 0);
    const chest = new T.Group(); chest.position.y = .08; hip.add(chest); mesh(G.torso, o.jacket != null ? o.jacket : shirt, chest); if (o.jacket != null) { const t = mesh(G.torso, shirt, chest, 0, 0, .012); t.scale.set(.5, .98, 1.02) }
    mesh(G.neck, skin, chest, 0, .7, 0).scale.y = -1;
    const head = new T.Group(); head.position.y = .78; chest.add(head); mesh(G.head, skin, head, 0, .1, 0);
    if (o.cap != null) { mesh(G.cap, o.cap, head, 0, .14, 0); const b = mesh(G.brim, o.cap, head, 0, .17, .16); b.rotation.x = .12 } else if (!o.bald) mesh(G.hair, hair, head, 0, .12, -.005); if (o.female && o.cap == null) { const lh = mesh(G.hair, hair, head, 0, -.02, -.07); lh.scale.set(1.02, 1.35, .9) }
    const e1 = mesh(G.eye, 0x101010, head, -.055, .12, .155), e2 = mesh(G.eye, 0x101010, head, .055, .12, .155);
    if (o.chain) { const ch = mesh(G.chain, 0xffd23f, chest, 0, .56, .1); ch.rotation.x = 1.3 }
    const arm = side => { const sh = new T.Group(); sh.position.set(side * .3, .55, 0); chest.add(sh); mesh(G.uarm, sleeve, sh); const el = new T.Group(); el.position.y = -.3; sh.add(el); mesh(G.farm, o.jacket != null ? sleeve : skin, el); mesh(G.hand, skin, el, 0, -.29, 0); sh.rotation.z = side * .08; return { sh, el } };
    const leg = side => { const h = new T.Group(); h.position.set(side * .11, 0, 0); hip.add(h); mesh(G.thigh, pants, h); const kn = new T.Group(); kn.position.y = -.45; h.add(kn); mesh(G.shin, pants, kn); const ft = new T.Group(); ft.position.y = -.44; kn.add(ft); mesh(G.foot, shoes, ft); return { h, kn, ft } };
    const aL = arm(-1), aR = arm(1), lL = leg(-1), lR = leg(1);
    let ph = Math.random() * 6, blink = 2 + Math.random() * 3;
    // anim(dt, velocidad en m/s): camina, corre o respira
    const anim = (dt, sp, extra) => { const run = Math.min(1, Math.max(0, (sp - 4) / 4)), amp = Math.min(1, sp / 2.5);
      ph += dt * (sp > .2 ? 2.2 + sp * 1.15 : 1.6); const s = Math.sin(ph), c = Math.cos(ph);
      if (sp > .2) { const A = .55 + run * .35;
        lL.h.rotation.x = s * A * amp; lR.h.rotation.x = -s * A * amp; lL.kn.rotation.x = Math.max(0, -c) * (.9 + run * .6) * amp; lR.kn.rotation.x = Math.max(0, c) * (.9 + run * .6) * amp; lL.ft.rotation.x = -lL.kn.rotation.x * .3; lR.ft.rotation.x = -lR.kn.rotation.x * .3;
        aL.sh.rotation.x = -s * (.5 + run * .5) * amp; aR.sh.rotation.x = s * (.5 + run * .5) * amp; aL.el.rotation.x = -(.25 + run * 1.1) * amp; aR.el.rotation.x = -(.25 + run * 1.1) * amp;
        hip.position.y = .93 + Math.abs(c) * (.04 + run * .05) * amp - run * .04; chest.rotation.x = run * .22; chest.rotation.y = s * .12 * amp; hip.rotation.y = -s * .08 * amp }
      else { const b = Math.sin(ph) * .5 + .5; for (const L of [lL, lR]) { L.h.rotation.x *= .8; L.kn.rotation.x *= .8; L.ft.rotation.x *= .8 } aL.sh.rotation.x = Math.sin(ph * .7) * .04; aR.sh.rotation.x = -Math.sin(ph * .7) * .04; aL.el.rotation.x = -.12; aR.el.rotation.x = -.12; hip.position.y = .93; chest.rotation.x = 0; chest.rotation.y *= .8; chest.scale.set(1 + b * .015, 1, 1 + b * .02); head.rotation.y = Math.sin(ph * .3) * .25 }
      if (extra === 'wave') { aR.sh.rotation.x = -2.6; aR.sh.rotation.z = .4 + Math.sin(ph * 4) * .3; aR.el.rotation.x = -.4 } else aR.sh.rotation.z = .08;
      if (extra === 'cheer') { aL.sh.rotation.x = aR.sh.rotation.x = -2.9 + Math.sin(ph * 5) * .2 }
      if (extra === 'phone') { aR.sh.rotation.x = -.5; aR.sh.rotation.z = -.9; aR.el.rotation.x = -2.2 }
      if (extra === 'talk') { aR.sh.rotation.x = -.6 + Math.sin(ph * 3) * .3; aR.el.rotation.x = -1 + Math.sin(ph * 4) * .3; aL.sh.rotation.x = -.3 + Math.cos(ph * 2.5) * .2; head.rotation.y = Math.sin(ph * 1.3) * .4 }
      if (extra === 'aim') { aR.sh.rotation.x = -1.55; aR.el.rotation.x = 0; chest.rotation.y = .15 }
      if (extra === 'hands') { aL.sh.rotation.x = aR.sh.rotation.x = -2.8; aL.el.rotation.x = aR.el.rotation.x = -.3 }
      if (typeof extra === 'number') { const k = Math.sin(Math.min(1, extra) * Math.PI); aR.sh.rotation.x = -1.6 * k; aR.el.rotation.x = -.3 * (1 - k); chest.rotation.y = .4 * k; aL.sh.rotation.x = -.5 }
      if (extra === 'fall') { root.children[0].rotation.x = Math.min(1.5, (root.children[0].rotation.x || 0) + dt * 5) } else if (root.children[0].rotation.x) root.children[0].rotation.x = Math.max(0, root.children[0].rotation.x - dt * 3);
      blink -= dt; const bl = blink < .12; e1.scale.y = e2.scale.y = bl ? .15 : 1; if (blink < 0) blink = 2 + Math.random() * 4 };
    root.userData = { anim, aL, aR, lL, lR, head, chest, hand: aR.el }; return root };

  // ================= AUTOS =================
  // tipos de carrocería: perfil lateral (z = largo, y = alto)
  const BODY = {
    sedan: { L: 4.4, W: 1.82, y0: .34, belt: .98, roof: 1.48, cab: [-1.35, -.95, .55, .95], nose: .72, tail: .88 },
    hatch: { L: 3.9, W: 1.72, y0: .34, belt: .96, roof: 1.5, cab: [-1.85, -1.75, .25, .78], nose: .7, tail: .92 },
    coupe: { L: 4.5, W: 1.9, y0: .3, belt: .88, roof: 1.3, cab: [-1.2, -.6, .45, 1.05], nose: .62, tail: .8, spoiler: 1 },
    muscle: { L: 4.8, W: 1.95, y0: .32, belt: .95, roof: 1.33, cab: [-1.05, -.55, .25, .85], nose: .82, tail: .9, spoiler: 1, scoop: 1 },
    super: { L: 4.6, W: 2.02, y0: .22, belt: .72, roof: 1.13, cab: [-.95, -.35, .5, 1.25], nose: .45, tail: .78, spoiler: 1, wide: 1 },
    van: { L: 4.9, W: 1.95, y0: .38, belt: 1.15, roof: 2.15, cab: [-2.35, -2.3, 1.05, 1.6], nose: .95, tail: 1.6 },
    taxi: { L: 4.4, W: 1.82, y0: .34, belt: .98, roof: 1.48, cab: [-1.35, -.95, .55, .95], nose: .72, tail: .88, taxi: 1 },
    pickup: { L: 5.1, W: 1.98, y0: .48, belt: 1.18, roof: 1.92, cab: [-.55, -.45, .85, 1.2], nose: 1.08, tail: 1.18, bed: 1 },
    suv: { L: 4.7, W: 1.98, y0: .46, belt: 1.18, roof: 1.95, cab: [-2.15, -2.0, .6, 1.05], nose: 1.02, tail: 1.2 }
  };
  M.BODY = BODY;
  function bodyGeo(b) { const L = b.L, h = L / 2, s = new T.Shape(), y0 = b.y0, yb = b.belt;
    s.moveTo(-h + .12, y0); s.lineTo(h - .2, y0); s.quadraticCurveTo(h, y0, h, y0 + .18); s.lineTo(h, b.nose - .08); s.quadraticCurveTo(h - .05, b.nose, h - .35, b.nose + .03);
    s.lineTo(b.cab[3] + .05, yb); s.lineTo(b.cab[0] - .05, yb); s.lineTo(-h + .25, b.tail); s.quadraticCurveTo(-h, b.tail, -h, b.tail - .2); s.lineTo(-h, y0 + .15); s.quadraticCurveTo(-h, y0, -h + .12, y0);
    const g = new T.ExtrudeGeometry(s, { depth: b.W - .1, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 1, curveSegments: 3 }); g.translate(0, 0, -(b.W - .1) / 2); g.rotateY(-Math.PI / 2); return g }
  function cabGeo(b, inset = 0) { const s = new T.Shape(), [r0, r1, f1, f0] = b.cab; s.moveTo(r0, b.belt - .02); s.lineTo(r1, b.roof - inset); s.lineTo(f1, b.roof - inset); s.lineTo(f0, b.belt - .02); s.lineTo(r0, b.belt - .02);
    const w = b.W - .22 - inset * 2, g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 1 }); g.translate(0, 0, -w / 2); g.rotateY(-Math.PI / 2); return g }
  const geoCache = {};
  function partsFor(type, paint) { const b = BODY[type], L = b.L, W = b.W, h = L / 2, P = [];
    const k = type; geoCache[k] = geoCache[k] || { body: bodyGeo(b), cab: cabGeo(b), roof: (() => { const [r0, r1, f1, f0] = b.cab, len = f1 - r1; const g = new T.BoxGeometry(W - .3, .07, len + .1); g.translate(0, b.roof + .02, (f1 + r1) / 2); return g })() };
    const gc = geoCache[k];
    P.push({ geo: gc.body, c: paint, paint: 1 }, { geo: gc.cab, c: 0x17222e }, { geo: gc.roof, c: paint, paint: 1 });
    // pilares
    const [r0, r1, f1, f0] = b.cab; for (const sx of [-1, 1]) { P.push({ geo: BOX, m: mx(sx * (W / 2 - .13), (b.belt + b.roof) / 2, (f0 + f1) / 2, Math.atan2(f1 - f0, b.roof - b.belt), 0, 0, .06, Math.hypot(f0 - f1, b.roof - b.belt) + .05, .08), c: paint, paint: 1 }, { geo: BOX, m: mx(sx * (W / 2 - .13), (b.belt + b.roof) / 2, (r0 + r1) / 2, Math.atan2(r1 - r0, b.roof - b.belt), 0, 0, .06, Math.hypot(r1 - r0, b.roof - b.belt) + .05, .08), c: paint, paint: 1 }) }
    // paragolpes, parrilla, espejos, patentes, manijas
    P.push({ geo: BOX, m: mx(0, b.y0 + .14, h + .03, 0, 0, 0, W - .05, .2, .12), c: 0x1a1a1e }, { geo: BOX, m: mx(0, b.y0 + .14, -h - .03, 0, 0, 0, W - .05, .2, .12), c: 0x1a1a1e });
    P.push({ geo: BOX, m: mx(0, b.nose - .25, h + .01, 0, 0, 0, W * .42, .16, .05), c: 0x0c0c0e }, { geo: BOX, m: mx(0, b.y0 + .26, h + .1, 0, 0, 0, .42, .12, .02), c: 0xf0f0f0 }, { geo: BOX, m: mx(0, b.tail - .35, -h - .03, 0, 0, 0, .42, .12, .02), c: 0xf0f0f0 });
    for (const sx of [-1, 1]) { P.push({ geo: BOX, m: mx(sx * (W / 2 + .06), b.belt + .05, f0 - .15, 0, 0, 0, .14, .1, .18), c: paint, paint: 1 }); P.push({ geo: BOX, m: mx(sx * (W / 2 - .02), b.belt - .2, 0, 0, 0, 0, .04, .04, .2), c: 0x2a2a2a }) }
    if (b.spoiler) { P.push({ geo: BOX, m: mx(0, b.tail + .28, -h + .25, 0, 0, 0, W - .1, .06, .4), c: 0x111114 }); for (const sx of [-1, 1]) P.push({ geo: BOX, m: mx(sx * .6, b.tail + .14, -h + .3, 0, 0, 0, .06, .26, .08), c: 0x111114 }) }
    if (b.scoop) P.push({ geo: BOX, m: mx(0, b.nose + .12, h - 1, -.06, 0, 0, .55, .14, .7), c: 0x111114 });
    if (b.wide) for (const sx of [-1, 1]) P.push({ geo: BOX, m: mx(sx * (W / 2 - .02), b.y0 + .32, -h + 1.05, 0, 0, 0, .1, .22, .7), c: 0x0c0c0e });
    if (b.bed) { const bl = h - .4 + r0 + .1; for (const sx of [-1, 1]) P.push({ geo: BOX, m: mx(sx * (W / 2 - .06), b.belt + .14, (-h + r0) / 2 - .05, 0, 0, 0, .1, .3, bl), c: paint, paint: 1 }); P.push({ geo: BOX, m: mx(0, b.belt + .14, -h + .1, 0, 0, 0, W - .1, .3, .1), c: paint, paint: 1 }, { geo: BOX, m: mx(0, b.belt - .02, (-h + r0) / 2, 0, 0, 0, W - .3, .04, bl - .1), c: 0x1a1a1a }) }
    if (b.taxi) P.push({ geo: BOX, m: mx(0, b.roof + .16, (r1 + f1) / 2, 0, 0, 0, .7, .2, .3), c: 0xffe070 });
    return P }
  function lightParts(type) { const b = BODY[type], h = b.L / 2, W = b.W, P = [];
    for (const sx of [-1, 1]) { P.push({ geo: BOX, m: mx(sx * (W / 2 - .3), b.nose - .1, h - .02, 0, 0, 0, .38, .14, .1), c: 0xfff6dc }); P.push({ geo: BOX, m: mx(sx * (W / 2 - .28), b.tail - .14, -h - .02, 0, 0, 0, .42, .13, .1), c: 0xff2020 }) }
    P.push({ geo: BOX, m: mx(0, b.tail - .14, -h - .02, 0, 0, 0, W * .35, .04, .08), c: 0xaa1010 }); return P }
  const TIRE = (() => { const g = new T.CylinderGeometry(.36, .36, .27, 16); g.rotateZ(Math.PI / 2); return g })(), RIM = (() => { const g = new T.CylinderGeometry(.23, .23, .285, 10); g.rotateZ(Math.PI / 2); return g })(), HUB = (() => { const g = new T.CylinderGeometry(.07, .07, .3, 6); g.rotateZ(Math.PI / 2); return g })();
  const SPOKE = new T.BoxGeometry(.29, .045, .4);
  let wheelGeo = {};
  const wheelFor = rimC => wheelGeo[rimC] || (wheelGeo[rimC] = M.merge([{ geo: TIRE, c: 0x141414 }, { geo: RIM, c: rimC }, { geo: HUB, c: 0x555555 }, { geo: SPOKE, m: mx(0, 0, 0, 0, 0, 0), c: rimC }, { geo: SPOKE, m: mx(0, 0, 0, Math.PI / 2, 0, 0), c: rimC }]));
  const vc = new T.MeshLambertMaterial({ vertexColors: true }), vcb = new T.MeshBasicMaterial({ vertexColors: true });
  M.shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.7)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c) })();
  const shadowM = new T.MeshBasicMaterial({ map: M.shadowTex, transparent: true, depthWrite: false });
  // auto completo: cuerpo (1 malla) + luces (1) + 4 ruedas
  M.car = (type, paint, o = {}) => { const b = BODY[type], g = new T.Group(), parts = partsFor(type, paint); const geo = M.merge(parts), body = new T.Mesh(geo, o.mat || vc); g.add(body);
    const lights = new T.Mesh(M.merge(lightParts(type)), vcb); g.add(lights);
    const sh = new T.Mesh(new T.PlaneGeometry(b.W + .9, b.L + .9), shadowM); sh.rotation.x = -Math.PI / 2; sh.position.y = .04; g.add(sh);
    const wheels = [], wg = wheelFor(o.rim != null ? o.rim : 0xb8bcc4), wz = b.L / 2 - (type === 'van' ? .85 : .78);
    for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const pivot = new T.Group(); pivot.position.set(sx * (b.W / 2 - .12), .36, sz * wz); const w = new T.Mesh(wg, vc); if (sx < 0) w.rotation.y = Math.PI; pivot.add(w); g.add(pivot); wheels.push({ pivot, w }) }
    if (o.police) { const bar = new T.Group(), r = new T.Mesh(new T.BoxGeometry(.5, .16, .28), new T.MeshBasicMaterial({ color: 0xff2020 })), bl = new T.Mesh(new T.BoxGeometry(.5, .16, .28), new T.MeshBasicMaterial({ color: 0x2050ff })); r.position.x = -.3; bl.position.x = .3; bar.add(r, bl); bar.position.set(0, b.roof + .13, (b.cab[1] + b.cab[2]) / 2); g.add(bar); g.userData.siren = [r, bl] }
    // colores de pintura: para repintar sin rehacer el auto
    const paintIdx = parts.filter(p => p.paint).map(p => [p.start, p.count]);
    g.userData = Object.assign(g.userData, { wheels, body, lights, type, paintIdx, setPaint: c => { const col = new T.Color(c), a = geo.attributes.color; for (const [s, n] of paintIdx) for (let i = s; i < s + n; i++) a.setXYZ(i, col.r, col.g, col.b); a.needsUpdate = true } });
    return g };
  // muchos autos quietos en UNA sola malla (estacionados)
  M.parkedMesh = list => { const parts = []; for (const p of list) { const m = mx(p.x, 0, p.z, 0, p.h, 0); for (const q of partsFor(p.type, p.c)) parts.push({ geo: q.geo, m: q.m ? m.clone().multiply(q.m) : m, c: q.c }); for (const q of lightParts(p.type)) parts.push({ geo: q.geo, m: m.clone().multiply(q.m), c: q.c === 0xfff6dc ? 0xc8c0a8 : 0x7a1010 });
      const b = BODY[p.type], wz = b.L / 2 - .78; for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { parts.push({ geo: TIRE, m: m.clone().multiply(mx(sx * (b.W / 2 - .12), .36, sz * wz)), c: 0x141414 }); parts.push({ geo: RIM, m: m.clone().multiply(mx(sx * (b.W / 2 - .12), .36, sz * wz)), c: 0x9a9ea6 }) } }
    return new T.Mesh(M.merge(parts), vc) };
})();
