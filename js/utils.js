// Funciones compartidas por index.html y evento.html.
// Depende de js/data.js (EVENTS, WHATSAPP_NUMBER, MONTHS, MONTHS_SHORT).

const BADGES = {
  ultimos: { text: 'Últimos cupos', cls: 'bg-scarlet text-primary' },
  agotado: { text: 'Agotado',       cls: 'bg-on-surface-variant text-eerie-black' },
};

const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const formatPrice = (n) => 'S/\u00A0' + n.toLocaleString('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Se usa api.whatsapp.com en lugar de wa.me: la redirección de wa.me estropea los emojis
// (llegan como "�"). Con este enlace directo los emojis llegan bien.
const waLink = (msg) => `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(msg)}`;

// Portada: la portada de marca queda siempre de fondo y la foto del evento encima.
// Si la foto no existe o no carga, se elimina y queda visible la portada de marca.
function cover(ev, soldOut) {
  const fallback = `
    <div class="absolute inset-0 flex items-end p-stack-lg"
         style="background: radial-gradient(120% 90% at 100% 0%, #F3163F 0%, #B5103C 35%, #191718 80%);">
      <span class="font-display-xl text-headline-lg text-primary/90 uppercase leading-none break-words">${esc(ev.title)}</span>
    </div>`;
  // Todas las fotos se muestran igual: marco cuadrado, la imagen COMPLETA al centro (sin recortes)
  // y, detrás, la misma imagen ampliada y desenfocada para rellenar los bordes.
  const photo = ev.image ? `
    <div class="absolute inset-0 overflow-hidden bg-eerie-black">
      <img src="${esc(ev.image)}" alt="" aria-hidden="true" loading="lazy" decoding="async"
           class="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-60" />
      <img src="${esc(ev.image)}" alt="${esc(ev.title)}" loading="lazy" decoding="async"
           onerror="this.parentElement.remove()"
           class="absolute inset-0 w-full h-full object-contain transition-transform duration-700 group-hover:scale-[1.03]" />
      <div class="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-eerie-black/70 to-transparent pointer-events-none"></div>
    </div>` : '';
  return `<div class="absolute inset-0 ${soldOut ? 'grayscale' : ''}">${fallback}${photo}</div>`;
}

const WEEKDAYS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const WEEKDAYS_SHORT = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const capitalize = (t) => t ? t[0].toUpperCase() + t.slice(1) : t;

// Enlace a la página de reserva de un evento: evento.html?id=blessd
const eventUrl = (ev) => `evento.html?id=${encodeURIComponent(ev.id)}`;

// "jueves 29 de octubre de 2026"
const formatLongDate = (d) => `${WEEKDAYS[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}`;

// Botón flotante de WhatsApp con su globo de mensaje
function initWhatsAppWidget(message = 'Hola Brian, tengo una consulta sobre los conciertos.') {
  const link = document.getElementById('wa-link');
  const bubble = document.getElementById('wa-bubble');
  if (!link) return;
  link.href = waLink(message);
  if (bubble) {
    setTimeout(() => bubble.classList.remove('hidden'), 2500);
    document.getElementById('wa-close')?.addEventListener('click', () => bubble.classList.add('hidden'));
  }
}