// ================= DATOS =================
// Cada concierto:
//   title     nombre del artista o evento
//   subtitle  (opcional) nombre del tour
//   date      'AAAA-MM-DD'
//   venue     local · city ciudad
//   promo     (opcional) '2x1' → el precio de cada zona es por 2 entradas
//   delivery  (opcional) nota de entrega de las entradas
//   status    'disponible' | 'ultimos' | 'agotado'
//   image     ruta de la foto del evento, p. ej. 'assets/img/eventos/blessd.jpg'
//             Si el archivo no existe todavía, la tarjeta muestra una portada con los colores de la marca.
//   zones     lista de zonas, de la más cercana al escenario a la más lejana: { name, price, note?, status?, map? }
//             (map: id de la zona en js/mapas.js, solo si en el mapa se llama distinto)
//
//   Datos para la página de reserva (evento.html). Si se dejan vacíos, esa parte no se muestra:
//   time         hora de inicio, p. ej. '21:00'
//   address      dirección del local
//   mapsUrl      enlace de Google Maps del local
//   minAge       edad mínima (número), p. ej. 18
//   description  texto corto sobre el concierto

const EVENTS = [
  {
    id: 'complices', title: 'Complices', date: '2026-10-16',
    venue: 'Arena Monumental', city: 'Lima',
    promo: '2x1', delivery: 'Entrega 5 días antes del evento', status: 'disponible', image: 'assets/img/eventos/complices.jpg',
    zones: [
      { name: 'Platinum', price: 390 },
      { name: 'VIP',      price: 280 },
    ],
    time: '', address: '', mapsUrl: '', minAge: null,
    description: '',
  },
  {
    id: 'blessd', title: 'Blessd', subtitle: 'Tour El Peor Hombre del Mundo Latam', date: '2026-10-29',
    venue: 'Costa 21', city: 'Lima',
    delivery: 'Entrega 5 días antes del evento', status: 'disponible', image: 'assets/img/eventos/blessd.jpg',
    zones: [
      { name: 'Platinum', price: 200 },
      { name: 'VIP',      price: 120 },
      { name: 'Tribuna',  price: 80 },
    ],
    time: '', address: '', mapsUrl: '', minAge: null,
    description: '',
  },
  {
    id: 'ken-y', title: 'Ken Y', date: '2026-10-30',
    venue: 'Arena 1', city: 'Lima',
    status: 'disponible', image: 'assets/img/eventos/ken-y.jpg',
    zones: [
      { name: 'Platinum', price: 560, note: 'Filas 2, 3 y 4' },
    ],
    time: '', address: '', mapsUrl: '', minAge: null,
    description: '',
  },
  {
    id: 'humbe', title: 'Humbe', date: '2026-11-01',
    venue: 'Costa 21', city: 'Lima',
    delivery: 'Entrega 5 días antes del evento', status: 'disponible', image: 'assets/img/eventos/humbe.jpg',
    zones: [
      { name: 'Platinum', price: 230, map: 'campo-a' }, // ← POR CONFIRMAR: en el mapa figura como Campo A
      { name: 'VIP',      price: 120, map: 'campo-b' }, // ← POR CONFIRMAR: en el mapa figura como Campo B
    ],
    time: '', address: '', mapsUrl: '', minAge: null,
    description: '',
  },
  {
    id: 'lima-latin-duo', title: 'Lima Latin Duo', date: '2026-11-07',
    venue: 'Estadio San Marcos', city: 'Lima',
    status: 'disponible', image: 'assets/img/eventos/lima-latin-duo.jpg',
    zones: [
      { name: 'Platinum', price: 650, note: 'Fila 20' },
    ],
    time: '', address: '', mapsUrl: '', minAge: null,
    description: '',
  },
  {
    id: 'soy-luna', title: 'Soy Luna Tour', date: '2026-11-20',
    venue: 'Arena 1 Park', city: 'Lima',
    status: 'disponible', image: 'assets/img/eventos/soy-luna.jpg',
    zones: [
      { name: 'Platinum', price: 700, note: 'Fila 1' },
    ],
    time: '', address: '', mapsUrl: '', minAge: null,
    description: '',
  },
  {
    id: 'omar-courtz', title: 'Omar Courtz', date: '2026-11-28',
    venue: 'Arena 1', city: 'Lima',
    status: 'disponible', image: 'assets/img/eventos/omar-courtz.jpg',
    zones: [
      { name: 'Campo A', price: 600 },
      { name: 'Campo B', price: 400 },
    ],
    time: '', address: '', mapsUrl: '', minAge: null,
    description: '',
  },
  {
    id: 'daniel-caesar', title: 'Daniel Caesar', date: '2026-12-08',
    venue: 'Costa 21', city: 'Lima',
    promo: '2x1', delivery: 'Entrega 5 días antes del evento', status: 'disponible', image: 'assets/img/eventos/daniel-caesar.jpg',
    zones: [
      { name: 'Platinum', price: 333 },
      { name: 'VIP',      price: 207 },
    ],
    time: '', address: '', mapsUrl: '', minAge: null,
    description: '',
  },
];

// Métodos de pago que se muestran en la página de reserva (edítalos)
const PAYMENT_METHODS = ['Yape', 'Plin', 'Transferencia bancaria'];

const WHATSAPP_NUMBER = '51960192614'; // ← tu número con código de país, sin "+"
const MONTHS = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const MONTHS_SHORT = ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];