/**
 * ============================================================
 *  LA FLOR — PEDIDOS MODULE
 *  Captura y almacena el historial de pedidos en localStorage.
 *  Estructura del array:
 *  [
 *    {
 *      numero_pedido: "LF-1234567",
 *      fecha: "2026-05-14T15:30:00.000Z",
 *      payload: { token, venta: { CABECERA, DETALLE } },
 *      estado: "enviado" | "confirmado" | "entregado",
 *      tipo_entrega: "recojo" | "delivery",
 *      local_id: 1 | null,
 *    },
 *    ...
 *  ]
 * ============================================================
 */
const Pedidos = (() => {
  const KEY = "laflor_pedidos_historial";

  function getAll() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { return []; }
  }

  function _save(list) {
    // Mantenemos solo los últimos 50 para no saturar localStorage
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
  }

  function guardar(pedido) {
    const list = getAll();
    list.unshift({
      ...pedido,
      fecha: new Date().toISOString(),
      estado: "enviado",
    });
    _save(list);
    return pedido;
  }

  function buscarPorNumero(numero) {
    return getAll().find(p => p.numero_pedido === numero) || null;
  }

  function eliminar(numero) {
    _save(getAll().filter(p => p.numero_pedido !== numero));
  }

  function vaciar() { localStorage.removeItem(KEY); }

  return { getAll, guardar, buscarPorNumero, eliminar, vaciar };
})();
