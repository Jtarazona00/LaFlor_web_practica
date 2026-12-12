/**
 * ============================================================
 *  LA FLOR — CHECKOUT MODULE  (v3)
 *  Novedades sobre v2:
 *  ✅ Botón "Buscar" en DNI/RUC con autocompletado de nombre
 *  ✅ Select de locales para recojo en tienda
 *  ✅ Campo OBSERVACIONES en datos del cliente
 *  ✅ Captura del pedido en historial (Pedidos.guardar)
 *  ✅ Tipo de entrega capturado en el pedido
 * ============================================================
 */
const Checkout = (() => {

  let _tipoComprobante = 1;
  let _tipoDocumento   = 1;
  let _tipoEntrega     = "recojo"; // "recojo" | "delivery"
  let _localId         = null;
  let _descuento       = { codigo: "", pct: 0, aplicado: false };

  const CODIGOS_MOCK = {
    "BOLO10":  0.10,
    "PAN5":    0.05,
    "TORTA15": 0.15,
    "DONBOLO": 0.20,
    "LAFLOR20":0.20,
  };

  function init() {
    _initComprobante();
    _initDocumento();
    _initBusquedaDoc();
    _initValidacionTiempoReal();
    _initDescuento();
    _initEntrega();
    _initLocales();
    Carrito._syncCheckout?.();
    document.getElementById("checkout-form")
      ?.addEventListener("submit", _onSubmit);
  }

  // ── COMPROBANTE ────────────────────────────────────────────────
  function _initComprobante() {
    document.querySelectorAll(".comprobante-btn[data-tipo]").forEach(btn => {
      if (btn.classList.contains("doc-btn")) return;
      btn.addEventListener("click", () => {
        document.querySelectorAll(".comprobante-btn:not(.doc-btn)").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        _tipoComprobante = parseInt(btn.dataset.tipo);

        if (_tipoComprobante === 2) {
          _setDocumento(2);
          document.querySelectorAll(".doc-btn").forEach(b => {
            b.classList.toggle("active", parseInt(b.dataset.tipo) === 2);
            b.disabled = parseInt(b.dataset.tipo) !== 2;
            b.style.opacity = parseInt(b.dataset.tipo) !== 2 ? ".4" : "1";
          });
          UI.toast("Factura requiere RUC", "warning");
        } else {
          document.querySelectorAll(".doc-btn").forEach(b => {
            b.disabled = false; b.style.opacity = "1";
          });
        }
      });
    });
  }

  // ── TIPO DOCUMENTO ─────────────────────────────────────────────
  function _initDocumento() {
    document.querySelectorAll(".doc-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        document.querySelectorAll(".doc-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        _setDocumento(parseInt(btn.dataset.tipo));
      });
    });
  }

  function _setDocumento(tipo) {
    _tipoDocumento = tipo;
    const input = document.getElementById("numero-documento");
    const btnBuscar = document.getElementById("btn-buscar-doc");
    const cfg = {
      0: { max: 20, ph: "Ingresa tu número de documento", labelBtn: "" },
      1: { max: 8,  ph: "8 dígitos — Ej: 45781234",       labelBtn: "🔍 Buscar DNI" },
      2: { max: 11, ph: "11 dígitos — Ej: 20512345678",   labelBtn: "🔍 Buscar RUC" },
    };
    if (input) {
      input.maxLength   = cfg[tipo].max;
      input.placeholder = cfg[tipo].ph;
      input.value       = "";
      _clearError("numero-documento");
    }
    // Mostrar/ocultar botón buscar
    if (btnBuscar) {
      const showBtn = tipo === 1 || tipo === 2;
      btnBuscar.style.display = showBtn ? "inline-flex" : "none";
      btnBuscar.innerHTML     = cfg[tipo].labelBtn;
    }
  }

  // ── BUSCAR DNI / RUC ───────────────────────────────────────────
  function _initBusquedaDoc() {
    const btn = document.getElementById("btn-buscar-doc");
    if (!btn) return;
    btn.addEventListener("click", async () => {
      const inp = document.getElementById("numero-documento");
      const val = inp.value.trim();
      if (!_validarCampo("numero-documento")) {
        inp.focus(); return;
      }
      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner" style="width:16px;height:16px;border-width:2.5px;display:inline-block"></span>`;

      try {
        const res = _tipoDocumento === 1
          ? await API.buscarDNI(val)
          : await API.buscarRUC(val);

        if (res.status === "ok") {
          const nombreEl = document.getElementById("nombre-cliente");
          if (_tipoDocumento === 1) {
            nombreEl.value = res.nombre_completo;
          } else {
            nombreEl.value = res.razon_social;
            // Si trae dirección, ponerla en delivery si aplica
            const dirEl = document.getElementById("direccion-entrega");
            if (res.direccion && dirEl && !dirEl.value) dirEl.value = res.direccion;
          }
          nombreEl.classList.add("ok");
          nombreEl.classList.remove("error");
          document.getElementById("nombre-cliente-err").textContent = "";
          UI.toast(res._nota || "Datos encontrados ✅", "success");
        }
      } catch (err) {
        UI.toast(err.message || "No se encontraron datos", "error");
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    });
  }

  // ── VALIDACIÓN TIEMPO REAL ─────────────────────────────────────
  function _initValidacionTiempoReal() {
    const campos = ["nombre-cliente", "numero-documento", "email-cliente", "celular-cliente"];
    campos.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("blur",  () => _validarCampo(id));
      el.addEventListener("input", () => {
        if (el.classList.contains("error")) _validarCampo(id);
      });
    });
    ["numero-documento", "celular-cliente"].forEach(id => {
      document.getElementById(id)?.addEventListener("input", e => {
        if (_tipoDocumento !== 0 || id === "celular-cliente") {
          e.target.value = e.target.value.replace(/\D/g, "");
        }
      });
    });
  }

  function _validarCampo(id) {
    const el  = document.getElementById(id);
    const err = document.getElementById(`${id}-err`);
    if (!el) return true;
    const v = el.value.trim();
    let msg = "";

    switch (id) {
      case "nombre-cliente":
        if (!v || v.length < 3) msg = "Ingresa un nombre válido (mín. 3 caracteres)";
        break;
      case "numero-documento":
        if (_tipoDocumento === 1 && !/^\d{8}$/.test(v))
          msg = "El DNI debe tener exactamente 8 dígitos";
        else if (_tipoDocumento === 2 && !/^\d{11}$/.test(v))
          msg = "El RUC debe tener exactamente 11 dígitos";
        else if (_tipoDocumento === 2 && !["10","20"].includes(v.slice(0,2)))
          msg = "El RUC debe comenzar con 10 o 20";
        else if (_tipoDocumento === 0 && v.length < 1)
          msg = "Ingresa un documento";
        break;
      case "email-cliente":
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
          msg = "Email no válido (Ej: nombre@correo.com)";
        break;
      case "celular-cliente":
        if (!/^9\d{8}$/.test(v))
          msg = "Celular peruano: 9 dígitos empezando con 9";
        break;
    }
    if (msg) {
      el.classList.add("error"); el.classList.remove("ok");
      if (err) err.textContent = msg;
      return false;
    } else {
      el.classList.remove("error");
      if (err) err.textContent = "";
      return true;
    }
  }

  function _clearError(id) {
    document.getElementById(id)?.classList.remove("error");
    document.getElementById(id)?.classList.remove("ok");
    const e = document.getElementById(`${id}-err`);
    if (e) e.textContent = "";
  }

  // ── DESCUENTO ──────────────────────────────────────────────────
  function _initDescuento() {
    const btn       = document.getElementById("apply-descuento");
    const input     = document.getElementById("codigo-descuento");
    const removeBtn = document.getElementById("remove-descuento");
    if (!btn || !input) return;

    input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); btn.click(); } });

    btn.addEventListener("click", () => {
      if (_descuento.aplicado) return;
      const codigo = input.value.trim().toUpperCase();
      if (!codigo) { UI.toast("Ingresa un código", "warning"); input.focus(); return; }

      const pct = CODIGOS_MOCK[codigo];
      if (pct) {
        _descuento = { codigo, pct, aplicado: true };
        Carrito.aplicarDescuentoGlobal(codigo, pct);
        input.disabled  = true;
        btn.disabled    = true;
        btn.textContent = "✅ Aplicado";
        if (removeBtn) removeBtn.style.display = "inline-flex";
        UI.toast(`¡"${codigo}" aplicado! ${(pct*100).toFixed(0)}% descuento 🎉`, "success", 4000);
        document.getElementById("descuento-row").style.display = "flex";
        document.getElementById("descuento-val").textContent =
          `-S/ ${Carrito.getDescuentoTotal().toFixed(2)} (${(pct*100).toFixed(0)}%)`;
      } else {
        UI.toast(`Código "${codigo}" inválido o expirado`, "error");
        input.classList.add("error");
        setTimeout(() => input.classList.remove("error"), 1500);
      }
    });

    removeBtn?.addEventListener("click", () => {
      _descuento = { codigo: "", pct: 0, aplicado: false };
      Carrito.quitarDescuentos();
      input.value = ""; input.disabled = false;
      btn.disabled = false; btn.textContent = "Aplicar";
      removeBtn.style.display = "none";
      document.getElementById("descuento-row").style.display = "none";
      UI.toast("Descuento eliminado", "default");
    });
  }

  // ── TIPO DE ENTREGA ────────────────────────────────────────────
  function _initEntrega() {
    document.getElementById("btn-recojo")?.addEventListener("click", () => {
      _setEntrega("recojo");
    });
    document.getElementById("btn-delivery")?.addEventListener("click", () => {
      _setEntrega("delivery");
    });
    _setEntrega("recojo"); // default
  }

  function _setEntrega(tipo) {
    _tipoEntrega = tipo;
    document.getElementById("btn-recojo")?.classList.toggle("active",   tipo === "recojo");
    document.getElementById("btn-delivery")?.classList.toggle("active", tipo === "delivery");
    document.getElementById("recojo-info").style.display   = tipo === "recojo"   ? "block" : "none";
    document.getElementById("delivery-info").style.display = tipo === "delivery" ? "block" : "none";
    const cost = document.getElementById("delivery-cost");
    if (cost) {
      cost.textContent = tipo === "delivery" ? "A coordinar" : "Gratis";
      cost.style.color = tipo === "delivery" ? "var(--color-text-lt)" : "var(--color-success)";
    }
  }

  // ── LOCALES (recojo en tienda) ─────────────────────────────────
  function _initLocales() {
    const select = document.getElementById("local-select");
    if (!select) return;
    const locales = APP_CONFIG.LOCALES || [];
    select.innerHTML = locales.map(l => `
      <option value="${l.id}" ${l.principal ? "selected" : ""}>
        ${l.nombre}
      </option>`).join("");

    _localId = locales.find(l => l.principal)?.id || locales[0]?.id || null;
    _renderLocalInfo(_localId);

    select.addEventListener("change", e => {
      _localId = parseInt(e.target.value);
      _renderLocalInfo(_localId);
    });
  }

  function _renderLocalInfo(id) {
    const wrap = document.getElementById("local-info");
    if (!wrap) return;
    const local = APP_CONFIG.LOCALES.find(l => l.id === id);
    if (!local) { wrap.innerHTML = ""; return; }
    wrap.innerHTML = `
      <div style="display:flex;align-items:flex-start;gap:10px;margin-bottom:8px">
        <span style="font-size:1.2rem">📍</span>
        <div>
          <strong style="color:var(--color-dark);display:block">${local.direccion}</strong>
          <span style="font-size:.80rem;color:var(--color-text-lt)">${local.referencia}</span>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;font-size:.85rem">
        <span style="font-size:1rem">⏰</span> ${local.horario}
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;font-size:.85rem">
        <span style="font-size:1rem">📞</span> ${local.telefono}
      </div>
      <a href="${local.mapsLink}" target="_blank"
         style="display:inline-flex;align-items:center;gap:6px;color:var(--color-primary);font-weight:700;font-size:.85rem">
        🗺️ Ver en Google Maps →
      </a>`;
  }

  // ── VALIDACIÓN COMPLETA ────────────────────────────────────────
  function _validarTodo() {
    const campos = ["nombre-cliente", "numero-documento", "email-cliente", "celular-cliente"];
    let ok = true;
    campos.forEach(id => { if (!_validarCampo(id)) ok = false; });
    if (Carrito.getCount() === 0) {
      UI.toast("Tu carrito está vacío", "warning"); ok = false;
    }
    if (_tipoEntrega === "delivery") {
      const dir = document.getElementById("direccion-entrega")?.value.trim();
      if (!dir || dir.length < 5) {
        UI.toast("Ingresa una dirección para delivery", "warning");
        document.getElementById("direccion-entrega")?.classList.add("error");
        ok = false;
      }
    }
    if (!ok) {
      document.querySelector(".form-control.error")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return ok;
  }

  // ── PAYLOAD ────────────────────────────────────────────────────
  function _buildPayload() {
    const total       = Carrito.getTotal();
    const observ      = document.getElementById("observaciones")?.value.trim() || "";
    const direccion   = document.getElementById("direccion-entrega")?.value.trim() || "";
    const referencia  = document.getElementById("direccion-referencia")?.value.trim() || "";

    return {
      token: APP_CONFIG.TOKEN,
      venta: {
        CABECERA: {
          TIPO_COMPROBANTE:  _tipoComprobante,
          TIPO_DOCUMENTO:    _tipoDocumento,
          NUMERO_DOCUMENTO:  document.getElementById("numero-documento").value.trim(),
          NOMBRE_CLIENTE:    document.getElementById("nombre-cliente").value.trim().toUpperCase(),
          EMAIL_CLIENTE:     document.getElementById("email-cliente").value.trim().toLowerCase(),
          CELULAR_CLIENTE:   document.getElementById("celular-cliente").value.trim(),
          MONTO_TOTAL_VENTA: total,
          // ── Extra para tu API (opcionales según necesites) ──
          OBSERVACIONES:     observ,
          TIPO_ENTREGA:      _tipoEntrega,
          LOCAL_ID:          _tipoEntrega === "recojo" ? _localId : null,
          DIRECCION_ENTREGA: _tipoEntrega === "delivery" ? direccion : "",
          REFERENCIA_ENTREGA:_tipoEntrega === "delivery" ? referencia : "",
        },
        DETALLE: Carrito.getDetalle(),
      }
    };
  }

  // ── SUBMIT ─────────────────────────────────────────────────────
  async function _onSubmit(e) {
    e.preventDefault();
    if (!_validarTodo()) return;

    const submitBtn = document.querySelector("#checkout-form [type=submit]");
    const originalText = submitBtn?.innerHTML;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="spinner" style="width:20px;height:20px;border-width:3px;display:inline-block"></span> Procesando...`;
    }
    UI.showLoader("Registrando tu pedido...");

    try {
      const payload = _buildPayload();
      const res     = await API.postVenta(payload);

      if (res.status === "ok") {
        // ── GUARDAR EN HISTORIAL LOCAL ─────────────────────────
        Pedidos.guardar({
          numero_pedido: res.numero_pedido,
          payload,
          tipo_entrega:  payload.venta.CABECERA.TIPO_ENTREGA,
          local_id:      payload.venta.CABECERA.LOCAL_ID,
        });

        Carrito.vaciar();
        sessionStorage.setItem("laflor_pedido", JSON.stringify({
          numero: res.numero_pedido,
          total:  payload.venta.CABECERA.MONTO_TOTAL_VENTA,
          nombre: payload.venta.CABECERA.NOMBRE_CLIENTE,
          email:  payload.venta.CABECERA.EMAIL_CLIENTE,
          tipo_entrega: payload.venta.CABECERA.TIPO_ENTREGA,
          local_id:     payload.venta.CABECERA.LOCAL_ID,
          direccion:    payload.venta.CABECERA.DIRECCION_ENTREGA,
        }));
        window.location.href = "confirmacion.html";
      } else {
        UI.toast(res.mensaje || "Error al procesar el pedido", "error");
        if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = originalText; }
      }
    } catch (err) {
      console.error(err);
      UI.toast("Error de conexión", "error");
      if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = originalText; }
    } finally {
      UI.hideLoader();
    }
  }

  return { init };
})();
