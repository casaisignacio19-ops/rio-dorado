// Asfalto Rider — juego de motos en primera persona (estilo Traffic Rider) + evento Sakura.
'use strict';
(() => {
const T = THREE, $ = id => document.getElementById(id);
const Q = new URLSearchParams(location.search), BOT = Q.has('bot');
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const fmt = n => Math.round(n).toLocaleString('es-AR');

// ---------- Guardado ----------
const KEY = 'asfalto-rider-v1';
const save = { best: 0, coins: 0, owned: [0], bike: 0, tilt: 0, auto: 1, snd: 1, map: 'sakura', tod: 'tarde', night: 0, hint: 1 };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')) } catch (e) {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)) } catch (e) {} };

const BN = ['Scoot 50', 'Urbana 110', 'R-125', 'Street 150', 'Duke 200', 'R-250', 'Naked 300', 'Falcon 400', 'Sprint 500', 'Falcon 600', 'Corsa 650', 'Storm 750', 'Viper 800', 'Blade 900', 'Viper 1000', 'Thunder 1100', 'Raptor 1200', 'Ghost 1300', 'Titan 1400', 'Hyper X', 'Hyper XR', 'Phantom S', 'Apex GT', 'Omega Z'];
const BC = [['#c9cdd3', '#2a6ad8'], ['#e8e6e0', '#d6262b'], ['#d6262b', '#ffffff'], ['#1b1c20', '#ffb400'], ['#ff7a00', '#1b1c20'], ['#202226', '#d6262b'], ['#3a7d2c', '#1b1c20'], ['#123a8c', '#ffffff'], ['#f2f2f0', '#123a8c'], ['#2a6ad8', '#ffffff'], ['#7a1fa2', '#ffffff'], ['#0e0f11', '#ff3b30'], ['#ffcc00', '#111111'], ['#5b6168', '#ff7a00'], ['#0e0f11', '#3ce07f'], ['#a00d18', '#111111'], ['#2a2d33', '#00d0ff'], ['#e9e9e7', '#111111'], ['#14315e', '#ffcc00'], ['#e9e9e7', '#ff8a00'], ['#111111', '#ff2d7a'], ['#2b2b2b', '#c9a227'], ['#006d77', '#ffffff'], ['#0b0b0c', '#ff3b30']];
const BD = ['Para arrancar', 'Para el barrio', 'Primera deportiva', 'Ágil y liviana', 'Pica rápido', 'Clásica de pista', 'Naked filosa', 'Media cilindrada', 'Muy equilibrada', 'Rápida de verdad', 'Torque bestial', 'Para combos largos', 'Nerviosa', 'Pista pura', 'Superbike', 'Pura potencia', 'Depredadora', 'Silenciosa y letal', 'Un tanque veloz', 'Un misil con ruedas', 'Edición de carrera', 'Prototipo', 'Gran turismo extremo', 'La final'];
const BIKES = BN.map((n, i) => ({ n, price: i ? Math.round(500 * Math.pow(1.31, i) / 100) * 100 : 0, top: Math.round(120 + i * 10.5), acc: +(4 + i * .3).toFixed(1), col: BC[i][0], acc2: BC[i][1], d: BD[i] }));
if (save.v !== 2) { save.v = 2; save.owned = [0]; save.bike = 0; save.coins += 3000 }

const MAPS = {
  sakura: {
    n: 'Sakura', d: 'Evento: cerezos en flor', ev: 1, thumb: 'linear-gradient(#f9b9d2,#ffd9e6 55%,#7aa85a 56%,#5d8a43)',
    hor: [1, .84, .88], zen: [.86, .58, .76], cd: [.93, .66, .79], cl: [1, .93, .95], sc: [1, .9, .92], cov: .42,
    sun: [-.25, .16, -1], fogN: 40, fogF: 620, grass: ['#6f9a4a', '#5d8a3f', '#f3a9c8'], hemi: [0xffe6f0, 0x5d7a45, .95], dirc: [0xffe2ea, 1.25],
    trees: 'sakura', turbines: 0, torii: 1, petals: 1,
    tods: { dia: { hor: [.97, .9, .94], zen: [.55, .72, .95], cd: [.95, .9, .95], cl: [1, 1, 1], sc: [1, .97, .95], cov: .52, sun: [-.3, .7, -.6], hemi: [0xfff0f6, 0x5d7a45, 1.05], dirc: [0xffffff, 1.5] },
      noche: { hor: [.36, .22, .4], zen: [.07, .05, .15], cd: [.2, .12, .22], cl: [.55, .38, .55], sc: [1, .86, .96], cov: .5, sun: [.3, .3, -1], hemi: [0x6a4a78, 0x15121a, .55], dirc: [0xffc0e0, .35], night: 1 } },
    paints: ['#ffffff', '#f4c6d7', '#a8d5e8', '#f2f0e6', '#2a2c30', '#e66b8e', '#b5c7a1', '#c9cdd3']
  },
  autopista: {
    n: 'Autopista', d: 'Atardecer nublado', thumb: 'linear-gradient(#4a5160,#c8b79a 55%,#3f4a2c 56%,#2f3a22)',
    hor: [.8, .72, .6], zen: [.27, .31, .39], cd: [.17, .17, .19], cl: [.7, .62, .52], sc: [1, .86, .62], cov: .36,
    sun: [-.15, .1, -1], fogN: 40, fogF: 640, grass: ['#3e4a2b', '#4a5634', '#2f3922'], hemi: [0xc9d2e0, 0x3a3a2a, .55], dirc: [0xffd9a8, 1.1],
    trees: 'pine', turbines: 1, torii: 0, petals: 0,
    tods: { dia: { hor: [.8, .85, .9], zen: [.32, .52, .82], cd: [.74, .76, .8], cl: [1, 1, 1], sc: [1, .98, .92], cov: .5, sun: [-.3, .7, -.6], hemi: [0xdfe9ff, 0x4a5a3a, 1.0], dirc: [0xffffff, 1.6] },
      noche: { hor: [.13, .15, .21], zen: [.02, .03, .07], cd: [.05, .06, .09], cl: [.17, .19, .26], sc: [.75, .8, 1], cov: .45, sun: [.3, .35, -1], hemi: [0x37425e, 0x0d0f12, .4], dirc: [0x8ea2d0, .25], night: 1 } },
    paints: ['#c9cdd3', '#b3121b', '#123a80', '#17191c', '#f1f1ef', '#5a5e66', '#2d6b45', '#7a1616']
  }
};

// ---------- Render ----------
const cv = $('c');
const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: BOT });
R.setPixelRatio(Math.min(devicePixelRatio, 1.6));
R.outputEncoding = T.sRGBEncoding;
const S = new T.Scene();
S.fog = new T.Fog(0xffffff, 40, 600);
const cam = new T.PerspectiveCamera(56, 1, .05, 2500);
S.add(cam);
const lin = a => new T.Color().setRGB(a[0], a[1], a[2]).convertSRGBToLinear();

// Cielo con nubes (shader)
const skyU = {};
['hor', 'zen', 'cd', 'cl', 'sc', 'sd'].forEach(k => skyU[k] = { value: new T.Vector3() });
skyU.cov = { value: .4 }; skyU.t = { value: 0 }; skyU.ns = { value: 0 };
const skyMat = new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: `uniform vec3 hor,zen,cd,cl,sc,sd;uniform float cov,t,ns;varying vec3 vD;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.07+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec3 d=normalize(vD);float y=d.y;float s=max(dot(d,normalize(sd)),0.);
vec3 col=mix(hor,zen,pow(clamp(y,0.,1.),.5));col+=sc*pow(s,6.)*.3;
if(y>0.){vec2 uv=d.xz/(y+.12);float c=fbm(uv*.7+vec2(t*.006,t*.003));
float m=smoothstep(cov,cov+.32,c)*smoothstep(0.,.13,y);
vec3 cc=mix(cd,cl,clamp(pow(s,3.)*.85+.2*(1.-c),0.,1.));
col=mix(col,cc,m*.93);col+=sc*pow(s,28.)*(1.-m*.8)*.85;}
col+=sc*pow(s,700.)*2.;
if(ns>0.&&y>0.){vec3 q=floor(d*420.);float st=step(.9975,fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5));col+=vec3(st)*ns*smoothstep(0.,.25,y)*(1.-smoothstep(cov,cov+.3,fbm(d.xz/(y+.12)*.7)));}
if(y<0.)col=hor*mix(1.,.9,clamp(-y*3.,0.,1.));
gl_FragColor=vec4(col,1.);}`
});
const sky = new T.Mesh(new T.SphereGeometry(1000, 32, 16), skyMat);
sky.renderOrder = -1; sky.frustumCulled = false; S.add(sky);
const pm = new T.PMREMGenerator(R);
const envScene = new T.Scene();
const envGeo = new T.SphereGeometry(50, 32, 16), envMesh = new T.Mesh(envGeo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false }));
envScene.add(envMesh);
function envColors(mp) { // degradé simple del cielo para los reflejos
  const p = envGeo.attributes.position, col = [], sd = new T.Vector3(...mp.sun).normalize(), d = new T.Vector3();
  for (let i = 0; i < p.count; i++) { d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const y = d.y, s = Math.max(0, d.dot(sd));
    let c = y < 0 ? mp.grass ? [.18, .18, .17] : [.2, .2, .2] : mp.hor.map((h, k) => h + (mp.zen[k] - h) * Math.sqrt(y));
    c = c.map((v, k) => Math.min(1.6, v + mp.sc[k] * Math.pow(s, 8) * .8));
    const l = lin(c); col.push(l.r, l.g, l.b) }
  envGeo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
}

const hemi = new T.HemisphereLight(0xffffff, 0x444444, .8); S.add(hemi);
const sun = new T.DirectionalLight(0xffffff, 1.2); S.add(sun); S.add(sun.target);
const headL = new T.SpotLight(0xfff0d8, 0, 120, .42, .55, 1.2); headL.position.set(0, -.2, -.6); cam.add(headL); const headT = new T.Object3D(); headT.position.set(0, -2.2, -30); cam.add(headT); headL.target = headT;

// Texturas dibujadas
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy();
  if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping } return t;
}
function speckle(g, w, h, n, cols, smin, smax) { for (let i = 0; i < n; i++) { g.fillStyle = pick(cols); const s = rnd(smin, smax); g.fillRect(Math.random() * w, Math.random() * h, s, s) } }

// Ruta: 16 m de ancho, 32 m de largo por repetición
const roadTex = canvasTex(512, 1024, (g, w, h) => {
  g.fillStyle = '#3b3c3f'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 26000, ['#34353890', '#45464a90', '#2e2f3190', '#50515590'], 1, 3);
  for (let i = 0; i < 6; i++) { g.fillStyle = '#00000018'; g.fillRect(rnd(60, 450), 0, rnd(30, 70), h) } // marcas de neumáticos
  const m = w / 16, line = (x, y0, y1, c, lw) => { g.fillStyle = c; g.fillRect(x * m - lw * m / 2, y0, lw * m, y1 - y0) };
  line(1, 0, h, '#e9e9e4', .16); line(15, 0, h, '#e9e9e4', .16);
  line(7.86, 0, h, '#e7b416', .13); line(8.14, 0, h, '#e7b416', .13);
  for (let k = 0; k < 4; k++) { const y = k * h / 4; line(4.5, y, y + h / 4 * .4, '#e9e9e4', .14); line(11.5, y, y + h / 4 * .4, '#e9e9e4', .14) }
  g.fillStyle = '#2c2d30'; g.fillRect(0, 0, m * .55, h); g.fillRect(w - m * .55, 0, m * .55, h);
}, 1);
const road = new T.Mesh(new T.PlaneGeometry(16, 1400), new T.MeshStandardMaterial({ map: roadTex, roughness: .9, metalness: 0 }));
road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -650); roadTex.repeat.set(1, 1400 / 32); S.add(road);

let grassTex;
const groundMat = new T.MeshStandardMaterial({ roughness: 1 });
const ground = new T.Mesh(new T.PlaneGeometry(1600, 1600), groundMat);
ground.rotation.x = -Math.PI / 2; ground.position.set(0, -.03, -700); S.add(ground);

// Guardarraíl
const railMat = new T.MeshStandardMaterial({ color: 0xb9bcc0, metalness: .85, roughness: .35 });
[-8.3, 8.3].forEach(x => { const r = new T.Mesh(new T.BoxGeometry(.06, .32, 1400), railMat); r.position.set(x, .62, -650); S.add(r) });

// Grupos que se repiten (se mueven con la distancia)
const rep = [];
function addRep(P, items, geo, mat, copies, colors) {
  const im = new T.InstancedMesh(geo, mat, items.length * copies), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  let i = 0;
  for (let k = 0; k < copies; k++) items.forEach(it => {
    e.set(it.rx || 0, it.r || 0, 0); q.setFromEuler(e);
    m.compose(new T.Vector3(it.x, it.y || 0, it.z - k * P), q, new T.Vector3(it.sx || it.s, it.sy || it.s, it.sz || it.s));
    im.setMatrixAt(i, m); if (colors) im.setColorAt(i, it.c); i++;
  });
  im.frustumCulled = false;
  const g = new T.Group(); g.add(im); g.userData.P = P; S.add(g); rep.push(g); return im;
}
function mergeGeos(list) { // [{geo, m4}] -> una geometría
  let n = 0; const gs = list.map(o => { const g = (o.geo.index ? o.geo.toNonIndexed() : o.geo.clone()); if (o.m) g.applyMatrix4(o.m); n += g.attributes.position.count; return g });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let k = 0;
  gs.forEach(g => { pos.set(g.attributes.position.array, k * 3); nor.set(g.attributes.normal.array, k * 3); k += g.attributes.position.count });
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); return out;
}
const M4 = (x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, rz)), new T.Vector3(sx, sy, sz));

// Postes del guardarraíl
{ const it = []; for (let z = 0; z > -40; z -= 4) [-8.38, 8.38].forEach(x => it.push({ x, y: .4, z, s: 1 }));
  addRep(40, it, new T.BoxGeometry(.1, .8, .1), new T.MeshStandardMaterial({ color: 0x8d9095, metalness: .6, roughness: .5 }), 17) }

