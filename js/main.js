// Lógica de la página principal: tarjetas, agenda y búsqueda.
// Depende de js/data.js y js/utils.js (cargados antes en index.html).

// ================= TARJETAS DE EVENTOS =================
function eventCard(ev) {
  const d = parseDate(ev.date);
  const soldOut = ev.status === 'agotado';
  const badge = BADGES[ev.status];
  const isPack = ev.promo === '2x1';
  const minPrice = Math.min(...ev.zones.map(z => z.price));

  const zonesHtml = ev.zones.map(z => `
    <li class="flex justify-between items-baseline gap-4 py-2 border-b border-outline-variant/15 last:border-0">
      <span>
        <span class="font-label-bold text-label-bold text-primary uppercase">${esc(z.name)}</span>
        ${z.note ? `<span class="block text-label-sm text-on-surface-variant mt-1">${esc(z.note)}</span>` : ''}
      </span>
      <span class="font-label-bold text-label-bold text-primary whitespace-nowrap">${formatPrice(z.price)}${isPack ? '<span class="text-on-surface-variant font-body-md text-label-sm"> × 2</span>' : ''}</span>
    </li>`).join('');

  return `
    <article id="evento-${esc(ev.id)}" class="group bg-surface-container overflow-hidden flex flex-col scroll-mt-24 transition-shadow duration-500">
      <div class="relative aspect-square overflow-hidden">
        <div class="absolute top-4 left-4 z-10">
          <span class="bg-surface-container-lowest text-scarlet px-4 py-1 font-label-bold text-label-sm uppercase">${String(d.getDate()).padStart(2,'0')} ${MONTHS_SHORT[d.getMonth()]}</span>
        </div>
        <div class="absolute top-4 right-4 z-10 flex gap-2">
          ${isPack ? `<span class="bg-bright-gray text-eerie-black px-3 py-1 font-label-bold text-label-sm uppercase">2 × 1</span>` : ''}
          ${badge ? `<span class="${badge.cls} px-3 py-1 font-label-bold text-label-sm uppercase">${badge.text}</span>` : ''}
        </div>
        ${cover(ev, soldOut)}
      </div>

      <div class="p-stack-lg flex-grow flex flex-col">
        <h3 class="font-headline-md text-headline-md text-primary uppercase">${esc(ev.title)}</h3>
        ${ev.subtitle ? `<p class="text-label-sm text-on-surface-variant mt-1">${esc(ev.subtitle)}</p>` : ''}
        <div class="flex items-center gap-2 text-on-surface-variant mt-3 mb-4">
          <span class="material-symbols-outlined text-sm">location_on</span>
          <span class="text-label-sm uppercase">${esc(ev.venue)}, ${esc(ev.city)}</span>
        </div>

        <ul class="mb-4">${zonesHtml}</ul>
        ${isPack ? `<p class="text-label-sm text-on-surface-variant mb-2">Precio por 2 entradas.</p>` : ''}
        ${ev.delivery ? `<p class="flex items-center gap-2 text-label-sm text-on-surface-variant mb-2"><span class="material-symbols-outlined text-sm">schedule</span>${esc(ev.delivery)}</p>` : ''}

        <div class="mt-auto flex justify-between items-end border-t border-outline-variant/20 pt-5">
          <span class="whitespace-nowrap ${soldOut ? 'opacity-50' : ''}">
            <span class="block text-label-sm text-on-surface-variant">Desde</span>
            <span class="font-display-xl text-headline-md text-primary">${formatPrice(minPrice)}</span>
          </span>
          ${soldOut
            ? `<span class="text-on-surface-variant font-label-bold text-label-sm uppercase">Agotado</span>`
            : `<a href="${eventUrl(ev)}" class="shrink-0 text-scarlet font-label-bold text-label-sm uppercase flex items-center gap-2 hover:gap-4 transition-all">Reservar<span class="material-symbols-outlined">arrow_forward</span></a>`}
        </div>
      </div>
    </article>`;
}

function renderEvents(filter = '') {
  const q = filter.trim().toLowerCase();
  const list = EVENTS
    .filter(ev => !q || [ev.title, ev.subtitle, ev.venue, ev.city, ...ev.zones.map(z => z.name)]
      .some(v => v && v.toLowerCase().includes(q)))
    .sort((a, b) => parseDate(a.date) - parseDate(b.date));
  document.getElementById('events-grid').innerHTML = list.map(eventCard).join('');
  document.getElementById('events-empty').classList.toggle('hidden', list.length > 0);
}

