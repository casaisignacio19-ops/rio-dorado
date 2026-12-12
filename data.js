// Ruta de la Vida — datos: tablero, cartas, carreras, casas (todo en pesos de juego)
window.RD = (() => {
  const K = 1000;
  // Tablero: tramos con puntos del camino (x, z) y la lista de casilleros.
  // Tipos: pay (día de pago), act (carta de acción), life (ficha LIFE), baby, twins, stock (Bolsa), sue (Venganza),
  // gold (casillero dorado), stop:* (parada obligatoria)
  const SEG = {
    inicio:  { pts: [[-62, 46], [-62, 44]], sp: [], split: { a: 'uni', b: 'trabajo', q: '¿Universidad o trabajo?', la: '🎓 Universidad', da: 'Te endeudás $100.000 pero después elegís entre carreras que pagan mucho más.', lb: '💼 Trabajar ya', db: 'Arrancás a cobrar enseguida, con sueldos más bajos.' } },
    uni:     { pts: [[-62, 44], [-66, 30], [-58, 16], [-44, 12], [-34, 20], [-30, 32]], sp: ['act', 'act', 'life', 'act', 'act', 'act', 'life', 'act', 'stop:grad'], next: 'vida1', path: 'uni' },
    trabajo: { pts: [[-62, 44], [-52, 52], [-40, 50], [-30, 40]], sp: ['pay', 'act', 'act', 'pay'], next: 'vida1', path: 'trabajo' },
    vida1:   { pts: [[-30, 36], [-18, 46], [-2, 46], [10, 36], [8, 22], [-4, 14], [-10, 2]], sp: ['act', 'pay', 'act', 'life', 'stock', 'act', 'stop:boda', 'act', 'pay', 'baby', 'act', 'sue', 'pay'], split: { a: 'familia', b: 'aventura', q: '¿Familia o aventura?', la: '👨‍👩‍👧 Familia', da: 'Más bebés y fichas LIFE. Más tranquilo.', lb: '🌋 Aventura', db: 'Cartas más locas: se gana mucho o se pierde mucho. Tiene casillero dorado.' } },
    familia: { pts: [[-10, 2], [-26, -6], [-32, -20], [-20, -32], [-4, -32]], sp: ['baby', 'life', 'act', 'baby', 'pay', 'twins', 'life', 'act', 'pay'], next: 'vida2' },
    aventura:{ pts: [[-10, 2], [6, -6], [14, -20], [2, -32], [-4, -32]], sp: ['risk', 'gold', 'risk', 'pay', 'risk', 'life', 'risk'], next: 'vida2', risk: 1 },
    vida2:   { pts: [[-4, -32], [14, -44], [36, -40], [46, -24], [38, -8], [48, 8], [42, 22]], sp: ['stop:casa', 'pay', 'act', 'stock', 'baby', 'act', 'pay', 'life', 'sue', 'act', 'pay', 'act', 'gold', 'pay', 'life', 'act'], split: { a: 'seguro', b: 'riesgo', q: '¿Camino seguro o arriesgado?', la: '🛣️ Seguro', da: 'Días de pago y fichas LIFE.', lb: '🎰 Arriesgado', db: 'Más corto, dos casilleros dorados y cartas de riesgo.' } },
    seguro:  { pts: [[42, 22], [30, 34], [40, 46], [56, 44]], sp: ['pay', 'act', 'life', 'pay', 'act', 'life'], next: 'final' },
    riesgo:  { pts: [[42, 22], [58, 24], [66, 34], [56, 44]], sp: ['gold', 'risk', 'risk', 'gold'], next: 'final', risk: 1 },
    final:   { pts: [[56, 44], [64, 54], [50, 60], [36, 56]], sp: ['pay', 'act', 'life', 'pay', 'act', 'stop:fin'], next: null }
  };
  const CAREERS = [
    ['Mozo', 20], ['Repartidor', 25], ['Mecánico', 30], ['Peluquero', 30], ['Vendedor', 40], ['Artista', 40], ['Policía', 50], ['Futbolista', 60]
  ].map(([n, s]) => ({ n, s: s * K, uni: false }));
  const CAREERS_UNI = [
    ['Profesor', 50], ['Veterinario', 70], ['Contador', 70], ['Ingeniero', 80], ['Arquitecto', 80], ['Abogado', 90], ['Programador', 90], ['Médico', 100], ['Piloto', 110]
  ].map(([n, s]) => ({ n, s: s * K, uni: true }));
  const HOUSES = [
    ['Monoambiente', 60, 40, 90], ['Casita del barrio', 100, 80, 160], ['Departamento con vista', 150, 110, 230],
    ['Casa con pileta', 300, 220, 460], ['Casa en la playa', 450, 320, 720], ['Mansión', 800, 550, 1300]
  ].map(([n, p, lo, hi]) => ({ n, p: p * K, lo: lo * K, hi: hi * K }));
  // cartas de acción: m = plata (+/-), all = cobrás a cada jugador, life = te dan ficha LIFE
  const ACT = [
    ['Ganaste un concurso de baile', 20], ['Encontraste plata en una campera vieja', 5], ['Se rompió el auto', -15], ['Te robaron la bici', -5],
    ['Tu video se hizo viral', 40], ['Vendiste tus figuritas', 10], ['Te multaron por mal estacionado', -10], ['Pagás el arreglo del techo', -25],
    ['Te tocó un premio en la rifa del club', 30], ['Ganaste un torneo de truco', 15, 'life'], ['Cumpleaños: cada jugador te regala', 10, 'all'],
    ['Adoptaste un perro', -5, 'life'], ['Ayudaste en un incendio', 0, 'life'], ['Vacaciones en las sierras', -20], ['Bono de fin de año', 25],
    ['Vendiste una app', 60], ['Te picó una medusa', -5], ['Corriste una maratón', 0, 'life'], ['Tu equipo salió campeón, festejo', -10, 'life'],
    ['Heredaste de una tía lejana', 50], ['Arreglaste la compu de todo el barrio', 15], ['Te olvidaste de pagar la luz', -10]
  ].map(([t, m, f]) => ({ t, m: m * K, f }));
  const RISK = [
    ['Apostaste a un caballo y ganó', 120], ['Apostaste a un caballo y perdió', -80], ['Invertiste en cripto y explotó', 200], ['Invertiste en cripto y se desplomó', -100],
    ['Encontraste un tesoro buceando', 150, 'life'], ['Tu restaurante fracasó', -90], ['Ganaste un reality show', 180, 'life'], ['Accidente escalando: hospital', -70],
    ['Vendiste un cuadro tuyo a un millonario', 130], ['Te estafaron con un auto usado', -60]
  ].map(([t, m, f]) => ({ t, m: m * K, f }));
  // fichas LIFE: valor oculto hasta el final. La dorada es rarísima.
  const LIFE = [[50, 30], [100, 30], [150, 20], [200, 12], [250, 6], [1000, 2]]; // [miles, peso]
  const COLORS = [['Rojo', 0xe8343a], ['Azul', 0x2a6aff], ['Verde', 0x2ab35a], ['Amarillo', 0xffc21a], ['Violeta', 0x8a4aff], ['Naranja', 0xff7a1a], ['Rosa', 0xff5ab0], ['Negro', 0x26262e], ['Blanco', 0xf2f2f2], ['Celeste', 0x3ad0ff]];
  const BOTS = ['Valen', 'Mica', 'Thiago', 'Sofi', 'Bauti', 'Cami'];
  return { K, SEG, CAREERS, CAREERS_UNI, HOUSES, ACT, RISK, LIFE, COLORS, BOTS, START: 10 * K, UNI_COST: 100 * K, LOAN: 20 * K, LOAN_BACK: 25 * K, STOCK: 50 * K, STOCK_PAY: 10 * K, SUE: 100 * K, BABY_GIFT: 5 * K, BODA_GIFT: 10 * K };
})();
