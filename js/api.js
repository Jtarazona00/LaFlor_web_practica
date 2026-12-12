/**
 * ============================================================
 *  LA FLOR — API MODULE
 *  Fase 2.5: usa MOCK DATA + descuento global del API simulado
 *  Fase 3:   descomentar los fetch() reales
 * ============================================================
 */
const API = (() => {

  function _headers() {
    return {
      "Content-Type":  "application/json",
      "Authorization": `Bearer ${APP_CONFIG.TOKEN}`,
    };
  }

  // ── PRODUCTOS ──────────────────────────────────────────────────
  async function getProductos(buscar = "", familia = "", grupo = "") {
    /* FASE 3:
     * const params = new URLSearchParams();
     * if (buscar)  params.set("buscar",  buscar);
     * if (familia) params.set("familia", familia);
     * if (grupo)   params.set("grupo",   grupo);
     * const res = await fetch(`${APP_CONFIG.API_BASE_URL}${APP_CONFIG.ENDPOINTS.PRODUCTOS}?${params}`, { method: "GET", headers: _headers() });
     * if (!res.ok) throw new Error(`HTTP ${res.status}`);
     * return await res.json();
     */
    let data = [...MOCK_PRODUCTOS];
    if (buscar)  data = data.filter(p => p.NOMBRE_PRODUCTO.toLowerCase().includes(buscar.toLowerCase()) || p.DESCRIPCION_PRODUCTO.toLowerCase().includes(buscar.toLowerCase()));
    if (familia) data = data.filter(p => p.FAMILIA_PRODUCTO === familia);
    if (grupo)   data = data.filter(p => p.GRUPO_PRODUCTO   === grupo);
    return mockFetch(data);
  }

  // ── ENVIAR VENTA ───────────────────────────────────────────────
  async function postVenta(payload) {
    /* FASE 3:
     * const res = await fetch(`${APP_CONFIG.API_BASE_URL}${APP_CONFIG.ENDPOINTS.VENTAS}`,
     *   { method: "POST", headers: _headers(), body: JSON.stringify(payload) });
     * if (!res.ok) throw new Error(`HTTP ${res.status}`);
     * return await res.json();
     */
    return new Promise(resolve =>
      setTimeout(() => resolve({
        status: "ok",
        numero_pedido: "LF-" + Date.now().toString().slice(-7),
        mensaje: "Pedido registrado correctamente",
      }), 900)
    );
  }

  // ── BUSCAR DNI (RENIEC) ────────────────────────────────────────
  // Simula consulta. En Fase 3 conectar con tu API → consulta a RENIEC
  async function buscarDNI(dni) {
    /* FASE 3:
     * const res = await fetch(`${APP_CONFIG.API_BASE_URL}${APP_CONFIG.ENDPOINTS.BUSCAR_DNI}/${dni}`,
     *   { method: "GET", headers: _headers() });
     * if (!res.ok) throw new Error(`HTTP ${res.status}`);
     * return await res.json();
     * // Respuesta esperada: { status:"ok", nombres:"JUAN", apellido_paterno:"PEREZ", apellido_materno:"GARCIA" }
     */
    // ── MOCK ─────────────────────────────────────────────────────
    return new Promise((resolve, reject) =>
      setTimeout(() => {
        if (!/^\d{8}$/.test(dni)) return reject(new Error("DNI inválido"));
        // simulación de datos
        const mockData = {
          "12345678": { nombres: "MARIA",  apellido_paterno: "GARCIA",   apellido_materno: "LOPEZ" },
          "45781234": { nombres: "JUAN",   apellido_paterno: "PEREZ",    apellido_materno: "RODRIGUEZ" },
          "87654321": { nombres: "CARLOS", apellido_paterno: "MENDOZA",  apellido_materno: "TORRES" },
        };
        if (mockData[dni]) {
          resolve({
            status: "ok",
            ...mockData[dni],
            nombre_completo: `${mockData[dni].nombres} ${mockData[dni].apellido_paterno} ${mockData[dni].apellido_materno}`
          });
        } else {
          // Generar uno aleatorio para que siempre haya respuesta en demo
          resolve({
            status: "ok",
            nombres: "USUARIO",
            apellido_paterno: "DEMO",
            apellido_materno: "PERU",
            nombre_completo: `USUARIO DEMO PERU`,
            _nota: "Datos simulados - integración real en Fase 3"
          });
        }
      }, 800)
    );
  }

  // ── BUSCAR RUC (SUNAT) ─────────────────────────────────────────
  async function buscarRUC(ruc) {
    /* FASE 3:
     * const res = await fetch(`${APP_CONFIG.API_BASE_URL}${APP_CONFIG.ENDPOINTS.BUSCAR_RUC}/${ruc}`,
     *   { method: "GET", headers: _headers() });
     * if (!res.ok) throw new Error(`HTTP ${res.status}`);
     * return await res.json();
     * // Respuesta esperada: { status:"ok", razon_social:"EMPRESA SAC", direccion:"AV. ..." }
     */
    // ── MOCK ─────────────────────────────────────────────────────
    return new Promise((resolve, reject) =>
      setTimeout(() => {
        if (!/^\d{11}$/.test(ruc))      return reject(new Error("RUC debe tener 11 dígitos"));
        if (!["10","20"].includes(ruc.slice(0,2))) return reject(new Error("RUC debe iniciar con 10 o 20"));
        const mockData = {
          "20512345678": { razon_social: "CONSTRUCTORA ABC SAC",    direccion: "AV. LARCO 1234, TRUJILLO" },
          "10456789012": { razon_social: "JUAN PEREZ GARCIA EIRL",  direccion: "JR. PIZARRO 567, TRUJILLO" },
        };
        if (mockData[ruc]) {
          resolve({ status: "ok", ...mockData[ruc] });
        } else {
          resolve({
            status: "ok",
            razon_social: "EMPRESA DEMO SAC",
            direccion: "AV. EJEMPLO 123, TRUJILLO",
            _nota: "Datos simulados - integración real en Fase 3"
          });
        }
      }, 800)
    );
  }

  return { getProductos, postVenta, buscarDNI, buscarRUC };
})();
