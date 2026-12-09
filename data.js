// Vida Rápida — datos: autos, mejoras, casas, personajes, carreras
window.VD = (function () {
  // vmax en m/s (×3,6 = km/h) · acc = empuje · grip = agarre · steer = cuánto dobla · mass = peso (más peso: arranca más lento, más estable)
  const CARS = [
    { id: 'cachila', n: 'Cachila 1.3', type: 'hatch', cls: 'Económico', vmax: 37, acc: 12, grip: 6.2, steer: 2.3, brake: 24, mass: 1.0, drift: .9, price: 0, col: 0x8a7a5a, snd: 32 },
    { id: 'bolido', n: 'Bólido 1.6', type: 'sedan', cls: 'Común', vmax: 44, acc: 15, grip: 7, steer: 2.2, brake: 27, mass: 1.05, drift: .9, price: 3500, col: 0xc03a2a, snd: 38 },
    { id: 'toro', n: 'Toro GT', type: 'muscle', cls: 'Muscle', vmax: 53, acc: 20, grip: 6.4, steer: 1.95, brake: 28, mass: 1.35, drift: 1.35, price: 18000, col: 0xf0b020, snd: 26 },
    { id: 'kaze', n: 'Kaze R', type: 'coupe', cls: 'Deportivo', vmax: 58, acc: 21, grip: 9.2, steer: 2.35, brake: 32, mass: 1.1, drift: 1.1, price: 45000, col: 0x2a6aff, snd: 46 },
    { id: 'pampa', n: 'Pampa 4x4', type: 'pickup', cls: 'Camioneta', vmax: 41, acc: 15, grip: 7.2, steer: 1.95, brake: 26, mass: 1.5, drift: .85, price: 9000, col: 0x3a5a2a, snd: 30 },
    { id: 'monarca', n: 'Monarca SUV', type: 'suv', cls: 'Lujo', vmax: 47, acc: 18, grip: 7.8, steer: 2.0, brake: 30, mass: 1.45, drift: .85, price: 32000, col: 0x111418, snd: 36 },
    { id: 'veloce', n: 'Veloce SF', type: 'super', cls: 'Superauto', vmax: 70, acc: 28, grip: 10.5, steer: 2.25, brake: 38, mass: 1.15, drift: .8, price: 180000, col: 0xd01020, snd: 55 }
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
    tel: { n: 'Teléfono', ic: '📱', c: '#ccc' }, cana: { n: 'Policía', ic: '🚓', c: '#6a9aff' }, narr: { n: '', ic: '🌃', c: '#ddd' }, bar: { n: 'Mozo del bar', ic: '🍸', c: '#c070ff' }, lucia: { n: 'Lucía Ferro', ic: '📰', c: '#ff9ad0' }
  };
  // carreras: nodos de esquinas (i,j) → coordenadas i*90, j*90
  const RACES = {
    pibe: { n: 'Picada del Puerto', who: 'pibe', route: [[1, 3], [3, 3], [3, 1], [1, 1], [1, 3]], skill: .7 },
    ruso: { n: 'El Rey del Barrio Sur', who: 'ruso', route: [[-4, 0], [0, 0], [0, 4], [-2, 4], [-2, 2], [-4, 2], [-4, 4], [-1, 4], [-1, 0], [-4, 0]], skill: .9, cops: 1 },
    fsur: { n: 'Picada de Barrio Sur', route: [[-4, 1], [-1, 1], [-1, 4], [-4, 4], [-4, 1]], skill: .78, at: [-4, 1] },
    fcen: { n: 'Picada del Centro', route: [[-4, -1], [0, -1], [0, -4], [-3, -4], [-3, -1], [-4, -1]], skill: .82, at: [-4, -1] },
    flom: { n: 'Picada de Las Lomas', route: [[1, -1], [4, -1], [4, -4], [1, -4], [1, -1]], skill: .86, at: [1, -1] }
  };
  const RIVALS = ['Gringo', 'La Turca', 'Chispa', 'Lobo', 'Cacho', 'Mecha', 'Flaco Ruiz', 'Nene Turbo'];
  const FIGHTERS = [
    { id: 'toro', n: 'Toro Medina', ic: '🐂', hp: 60, dmg: 14, speed: 1, bet: 300 },
    { id: 'zurdo', n: 'El Zurdo', ic: '🦊', hp: 90, dmg: 16, speed: 1.2, bet: 1000 },
    { id: 'mole', n: 'La Mole', ic: '🦍', hp: 140, dmg: 20, speed: .9, bet: 3000 },
    { id: 'fantasma', n: 'Fantasma', ic: '👻', hp: 120, dmg: 22, speed: 1.5, bet: 8000 }
  ];
  const OUTFIT = { shirt: [[0x2a2a2a, 0], [0xe8e8e8, 150], [0xc02a2a, 200], [0x2a5ab0, 200], [0xe0b030, 300], [0x1a1a1a, 0], [0x8a3ab0, 400], [0x3a8a4a, 250]], jacket: [[null, 0], [0x2a2a2a, 900], [0x6a3a1a, 1200], [0x1a2a4a, 1500], [0xd0a020, 6000]], cap: [[0x111111, 0], [null, 0], [0xc02020, 120], [0xf0f0f0, 120], [0x1a3a8a, 120]], pants: [[0x1a2a4a, 0], [0x1a1a1a, 300], [0x4a4a5a, 300], [0xb0a080, 400]], chain: [[0, 0], [1, 25000]] };
  return { CARS, UPG, PAINT, HOUSES, WHO, RACES, RIVALS, FIGHTERS, OUTFIT };
})();
