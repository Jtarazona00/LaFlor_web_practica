/**
 * ============================================================
 *  LA FLOR — POP-UP PROMOCIONAL
 *  Aparece UNA SOLA VEZ POR SESIÓN del navegador.
 *  Se reinicia cuando el usuario cierra todas las pestañas.
 *  Solo en las páginas listadas en APP_CONFIG.PROMO.paginas
 * ============================================================
 */
const PromoPopup = (() => {
  const SESSION_KEY = "laflor_promo_visto";

  // Verifica si la página actual está habilitada para mostrar el popup
  function _enPaginaPermitida() {
    const promo = APP_CONFIG.PROMO;
    if (!promo?.paginas || promo.paginas.length === 0) return true; // vacío = todas
    const path = window.location.pathname.split("/").pop() || "index.html";
    return promo.paginas.some(p => {
      if (p === "" || p === "/") return path === "" || path === "index.html";
      return p === path;
    });
  }

  function _shouldShow() {
    if (!APP_CONFIG.PROMO?.activo) return false;
    if (!_enPaginaPermitida())      return false;
    // sessionStorage: se borra al cerrar el navegador → muestra 1 vez por sesión
    return sessionStorage.getItem(SESSION_KEY) !== "1";
  }

  function _markShown() {
    sessionStorage.setItem(SESSION_KEY, "1");
  }

  function show() {
    if (!_shouldShow()) return;
    const promo = APP_CONFIG.PROMO;

    const overlay = document.createElement("div");
    overlay.id = "promo-overlay";
    overlay.className = "modal-overlay open";
    overlay.style.zIndex = "9500";
    overlay.innerHTML = `
      <div class="promo-modal" role="dialog" aria-labelledby="promo-title">
        <button class="modal__close" id="promo-close" aria-label="Cerrar">✕</button>
        <div class="promo-modal__img" style="background-image:url('${promo.imagen}')"></div>
        <div class="promo-modal__body">
          <h2 id="promo-title" class="promo-modal__title">${promo.titulo}</h2>
          <p class="promo-modal__subtitle">${promo.subtitulo}</p>
          <p class="promo-modal__desc">${promo.descripcion}</p>
          ${promo.codigo ? `
            <div class="promo-modal__code">
              <span>CÓDIGO</span>
              <strong id="promo-code">${promo.codigo}</strong>
              <button id="promo-copy" title="Copiar código">📋</button>
            </div>` : ""}
          <div class="promo-modal__actions">
            <a href="${promo.ctaLink}" class="btn btn-primary btn-lg" id="promo-cta">${promo.cta} →</a>
            <button class="btn btn-ghost" id="promo-later">Más tarde</button>
          </div>
        </div>
      </div>`;

    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";

    // Marca como visto inmediatamente (no esperar a cerrar)
    _markShown();

    const cerrar = () => {
      overlay.classList.remove("open");
      setTimeout(() => overlay.remove(), 280);
      document.body.style.overflow = "";
    };
    overlay.querySelector("#promo-close").onclick = cerrar;
    overlay.querySelector("#promo-later").onclick = cerrar;
    overlay.querySelector("#promo-cta").addEventListener("click", cerrar);
    overlay.addEventListener("click", e => { if (e.target === overlay) cerrar(); });

    // Copiar código al portapapeles
    const copyBtn = overlay.querySelector("#promo-copy");
    if (copyBtn) copyBtn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(promo.codigo);
        copyBtn.textContent = "✅";
        UI.toast(`Código "${promo.codigo}" copiado`, "success");
        setTimeout(() => copyBtn.textContent = "📋", 1500);
      } catch (e) {
        UI.toast("No se pudo copiar. Anota: " + promo.codigo, "warning");
      }
    };
  }

  // Para forzar a mostrar otra vez en la sesión actual (útil para pruebas)
  function reset() {
    sessionStorage.removeItem(SESSION_KEY);
    UI.toast("Pop-up reiniciado — recarga la página", "default");
  }

  return { show, reset };
})();