// Decoración por mapa
let decor = [], petals = null;
function clearDecor() { decor.forEach(g => { S.remove(g); const i = rep.indexOf(g); if (i >= 0) rep.splice(i, 1) }); decor = [] }
function track(fn) { const n = rep.length; fn(); decor.push(...rep.slice(n)) }

const trunkGeo = mergeGeos([{ geo: new T.CylinderGeometry(.12, .2, 1, 6), m: M4(0, .5, 0) }]);
const pineGeo = mergeGeos([0, 1, 2].map(i => ({ geo: new T.ConeGeometry(1.5 - i * .38, 2.2, 8), m: M4(0, 1.2 + i * 1.25, 0) })));
const blobGeo = mergeGeos([{ geo: new T.IcosahedronGeometry(1, 1), m: M4(0, 0, 0) }, { geo: new T.IcosahedronGeometry(.75, 1), m: M4(.8, -.15, .2) }, { geo: new T.IcosahedronGeometry(.7, 1), m: M4(-.75, -.1, -.3) }, { geo: new T.IcosahedronGeometry(.6, 1), m: M4(.1, .45, -.6) }]);

function scatterSide(P, n, xmin, xmax) { const it = []; for (let i = 0; i < n; i++) { const s = Math.random() < .5 ? -1 : 1; it.push({ x: s * rnd(xmin, xmax), z: -Math.random() * P, s: rnd(.8, 1.4), r: rnd(0, 6) }) } return it }

function buildDecor(mp) {
  clearDecor();
  track(() => {
    const trunkMat = new T.MeshStandardMaterial({ color: mp.trees === 'sakura' ? 0x4a3530 : 0x3b2c20, roughness: .9 });
    const near = scatterSide(160, 34, 11, 40), far = scatterSide(160, 60, 40, 160);
    const all = near.concat(far);
    if (mp.trees === 'pine') {
      const pm2 = new T.MeshStandardMaterial({ color: 0x24361f, roughness: .9 });
      addRep(160, all.map(o => ({ ...o, sx: o.s, sy: o.s * 2.4, sz: o.s })), trunkGeo, trunkMat, 5);
      addRep(160, all.map(o => ({ ...o, y: o.s * 1.5, s: o.s * 1.3 })), pineGeo, pm2, 5);
      const round = scatterSide(160, 18, 12, 60);
      addRep(160, round.map(o => ({ ...o, sx: o.s, sy: o.s * 3, sz: o.s })), trunkGeo, trunkMat, 5);
      addRep(160, round.map(o => ({ ...o, y: o.s * 3.6, s: o.s * 2 })), blobGeo, new T.MeshStandardMaterial({ color: 0x33452a, roughness: .95, flatShading: true }), 5);
    } else {
      const pinks = ['#f7b6cf', '#f4a3c4', '#fbc9dc', '#f19dbf', '#fde0ea'].map(c => new T.Color(c).convertSRGBToLinear());
      addRep(160, all.map(o => ({ ...o, sx: o.s * 1.2, sy: o.s * 3.2, sz: o.s * 1.2 })), trunkGeo, trunkMat, 5);
      const cm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .85, flatShading: true, emissive: 0x3a0f1e, emissiveIntensity: .25 });
      addRep(160, all.map(o => ({ ...o, y: o.s * 4, s: o.s * 2.6, c: pick(pinks) })), blobGeo, cm, 5, true);
      // pétalos en el pasto al lado de la ruta
      const pp = []; for (let i = 0; i < 120; i++) { const s = Math.random() < .5 ? -1 : 1; pp.push({ x: s * rnd(8.8, 22), y: .02, z: -Math.random() * 160, s: rnd(.6, 1.6), r: rnd(0, 6), rx: -Math.PI / 2 }) }
      addRep(160, pp, new T.CircleGeometry(.5, 7), new T.MeshStandardMaterial({ color: 0xf6b3cd, roughness: 1 }), 5);
    }
    // arbustos bajos
    const bush = []; for (let i = 0; i < 40; i++) { const s = Math.random() < .5 ? -1 : 1; bush.push({ x: s * rnd(9, 16), y: .2, z: -Math.random() * 120, s: rnd(.4, .9), r: rnd(0, 6) }) }
    addRep(120, bush, blobGeo, new T.MeshStandardMaterial({ color: mp.trees === 'pine' ? 0x2c3b22 : 0x4f7a37, roughness: 1, flatShading: true }), 6);

    if (mp.turbines) {
      const tw = [], P = 420;
      for (let i = 0; i < 9; i++) { const s = i % 2 ? -1 : 1; tw.push({ x: s * rnd(70, 300), z: -rnd(0, P), s: rnd(.8, 1.15) }) }
      const tm = new T.MeshStandardMaterial({ color: 0x9a9ea6, roughness: .6, metalness: .2 });
      addRep(P, tw.map(o => ({ ...o, y: 0 })), mergeGeos([{ geo: new T.CylinderGeometry(.9, 1.8, 60, 10), m: M4(0, 30, 0) }, { geo: new T.BoxGeometry(2.4, 2.4, 6), m: M4(0, 60, 1) }]), tm, 2);
      const blades = mergeGeos([0, 1, 2].map(k => ({ geo: new T.BoxGeometry(1.1, 24, .3), m: new T.Matrix4().makeRotationZ(k * Math.PI * 2 / 3).multiply(M4(0, 12, 0)) })));
      const im = new T.InstancedMesh(blades, tm, tw.length * 2); im.frustumCulled = false;
      const g = new T.Group(); g.add(im); g.userData.P = P; S.add(g); rep.push(g);
      g.userData.spin = { im, tw, P, a: 0 };
    }
    if (mp.torii) {
      const P = 360, red = new T.MeshStandardMaterial({ color: 0xc8202a, roughness: .55 }), blk = new T.MeshStandardMaterial({ color: 0x1b1717, roughness: .6 });
      const gate = mergeGeos([{ geo: new T.CylinderGeometry(.38, .45, 10, 12), m: M4(-9.6, 5, 0) }, { geo: new T.CylinderGeometry(.38, .45, 10, 12), m: M4(9.6, 5, 0) }, { geo: new T.BoxGeometry(22, .7, .9), m: M4(0, 8.4, 0) }]);
      const top = mergeGeos([{ geo: new T.BoxGeometry(25, .8, 1.3), m: M4(0, 10.1, 0) }]);
      addRep(P, [{ x: 0, z: -120, s: 1 }], gate, red, 2); addRep(P, [{ x: 0, z: -120, s: 1 }], top, blk, 2);
      // linternas de piedra
      const ln = []; for (let z = 0; z > -P; z -= 45) ln.push({ x: -9.6, z, s: 1 }, { x: 9.6, z: z - 22, s: 1 });
      addRep(P, ln, mergeGeos([{ geo: new T.BoxGeometry(.5, 1.1, .5), m: M4(0, .55, 0) }, { geo: new T.BoxGeometry(.8, .5, .8), m: M4(0, 1.35, 0) }, { geo: new T.ConeGeometry(.75, .5, 4), m: M4(0, 1.85, 0, 1, 1, 1, Math.PI / 4) }]), new T.MeshStandardMaterial({ color: 0xa7a39a, roughness: .9 }), 2);
    }
    // montañas lejanas
    const mg = new T.Group(); const mm = new T.MeshBasicMaterial({ color: lin(mp.hor.map(v => v * .82)), fog: false });
    for (let i = 0; i < 26; i++) { const a = -Math.PI * .95 + i / 25 * Math.PI * .9 * 2.1; const r = rnd(900, 980), h = rnd(40, 110);
      const c = new T.Mesh(new T.ConeGeometry(rnd(120, 220), h, 5), mm); c.position.set(Math.sin(a) * r, h / 2 - 8, -Math.abs(Math.cos(a)) * r - 100); mg.add(c) }
    S.add(mg); decor.push(mg);
  });
  if (petals) { S.remove(petals); petals = null }
  if (mp.petals) makePetals();
}

