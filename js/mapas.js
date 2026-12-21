// Mapas de zonas de cada concierto, redibujados con la paleta de +Q Conciertos.
//
// Cómo se conecta con data.js:
//   - Cada concierto usa el mapa con su mismo id (MAPS['blessd'] para el evento 'blessd').
//     Para reutilizar el mapa de otro, en data.js añade  map: 'id-del-mapa'.
//   - Cada zona del mapa tiene un id (platinum, vip, campo-a…). Una zona de data.js se conecta
//     sola si su nombre coincide (VIP → vip, Campo A → campo-a). Si no coincide, en data.js
//     añade a la zona  map: 'id-de-la-zona-en-el-mapa'.
//   - Las zonas del mapa que no están en data.js se ven apagadas (no se venden).
//   - Si un concierto no tiene mapa aquí, se dibuja el mapa automático.

// Rectángulo con esquinas redondeadas como path
const rr = (x, y, w, h, r = 0) =>
  `M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x + r} Q${x},${y + h} ${x},${y + h - r} V${y + r} Q${x},${y} ${x + r},${y} Z`;
const poly = (...pts) => 'M' + pts.map(p => p.join(',')).join(' L') + ' Z';

const MAPS = {
  // ---------- BLESSD ----------
  'blessd': {
    viewBox: [600, 560],
    stage: { d: rr(150, 20, 300, 56, 4), label: [300, 56] },
    zones: [
      { id: 'platinum', label: 'Platinum', d: poly([140, 100], [460, 100], [475, 230], [125, 230]), at: [300, 165] },
      { id: 'vip',      label: 'VIP',      d: poly([120, 250], [480, 250], [495, 380], [105, 380]), at: [300, 315] },
      { id: 'tribuna',  label: 'Tribuna',  d: poly([100, 400], [500, 400], [515, 530], [85, 530]),  at: [300, 465] },
    ],
  },

  // ---------- COMPLICES · Arena Monumental ----------
  'complices': {
    viewBox: [600, 540],
    stage: { d: rr(170, 20, 260, 70, 6), label: [300, 62] },
    zones: [
      { id: 'platinum', label: 'Platinum', sub: 'Asientos numerados',
        d: poly([175, 110], [425, 110], [540, 175], [540, 300], [60, 300], [60, 175]), at: [300, 205] },
      { id: 'vip',      label: 'VIP',      d: rr(60, 318, 480, 105, 4), at: [300, 370] },
      { id: 'general',  label: 'General',  d: rr(60, 441, 225, 72, 4),  at: [172, 477] },
      { id: 'general',  label: 'General',  d: rr(315, 441, 225, 72, 4), at: [428, 477] },
    ],
    note: 'Mapa referencial.',
  },

  // ---------- DANIEL CAESAR · Costa 21 ----------
  'daniel-caesar': {
    viewBox: [600, 480],
    stage: { d: rr(170, 20, 260, 90, 6), label: [300, 72],
             wings: [rr(40, 20, 118, 90, 6), rr(442, 20, 118, 90, 6)] },
    zones: [
      { id: 'platinum', label: 'Platinum', d: rr(40, 130, 520, 170, 14), at: [300, 215] },
      { id: 'vip',      label: 'VIP',      d: rr(40, 318, 520, 140, 14), at: [300, 388] },
    ],
    access: [[62, 150]],
  },

  // ---------- HUMBE · Costa 21 ----------
  'humbe': {
    viewBox: [600, 520],
    stage: { d: poly([195, 20], [405, 20], [430, 76], [170, 76]), label: [300, 56] },
    zones: [
      { id: 'campo-a', label: 'Campo A', d: rr(40, 96, 520, 190, 4), at: [300, 191] },
      { id: 'campo-b', label: 'Campo B', d: rr(40, 306, 520, 190, 4), at: [300, 401] },
    ],
  },

  // ---------- LIMA LATIN DUO · Estadio San Marcos ----------
  'lima-latin-duo': {
    viewBox: [500, 690],
    // contorno del estadio
    base: [rr(20, 20, 460, 650, 230)],
    stage: { d: rr(175, 105, 150, 70, 6), label: [250, 146], size: 16 },
    zones: [
      { id: 'platinum', label: 'Platinum', sub: 'Numerado', size: 18,
        d: 'M175,195 L325,195 L325,440 A75,34 0 0 0 175,440 Z', at: [250, 320] },
      { id: 'vip', label: 'VIP',
        d: 'M175,452 A75,34 0 0 1 325,452 L325,480 A75,75 0 0 1 175,480 Z', at: [250, 492] },
      { id: 'oriente',   label: 'Oriente',   sub: 'Numerado', d: rr(62, 240, 95, 245, 6), at: [110, 362], rotate: -90 },
      { id: 'occidente', label: 'Occidente', sub: 'Numerado', d: rr(343, 240, 95, 245, 6), at: [390, 362], rotate: 90 },
      { id: 'tribuna', label: 'Tribuna',
        d: 'M42,500 L163,500 A87,87 0 0 0 337,500 L458,500 A208,160 0 0 1 42,500 Z', at: [250, 612] },
    ],
  },

  // ---------- OMAR COURTZ · Arena 1 ----------
  'omar-courtz': {
    viewBox: [600, 720],
    stage: { d: rr(170, 20, 260, 80, 4), label: [300, 67] },
    zones: [
      { id: 'campo-a', label: 'Campo A', d: rr(40, 122, 520, 280, 4), at: [300, 262] },
      { id: 'campo-b', label: 'Campo B', d: rr(40, 422, 520, 270, 4), at: [300, 557] },
    ],
    access: [[518, 360]],
    note: 'Las divisiones exactas pueden variar por producción y seguridad.',
  },

  // ---------- SOY LUNA TOUR · Arena 1 Park ----------
  'soy-luna': {
    viewBox: [600, 620],
    stage: { d: rr(200, 20, 200, 70, 6), label: [300, 62], size: 18 },
    zones: [
      { id: 'platinum', label: 'Platinum', sub: 'Numerado',
        d: poly([200, 110], [400, 110], [450, 140], [525, 190], [545, 250], [545, 335], [330, 335], [330, 250],
                [270, 250], [270, 335], [55, 335], [55, 250], [75, 190], [150, 140]), at: [300, 180] },
      { id: 'vip', label: 'VIP', sub: 'Numerado', d: rr(55, 352, 205, 150, 4), at: [157, 427] },
      { id: 'vip', label: 'VIP', sub: 'Numerado', d: rr(340, 352, 205, 150, 4), at: [443, 427] },
      { id: 'popular', label: 'Popular', sub: 'De pie', d: rr(55, 518, 205, 76, 4),  at: [157, 556] },
      { id: 'popular', label: 'Popular', sub: 'De pie', d: rr(340, 518, 205, 76, 4), at: [443, 556] },
    ],
    access: [[500, 280]],
  },
};

