/**
 * ============================================================
 *  LA FLOR — BURBUJA FLOTANTE
 *  Aparece en todas las páginas, abajo-derecha.
 *  Desplega menú con: WhatsApp y Pedidos especiales / al por mayor
 * ============================================================
 */
const Burbuja = (() => {

  function init() {
    if (document.getElementById("burbuja-flotante")) return;

    const wa = APP_CONFIG.TIENDA.WHATSAPP;
    const html = `
      <div id="burbuja-flotante" class="burbuja">
        <div id="burbuja-menu" class="burbuja__menu">
          <a href="https://wa.me/${wa}?text=${encodeURIComponent('Hola La Flor, quisiera más información')}"
             target="_blank" class="burbuja__option burbuja__option--whatsapp">
            <span class="burbuja__icon">💬</span>
            <div>
              <strong>WhatsApp</strong>
              <small>Chatea con nosotros</small>
            </div>
          </a>
          <button class="burbuja__option burbuja__option--pedidos" id="burbuja-especiales">
            <span class="burbuja__icon">🎂</span>
            <div>
              <strong>Pedidos especiales</strong>
              <small>Tortas a pedido / Mayor</small>
            </div>
          </button>
        </div>
        <button id="burbuja-toggle" class="burbuja__btn" aria-label="Contacto rápido">
          <span class="burbuja__btn-icon">💬</span>
          <span class="burbuja__btn-close">✕</span>
        </button>
      </div>

      <!-- Modal de pedidos especiales -->
      <div class="modal-overlay" id="especiales-modal">
        <div class="modal" style="max-width:520px">
          <button class="modal__close" onclick="document.getElementById('especiales-modal').classList.remove('open');document.body.style.overflow=''">✕</button>
          <div class="modal__body">
            <div style="font-size:2.5rem;text-align:center;margin-bottom:8px">🎂</div>
            <h2 class="modal__name" style="text-align:center">Pedidos Especiales</h2>
            <p style="text-align:center;color:var(--color-text-lt);margin-bottom:var(--gap-md)">Para tortas personalizadas o compras al por mayor, contáctanos directamente</p>
            <form id="especiales-form" style="display:flex;flex-direction:column;gap:var(--gap-md)">
              <div class="form-group">
                <label>Tu nombre</label>
                <input type="text" class="form-control" id="esp-nombre" required>
              </div>
              <div class="form-group">
                <label>Celular</label>
                <input type="tel" class="form-control" id="esp-celular" placeholder="9XXXXXXXX" maxlength="9" required>
              </div>
              <div class="form-group">
                <label>Tipo de pedido</label>
                <select class="form-control" id="esp-tipo" required>
                  <option value="">— Seleccionar —</option>
                  <option>Torta personalizada</option>
                  <option>Bocaditos para evento</option>
                  <option>Pan al por mayor</option>
                  <option>Pedido corporativo</option>
                  <option>Otro</option>
                </select>
              </div>
              <div class="form-group">
                <label>Cuéntanos qué necesitas</label>
                <textarea class="form-control" id="esp-mensaje" rows="3" placeholder="Ej: Torta de chocolate para 30 personas, con decoración temática..." required></textarea>
              </div>
              <button type="submit" class="btn btn-primary btn-lg">
                💬 Enviar por WhatsApp
              </button>
            </form>
          </div>
        </div>
      </div>`;

    const wrap = document.createElement("div");
    wrap.innerHTML = html;
    document.body.appendChild(wrap);

    // Inyectar CSS de la burbuja
    _injectCSS();

    // Eventos
    const burbuja = document.getElementById("burbuja-flotante");
    const toggle  = document.getElementById("burbuja-toggle");
    toggle.addEventListener("click", () => burbuja.classList.toggle("open"));

    // Cerrar al hacer clic fuera
    document.addEventListener("click", (e) => {
      if (burbuja.classList.contains("open") && !burbuja.contains(e.target)) {
        burbuja.classList.remove("open");
      }
    });

    // Abrir modal de pedidos especiales
    document.getElementById("burbuja-especiales").addEventListener("click", () => {
      burbuja.classList.remove("open");
      const modal = document.getElementById("especiales-modal");
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
    });

    // Enviar formulario por WhatsApp
    document.getElementById("especiales-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const nombre   = document.getElementById("esp-nombre").value.trim();
      const celular  = document.getElementById("esp-celular").value.trim();
      const tipo     = document.getElementById("esp-tipo").value;
      const mensaje  = document.getElementById("esp-mensaje").value.trim();
      if (!nombre || !celular || !tipo || !mensaje) {
        UI.toast("Completa todos los campos", "warning"); return;
      }
      const texto = `Hola La Flor 👋\n\n*Tipo de pedido:* ${tipo}\n*Nombre:* ${nombre}\n*Celular:* ${celular}\n\n*Mensaje:* ${mensaje}`;
      window.open(`https://wa.me/${wa}?text=${encodeURIComponent(texto)}`, "_blank");
      document.getElementById("especiales-modal").classList.remove("open");
      document.body.style.overflow = "";
      e.target.reset();
      UI.toast("Te redirigimos a WhatsApp 💬", "success");
    });
  }

  function _injectCSS() {
    if (document.getElementById("burbuja-css")) return;
    const style = document.createElement("style");
    style.id = "burbuja-css";
    style.textContent = `
      .burbuja {
        position: fixed; bottom: 24px; right: 24px; z-index: 950;
        display: flex; flex-direction: column; align-items: flex-end; gap: 12px;
      }
      .burbuja__btn {
        width: 60px; height: 60px; border-radius: 50%;
        background: linear-gradient(135deg, #25D366, #128C7E);
        color: #fff; font-size: 1.6rem;
        box-shadow: 0 8px 24px rgba(37,211,102,.45);
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; border: none;
        transition: transform .25s, box-shadow .25s;
        position: relative;
      }
      .burbuja__btn:hover { transform: scale(1.08); box-shadow: 0 10px 32px rgba(37,211,102,.55); }
      .burbuja__btn::before {
        content: ''; position: absolute; inset: -4px; border-radius: 50%;
        background: rgba(37,211,102,.35); z-index: -1;
        animation: pulse 2s infinite;
      }
      @keyframes pulse {
        0%   { transform: scale(1);   opacity: .8; }
        100% { transform: scale(1.4); opacity: 0;  }
      }
      .burbuja__btn-icon, .burbuja__btn-close {
        transition: transform .3s, opacity .3s;
      }
      .burbuja__btn-close { position: absolute; opacity: 0; transform: rotate(-90deg) scale(.5); }
      .burbuja.open .burbuja__btn-icon { opacity: 0; transform: rotate(90deg) scale(.5); }
      .burbuja.open .burbuja__btn-close { opacity: 1; transform: rotate(0) scale(1); }
      .burbuja.open .burbuja__btn::before { animation: none; }

      .burbuja__menu {
        display: flex; flex-direction: column; gap: 10px;
        opacity: 0; transform: translateY(15px) scale(.92); pointer-events: none;
        transition: opacity .25s, transform .25s;
      }
      .burbuja.open .burbuja__menu {
        opacity: 1; transform: translateY(0) scale(1); pointer-events: all;
      }
      .burbuja__option {
        display: flex; align-items: center; gap: 12px;
        background: #fff; padding: 12px 18px; border-radius: 30px;
        box-shadow: 0 6px 20px rgba(0,0,0,.18);
        text-decoration: none; color: var(--color-dark);
        font-size: .88rem; cursor: pointer; border: none;
        transition: transform .15s, box-shadow .15s;
        min-width: 240px;
      }
      .burbuja__option:hover { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(0,0,0,.22); }
      .burbuja__option strong { display: block; font-size: .92rem; }
      .burbuja__option small  { display: block; color: var(--color-text-lt); font-size: .75rem; }
      .burbuja__icon {
        width: 40px; height: 40px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        flex-shrink: 0; font-size: 1.2rem;
      }
      .burbuja__option--whatsapp .burbuja__icon { background: #25D366; color: #fff; }
      .burbuja__option--pedidos  .burbuja__icon { background: var(--color-accent); color: var(--color-dark); }

      /* ── Pop-up promocional ── */
      .promo-modal {
        background: var(--color-white); border-radius: var(--radius-lg);
        max-width: 480px; width: 100%; overflow: hidden; position: relative;
        box-shadow: var(--shadow-lg);
        transform: translateY(30px) scale(.95); transition: transform .3s;
      }
      .modal-overlay.open .promo-modal { transform: translateY(0) scale(1); }
      .promo-modal__img {
        height: 220px; background-size: cover; background-position: center;
        position: relative;
      }
      .promo-modal__img::after {
        content: ''; position: absolute; inset: 0;
        background: linear-gradient(180deg, transparent 50%, rgba(0,0,0,.55));
      }
      .promo-modal__body { padding: var(--gap-lg); text-align: center; }
      .promo-modal__title {
        font-family: var(--font-display); font-size: 1.8rem; font-weight: 900;
        color: var(--color-primary); line-height: 1.2; margin-bottom: 8px;
      }
      .promo-modal__subtitle {
        font-size: 1.05rem; font-weight: 700; color: var(--color-accent);
        margin-bottom: 10px;
      }
      .promo-modal__desc {
        font-size: .9rem; color: var(--color-text-lt); margin-bottom: var(--gap-md);
        line-height: 1.5;
      }
      .promo-modal__code {
        display: flex; align-items: center; justify-content: center; gap: 10px;
        background: linear-gradient(135deg, var(--color-cream-dk), var(--color-cream));
        border: 2px dashed var(--color-accent); border-radius: var(--radius-md);
        padding: 12px; margin-bottom: var(--gap-md);
      }
      .promo-modal__code span {
        font-size: .68rem; font-weight: 800; letter-spacing: .1em;
        text-transform: uppercase; color: var(--color-text-lt);
      }
      .promo-modal__code strong {
        font-family: var(--font-display); font-size: 1.5rem; font-weight: 900;
        letter-spacing: .12em; color: var(--color-primary);
      }
      .promo-modal__code button {
        background: var(--color-primary); color: #fff;
        width: 32px; height: 32px; border-radius: 50%; border: none;
        cursor: pointer; font-size: 1rem;
      }
      .promo-modal__actions {
        display: flex; flex-direction: column; gap: 8px;
      }

      @media (max-width: 480px) {
        .burbuja { bottom: 16px; right: 16px; }
        .burbuja__btn { width: 54px; height: 54px; font-size: 1.4rem; }
        .burbuja__option { min-width: 220px; padding: 10px 14px; }
        #scroll-top { bottom: 92px; }
      }
    `;
    document.head.appendChild(style);
  }

  return { init };
})();