// Pétalos que caen (partículas)
function makePetals() {
  const n = 520, pos = new Float32Array(n * 3), vel = [];
  for (let i = 0; i < n; i++) { pos[i * 3] = rnd(-26, 26); pos[i * 3 + 1] = rnd(-1.2, 12); pos[i * 3 + 2] = rnd(-90, 4); vel.push([rnd(-.6, .6), rnd(.6, 1.4), rnd(0, 6)]) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const tex = canvasTex(64, 64, (c) => { c.translate(32, 32); c.rotate(.5); c.fillStyle = '#ffc4da'; c.beginPath(); c.ellipse(0, 0, 27, 16, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff0f5'; c.beginPath(); c.ellipse(-5, -3, 12, 6, 0, 0, Math.PI * 2); c.fill() });
  petals = new T.Points(g, new T.PointsMaterial({ map: tex, size: .3, transparent: true, alphaTest: .4, depthWrite: false, fog: false }));
  petals.userData.vel = vel; petals.frustumCulled = false; S.add(petals);
}
function updPetals(dt, v) {
  if (!petals) return; const p = petals.geometry.attributes.position.array, V = petals.userData.vel, t = clock;
  for (let i = 0; i < V.length; i++) {
    const k = i * 3, w = V[i];
    p[k] += (w[0] + Math.sin(t * 1.3 + w[2]) * .8) * dt; p[k + 1] -= w[1] * dt; p[k + 2] += (v * .92 + 1) * dt;
    if (p[k + 1] < -1.2 || p[k + 2] > 6) { p[k] = rnd(-26, 26) + px; p[k + 1] = rnd(2, 12); p[k + 2] = rnd(-110, -20) }
  }
  petals.geometry.attributes.position.needsUpdate = true;
}

// ---------- Vehículos del tráfico ----------
const VM = {
  glass: new T.MeshStandardMaterial({ color: 0x0b1015, metalness: .9, roughness: .06 }),
  trim: new T.MeshStandardMaterial({ color: 0x121314, roughness: .6 }),
  tire: new T.MeshStandardMaterial({ color: 0x141414, roughness: .92 }),
  rim: new T.MeshStandardMaterial({ color: 0xb8bcc2, metalness: 1, roughness: .25 }),
  head: new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1d0, emissiveIntensity: 1.4 }),
  tail: new T.MeshStandardMaterial({ color: 0x550000, emissive: 0xff1a14, emissiveIntensity: 1.2 }),
  plate: new T.MeshStandardMaterial({ color: 0xf0f0f0, roughness: .5 }),
  box: new T.MeshStandardMaterial({ color: 0xe9e9e4, roughness: .55 }),
  red: new T.MeshStandardMaterial({ color: 0xc4161c, roughness: .5 }),
  shadow: new T.MeshBasicMaterial({ transparent: true, depthWrite: false })
};
VM.shadow.map = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 6, 32, 32, 32); r.addColorStop(0, '#000000b0'); r.addColorStop(1, '#00000000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64) });
const PAINT = new T.MeshStandardMaterial();
const paints = {};
const paintMat = c => paints[c] || (paints[c] = new T.MeshPhysicalMaterial({ color: new T.Color(c).convertSRGBToLinear(), metalness: .5, roughness: .3, clearcoat: 1, clearcoatRoughness: .08 }));

function ext(s, W, bv = .05) { const d = W - 2 * bv; const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 3, curveSegments: 16 }); g.translate(0, 0, -d / 2); return g }
function poly(p) { const s = new T.Shape(); s.moveTo(p[0][0], p[0][1]); p.slice(1).forEach(q => s.lineTo(q[0], q[1])); return s }
function bodyGeo(v) {
  const s = new T.Shape(), t = v.top, b = v.clear, Ra = v.r + .1, x0 = t[t.length - 1][0], x1 = t[0][0];
  s.moveTo(x0, b);
  [...v.wheels].sort((a, c) => a - c).forEach(w => { if (w - Ra < x0 || w + Ra > x1) return; s.lineTo(w - Ra, b); s.lineTo(w - Ra, v.r); s.absarc(w, v.r, Ra, Math.PI, 0, true); s.lineTo(w + Ra, b) });
  s.lineTo(x1, b); t.forEach(q => s.lineTo(q[0], q[1])); s.lineTo(x0, b); return ext(s, v.W);
}
const TYPES = [
  { n: 'sedan', w: 3, sp: [60, 100], W: 1.8, r: .33, clear: .2, wheels: [1.4, -1.38],
    top: [[2.28, .3], [2.34, .55], [2.22, .74], [1, .9], [-1.55, .95], [-2.22, .93], [-2.33, .7], [-2.3, .3]],
    cabin: [[1.05, .9], [.1, 1.38], [-.95, 1.4], [-1.62, .95]], roof: [-.98, .12, 1.35, 1.44], fl: [2.27, .66], rl: [-2.29, .82] },
  { n: 'hatch', w: 3, sp: [60, 105], W: 1.75, r: .31, clear: .19, wheels: [1.25, -1.22],
    top: [[1.98, .29], [2.04, .52], [1.92, .72], [.85, .9], [-1.6, .95], [-1.98, .95], [-2.03, .62], [-1.98, .29]],
    cabin: [[.9, .9], [0, 1.42], [-1.72, 1.44], [-1.96, .95]], roof: [-1.78, .05, 1.38, 1.48], fl: [1.98, .64], rl: [-2, .85] },
  { n: 'suv', w: 2, sp: [60, 95], W: 1.95, r: .4, clear: .28, wheels: [1.5, -1.45],
    top: [[2.38, .38], [2.43, .7], [2.32, .98], [1.2, 1.12], [-2.3, 1.15], [-2.42, .85], [-2.38, .38]],
    cabin: [[1.25, 1.12], [.5, 1.68], [-2.1, 1.72], [-2.3, 1.15]], roof: [-2.15, .55, 1.66, 1.77], fl: [2.37, .86], rl: [-2.36, 1],
    ex(g, add) { [-.78, .78].forEach(z => add(VM.trim, new T.BoxGeometry(2.5, .05, .06), -.8, 1.84, z)) } },
  { n: 'pickup', w: 2, sp: [55, 90], W: 1.95, r: .4, clear: .3, wheels: [1.75, -1.7],
    top: [[2.62, .4], [2.67, .72], [2.56, 1], [1.3, 1.14], [-.68, 1.16], [-.68, .92], [-2.6, .92], [-2.66, .7], [-2.62, .4]],
    cabin: [[1.35, 1.14], [.75, 1.7], [-.5, 1.72], [-.62, 1.16]], roof: [-.58, .8, 1.68, 1.78], fl: [2.62, .86], rl: [-2.66, 1.06],
    ex(g, add) { [-.93, .93].forEach(z => add(PAINT, new T.BoxGeometry(1.98, .32, .08), -1.64, 1.1, z)); add(PAINT, new T.BoxGeometry(.08, .32, 1.94), -2.62, 1.1, 0); add(VM.trim, new T.BoxGeometry(1.9, .02, 1.76), -1.64, .98, 0) } },
  { n: 'van', w: 1.5, sp: [55, 85], W: 1.95, r: .36, clear: .24, wheels: [1.62, -1.55],
    top: [[2.48, .36], [2.52, .72], [2.33, 1.05], [1.65, 1.22], [1, 2.25], [-2.42, 2.32], [-2.5, 2.2], [-2.5, .36]],
    cabin: [[1.74, 1.2], [1.19, 2.1], [.9, 2.1], [.9, 1.2]], noP: 1, fl: [2.47, .88], rl: [-2.52, 1.2],
    ex(g, add) { add(VM.glass, new T.BoxGeometry(.5, .6, 1.962), 1, 1.7, 0) } },
  { n: 'truck', w: 1.1, sp: [50, 75], W: 2.4, r: .5, clear: .45, wheels: [2.6, -1.8, -3], rb: 0, gk: 3,
    top: [[3.72, .5], [3.78, 1.1], [3.72, 2.55], [3.55, 2.85], [1.65, 2.9], [1.62, .5]], fl: [3.76, .95], rl: [-3.8, 1.2],
    ex(g, add) {
      add(VM.box, new T.BoxGeometry(5.4, 2.7, 2.44), -1.1, 2.3, 0); add(VM.red, new T.BoxGeometry(5.42, .22, 2.46), -1.1, 1.25, 0);
      add(VM.trim, new T.BoxGeometry(7, .3, 1.1), -.1, .7, 0); add(VM.trim, new T.BoxGeometry(.15, .22, 2.3), -3.78, .85, 0);
      add(VM.glass, new T.BoxGeometry(.04, .95, 2.06), 3.765, 2.05, 0, .04); add(VM.glass, new T.BoxGeometry(.9, .7, 2.42), 3.05, 2.1, 0);
      [-1, 1].forEach(s => { add(VM.trim, new T.BoxGeometry(.08, .5, .12), 3.45, 2.15, s * 1.38) }) } },
  { n: 'bus', w: .8, sp: [50, 75], W: 2.5, r: .5, clear: .38, wheels: [3.7, -2.9], rb: 1, gk: 2,
    top: [[5.7, .45], [5.76, 1.05], [5.7, 3.0], [5.5, 3.18], [-5.55, 3.18], [-5.75, 3.0], [-5.78, .45]], fl: [5.72, .85], rl: [-5.78, 1.0],
    ex(g, add) { add(VM.glass, new T.BoxGeometry(9.6, .95, 2.52), -.3, 2.2, 0); add(VM.glass, new T.BoxGeometry(.04, 1.4, 2.2), 5.74, 2.1, 0, .03); add(VM.red, new T.BoxGeometry(11.4, .18, 2.52), 0, 1.45, 0) } }
];
function template(v) {
  const parts = new Map(), W = v.W;
  const add = (mat, geo, x, y, z, rz = 0) => { if (!parts.has(mat)) parts.set(mat, []); parts.get(mat).push({ geo, m: M4(x, y, z, 1, 1, 1, 0, rz) }) };
  parts.set(PAINT, [{ geo: bodyGeo(v) }]);
  const t = v.top, x1 = t[0][0], x0 = t[t.length - 1][0];
  if (v.cabin) {
    add(VM.glass, ext(poly(v.cabin), W * .84, .03), 0, 0, 0);
    if (v.roof) { const [a, b, c, d] = v.roof; add(PAINT, ext(poly([[a, c], [b, c], [b, d], [a, d]]), W * .88, .04), 0, 0, 0) }
    if (!v.noP) {
      const k = v.cabin, zz = W * .42 + .015;
      const pil = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1];[-zz, zz].forEach(z => add(PAINT, new T.BoxGeometry(Math.hypot(dx, dy), .08, .07), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, Math.atan2(dy, dx))) };
      pil(k[0], k[1]); pil(k[2], k[3]);
      const bx = (k[1][0] + k[2][0]) / 2, y0 = Math.min(k[0][1], k[3][1]), y1 = v.roof ? v.roof[2] : k[1][1];
      [-zz, zz].forEach(z => add(PAINT, new T.BoxGeometry(.1, y1 - y0, .07), bx, (y0 + y1) / 2, z));
    }
    [-1, 1].forEach(s => add(PAINT, new T.BoxGeometry(.2, .11, .15), v.cabin[0][0] - .28, v.cabin[0][1] + .12, s * (W / 2 + .08)));
  }
  const gk = v.gk || 1;
  [-1, 1].forEach(s => { add(VM.head, new T.BoxGeometry(.08, .13, .4), v.fl[0] + .03, v.fl[1], s * (W / 2 - .32)); add(VM.tail, new T.BoxGeometry(.07, .14, .36), v.rl[0] - .03, v.rl[1], s * (W / 2 - .3)) });
  add(VM.trim, new T.BoxGeometry(.06, .16 * gk, W * .42), v.fl[0] + .03, v.fl[1] + (gk > 1 ? .25 : -.02), 0);
  add(VM.trim, new T.BoxGeometry(.16, .16, W * .97), x1 + .02, v.clear + .13, 0);
  if (v.rb !== 0) add(VM.trim, new T.BoxGeometry(.16, .16, W * .97), x0 - .02, v.clear + .13, 0);
  add(VM.plate, new T.BoxGeometry(.02, .13, .5), v.rl[0] - .05, v.rl[1] - .26, 0);
  v.ex && v.ex(null, add);
  v.wheels.forEach(x => [-1, 1].forEach(s => {
    const z = s * (W / 2 - .2);
    add(VM.tire, new T.CylinderGeometry(v.r, v.r, .26, 20).rotateX(Math.PI / 2), x, v.r, z);
    add(VM.rim, new T.CylinderGeometry(v.r * .62, v.r * .62, .28, 14).rotateX(Math.PI / 2), x, v.r, z);
  }));
  const out = [];
  for (const [mat, arr] of parts) out.push({ mat, geo: mergeGeos(arr) });
  const L = x1 - x0 + .1;
  return { parts: out, L, W, fl: v.fl, rl: v.rl, front: x1, rear: x0 };
}
const TPL = TYPES.map(template);
const glowTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#ffffffff'); r.addColorStop(.25, '#ffffff88'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64) });
const glowW = new T.SpriteMaterial({ map: glowTex, color: 0xfff2d8, blending: T.AdditiveBlending, depthWrite: false, transparent: true });
const glowR = new T.SpriteMaterial({ map: glowTex, color: 0xff3020, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: .8 });
const glowO = new T.SpriteMaterial({ map: glowTex, color: 0xffa020, blending: T.AdditiveBlending, depthWrite: false, transparent: true });

function makeCar(ti, col, oncoming) {
  const tp = TPL[ti], inner = new T.Group(), outer = new T.Group();
  if (tp.obj) inner.add(tp.obj.clone()); else tp.parts.forEach(p => inner.add(new T.Mesh(p.geo, p.mat === PAINT ? paintMat(col) : p.mat)));
  const sh = new T.Mesh(new T.PlaneGeometry(tp.L + 1, tp.W + .9), VM.shadow); sh.rotation.x = -Math.PI / 2; sh.position.set((tp.front + tp.rear) / 2, .03, 0); inner.add(sh);
  const W = tp.W, blink = [];
  [-1, 1].forEach(s => {
    const a = new T.Sprite(glowW); a.position.set(tp.fl[0] + .12, tp.fl[1], s * (W / 2 - .32)); a.scale.setScalar(oncoming ? 1.6 : .7); inner.add(a);
    const b = new T.Sprite(glowR); b.position.set(tp.rl[0] - .1, tp.rl[1], s * (W / 2 - .3)); b.scale.setScalar(.8); inner.add(b);
    const o = new T.Sprite(glowO); o.position.set(tp.rl[0] - .12, tp.rl[1] + .15, s * (W / 2 - .1)); o.scale.setScalar(.9); o.visible = false; inner.add(o); blink.push(o);
  });
  inner.rotation.y = oncoming ? -Math.PI / 2 : Math.PI / 2;
  inner.position.z = oncoming ? -(tp.front + tp.rear) / 2 : (tp.front + tp.rear) / 2;
  outer.add(inner); outer.userData = { L: tp.L, W, blink };
  return outer;
}

// ---------- Modelos 3D de verdad (.glb) ----------
const MODELS = window.MODELS = { bike: null };
function bakeNode(node) { node.updateMatrixWorld(true); const c = node.clone(true); node.matrixWorld.decompose(c.position, c.quaternion, c.scale); return c }
function norm(src, front, L) {
  const w = new T.Group(), inner = new T.Group(); inner.add(src); w.add(inner);
  inner.rotation.y = front === '+z' ? Math.PI / 2 : front === '-x' ? Math.PI : front === '-z' ? -Math.PI / 2 : 0;
  w.updateMatrixWorld(true); let b = new T.Box3().setFromObject(w), s = b.getSize(new T.Vector3());
  inner.scale.setScalar(L / s.x); w.updateMatrixWorld(true);
  b = new T.Box3().setFromObject(w); s = b.getSize(new T.Vector3()); const c = b.getCenter(new T.Vector3());
  inner.position.set(-c.x, -b.min.y, -c.z); w.updateMatrixWorld(true);
  return { w, L: s.x, W: s.z, H: s.y };
}
const WGEO = { tire: new T.CylinderGeometry(1, 1, 1, 22).rotateX(Math.PI / 2), rim: new T.CylinderGeometry(.62, .62, 1.04, 14).rotateX(Math.PI / 2) };
function addWheels(n) { // reemplaza las cajitas marcadoras por ruedas livianas
  const marks = []; n.w.traverse(o => { if (o.isMesh && /wheel/i.test(o.name)) marks.push(o) });
  marks.forEach(m => {
    const b = new T.Box3().setFromObject(m), s = b.getSize(new T.Vector3()), r = s.y / 2, tw = Math.min(.3, s.z * .14), y = (b.min.y + b.max.y) / 2;
    m.visible = false;
    [b.min.x + r, b.max.x - r].forEach(x => [b.min.z + tw / 2, b.max.z - tw / 2].forEach(z => {
      const t = new T.Mesh(WGEO.tire, VM.tire); t.position.set(x, y, z); t.scale.set(r, r, tw); n.w.add(t);
      const rm = new T.Mesh(WGEO.rim, VM.rim); rm.position.set(x, y, z); rm.scale.set(r, r, tw); n.w.add(rm);
    }));
  });
}
function modelTpl(n) { return { obj: n.w, L: n.L, W: n.W, front: n.L / 2, rear: -n.L / 2, fl: [n.L / 2 - .02, n.H * .42], rl: [-n.L / 2 + .02, n.H * .48] } }
function loadModels() {
  if (!T.GLTFLoader) return;
  const ld = new T.GLTFLoader(), get = f => new Promise(ok => ld.load(f, g => ok(g), undefined, () => ok(null)));
  Promise.all(['modelos/pack.glb', 'modelos/utilitario.glb', 'modelos/colectivo.glb', 'modelos/moto.glb'].map(get)).then(([pack, ute, bus, moto]) => {
    const nT = [], nP = [];
    const put = (n, w, sp) => { nT.push({ w, sp }); nP.push(modelTpl(n)) };
    if (pack) {
      const sc = pack.scene; sc.updateMatrixWorld(true);
      const fix = o => o.traverse(m => { if (m.isMesh && m.material) { m.material.side = T.FrontSide } });
      [['sedan_body', 4.5, 3, [60, 105]], ['pickup_body', 5.1, 2, [55, 95]], ['van_body_extra1', 5.6, .9, [55, 85]]].forEach(([nm, L, w, sp]) => {
        ['', '001', '002', '003', '004', '005', '006', '007'].forEach(sfx => { const node = sc.getObjectByName(nm + sfx); if (!node) return;
          const n = norm(bakeNode(node), '+z', L); addWheels(n); fix(n.w); put(n, w / 2, sp) });
      });
    }
    if (ute) { const n = norm(ute.scene, '+x', 5.4); put(n, 1.2, [55, 85]) }
    if (bus) { const n = norm(bus.scene, '-x', 10.5); put(n, .8, [50, 75]) }
    if (nT.length) { nT.push(TYPES[5]); nP.push(TPL[5]); TYPES.length = 0; TPL.length = 0; TYPES.push(...nT); TPL.push(...nP); wsum = TYPES.reduce((a, t) => a + t.w, 0) }
    if (moto) {
      MODELS.bike = moto.scene;
      MODELS.makeBike = b => {
        const n = norm(bakeNode(MODELS.bike), '+z', 2.35);
        n.w.traverse(o => { if (o.isMesh && o.material && /^main$/i.test(o.material.name)) { o.material = o.material.clone(); o.material.color.set(b.col).convertSRGBToLinear(); o.material.metalness = .5; o.material.roughness = .25 } });
        const shd = new T.Mesh(new T.PlaneGeometry(2.8, 1.2), VM.shadow); shd.rotation.x = -Math.PI / 2; shd.position.y = .005; n.w.add(shd);
        return n.w;
      };
      if (state === 'home' || state === 'garage') setShowBike(state === 'garage' ? gsel : save.bike);
    }
  });
}

