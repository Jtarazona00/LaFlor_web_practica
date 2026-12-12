/**
 * ============================================================
 *  LA FLOR — CARRITO MODULE  (Fase 2)
 *  Mejoras vs Fase 1:
 *  ✅ Precio mayor automático según cantidad
 *  ✅ Descuento por ítem y global
 *  ✅ Totales (subtotal / descuento / total)
 *  ✅ Sync reactivo con resumen de checkout
 *  ✅ Animación de badge
 *  ✅ Validación de stock al incrementar
 *  ✅ getDetalle() con estructura exacta del API
 * ============================================================
 */
const Carrito = (() => {
  const KEY = "laflor_carrito";

  // ── LECTURA / ESCRITURA ────────────────────────────────────────
  function getItems() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { return []; }
  }
  function saveItems(items) {
    localStorage.setItem(KEY, JSON.stringify(items));
    _broadcast(items);
  }

  // ── PRECIO INTELIGENTE ────────────────────────────────────────
  // Convierte la cadena de unidad mayor a número (DECENA→10, DOC→12, etc.)
  function _unidadMayorNum(unidad = "") {
    const u = unidad.toUpperCase();
    if (u.includes("MILL")) return 1000;
    if (u.includes("CENT")) return 100;
    if (u.includes("DOC"))  return 12;
    if (u.includes("DEC"))  return 10;
    const n = parseInt(u);
    return isNaN(n) ? 0 : n;
  }

  // Calcula el precio real de la línea considerando precio mayor
  function calcPrecioLinea(item) {
    const um = _unidadMayorNum(item.UNIDAD_VENTA_MAYOR);
    if (item.PRECIO_VENTA_MAYOR > 0 && um > 0 && item.cantidad >= um) {
      const lotes = Math.floor(item.cantidad / um);
      const resto = item.cantidad % um;
      return +(lotes * item.PRECIO_VENTA_MAYOR + resto * item.PRECIO_VENTA_UNITARIO).toFixed(2);
    }
    return +(item.PRECIO_VENTA_UNITARIO * item.cantidad).toFixed(2);
  }

  // Badge HTML "PRECIO MAYOR" para mostrar en UI
  function _badgeMayor(item) {
    const um = _unidadMayorNum(item.UNIDAD_VENTA_MAYOR);
    if (item.PRECIO_VENTA_MAYOR > 0 && um > 0 && item.cantidad >= um) {
      return `<span class="badge-mayor">⬇️ Precio mayor</span>`;
    }
    return "";
  }

  // ── AGREGAR ────────────────────────────────────────────────────
  function agregar(producto, cantidad = 1) {
    if (cantidad < 1) return;
    const items = getItems();
    const idx   = items.findIndex(i => i.ID_PRODUCTO === producto.ID_PRODUCTO);
    if (idx > -1) {
      const nueva = items[idx].cantidad + cantidad;
      if (nueva > items[idx].STOCK_PRODUCTO) {
        UI.toast(`Solo quedan ${items[idx].STOCK_PRODUCTO} unidades disponibles`, "warning");
        return;
      }
      items[idx].cantidad = nueva;
    } else {
      items.push({
        ID_PRODUCTO:           producto.ID_PRODUCTO,
        NOMBRE_PRODUCTO:       producto.NOMBRE_PRODUCTO,
        PRECIO_VENTA_UNITARIO: producto.PRECIO_VENTA_UNITARIO,
        PRECIO_VENTA_MAYOR:    producto.PRECIO_VENTA_MAYOR    || 0,
        UNIDAD_VENTA_MAYOR:    producto.UNIDAD_VENTA_MAYOR    || "",
        IMAGEN_PRODUCTO:       producto.IMAGEN_PRODUCTO,
        STOCK_PRODUCTO:        producto.STOCK_PRODUCTO,
        cantidad,
        descuento_codigo: "",
        descuento_pct:    0,
      });
    }
    saveItems(items);
    _animateBadge();
    UI.toast(`${producto.NOMBRE_PRODUCTO} agregado 🛒`, "success");
    renderSidebar();
    _syncCheckout();
  }

  // ── QUITAR ─────────────────────────────────────────────────────
  function quitar(idProducto) {
    saveItems(getItems().filter(i => i.ID_PRODUCTO !== idProducto));
    renderSidebar();
    _syncCheckout();
  }

  // ── CAMBIAR CANTIDAD ───────────────────────────────────────────
  function cambiarCantidad(idProducto, delta) {
    const items = getItems();
    const idx   = items.findIndex(i => i.ID_PRODUCTO === idProducto);
    if (idx === -1) return;
    const nueva = items[idx].cantidad + delta;
    if (nueva <= 0) {
      items.splice(idx, 1);
    } else if (nueva > items[idx].STOCK_PRODUCTO) {
      UI.toast(`Stock máximo: ${items[idx].STOCK_PRODUCTO} und.`, "warning"); return;
    } else {
      items[idx].cantidad = nueva;
    }
    saveItems(items);
    renderSidebar();
    _syncCheckout();
  }

  // ── CANTIDAD DIRECTA (input numérico) ─────────────────────────
  function setCantidad(idProducto, cantidad) {
    const items = getItems();
    const idx   = items.findIndex(i => i.ID_PRODUCTO === idProducto);
    if (idx === -1) return;
    const c = parseInt(cantidad);
    if (isNaN(c) || c < 1) return;
    items[idx].cantidad = Math.min(c, items[idx].STOCK_PRODUCTO);
    saveItems(items);
    renderSidebar();
    _syncCheckout();
  }

  // ── DESCUENTOS ─────────────────────────────────────────────────
  function aplicarDescuentoGlobal(codigo, pct) {
    const items = getItems().map(i => ({ ...i, descuento_codigo: codigo, descuento_pct: pct }));
    saveItems(items);
    renderSidebar();
    _syncCheckout();
  }
  function quitarDescuentos() {
    const items = getItems().map(i => ({ ...i, descuento_codigo: "", descuento_pct: 0 }));
    saveItems(items);
    renderSidebar();
    _syncCheckout();
  }

  // ── VACIAR ─────────────────────────────────────────────────────
  function vaciar() {
    saveItems([]);
    renderSidebar();
    _syncCheckout();
  }

  // ── TOTALES ────────────────────────────────────────────────────
  function getSubtotal() {
    return +getItems().reduce((s, i) => s + calcPrecioLinea(i), 0).toFixed(2);
  }
  function getDescuentoTotal() {
    return +getItems().reduce((s, i) => {
      return s + (i.descuento_pct > 0 ? calcPrecioLinea(i) * i.descuento_pct : 0);
    }, 0).toFixed(2);
  }
  function getTotal() {
    return +(getSubtotal() - getDescuentoTotal()).toFixed(2);
  }
  function getCount() {
    return getItems().reduce((s, i) => s + i.cantidad, 0);
  }

  // ── DETALLE PAYLOAD (estructura exacta del API) ────────────────
  function getDetalle() {
    return getItems().map(i => {
      const pTotal  = calcPrecioLinea(i);
      const descVal = i.descuento_pct > 0 ? +(pTotal * i.descuento_pct).toFixed(2) : 0;
      return {
        ID_PRODUCTO:          i.ID_PRODUCTO,
        DESCRIPCION_PRODUCTO: i.NOMBRE_PRODUCTO,
        CANTIDAD_VENTA:       i.cantidad,
        PRECIO_UNITARIO:      +i.PRECIO_VENTA_UNITARIO.toFixed(2),
        PRECIO_TOTAL:         pTotal,
        CODIGO_DESCUENTO:     i.descuento_codigo || "",
        DESCUENTO_TOTAL:      descVal,
        TOTAL_APAGAR:         +(pTotal - descVal).toFixed(2),
      };
    });
  }

  // ── BROADCAST BADGE ───────────────────────────────────────────
  function _broadcast(items) {
    UI.updateCartBadge(items.reduce((s, i) => s + i.cantidad, 0));
  }
  function _animateBadge() {
    document.querySelectorAll(".cart-count").forEach(el => {
      el.classList.remove("badge-pop");
      void el.offsetWidth;
      el.classList.add("badge-pop");
    });
  }

  // ── SYNC REACTIVO CON CHECKOUT ────────────────────────────────
  function _syncCheckout() {
    const oItems  = document.getElementById("order-items");
    const oCount  = document.getElementById("order-count");
    const oSubtot = document.getElementById("order-subtotal");
    const oTotal  = document.getElementById("order-total");
    const dRow    = document.getElementById("descuento-summary");
    const dVal    = document.getElementById("descuento-summary-val");
    if (!oItems) return;

    const items = getItems();
    const sub   = getSubtotal();
    const desc  = getDescuentoTotal();
    const total = getTotal();

    oItems.innerHTML = items.length === 0
      ? `<p style="font-size:.85rem;color:var(--color-text-lt);text-align:center;padding:8px 0">Carrito vacío</p>`
      : items.map(i => {
          const linea = calcPrecioLinea(i);
          return `
          <div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--color-cream-dk);gap:8px">
            <div>
              <span style="font-size:.84rem;font-weight:700">${i.NOMBRE_PRODUCTO}</span>
              <div style="font-size:.74rem;color:var(--color-text-lt)">×${i.cantidad} × S/ ${i.PRECIO_VENTA_UNITARIO.toFixed(2)} ${_badgeMayor(i)}</div>
            </div>
            <div style="text-align:right;flex-shrink:0">
              <span style="font-size:.88rem;font-weight:800">S/ ${linea.toFixed(2)}</span>
              ${i.descuento_pct > 0 ? `<div style="font-size:.70rem;color:var(--color-success);font-weight:700">-${(i.descuento_pct*100).toFixed(0)}%</div>` : ""}
            </div>
          </div>`;
        }).join("");

    if (oCount)  oCount.textContent  = `${getCount()} artículo(s)`;
    if (oSubtot) oSubtot.textContent = `S/ ${sub.toFixed(2)}`;
    if (oTotal)  oTotal.textContent  = `S/ ${total.toFixed(2)}`;
    if (dRow)    dRow.style.display  = desc > 0 ? "flex" : "none";
    if (dVal)    dVal.textContent    = `-S/ ${desc.toFixed(2)}`;
  }

  // ── RENDER SIDEBAR ─────────────────────────────────────────────
  function renderSidebar() {
    const body  = document.getElementById("cart-sidebar-body");
    const total = document.getElementById("cart-sidebar-total");
    if (!body) return;

    const items = getItems();
    if (items.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">🛒</div>
          <p class="empty-state__title">Tu carrito está vacío</p>
          <p class="empty-state__text">Agrega productos del catálogo para comenzar.</p>
        </div>`;
    } else {
      body.innerHTML = items.map(item => {
        const linea = calcPrecioLinea(item);
        return `
        <div class="cart-item" id="cart-item-${item.ID_PRODUCTO}">
          <img class="cart-item__img" src="${item.IMAGEN_PRODUCTO}"
               alt="${item.NOMBRE_PRODUCTO}" onerror="this.src='img/placeholder.jpg'">
          <div class="cart-item__info">
            <div class="cart-item__name">${item.NOMBRE_PRODUCTO}</div>
            <div class="cart-item__price">S/ ${item.PRECIO_VENTA_UNITARIO.toFixed(2)} c/u ${_badgeMayor(item)}</div>
            <div class="cart-item__qty">
              <button onclick="Carrito.cambiarCantidad(${item.ID_PRODUCTO},-1)">−</button>
              <span>${item.cantidad}</span>
              <button onclick="Carrito.cambiarCantidad(${item.ID_PRODUCTO},1)">+</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;min-width:60px">
            <button class="cart-item__remove" onclick="Carrito.quitar(${item.ID_PRODUCTO})" title="Eliminar">✕</button>
            <span class="cart-item__total">S/ ${linea.toFixed(2)}</span>
            ${item.descuento_pct > 0 ? `<span style="font-size:.68rem;color:var(--color-success);font-weight:700">-${(item.descuento_pct*100).toFixed(0)}% dto.</span>` : ""}
          </div>
        </div>`;
      }).join("");
    }

    if (total) {
      const desc = getDescuentoTotal();
      total.innerHTML = desc > 0
        ? `<span style="font-size:.75rem;text-decoration:line-through;color:var(--color-text-lt);margin-right:4px">S/ ${getSubtotal().toFixed(2)}</span>S/ ${getTotal().toFixed(2)}`
        : `S/ ${getTotal().toFixed(2)}`;
    }
  }

  // ── INIT ───────────────────────────────────────────────────────
  function init() {
    _broadcast(getItems());
    renderSidebar();
    _syncCheckout();
    document.getElementById("cart-toggle-btn")
      ?.addEventListener("click", UI.openCartSidebar);
    document.getElementById("cart-close-btn")
      ?.addEventListener("click", UI.closeCartSidebar);
    document.getElementById("cart-backdrop")
      ?.addEventListener("click", UI.closeCartSidebar);
  }

  return {
    init, agregar, quitar, cambiarCantidad, setCantidad, vaciar,
    aplicarDescuentoGlobal, quitarDescuentos,
    getItems, getDetalle, getSubtotal, getDescuentoTotal, getTotal, getCount,
    renderSidebar, calcPrecioLinea,
  };
})();
