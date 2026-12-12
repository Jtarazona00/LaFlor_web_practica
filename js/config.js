/**
 * ============================================================
 *  LA FLOR — CONFIG
 *  ⚠️  No subir este archivo a repositorios públicos.
 *  Añade "config.js" a tu .gitignore en producción.
 * ============================================================
 */
const APP_CONFIG = Object.freeze({
  TOKEN:        "REEMPLAZAR_CON_TOKEN_REAL",
  API_BASE_URL: "https://api.midominio.com",
  ENDPOINTS: {
    PRODUCTOS:    "/productos",
    VENTAS:       "/ventas",
    BUSCAR_DNI:   "/cliente/dni",
    BUSCAR_RUC:   "/cliente/ruc",
  },
  PAGE_SIZE: 12,

  // ── Datos de la marca ────────────────────────────────────────
  TIENDA: {
    NOMBRE:        "Panadería Pastelería Cafetería La Flor",
    NOMBRE_CORTO:  "La Flor",
    SLOGAN:        "El sabor de siempre, hecho con amor",
    TELEFONO:      "+51 999 999 999",
    EMAIL:         "laflor@midominio.com",
    WHATSAPP:      "51999999999",
    HORARIO:       "Lun–Dom: 5:00 am – 10:00 pm",
  },

  // ── Sucursales ───────────────────────────────────────────────
  LOCALES: [
    {
      id:         1,
      nombre:     "Local Principal — Av. Metropolitana",
      direccion:  "Av. Metropolitana II, Trujillo, La Libertad",
      referencia: "A pocas cuadras del Mall Aventura Plaza",
      lat:        -8.0926322,
      lng:        -79.0479639,
      telefono:   "+51 999 999 999",
      horario:    "Lun–Dom: 5:00 am – 10:00 pm",
      mapsLink:   "https://maps.app.goo.gl/gjFgYbgcMAbkMxbf7",
      embedSrc:   "https://www.google.com/maps?q=-8.0926322,-79.0479639&hl=es&z=16&output=embed",
      principal:  true,
    },
    {
      id:         2,
      nombre:     "Local Vista Alegre",
      direccion:  "Vista Alegre, Trujillo, La Libertad",
      referencia: "Zona residencial Vista Alegre",
      lat:        -8.1006803,
      lng:        -79.0384445,
      telefono:   "+51 999 999 998",
      horario:    "Lun–Dom: 5:30 am – 10:00 pm",
      mapsLink:   "https://maps.app.goo.gl/PqcsjHG5v6xRDrf79",
      embedSrc:   "https://www.google.com/maps?q=-8.1006803,-79.0384445&hl=es&z=16&output=embed",
      principal:  false,
    },
    {
      id:         3,
      nombre:     "Local Buenos Aires",
      direccion:  "Buenos Aires Sur, Trujillo, La Libertad",
      referencia: "Sector Buenos Aires Sur",
      lat:        -8.1053286,
      lng:        -79.0389515,
      telefono:   "+51 999 999 997",
      horario:    "Lun–Dom: 6:00 am – 10:00 pm",
      mapsLink:   "https://maps.app.goo.gl/q4WDqNrE4JeBpuwh8",
      embedSrc:   "https://www.google.com/maps?q=-8.1053286,-79.0389515&hl=es&z=16&output=embed",
      principal:  false,
    },
    {
      id:         4,
      nombre:     "Local Las Quintanas",
      direccion:  "Las Quintanas, Trujillo, La Libertad",
      referencia: "Sector Las Quintanas",
      lat:        -8.1123772,
      lng:        -79.0339831,
      telefono:   "+51 999 999 996",
      horario:    "Lun–Dom: 6:00 am – 9:30 pm",
      mapsLink:   "https://maps.app.goo.gl/smSiyFe79ZXLkykt9",
      embedSrc:   "https://www.google.com/maps?q=-8.1123772,-79.0339831&hl=es&z=16&output=embed",
      principal:  false,
    },
    {
      id:         5,
      nombre:     "Local Sur — La Esperanza",
      direccion:  "Sector La Esperanza, Trujillo, La Libertad",
      referencia: "Zona La Esperanza",
      lat:        -8.128523,
      lng:        -79.0390672,
      telefono:   "+51 999 999 995",
      horario:    "Lun–Sáb: 6:00 am – 9:00 pm",
      mapsLink:   "https://maps.app.goo.gl/yD7HcUrytNKzCLdN7",
      embedSrc:   "https://www.google.com/maps?q=-8.128523,-79.0390672&hl=es&z=16&output=embed",
      principal:  false,
    },
  ],

  // ── Promo del pop-up de bienvenida ───────────────────────────
  // Aparece una vez por sesión (se reinicia al cerrar el navegador)
  PROMO: {
    activo:      true,
    titulo:      "🎉 ¡Bienvenido a La Flor!",
    subtitulo:   "Disfruta -20% en tu primera compra",
    descripcion: "Usa el código <strong>LAFLOR20</strong> al finalizar tu pedido y obtén 20% de descuento.",
    imagen:      "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?w=600&h=400&fit=crop",
    codigo:      "LAFLOR20",
    cta:         "Ver catálogo",
    ctaLink:     "catalogo.html",
    // Páginas donde puede aparecer (vacío = en todas)
    paginas:     ["index.html", "", "/"],
  },
});
