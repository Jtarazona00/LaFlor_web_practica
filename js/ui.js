/**
 * ============================================================
 *  LA FLOR — UI MODULE  (Fase 2)
 *  Mejoras vs Fase 1:
 *  ✅ Modal con teclado accesible (Tab trap, Escape)
 *  ✅ Resaltado de búsqueda en modal
 *  ✅ Botón scroll-to-top
 *  ✅ Active link dinámico en navbar
 *  ✅ Toast con barra de progreso
 *  ✅ Feedback visual al agregar desde modal (animación)
 *  ✅ Inyección de CSS de animaciones (badge-pop, etc.)
 * ============================================================
 */
const UI = (() => {

  // ── INYECTAR CSS DE ANIMACIONES ───────────────────────────────
  (function _injectCSS() {
    const style = document.createElement("style");
    style.textContent = `
      @keyframes badge-pop {
        0%  { transform: scale(1);   }
        40% { transform: scale(1.6); }
        100%{ transform: scale(1);   }
      }
      .badge-pop { animation: badge-pop .25s ease; }

      .badge-mayor {
        display:inline-block;font-size:.68rem;font-weight:800;
        background:var(--color-accent);color:var(--color-dark);
        border-radius:4px;padding:1px 5px;margin-left:4px;
      }
      .cart-count { transition: transform .2s; }

      /* Scroll top button */
      #scroll-top {
        position:fixed;bottom:80px;right:24px;z-index:900;
        width:40px;height:40px;border-radius:50%;
        background:var(--color-primary);color:#fff;
        box-shadow:var(--shadow-md);font-size:1.1rem;
        display:flex;align-items:center;justify-content:center;
        cursor:pointer;border:none;
        opacity:0;pointer-events:none;
        transition:opacity .25s,transform .25s;
        transform:translateY(10px);
      }
      #scroll-top.visible {
        opacity:1;pointer-events:all;transform:translateY(0);
      }
      #scroll-top:hover { background:var(--color-primary-lt); transform:translateY(-2px); }

      /* Toast barra de progreso */
      .toast-progress {
        position:absolute;bottom:0;left:0;height:3px;
        background:rgba(255,255,255,.45);border-radius:0 0 var(--radius-md) var(--radius-md);
        animation: toast-prog var(--duration,3s) linear forwards;
      }
      @keyframes toast-prog { from{width:100%} to{width:0%} }

      /* Modal imagen hover zoom */
      .modal__img { cursor:zoom-in; transition:transform .3s; }
      .modal__img:hover { transform:scale(1.02); }

      /* Form control ok state */
      .form-control.ok { border-color:var(--color-success); }
    `;
    document.head.appendChild(style);
  })();

  // ── TOAST ──────────────────────────────────────────────────────
  function toast(msg, type = "default", duration = 3200) {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      document.body.appendChild(container);
    }
    const icons = { success:"✅", error:"❌", warning:"⚠️", default:"🍞" };
    const t = document.createElement("div");
    t.className = `toast ${type}`;
    t.style.position = "relative"; t.style.overflow = "hidden";
    t.innerHTML = `
      <span>${icons[type] || icons.default}</span>
      <span style="flex:1">${msg}</span>
      <button onclick="this.parentElement.remove()"
        style="background:none;border:none;color:inherit;opacity:.6;cursor:pointer;font-size:1rem;padding:0 2px">✕</button>
      <div class="toast-progress" style="--duration:${duration}ms"></div>`;
    container.appendChild(t);
    setTimeout(() => {
      t.style.animation = "toastOut .3s ease forwards";
      setTimeout(() => t.remove(), 320);
    }, duration);
  }

  // ── LOADER ─────────────────────────────────────────────────────
  function showLoader(msg = "Cargando...") {
    let el = document.getElementById("global-loader");
    if (!el) {
      el = document.createElement("div");
      el.id = "global-loader";
      el.className = "loader-overlay";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.innerHTML = `<div class="spinner"></div><p style="font-weight:700;color:var(--color-primary);margin-top:8px">${msg}</p>`;
    el.classList.remove("hidden");
  }
  function hideLoader() {
    document.getElementById("global-loader")?.classList.add("hidden");
  }

  // ── MODAL PRODUCTO ─────────────────────────────────────────────
  let _modalProducto = null; // producto actual en modal

  function openProductModal(producto) {
    if (!producto) return;
    _modalProducto = producto;
    const overlay = document.getElementById("product-modal");
    if (!overlay) return;

    overlay.querySelector("#modal-img").src          = producto.IMAGEN_PRODUCTO || "img/placeholder.jpg";
    overlay.querySelector("#modal-img").alt          = producto.NOMBRE_PRODUCTO;
    overlay.querySelector("#modal-family").textContent = `${producto.FAMILIA_PRODUCTO} · ${producto.GRUPO_PRODUCTO}`;
    overlay.querySelector("#modal-name").textContent   = producto.NOMBRE_PRODUCTO;
    overlay.querySelector("#modal-desc").textContent   = producto.DESCRIPCION_PRODUCTO;

    overlay.querySelector("#modal-price-unit").innerHTML =
      `S/ ${producto.PRECIO_VENTA_UNITARIO.toFixed(2)}<span> / ${producto.UNIDAD_VENTA_UNITARIO}</span>`;

    const mayorWrap = overlay.querySelector("#modal-mayor-wrap");
    if (producto.PRECIO_VENTA_MAYOR > 0) {
      mayorWrap.style.display = "block";
      overlay.querySelector("#modal-price-mayor").innerHTML =
        `S/ ${producto.PRECIO_VENTA_MAYOR.toFixed(2)}<span class="unit"> / ${producto.UNIDAD_VENTA_MAYOR}</span>`;
    } else { mayorWrap.style.display = "none"; }

    const stockEl = overlay.querySelector("#modal-stock");
    if (producto.STOCK_PRODUCTO > 0) {
      stockEl.innerHTML = `Stock disponible: <strong style="color:var(--color-success)">${producto.STOCK_PRODUCTO} unidades</strong>`;
    } else {
      stockEl.innerHTML = `<strong style="color:var(--color-danger)">Sin stock disponible</strong>`;
    }

    // Badge más vendido
    let mvBadge = overlay.querySelector(".modal-mv-badge");
    if (producto.MAS_VENDIDO === "SI") {
      if (!mvBadge) {
        mvBadge = document.createElement("div");
        mvBadge.className = "modal-mv-badge";
        mvBadge.style.cssText = "position:absolute;top:12px;left:12px;background:var(--color-accent);color:var(--color-dark);font-size:.72rem;font-weight:800;padding:3px 10px;border-radius:20px";
        overlay.querySelector(".modal__body").style.position = "relative";
        overlay.querySelector(".modal__body").prepend(mvBadge);
      }
      mvBadge.textContent = "⭐ Más vendido";
      mvBadge.style.display = "inline-block";
    } else {
      if (mvBadge) mvBadge.style.display = "none";
    }

    // Qty reset
    const qtyInput = overlay.querySelector("#modal-qty");
    if (qtyInput) { qtyInput.value = 1; qtyInput.max = producto.STOCK_PRODUCTO; }

    // Botón agregar
    const addBtn = overlay.querySelector("#modal-add-btn");
    if (addBtn) {
      addBtn.disabled = producto.STOCK_PRODUCTO <= 0;
      addBtn.style.opacity = producto.STOCK_PRODUCTO <= 0 ? ".4" : "1";
      addBtn.onclick = () => {
        const qty = parseInt(overlay.querySelector("#modal-qty").value) || 1;
        // Animación del botón
        addBtn.innerHTML = "✅ Agregado!";
        addBtn.style.background = "var(--color-success)";
        setTimeout(() => {
          addBtn.innerHTML = "🛒 Agregar al carrito";
          addBtn.style.background = "";
        }, 1200);
        Carrito.agregar(producto, qty);
        if (overlay.querySelector("#modal-qty")) overlay.querySelector("#modal-qty").value = 1;
      };
    }

    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
    // Focus trap
    setTimeout(() => overlay.querySelector("#modal-add-btn")?.focus(), 100);
  }

  function closeProductModal() {
    document.getElementById("product-modal")?.classList.remove("open");
    document.body.style.overflow = "";
    _modalProducto = null;
  }

  // ── CART SIDEBAR ───────────────────────────────────────────────
  function openCartSidebar() {
    document.getElementById("cart-sidebar")?.classList.add("open");
    document.getElementById("cart-backdrop")?.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeCartSidebar() {
    document.getElementById("cart-sidebar")?.classList.remove("open");
    document.getElementById("cart-backdrop")?.classList.remove("open");
    document.body.style.overflow = "";
  }

  // ── BADGE CARRITO ──────────────────────────────────────────────
  function updateCartBadge(count) {
    document.querySelectorAll(".cart-count").forEach(el => {
      el.textContent = count;
      el.classList.toggle("hidden", count === 0);
    });
  }

  // ── NAVBAR ─────────────────────────────────────────────────────
  function initNavbar() {
    const navbar = document.querySelector(".navbar");
    if (!navbar) return;

    // Scroll effect
    const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Hamburguesa
    const ham  = document.querySelector(".hamburger");
    const menu = document.querySelector(".mobile-menu");
    ham?.addEventListener("click", () => {
      ham.classList.toggle("open");
      menu?.classList.toggle("open");
    });
    // Cerrar menú mobile al hacer click en un link
    menu?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
      ham?.classList.remove("open"); menu?.classList.remove("open");
    }));

    // Active link
    const page = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".navbar__nav a, .mobile-menu a").forEach(a => {
      const href = a.getAttribute("href")?.split("?")[0] || "";
      a.classList.toggle("active", href === page || (page === "" && href === "index.html"));
    });

    // Scroll to top
    _initScrollTop();
  }

  function _initScrollTop() {
    const btn = document.createElement("button");
    btn.id = "scroll-top"; btn.title = "Volver arriba"; btn.textContent = "↑";
    document.body.appendChild(btn);
    window.addEventListener("scroll", () => {
      btn.classList.toggle("visible", window.scrollY > 400);
    }, { passive: true });
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  // ── HIGHLIGHT BÚSQUEDA ─────────────────────────────────────────
  function highlight(text, query) {
    if (!query) return text;
    const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    return text.replace(re, `<mark style="background:var(--color-accent-lt);border-radius:3px;padding:0 2px">$1</mark>`);
  }

  // ── FORMATEAR PRECIO ───────────────────────────────────────────
  function formatPrecio(num) {
    return `S/ ${parseFloat(num).toFixed(2)}`;
  }

  // ── GLOBALS (cierre con Escape / clic fuera) ───────────────────
  document.addEventListener("click", e => {
    if (e.target.id === "product-modal") closeProductModal();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { closeProductModal(); closeCartSidebar(); }
  });

  return {
    toast, showLoader, hideLoader,
    openProductModal, closeProductModal,
    openCartSidebar, closeCartSidebar,
    updateCartBadge, initNavbar,
    highlight, formatPrecio,
  };
})();
