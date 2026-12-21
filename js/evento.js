// Página de reserva: evento.html?id=<id del evento en data.js>
// Depende de js/data.js y js/utils.js (cargados antes en evento.html).

const MAX_QTY = 10;
const $ = (id) => document.getElementById(id);

const params = new URLSearchParams(location.search);
const ev = EVENTS.find(e => e.id === params.get('id'));

const today = new Date(); today.setHours(0, 0, 0, 0);
const state = { zone: null, qty: 1 };

// ================= EVENTO NO ENCONTRADO =================
function showNotFound() {
  ['ev-hero', 'ev-compra', 'ev-info'].forEach(id => $(id).classList.add('hidden'));
  $('ev-404').classList.remove('hidden');
  document.title = 'Concierto no encontrado — +Q Conciertos';
  renderOthers(null);
}

// ================= 1. PORTADA =================
function renderHero() {
  const d = parseDate(ev.date);
  const isPack = ev.promo === '2x1';
  const minPrice = Math.min(...ev.zones.map(z => z.price));
  const badge = BADGES[ev.status];

  const meta = [
    ['calendar_month', capitalize(formatLongDate(d))],
    ev.time && ['schedule', `${ev.time} h`],
    ['location_on', `${ev.venue}, ${ev.city}${ev.address ? ` · ${ev.address}` : ''}`],
    ev.minAge && ['person', `Solo mayores de ${ev.minAge} años`],
  ].filter(Boolean);

  $('ev-hero').innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter lg:gap-16 items-center">
      <div class="lg:col-span-5">
        <div class="relative aspect-square overflow-hidden">${cover(ev, ev.status === 'agotado')}</div>
      </div>

      <div class="lg:col-span-7">
        <div class="flex flex-wrap gap-2 mb-stack-md">
          <span class="bg-surface-container-high text-scarlet px-4 py-1 font-label-bold text-label-sm uppercase">${String(d.getDate()).padStart(2,'0')} ${MONTHS_SHORT[d.getMonth()]}</span>
          ${isPack ? `<span class="bg-bright-gray text-eerie-black px-3 py-1 font-label-bold text-label-sm uppercase">2 × 1</span>` : ''}
          ${badge ? `<span class="${badge.cls} px-3 py-1 font-label-bold text-label-sm uppercase">${badge.text}</span>` : ''}
        </div>

        <h1 class="font-display-xl text-headline-lg lg:text-display-xl text-primary uppercase leading-none break-words">${esc(ev.title)}</h1>
        ${ev.subtitle ? `<p class="font-label-bold text-headline-md text-scarlet uppercase mt-4">${esc(ev.subtitle)}</p>` : ''}

        <ul class="flex flex-col gap-3 mt-stack-lg">
          ${meta.map(([icon, text]) => `
            <li class="flex items-start gap-3 text-on-surface">
              <span class="material-symbols-outlined text-scarlet">${icon}</span><span>${esc(text)}</span>
            </li>`).join('')}
        </ul>

        ${ev.description ? `<p class="text-on-surface-variant mt-stack-lg max-w-prose">${esc(ev.description)}</p>` : ''}

        <div class="flex flex-wrap items-center gap-gutter mt-stack-lg">
          <a href="#ev-compra" class="bg-scarlet hover:bg-french-wine text-primary font-label-bold text-label-bold uppercase px-10 py-4 scarlet-glow transition-colors">
            Elegir entradas · desde ${formatPrice(minPrice)}
          </a>
          ${ev.mapsUrl ? `
            <a href="${esc(ev.mapsUrl)}" target="_blank" rel="noopener" class="flex items-center gap-2 text-on-surface-variant hover:text-primary font-label-bold text-label-bold uppercase">
              <span class="material-symbols-outlined">directions</span>Cómo llegar
            </a>` : ''}
        </div>
      </div>
    </div>`;
}

// ================= 2a. MAPA DE ZONAS =================
// Se dibuja solo según las zonas del evento: escenario arriba y una franja por zona,
// en el orden de data.js (la primera es la más cercana al escenario).
function renderMap() {
  // 1) Mapa propio del concierto (js/mapas.js)
  const venue = typeof MAPS !== 'undefined' && MAPS[ev.map || ev.id];
  if (venue) {
    const isPack = ev.promo === '2x1';
    $('ev-map').innerHTML = renderVenueMap(venue, (id) => {
      const index = ev.zones.findIndex(z => (z.map || zoneSlug(z.name)) === id);
      if (index < 0) return { state: 'off' };
      const z = ev.zones[index];
      return {
        index, name: z.name,
        price: formatPrice(z.price) + (isPack ? ' × 2' : ''),
        state: z.status === 'agotado' ? 'soldout' : state.zone === index ? 'selected' : 'available',
      };
    }) + (venue.note ? `<p class="text-label-sm text-on-surface-variant text-center mt-3">${esc(venue.note)}</p>` : '')
       + `<p class="flex flex-wrap justify-center gap-x-5 gap-y-1 text-label-sm text-on-surface-variant mt-3">
            <span class="flex items-center gap-2"><span class="w-3 h-3 bg-[#383536] border border-outline-variant"></span>Disponible</span>
            <span class="flex items-center gap-2"><span class="w-3 h-3 bg-scarlet"></span>Tu zona</span>
            <span class="flex items-center gap-2"><span class="w-3 h-3 bg-surface-container-low border border-surface-container-high"></span>No disponible</span>
          </p>`;
    return;
  }

  // 2) Si no hay mapa propio: mapa automático
  const W = 600, top = 120, rowH = 96, gap = 18;
  const n = ev.zones.length;
  const H = top + n * (rowH + gap) + 10;
  const C = W / 2;

  const rows = ev.zones.map((z, i) => {
    const y1 = top + i * (rowH + gap), y2 = y1 + rowH;
    const wTop = 300 + i * 90, wBot = wTop + 60;
    const pts = `${C - wTop/2},${y1} ${C + wTop/2},${y1} ${C + wBot/2},${y2} ${C - wBot/2},${y2}`;
    const soldOut = z.status === 'agotado';
    const selected = state.zone === i;
    const fill = soldOut ? '#252324' : selected ? '#F3163F' : '#383536';
    const stroke = selected ? '#F3163F' : soldOut ? '#2E2B2D' : '#4A4647';
    const text = soldOut ? '#6B6668' : '#EDEDED';
    return `
      <g class="zona ${soldOut ? '' : 'cursor-pointer'}" data-zone="${i}" ${soldOut ? '' : 'tabindex="0" role="button"'}
         aria-label="${esc(z.name)}, ${soldOut ? 'agotado' : formatPrice(z.price)}" aria-pressed="${selected}">
        <polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="2" class="transition-colors" />
        <text x="${C}" y="${y1 + rowH/2 - 4}" text-anchor="middle" fill="${text}" font-family="Conthrax, sans-serif" font-size="26">${esc(z.name.toUpperCase())}</text>
        <text x="${C}" y="${y1 + rowH/2 + 24}" text-anchor="middle" fill="${text}" font-family="Manrope, sans-serif" font-size="18" opacity=".85">${soldOut ? 'Agotado' : formatPrice(z.price) + (ev.promo === '2x1' ? ' × 2' : '')}</text>
      </g>`;
  }).join('');

  $('ev-map').innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" class="w-full max-w-xl mx-auto h-auto" role="group" aria-label="Mapa de zonas">
      <defs>
        <radialGradient id="glow" cx="50%" cy="0%" r="80%">
          <stop offset="0" stop-color="#F3163F" stop-opacity=".28" /><stop offset="1" stop-color="#F3163F" stop-opacity="0" />
        </radialGradient>
      </defs>
      <path d="M${C-150},90 L${C+150},90 L${W},${H} L0,${H} Z" fill="url(#glow)" />
      <rect x="${C-150}" y="24" width="300" height="60" rx="4" fill="#2E2B2D" stroke="#F3163F" stroke-width="2" />
      <text x="${C}" y="62" text-anchor="middle" fill="#EDEDED" font-family="Conthrax, sans-serif" font-size="20" letter-spacing="3">ESCENARIO</text>
      ${rows}
    </svg>`;
}