// ================= AGENDA =================
const monthKey = (d) => d.getFullYear() * 12 + d.getMonth();
const today = new Date(); today.setHours(0, 0, 0, 0);

// Meses que tienen conciertos, en orden, con su cantidad
const agendaMonths = [...EVENTS.reduce((map, ev) => {
  const k = monthKey(parseDate(ev.date));
  return map.set(k, (map.get(k) || 0) + 1);
}, new Map())].sort((a, b) => a[0] - b[0]);

// Mes inicial: el del próximo concierto (o el primero si ya pasaron todos)
const nextEvent = [...EVENTS].sort((a, b) => parseDate(a.date) - parseDate(b.date))
  .find(ev => parseDate(ev.date) >= today);
let agendaMonth = nextEvent ? monthKey(parseDate(nextEvent.date)) : (agendaMonths[0]?.[0] ?? monthKey(today));
let selectedDate = null; // 'AAAA-MM-DD' del día elegido

const eventsOfMonth = (k) => EVENTS
  .filter(ev => monthKey(parseDate(ev.date)) === k)
  .sort((a, b) => parseDate(a.date) - parseDate(b.date));

function renderMonthTabs() {
  document.getElementById('agenda-months').innerHTML = agendaMonths.map(([k, count]) => {
    const active = k === agendaMonth;
    return `<button type="button" role="tab" aria-selected="${active}" data-month="${k}"
      class="shrink-0 flex items-center gap-3 px-5 py-3 font-label-bold text-label-bold uppercase transition-colors
             ${active ? 'bg-scarlet text-primary' : 'bg-surface-container-high text-on-surface-variant hover:text-primary'}">
      ${capitalize(MONTHS[k % 12])}
      <span class="min-w-6 px-1.5 py-0.5 text-label-sm ${active ? 'bg-eerie-black/30' : 'bg-surface-container-highest'}">${count}</span>
    </button>`;
  }).join('');
}

