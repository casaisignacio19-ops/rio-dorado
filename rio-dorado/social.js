// Río Dorado 3D — otros buscadores, chat, charla con personajes y música jazz
(function () {
  const $ = id => document.getElementById(id), R = RD, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:()"']/g, ' ').replace(/\s+/g, ' ').trim();
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = () => G._S(), fmt = n => G.fmt(n);
  // ================= conocimiento del juego =================
  const MIN_N = R.M.map(m => ({ m, k: norm(m.n) })).sort((a, b) => b.k.length - a.k.length);
  const ZONE_AL = { 1: ['arroyo manso', 'arroyo'], 2: ['depositos del arroyo', 'depositos', 'deposito'], 3: ['rio fortuna'], 4: ['playa del ocaso', 'playa', 'ocaso'], 5: ['delta fortuna', 'delta'],
    6: ['gruta cristal', 'gruta', 'cristal'], 7: ['arenas volcanicas', 'arenas', 'volcanicas', 'volcan'], 8: ['rio helado', 'helado'], 9: ['cumbre helada', 'cumbre', 'montana', 'nieve'], 10: ['horno de magma', 'horno', 'magma', 'lava'], 12: ['oasis del desierto', 'oasis', 'desierto'], 13: ['caverna secreta', 'secreta', 'cascada'], 11: ['jardin sakura', 'jardin perdido', 'jardin', 'sakura', 'cerezos'] };
  const PLACES = [
    { k: ['pueblo dorado', 'pueblo'], n: 'Pueblo Dorado', x: -38, z: 36, d: 'el pueblo donde empezás: Mercader, Tendero, Mecánico, Herrera y Don Tito' },
    { k: ['fortuna'], n: 'Fortuna', x: 42, z: -6, d: 'el pueblo grande: Museo, Altar de Encantar, Alquimista, Vendedor de Esquirlas y otra tienda' },
    { k: ['museo', 'curadora'], id: 'curadora', d: 'ahí donás un mineral de cada tipo y te da bonus para siempre' },
    { k: ['altar', 'encantar', 'encantamiento', 'encanto'], id: 'altar', d: 'encanta tu batea si ofrecés una Prismita o una Eterita' },
    { k: ['herrera', 'herrero', 'forja', 'forjar', 'craftear', 'crafteo', 'joya', 'anillo', 'collar', 'amuleto'], id: 'herrero', d: 'forja anillos, collares y amuletos con minerales; si son más pesados sale con más estrellas' },
    { k: ['alquimista', 'pocion', 'pociones'], id: 'alquimista', d: 'vende pociones de suerte, capacidad, fuerza y venta que duran unos minutos' },
    { k: ['esquirla', 'esquirlas', 'totem', 'totems'], id: 'esquirlas', d: 'cambia esquirlas 💎 por tótems que duplican suerte o fuerza en un área' },
    { k: ['tasador', 'tasar', 'tasacion'], id: 'tasador', d: 'vuelve a tasar tus minerales: les cambia el peso o el modificador, a veces para mejor y a veces para peor' },
    { k: ['barquero', 'barco', 'isla', 'islas', 'ferry'], id: 'barquero', d: 'te lleva en barco a la Isla del Volcán (pala de dureza 4) y a la Isla Nevada (dureza 5). Está en el muelle de la playa' },
    { k: ['mecanico', 'canaleta', 'canaletas', 'sluice'], id: 'mecanico', d: 'vende canaletas que juntan minerales solas, aunque cierres el juego' },
    { k: ['tendero', 'tienda', 'batea', 'bateas', 'pala', 'palas', 'bolsa', 'mochila'], id: 'tendero', d: 'la tienda del pueblo: bateas, palas y bolsas. Hay más tiendas en Fortuna, la Gruta, el Volcán, la Cumbre y el Jardín' },
    { k: ['mercader', 'vender', 'vendo'], id: 'mercader', d: 'te compra los minerales. Hay mercaderes en cada zona grande' },
    { k: ['don tito', 'tito'], id: 'tito' }, { k: ['comerciante'], id: 'comerciante' }, { k: ['pescador'], id: 'pescador' }, { k: ['ingeniero'], id: 'ingeniero' }, { k: ['pirata'], id: 'pirata' },
    { k: ['viejo buscador', 'viejo'], id: 'viejo' }, { k: ['guardiana'], id: 'guardiana' }, { k: ['sacerdote'], id: 'sacerdote' }, { k: ['exploradora', 'explorador'], id: 'explorador' }, { k: ['botanica'], id: 'botanica' }
  ];
  function dirTo(x, z) { const p = W.player(), dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 12) return 'acá nomás, al lado tuyo';
    const a = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360, D = ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'][Math.round(a / 45) % 8];
    return `al ${D}, a unos ${Math.round(d / 5) * 5} metros (mirá el minimapa: arriba es el norte)` }
  const zoneNames = m => m.z.map(z => z === 99 ? 'la Grieta del Vacío (solo en ese evento)' : R.ZONES[z].n);
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  function mineralInfo(m) { return `${m.n} es ${R.RAR[m.r].n.toLowerCase()}, vale $${fmt(m.v)} por kg y sale en ${list(zoneNames(m))}` }
  function zoneInfo(z) { const Z = R.ZONES[z], p = W.ZPOS[z].dig, req = [`dureza ${Z.t}`]; if (Z.lv) req.push(`nivel ${Z.lv}`); if (Z.key) req.push(Z.key === 'cumbre' ? 'que la Exploradora te abra el paso' : 'la llave que da la Guardiana de la Cueva');
    const why = G.digZoneOK(z); const best = R.M.filter(m => m.z.includes(z)).sort((a, b) => b.r - a.r).slice(0, 3).map(m => m.n);
    return `${Z.n} queda ${dirTo(p[0], p[1])}. Pide ${list(req)}${why ? ` (a vos todavía te falta: ${why.toLowerCase()})` : ' y vos ya podés'}. Lo más raro que sale ahí: ${list(best)}` }
  function placeOf(pl) { if (pl.id) { const n = G.npcById(pl.id); return n ? { n: n.n, x: n.x, z: n.z } : null } return { n: pl.n, x: pl.x * W.K, z: pl.z * W.K } }
  function nextBuy() { const s = S(), out = [];
    const np = R.PANS.findIndex((p, i) => i > s.pan && !['pase', 'leyenda'].includes(p.shop) && !s.owned.pan.includes(i)), ns = R.SHOVELS.findIndex((p, i) => i > s.shovel && !s.owned.shovel.includes(i));
    const shopName = k => ({ pueblo: 'la tienda del Pueblo Dorado', fortuna: 'la tienda de Fortuna', gruta: 'la tienda de la Gruta', volcan: 'la Forja del Volcán', cumbre: 'el Refugio de la Cumbre', jardin: 'la tienda del Jardín' }[k]);
    if (np >= 0) { const p = R.PANS[np]; out.push(`la ${p.n} ($${fmt(p.p)}, en ${shopName(p.shop)}${p.lv ? ', nivel ' + p.lv : ''})${s.money >= p.p ? ' que ya te alcanza' : ` (te faltan $${fmt(p.p - s.money)})`}`) }
    if (ns >= 0) { const p = R.SHOVELS[ns]; out.push(`la ${p.n} ($${fmt(p.p)}, dureza ${p.t}, en ${shopName(p.shop)})${s.money >= p.p ? ' que ya te alcanza' : ` (te faltan $${fmt(p.p - s.money)})`}`) }
    return out.length ? 'Lo próximo que te conviene es ' + list(out) : 'Ya tenés lo mejor que vende la tienda, ahora toca museo, joyas y encantamientos' }
  function bestZone() { let b = 1; for (let z = 1; z <= 11; z++) if (!G.digZoneOK(z)) b = z; return b }
  function advice() { const s = S(), st = G.stats(), tips = [];
    if (s.inv.length >= st.bag) tips.push('tenés la bolsa llena, andá a vender al Mercader');
    const q = R.QUESTS.find(q => !s.quests[q.id] && (!q.req || s.quests[q.req])); if (q) tips.push(`hay una misión de ${G.npcById(q.npc).n} (los "!" amarillos)`);
    const z = bestZone(); tips.push(`la mejor zona que podés trabajar es ${R.ZONES[z].n}`);
    tips.push(nextBuy().replace('Lo próximo que te conviene es ', 'comprarte '));
    return 'Mirá: ' + tips.slice(0, 3).join('; ') }
  const TOPICS = [
    [/dureza|tough/, () => 'La dureza es lo dura que es tu pala. Cada zona pide una mínima: si tu pala no llega, no podés cavar ahí. Fijate la dureza en el cartel de cada zona'],
    [/nivel|subir de nivel|xp|experiencia/, () => `Subís de nivel encontrando minerales (los raros dan mucha más XP), vendiendo y con misiones. Estás en nivel ${S().lv}. Algunas zonas piden nivel: la Gruta 10, el Horno 20, la Cumbre 25 y el Jardín 35`],
    [/suerte/, () => `La suerte hace que salgan minerales más raros. Tu suerte ahora es ${G.stats().luck.toFixed(1)}. Sube con mejores bateas, joyas, el museo, pociones, el tótem de suerte y la lluvia de meteoritos`],
    [/capacidad|cuanto entra/, () => `La capacidad es cuánto sedimento entra en la batea; más capacidad, más minerales por batea. La tuya es ${G.stats().cap}`],
    [/modificador|brillante|ardiente|iridiscente|irradiado|electrificado|sangriento|boreal|eclipsado|helado|tormentoso|dorado|solar/, () => 'Los modificadores (Brillante x1.2, Puro, Resplandeciente, Ardiente x2, Irradiado, Electrificado, Iridiscente x3.5 y del Vacío x10) multiplican el precio. Además cada evento trae su mutación: ' + R.MODS.filter(m => !m.w && m.n !== 'del Vacío').map(m => m.n + ' x' + m.x).join(', ') + ''],
    [/evento|meteor|vacio|llamarada|correntada|luna|aurora|eclipse|arcoiris|nevada|tormenta|hora dorada|mutacion/, () => { const e = G.eventNow(); return (e ? `Ahora mismo está ${e.n}: ${e.d}. ` : '') + 'Cada 8 minutos empieza un evento de 5 minutos, cada uno con su cielo y su mutación: ' + R.EVENTS.map(x => x.n + (x.mut ? ' (' + x.mut + ')' : '')).join(', ') }],
    [/mision|misiones|quest/, () => { const s = S(), q = R.QUESTS.filter(q => !s.quests[q.id] && (!q.req || s.quests[q.req])); return q.length ? `Tenés misiones con ${list([...new Set(q.map(x => G.npcById(x.npc).n))])}. Buscá los "!" amarillos` : 'Ya hiciste todas las misiones, sos un crack' }],
    [/plata|dinero|guita|ganar mas|ganar plata/, () => `La plata se hace vendiendo minerales al Mercader: precio por kg por peso, por el modificador. Para ganar más: zonas más difíciles, más suerte y capacidad, y bonus de venta. ${nextBuy()}`],
    [/sacud|shake/, () => 'Con la batea llena te metés al agua y mantenés apretado Sacudir. La fuerza de sacudir hace que termine más rápido y la velocidad baja la espera entre sacudidas'],
    [/cavar|cavo|como se juega|como juego/, () => 'En la orilla mantené apretado Cavar: la barra sube y si soltás en el verde es PERFECTO. Después al agua y girá el dedo sobre la batea para sacudir. También está el modo AUTO'],
    [/mejorar|estrellas|mejora/, () => 'La Herrera del Pueblo Dorado te mejora la batea y la pala hasta 5 estrellas: cada una sube los stats. Pide plata y minerales'],
    [/ranking|top|primero/, () => 'En Más → Ranking ves quién ganó más plata. Si llegás al #1 te dan 500 esquirlas'],
  ];
  // ================= personajes =================
  const NPCP = {
    mercader: ['un mercader amable que compra minerales', 'Compro todo lo que saques del río'], tendero: ['el tendero, vende bateas, palas y bolsas', 'Vendo herramientas'],
    mecanico: ['el mecánico, arma canaletas, habla técnico', 'Armo canaletas'], herrero: ['la herrera, ruda pero buena, forja joyas', 'Forjo joyas'],
    tito: ['Don Tito, un viejito buscador que enseña a los nuevos', 'Le enseño a los nuevos'], comerciante: ['un comerciante que colecciona gemas', 'Colecciono gemas finas'],
    alquimista: ['la alquimista, misteriosa, hace pociones', 'Hago pociones'], esquirlas: ['un vendedor de esquirlas de meteorito, místico', 'Vendo tótems a cambio de esquirlas'],
    altar: ['el espíritu del Altar de Encantar, habla solemne', 'Encanto bateas'], curadora: ['la curadora del museo, culta y apasionada', 'Cuido el museo'],
    pescador: ['un pescador tranquilo, preocupado por el río', 'Pesco y cuido el río'], ingeniero: ['el ingeniero, apurado con su generador', 'Arreglo el generador'],
    pirata: ['un pirata gracioso de la playa', 'Busco tesoros del mar'], viejo: ['un viejo buscador que busca una Painita hace 40 años', 'Busco una Painita'],
    guardiana: ['la guardiana de la gruta, seria y sabia', 'Cuido la gruta y la llave del jardín'], sacerdote: ['el sacerdote del fuego, dramático', 'Calmo al volcán'],
    explorador: ['la exploradora de montaña, aventurera', 'Abro el paso a la cumbre'], botanica: ['la botánica del jardín perdido, dulce', 'Estudio las plantas del jardín']
  };
  const persona = n => NPCP[n.id] || NPCP[n.id.replace(/\d+$/, '')] || ['un vecino', 'Vivo acá'];
  const BOTDEF = [
    { name: 'SrPepita', z: 1, st: 'veterano tranquilo que ayuda a los nuevos', shirt: 0x3a7a3a, hat: 'cowboy', beard: 0xaaaaaa },
    { name: 'Lucas_09', z: 1, st: 'nene de 12 entusiasta que escribe en minúscula y con muchos signos', shirt: 0xe8a020, hat: 'cap', hatC: 0xd03a3a },
    { name: 'NoobMaster', z: 2, st: 'novato que pregunta todo y se equivoca', shirt: 0x8a8a8a, hat: 'none' },
    { name: 'Martu.uwu', z: 3, st: 'chica amable que usa uwu y emojis', shirt: 0xff8ad0, hat: 'beanie', hatC: 0xffffff },
    { name: 'Rocky_Mineiro', z: 4, st: 'brasileño relajado que mezcla algo de portugués', shirt: 0x2a9a4a, hat: 'bandana', hatC: 0xffd23f },
    { name: 'Zafiro_King', z: 5, st: 'obsesionado con los zafiros, presumido', shirt: 0x2a4aff, hat: 'cap', hatC: 0x1a2a8a },
    { name: 'MegaPala3000', z: 6, st: 'nerd de las stats, habla con números', shirt: 0x5a3ab0, hat: 'hood', hatC: 0x3a2a6a },
    { name: 'xXGoldHunterXx', z: 7, st: 'competitivo, escribe con mayúsculas a veces, fanfarrón', shirt: 0x1a1a1a, hat: 'bandana', hatC: 0xffd23f },
    { name: 'ElCapoDelRio', z: 8, st: 'canchero porteño que se cree el mejor', shirt: 0x7ad8ff, hat: 'beanie', hatC: 0x2a5ad0 },
    { name: 'Dino_Digger', z: 10, st: 'fanático de los fósiles, quiere el Cráneo de Dinosaurio', shirt: 0xc05a1a, hat: 'cowboy', hatC: 0x5a3a1a }
  ];
  const PANBY = z => R.PANS[Math.min(R.PANS.length - 1, [0, 1, 2, 3, 4, 6, 8, 7, 8, 11, 10, 12][z])].n;
  let bots = [];
  function spawnBots() { bots = BOTDEF.map((d, i) => { const zp = W.ZPOS[d.z], o = [rnd(-3, 3), rnd(-3, 3)], ch = W.addChar({ ...d, x: zp.dig[0] + o[0], z: zp.dig[1] + o[1] });
    return { ...d, ch, state: 'dig', t: rnd(1, 5), off: o, pan: PANBY(d.z), hist: [] } }) }
  function botTick(dt) { if (G.fiesta) return; for (const b of bots) { const zp = W.ZPOS[b.z]; b.t -= dt;
    if (b.state === 'dig') { b.ch.act = 'dig'; if (b.t <= 0) { b.state = 'toPan'; b.tgt = [zp.pan[0] + rnd(-3, 3), zp.pan[1] + rnd(-3, 3)] } }
    else if (b.state === 'toPan') { if (W.walkChar(b.ch, dt, b.tgt[0], b.tgt[1], 4.5)) { b.state = 'shake'; b.t = rnd(4, 8) } }
    else if (b.state === 'shake') { b.ch.act = 'shake'; if (b.t <= 0) { const p = W.player(); if (Math.hypot(p.x - b.ch.x, p.z - b.ch.z) < 40) { const ms = R.M.filter(m => m.z.includes(b.z)), m = Math.random() < .12 ? pick(ms.filter(m => m.r >= 2)) || pick(ms) : pick(ms.filter(m => m.r <= 1)) || pick(ms); W.gemAt(b.ch.x, b.ch.y + 1.6, b.ch.z, parseInt(m.c.slice(1), 16), m.r); if (m.r >= 3 && Math.random() < .6) botSay(b, pick([`${low(m.n)}!!! por fin`, `me salió ${low(m.n)} jaja`, `${low(m.n)} de ${(rnd(.1, .9)).toFixed(2)} kg, nada mal`])) }
      b.state = 'toDig'; b.tgt = [zp.dig[0] + rnd(-3, 3), zp.dig[1] + rnd(-3, 3)] } }
    else if (b.state === 'toDig') { if (W.walkChar(b.ch, dt, b.tgt[0], b.tgt[1], 4.5)) { b.state = 'dig'; b.t = rnd(3, 7); b.ch.actT = 0 } } } }
  const low = t => t.toLowerCase();
  // ================= chat =================
  const chatLog = [];
  function chatAdd(who, txt, col, sys) { chatLog.push({ who, txt, col, sys }); if (chatLog.length > 60) chatLog.shift(); renderChat(); if (!chatOpen && !sys) { $('chatDot').style.display = 'block' } }
  function renderChat() { const html = chatLog.slice(-40).map(l => `<div class="cl${l.sys ? ' sys' : ''}">${l.who ? `<b style="color:${l.col || '#8fd0ff'}">${esc(l.who)}:</b> ` : ''}${esc(l.txt)}</div>`).join('');
    $('clog').innerHTML = html; $('clog').scrollTop = 1e6; const cm = $('cmini'); cm.classList.remove('hide'); clearTimeout(cm._t); cm._t = setTimeout(() => cm.classList.add('hide'), 5000); cm.innerHTML = chatLog.slice(-2).map(l => `<div class="cl">${l.who ? `<b style="color:${l.col || '#8fd0ff'}">${esc(l.who)}:</b> ` : ''}${esc(l.txt)}</div>`).join('') }
  function botSay(b, t, delay = 0) { setTimeout(() => { chatAdd(b.name, t); W.bubble(b.ch, t); b.hist.push({ role: 'assistant', content: t }); b.hist = b.hist.slice(-8) }, delay) }
  let chatOpen = false, pend = null, chatT = 14, busy = false;
  function nearestBot() { const p = W.player(); return bots.slice().sort((a, b) => Math.hypot(a.ch.x - p.x, a.ch.z - p.z) - Math.hypot(b.ch.x - p.x, b.ch.z - p.z))[0] }
  function ambient() { if (!bots.length) return; const s = S(), e = G.eventNow(), b = Math.random() < .5 ? nearestBot() : pick(bots), nick = s.nick;
    if (Math.random() < .45) { // pregunta al jugador
      const Q = [
        () => { const m = pick(R.M.filter(m => m.r >= 2 && m.r <= 4 && !m.z.includes(99))); return { k: 'where', m, q: `alguien sabe dónde sale ${m.n}?` } },
        () => ({ k: 'pan', q: `@${nick} qué batea tenés?` }),
        () => { const z = pick([3, 5, 6, 7, 8, 10]); return { k: 'been', z, q: `@${nick} ya fuiste a ${R.ZONES[z].n}?` } },
        () => ({ k: 'money', q: `@${nick} cuánta plata tenés?` }),
        () => ({ k: 'best', q: `@${nick} qué es lo mejor que sacaste?` })];
      const q = pick(Q)(); pend = { ...q, b, t: Date.now() }; botSay(b, q.q); return }
    const L = [e ? `${low(e.n)} ahora!! vamos` : 'cuándo es el próximo evento?', `${R.ZONES[b.z].n} está tranqui hoy`, 'me quedé sin lugar en la bolsa otra vez', 'alguien me pasa el truco del PERFECTO al cavar?', 'el museo te da re buenos bonus', 'admin abuse cuando??', 'quién encantó la batea con Cósmico? es real?', 'gg', `voy a juntar para la ${pick(R.PANS.slice(4)).n}`, 'la canaleta me junta mientras duermo jaja'];
    botSay(b, pick(L)) }
  // respuesta a preguntas pendientes de bots (sin IA)
  function answerPending(q, t) { const s = S(), yes = /^(si|sii+|obvio|dale|claro|ya|ok|sip)\b/.test(t), no = /^(no+|nop|nah|todavia no|nunca)\b/.test(t);
    if (q.k === 'where') { const zs = Object.keys(ZONE_AL).filter(z => ZONE_AL[z].some(a => t.includes(a))).map(Number); if (!zs.length) return /no se|ni idea/.test(t) ? `ah bueno, ya me fijo en la colección` : `mmm ¿en qué zona decís?`;
      return zs.some(z => q.m.z.includes(z)) ? `graciasss!! voy para ${R.ZONES[zs.find(z => q.m.z.includes(z))].n}` : `uhh no, me fijé y ahí no sale. sale en ${list(zoneNames(q.m))}` }
    if (q.k === 'pan') { const said = R.PANS.find(p => t.includes(norm(p.n).replace('batea ', ''))), real = R.PANS[s.pan]; if (said && said !== real) return `mentiraaa jaja, te veo la ${real.n}`; return `la ${real.n}? ${s.pan > R.PANS.indexOf(R.PANS.find(p => p.n === q.b.pan)) ? 'mejor que la mía, yo tengo la ' + q.b.pan : 'yo tengo la ' + q.b.pan + ', está buena'}` }
    if (q.k === 'been') { const was = !!s.zones[q.z]; if (yes && !was) return `mmm no te creo, ${R.ZONES[q.z].n} no está en tu mapa jaja`; if (yes || was) return `qué tal? a mí me salió algo bueno ahí`; return `andá cuando puedas, ${zoneInfo(q.z).split('.')[1] ? 'pide ' + R.ZONES[q.z].t + ' de dureza' : ''}` }
    if (q.k === 'money') { const n = (t.match(/\d+[\d.,]*\s*(k|m|b|t|mil|millones?)?/) || [])[0]; return n ? `${s.money > 1e6 ? 'una banda' : 'tranqui, ya vas a juntar'}. yo tengo más o menos $${fmt(1e3 * Math.pow(6, q.b.z))}` : `jaja no quiere decir. yo tengo $${fmt(1e3 * Math.pow(6, q.b.z))}` }
    if (q.k === 'best') { const b = s.stats.best; return b ? `${b.m}${b.mod ? ' ' + b.mod : ''} de $${fmt(b.v)}? ${b.v > 1e5 ? 'qué suerte!!' : 'bien ahí'}` : 'todavía nada? dale que ya sale algo' }
    return 'jaja dale' }
  // ================= cerebro local (sin IA) =================
  function localReply(who, t0, isBot) { const t = norm(t0), s = S(), nick = s.nick;
    if (!t) return '...';
    const m = MIN_N.find(x => t.includes(x.k)); const zk = Object.keys(ZONE_AL).find(z => ZONE_AL[z].some(a => new RegExp('\\b' + a + '\\b').test(t)));
    const pl = PLACES.find(p => p.k.some(k => new RegExp('\\b' + k + '\\b').test(t)));
    const ask = /\?|donde|como|cuanto|cuando|que|quien|cual|por que|sabes/.test(t0.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') + ' ' + t);
    if (/^(hola|holi|buenas|buen dia|buenas tardes|buenas noches|hey|ey|que onda|wenas)\b/.test(t) && t.split(' ').length <= 4) return isBot ? pick([`holaa ${nick}`, `buenas! todo bien?`, `ey ${nick} qué onda`]) : `¡Hola, ${nick}! ${persona(who)[1]}. ¿En qué te ayudo?`;
    if (/(sos|eres|son) (un |una )?(bot|ia|robot|npc|inteligencia)/.test(t)) return isBot ? pick(['jaja algo así, soy un bot de este server', 'bot pero con suerte']) : `Soy ${who.n}, de acá de la zona. ${persona(who)[1]}.`;
    if (/^(gracias|grax|muchas gracias|genial gracias|ok gracias)/.test(t)) return isBot ? pick(['de nada!!', 'nada bro', 'na, tranqui']) : '¡De nada! Volvé cuando quieras.';
    if (/^(chau|adios|nos vemos|me voy)/.test(t)) return isBot ? pick(['chauu', 'nos vemos!', 'bye']) : '¡Que te vaya bien en el río!';
    if (/(como estas|todo bien|como andas|como va)/.test(t) && !m && !zk) return isBot ? pick(['bien, acá cavando', `todo bien! en ${R.ZONES[who.z].n} sacando cosas`, 're bien, vos?']) : `Muy bien, gracias. ${persona(who)[1]}. ¿Vos cómo vas con la búsqueda?`;
    if (isBot && /(que batea|tu batea|que pala|tu pala)/.test(t)) return `tengo la ${who.pan}, la estoy usando en ${R.ZONES[who.z].n}`;
    if (isBot && /(donde estas|en que zona|donde andas)/.test(t)) return `estoy en ${R.ZONES[who.z].n}, ${dirTo(who.ch.x, who.ch.z)}`;
    if (isBot && /(cuanta plata|cuanto tenes|tu plata)/.test(t)) return `tengo como $${fmt(1e3 * Math.pow(6, who.z))}`;
    if (!isBot && /(que batea|que pala) (tenes|usas)/.test(t)) return `Yo ya no uso, pero vos tenés la ${R.PANS[s.pan].n} y la ${R.SHOVELS[s.shovel].n}.`;
    let mg = t.match(/^(a mi )?me (gusta|encanta)n? (el |la |los |las )?(.+)/); if (mg && !m && !zk) return isBot ? pick([`${mg[4]}? posta, a mí también`, `${mg[4]} es lo más jaja`]) : `¿${mg[4][0].toUpperCase() + mg[4].slice(1)}? ¡Qué bueno! A mí lo que más me gusta es ${pick(['ver brillar el oro en la batea', 'el ruido del río', 'una buena charla con los buscadores'])}.`;
    if (/(estoy aburrido|me aburro|que aburrido)/.test(t)) return isBot ? 'andá a la gruta, es re linda' : `Probá algo nuevo: ${advice().replace('Mirá: ', '')}.`;
    if (/(cuantos anos|tu edad|que edad)/.test(t)) return isBot ? pick(['13 jaja', 'no te digo jaja', 'los suficientes']) : 'Uff, más de los que me gustaría admitir. Llevo toda la vida en este río.';
    if (/(de donde sos|donde vivis)/.test(t)) return isBot ? pick(['de argentina, vos?', 'de lejos jaja']) : 'Vivo acá, en la zona. Nunca me fui del río.';
    if (/(chiste|contame algo|algo gracioso)/.test(t)) return pick(['¿Qué le dijo la pepita al buscador? ¡Me tenés en la palma de la batea!', '¿Por qué la pala nunca miente? Porque siempre va al fondo del asunto.', 'Un buscador encontró un diamante y lloró... de alegría, porque era un Diamante Rosa.']);
    if (/(te quiero|sos lo mas|sos genial|crack)/.test(t)) return isBot ? pick(['jaja gracias bro', 'vos sos crack']) : '¡Gracias! Vos también sos un gran buscador.';
    if (m) { const mm = m.m; if (/cuanto (vale|sale|cuesta|pagan)|precio/.test(t)) return `${mm.n} vale $${fmt(mm.v)} por kilo. ${R.RAR[mm.r].n}, sale en ${list(zoneNames(mm))}`;
      if (/(tengo|tenes|tienes)/.test(t)) return `Tenés ${G.count(mm.n)} ${mm.n} en la bolsa. ${mineralInfo(mm)}`; return mineralInfo(mm) + (isBot ? '' : '.') }
    if (zk) return zoneInfo(+zk);
    if (pl) { const p = placeOf(pl); if (who.id && pl.id && who.id.replace(/\d+$/, '') === pl.id) return `¡Soy yo! ${pl.d ? pl.d[0].toUpperCase() + pl.d.slice(1) : persona(who)[1]}.`; return `${p.n} está ${dirTo(p.x, p.z)}.${pl.d ? ' ' + pl.d[0].toUpperCase() + pl.d.slice(1) + '.' : ''}` }
    for (const [re, f] of TOPICS) if (re.test(t)) return f();
    if (/(que (compro|me compro|hago|me conviene|tengo que hacer))|consejo|ayuda|tip|ayudame|estoy perdido|no se que hacer/.test(t)) return advice();
    if (!isBot && /(quien sos|que haces|a que te dedicas|que vendes|de que trabajas)/.test(t)) return `Soy ${who.n}, ${persona(who)[0]}. ${persona(who)[1]}.`;
    if (!isBot && who.role === 'quest' && /(necesitas|que queres|pedido|que te traigo)/.test(t)) { const q = G.questsOf(who.id)[0]; return q ? `${q.d}` : 'Por ahora no necesito nada, ¡gracias!' }
    if (/(jaja|jsjs|xd|lol)/.test(t)) return isBot ? pick(['jajaja', 'xd', 'jsjsj']) : '¡Ja! Me hiciste reír.';
    if (/(boludo|tonto|idiota|pelotudo|feo|malo)/.test(t)) return isBot ? pick(['bueno tranqui', 'ok :(', 'qué te pasa jaja']) : 'Eh, tranquilo. Acá somos todos buscadores.';
    if (/^(si|no|ok|dale|bueno)$/.test(t)) return isBot ? pick(['dale', 'ok', 'joya']) : 'Bueno. ¿Algo más?';
    if (!ask) return isBot ? pick(['ahh mirá', 'posta?', 'jaja tal cual', 'ah re']) : pick(['¿Ah, sí? Contame más.', 'Mirá vos. Acá en el río también pasan cosas así.', 'Te entiendo. ¿Y en la búsqueda cómo te va?']);
    return isBot ? `no entendí jaja. preguntame dónde sale algún mineral o cómo llegar a una zona` : `Perdón, no te entendí bien. Preguntame por un mineral, una zona o qué te conviene hacer, y te digo.` }
  // ================= IA (Claude) si está disponible =================
  let sample = null;
  (async () => { try { if (window.claude && claude.use) sample = await claude.use('sample') } catch (e) { sample = null } })();
  function facts(who, txt) { const s = S(), st = G.stats(), t = norm(txt), f = [];
    const m = MIN_N.find(x => t.includes(x.k)); if (m) f.push(mineralInfo(m.m));
    const zk = Object.keys(ZONE_AL).find(z => ZONE_AL[z].some(a => t.includes(a))); if (zk) f.push(zoneInfo(+zk));
    const pl = PLACES.find(p => p.k.some(k => t.includes(k))); if (pl) { const p = placeOf(pl); f.push(`${p.n} está ${dirTo(p.x, p.z)}. ${pl.d || ''}`) }
    for (const [re, fn] of TOPICS) if (re.test(t)) f.push(fn());
    f.push(advice()); if (who.role === 'quest') { const q = G.questsOf(who.id)[0]; f.push(q ? `La misión que das ahora: "${q.t}": ${q.d}` : 'No tenés misiones pendientes para darle') }
    f.push(`Jugador: ${s.nick}, nivel ${s.lv}, $${fmt(s.money)}, ${fmt(s.shards)} esquirlas, batea ${R.PANS[s.pan].n}, pala ${R.SHOVELS[s.shovel].n} (dureza ${st.t}), suerte ${st.luck.toFixed(1)}, bolsa ${s.inv.length}/${st.bag}, ${Object.keys(s.museum).length} en el museo, zonas descubiertas: ${Object.keys(s.zones).map(z => R.ZONES[z].n).join(', ')}.` + (s.stats.best ? ` Mejor hallazgo: ${s.stats.best.m}.` : ''));
    const e = G.eventNow(); f.push(e ? `Evento ahora: ${e.n} (${e.d})` : 'No hay evento ahora');
    return f }
  const WORLD = 'Río Dorado es un juego de buscar minerales: se cava en la orilla, se sacude la batea en el agua y se vende al Mercader. Zonas (dureza/nivel): ' + R.ZONES.slice(1).map(z => `${z.n} (${z.t}${z.lv ? '/nv' + z.lv : ''})`).join(', ') + '. Rarezas: común, poco común, raro, épico, legendario, mítico, exótico. Sistemas: museo (bonus por donar), herrera (joyas), altar (encantar con Prismita/Eterita), canaletas (minan solas), pociones, tótems, esquirlas, eventos cada 15 min.';
  async function aiReply(who, isBot, txt, hist) {
    if (!sample) return null;
    const desc = isBot ? `${who.name}, otro jugador del servidor (${who.st}), que ahora está en ${R.ZONES[who.z].n} con la ${who.pan}` : `${who.n}, ${persona(who)[0]}, un personaje del pueblo`;
    const rules = isBot ? 'Escribí como un jugador en el chat de Roblox: minúsculas, corto (máximo 20 palabras), argentino, sin comillas.' : 'Hablá en personaje, en español rioplatense, 1 o 2 oraciones (máximo 35 palabras), sin comillas ni tu nombre adelante.';
    const prompt = `Sos ${desc} en el videojuego Río Dorado. ${WORLD}\nDatos verdaderos y actuales (usalos, no inventes otros números ni lugares):\n- ${facts(who, txt).join('\n- ')}\n\n${rules} Respondé directamente a lo último que te dijo el jugador, con sentido y coherencia con la conversación. Si te pregunta algo del juego, usá los datos. Si no sabés algo, decilo en personaje. Si te habla de otra cosa, charlá normal y con onda.\n\nConversación:\n${hist.slice(-8).map(h => (h.role === 'user' ? s_nick() : 'Vos') + ': ' + h.content).join('\n')}\n${s_nick()}: ${txt}\nVos:`;
    try { const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 15000); const r = await sample(prompt, { modelTier: 'quick', cache: false, signal: ctl.signal }); clearTimeout(to);
      let out = (r && r.text || '').trim().replace(/^["“]|["”]$/g, '').replace(/^vos:\s*/i, ''); return out ? out.slice(0, 240) : null }
    catch (e) { if (e && e.code === 'not_granted') sample = null; return null } }
  const s_nick = () => S().nick || 'Jugador';
  const casual = t => { t = t.replace(/ \(mirá el minimapa: arriba es el norte\)/g, '').replace(/\.$/, ''); return t[0].toLowerCase() + t.slice(1) };
  async function reply(who, isBot, txt, hist) { const r = await aiReply(who, isBot, txt, hist); if (r) return r; const l = localReply(who, txt, isBot); return isBot ? casual(l) : l }
  // ================= enviar en el chat =================
  async function chatSend(v) { const s = S(); v = v.trim().slice(0, 120); if (!v) return; chatAdd(s.nick, v, '#ffd23f'); const t = norm(v);
    if (/^nota\b/.test(t)) { G.addNote(v.replace(/^\s*nota\s*[:\-]?\s*/i, '')); setTimeout(() => chatAdd('', '📝 Nota guardada. Las ves en Más → Notas.', '#aaa', true), 300); return }
    if (/admin ?abuse/.test(t)) { const m = G.adminAbuse(); setTimeout(() => m ? chatAdd('Admin', `Tranqui, el próximo admin abuse se puede en ${m} min.`, '#ffd23f') : (chatAdd('Admin', '¡ADMIN ABUSE ACTIVADO! 10 minutos de suerte x10, venta x2 y mutaciones. ¡Miren el cielo!', '#ffd23f'), botSay(pick(bots), 'ADMIN ABUSE VAMOOOS', 900)), 600); return }
    let b = bots.find(x => t.includes(norm(x.name)) || t.includes(norm(x.name).replace(/[\d_.x]+/g, '').trim()) && norm(x.name).replace(/[\d_.x]+/g, '').trim().length > 3);
    const fresh = pend && Date.now() - pend.t < 90000; if (!b) b = fresh ? pend.b : nearestBot(); if (!b) return;
    b.hist.push({ role: 'user', content: v });
    setTimeout(() => chatAdd('', `${b.name} está escribiendo…`, '#888', true), 500);
    let r = null; if (fresh && pend.b === b && !sample) { r = answerPending(pend, t); pend = null } else { if (fresh && pend.b === b) { v = `(vos le habías preguntado: "${pend.q}") ${v}`; pend = null } r = await reply(b, true, v, b.hist) }
    setTimeout(() => { const i = chatLog.findIndex(l => l.sys && l.txt.startsWith(b.name)); if (i >= 0) chatLog.splice(i, 1); botSay(b, r) }, sample ? 200 : rnd(900, 2000)) }
  // ================= charla con personajes =================
  const npcHist = {};
  G.npcChatHTML = n => { const h = npcHist[n.id] || []; return `<div class="nchat"><h4>💬 Hablar con ${esc(n.n)}</h4><div class="nlog" id="nlog">${h.map(l => `<div class="${l.role === 'user' ? 'me' : 'np'}">${esc(l.content)}</div>`).join('') || `<div class="np mut">Escribile lo que quieras: preguntale dónde sale un mineral, cómo llegar a una zona o qué te conviene.</div>`}</div><form class="nform" onsubmit="G.npcSend(event)"><input id="nin" maxlength="160" placeholder="Decile algo a ${esc(n.n)}" autocomplete="off"><button>Enviar</button></form></div>` };
  let talking = null; G.onTalk = n => { talking = n; if (!npcHist[n.id]) { const hi = n.role === 'quest' && G.questsOf(n.id).length ? '¡Hola! Justo te necesitaba.' : pick([`¡Hola, ${s_nick()}!`, 'Buenas, buscador.', '¡Qué bueno verte!']); W.bubble(n, hi, 4) } };
  G.npcSend = async e => { e.preventDefault(); const n = talking, inp = $('nin'); if (!n || !inp) return; const v = inp.value.trim().slice(0, 160); if (!v || busy) return; inp.value = ''; busy = true;
    const h = npcHist[n.id] = npcHist[n.id] || []; h.push({ role: 'user', content: v }); const lg = $('nlog'); if (lg) { lg.innerHTML += `<div class="me">${esc(v)}</div><div class="np typing">…</div>`; lg.scrollTop = 1e6 }
    const r = await reply(n, false, v, h.slice(0, -1)); busy = false; h.push({ role: 'assistant', content: r }); if (npcHist[n.id].length > 30) npcHist[n.id].splice(0, 2);
    W.bubble(n, r, 6); const l2 = $('nlog'); if (l2 && talking === n) { const ty = l2.querySelector('.typing'); if (ty) ty.remove(); l2.innerHTML += `<div class="np">${esc(r)}</div>`; l2.scrollTop = 1e6; const i = $('nin'); i && i.focus() } };
  // ================= música jazz tranquila (generada) =================
  let mus = null;
  function startMusic() { const A = G.audio(); if (!A || mus) return; const ac = A.AC, out = ac.createGain(); out.gain.value = 0; out.connect(A.MG);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.connect(out);
    // reverb sencilla
    const cv = ac.createConvolver(), len = ac.sampleRate * 2.2, ir = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3) }
    cv.buffer = ir; const wet = ac.createGain(); wet.gain.value = .28; lp.connect(cv); cv.connect(wet); wet.connect(out);
    const hz = n => 440 * Math.pow(2, (n - 69) / 12);
    // F mayor: Fmaj7 Dm7 Gm7 C7 | Am7 D7 Gm7 C7 | Bbmaj7 Bbm6 Am7 D7 | Gm7 C7 Fmaj7 Fmaj7
    const CH = [[53, [0, 4, 7, 11, 14]], [50, [0, 3, 7, 10, 14]], [55, [0, 3, 7, 10, 14]], [48, [0, 4, 7, 10, 14]], [57, [0, 3, 7, 10, 14]], [50, [0, 4, 7, 10, 13]], [55, [0, 3, 7, 10, 14]], [48, [0, 4, 7, 10, 9]],
      [58, [0, 4, 7, 11, 14]], [58, [0, 3, 7, 9, 14]], [57, [0, 3, 7, 10, 14]], [50, [0, 4, 7, 10, 13]], [55, [0, 3, 7, 10, 14]], [48, [0, 4, 7, 10, 9]], [53, [0, 4, 7, 11, 14]], [53, [0, 4, 9, 11, 14]]];
    const SCALE = [65, 67, 69, 72, 74, 77, 79, 81]; const bpm = 68, beat = 60 / bpm;
    function ep(t, f, d, v) { const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2.003; const g2 = ac.createGain(); g2.gain.value = .12;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(v * .35, t + .4); g.gain.exponentialRampToValueAtTime(.0008, t + d);
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); o.start(t); o2.start(t); o.stop(t + d + .05); o2.stop(t + d + .05) }
    function bass(t, f, d) { const o = ac.createOscillator(), g = ac.createGain(), fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 500; o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.32, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(fl); fl.connect(g); g.connect(out); o.start(t); o.stop(t + d + .05) }
    const nb = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    function brush(t, v, d = .18) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; f.type = 'bandpass'; f.frequency.value = 5200; f.Q.value = .7;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .4); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + d + .02) }
    function vib(t, f, v) { const o = ac.createOscillator(), g = ac.createGain(), tr = ac.createOscillator(), tg = ac.createGain(); o.type = 'sine'; o.frequency.value = f; tr.frequency.value = 5; tg.gain.value = v * .3; tr.connect(tg); tg.connect(g.gain);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + 1.6); o.connect(g); g.connect(lp); o.start(t); tr.start(t); o.stop(t + 1.7); tr.stop(t + 1.7) }
    let bar = 0, next = ac.currentTime + .2, lastMel = 72;
    function schedBar(t0) { const [root, iv] = CH[bar % 16], nroot = CH[(bar + 1) % 16][0], sw = beat * .66;
      // piano eléctrico: acordes suaves en lugares que cambian
      const voi = iv.slice(1).map(i => hz(root + i + (root < 52 ? 12 : 0)));
      const hits = pick([[0], [0, 2.66], [1.66], [0, 3], [.66, 2.66]]); hits.forEach(h => voi.forEach((f, k) => ep(t0 + h * beat + k * .012, f, beat * 2.4, .045)));
      // contrabajo caminando
      const r = root - 24, tgt = nroot - 24, walk = [r, r + iv[2] - (iv[2] > 7 ? 12 : 0) + (Math.random() < .5 ? 0 : -5), r + iv[1], tgt + (Math.random() < .5 ? 1 : -1)];
      walk.forEach((n, i) => bass(t0 + i * beat, hz(n), beat * .95));
      // escobillas y ride
      for (let i = 0; i < 4; i++) { brush(t0 + i * beat, i % 2 ? .05 : .03, beat * .9); if (i % 2) brush(t0 + i * beat + sw, .02, .1) }
      // melodía de vibráfono, poquita
      if (bar % 4 !== 3 && Math.random() < .7) { const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { let idx = SCALE.indexOf(lastMel); if (idx < 0) idx = 3; idx = Math.max(0, Math.min(SCALE.length - 1, idx + pick([-2, -1, 1, 1, 2]))); lastMel = SCALE[idx];
        vib(t0 + (i * 1.33 + (Math.random() < .5 ? .66 : 0)) * beat, hz(lastMel), .05) } }
      bar++ }
    const iv = setInterval(() => { if (ac.state !== 'running') return; while (next < ac.currentTime + .6) { schedBar(next); next += beat * 4 } }, 150);
    mus = { out, iv }; G.music(S().set.mus) }
  G.music = on => { if (!mus) { if (on) startMusic(); return } const A = G.audio(); mus.out.gain.cancelScheduledValues(A.AC.currentTime); mus.out.gain.linearRampToValueAtTime(on ? .55 : 0, A.AC.currentTime + 1.5) };
  // ================= UI del chat =================
  function buildUI() {
    const tr = $('icons') || $('tr'), btn = document.createElement('button'); btn.className = 'ib'; btn.id = 'chatBtn'; btn.innerHTML = '💬<i>Chat</i><span id="chatDot"></span>'; tr.insertBefore(btn, $('ibmenu') || tr.firstChild);
    const box = document.createElement('div'); box.id = 'chat'; box.innerHTML = `<div id="clog"></div><form id="cform"><input id="cin" maxlength="120" placeholder="Escribí en el chat…" autocomplete="off"><button>➤</button></form>`; document.body.appendChild(box);
    const mini = document.createElement('div'); mini.id = 'cmini'; document.body.appendChild(mini);
    btn.onclick = () => { chatOpen = !chatOpen; box.classList.toggle('on', chatOpen); mini.style.display = chatOpen ? 'none' : ''; $('chatDot').style.display = 'none'; G.unlock(); if (chatOpen) { $('clog').scrollTop = 1e6; $('cin').focus() } };
    $('cform').onsubmit = e => { e.preventDefault(); const v = $('cin').value; $('cin').value = ''; chatSend(v) };
    ['pointerdown', 'touchstart'].forEach(ev => box.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
  }
  function init() { if (!window.W || !W.player || !W.player()) return setTimeout(init, 200);
    if (!W.addChar || !G.npcById || !G.digZoneOK) { // archivos viejos mezclados: limpiar y recargar una vez
      if (!sessionStorage.getItem('rd_fix')) { sessionStorage.setItem('rd_fix', '1'); const go = () => location.reload(); (window.caches ? caches.keys().then(k => Promise.all(k.map(n => caches.delete(n)))) : Promise.resolve()).then(go, go); } return }
    buildUI(); try { spawnBots() } catch (e) { console.error(e); bots = [] } chatAdd('', 'Hay más buscadores en el servidor. Escribí en el chat para hablarles (nombralos para elegir a quién). Escribí "admin abuse" si te animás.', '#aaa', true);
    setTimeout(() => botSay(pick(bots.slice(0, 2)), `hola ${s_nick()}! bienvenido al río`), 4000);
    let last = performance.now(); (function tick(t) { if (t - last < 33) { requestAnimationFrame(tick); return } const dt = Math.min(.05, (t - last) / 1000); last = t; try { botTick(dt); chatT -= dt; if (chatT <= 0) { chatT = rnd(25, 50); if (!busy) ambient() } } catch (e) { console.error(e) } requestAnimationFrame(tick) })(last);
    // reacción a hallazgos buenos
    G.onFind = (it, m) => { if (m.r >= 4 && Math.random() < .8) botSay(nearestBot(), pick([`@${s_nick()} QUÉ SUERTE, ${it.m}!!`, `no puede ser, ${low(it.m)}??`, `pasame un poco de tu suerte @${s_nick()}`]), 1500) };
    G.onLevel = l => { if (l % 5 === 0 && Math.random() < .7) botSay(pick(bots), `gg nivel ${l} @${s_nick()}`, 1200) };
    // música al primer toque
    const go = () => { G.unlock(); setTimeout(startMusic, 300) }; addEventListener('pointerdown', go, { once: true }); addEventListener('keydown', go, { once: true }) }
  init();
  G._bots = () => bots; G._local = localReply; G._chatSend = chatSend;
})();
