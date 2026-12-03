// Río Dorado 3D — datos del juego (nombres propios, mecánicas al estilo Prospecting)
window.RD = (function () {
  const RAR = [
    { n: 'Común', c: '#c3ccd6', base: 4 },
    { n: 'Poco común', c: '#5fd16a', base: 30 },
    { n: 'Raro', c: '#4aa8ff', base: 400 },
    { n: 'Épico', c: '#c070ff', base: 8000 },
    { n: 'Legendario', c: '#ffc23d', base: 150000 },
    { n: 'Mítico', c: '#ff4f7a', base: 4e6 },
    { n: 'Exótico', c: '#ffffff', base: 8e7 }
  ];
  // zonas: 1 Arroyo Manso, 2 Depósitos, 3 Río Fortuna, 4 Playa del Ocaso, 5 Delta Fortuna, 6 Cueva de Cristal,
  // 7 Arenas Volcánicas, 8 Río Helado, 9 Cumbre Helada, 10 Horno de Magma, 11 Jardín Perdido
  // [nombre, rareza, $/kg, color, zonas, stat de museo]
  const M = [
    ['Pirita', 0, 500, '#d8c05a', [1, 2], 'cap'], ['Plata', 0, 700, '#dfe6ee', [4, 5, 8, 13], 'shakeSpd'], ['Cobre', 0, 800, '#e08a4a', [6, 7], 'size'],
    ['Oro', 0, 1000, '#ffd23f', [1, 2, 3, 5, 6, 7], 'sell'], ['Hielo Azul', 0, 1500, '#bfe8ff', [8, 9], 'digSpd'], ['Platino', 0, 2000, '#e8ecf2', [2, 3], 'digSpd'],
    ['Caracola', 0, 2200, '#f4d8c8', [4], 'cap'], ['Obsidiana', 0, 3000, '#2a2a3a', [7, 10], 'size'], ['Amatista', 0, 3500, '#b46aff', [1, 6, 13], 'digSpd'], ['Perla', 0, 5000, '#f6f2ea', [4, 5], 'shakeSpd'],
    ['Titanio', 1, 7500, '#a8b0bc', [1, 2, 3, 8, 9], 'digSpd'], ['Neodimio', 1, 10000, '#7a8090', [4, 6], 'shakeStr'], ['Musgo de Luz', 1, 12000, '#9aff7a', [11], 'sell'],
    ['Topacio', 1, 14000, '#ffc85a', [2, 3, 10], 'cap'], ['Cuarzo Ahumado', 1, 16000, '#8a7a6a', [4, 6], 'shakeStr'], ['Malaquita', 1, 18000, '#2fa87a', [6, 13], 'mod'],
    ['Coral', 1, 23000, '#ff7a6a', [4, 5], 'cap'], ['Zafiro', 1, 25000, '#3a6aff', [2, 3, 9], 'digSpd'], ['Circón', 1, 25000, '#ff9a5a', [7, 10], 'size'],
    ['Rubí', 2, 30000, '#ff2a4a', [1, 2], 'shakeStr'], ['Lapislázuli', 2, 40000, '#2a4aff', [2, 3], 'digSpd'], ['Jade', 2, 40000, '#3fd08a', [8, 9], 'mod'],
    ['Peridoto', 2, 60000, '#9ae04a', [7, 10], 'luck'], ['Ónix', 2, 75000, '#1a1a22', [7, 10], 'mod'], ['Hierro Meteórico', 2, 80000, '#6a6a80', [1, 2, 3], 'shakeStr'],
    ['Cuarzo Glacial', 2, 100000, '#d8f4ff', [8, 9], 'digSpd'], ['Ámbar', 2, 110000, '#ffa82a', [11], 'sell'], ['Azurita', 2, 120000, '#3ac8ff', [6, 13], 'digSpd'], ['Piedra Ígnea', 2, 150000, '#ff5a1a', [10], 'sell'],
    ['Iridio', 3, 150000, '#c8d0e0', [2], 'digSpd'], ['Piedra Luna', 3, 200000, '#e8eaff', [4], 'shakeSpd'], ['Amonita', 3, 200000, '#c8a070', [5], 'cap'],
    ['Esmeralda', 3, 250000, '#2ae07a', [1, 2, 3, 6], 'luck'], ['Perla Dorada', 3, 250000, '#ffe08a', [4, 5], 'cap'], ['Cobalto', 3, 250000, '#2a5aff', [11], 'digSpd'],
    ['Osmio', 3, 300000, '#8a9ab0', [3, 6, 7, 10], 'size'], ['Ópalo', 3, 325000, '#a8f0ff', [2, 3], 'shakeSpd'], ['Prismita', 3, 444444, '#ff9af0', [2, 3, 5, 8], 'digSpd'],
    ['Oro Rosa', 4, 500000, '#ffb0a0', [5, 7], 'shakeStr'], ['Paladio', 4, 500000, '#d0d8e0', [8], 'sell'], ['Cinabrio', 4, 900000, '#d0302a', [7, 10], 'size'],
    ['Diamante', 4, 1000000, '#f0faff', [4, 5], 'luck'], ['Uranio', 4, 1500000, '#7aff3a', [10], 'mod'], ['Luminita', 4, 1500000, '#fff6a0', [4], 'cap'],
    ['Llave Volcánica', 4, 1500000, '#ff7a2a', [10], 'size'], ['Hueso de Dragón', 4, 2000000, '#f0e6d0', [10], 'size'], ['Ojo de Gato', 4, 2222222, '#d8c05a', [5], 'cap'],
    ['Estrellita', 4, 2500000, '#fff4c0', [6], 'shakeSpd'], ['Turmalina', 4, 2888000, '#ff5ab0', [8, 9], 'sell'], ['Aguamarina', 4, 4000000, '#5ae0f0', [9], 'digSpd'], ['Eterita', 4, 4444444, '#c0a0ff', [9], 'digSpd'],
    ['Diamante Rosa', 5, 6000000, '#ff9ad8', [5], 'luck'], ['Painita', 5, 10000000, '#c0302a', [4], 'size'], ['Mithril', 5, 20000000, '#c8f0ff', [9], 'shakeStr'],
    ['Prisma Vivo', 5, 25000000, '#ff7af0', [11], 'luck'], ['Flor de Lava', 5, 30000000, '#ff6a1a', [10], 'luck'], ['Núcleo Volcánico', 5, 40000000, '#ff3a0a', [10], 'digStr'],
    ['Oro Radiante', 5, 40000000, '#fff07a', [11], 'sell'], ['Escarcha Eterna', 5, 50000000, '#e8ffff', [9], 'digStr'],
    ['Cráneo de Dinosaurio', 6, 50000000, '#efe6d0', [10], 'size'], ['Artefacto Criónico', 6, 100000000, '#8ae8ff', [9], 'luck'],
    ['Piedra del Vacío', 6, 111111111, '#6a2aff', [99], 'luck'], ['Corazón de Raíz', 6, 125000000, '#3aff7a', [11], 'luck'],
    // Oasis del Desierto
    ['Arena Vítrea', 0, 2500, '#e8d8a0', [12], 'cap'], ['Turquesa', 1, 20000, '#3ad0c0', [12], 'luck'], ['Ojo de Tigre', 2, 90000, '#c8902a', [12], 'digStr'],
    ['Rosa del Desierto', 3, 350000, '#e0a080', [12], 'sell'], ['Escarabajo de Ámbar', 4, 3000000, '#ffb030', [12], 'size'], ['Sol Fósil', 5, 45000000, '#ffd040', [12], 'luck'], ['Corona de Arena', 6, 150000000, '#ffe070', [12], 'luck'],
    // Caverna Secreta
    ['Lágrima de Cristal', 3, 600000, '#d0f0ff', [13], 'shakeSpd'], ['Geoda Estelar', 4, 5000000, '#a080ff', [13], 'luck'], ['Corazón de Cascada', 5, 60000000, '#60d0ff', [13], 'mod']
  ].map(([n, r, v, c, z, ms], id) => ({ id, n, r, v, c, z, ms }));
  const byName = {}; M.forEach(m => byName[m.n] = m);

  const MODS = [
    { n: 'Brillante', x: 1.2, w: 40, ms: 'shakeStr', c: '#fff6a0' }, { n: 'Puro', x: 1.35, w: 25, ms: 'digSpd', c: '#bff' },
    { n: 'Resplandeciente', x: 1.6, w: 15, ms: 'shakeSpd', c: '#ffe' }, { n: 'Ardiente', x: 2, w: 9, ms: 'digStr', c: '#ff7a2a' },
    { n: 'Irradiado', x: 2.5, w: 6, ms: 'mod', c: '#7aff3a' }, { n: 'Electrificado', x: 3, w: 3, ms: 'speed', c: '#7ad8ff' },
    { n: 'Iridiscente', x: 3.5, w: 2, ms: 'luck', c: '#ff9af0' }, { n: 'del Vacío', x: 10, w: 0, ms: 'luckcap', c: '#9a5aff' },
    // mutaciones que solo salen durante eventos
    { n: 'Meteórico', x: 2.5, w: 0, ms: 'luck', c: '#c08aff' }, { n: 'Solar', x: 2, w: 0, ms: 'size', c: '#ffb43a' }, { n: 'Sangriento', x: 4, w: 0, ms: 'luck', c: '#ff2a3a' },
    { n: 'Boreal', x: 3, w: 0, ms: 'shakeSpd', c: '#6affc0' }, { n: 'Eclipsado', x: 5, w: 0, ms: 'mod', c: '#b08aff' }, { n: 'Arcoíris', x: 3, w: 0, ms: 'size', c: '#ff8ae8' },
    { n: 'Helado', x: 2.5, w: 0, ms: 'cap', c: '#cff4ff' }, { n: 'Tormentoso', x: 2.2, w: 0, ms: 'speed', c: '#ffe84a' }, { n: 'Dorado', x: 2, w: 0, ms: 'sell', c: '#ffd23f' }
  ];

  // Zonas: dig/pan se calculan en el mundo. t = Toughness, lv = nivel, key = llave necesaria
  const ZONES = [
    null,
    { id: 1, n: 'Arroyo Manso', t: 1, lv: 0, water: 0 },
    { id: 2, n: 'Depósitos del Arroyo', t: 2, lv: 0, water: 0 },
    { id: 3, n: 'Río Fortuna', t: 3, lv: 0, water: 0 },
    { id: 4, n: 'Playa del Ocaso', t: 3, lv: 0, water: 0 },
    { id: 5, n: 'Delta Fortuna', t: 4, lv: 0, water: 0 },
    { id: 6, n: 'Cueva de Cristal', t: 4, lv: 10, water: 0 },
    { id: 7, n: 'Arenas Volcánicas', t: 4, lv: 0, water: 0 },
    { id: 8, n: 'Río Helado', t: 5, lv: 0, water: 0 },
    { id: 9, n: 'Cumbre Helada', t: 6, lv: 25, water: 29.5, key: 'cumbre' },
    { id: 10, n: 'Horno de Magma', t: 5, lv: 20, water: 12.3, lava: true },
    { id: 11, n: 'Jardín Sakura', t: 6, lv: 35, water: 0, key: 'jardin' },
    { id: 12, n: 'Oasis del Desierto', t: 6, lv: 30, water: 0 },
    { id: 13, n: 'Caverna Secreta', t: 5, lv: 15, water: 0, key: 'secreta' }
  ];
  // probabilidades por zona: chance de un mineral = 1/(base de su rareza * minerales de esa rareza en la zona) * bonus de zona
  function lootTable(z) {
    const list = z === 99 ? M.filter(m => m.r < 6 || m.z.includes(99)) : M.filter(m => m.z.includes(z));
    const cnt = {}; list.forEach(m => cnt[m.r] = (cnt[m.r] || 0) + 1);
    const tier = z === 99 ? 6 : (ZONES[z] ? ZONES[z].t : 1);
    return list.map(m => {
      let p = 1 / (RAR[m.r].base * cnt[m.r]);
      if (m.r >= 3) p *= Math.pow(1.35, tier - 1);
      if (z === 99) p *= m.r === 6 ? 1 : 1.5;
      return { m, p };
    }).sort((a, b) => a.p - b.p);
  }

  // Equipo: [nombre, precio, ...stats, dónde se vende, nivel, receta]
  const PANS = [
    ['Batea Oxidada', 0, 1, 5, .2, .8, {}, 'pueblo'], ['Batea de Plástico', 500, 1.5, 10, .4, .8, {}, 'pueblo'],
    ['Batea de Metal', 12e3, 2, 20, .5, .8, {}, 'pueblo'], ['Batea de Plata', 55e3, 4, 30, .8, .9, {}, 'pueblo'],
    ['Batea Dorada', 333e3, 10, 35, 1, .8, {}, 'fortuna'], ['Batea Imantada', 700e3, 15, 50, 1, .75, { size: .25 }, 'fortuna'],
    ['Batea Meteórica', 2.2e6, 22, 75, 2, 1, { mod: .25 }, 'fortuna'], ['Batea de Diamante', 6e6, 35, 100, 3, 1, { size: .1, mod: .1 }, 'fortuna'],
    ['Batea Boreal', 20e6, 50, 130, 3, 1.25, { mod: .25 }, 'gruta', 10], ['Batea Terremoto', 70e6, 70, 150, 5, 1, { size: .25 }, 'gruta', 15, { 'Esmeralda': 1, 'Diamante': 1, 'Estrellita': 1 }],
    ['Batea de Fuego', 250e6, 150, 180, 10, 1.1, { size: -.1 }, 'volcan', 20], ['Batea Glacial', 10e9, 300, 250, 15, .8, { size: .25 }, 'cumbre', 25],
    ['Batea Viva', 100e9, 400, 300, 20, 1.1, { mod: .5 }, 'jardin', 35, { 'Prisma Vivo': 1, 'Oro Radiante': 1 }],
    ['Batea de Temporada', 0, 120, 160, 8, 1.2, { mod: .3, size: .15 }, 'pase', 0],
    ['Batea de la Leyenda', 0, 520, 340, 25, 1.4, { mod: .6, size: .3 }, 'leyenda', 0]
  ].map(([n, p, luck, cap, shk, spd, pas, shop, lv, need]) => ({ n, p, luck, cap, shk, spd, pas, shop, lv: lv || 0, need }));
  const SHOVELS = [
    ['Pala Oxidada', 0, 1, .8, 1, 'pueblo'], ['Pala de Hierro', 3e3, 2, .8, 1, 'pueblo'], ['Pala de Acero', 25e3, 3, .8, 2, 'pueblo'],
    ['Pala de Plata', 75e3, 4, 1.1, 2, 'pueblo'], ['Pala Reforzada', 135e3, 5, .9, 3, 'pueblo'], ['La Excavadora', 300e3, 7, .7, 4, 'fortuna'],
    ['Pala Dorada', 900e3, 9, 1, 4, 'fortuna'], ['Pala Meteórica', 2.5e6, 9, 1.5, 5, 'fortuna'], ['Pala de Diamante', 7e6, 12, 1, 5, 'fortuna'],
    ['Pala Celestial', 22e6, 16, 1.1, 6, 'gruta', 10], ['Rompetierra', 70e6, 25, 1, 6, 'gruta', 15, { 'Esmeralda': 1, 'Diamante': 1, 'Estrellita': 1 }],
    ['Pala de Fuego', 250e6, 50, .6, 6, 'volcan', 20], ['Rompehielo', 10e9, 60, 1.1, 7, 'cumbre', 25], ['Pala Viva', 80e9, 100, 1, 7, 'jardin', 35, { 'Prisma Vivo': 1, 'Oro Radiante': 1 }]
  ].map(([n, p, str, spd, t, shop, lv, need]) => ({ n, p, str, spd, t, shop, lv: lv || 0, need }));
  const BAGS = [['Bolsa de Tela', 30, 0], ['Morral', 60, 5e3], ['Mochila', 100, 75e3], ['Mochila Grande', 160, 1e6], ['Baúl', 250, 20e6], ['Carretilla', 400, 500e6], ['Carro Minero', 600, 20e9]]
    .map(([n, c, p]) => ({ n, c, p }));
  // Sluices: generan minerales solos (también offline)
  const SLUICES = [['Canaleta de Madera', 5e3, 2, 30, 1, 1], ['Canaleta de Acero', 100e3, 4, 60, 2, 1.5], ['Canaleta de Oro', 655e3, 8, 75, 3, 2],
    ['Canaleta de Obsidiana', 5e6, 15, 100, 4, 2], ['Canaleta Encantada', 12.5e6, 30, 75, 4, 3], ['Canaleta de Fuego', 200e6, 60, 125, 5, 2], ['Canaleta Ártica', 10e9, 150, 200, 6, 4]]
    .map(([n, p, luck, cap, t, eff]) => ({ n, p, luck, cap, t, eff }));

  const ENCH = [
    ['Fuerte', 20, { cap: 20 }, 'a'], ['Veloz', 20, { shakeSpdP: .1 }, 'a'], ['Potente', 20, { shk: 2 }, 'a'], ['Afortunado', 10, { luck: 5 }, 'a'],
    ['Gigante', 5, { cap: 40 }], ['Brillante', 5, { shakeSpdP: .25 }], ['Destructor', 5, { shk: 5 }], ['Agrandado', 5, { size: .1 }],
    ['Codicioso', 5, { sell: .2 }], ['Inestable', 2, { mod: .25 }], ['Bendito', 1, { cap: 25, luck: 10 }], ['Titánico', 1, { size: .2, cap: 25 }],
    ['Midas', 1, { sell: .5 }], ['Divino', 0, { luck: 20, cap: 40 }, 'e', .6], ['Cósmico', 0, { luck: 30, shk: 5, shakeSpdP: .2 }, 'e', .25], ['Prismático', 0, { cap: 20, shk: 2, size: .1, luck: 10, shakeSpdP: .1, mod: .1 }, 'p']
  ].map(([n, w, fx, only, we]) => ({ n, w, fx, only, we: we || 0 }));

  // Crafteo: [nombre, ranura, receta, stats base]
  const RECIPES = [
    ['Anillo de Oro', 'anillo', { 'Oro': 10, 'Platino': 3 }, { luck: 2 }],
    ['Anillo de Rubí', 'anillo', { 'Rubí': 3, 'Oro': 10 }, { luck: 6 }],
    ['Anillo Meteoro', 'anillo', { 'Hierro Meteórico': 5, 'Ópalo': 1 }, { digStr: 2, shk: 1.5 }],
    ['Anillo Lunar', 'anillo', { 'Piedra Luna': 2, 'Perla': 10 }, { luck: 10, speed: .1 }],
    ['Corazón del Océano', 'anillo', { 'Diamante': 1, 'Perla Dorada': 2, 'Coral': 20 }, { luck: 25, mod: .1 }],
    ['Anillo Boreal', 'anillo', { 'Aguamarina': 3, 'Turmalina': 5 }, { luck: 40, shk: 5 }],
    ['Collar de Topacio', 'collar', { 'Topacio': 10, 'Esmeralda': 1 }, { cap: 15, luck: 8 }],
    ['Acumulador', 'collar', { 'Osmio': 1, 'Perla Dorada': 3, 'Diamante': 1 }, { cap: 40, size: .2 }],
    ['Collar de Mithril', 'collar', { 'Mithril': 1, 'Cuarzo Glacial': 20 }, { cap: 80, luck: 30 }],
    ['Amuleto de Ópalo', 'amuleto', { 'Ópalo': 2, 'Zafiro': 5 }, { luck: 12, mod: .15 }],
    ['Brazalete de Lapis', 'amuleto', { 'Lapislázuli': 15, 'Esmeralda': 3 }, { luck: 20, speed: .15 }],
    ['Corona Antigua', 'amuleto', { 'Hueso de Dragón': 1, 'Uranio': 1, 'Ojo de Gato': 2 }, { luck: 50, cap: 30 }],
    // las 4 mejores: se desbloquean con Pergaminos de Forja (misiones de recolección del Jardín y del Oasis)
    ['Anillo del Sol Fósil', 'anillo', { 'Sol Fósil': 1, 'Escarabajo de Ámbar': 3, 'Ojo de Tigre': 12 }, { luck: 90, mod: .2 }, 1],
    ['Collar de Raíz Viva', 'collar', { 'Corazón de Raíz': 1, 'Cobalto': 10, 'Ámbar': 25 }, { cap: 160, luck: 50 }, 1],
    ['Amuleto del Oasis Eterno', 'amuleto', { 'Corona de Arena': 1, 'Rosa del Desierto': 6, 'Turquesa': 30 }, { luck: 110, speed: .2 }, 1],
    ['Anillo del Jardín Radiante', 'anillo', { 'Oro Radiante': 1, 'Cobalto': 8, 'Musgo de Luz': 40 }, { luck: 70, digStr: 8, shk: 8 }, 1]
  ].map(([n, slot, need, fx, elite]) => ({ n, slot, need, fx, elite }));

  // Misiones
  const QUESTS = [
    { id: 'q1', npc: 'tito', t: 'Primeros pasos', d: 'Cavá en la orilla, sacudí la batea en el agua y vendé lo que encuentres al Mercader.', need: {}, special: 'tutorial', rw: { money: 300, xp: 60, shards: 10 } },
    { id: 'q2', npc: 'tito', t: 'La colección del arroyo', d: 'Traeme 20 Oro, 5 Platino y 2 Amatista.', need: { 'Oro': 20, 'Platino': 5, 'Amatista': 2 }, req: 'q1', rw: { money: 15e3, xp: 600, shards: 30 } },
    { id: 'q3', npc: 'tito', t: 'Nuevos depósitos', d: 'Traeme 1 Rubí y 1 Hierro Meteórico.', need: { 'Rubí': 1, 'Hierro Meteórico': 1 }, req: 'q2', rw: { money: 60e3, xp: 2500, shards: 50 } },
    { id: 'c1', npc: 'comerciante', t: 'Pedido especial I', d: 'Busco un Rubí. Pago bien.', need: { 'Rubí': 1 }, rw: { money: 30e3, xp: 2000, shards: 25 } },
    { id: 'c2', npc: 'comerciante', t: 'Pedido especial II', d: 'Ahora quiero una Esmeralda.', need: { 'Esmeralda': 1 }, req: 'c1', rw: { money: 80e3, xp: 25e3, shards: 75, sell: .1 } },
    { id: 'c3', npc: 'comerciante', t: 'Pedido especial III', d: 'El último: un Diamante.', need: { 'Diamante': 1 }, req: 'c2', rw: { money: 1e6, xp: 25e3, shards: 200, sell: .1 } },
    { id: 'p1', npc: 'pescador', t: 'Limpiar el río', d: 'El río está lleno de metal. Sacá 200 Oro, 75 Platino y 25 Lapislázuli.', need: { 'Oro': 200, 'Platino': 75, 'Lapislázuli': 25 }, rw: { money: 300e3, xp: 15e3, shards: 200 } },
    { id: 'i1', npc: 'ingeniero', t: 'Arreglar el generador', d: 'Necesito 1 Iridio y 1 Osmio.', need: { 'Iridio': 1, 'Osmio': 1 }, rw: { money: 1e6, xp: 30e3, shards: 200 } },
    { id: 'pi1', npc: 'pirata', t: 'Tesoro del mar', d: 'Traeme 1 Perla Dorada, 20 Coral y 5 Piedra Luna.', need: { 'Perla Dorada': 1, 'Coral': 20, 'Piedra Luna': 5 }, rw: { money: 2e6, xp: 40e3, shards: 300 } },
    { id: 'v1', npc: 'viejo', t: 'Rojo hipnótico', d: 'Toda mi vida busqué una Painita. Traeme una.', need: { 'Painita': 1 }, rw: { money: 25e6, xp: 100e3, shards: 750 } },
    { id: 'g1', npc: 'guardiana', t: 'La llave del jardín', d: 'Del otro lado del mar hay una isla de cerezos con un jardín escondido. Traeme 1 Estrellita, 1 Diamante y 1 Aguamarina y te doy la llave.', need: { 'Estrellita': 1, 'Diamante': 1, 'Aguamarina': 1 }, rw: { money: 5e6, xp: 100e3, shards: 500, key: 'jardin' } },
    { id: 's1', npc: 'sacerdote', t: 'Protección del fuego', d: 'El volcán está inquieto. Traeme 50 Circón, 30 Peridoto y 2 Cinabrio.', need: { 'Circón': 50, 'Peridoto': 30, 'Cinabrio': 2 }, rw: { money: 10e6, xp: 200e3, shards: 1000 } },
    { id: 'e1', npc: 'explorador', t: 'Camino a la cumbre', d: 'Para abrir el paso a la cumbre necesito 40 Hielo Azul, 20 Cuarzo Glacial y 8 Jade del Río Helado. Traémelos de a poco si querés.', need: { 'Hielo Azul': 40, 'Cuarzo Glacial': 20, 'Jade': 8 }, rw: { money: 25e6, xp: 500e3, shards: 1500, key: 'cumbre' } },
    // Abuela Rosa (Pueblo Dorado)
    { id: 'a1', npc: 'abuela', t: 'Piedras para la sopa', d: 'Mi nieto dice que las piedras brillantes dan buena suerte en la sopa. Traeme 15 Pirita, ¿sí?', need: { 'Pirita': 15 }, rw: { money: 2500, xp: 300, shards: 15 } },
    { id: 'a2', npc: 'abuela', t: 'El anillo perdido', d: 'Perdí el anillo de mi boda en el arroyo hace años. Con 1 Rubí y 10 Oro me podrían hacer uno igual.', need: { 'Rubí': 1, 'Oro': 10 }, req: 'a1', rw: { money: 20e3, xp: 3000, shards: 40 } },
    { id: 'a3', npc: 'abuela', t: 'Para que lo recuerden', d: 'Mi marido fundó el museo. Doná 10 minerales a la Curadora para que el pueblo no lo olvide.', goal: { type: 'museum', n: 10 }, req: 'a2', rw: { money: 150e3, xp: 12e3, shards: 100 } },
    // Cartógrafa (Fortuna)
    { id: 'm1', npc: 'cartografa', t: 'El primer mapa', d: 'Estoy dibujando el mapa del río. Visitá 3 zonas y contame cómo son.', goal: { type: 'zones', n: 3 }, rw: { money: 5000, xp: 800, shards: 20 } },
    { id: 'm2', npc: 'cartografa', t: 'Más allá del río', d: 'Ahora necesito datos de lejos: visitá 6 zonas distintas.', goal: { type: 'zones', n: 6 }, req: 'm1', rw: { money: 250e3, xp: 30e3, shards: 150 } },
    { id: 'm3', npc: 'cartografa', t: 'El mapa completo', d: 'Si visitás las 11 zonas, mi mapa queda completo. Te voy a pagar como nunca.', goal: { type: 'zones', n: 11 }, req: 'm2', rw: { money: 50e6, xp: 1e6, shards: 2000 } },
    // Capitán del Puerto (Playa)
    { id: 'k1', npc: 'capitan', t: 'Manos al agua', d: 'Un buen buscador se hace lavando. Lavá 50 bateas y hablamos.', goal: { type: 'pans', n: 50 }, rw: { money: 30e3, xp: 4000, shards: 40 } },
    { id: 'k2', npc: 'capitan', t: 'Pulso firme', d: 'Mostrame puntería: hacé una racha de 8 PERFECTO seguidos al cavar.', goal: { type: 'streak', n: 8 }, req: 'k1', rw: { money: 80e3, xp: 8000, shards: 80 } },
    { id: 'k3', npc: 'capitan', t: 'Lobo de río', d: 'Los grandes lavaron miles. Llegá a 500 bateas.', goal: { type: 'pans', n: 500 }, req: 'k2', rw: { money: 5e6, xp: 200e3, shards: 600 } },
    // Coleccionista (Fortuna)
    { id: 'o1', npc: 'coleccionista', t: 'Ojo de coleccionista', d: 'Encontrá 15 minerales distintos. La colección es lo que importa.', goal: { type: 'found', n: 15 }, rw: { money: 50e3, xp: 6000, shards: 60 } },
    { id: 'o2', npc: 'coleccionista', t: 'Tocado por el cielo', d: 'Durante los eventos salen mutaciones únicas. Conseguí un mineral con mutación de evento.', goal: { type: 'mut', n: 1 }, req: 'o1', rw: { money: 500e3, xp: 40e3, shards: 300 } },
    { id: 'o3', npc: 'coleccionista', t: 'Primer millón', d: 'Ganá $1M vendiendo minerales. Ahí vas a ser alguien.', goal: { type: 'earn', n: 1e6 }, req: 'o2', rw: { money: 0, xp: 60e3, shards: 500 } },
    { id: 'o4', npc: 'coleccionista', t: 'La gran colección', d: 'Encontrá 40 minerales distintos. Pocos lo logran.', goal: { type: 'found', n: 40 }, req: 'o3', rw: { money: 20e6, xp: 500e3, shards: 1500 } },
    // misiones de recolección: no se entrega nada, solo hay que sacarlo de la batea mientras la misión está activa
    { id: 'r1', npc: 'recolectora', t: 'Arena para vidrio', d: 'Sacá de tus bateas 60 Arena Vítrea y 20 Turquesa. Quedátelos, yo solo quiero ver que sabés trabajar el desierto.', col: { 'Arena Vítrea': 60, 'Turquesa': 20 }, rw: { money: 8e9, xp: 2e6, shards: 800, scroll: 1 } },
    { id: 'r2', npc: 'recolectora', req: 'r1', t: 'Tesoros bajo la arena', d: 'Ahora lo difícil: sacá 12 Ojo de Tigre, 4 Rosa del Desierto y 1 Escarabajo de Ámbar.', col: { 'Ojo de Tigre': 12, 'Rosa del Desierto': 4, 'Escarabajo de Ámbar': 1 }, rw: { money: 30e9, xp: 6e6, shards: 1500, scroll: 1 } },
    { id: 'h1', npc: 'jardinero', t: 'Luz entre los cerezos', d: 'Sacá de tus bateas 50 Musgo de Luz y 15 Ámbar. No me los des: el jardín los necesita en el agua.', col: { 'Musgo de Luz': 50, 'Ámbar': 15 }, rw: { money: 40e9, xp: 8e6, shards: 1000, scroll: 1 } },
    { id: 'h2', npc: 'jardinero', req: 'h1', t: 'Raíces profundas', d: 'Lo último: sacá 10 Cobalto y 30 Ámbar más.', col: { 'Cobalto': 10, 'Ámbar': 30 }, rw: { money: 120e9, xp: 2e7, shards: 2500, scroll: 1 } },
    { id: 'd1', npc: 'nomada', t: 'Agua para el oasis', d: 'El oasis se seca. Traeme 30 Arena Vítrea y 10 Turquesa para hacer un filtro.', need: { 'Arena Vítrea': 30, 'Turquesa': 10 }, rw: { money: 8e6, xp: 300e3, shards: 600 } },
    { id: 'd2', npc: 'nomada', t: 'La corona perdida', d: 'Dicen que bajo la arena hay una Rosa del Desierto que brilla de noche. Traeme 3.', need: { 'Rosa del Desierto': 3 }, req: 'd1', rw: { money: 40e6, xp: 800e3, shards: 1500 } },
    { id: 'j1', npc: 'botanica', t: 'La semilla de luz', d: 'Traeme un Prisma Vivo.', need: { 'Prisma Vivo': 1 }, rw: { money: 50e6, xp: 200e3, shards: 1000 } }
  ];
  const POTIONS = [
    { id: 'luck1', n: 'Poción de Suerte', fx: { luckP: .5 }, min: 5, cost: 2000, cur: '$' }, { id: 'cap1', n: 'Poción de Capacidad', fx: { capP: .3 }, min: 5, cost: 3000, cur: '$' },
    { id: 'str1', n: 'Poción de Fuerza', fx: { strP: .5 }, min: 5, cost: 2500, cur: '$' }, { id: 'sell1', n: 'Poción del Mercader', fx: { sellP: .25 }, min: 5, cost: 5000, cur: '$' },
    { id: 'luck2', n: 'Gran Poción de Suerte', fx: { luckP: 1 }, min: 10, cost: 30, cur: 'f' }, { id: 'cap2', n: 'Gran Poción de Capacidad', fx: { capP: .6 }, min: 10, cost: 20, cur: 'f' },
    { id: 'sell2', n: 'Gran Poción del Mercader', fx: { sellP: .5 }, min: 10, cost: 200, cur: 'f' },
    // hechizos (se pagan con esquirlas 💎)
    { id: 'hauto', spell: 1, ic: '🤖', n: 'Hechizo del Buscador Fantasma', d: 'Con AUTO prendido: cava todo PERFECTO, camina solo al agua, sacude perfecto, vuelve y repite. Si activás la venta automática, vende solo cuando se llena la bolsa.', fx: { auto: 1, perfect: 1 }, min: 15, cost: 250, cur: 'f' },
    { id: 'hperf', spell: 1, ic: '🎯', n: 'Hechizo del Pulso Perfecto', d: 'Cada golpe de pala es PERFECTO, aunque sueltes fuera del verde.', fx: { perfect: 1 }, min: 10, cost: 80, cur: 'f' },
    { id: 'hwind', spell: 1, ic: '🌀', n: 'Hechizo del Remolino', d: 'Sacudís el doble de rápido.', fx: { shkSpdP: 1 }, min: 10, cost: 60, cur: 'f' },
    { id: 'hluck', spell: 1, ic: '🍀', n: 'Trébol Arcano', d: 'Suerte +200%.', fx: { luckP: 2 }, min: 10, cost: 150, cur: 'f' },
    { id: 'hmut', spell: 1, ic: '✨', n: 'Imán de Mutaciones', d: 'Las mutaciones salen 3 veces más.', fx: { modX: 3 }, min: 10, cost: 120, cur: 'f' },
    { id: 'hmidas', spell: 1, ic: '💰', n: 'Toque de Midas', d: 'Todo se vende +100%.', fx: { sellP: 1 }, min: 10, cost: 300, cur: 'f' },
    { id: 'hbag', spell: 1, ic: '🎒', n: 'Bolsillo sin Fondo', d: 'La bolsa tiene 50% más lugares.', fx: { bagP: .5 }, min: 15, cost: 100, cur: 'f' },
    { id: 'hstr', spell: 1, ic: '⛏', n: 'Brazo de Titán', d: 'Fuerza de cavar +150%: llenás la batea en menos golpes.', fx: { strP: 1.5 }, min: 10, cost: 70, cur: 'f' },
    { id: 'hfast', spell: 1, ic: '⚡', n: 'Pies de Liebre', d: 'Caminás 50% más rápido.', fx: { speedP: .5 }, min: 10, cost: 40, cur: 'f' }
  ];
  const TOTEMS = [{ id: 'tluck', n: 'Tótem de Suerte', fx: 'luck', cost: 300 }, { id: 'tstr', n: 'Tótem de Fuerza', fx: 'str', cost: 180 }];
  // Eventos: cielo propio (top/bot), mutación exclusiva (mut, chance por mineral) y efectos
  const EVENTS = [
    { k: 'meteor', n: 'Lluvia de meteoritos', d: 'Suerte x2, más esquirlas y mutación Meteórica', top: 0x2a1060, bot: 0x9a6ad0, mut: 'Meteórico', mc: .1, luck: 2, wx: 'meteors', col: '#7a3ad0' },
    { k: 'rapids', n: 'Correntada', d: 'Doble de minerales en Río Fortuna y Delta Fortuna', top: 0x2a6ad0, bot: 0xa8dcff, wx: 'rain', col: '#2a7ad0' },
    { k: 'flare', n: 'Llamarada solar', d: 'Modificadores x2, minerales más grandes y mutación Solar', top: 0xe8702a, bot: 0xffd08a, mut: 'Solar', mc: .12, modX: 2, size: .3, col: '#e87a20' },
    { k: 'void', n: 'Grieta del Vacío', d: 'Portal en Río Fortuna: sale de todo y el modificador del Vacío x10', top: 0x12002a, bot: 0x4a1a7a, night: true, col: '#4a1a9a' },
    { k: 'blood', n: 'Luna de sangre', d: 'Suerte x1.5 y mutación Sangrienta x4', top: 0x3a0008, bot: 0xa01a20, mut: 'Sangriento', mc: .1, luck: 1.5, night: true, col: '#b01a2a' },
    { k: 'aurora', n: 'Aurora boreal', d: 'Suerte x2 en Río Helado y Cumbre Helada, mutación Boreal x3', top: 0x0a3a3a, bot: 0x5affb0, mut: 'Boreal', mc: .12, coldLuck: 2, night: true, wx: 'stars', col: '#1aa07a' },
    { k: 'eclipse', n: 'Eclipse', d: 'Todo se oscurece: suerte x1.3 y mutación Eclipsada x5 (rara)', top: 0x05030a, bot: 0x2a2040, mut: 'Eclipsado', mc: .05, luck: 1.3, night: true, wx: 'stars', col: '#3a2a5a' },
    { k: 'rainbow', n: 'Arcoíris', d: 'Minerales 25% más grandes y mutación Arcoíris x3', top: 0x6ab0ff, bot: 0xffd8f4, mut: 'Arcoíris', mc: .12, size: .25, col: '#e06ad0' },
    { k: 'snow', n: 'Nevada', d: 'Cae nieve en todo el mapa: capacidad +20% y mutación Helada x2.5', top: 0x8a9aaa, bot: 0xe8eef4, mut: 'Helado', mc: .14, cap: .2, wx: 'snow', col: '#6a8aa0' },
    { k: 'storm', n: 'Tormenta eléctrica', d: 'Rayos y lluvia: modificadores x2 y mutación Tormentosa', top: 0x1a2028, bot: 0x5a6470, mut: 'Tormentoso', mc: .12, modX: 2, wx: 'storm', col: '#4a5a6a' },
    { k: 'golden', n: 'Hora dorada', d: 'Venta +50% y mutación Dorada x2', top: 0xd08a2a, bot: 0xffe0a0, mut: 'Dorado', mc: .14, sell: .5, col: '#d0a020' }
  ];
  const MSTAT = { luck: 'Suerte', cap: 'Capacidad', size: 'Tamaño', sell: 'Venta', digSpd: 'Vel. de cavar', shakeSpd: 'Vel. de sacudir', shakeStr: 'Fuerza de sacudir', digStr: 'Fuerza de cavar', mod: 'Modificadores', speed: 'Velocidad', luckcap: 'Suerte y capacidad' };
  return { RAR, M, byName, MODS, ZONES, lootTable, PANS, SHOVELS, BAGS, SLUICES, ENCH, RECIPES, QUESTS, POTIONS, TOTEMS, EVENTS, MSTAT };
})();