// Convierte el nombre de una zona en su id del mapa: "Campo A" → "campo-a"
const zoneSlug = (name) => name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Dibuja un mapa.
//   info(id) → { state: 'available' | 'selected' | 'soldout' | 'off', index, price, name }
//   Si no se pasa info, todas las zonas se dibujan como disponibles (útil para exportar).
function renderVenueMap(def, info = () => ({ state: 'available' })) {
  const [W, H] = def.viewBox;
  const COL = {
    base: '#1C1A1B', stage: '#2E2B2D', wing: '#252324',
    available: '#383536', selected: '#F3163F', soldout: '#2A2728', off: '#272425',
    stroke: '#4A4647', text: '#EDEDED', dim: '#6B6668',
  };

  const base = (def.base || []).map(d => `<path d="${d}" fill="${COL.base}" stroke="#2E2B2D" stroke-width="2"/>`).join('');
  const wings = (def.stage.wings || []).map(d => `<path d="${d}" fill="${COL.wing}"/>`).join('');
  const stage = `
    <path d="${def.stage.d}" fill="${COL.stage}" stroke="#F3163F" stroke-width="2"/>
    <text x="${def.stage.label[0]}" y="${def.stage.label[1]}" text-anchor="middle" fill="${COL.text}"
          font-family="Conthrax, sans-serif" font-size="${def.stage.size || 20}" letter-spacing="3">ESCENARIO</text>`;

  const zones = def.zones.map(z => {
    const s = info(z.id);
    const clickable = s.state === 'available' || s.state === 'selected';
    const fill = COL[s.state];
    const stroke = s.state === 'selected' ? COL.selected : s.state === 'off' ? '#2E2B2D' : COL.stroke;
    const txt = clickable ? COL.text : COL.dim;
    const [x, y] = z.at;
    const rot = z.rotate ? ` transform="rotate(${z.rotate} ${x} ${y})"` : '';
    // segunda línea: precio (y nombre de la zona si en el mapa se llama distinto)
    let second = z.sub || '';
    if (s.price != null) second = `${s.name && zoneSlug(s.name) !== z.id ? s.name + ' · ' : ''}${s.price}`;
    if (s.state === 'soldout') second = 'Agotado';
    const aria = `${z.label}${s.name && zoneSlug(s.name) !== z.id ? ` (${s.name})` : ''}, ${
      s.state === 'soldout' ? 'agotado' : s.state === 'off' ? 'no disponible' : s.price || ''}`;
    return `
      <g class="map-zone is-${s.state}" data-map-zone="${z.id}" ${s.index != null ? `data-zone="${s.index}"` : ''}
         ${clickable ? `tabindex="0" role="button" aria-pressed="${s.state === 'selected'}"` : ''} aria-label="${aria}">
        <path class="map-shape" d="${z.d}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <g${rot}>
          <text x="${x}" y="${second ? y - 4 : y + 8}" text-anchor="middle" fill="${txt}"
                font-family="Conthrax, sans-serif" font-size="${z.size || 22}">${z.label.toUpperCase()}</text>
          ${second ? `<text x="${x}" y="${y + 20}" text-anchor="middle" fill="${txt}" opacity=".85"
                font-family="Manrope, sans-serif" font-size="15">${second}</text>` : ''}
        </g>
      </g>`;
  }).join('');

  const access = (def.access || []).map(([x, y]) => `
    <g aria-label="Zona accesible para silla de ruedas">
      <rect x="${x}" y="${y}" width="24" height="24" rx="4" fill="#EDEDED"/>
      <circle cx="${x + 13}" cy="${y + 5.5}" r="2.2" fill="#191718"/>
      <path d="M${x + 12} ${y + 8.5} v6 h5 l2.5 5 M${x + 12} ${y + 11.5} h4.5 M${x + 9.5} ${y + 12} a5.2 5.2 0 1 0 6.5 7"
            fill="none" stroke="#191718" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="w-full h-auto" role="group" aria-label="Mapa de zonas">
    ${base}${wings}${stage}${zones}${access}
  </svg>`;
}

if (typeof module !== 'undefined') module.exports = { MAPS, renderVenueMap, zoneSlug };