// ================= 2b. LISTA DE ZONAS =================
function renderZoneList() {
  const isPack = ev.promo === '2x1';
  $('ev-zones').innerHTML = ev.zones.map((z, i) => {
    const soldOut = z.status === 'agotado';
    const selected = state.zone === i;
    return `
      <button type="button" role="radio" aria-checked="${selected}" data-zone="${i}" ${soldOut ? 'disabled' : ''}
        class="flex items-center justify-between gap-4 p-4 text-left border-2 transition-colors
               ${selected ? 'border-scarlet bg-surface-container-highest' : 'border-transparent bg-surface-container hover:bg-surface-container-high'}
               disabled:opacity-40 disabled:cursor-not-allowed">
        <span class="flex items-center gap-3">
          <span class="w-5 h-5 rounded-full border-2 ${selected ? 'border-scarlet bg-scarlet' : 'border-outline-variant'} flex items-center justify-center">
            ${selected ? '<span class="w-2 h-2 rounded-full bg-primary"></span>' : ''}
          </span>
          <span>
            <span class="block font-label-bold text-label-bold text-primary uppercase">${esc(z.name)}</span>
            ${z.note ? `<span class="block text-label-sm text-on-surface-variant mt-1">${esc(z.note)}</span>` : ''}
          </span>
        </span>
        <span class="text-right whitespace-nowrap">
          <span class="block font-label-bold text-label-bold text-primary">${soldOut ? 'Agotado' : formatPrice(z.price)}</span>
          ${isPack && !soldOut ? `<span class="block text-label-sm text-on-surface-variant">por 2 entradas</span>` : ''}
        </span>
      </button>`;
  }).join('');
}