// ---------- Cabina de la moto ----------
const cockpit = new T.Group(); cockpit.position.y = -.045; cam.add(cockpit);
let bikePaint, bikeAcc, needle, lcdTex, lcdCtx, bars;
const mirTex = canvasTex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9aa3ad'); gr.addColorStop(.45, '#c7c2b8'); gr.addColorStop(.5, '#4b4c4f'); gr.addColorStop(1, '#2a2b2e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#5a5c60'; g.beginPath(); g.moveTo(w * .35, h * .5); g.lineTo(w * .65, h * .5); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = '#00000066'; g.fillRect(0, 0, w, h) });
function buildCockpit(b) {
  while (cockpit.children.length) cockpit.remove(cockpit.children[0]);
  bikePaint = new T.MeshPhysicalMaterial({ color: new T.Color(b.col).convertSRGBToLinear(), metalness: .5, roughness: .28, clearcoat: 1, clearcoatRoughness: .06 });
  bikeAcc = new T.MeshPhysicalMaterial({ color: new T.Color(b.acc2).convertSRGBToLinear(), metalness: .4, roughness: .3, clearcoat: 1 });
  const blk = new T.MeshStandardMaterial({ color: 0x0b0b0c, roughness: .6, metalness: .2 });
  const rub = new T.MeshStandardMaterial({ color: 0x0e0e0f, roughness: .95 });
  const alu = new T.MeshStandardMaterial({ color: 0xa9adb3, metalness: .95, roughness: .3 });
  const gold = new T.MeshStandardMaterial({ color: 0xc9962c, metalness: 1, roughness: .3 });
  const glove = new T.MeshStandardMaterial({ color: 0x1c1d20, roughness: .8 });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, par = cockpit) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); par.add(m); return m };
  const sph = new T.SphereGeometry(1, 32, 16), half = new T.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  // tanque y carenado
  add(half, bikePaint, 0, -.37, -1.0, 0, 0, 0, .4, .1, .46);
  add(half, new T.MeshPhysicalMaterial({ color: 0x1a1d22, metalness: .2, roughness: .05, transparent: true, opacity: .6, clearcoat: 1 }), 0, -.31, -1.08, -.12, 0, 0, .27, .11, .27);
  add(new T.BoxGeometry(.025, .004, .42), bikeAcc, -.2, -.315, -1.0, 0, .3); add(new T.BoxGeometry(.025, .004, .42), bikeAcc, .2, -.315, -1.0, 0, -.3);
  // tablero
  const dash = new T.Group(); dash.position.set(0, -.245, -.68); dash.rotation.x = -.45; dash.scale.setScalar(.82); cockpit.add(dash);
  add(new T.BoxGeometry(.4, .25, .05), blk, 0, -.01, -.03, 0, 0, 0, 1, 1, 1, dash);
  add(new T.BoxGeometry(.42, .02, .09), blk, 0, .12, -.02, -.5, 0, 0, 1, 1, 1, dash);
  const dial = canvasTex(256, 256, (g) => {
    g.fillStyle = '#060607'; g.beginPath(); g.arc(128, 128, 127, 0, 7); g.fill();
    const A = i => Math.PI * .72 + i / 15 * Math.PI * 1.56;
    g.strokeStyle = '#d4231c'; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 108, A(13), A(15)); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 22px Arial';
    for (let i = 0; i <= 15; i++) { const a = A(i), red = i >= 13; g.strokeStyle = '#f2f2f2'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116); g.lineTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98); g.stroke();
      if (i < 15) { const b = A(i + .5); g.lineWidth = 2; g.beginPath(); g.moveTo(128 + Math.cos(b) * 116, 128 + Math.sin(b) * 116); g.lineTo(128 + Math.cos(b) * 106, 128 + Math.sin(b) * 106); g.stroke() }
      g.fillStyle = red ? '#ff4a3d' : '#f2f2f2'; g.fillText(i, 128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80) }
    g.font = 'bold 13px Arial'; g.fillStyle = '#ddd'; g.fillText('1000r/min', 128, 92);
  });
  add(new T.CircleGeometry(.085, 48), new T.MeshBasicMaterial({ map: dial }), -.02, .025, 0, 0, 0, 0, 1, 1, 1, dash);
  needle = new T.Group(); needle.position.set(-.02, .025, .003); dash.add(needle);
  add(new T.PlaneGeometry(.075, .006).translate(.032, 0, 0), new T.MeshBasicMaterial({ color: 0xf6f6f6 }), 0, 0, 0, 0, 0, 0, 1, 1, 1, needle);
  add(new T.CircleGeometry(.012, 20), new T.MeshBasicMaterial({ color: 0x222222 }), 0, 0, .001, 0, 0, 0, 1, 1, 1, needle);
  const lc = document.createElement('canvas'); lc.width = 256; lc.height = 150; lcdCtx = lc.getContext('2d');
  lcdTex = new T.CanvasTexture(lc); lcdTex.encoding = T.sRGBEncoding;
  add(new T.PlaneGeometry(.11, .064), new T.MeshBasicMaterial({ map: lcdTex }), .125, -.05, .002, 0, 0, 0, 1, 1, 1, dash);
  // manubrios (clip-ons) con puños, palancas y guantes
  bars = new T.Group(); bars.position.set(0, -.315, -.56); cockpit.add(bars);
  add(new T.BoxGeometry(.3, .025, .1), blk, 0, 0, 0, 0, 0, 0, 1, 1, 1, bars);
  [-1, 1].forEach(s => {
    add(new T.CylinderGeometry(.016, .016, .025, 16), gold, s * .1, .02, 0, 0, 0, 0, 1, 1, 1, bars);
    const arm = new T.Group(); arm.position.set(s * .1, -.01, .01); arm.rotation.set(0, s * .22, s * -.12); bars.add(arm);
    add(new T.CylinderGeometry(.013, .013, .26, 12).rotateZ(Math.PI / 2).translate(s * .13, 0, 0), alu, 0, 0, 0, 0, 0, 0, 1, 1, 1, arm);
    add(new T.CylinderGeometry(.021, .021, .13, 16).rotateZ(Math.PI / 2).translate(s * .32, 0, 0), rub, 0, 0, 0, 0, 0, 0, 1, 1, 1, arm);
    add(new T.BoxGeometry(.17, .01, .016).translate(s * .33, .0, -.05), alu, 0, 0, 0, 0, s * .12, 0, 1, 1, 1, arm);
    add(new T.BoxGeometry(.05, .03, .04).translate(s * .22, .01, 0), blk, 0, 0, 0, 0, 0, 0, 1, 1, 1, arm);
    // guante
    add(sph, glove, s * .31, .025, .01, 0, 0, 0, .065, .04, .055, arm);
    add(new T.BoxGeometry(.07, .015, .05).translate(s * .31, .06, 0), bikeAcc, 0, 0, 0, 0, 0, 0, 1, 1, 1, arm);
    // antebrazo
    const fa = new T.Mesh(new T.CylinderGeometry(.045, .06, .6, 14), glove); fa.position.set(s * .56, -.46, -.32); fa.rotation.set(1.0, 0, s * .55); cockpit.add(fa);
    // espejos grandes con reflejo (como Traffic Rider)
    const ms = new T.Shape(); ms.moveTo(0, 0); ms.lineTo(.3, .03); ms.quadraticCurveTo(.345, .0, .31, -.045); ms.lineTo(.03, -.075); ms.quadraticCurveTo(-.015, -.04, 0, 0);
    const hg = new T.ExtrudeGeometry(ms, { depth: .025, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2 });
    const hm = new T.Mesh(hg, new T.MeshStandardMaterial({ color: 0x141518, roughness: .45, metalness: .3, side: T.DoubleSide })); hm.position.set(s * .23, -.165, -1.0); hm.scale.set(s * 1.35, .95, 1); hm.rotation.set(0, -s * .2, s * .2); cockpit.add(hm);
    const gm = new T.Mesh(new T.ShapeGeometry(ms), new T.MeshBasicMaterial({ map: mirTex, side: T.DoubleSide })); gm.position.set(s * .23 + s * .02, -.167, -1.0 + .04); gm.scale.set(s * 1.22, .84, 1); gm.rotation.set(0, -s * .2, s * .2); cockpit.add(gm);
    add(new T.BoxGeometry(.012, .1, .012), blk, s * .19, -.2, -.98, 0, 0, s * .5);
  });
}
let lcdT = 0;
function drawLCD(kmh, gear) {
  const g = lcdCtx, d = new Date(); g.fillStyle = '#e8ebe6'; g.fillRect(0, 0, 256, 150);
  g.fillStyle = '#121412'; g.textAlign = 'left'; g.font = 'bold 18px Arial'; g.fillText('CLOCK', 150, 22); g.font = 'bold 22px Arial'; g.fillText(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), 180, 46);
  g.font = 'italic bold 78px Arial'; g.textAlign = 'right'; g.fillText(Math.round(kmh), 186, 108); g.font = 'bold 20px Arial'; g.textAlign = 'left'; g.fillText('km/h', 192, 106);
  g.font = 'bold 20px Arial'; g.fillText('TRIP B', 12, 140); g.font = 'bold 28px Arial'; g.textAlign = 'right'; g.fillText((dist / 1000).toFixed(1), 200, 142);
  g.fillText(gear, 244, 142); for (let i = 0; i < 6; i++) { g.fillRect(232, 58 + i * 8, 14, 5) }
  lcdTex.needsUpdate = true;
}

// ---------- Sonido ----------
let AC = null, eng = null, noise = null;
function audio() {
  if (AC || !save.snd) return;
  try { AC = new (window.AudioContext || window.webkitAudioContext)() } catch (e) { return }
  const out = AC.createGain(); out.gain.value = .9; out.connect(AC.destination);
  const g = AC.createGain(); g.gain.value = 0; g.connect(out);
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 5; f.frequency.value = 800; f.connect(g);
  const o1 = AC.createOscillator(); o1.type = 'sawtooth'; o1.connect(f);
  const o2 = AC.createOscillator(); o2.type = 'square'; const g2 = AC.createGain(); g2.gain.value = .4; o2.connect(g2); g2.connect(f);
  o1.start(); o2.start(); eng = { g, f, o1, o2, out };
  const b = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = b;
}
function sfx(type, k = 1) {
  if (!AC || !save.snd) return; const t = AC.currentTime;
  if (type === 'ding') { [0, 4, 7].forEach((st, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = 660 * Math.pow(2, (st + Math.min(k, 12)) / 12);
    g.gain.setValueAtTime(0, t + i * .05); g.gain.linearRampToValueAtTime(.12, t + i * .05 + .01); g.gain.exponentialRampToValueAtTime(.001, t + i * .05 + .25); o.connect(g); g.connect(eng.out); o.start(t + i * .05); o.stop(t + i * .05 + .3) }); return }
  if (type === 'horn') { [0, 1].forEach(i => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'square'; o.frequency.value = i ? 415 : 349; g.gain.setValueAtTime(.06, t); g.gain.setValueAtTime(.06, t + .35); g.gain.linearRampToValueAtTime(0, t + .4); o.connect(g); g.connect(eng.out); o.start(t); o.stop(t + .42) }); return }
  const s = AC.createBufferSource(); s.buffer = noise; const f = AC.createBiquadFilter(), g = AC.createGain();
  if (type === 'whoosh') { f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .7; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35 * k, t + .06); g.gain.exponentialRampToValueAtTime(.001, t + .45) }
  else { f.type = 'lowpass'; f.frequency.setValueAtTime(2500, t); f.frequency.exponentialRampToValueAtTime(120, t + 1.2); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.4) }
  s.connect(f); f.connect(g); g.connect(eng.out); s.start(t); s.stop(t + 1.5);
}

// ---------- Estado ----------
let map = MAPS[save.map] ? save.map : 'sakura', bike = BIKES[save.bike] || BIKES[0];
let state = 'menu', px = 1.75, lv = 0, v = 30, dist = 0, clock = 0, cars = [], nextSpawn = 0;
let score = 0, shownScore = 0, combo = 0, comboT = 0, bestCombo = 0, nearN = 0, hsT = 0, opT = 0, nitro = 0, kmMark = 1, bonusCoins = 0, wm = 0, wheelT = 0, wl = 0, wPts = 0, contN = 0, contT = 0, timeLeft = 60;
let input = { l: 0, r: 0, brake: 0, nitro: 0, gas: 0 }, tiltS = 0, steer = 0, roll = 0, shake = 0, crashT = 0, cdT = 0, timeScale = 1;
const LANES = [-5.25, -1.75, 1.75, 5.25];

const TODS = { dia: { n: 'Mediodía', ic: '☀️', b: 0 }, tarde: { n: 'Tarde', ic: '🌇', b: 15 }, noche: { n: 'Noche', ic: '🌙', b: 30, price: 2000 } };
function applyMap() {
  const mp = Object.assign({}, MAPS[map], MAPS[map].tods[save.tod] || {});
  skyU.ns.value = mp.night ? 1 : 0; headL.intensity = mp.night ? 2.6 : 0;
  ['hor', 'zen', 'cd', 'cl', 'sc'].forEach(k => skyU[k].value.set(...mp[k]));
  skyU.sd.value.set(...mp.sun).normalize(); skyU.cov.value = mp.cov;
  S.fog.color.copy(lin(mp.hor)); S.fog.near = mp.fogN; S.fog.far = mp.fogF;
  hemi.color.set(mp.hemi[0]); hemi.groundColor.set(mp.hemi[1]); hemi.intensity = mp.hemi[2];
  sun.color.set(mp.dirc[0]); sun.intensity = mp.dirc[1]; sun.position.set(-mp.sun[0] * -100, 80, mp.sun[2] * 100); sun.target.position.set(0, 0, 0);
  if (S.environment) S.environment.dispose();
  envColors(mp); S.environment = pm.fromScene(envScene, .02).texture;
  if (grassTex) grassTex.dispose();
  grassTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = mp.grass[0]; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, [mp.grass[1] + 'aa', mp.grass[0], '#00000022', '#ffffff10'], 1, 3); if (map === 'sakura') speckle(g, w, h, 500, [mp.grass[2]], 1.5, 3.5) }, 1);
  grassTex.repeat.set(220, 220); groundMat.map = grassTex; groundMat.needsUpdate = true;
  buildDecor(mp); clearCars();
}
function clearCars() { cars.forEach(c => S.remove(c.g)); cars = [] }

