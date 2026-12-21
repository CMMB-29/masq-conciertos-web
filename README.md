# +Q Conciertos · Venta de entradas

<p align="center"><img src="docs/portada.jpg" alt="Venta de entradas para conciertos" width="100%"></p>

<p align="center">
<img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white" alt="HTML5">
<img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
<img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript">
<img src="https://img.shields.io/badge/Responsive-celular_primero-black" alt="Responsive">
</p>

> Proyecto real: **[masqconciertos.com](https://masqconciertos.com)**. Mejoras desarrolladas por **Carlos Mosquera** (Al Toque Sistemas).

Sitio de una productora de conciertos en Lima: cartelera de eventos, página de cada concierto con su mapa de zonas y precios, y un flujo de compra guiado que termina en WhatsApp.

## Pantallas

<p align="center"><img src="docs/pantallas.jpg" alt="El sitio en el celular" width="100%"></p>

## Qué incluye

- **Cartelera** con búsqueda y agenda mensual de conciertos.
- **Contenido basado en datos:** las páginas de los 8 conciertos se generan desde un solo archivo (`js/data.js`).
- **Mapas de zonas interactivos en SVG** (`js/mapas.js`) con precios y disponibilidad.
- **Flujo de reserva:** zona y cantidad, resumen del pedido, formulario con validación y envío por WhatsApp.
- **Responsivo y accesible**, con navegación por teclado y la identidad oscura de la marca.

## Estructura

```
index.html          inicio y cartelera
evento.html         detalle de cada concierto
js/data.js          eventos, zonas y precios
js/evento.js        lógica de la página de evento
js/mapas.js         mapa de zonas
css/                estilos (Tailwind compilado + propios)
assets/             imágenes y logos
```

Para verlo, abre la carpeta en Visual Studio Code y usa **Live Server** sobre `index.html`.

---

Desarrollado por **Carlos Mosquera** · Desarrollador Full Stack · [GitHub](https://github.com/CMMB-29)