// ================= 2c. RESUMEN DEL PEDIDO =================
function renderSummary() {
  const z = ev.zones[state.zone];
  const isPack = ev.promo === '2x1';
  $('sum-zone').textContent = z ? z.name : 'Elige una zona';
  $('sum-unit').textContent = z ? (isPack ? `${formatPrice(z.price)} por pack 2 × 1` : `${formatPrice(z.price)} c/u`) : '';
  $('qty').textContent = state.qty;
  $('qty').title = isPack ? `${state.qty * 2} entradas` : '';
  $('sum-total').textContent = formatPrice(z ? z.price * state.qty : 0);
  $('qty-minus').disabled = state.qty <= 1;
  $('qty-plus').disabled = state.qty >= MAX_QTY;
  $('submit-btn').disabled = !z;
  if (z && isPack) $('sum-unit').textContent += ` · ${state.qty * 2} entradas`;
}

function selectZone(i) {
  const z = ev.zones[i];
  if (!z || z.status === 'agotado') return;
  state.zone = i;
  renderMap(); renderZoneList(); renderSummary();
  $('form-error').classList.add('hidden');
}

// ================= 3. INFORMACIÓN =================
function renderInfo() {
  const items = [
    ev.delivery && ['local_activity', 'Entrega de entradas', ev.delivery],
    PAYMENT_METHODS.length && ['payments', 'Métodos de pago', PAYMENT_METHODS.join(', ')],
    ev.promo === '2x1' && ['group', 'Promoción 2 × 1', 'Cada precio incluye 2 entradas de la misma zona.'],
    ev.minAge && ['person', 'Edad mínima', `Solo mayores de ${ev.minAge} años.`],
    ev.address && ['location_on', 'Dirección', `${ev.venue}: ${ev.address}`],
  ].filter(Boolean);
  if (!items.length) { $('ev-info').classList.add('hidden'); return; }

  $('ev-info').innerHTML = `
    <h2 class="font-headline-lg text-headline-lg text-primary uppercase mb-stack-lg">Antes de comprar</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
      ${items.map(([icon, title, text]) => `
        <div class="bg-surface-container p-stack-lg">
          <span class="material-symbols-outlined text-scarlet text-3xl">${icon}</span>
          <h3 class="font-label-bold text-label-bold text-primary uppercase mt-3 mb-2">${title}</h3>
          <p class="text-on-surface-variant">${esc(text)}</p>
        </div>`).join('')}
    </div>`;
}

// ================= 4. OTROS CONCIERTOS =================
function renderOthers(current) {
  const others = EVENTS
    .filter(e => e !== current && parseDate(e.date) >= today)
    .sort((a, b) => parseDate(a.date) - parseDate(b.date))
    .slice(0, 3);
  if (!others.length) { $('ev-otros').classList.add('hidden'); return; }

  $('ev-otros').innerHTML = `
    <h2 class="font-headline-lg text-headline-lg text-primary uppercase mb-stack-lg">${current ? 'Otros conciertos' : 'Próximos conciertos'}</h2>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter">
      ${others.map(o => {
        const d = parseDate(o.date);
        return `
          <a href="${eventUrl(o)}" class="group bg-surface-container hover:bg-surface-container-high transition-colors flex sm:flex-col">
            <div class="relative w-28 sm:w-full shrink-0 aspect-square overflow-hidden">${cover(o, o.status === 'agotado')}</div>
            <div class="p-4 flex flex-col justify-center">
              <span class="text-label-sm text-scarlet font-bold uppercase">${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}</span>
              <span class="font-label-bold text-label-bold text-primary uppercase mt-1">${esc(o.title)}</span>
              <span class="text-label-sm text-on-surface-variant mt-1">${esc(o.venue)}</span>
            </div>
          </a>`;
      }).join('')}
    </div>`;
}