// ---------- Tráfico ----------
let wsum = TYPES.reduce((a, t) => a + t.w, 0);
function spawnCar(zAt) {
  let r = Math.random() * wsum, ti = 0; for (; ti < TYPES.length - 1; ti++) { r -= TYPES[ti].w; if (r < 0) break }
  const order = [0, 1, 2, 3].sort(() => Math.random() - .5);
  for (const li of order) {
    const x = LANES[li], onc = save.dir !== 1 && x < 0;
    if (cars.some(c => c.lane === li && Math.abs(c.z - zAt) < 35)) continue;
    const t = TYPES[ti], sp = rnd(t.sp[0], t.sp[1]) / 3.6;
    const g = makeCar(ti, pick(MAPS[map].paints), onc); g.position.set(x, 0, zAt); S.add(g);
    cars.push({ g, lane: li, x, tx: x, z: zAt, sp, onc, L: g.userData.L, W: g.userData.W, passed: 0, blinkT: 0 }); return;
  }
}
function updCars(dt) {
  const gapBase = Math.max(16, 46 - dist / 350);
  if (dist > nextSpawn) { spawnCar(-560); nextSpawn = dist + gapBase * rnd(.55, 1.3) }
  for (let i = cars.length - 1; i >= 0; i--) {
    const c = cars[i];
    if (!c.onc) { // seguir al de adelante sin chocarlo
      for (const o of cars) if (o !== c && !o.onc && Math.abs(o.x - c.x) < 2.2 && o.z < c.z && c.z - o.z < (o.L + c.L) / 2 + 10 && o.sp < c.sp) c.sp = o.sp;
      if (c.tx === c.x && c.z > -260 && c.z < -50 && Math.random() < dt * .05) { // cambio de carril
        const nl = c.lane === 2 ? 3 : c.lane === 3 ? 2 : c.lane === 1 ? (Math.random() < .5 ? 0 : 2) : 1;
        if (!cars.some(o => o !== c && o.lane === nl && Math.abs(o.z - c.z) < 22)) { c.lane = nl; c.tx = LANES[nl]; c.blinkT = 1.2 }
      }
    }
    if (c.x !== c.tx) { const d = c.tx - c.x, st = 1.6 * dt; c.x = Math.abs(d) < st ? c.tx : c.x + Math.sign(d) * st; if (c.blinkT <= 0) c.blinkT = .5 }
    if (c.blinkT > 0) { c.blinkT -= dt; const on = (clock * 3 | 0) % 2 === 0 && c.blinkT > 0; c.g.userData.blink.forEach((b, k) => b.visible = on && (Math.sign(c.tx - c.x || 1) > 0 ? k === 1 : k === 0)) }
    const prev = c.z;
    c.z += (c.onc ? v + c.sp : v - c.sp) * dt;
    c.g.position.set(c.x, 0, c.z);
    if (state === 'play') {
      const dx = Math.abs(c.x - px), hw = c.W / 2 + .32;
      if (dx < hw && Math.abs(c.z + .4) < c.L / 2 + 1) crash(c);
      else if (!c.passed && prev < -.4 && c.z >= -.4) {
        c.passed = 1; const gap = dx - hw;
        if (gap < 1.35) {
          sfx('whoosh', 1.2);
          if (v * 3.6 > 100) nearMiss(gap, c.onc, c);
        } else if (gap < 3) sfx('whoosh', .5);
      }
    }
    if (c.z > 40 || c.z < -900) { S.remove(c.g); cars.splice(i, 1) }
  }
}
function honk() {
  sfx('horn');
  let best = null; for (const c of cars) if (!c.onc && Math.abs(c.x - px) < 2 && c.z < -6 && c.z > -95 && (!best || c.z > best.z)) best = c;
  if (best && best.tx === best.x) { const nl = best.lane === 2 ? 3 : best.lane === 3 ? 2 : best.lane === 1 ? 0 : 1; if (!cars.some(o => o !== best && o.lane === nl && Math.abs(o.z - best.z) < 18)) { best.lane = nl; best.tx = LANES[nl]; best.blinkT = 1 } }
}

// ---------- Puntos y dopamina ----------
const popEl = $('pop');
function pop(txt, cls = '', y = 0) {
  const d = document.createElement('div'); d.className = 'pp ' + cls; d.textContent = txt; d.style.top = (y + (popEl.children.length % 3) * 46) + 'px'; popEl.appendChild(d); setTimeout(() => d.remove(), 1150);
}
function fpop(txt, x, y, cls = '') { const d = document.createElement('div'); d.className = 'fpop ' + cls; d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1250) }
const pv = new T.Vector3();
function popAt(txt, x3, y3, z3, cls) { pv.set(x3, y3, z3).project(cam); const x = (pv.x * .5 + .5) * innerWidth, y = (-pv.y * .5 + .5) * innerHeight;
  fpop(txt, clamp(x, 60, innerWidth - 60), clamp(y, 80, innerHeight * .6), cls) }
function nearMiss(gap, onc, c) {
  combo = Math.min(combo + 1, 25); comboT = 4.5; bestCombo = Math.max(bestCombo, combo); nearN++;
  const base = Math.round((300 + (1.35 - gap) * 700) * (onc ? 2 : 1) / 50) * 50, pts = base * Math.max(1, combo);
  score += pts; wm = Math.min(1, wm + .1); shake = Math.max(shake, .4);
  if (c) popAt('+' + fmt(pts), c.x, 1.6, -6, combo >= 8 ? 'big' : ''); else pop('+' + fmt(pts));
  sfx('ding', combo);
  flash = .25;
}
function crash(c) {
  if (state !== 'play') return;
  state = 'crash'; crashT = 0; shake = 2.2; sfx('crash'); makeCracks(); if (navigator.vibrate) try { navigator.vibrate(250) } catch (e) {}
}

// ---------- Efectos 2D (líneas de velocidad, vidrio roto) ----------
const fx = $('fx'), fg = fx.getContext('2d'); let FW = 0, FH = 0, cracks = null, flash = 0;
function makeCracks() {
  const cx = FW * rnd(.4, .6), cy = FH * rnd(.35, .55), segs = [];
  for (let i = 0; i < 16; i++) { let a = i / 16 * Math.PI * 2 + rnd(-.15, .15), x = cx, y = cy, L = Math.max(FW, FH) * rnd(.25, .7);
    const pts = [[x, y]]; for (let s = 0; s < 7; s++) { a += rnd(-.35, .35); x += Math.cos(a) * L / 7; y += Math.sin(a) * L / 7; pts.push([x, y]) } segs.push(pts) }
  const rings = []; for (let r = 1; r <= 3; r++) { const rr = r * Math.min(FW, FH) * .09; const pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2; pts.push([cx + Math.cos(a) * rr * rnd(.8, 1.2), cy + Math.sin(a) * rr * rnd(.8, 1.2)]) } rings.push(pts) }
  cracks = { cx, cy, segs, rings };
}
let lines = []; for (let i = 0; i < 70; i++) lines.push({ a: rnd(0, 6.28), r: rnd(.2, 1), s: rnd(.6, 1.4) });
function drawFX(dt) {
  fg.clearRect(0, 0, FW, FH);
  const kmh = v * 3.6, k = clamp((kmh - 170) / 160, 0, 1) * .7 + (wheelT > 0 && state === 'play' ? .5 : 0);
  if (k > 0 && state !== 'crash' && state !== 'over') {
    const cx = FW / 2, cy = FH * .45, Rm = Math.hypot(FW, FH) / 2;
    fg.strokeStyle = wheelT > 0 ? 'rgba(160,230,255,' + .35 * k + ')' : 'rgba(255,255,255,' + .22 * k + ')'; fg.lineWidth = 2;
    fg.beginPath();
    lines.forEach(l => { l.r += dt * (1.2 + k * 2.5) * l.s; if (l.r > 1) { l.r = rnd(.25, .5); l.a = rnd(0, 6.28) }
      const r0 = l.r * Rm, r1 = r0 + Rm * .12 * k * l.s; fg.moveTo(cx + Math.cos(l.a) * r0, cy + Math.sin(l.a) * r0); fg.lineTo(cx + Math.cos(l.a) * r1, cy + Math.sin(l.a) * r1) });
    fg.stroke();
  }
  if (flash > 0) { fg.fillStyle = 'rgba(255,255,255,' + flash * .35 + ')'; fg.fillRect(0, 0, FW, FH); flash -= dt * 1.5 }
  if (cracks && (state === 'crash' || state === 'over')) {
    fg.fillStyle = 'rgba(0,0,0,' + Math.min(.88, crashT * 1.2) + ')'; fg.fillRect(0, 0, FW, FH);
    fg.lineJoin = 'round';
    [['rgba(0,0,0,.6)', 4], ['rgba(235,240,245,.9)', 1.6]].forEach(([c, w]) => {
      fg.strokeStyle = c; fg.lineWidth = w * Math.max(1, FW / 900); fg.beginPath();
      cracks.segs.concat(cracks.rings).forEach(p => { fg.moveTo(p[0][0], p[0][1]); p.forEach(q => fg.lineTo(q[0], q[1])) }); fg.stroke();
    });
    const gr = fg.createRadialGradient(cracks.cx, cracks.cy, 0, cracks.cx, cracks.cy, 60); gr.addColorStop(0, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); fg.fillStyle = gr; fg.fillRect(cracks.cx - 60, cracks.cy - 60, 120, 120);
  }
}

// ---------- Pantallas ----------
const scr = id => ['home', 'mis', 'prog', 'mode', 'menu', 'cont', 'garage', 'settings', 'hud', 'ctl', 'pause', 'over'].forEach(s => $(s).classList.toggle('on', id.includes(s)));
function thumb(k) {
  const sk = k === 'sakura', sky = sk ? ['#f39cc2', '#ffe1ed'] : ['#6fa6dc', '#f1d9a8'];
  let deco = '';
  if (sk) { deco = '<g fill="#c8202a"><rect x="38" y="36" width="2.4" height="19"/><rect x="59.6" y="36" width="2.4" height="19"/><rect x="34" y="34" width="32" height="2.6"/><rect x="36" y="39" width="28" height="1.8"/></g>';
    [[12, 48, 11], [26, 52, 8], [86, 47, 12], [74, 53, 8], [5, 62, 9], [95, 63, 10]].forEach(([x, y, r]) => deco += `<rect x="${x - 1}" y="${y}" width="2" height="${r}" fill="#4a3530"/><circle cx="${x}" cy="${y}" r="${r}" fill="#f6a3c6"/><circle cx="${x - r * .4}" cy="${y - r * .3}" r="${r * .6}" fill="#fbc6da"/>`);
    for (let i = 0; i < 14; i++) deco += `<ellipse cx="${(i * 37) % 100}" cy="${8 + (i * 23) % 50}" rx="1.3" ry=".8" fill="#fff"/>`;
  } else { deco = '<g stroke="#e8e8e8" stroke-width="1"><path d="M80 52 V22 M80 22 L80 10 M80 22 L90 28 M80 22 L70 28"/><path d="M20 54 V34 M20 34 V26 M20 34 L26 38 M20 34 L14 38"/></g>';
    [[8, 56, 12], [18, 60, 10], [90, 56, 13], [80, 62, 10], [30, 57, 7], [70, 57, 7]].forEach(([x, y, h]) => deco += `<path d="M${x} ${y - h * 1.6} L${x + h * .45} ${y} H${x - h * .45} Z" fill="#2f5a2a"/>`) }
  return `<svg viewBox="0 0 100 100"><defs><linearGradient id="t${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
<rect width="100" height="57" fill="url(#t${k})"/><circle cx="50" cy="${sk ? 40 : 45}" r="8" fill="#fff6e0" opacity=".85"/><path d="M0 57 L16 44 L30 52 L48 40 L66 51 L84 42 L100 52 V57 Z" fill="${sk ? '#d3a6bf' : '#8e9cb3'}"/>
<rect y="56" width="100" height="44" fill="${sk ? '#7fae55' : '#4f8a34'}"/><path d="M46 56 H54 L92 100 H8 Z" fill="#46474c"/><path d="M49.6 56 L47.4 100 H49 Z M50.4 56 L52.6 100 H51 Z" fill="#f2c230"/><path d="M47 56 L20 100 M53 56 L80 100" stroke="#eee" stroke-width=".8"/>${deco}</svg>`;
}
function bikeSVG(b) {
  return `<g><circle cx="24" cy="48" r="14" fill="#111" stroke="#555" stroke-width="3"/><circle cx="96" cy="48" r="14" fill="#111" stroke="#555" stroke-width="3"/><circle cx="24" cy="48" r="5" fill="#999"/><circle cx="96" cy="48" r="5" fill="#999"/>
<path d="M96 48 L84 20" stroke="#bbb" stroke-width="4"/><path d="M24 48 L50 40 L70 44" stroke="#777" stroke-width="4" fill="none"/>
<path d="M30 30 L46 24 L60 22 L76 14 L92 16 L104 30 L98 36 L80 38 L72 46 L52 46 L42 36 Z" fill="${b.col}" stroke="#ffffff30"/>
<path d="M46 24 L60 22 L58 30 L44 31 Z" fill="${b.acc2}"/><path d="M76 14 L88 8 L92 16 Z" fill="#9ab"/><path d="M80 24 L100 28" stroke="${b.acc2}" stroke-width="3"/><path d="M24 30 L44 26" stroke="#222" stroke-width="5" stroke-linecap="round"/></g>`;
}
function menuUI() {
  $('mcoins').textContent = fmt(save.coins);
  $('best').textContent = fmt(save.best);
  $('maps').innerHTML = Object.entries(MAPS).map(([k, m]) => `<button class="card" data-k="${k}" aria-pressed="${k === map}"><span>${m.n}${m.ev ? ' <i class="tag">EVENTO</i>' : ''}</span>${thumb(k)}</button>`).join('');
  $('tods').innerHTML = Object.entries(TODS).map(([k, t]) => { const lock = t.price && !save.night;
    return `<button class="tod" data-k="${k}" aria-pressed="${k === save.tod}">${t.n.toUpperCase()}<i>${t.ic}</i>${t.b ? `<em>+${t.b}% ●</em>` : ''}${lock ? `<span class="lock">🔒</span><span class="buy">COMPRAR ● ${fmt(t.price)}</span>` : ''}</button>` }).join('');
  $('sbn').textContent = bike.n; $('sbk').innerHTML = bikeSVG(bike);
  $('smode').textContent = MODES[save.mode].n; $('sdirt').textContent = save.dir === 1 ? 'UNA DIRECCIÓN' : 'DOS DIRECCIONES'; $('smap').textContent = MAPS[map].n; $('stod').textContent = TODS[save.tod].n; $('stodi').textContent = TODS[save.tod].ic;
}
$('maps').addEventListener('click', e => { const b = e.target.closest('.card'); if (!b || b.dataset.k === map) return; map = save.map = b.dataset.k; store(); applyMap(); menuUI() });
$('tods').addEventListener('click', e => { const b = e.target.closest('.tod'); if (!b) return; const k = b.dataset.k, t = TODS[k];
  if (t.price && !save.night) { if (save.coins < t.price) { b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 250); return } save.coins -= t.price; save.night = 1; audio(); sfx('ding', 8) }
  if (k !== save.tod) { save.tod = k; applyMap() } store(); menuUI() });