function renderCalendar() {
  const year = Math.floor(agendaMonth / 12), month = agendaMonth % 12;
  document.getElementById('cal-title').textContent = `${MONTHS[month]} ${year}`;

  const idx = agendaMonths.findIndex(([k]) => k === agendaMonth);
  document.getElementById('cal-prev').disabled = idx <= 0;
  document.getElementById('cal-next').disabled = idx === -1 || idx >= agendaMonths.length - 1;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7; // la semana empieza en lunes
  const byDay = {};
  eventsOfMonth(agendaMonth).forEach(ev => (byDay[parseDate(ev.date).getDate()] ||= []).push(ev));

  let html = '';
  for (let i = 0; i < offset; i++) html += `<div aria-hidden="true"></div>`;
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const iso = `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const isToday = date.getTime() === today.getTime();
    const isPast = date < today;
    const evs = byDay[day];
    const base = 'h-12 sm:h-16 lg:h-20 flex flex-col p-1.5 sm:p-2 text-left overflow-hidden';

    if (evs) {
      const selected = iso === selectedDate;
      const names = evs.map(ev => ev.title).join(', ');
      html += `<button type="button" data-date="${iso}" aria-pressed="${selected}"
          aria-label="${day} de ${MONTHS[month]}: ${esc(names)}"
          class="${base} border-2 border-scarlet transition-colors
                 ${selected ? 'bg-scarlet text-primary' : 'bg-surface-container-highest text-primary hover:bg-french-wine'}
                 ${isPast ? 'opacity-40' : ''}">
          <span class="text-label-sm font-bold">${day}</span>
          <span class="mt-auto hidden lg:block text-[11px] font-bold uppercase truncate ${selected ? '' : 'text-scarlet'}">${esc(evs[0].title)}${evs.length > 1 ? ` +${evs.length - 1}` : ''}</span>
          <span class="mt-auto lg:hidden w-1.5 h-1.5 rounded-full ${selected ? 'bg-primary' : 'bg-scarlet'}"></span>
        </button>`;
    } else {
      html += `<div class="${base} bg-surface-container-low/60 ${isPast ? 'opacity-40' : ''} ${isToday ? 'ring-1 ring-bright-gray/60' : ''}">
          <span class="text-label-sm text-on-surface-variant">${day}</span>
        </div>`;
    }
  }
  document.getElementById('cal-grid').innerHTML = html;
}

function renderAgendaList() {
  const list = eventsOfMonth(agendaMonth);
  const el = document.getElementById('agenda-list');
  if (!list.length) {
    el.innerHTML = `<li class="bg-surface-container p-stack-lg text-on-surface-variant">No hay conciertos este mes.</li>`;
    return;
  }
  el.innerHTML = list.map(ev => {
    const d = parseDate(ev.date);
    const selected = ev.date === selectedDate;
    const soldOut = ev.status === 'agotado';
    const minPrice = Math.min(...ev.zones.map(z => z.price));
    return `<li data-date="${ev.date}" class="agenda-item flex gap-4 p-3 sm:p-4 cursor-pointer transition-colors
              ${selected ? 'bg-surface-container-highest ring-2 ring-scarlet' : 'bg-surface-container hover:bg-surface-container-high'}">
        <div class="shrink-0 w-16 flex flex-col items-center justify-center bg-surface-container-lowest py-2">
          <span class="text-label-sm uppercase text-on-surface-variant">${WEEKDAYS_SHORT[d.getDay()]}</span>
          <span class="font-display-xl text-headline-md text-primary leading-none my-1">${d.getDate()}</span>
          <span class="text-label-sm uppercase text-scarlet font-bold">${MONTHS_SHORT[d.getMonth()]}</span>
        </div>
        <div class="min-w-0 flex-grow flex flex-col">
          <div class="flex items-start justify-between gap-2">
            <h4 class="font-label-bold text-label-bold text-primary uppercase truncate">${esc(ev.title)}</h4>
            ${ev.promo === '2x1' ? `<span class="shrink-0 bg-bright-gray text-eerie-black px-2 py-0.5 font-label-bold text-label-sm">2 × 1</span>` : ''}
          </div>
          <span class="text-label-sm text-on-surface-variant truncate mt-1">${esc(ev.venue)}, ${esc(ev.city)}</span>
          <div class="mt-auto pt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <span class="text-label-sm text-on-surface-variant whitespace-nowrap">Desde <span class="font-label-bold text-primary">${formatPrice(minPrice)}</span></span>
            <span class="flex items-center gap-4">
              <a href="${eventUrl(ev)}" class="whitespace-nowrap text-label-sm text-on-surface-variant hover:text-primary underline underline-offset-4">Ver detalles</a>
              ${soldOut
                ? `<span class="text-label-sm uppercase font-bold text-on-surface-variant">Agotado</span>`
                : `<a href="${eventUrl(ev)}" class="text-scarlet font-label-bold text-label-sm uppercase hover:text-primary">Reservar</a>`}
            </span>
          </div>
        </div>
      </li>`;
  }).join('');
}

function renderAgenda() {
  renderMonthTabs();
  renderCalendar();
  renderAgendaList();
}

function setMonth(k) {
  agendaMonth = k;
  selectedDate = null;
  renderAgenda();
}

function selectDate(iso, { scrollList = false } = {}) {
  selectedDate = selectedDate === iso ? null : iso;
  renderCalendar();
  renderAgendaList();
  if (scrollList && selectedDate) {
    document.querySelector(`#agenda-list [data-date="${iso}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

document.getElementById('agenda-months').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-month]');
  if (btn) setMonth(Number(btn.dataset.month));
});
document.getElementById('cal-prev').addEventListener('click', () => {
  const i = agendaMonths.findIndex(([k]) => k === agendaMonth);
  if (i > 0) setMonth(agendaMonths[i - 1][0]);
});
document.getElementById('cal-next').addEventListener('click', () => {
  const i = agendaMonths.findIndex(([k]) => k === agendaMonth);
  if (i < agendaMonths.length - 1) setMonth(agendaMonths[i + 1][0]);
});
document.getElementById('cal-grid').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-date]');
  if (btn) selectDate(btn.dataset.date, { scrollList: true });
});
document.getElementById('agenda-list').addEventListener('click', (e) => {
  if (e.target.closest('a')) return; // el enlace de Reservar funciona normal
  const item = e.target.closest('.agenda-item');
  if (item) selectDate(item.dataset.date);
});

// ================= BÚSQUEDA =================
document.getElementById('search').addEventListener('input', (e) => {
  renderEvents(e.target.value);
  document.getElementById('eventos').scrollIntoView({ behavior: 'smooth' });
});

// ================= INICIO =================
renderEvents();
renderAgenda();
initWhatsAppWidget();