// ================= ENVÍO DEL PEDIDO =================
function buildMessage(name, phone, email) {
  const z = ev.zones[state.zone];
  const d = parseDate(ev.date);
  const isPack = ev.promo === '2x1';
  const qtyText = isPack
    ? `${state.qty} ${state.qty === 1 ? 'pack' : 'packs'} 2×1 (${state.qty * 2} entradas)`
    : `${state.qty} ${state.qty === 1 ? 'entrada' : 'entradas'}`;
  return [
    'Hola, quiero hacer este pedido:',
    '',
    `🎤 ${ev.title}${ev.subtitle ? ` – ${ev.subtitle}` : ''}`,
    `📅 ${capitalize(formatLongDate(d))}${ev.time ? `, ${ev.time} h` : ''}`,
    `📍 ${ev.venue}, ${ev.city}`,
    `🎟️ ${z.name}${z.note ? ` (${z.note})` : ''} · ${qtyText}`,
    `💰 Total: ${formatPrice(z.price * state.qty).replace('\u00A0', ' ')}`,
    '',
    `Nombre: ${name}`,
    `Celular: ${phone}`,
    email ? `Correo: ${email}` : null,
  ].filter(v => v !== null).join('\n');
}

function onSubmit(e) {
  e.preventDefault();
  const name = $('f-name').value.trim();
  const phone = $('f-phone').value.replace(/[^\d+]/g, '');
  const email = $('f-email').value.trim();
  const error = (msg, field) => {
    $('form-error').textContent = msg;
    $('form-error').classList.remove('hidden');
    field?.focus();
  };
  if (state.zone === null) return error('Elige una zona para continuar.');
  if (name.length < 3) return error('Escribe tu nombre completo.', $('f-name'));
  if (phone.replace(/\D/g, '').length < 9) return error('Escribe un número de celular válido (9 dígitos).', $('f-phone'));
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return error('Revisa el correo o déjalo vacío.', $('f-email'));

  $('form-error').classList.add('hidden');
  window.open(waLink(buildMessage(name, phone, email)), '_blank', 'noopener');
}

// ================= VENTA CERRADA =================
function closeSales(message) {
  $('order-form').classList.add('hidden');
  $('ev-closed').textContent = message;
  $('ev-closed').classList.remove('hidden');
}

// ================= INICIO =================
if (!ev) {
  showNotFound();
} else {
  document.title = `${ev.title} — Reservar entradas | +Q Conciertos`;
  renderHero();
  renderMap();
  renderZoneList();
  renderSummary();
  renderInfo();
  renderOthers(ev);

  const isPast = parseDate(ev.date) < today;
  const allSoldOut = ev.status === 'agotado' || ev.zones.every(z => z.status === 'agotado');
  if (isPast) closeSales('Este concierto ya se realizó. Mira los próximos conciertos más abajo.');
  else if (allSoldOut) closeSales('Las entradas para este concierto están agotadas.');
  else {
    // Si solo hay una zona disponible, se selecciona sola
    const available = ev.zones.map((z, i) => z.status === 'agotado' ? -1 : i).filter(i => i >= 0);
    if (available.length === 1) selectZone(available[0]);

    // Zona preseleccionada desde la URL: evento.html?id=blessd&zona=vip
    const zParam = (params.get('zona') || '').toLowerCase();
    const zi = ev.zones.findIndex(z => z.name.toLowerCase() === zParam);
    if (zi >= 0) selectZone(zi);
  }

  // Clic o teclado en el mapa
  $('ev-map').addEventListener('click', (e) => {
    const g = e.target.closest('[data-zone]');
    if (g) selectZone(Number(g.dataset.zone));
  });
  $('ev-map').addEventListener('keydown', (e) => {
    const g = e.target.closest('[data-zone]');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectZone(Number(g.dataset.zone)); }
  });
  $('ev-zones').addEventListener('click', (e) => {
    const b = e.target.closest('[data-zone]');
    if (b) selectZone(Number(b.dataset.zone));
  });
  $('qty-minus').addEventListener('click', () => { state.qty = Math.max(1, state.qty - 1); renderSummary(); });
  $('qty-plus').addEventListener('click', () => { state.qty = Math.min(MAX_QTY, state.qty + 1); renderSummary(); });
  $('order-form').addEventListener('submit', onSubmit);
}

initWhatsAppWidget(ev ? `Hola, tengo una consulta sobre ${ev.title}.` : undefined);