function toMenu() { state = 'menu'; scr(['menu']); menuUI(); cracks = null; timeScale = 1 }
function toHome() { state = 'home'; scr(['home']); cracks = null; timeScale = 1; setShowBike(save.bike); homeUI() }
let gsel = 0;
function garageUI() {
  const b = BIKES[gsel], own = save.owned.includes(gsel), mx = BIKES[BIKES.length - 1];
  $('gcoins').textContent = fmt(save.coins); $('gname').textContent = (gsel + 1) + '. ' + b.n; $('gdesc').textContent = b.d + ' · ' + b.top + ' km/h';
  $('gsv').style.width = (b.top / mx.top * 100) + '%'; $('gsa').style.width = (b.acc / mx.acc * 100) + '%'; $('gsb').style.width = (35 + gsel / (BIKES.length - 1) * 65) + '%';
  $('gbuy').textContent = own ? (save.bike === gsel ? '✔ EN USO' : 'USAR') : 'COMPRAR ● ' + fmt(b.price);
  $('gbuy').classList.toggle('no', !own && save.coins < b.price);
}
const gpick = d => { gsel = (gsel + d + BIKES.length) % BIKES.length; setShowBike(gsel); garageUI() };
$('gprev').onclick = () => gpick(-1); $('gnext').onclick = () => gpick(1);
$('gbuy').onclick = () => {
  const b = BIKES[gsel];
  if (!save.owned.includes(gsel)) { if (save.coins < b.price) { toast('Te faltan ' + fmt(b.price - save.coins) + ' monedas'); return } save.coins -= b.price; save.owned.push(gsel); audio(); sfx('ding', 8); toast('¡' + b.n + ' es tuya!') }
  save.bike = gsel; bike = b; buildCockpit(b); store(); garageUI();
};
function toGarage() { cracks = null; state = 'garage'; gsel = save.bike; scr(['garage']); setShowBike(gsel); garageUI() }
$('gar').onclick = toGarage; $('ogar').onclick = toGarage;
save.mode = save.mode || 'inf'; save.dir = save.dir || 2;
const MODES = {
  inf: { n: 'INFINITO', d: 'RECOMENDADO', ic: '<rect x="34" y="14" width="32" height="72" rx="8" fill="#2a2c30" stroke="#666" stroke-width="2"/><circle cx="50" cy="30" r="9" fill="#4a1010"/><circle cx="50" cy="50" r="9" fill="#4a3a10"/><circle cx="50" cy="70" r="9" fill="#3ce07f"/><rect x="47" y="86" width="6" height="10" fill="#555"/>' },
  time: { n: 'CONTRARRELOJ', d: '+30 s CADA KM', ic: '<circle cx="50" cy="56" r="30" fill="#e9eef2" stroke="#9aa3ad" stroke-width="5"/><rect x="44" y="14" width="12" height="10" rx="2" fill="#9aa3ad"/><path d="M50 56 L50 36 M50 56 L64 62" stroke="#c4161c" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="56" r="3" fill="#222"/>' }
};
const modeCard = (k, m) => `<button class="card" data-k="${k}" aria-pressed="${k === save.mode}"><span>${m.n}</span><svg viewBox="0 0 100 100"><defs><linearGradient id="mg${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b6470"/><stop offset="1" stop-color="#2c3036"/></linearGradient></defs><rect width="100" height="100" fill="url(#mg${k})"/>${m.ic}</svg><small style="color:${k === save.mode ? 'var(--ok)' : '#aaa'};font-size:12px">${m.d}</small></button>`;
function modeUI() {
  $('mdcoins').textContent = fmt(save.coins); $('mdbn').textContent = bike.n; $('mdbk').innerHTML = bikeSVG(bike); $('mdbest').textContent = fmt(save.best);
  $('modes').innerHTML = Object.entries(MODES).map(([k, m]) => modeCard(k, m)).join('');
  $('dirs').innerHTML = [[1, 'UNA DIRECCIÓN', '⇈'], [2, 'DOS DIRECCIONES', '⇅']].map(([v, n, ic]) => `<button class="tod" data-v="${v}" aria-pressed="${v === save.dir}">${n}<i>${ic}</i></button>`).join('');
  $('mdm').textContent = MODES[save.mode].n; $('mdd').textContent = save.dir === 1 ? 'UNA DIRECCIÓN' : 'DOS DIRECCIONES';
}
$('modes').addEventListener('click', e => { const b = e.target.closest('.card'); if (!b) return; save.mode = b.dataset.k; store(); modeUI() });
$('dirs').addEventListener('click', e => { const b = e.target.closest('.tod'); if (!b) return; save.dir = +b.dataset.v; store(); modeUI() });
function toMode() { state = 'mode'; scr(['mode']); modeUI() }
$('gback').onclick = toHome; $('mback').onclick = toMode; $('hnext').onclick = toMode; $('mdback').onclick = toHome; $('mdnext').onclick = toMenu;
$('set').onclick = () => { scr(['home', 'settings']); setUI() };
$('sback').onclick = () => scr(['home']);
function setUI() {
  [['sdir', 'tilt'], ['sacc', 'auto'], ['ssnd', 'snd']].forEach(([id, k]) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === +save[k])));
  $('gb').hidden = !!save.auto;
  $('bar').style.display = save.tilt ? 'none' : '';
}
[['sdir', 'tilt'], ['sacc', 'auto'], ['ssnd', 'snd']].forEach(([id, k]) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; save[k] = +b.dataset.v; store(); setUI();
  if (k === 'tilt' && save.tilt && window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(() => {});
  if (k === 'snd' && eng) eng.out.gain.value = save.snd ? .9 : 0; if (k === 'snd' && save.snd) audio() }));

// ---------- Inicio: bonus, misiones, progreso ----------
const toastEl = $('toast'); let toastT = 0;
function toast(t) { toastEl.textContent = t; toastEl.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => toastEl.style.display = 'none', 1800) }
const H = 3600e3;
const hms = ms => { const t = Math.max(0, ms / 1000 | 0); return [t / 3600 | 0, (t / 60 | 0) % 60, t % 60].map(n => String(n).padStart(2, '0')).join(':') };
const MIS = [
  { k: 'near', t: n => `Hacé ${n} casi choques en una carrera`, b: 6, r: 300 },
  { k: 'km', t: n => `Recorré ${n} km en una carrera`, b: 2, r: 300 },
  { k: 'combo', t: n => `Llegá a combo ${n}x`, b: 4, r: 350 },
  { k: 'opp', t: n => `Andá ${n} s de contramano en una carrera`, b: 12, r: 350 },
  { k: 'kmh', t: n => `Llegá a ${n} km/h`, b: 150, r: 250 },
  { k: 'score', t: n => `Hacé ${fmt(n)} puntos en una carrera`, b: 12000, r: 400 }
];
save.ml = save.ml || {}; save.mp = save.mp || {}; save.ma = save.ma || [0, 1, 2]; save.st = save.st || { km: 0, runs: 0, near: 0, combo: 0, kmh: 0 };
const goal = m => { const l = save.ml[m.k] || 0; return m.k === 'kmh' ? Math.min(360, m.b + l * 20) : Math.round(m.b * (1 + l * .6)) };
const reward = m => Math.round(m.r * (1 + (save.ml[m.k] || 0) * .6) / 10) * 10;
const ready = m => (save.mp[m.k] || 0) >= goal(m);
function homeUI() {
  const now = Date.now(), km = save.st.km;
  $('hcoins').textContent = fmt(save.coins); $('hlv').textContent = 1 + Math.floor(km / 3); $('hxp').style.width = (km % 3) / 3 * 100 + '%';
  const fr = (save.free || 0) - now, dl = (save.daily || 0) - now;
  $('tfreet').textContent = fr > 0 ? hms(fr) : '¡LISTO!'; $('tdailyt').textContent = dl > 0 ? hms(dl) : '¡LISTO!';
  badge('tfree', fr <= 0); badge('tdaily', dl <= 0); badge('tmis', save.ma.some(i => ready(MIS[i])));
}
function badge(id, on) { const el = $(id); let e = el.querySelector('em'); if (on && !e) { e = document.createElement('em'); e.textContent = '!'; el.appendChild(e) } else if (!on && e) e.remove() }
$('tfree').onclick = () => { audio(); if ((save.free || 0) > Date.now()) { toast('Volvé en ' + hms(save.free - Date.now())); return } save.free = Date.now() + 2 * H; save.coins += 250; store(); sfx('ding', 6); toast('+250 monedas'); homeUI() };
$('tdaily').onclick = () => { audio(); const now = Date.now(); if ((save.daily || 0) > now) { toast('Volvé en ' + hms(save.daily - now)); return }
  save.streak = now - (save.daily || 0) < 24 * H ? Math.min(7, (save.streak || 0) + 1) : 1; const c = 500 + (save.streak - 1) * 300;
  save.daily = now + 24 * H; save.coins += c; store(); sfx('ding', 10); toast('Día ' + save.streak + ': +' + fmt(c) + ' monedas'); homeUI() };
$('tev').onclick = () => { map = save.map = 'sakura'; store(); applyMap(); toMenu() };
function misUI() {
  $('mlist').innerHTML = save.ma.map((i, slot) => { const m = MIS[i], g = goal(m), p = Math.min(g, save.mp[m.k] || 0);
    return `<div class="mi"><div><b>${m.t(g)}</b><small>Recompensa: ● ${fmt(reward(m))}</small><div class="bar"><i style="width:${p / g * 100}%"></i></div></div><button data-s="${slot}" ${ready(m) ? '' : 'disabled'}>${ready(m) ? 'COBRAR' : fmt(p) + '/' + fmt(g)}</button></div>` }).join('');
}
$('mlist').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const slot = +b.dataset.s, m = MIS[save.ma[slot]]; if (!ready(m)) return;
  const c = reward(m); save.coins += c; save.ml[m.k] = (save.ml[m.k] || 0) + 1; save.mp[m.k] = 0;
  const free = MIS.map((_, i) => i).filter(i => !save.ma.includes(i)); save.ma[slot] = pick(free); store(); audio(); sfx('ding', 9); toast('+' + fmt(c) + ' monedas'); misUI(); homeUI() });
$('tmis').onclick = () => { scr(['home', 'mis']); misUI() }; $('misx').onclick = () => { scr(['home']); homeUI() };
$('tprog').onclick = () => { const t = save.st; scr(['home', 'prog']);
  $('plist').innerHTML = [['Distancia total', t.km.toFixed(1).replace('.', ',') + ' km'], ['Carreras', t.runs], ['Récord', fmt(save.best)], ['Casi choques', fmt(t.near)], ['Mejor combo', t.combo + 'x'], ['Más rápido', Math.round(t.kmh) + ' km/h'], ['Motos', save.owned.length + '/' + BIKES.length], ['Nivel', 1 + Math.floor(t.km / 3)], ['Monedas', fmt(save.coins)]].map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('') };
$('progx').onclick = () => scr(['home']);

let tiltRaw = 0, tilt0 = 0, opRun = 0, maxKmh = 0;
function start() {
  audio(); if (AC && AC.state === 'suspended') AC.resume();
  try { if (!BOT && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}) } catch (e) {}
  clearCars(); cracks = null; timeScale = 1; tilt0 = tiltRaw; tiltS = 0; opRun = 0; maxKmh = 0; steer = 0;
  px = 1.75; lv = 0; v = 40 / 3.6; dist = 0; nextSpawn = 60; score = 0; shownScore = 0; combo = 0; comboT = 0; bestCombo = 0; nearN = 0; hsT = 0; opT = 0; nitro = 0; wm = .3; wheelT = 0; wl = 0; contN = 0; timeLeft = 60; kmMark = 1; bonusCoins = 0; $('ttime').style.display = save.mode === 'time' ? 'flex' : 'none';
  for (let z = -120; z > -560; z -= 46) spawnCar(z + rnd(-10, 10));
  state = 'count'; cdT = 2.4; scr(['hud', 'ctl']); setUI();
}
$('play').onclick = start; $('oagain').onclick = start;
$('omenu').onclick = toHome; $('pmenu').onclick = toHome;
$('pauseb').onclick = () => { if (state === 'play' || state === 'count') { state = 'pause'; scr(['hud', 'pause']); if (AC) AC.suspend() } };
$('pres').onclick = () => { state = cdT > 0 ? 'count' : 'play'; scr(['hud', 'ctl']); if (AC) AC.resume() };
document.addEventListener('visibilitychange', () => { if (document.hidden && (state === 'play' || state === 'count')) $('pauseb').onclick() });

function contCost() { return contN === 0 ? 0 : 500 * Math.pow(2, contN - 1) }
function offerContinue() {
  if (save.mode === 'time' || contN >= 3) { gameOver(); return }
  state = 'cont'; contT = 6; const c = contCost();
  $('ccost').textContent = c ? '● ' + fmt(c) : 'GRATIS'; $('ctick').style.display = c ? 'none' : 'block';
  $('csi').style.opacity = c > save.coins ? .5 : 1; scr(['cont']);
}
$('csi').onclick = () => { if (state !== 'cont') return; const c = contCost(); if (c > save.coins) { toast('Te faltan monedas'); return }
  save.coins -= c; store(); contN++; cracks = null; timeScale = 1;
  for (let i = cars.length - 1; i >= 0; i--) if (cars[i].z > -110) { S.remove(cars[i].g); cars.splice(i, 1) }
  v = Math.max(v, bike.top / 3.6 * .45); combo = 0; comboT = 0; state = 'count'; cdT = 1.6; scr(['hud', 'ctl']) };
