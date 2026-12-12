/**
 * ============================================================
 *  LA FLOR — CATÁLOGO MODULE  (Fase 2)
 *  Mejoras vs Fase 1:
 *  ✅ Ordenamiento (precio asc/desc, nombre, más vendidos)
 *  ✅ Filtro de rango de precio con slider
 *  ✅ Grupos dinámicos según familia activa
 *  ✅ Parámetros URL (?familia=X&grupo=Y)
 *  ✅ Animación de entrada de las cards
 *  ✅ Referencia al array real sin depender de MOCK_PRODUCTOS global
 *  ✅ Mostrar "precio mayor" en card cuando aplica
 * ============================================================
 */
const Catalogo = (() => {

  let _todos         = [];   // todos los productos cargados
  let _busqueda      = "";
  let _familia       = "";
  let _grupo         = "";
  let _soloMayor     = false;
  let _orden         = "default";
  let _precioMax     = Infinity;

  // ── REFERENCIA SEGURA AL PRODUCTO ────────────────────────────
  // En Fase 3 esto vendrá del API; en Fase 1/2 usamos el array en memoria
  function _getById(id) {
    return _todos.find(p => p.ID_PRODUCTO === id) || null;
  }
  // Exponer para uso en onclick inline
  window._getProducto = (id) => _getById(id);

  // ── RENDER GRID ────────────────────────────────────────────────
  function renderGrid(productos) {
    const grid = document.getElementById("products-grid");
    if (!grid) return;
    if (productos.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="empty-state__icon">🔍</div>
          <p class="empty-state__title">Sin resultados</p>
          <p class="empty-state__text">Intenta con otro término o cambia los filtros.</p>
          <button class="btn btn-outline btn-sm" onclick="Catalogo.resetFiltros()">↺ Limpiar filtros</button>
        </div>`;
      return;
    }
    grid.innerHTML = productos.map((p, i) => _cardHTML(p, i)).join("");
    // Animar entrada con delay escalonado
    grid.querySelectorAll(".product-card").forEach((card, i) => {
      card.style.opacity   = "0";
      card.style.transform = "translateY(18px)";
      card.style.transition = `opacity .3s ease ${i * 45}ms, transform .3s ease ${i * 45}ms`;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        card.style.opacity   = "1";
        card.style.transform = "translateY(0)";
      }));
    });
  }

  function _cardHTML(p, idx = 0) {
    const sinStock    = p.STOCK_PRODUCTO <= 0;
    const stockBajo   = p.STOCK_PRODUCTO > 0 && p.STOCK_PRODUCTO <= 5;
    const um          = Carrito.calcPrecioLinea
                        ? null  // usa función del carrito
                        : null;

    const masBadge    = p.MAS_VENDIDO === "SI"
      ? `<span class="product-card__badge">⭐ Más vendido</span>` : "";
    const stockBadge  = stockBajo
      ? `<span class="product-card__stock-low">¡Últimas ${p.STOCK_PRODUCTO}!</span>` : "";
    const mayorInfo   = p.PRECIO_VENTA_MAYOR > 0
      ? `<span class="product-card__price-mayor">Mayor: <strong>S/ ${p.PRECIO_VENTA_MAYOR.toFixed(2)}</strong> / ${p.UNIDAD_VENTA_MAYOR}</span>` : "";

    return `
    <div class="product-card" data-id="${p.ID_PRODUCTO}" style="opacity:0">
      <div class="product-card__img-wrap"
           onclick="UI.openProductModal(_getProducto(${p.ID_PRODUCTO}))">
        <img src="${p.IMAGEN_PRODUCTO}" alt="${p.NOMBRE_PRODUCTO}"
             loading="lazy" onerror="this.src='img/placeholder.jpg'">
        ${masBadge}${stockBadge}
      </div>
      <div class="product-card__body">
        <span class="product-card__family">${p.FAMILIA_PRODUCTO} · ${p.GRUPO_PRODUCTO}</span>
        <p class="product-card__name"
           onclick="UI.openProductModal(_getProducto(${p.ID_PRODUCTO}))">${p.NOMBRE_PRODUCTO}</p>
        <p class="product-card__desc">${p.DESCRIPCION_PRODUCTO}</p>
        <div class="product-card__prices">
          <span class="product-card__price-unit">
            S/ ${p.PRECIO_VENTA_UNITARIO.toFixed(2)}
            <span>/ ${p.UNIDAD_VENTA_UNITARIO}</span>
          </span>
          ${mayorInfo}
        </div>
      </div>
      <div class="product-card__footer">
        ${sinStock
          ? `<button class="btn btn-full" disabled style="opacity:.4;cursor:not-allowed;flex:1">Sin stock</button>`
          : `<div class="product-card__qty">
               <button onclick="_qtyChange(${p.ID_PRODUCTO},-1)">−</button>
               <input type="number" id="qty-${p.ID_PRODUCTO}" value="1" min="1" max="${p.STOCK_PRODUCTO}">
               <button onclick="_qtyChange(${p.ID_PRODUCTO},1)">+</button>
             </div>
             <button class="btn btn-primary btn-sm" style="flex:1"
               onclick="_addToCart(${p.ID_PRODUCTO})">🛒 Agregar</button>`
        }
      </div>
    </div>`;
  }

  // ── QTY HELPERS ───────────────────────────────────────────────
  window._qtyChange = (id, delta) => {
    const inp = document.getElementById(`qty-${id}`);
    if (!inp) return;
    inp.value = Math.max(1, Math.min(parseInt(inp.max) || 999, parseInt(inp.value) + delta));
    // Previsualización precio mayor en la card
    _previewPrecioMayor(id, parseInt(inp.value));
  };
  window._addToCart = (id) => {
    const p   = _getById(id);
    const qty = parseInt(document.getElementById(`qty-${id}`)?.value) || 1;
    if (p) {
      Carrito.agregar(p, qty);
      const inp = document.getElementById(`qty-${id}`);
      if (inp) inp.value = 1;
      _previewPrecioMayor(id, 1);
    }
  };

  // Mostrar "precio mayor activado" en la card al cambiar qty
  function _previewPrecioMayor(id, qty) {
    const p = _getById(id);
    if (!p || !p.PRECIO_VENTA_MAYOR) return;
    const card = document.querySelector(`.product-card[data-id="${id}"]`);
    if (!card) return;
    const um = _parseUnidad(p.UNIDAD_VENTA_MAYOR);
    const preview = card.querySelector(".mayor-preview");
    if (um > 0 && qty >= um) {
      const linea = Carrito.calcPrecioLinea({ ...p, cantidad: qty });
      if (preview) {
        preview.textContent = `✅ Precio mayor aplicado: S/ ${linea.toFixed(2)}`;
      } else {
        const div = document.createElement("div");
        div.className = "mayor-preview";
        div.style.cssText = "font-size:.72rem;color:var(--color-success);font-weight:700;padding:2px 8px;text-align:center";
        div.textContent = `✅ Precio mayor aplicado: S/ ${linea.toFixed(2)}`;
        card.querySelector(".product-card__footer").prepend(div);
      }
    } else {
      if (preview) preview.remove();
    }
  }

  function _parseUnidad(u = "") {
    u = u.toUpperCase();
    if (u.includes("MILL")) return 1000;
    if (u.includes("CENT")) return 100;
    if (u.includes("DOC"))  return 12;
    if (u.includes("DEC"))  return 10;
    const n = parseInt(u);
    return isNaN(n) ? 0 : n;
  }

  // ── APLICAR FILTROS + ORDEN ────────────────────────────────────
  function aplicarFiltros() {
    let data = [..._todos];
    if (_busqueda) {
      const q = _busqueda.toLowerCase();
      data = data.filter(p =>
        p.NOMBRE_PRODUCTO.toLowerCase().includes(q) ||
        p.DESCRIPCION_PRODUCTO.toLowerCase().includes(q) ||
        p.GRUPO_PRODUCTO.toLowerCase().includes(q)
      );
    }
    if (_familia)    data = data.filter(p => p.FAMILIA_PRODUCTO === _familia);
    if (_grupo)      data = data.filter(p => p.GRUPO_PRODUCTO   === _grupo);
    if (_soloMayor)  data = data.filter(p => p.MAS_VENDIDO === "SI");
    if (_precioMax < Infinity)
                     data = data.filter(p => p.PRECIO_VENTA_UNITARIO <= _precioMax);

    // Ordenar
    switch (_orden) {
      case "precio_asc":  data.sort((a,b) => a.PRECIO_VENTA_UNITARIO - b.PRECIO_VENTA_UNITARIO); break;
      case "precio_desc": data.sort((a,b) => b.PRECIO_VENTA_UNITARIO - a.PRECIO_VENTA_UNITARIO); break;
      case "nombre":      data.sort((a,b) => a.NOMBRE_PRODUCTO.localeCompare(b.NOMBRE_PRODUCTO)); break;
      case "mas_vendido": data.sort((a,b) => (b.MAS_VENDIDO === "SI") - (a.MAS_VENDIDO === "SI")); break;
    }

    renderGrid(data);
    _updateResultCount(data.length);
  }

  function _updateResultCount(n) {
    const el = document.getElementById("result-count");
    if (el) el.textContent = `${n} producto${n !== 1 ? "s" : ""} encontrado${n !== 1 ? "s" : ""}`;
  }

  // ── CONSTRUIR SIDEBAR DE FILTROS ───────────────────────────────
  function _buildFiltros() {
    // Familias
    const familias = [...new Set(_todos.map(p => p.FAMILIA_PRODUCTO))];
    const fWrap    = document.getElementById("filter-familias");
    if (fWrap) {
      fWrap.innerHTML = familias.map(f => `
        <label class="filter-check">
          <input type="radio" name="familia" value="${f}" ${_familia === f ? "checked" : ""}>
          <span>${f} <span style="font-size:.72rem;color:var(--color-text-lt)">(${_todos.filter(p=>p.FAMILIA_PRODUCTO===f).length})</span></span>
        </label>`).join("");
      fWrap.querySelectorAll("input").forEach(inp => {
        inp.addEventListener("change", () => {
          _familia = inp.value; _grupo = ""; _buildGrupos(); aplicarFiltros(); _buildCategoryStrip();
        });
      });
    }
    _buildGrupos();

    // Precio máximo dinámico
    const maxPrecio = Math.ceil(Math.max(..._todos.map(p => p.PRECIO_VENTA_UNITARIO)));
    const sliderWrap = document.getElementById("filter-precio-wrap");
    if (sliderWrap) {
      sliderWrap.innerHTML = `
        <input type="range" id="precio-slider" min="0" max="${maxPrecio}"
               value="${_precioMax < Infinity ? _precioMax : maxPrecio}"
               style="width:100%;accent-color:var(--color-primary)">
        <div style="display:flex;justify-content:space-between;font-size:.75rem;color:var(--color-text-lt)">
          <span>S/ 0</span>
          <span id="precio-slider-val" style="font-weight:700;color:var(--color-primary)">
            Hasta S/ ${_precioMax < Infinity ? _precioMax : maxPrecio}
          </span>
          <span>S/ ${maxPrecio}</span>
        </div>`;
      sliderWrap.querySelector("#precio-slider").addEventListener("input", e => {
        const val = parseFloat(e.target.value);
        _precioMax = val >= maxPrecio ? Infinity : val;
        sliderWrap.querySelector("#precio-slider-val").textContent =
          _precioMax === Infinity ? `Hasta S/ ${maxPrecio}` : `Hasta S/ ${val.toFixed(2)}`;
        aplicarFiltros();
      });
    }
  }

  function _buildGrupos() {
    // Filtrar grupos según familia activa
    const fuente = _familia
      ? _todos.filter(p => p.FAMILIA_PRODUCTO === _familia)
      : _todos;
    const grupos = [...new Set(fuente.map(p => p.GRUPO_PRODUCTO))];
    const gWrap  = document.getElementById("filter-grupos");
    if (!gWrap) return;
    gWrap.innerHTML = grupos.map(g => `
      <label class="filter-check">
        <input type="radio" name="grupo" value="${g}" ${_grupo === g ? "checked" : ""}>
        <span>${g} <span style="font-size:.72rem;color:var(--color-text-lt)">(${fuente.filter(p=>p.GRUPO_PRODUCTO===g).length})</span></span>
      </label>`).join("");
    gWrap.querySelectorAll("input").forEach(inp => {
      inp.addEventListener("change", () => { _grupo = inp.value; aplicarFiltros(); });
    });
  }

  function _buildCategoryStrip() {
    const strip = document.getElementById("category-strip");
    if (!strip) return;
    const cats = [
      { nombre: "Todos",      familia: "",             icon: "🛍️" },
      { nombre: "Panadería",  familia: "PANIFICADORA", icon: "🥖" },
      { nombre: "Pastelería", familia: "PASTELERIA",   icon: "🎂" },
      { nombre: "Bebidas",    familia: "BEBIDAS",      icon: "🧃" },
    ];
    strip.innerHTML = cats.map(c => `
      <div class="category-card ${(_familia === c.familia) ? "active" : ""}"
           onclick="Catalogo.setFamilia('${c.familia}')">
        <span class="cat-icon">${c.icon}</span>
        <span class="cat-name">${c.nombre}</span>
      </div>`).join("");
  }

  // ── PÚBLICO ───────────────────────────────────────────────────
  function setFamilia(f) {
    _familia = f; _grupo = "";
    _buildGrupos(); _buildCategoryStrip(); aplicarFiltros();
    // Sincronizar radio del sidebar
    document.querySelectorAll("#filter-familias input").forEach(r => {
      r.checked = r.value === f;
    });
  }
  function setBusqueda(q) { _busqueda = q; aplicarFiltros(); }
  function setOrden(o)    { _orden    = o; aplicarFiltros(); }
  function resetFiltros() {
    _busqueda = ""; _familia = ""; _grupo = "";
    _soloMayor = false; _orden = "default"; _precioMax = Infinity;
    const si = document.getElementById("search-input");
    const mv = document.getElementById("filter-mas-vendidos");
    const so = document.getElementById("sort-select");
    if (si) si.value = "";
    if (mv) mv.checked = false;
    if (so) so.value = "default";
    _buildFiltros(); _buildCategoryStrip(); aplicarFiltros();
    UI.toast("Filtros restablecidos", "default");
  }

  // ── INIT ──────────────────────────────────────────────────────
  async function init() {
    UI.showLoader("Cargando productos...");
    try {
      const res = await API.getProductos();
      _todos = res.productos || [];

      _buildFiltros();
      _buildCategoryStrip();

      // Leer parámetros URL para prefiltrado desde index.html
      const params = new URLSearchParams(window.location.search);
      const pFam = params.get("familia");
      const pGrp = params.get("grupo");
      if (pFam) { _familia = pFam; _buildGrupos(); _buildCategoryStrip(); }
      if (pGrp) { _grupo   = pGrp; }

      aplicarFiltros();

      // ── Listeners ──────────────────────────────────────────────
      let debounce;
      document.getElementById("search-input")?.addEventListener("input", e => {
        clearTimeout(debounce);
        debounce = setTimeout(() => setBusqueda(e.target.value.trim()), 200);
      });
      document.getElementById("filter-mas-vendidos")?.addEventListener("change", e => {
        _soloMayor = e.target.checked; aplicarFiltros();
      });
      document.getElementById("sort-select")?.addEventListener("change", e => {
        setOrden(e.target.value);
      });
      document.getElementById("reset-filters")?.addEventListener("click", resetFiltros);

    } catch(e) {
      UI.toast("Error al cargar los productos", "error");
      console.error(e);
    } finally {
      UI.hideLoader();
    }
  }

  return { init, setFamilia, setBusqueda, setOrden, resetFiltros };
})();
