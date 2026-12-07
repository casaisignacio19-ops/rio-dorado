// Vida Rápida — datos: autos, mejoras, casas, personajes, carreras
window.VD = (function () {
  const CARS = [
    { id: 'cachila', n: 'Cachila 1.3', vmax: 30, acc: 9, grip: 6, price: 0, col: 0x8a7a5a, spec: { L: 4, H: .7, cab: .62 } },
    { id: 'bolido', n: 'Bólido 1.6', vmax: 38, acc: 12, grip: 7, price: 3500, col: 0xc03a2a, spec: { L: 4.1, H: .62, cab: .55 } },
    { id: 'toro', n: 'Toro GT', vmax: 48, acc: 15, grip: 7.5, price: 18000, col: 0xf0b020, spec: { L: 4.6, H: .6, cab: .5, cabZ: .12, spoiler: 1 } },
    { id: 'kaze', n: 'Kaze R', vmax: 54, acc: 17, grip: 9, price: 45000, col: 0x2a6aff, spec: { L: 4.5, H: .58, cab: .5, spoiler: 1 } },
    { id: 'veloce', n: 'Veloce SF', vmax: 66, acc: 22, grip: 10, price: 180000, col: 0xd01020, spec: { L: 4.7, H: .45, cab: .45, cabL: .38, cabZ: .05, Wd: 2.05 } }
  ];
  const UPG = [
    { id: 'm', n: 'Motor', d: 'Más velocidad final', max: 3, cost: [300, 1500, 6000] },
    { id: 't', n: 'Turbo', d: 'Arranca más fuerte', max: 3, cost: [400, 2000, 8000] },
    { id: 'n', n: 'Nitro', d: 'Botón de nitro (más carga por nivel)', max: 3, cost: [800, 3000, 10000] },
    { id: 'r', n: 'Ruedas', d: 'Más agarre en las curvas', max: 3, cost: [300, 1200, 5000] }
  ];
  const PAINT = [0x8a7a5a, 0xc03a2a, 0xf0b020, 0x2a6aff, 0x1a1a1a, 0xf0f0f0, 0x20a050, 0x9a30d0, 0xff6ab0, 0x10d0d0];
  const HOUSES = [
    { id: 'mono', n: 'Monoambiente en Barrio Sur', price: 0, d: 'Una cama, una heladera que hace ruido y humedad en el techo.' },
    { id: 'depto', n: 'Departamento en el Centro', price: 12000, d: 'Balcón con vista a las luces. Ya no te despierta el tren.' },
    { id: 'loft', n: 'Loft en el Puerto', price: 40000, d: 'Ventanales al río, garaje propio y vecinos que no preguntan nada.' }
  ];
  const WHO = {
    yo: { n: 'Vos', ic: '🙂', c: '#9ad0ff' }, tano: { n: 'El Tano', ic: '🧔', c: '#5fff8a' }, rulo: { n: 'Rulo', ic: '😎', c: '#ffd23f' },
    pibe: { n: 'Pibe Nafta', ic: '🧢', c: '#ff9a2a' }, ruso: { n: 'El Ruso', ic: '🥶', c: '#9ad8ff' }, toro: { n: 'Toro Medina', ic: '🐂', c: '#ff5a5a' },
    tel: { n: 'Teléfono', ic: '📱', c: '#ccc' }, cana: { n: 'Policía', ic: '🚓', c: '#6a9aff' }, narr: { n: '', ic: '🌃', c: '#ddd' }, bar: { n: 'Mozo del bar', ic: '🍸', c: '#c070ff' }
  };
  // carreras: nodos de esquinas (i,j) → coordenadas i*90, j*90
  const RACES = {
    pibe: { n: 'Picada del Puerto', who: 'pibe', route: [[1, 3], [3, 3], [3, 1], [1, 1], [1, 3]], skill: .78 },
    ruso: { n: 'El Rey del Barrio Sur', who: 'ruso', route: [[-4, 0], [0, 0], [0, 4], [-2, 4], [-2, 2], [-4, 2], [-4, 4], [-1, 4], [-1, 0], [-4, 0]], skill: 1.0, cops: 1 },
    fsur: { n: 'Picada de Barrio Sur', route: [[-4, 1], [-1, 1], [-1, 4], [-4, 4], [-4, 1]], skill: .85, at: [-4, 1] },
    fcen: { n: 'Picada del Centro', route: [[-4, -1], [0, -1], [0, -4], [-3, -4], [-3, -1], [-4, -1]], skill: .9, at: [-4, -1] },
    flom: { n: 'Picada de Las Lomas', route: [[1, -1], [4, -1], [4, -4], [1, -4], [1, -1]], skill: .95, at: [1, -1] }
  };
  const RIVALS = ['Gringo', 'La Turca', 'Chispa', 'Lobo', 'Cacho', 'Mecha', 'Flaco Ruiz', 'Nene Turbo'];
  const FIGHTERS = [
    { id: 'toro', n: 'Toro Medina', ic: '🐂', hp: 60, dmg: 14, speed: 1, bet: 300 },
    { id: 'zurdo', n: 'El Zurdo', ic: '🦊', hp: 90, dmg: 16, speed: 1.2, bet: 1000 },
    { id: 'mole', n: 'La Mole', ic: '🦍', hp: 140, dmg: 20, speed: .9, bet: 3000 },
    { id: 'fantasma', n: 'Fantasma', ic: '👻', hp: 120, dmg: 22, speed: 1.5, bet: 8000 }
  ];
  return { CARS, UPG, PAINT, HOUSES, WHO, RACES, RIVALS, FIGHTERS };
})();