$('cno').onclick = () => { if (state === 'cont') gameOver() };
function gameOver() {
  state = 'over';
  let coins = Math.round(score / 20) + bonusCoins; const rec = score > save.best;
  coins = Math.round(coins * (1 + TODS[save.tod].b / 100)); save.coins += coins; if (rec) save.best = Math.round(score);
  const run = { near: nearN, km: Math.floor(dist / 100) / 10, combo: bestCombo, opp: Math.round(opRun), kmh: Math.round(maxKmh), score: Math.round(score) };
  for (const k in run) save.mp[k] = Math.max(save.mp[k] || 0, run[k]);
  const t = save.st; t.km += dist / 1000; t.runs++; t.near += nearN; t.combo = Math.max(t.combo, bestCombo); t.kmh = Math.max(t.kmh, maxKmh); store();
  $('obig').textContent = fmt(score); $('od').textContent = (dist / 1000).toFixed(2).replace('.', ',') + ' km'; $('oc').textContent = bestCombo + 'x'; $('on').textContent = nearN; $('om').textContent = '+' + fmt(coins);
  $('rec').style.display = rec ? 'block' : 'none'; scr(['over']);
}

// Controles: puño izquierdo = doblar a la izquierda, puño derecho = a la derecha (tocá o mantené)
const hold = (id, f) => { const el = $(id);
  const on = e => { e.preventDefault(); const k = typeof f === 'function' ? f() : f; el.dataset.k = k; input[k] = 1; el.classList.add('on2'); audio() };
  const off = () => { if (el.dataset.k) input[el.dataset.k] = 0; el.classList.remove('on2') };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off) };
hold('bb', 'brake'); hold('gb', 'gas');
// Manubrio entero (como Traffic Rider): tocá la mitad izquierda o derecha, o deslizá
const barEl = $('bar'); let barId = null, barS = 0;
const barSet = e => { const r = barEl.getBoundingClientRect(), d = (e.clientX - (r.left + r.width / 2)) / (r.width * .22); barS = clamp(Math.abs(d) < .15 ? 0 : d, -1, 1) };
barEl.addEventListener('pointerdown', e => { e.preventDefault(); audio(); barId = e.pointerId; barSet(e); barEl.classList.add('on2'); try { barEl.setPointerCapture(e.pointerId) } catch (_) {} });
barEl.addEventListener('pointermove', e => { if (e.pointerId === barId) barSet(e) });
const barOff = e => { if (e.pointerId === barId) { barId = null; barS = 0; barEl.classList.remove('on2') } };
barEl.addEventListener('pointerup', barOff); barEl.addEventListener('pointercancel', barOff);
function wheelie() { if (state !== 'play' || wm < 1 || wheelT > 0) return; wm = 0; wheelT = 3.6; wPts = 0; sfx('ding', 10); pop('¡CABALLITO!', 'big', 0) }
$('wb').addEventListener('pointerdown', e => { e.preventDefault(); audio(); wheelie() });
$('hb').addEventListener('pointerdown', e => { e.preventDefault(); if (state === 'play') honk() });
const keys = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowDown: 'brake', s: 'brake', ArrowUp: 'gas', w: 'gas' };
addEventListener('keydown', e => { if (keys[e.key]) { input[keys[e.key]] = 1; audio() } if (e.key === 'h' && state === 'play') honk(); if (e.key === ' ') wheelie(); if (e.key === 'Enter' && state === 'menu') start() });
addEventListener('keyup', e => { if (keys[e.key]) input[keys[e.key]] = 0 });
addEventListener('deviceorientation', e => {
  const a = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  tiltRaw = (a === 90 ? e.beta : (a === -90 || a === 270) ? -e.beta : e.gamma) || 0;
});

// ---------- Garaje 3D (pantalla de inicio) ----------
const G = new T.Scene(), gcam = new T.PerspectiveCamera(34, 1, .1, 200);
let showBike = null, showYaw = .55, gDrag = null;
(function buildShowroom() {
  G.background = new T.Color(0x9aa0a6);
  G.add(new T.HemisphereLight(0xf4f6ff, 0x6c6760, .55));
  const k = new T.DirectionalLight(0xffffff, 1.1); k.position.set(4, 9, 6); G.add(k);
  const r2 = new T.DirectionalLight(0xcfe0ff, .7); r2.position.set(-7, 5, -4); G.add(r2);
  const es = new T.Scene(), sg = new T.SphereGeometry(30, 32, 16), col = [], p = sg.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 30; const c = lin(y > 0 ? [.75 + .2 * y, .77 + .2 * y, .8 + .2 * y] : [.32, .31, .3]); col.push(c.r, c.g, c.b) }
  sg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); es.add(new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const sb = new T.MeshBasicMaterial({ color: new T.Color(4, 4, 4), side: T.DoubleSide });
  [[0, 20, 0, Math.PI / 2, 0], [-20, 6, 4, 0, Math.PI / 2], [14, 8, 14, 0, -.8]].forEach(([x, y, z, rx, ry]) => { const m = new T.Mesh(new T.PlaneGeometry(18, 5), sb); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); es.add(m) });
  G.environment = pm.fromScene(es, .02).texture;
  const ft = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#8f8e8a'; g.fillRect(0, 0, w, h); speckle(g, w, h, 6000, ['#868581', '#989793', '#a09f9b'], 1, 3);
    g.strokeStyle = '#8e8d89'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke() } }, 1);
  ft.repeat.set(14, 14);
  const fl = new T.Mesh(new T.PlaneGeometry(56, 56), new T.MeshStandardMaterial({ map: ft, roughness: .32, metalness: .05 })); fl.rotation.x = -Math.PI / 2; G.add(fl);
  const pt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2a2b2e'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, ['#333438', '#252629'], 1, 3); g.strokeStyle = '#1b1c1e'; g.lineWidth = 4;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(a) * 300, 256 + Math.sin(a) * 300); g.stroke() } g.beginPath(); g.arc(256, 256, 120, 0, 7); g.stroke() });
  const plat = new T.Mesh(new T.CylinderGeometry(3.1, 3.1, .16, 8), [new T.MeshStandardMaterial({ color: 0x2a2b2e, roughness: .5 }), new T.MeshStandardMaterial({ map: pt, roughness: .45, metalness: .1 }), new T.MeshStandardMaterial({ color: 0x2a2b2e })]);
  plat.position.y = .08; G.add(plat); G.userData.plat = plat;
  const ring = new T.Mesh(new T.TorusGeometry(3.3, .09, 12, 96), new T.MeshStandardMaterial({ color: 0xd9dde2, metalness: 1, roughness: .2 })); ring.rotation.x = Math.PI / 2; ring.position.y = .1; G.add(ring);
  const wt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#7e7f80'; g.fillRect(0, 0, w, h); speckle(g, w, h, 12000, ['#747577', '#88898a', '#6c6d6f', '#909192'], 1, 4);
    g.strokeStyle = '#5f6062'; g.lineWidth = 3; [[2, 2], [258, 2], [2, 258], [258, 258]].forEach(([x, y]) => g.strokeRect(x, y, 252, 252));
    g.fillStyle = '#5a5b5d'; [[60, 60], [196, 60], [60, 196], [196, 196]].forEach(([x, y]) => [0, 256].forEach(dx => [0, 256].forEach(dy => { g.beginPath(); g.arc(x + dx, y + dy, 5, 0, 7); g.fill() }))) }, 1);
  wt.repeat.set(5, 1.6);
  const wall = new T.Mesh(new T.PlaneGeometry(40, 12), new T.MeshStandardMaterial({ map: wt, roughness: .85 })); wall.position.set(4, 6, -10); G.add(wall);
  const beige = new T.MeshStandardMaterial({ color: 0xd8c7a6, roughness: .7 }), white = new T.MeshStandardMaterial({ color: 0xc8c8c4, roughness: .5 });
  [-3.5, 6.5, 14].forEach(x => { const c = new T.Mesh(new T.BoxGeometry(1.6, 12, 1.2), white); c.position.set(x, 6, -9.4); G.add(c); const b2 = new T.Mesh(new T.BoxGeometry(1.64, 1.6, 1.24), beige); b2.position.set(x, .8, -9.4); G.add(b2) });
  const rail = new T.Mesh(new T.BoxGeometry(18, .08, .08), new T.MeshStandardMaterial({ color: 0xcfd3d8, metalness: 1, roughness: .25 })); rail.position.set(10, 1.1, -8.6); G.add(rail);
  const outT = canvasTex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6fa8e0'); gr.addColorStop(.55, '#d8ecfa'); gr.addColorStop(.56, '#9fb08a'); gr.addColorStop(1, '#c9c7bd'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = Math.random() * w, y = h * .5 + Math.random() * 20, r = 14 + Math.random() * 26; g.fillStyle = pick(['#3d6b2e', '#4c7d36', '#365f29']); g.beginPath(); g.arc(x, y - r * .4, r, 0, 7); g.fill() }
    g.fillStyle = '#ffffffcc'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(Math.random() * w, 20 + Math.random() * 60, 30, 9, 0, 0, 7); g.fill() } });
  const sideW = new T.Mesh(new T.PlaneGeometry(30, 12), new T.MeshStandardMaterial({ color: 0xb9b6ae, roughness: .8 })); sideW.position.set(-10.05, 6, 0); sideW.rotation.y = Math.PI / 2; G.add(sideW);
  const win = new T.Mesh(new T.PlaneGeometry(14, 6.5), new T.MeshBasicMaterial({ map: outT })); win.position.set(-9.98, 3.6, -3); win.rotation.y = Math.PI / 2; G.add(win);
  [-3, 4, -10].forEach(z => { const f = new T.Mesh(new T.BoxGeometry(.3, 6.8, .3), white); f.position.set(-9.9, 3.5, z); G.add(f) });
  const f2 = new T.Mesh(new T.BoxGeometry(.3, .3, 14.4), white); f2.position.set(-9.9, 6.9, -3); G.add(f2);
  const lt = canvasTex(1024, 256, (g) => { g.font = 'italic 900 150px Arial'; g.textBaseline = 'middle'; g.fillStyle = '#c9ced5'; g.strokeStyle = '#4a4d52'; g.lineWidth = 8; g.strokeText('ASFALTO', 20, 128); g.fillText('ASFALTO', 20, 128);
    g.fillStyle = '#c4161c'; g.font = 'italic 900 110px Arial'; g.fillText('RIDER', 640, 180) });
  const logo = new T.Mesh(new T.PlaneGeometry(9, 2.25), new T.MeshStandardMaterial({ map: lt, transparent: true, roughness: .4, metalness: .3 })); logo.position.set(9.5, 8.2, -9.95); G.add(logo);
  [[-8, -8.2], [12, -8.2]].forEach(([x, z]) => { const pot = new T.Mesh(new T.CylinderGeometry(.45, .35, .8, 20), new T.MeshStandardMaterial({ color: 0x8aa4d8, roughness: .4 })); pot.position.set(x, .4, z); G.add(pot);
    const lv2 = new T.Mesh(new T.IcosahedronGeometry(.8, 1), new T.MeshStandardMaterial({ color: 0x3f7a35, flatShading: true })); lv2.position.set(x, 1.4, z); lv2.scale.set(1, 1.3, 1); G.add(lv2) });
})();

function buildBike(b) {
  const g = new T.Group();
  const paint = new T.MeshPhysicalMaterial({ color: new T.Color(b.col).convertSRGBToLinear(), metalness: .55, roughness: .22, clearcoat: 1, clearcoatRoughness: .04 });
  const acc = new T.MeshPhysicalMaterial({ color: new T.Color(b.acc2).convertSRGBToLinear(), metalness: .4, roughness: .25, clearcoat: 1 });
  const blk = new T.MeshStandardMaterial({ color: 0x18191b, roughness: .45, metalness: .3 }), matte = new T.MeshStandardMaterial({ color: 0x0e0e0f, roughness: .85 });
  const alu = new T.MeshStandardMaterial({ color: 0xbfc3c8, metalness: 1, roughness: .22 }), gold = new T.MeshStandardMaterial({ color: 0xd4a033, metalness: 1, roughness: .28 });
  const rub = new T.MeshStandardMaterial({ color: 0x121212, roughness: .9 }), glass = new T.MeshPhysicalMaterial({ color: 0x1c222a, roughness: .04, metalness: .1, transparent: true, opacity: .55, clearcoat: 1 });
  const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m };
  const sh = (pts, W, mat, bv = .03) => add(ext(poly(pts), W, bv), mat);
  const tube = (a, c, r, mat, z) => { const dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy); return add(new T.CylinderGeometry(r, r, L, 14), mat, (a[0] + c[0]) / 2, (a[1] + c[1]) / 2, z, 0, 0, -Math.atan2(dx, dy)) };
  const R = .31;
  [.72, -.72].forEach((x, i) => {
    add(new T.TorusGeometry(R - .07, .07, 16, 56), rub, x, R, 0);
    add(new T.TorusGeometry(R - .135, .016, 8, 48), acc, x, R, 0);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; add(new T.BoxGeometry(R - .15, .028, .03), matte, x + Math.cos(a) * (R - .15) / 2, R + Math.sin(a) * (R - .15) / 2, 0, 0, 0, a) }
    add(new T.CylinderGeometry(.045, .045, .14, 16).rotateX(Math.PI / 2), alu, x, R, 0);
    [-1, 1].forEach(sd => { if (i && sd < 0) return; add(new T.CylinderGeometry(.17, .17, .01, 32).rotateX(Math.PI / 2), alu, x, R, sd * .065); add(new T.BoxGeometry(.09, .06, .04), gold, x + (i ? -.12 : .1), R + .12, sd * .08) });
  });
  [-1, 1].forEach(sd => { tube([.72, R], [.62, .62], .028, gold, sd * .1); tube([.62, .62], [.5, .95], .022, alu, sd * .1); tube([-.72, R], [-.1, .44], .035, alu, sd * .11) });
  add(new T.TorusGeometry(R + .04, .03, 6, 24, Math.PI * .65), paint, .72, R, 0, 0, 0, .3);
  add(new T.BoxGeometry(.48, .34, .28), blk, .06, .5, 0); add(new T.BoxGeometry(.3, .22, .26), blk, .2, .68, 0, 0, 0, -.4);
  tube([-.3, .34], [-.68, .58], .075, alu, .17);
  add(new T.BoxGeometry(.7, .02, .02), matte, -.38, .36, .11, 0, 0, -.08);
  sh([[.98, .7], [.93, .8], [.7, .95], [.52, .99], [.3, .96], [.1, 1.0], [-.12, .98], [-.26, .86], [-.22, .66], [0, .5], [.34, .42], [.62, .5], [.86, .56]], .38, paint);
  sh([[.9, .64], [.56, .7], [.26, .62], [.29, .57], [.57, .64], [.88, .59]], .39, acc, .01);
  sh([[.6, .52], [.34, .44], [.02, .4], [-.12, .44], [.02, .5], [.34, .48]], .3, blk);
  sh([[-.24, .86], [-.72, 1.0], [-.98, 1.06], [-1.0, 1.0], [-.8, .9], [-.42, .78], [-.22, .72]], .22, paint);
  sh([[-.2, .9], [-.62, .99], [-.64, .94], [-.24, .84]], .27, matte);
  sh([[.72, .94], [.55, 1.13], [.48, 1.12], [.56, .98]], .27, glass, .01);
  [-1, 1].forEach(sd => {
    add(new T.BoxGeometry(.05, .05, .09), VM.head, .955, .76, sd * .075, 0, 0, .5);
    tube([.5, .92], [.47, .9], .02, blk, sd * .2); add(new T.CylinderGeometry(.02, .02, .13, 12).rotateX(Math.PI / 2), matte, .47, .9, sd * .3);
    add(new T.BoxGeometry(.06, .05, .12), blk, .62, 1.1, sd * .26); add(new T.BoxGeometry(.1, .025, .04), alu, -.22, .42, sd * .2);
  });
  add(new T.BoxGeometry(.04, .03, .12), VM.tail, -1.0, 1.02, 0);
  const shd = new T.Mesh(new T.PlaneGeometry(2.6, 1.1), VM.shadow); shd.rotation.x = -Math.PI / 2; shd.position.y = .005; g.add(shd);
  return g;
}
function setShowBike(i) {
  if (showBike) G.remove(showBike);
  showBike = (window.MODELS && MODELS.bike) ? MODELS.makeBike(BIKES[i]) : buildBike(BIKES[i]);
  showBike.position.y = .16; G.add(showBike);
}
cv.addEventListener('pointerdown', e => { if (state === 'home' || state === 'garage') gDrag = e.clientX });
addEventListener('pointermove', e => { if (gDrag !== null) { showYaw += (e.clientX - gDrag) * .01; gDrag = e.clientX } });
addEventListener('pointerup', () => gDrag = null);
let homeT = 0;
function showroomTick(dt) {
  if (gDrag === null) showYaw += dt * .25;
  if (showBike) showBike.rotation.y = showYaw; G.userData.plat.rotation.y = showYaw + Math.PI / 8;
  const portrait = gcam.aspect < 1.3;
  gcam.position.set(4.4, 1.55, portrait ? 9.5 : 6.6); gcam.lookAt(-.3, .75, 0);
  homeT -= dt; if (homeT <= 0 && state === 'home') { homeT = 1; homeUI() }
}

