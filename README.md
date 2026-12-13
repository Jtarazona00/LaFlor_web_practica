# La Flor — Tienda web de panadería

Sitio web de práctica para **Panadería Pastelería Cafetería La Flor** (Trujillo, La Libertad): catálogo de productos, carrito de compras y flujo de pedido con recojo en tienda o delivery.

Es un sitio estático hecho con **HTML, CSS y JavaScript puro**, sin frameworks ni paso de compilación. Por ahora funciona con **datos simulados** (mock); la conexión con una API real está preparada pero comentada.

## Páginas

| Página | Contenido |
|---|---|
| `index.html` | Inicio: slider principal, destacados y pop-up promocional |
| `catalogo.html` | Catálogo con búsqueda, filtros por familia y grupo, rango de precio y ordenamiento |
| `checkout.html` | Finalizar pedido: datos del cliente, boleta o factura, tipo de entrega y código de descuento |
| `confirmacion.html` | Resumen del pedido registrado |
| `locales.html` | Los 5 locales en Trujillo con mapa de Google Maps |
| `nosotros.html` | Historia, misión y valores |

## Funcionalidades

- **Catálogo:** filtros por familia (Panificadora, Pastelería, Bebidas) y grupo, slider de precio, ordenamiento y filtros en la URL (`?familia=X&grupo=Y`).
- **Carrito:** se guarda en `localStorage`, aplica precio por mayor según la cantidad, valida el stock y calcula subtotal, descuento y total.
- **Checkout:** búsqueda de DNI (RENIEC) y RUC (SUNAT) con autocompletado del nombre, elección de local para recojo, observaciones y códigos de descuento.
- **Historial de pedidos:** guarda los últimos 50 pedidos en `localStorage`.
- **Burbuja flotante:** acceso directo a WhatsApp y a pedidos especiales o al por mayor.
- **Pop-up promocional:** aparece una vez por sesión del navegador.

## Estructura

```
laflor/
├── *.html              Páginas del sitio
├── css/
│   ├── variables.css   Variables del diseño (colores, tipografía) y estilos base
│   ├── layout.css      Estructura de las páginas
│   └── components.css  Componentes (cards, botones, modales…)
└── js/
    ├── config.js       Configuración: API, datos de la tienda, locales y promo
    ├── mock-data.js    Productos de ejemplo
    ├── api.js          Capa de acceso a datos (mock / API real)
    ├── carrito.js      Lógica del carrito
    ├── catalogo.js     Catálogo, filtros y ordenamiento
    ├── checkout.js     Formulario y envío del pedido
    ├── pedidos.js      Historial de pedidos
    ├── ui.js           Utilidades de interfaz (modales, toasts, navbar)
    ├── hero-slider.js  Slider de la portada
    ├── promo-popup.js  Pop-up promocional
    └── floating-bubble.js  Burbuja de WhatsApp
```

## Cómo ejecutarlo

No requiere instalación. Puedes abrir `index.html` directamente en el navegador, aunque es mejor usar un servidor local:

```bash
# Con Python
python -m http.server 8000

# o con Node.js
npx serve .
```

Después abre <http://localhost:8000>. En VS Code también sirve la extensión **Live Server**.

## Configuración

Los datos de la tienda, los locales y la promoción se editan en [`js/config.js`](js/config.js).

Para conectar con una API real:

1. En `js/config.js`, cambia `API_BASE_URL` y `TOKEN` por los valores reales.
2. En `js/api.js`, descomenta los bloques `fetch()` marcados como `FASE 3` y quita las respuestas simuladas.

> ⚠️ No subas un token real al repositorio. Antes de usar uno, añade `js/config.js` al `.gitignore` o carga el token de otra forma.

## Datos para probar

- **Códigos de descuento:** `LAFLOR20` (20 %), `DONBOLO` (20 %), `TORTA15` (15 %), `BOLO10` (10 %), `PAN5` (5 %).
- **DNI de ejemplo:** `12345678`, `45781234`, `87654321`. Cualquier otro DNI de 8 dígitos devuelve un usuario de demostración.
- **RUC de ejemplo:** `20512345678`, `10456789012`. Cualquier otro RUC de 11 dígitos que empiece con 10 o 20 devuelve una empresa de demostración.

## Estado del proyecto

- [x] Fase 1–2: catálogo, carrito y checkout con datos simulados
- [x] v3: búsqueda DNI/RUC, recojo en locales, historial de pedidos
- [ ] Fase 3: integración con la API real