// Bot para probar (?bot)
function botSteer() {
  let bestX = px, bestD = -1;
  for (const x of [-5.25, -1.75, 1.75, 5.25, px]) {
    let d = 600; for (const c of cars) if (Math.abs(c.x - x) < c.W / 2 + 1.1 && c.z < 3) d = Math.min(d, -c.z);
    if (Math.abs(x - px) > 4 && cars.some(c => c.z < 4 && c.z > -25 && Math.abs(c.x - (x + px) / 2) < 2.2)) d = 0;
    d -= Math.abs(x - px) * 2; if (d > bestD) { bestD = d; bestX = x }
  }
  return clamp((bestX - px) / 1.5, -1, 1);
}

// ---------- Bucle ----------
const menuEl = $('menu'), modeEl = $('mode'), kmhEl = $('kmh'), kmEl = $('km'), scEl = $('sc'), hsEl = $('bhs'), opEl = $('bop'), cbEl = $('combo');
let last = performance.now(), hudT = 0, curTier = 0, shownTier = -1;
function frame(now) {
  requestAnimationFrame(frame);
  let rdt = Math.min(.05, (now - last) / 1000); last = now;
  if (state === 'pause') return;
  if (state === 'home' || state === 'garage' || state === 'menu' || state === 'mode') {
    if (eng) eng.g.gain.setTargetAtTime(0, AC.currentTime, .1);
    fg.clearRect(0, 0, FW, FH);
    if (state !== 'menu' && state !== 'mode') { showroomTick(rdt); R.render(G, gcam) }
    return;
  }
  if (state === 'cont') { contT -= rdt; $('cbari').style.width = Math.max(0, contT / 6 * 100) + '%'; if (contT <= 0) gameOver(); return }
  if (state === 'crash') { crashT += rdt; timeScale = Math.max(.08, timeScale - rdt * 3); if (crashT > 1.6) { offerContinue(); return } }
  const dt = rdt * timeScale; clock += dt; skyU.t.value = clock;
  const top = bike.top / 3.6, kmh = v * 3.6;
  // velocidad
  if (state === 'menu') v += (130 / 3.6 - v) * dt * .5;
  else if (state === 'count') { cdT -= rdt; const n = Math.ceil(cdT / .8); $('cd').textContent = cdT > 0 ? n : '¡YA!'; if (cdT <= 0) { state = 'play'; sfx('ding', 12); setTimeout(() => $('cd').textContent = '', 600) } }
  else if (state === 'play') {
    const nOn = wheelT > 0, vmax = top * (nOn ? 1.12 : 1), acc = bike.acc * (nOn ? 1.7 : 1);
    if (input.brake) v -= 24 * dt;
    else if (save.auto || input.gas || BOT) v += acc * Math.max(.06, 1 - Math.pow(v / vmax, 2)) * dt;
    else v -= 3 * dt;
    if (v > vmax) v -= 10 * dt;
    v = Math.max(v, 4);
    if (kmh > 80 && !nOn) wm = Math.min(1, wm + dt * .045);
    if (nOn) { wheelT -= dt; const p = v * dt * 3; wPts += p; score += p; if (input.brake || wheelT <= 0) { wheelT = 0; pop('+' + fmt(wPts) + ' CABALLITO', '', 0) } }
    if (save.mode === 'time') { timeLeft -= dt; if (timeLeft <= 0) { timeLeft = 0; sfx('crash'); gameOver(); return } }
  } else if (state === 'crash') v *= Math.pow(.2, dt);
  // dirección
  let s = 0;
  if (save.tilt && state === 'play') { let d = tiltRaw - tilt0; d = Math.abs(d) < 3 ? 0 : d - Math.sign(d) * 3; tiltS += (clamp(d / 18, -1, 1) - tiltS) * Math.min(1, rdt * 6) }
  if (state === 'play') s = BOT ? botSteer() : save.tilt ? tiltS : barId !== null ? barS : input.r - input.l;
  if (wheelT > 0) s *= .55;
  else if (state === 'menu') s = botSteer() * .7;
  steer += (s - steer) * Math.min(1, dt * 5);
  const lmax = 3.2 + v * .03; lv += (steer * lmax - lv) * Math.min(1, dt * 3.5);
  if (state !== 'crash') px = clamp(px + lv * dt, -7, 7);
  dist += v * dt;
  // mundo
  roadTex.offset.y = (dist / 32) % 1; if (grassTex) grassTex.offset.y = (dist / 1600 * 220) % 1;
  rep.forEach(g => { g.position.z = dist % g.userData.P;
    const sp = g.userData.spin; if (sp) { sp.a += dt * 1.2; const m = new T.Matrix4(); let i = 0; for (let k = 0; k < 2; k++) sp.tw.forEach(o => { m.compose(new T.Vector3(o.x, 60 * o.s, o.z - k * sp.P - 2), new T.Quaternion().setFromEuler(new T.Euler(0, 0, sp.a + o.x)), new T.Vector3(o.s, o.s, o.s)); sp.im.setMatrixAt(i++, m) }); sp.im.instanceMatrix.needsUpdate = true } });
  updCars(dt); updPetals(dt, v);
  // puntos
  if (state === 'play') {
    const fast = kmh > 100, opp = save.dir !== 1 && px < -.1 && fast, tier = kmh >= 190 ? 3 : kmh >= 150 ? 2 : fast ? 1 : 0;
    score += v * dt * .6 * [1, 1.5, 2, 3][tier] * (opp ? 2 : 1);
    if (fast) hsT += dt; else { if (hsT > 3) { const b = Math.round(hsT * 40) * 10; score += b; pop('+' + fmt(b) + ' ALTA VELOCIDAD') } hsT = 0 }
    if (opp) { opT += dt; opRun += dt } else { if (opT > 1.5) { const b = Math.round(opT * 60) * 10; score += b; pop('+' + fmt(b) + ' CARRIL OPUESTO', 'blue') } opT = 0 }
    curTier = tier;
    if (comboT > 0) { comboT -= dt; if (comboT <= 0) combo = 0 }
    if (dist / 1000 >= kmMark) { if (save.mode === 'time') { timeLeft += 30; pop('+30 s  PUNTO DE CONTROL', 'big', -40) } else pop(kmMark + ' KM ✔', 'big', -40); bonusCoins += 25 * kmMark; kmMark++; sfx('ding', 5) }
  }
  if (state === 'play') maxKmh = Math.max(maxKmh, kmh);
  shownScore += (score - shownScore) * Math.min(1, rdt * 8);
  // cámara
  roll += (-lv * .065 - roll) * Math.min(1, dt * 6);
  shake = Math.max(0, shake - rdt * 2.5);
  const sh = shake * .03 + (kmh > 180 ? (kmh - 180) * .00008 : 0);
  cam.position.set(px + rnd(-sh, sh), 1.18 + Math.sin(clock * 9) * .004 * (kmh / 200) + rnd(-sh, sh), .3);
  wl += ((wheelT > 0 ? 1 : 0) - wl) * Math.min(1, dt * (wheelT > 0 ? 3 : 5));
  cam.rotation.set(.1 + wl * .2 + (state === 'crash' ? crashT * .25 : 0), 0, roll + (state === 'crash' ? crashT * .5 : 0));
  cam.position.y += wl * .25;
  const fov = 54 + clamp((kmh - 60) / 240, 0, 1) * 9 + wl * 5;
  cam.fov += (fov - cam.fov) * Math.min(1, rdt * 4); cam.updateProjectionMatrix();
  sky.position.copy(cam.position);
  if (petals) petals.position.set(0, 0, 0);
  bars.rotation.y = -steer * .12;
  // tablero y motor
  const fr = v / top, gears = [0, .17, .32, .47, .62, .79, 1.3]; let gi = 1; while (gi < 6 && fr > gears[gi]) gi++;
  const rpm = clamp(.25 + .75 * (fr - gears[gi - 1]) / (gears[gi] - gears[gi - 1]), .2, 1.02) * (state === 'crash' ? .3 : 1);
  needle.rotation.z = -(Math.PI * .72 + rpm * 12.5 / 15 * Math.PI * 1.56);
  lcdT -= rdt; if (lcdT <= 0) { lcdT = .1; drawLCD(kmh, gi) }
  if (eng) { const t = AC.currentTime, f = 38 + rpm * 120; eng.o1.frequency.setTargetAtTime(f, t, .03); eng.o2.frequency.setTargetAtTime(f * .5, t, .03); eng.f.frequency.setTargetAtTime(400 + rpm * 2200, t, .05); eng.g.gain.setTargetAtTime(state === 'over' ? 0 : state === 'menu' ? .03 : .07 + rpm * .05, t, .1) }
  // HUD
  hudT -= rdt;
  if (hudT <= 0 && (state === 'play' || state === 'count' || state === 'crash')) {
    hudT = .06; kmhEl.textContent = Math.round(kmh); kmEl.textContent = (dist / 1000).toFixed(2).replace('.', ','); scEl.textContent = fmt(shownScore);
    hsEl.style.display = hsT > .3 ? 'flex' : 'none'; $('bhst').textContent = hsT.toFixed(1).replace('.', ',') + 's';
    opEl.style.display = opT > .3 ? 'flex' : 'none'; $('bopt').textContent = opT.toFixed(1).replace('.', ',') + 's';
    cbEl.style.display = combo > 1 ? 'flex' : 'none'; $('cbn').textContent = combo; $('cbar').style.transform = 'scaleX(' + (comboT / 4.5).toFixed(3) + ')';
    if (curTier !== shownTier) { shownTier = curTier; $('tier').innerHTML = '<i></i>'.repeat(curTier); $('tier').style.color = curTier === 3 ? '#e070ff' : '#8be04a'; $('score').classList.toggle('t3', curTier === 3) }
    const wb = $('wb'); wb.style.setProperty('--n', (wm * 100).toFixed(0) + '%'); wb.style.setProperty('--wc', wm >= 1 ? '#c560ff' : '#8a4fb0'); wb.classList.toggle('full', wm >= 1 && wheelT <= 0);
    if (save.mode === 'time') { $('ttv').textContent = Math.ceil(timeLeft); $('ttime').style.color = timeLeft < 10 ? '#ff4d4d' : '#ffd23f' }
    $('bar').querySelector('svg').style.transform = 'rotate(' + (steer * 16).toFixed(1) + 'deg)';
  }
  if (!menuEl.classList.contains('on') && !modeEl.classList.contains('on')) R.render(S, cam); drawFX(rdt);
}

function resize() {
  const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  const d = Math.min(devicePixelRatio, 1.5); FW = fx.width = w * d; FH = fx.height = h * d; gcam.aspect = w / h; gcam.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize(); buildCockpit(bike); applyMap(); toHome(); loadModels();
requestAnimationFrame(frame);
if (BOT) { setTimeout(start, 300) }
window.__g = { S, cam, T, render() { R.render(S, cam) }, crash() { crash() }, near() { nearMiss(.3, 1); nearMiss(.4, 0) }, freeze() { state = 'pause'; R.render(S, cam) }, get state() { return state }, get score() { return score }, get dist() { return dist }, get cars() { return cars.map(c => [c.x, Math.round(c.z), c.g.children[0].children.length]) }, setMap(k) { map = k; applyMap() } };
})();
