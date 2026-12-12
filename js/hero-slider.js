/**
 * ============================================================
 *  LA FLOR — HERO SLIDER
 *  4 slides, autoplay 30s, flechas + dots, pause on hover
 * ============================================================
 */
const HeroSlider = (() => {

  const SLIDES = [
    {
      eyebrow:  "Trujillo, La Libertad",
      titulo:   `El sabor de siempre,<br><em>hecho con amor</em>`,
      subtitulo:"Pan recién horneado cada mañana, pasteles artesanales y cafetería acogedora. Endulzando los momentos de Trujillo.",
      imagen:   "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1600&q=80",
      cta1:     { text: "🛍️ Ver catálogo", href: "catalogo.html", class: "btn-accent" },
      cta2:     { text: "⭐ Más vendidos", href: "#mas-vendidos", class: "btn-outline outline-light" },
    },
    {
      eyebrow:  "Catálogo completo",
      titulo:   `Descubre <em>nuestros<br>productos</em>`,
      subtitulo:"Pan, tortas, bocaditos y bebidas. Más de 50 productos artesanales hechos con ingredientes frescos y de la mejor calidad.",
      imagen:   "https://images.unsplash.com/photo-1568254183919-78a4f43a2877?w=1600&q=80",
      cta1:     { text: "🛍️ Ver tienda", href: "catalogo.html", class: "btn-accent" },
      cta2:     { text: "📍 Ver locales", href: "locales.html", class: "btn-outline outline-light" },
    },
    {
      eyebrow:  "Lo más pedido",
      titulo:   `Nuestros <em>productos<br>favoritos</em>`,
      subtitulo:"Los productos que más eligen nuestros clientes día a día. Pan francés, tortas de chocolate, empanadas y mucho más.",
      imagen:   "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=1600&q=80",
      cta1:     { text: "⭐ Ver más vendidos", href: "catalogo.html?destacados=1", class: "btn-accent" },
      cta2:     { text: "🛒 Comprar ahora", href: "catalogo.html", class: "btn-outline outline-light" },
    },
    {
      eyebrow:  "Tradición familiar",
      titulo:   `Una <em>historia<br>de tradición</em>`,
      subtitulo:"Más de dos décadas horneando pan y pasteles para las familias de Trujillo. Conoce nuestra historia y los valores que nos hacen únicos.",
      imagen:   "https://images.unsplash.com/photo-1556471013-0001958d2f12?w=1600&q=80",
      cta1:     { text: "💛 Nuestra historia", href: "nosotros.html", class: "btn-accent" },
      cta2:     { text: "📍 Visítanos", href: "locales.html", class: "btn-outline outline-light" },
    },
  ];

  const AUTOPLAY_MS = 30000;
  let _current   = 0;
  let _timer     = null;
  let _wrap      = null;
  let _paused    = false;

  function init() {
    _wrap = document.getElementById("hero-slider");
    if (!_wrap) return;

    _wrap.innerHTML = `
      <div class="hs-track" id="hs-track">
        ${SLIDES.map((s, i) => _slideHTML(s, i)).join("")}
      </div>

      <button class="hs-arrow hs-arrow--prev" id="hs-prev" aria-label="Slide anterior">‹</button>
      <button class="hs-arrow hs-arrow--next" id="hs-next" aria-label="Slide siguiente">›</button>

      <div class="hs-dots" id="hs-dots">
        ${SLIDES.map((_, i) => `<button class="hs-dot${i === 0 ? ' active' : ''}" data-index="${i}" aria-label="Slide ${i+1}"></button>`).join("")}
      </div>

      <div class="hs-progress" id="hs-progress">
        <div class="hs-progress__bar" id="hs-progress-bar"></div>
      </div>
    `;

    document.getElementById("hs-prev").addEventListener("click", () => { go(_current - 1); _restartAutoplay(); });
    document.getElementById("hs-next").addEventListener("click", () => { go(_current + 1); _restartAutoplay(); });
    document.querySelectorAll(".hs-dot").forEach(d => {
      d.addEventListener("click", () => { go(parseInt(d.dataset.index)); _restartAutoplay(); });
    });

    // Pausa al pasar el mouse / al ganar foco un botón interior
    _wrap.addEventListener("mouseenter", () => _paused = true);
    _wrap.addEventListener("mouseleave", () => _paused = false);

    // Soporte teclado
    _wrap.tabIndex = 0;
    _wrap.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft")  { go(_current - 1); _restartAutoplay(); }
      if (e.key === "ArrowRight") { go(_current + 1); _restartAutoplay(); }
    });

    // Soporte swipe en móvil
    _initSwipe();

    // Pausar autoplay cuando la pestaña pierde el foco
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) _stopAutoplay();
      else _startAutoplay();
    });

    _startAutoplay();
  }

  function _slideHTML(s, i) {
    return `
      <div class="hs-slide ${i === 0 ? 'active' : ''}" data-index="${i}"
           style="background-image: linear-gradient(135deg, rgba(91,26,26,0.86) 0%, rgba(123,45,45,0.62) 55%, rgba(212,168,67,0.28) 100%), url('${s.imagen}')">
        <div class="container hs-slide__inner">
          <div class="hs-slide__content">
            <div class="hero__eyebrow">${s.eyebrow}</div>
            <h1 class="hero__title">${s.titulo}</h1>
            <p class="hero__subtitle">${s.subtitulo}</p>
            <div class="hero__actions">
              <a href="${s.cta1.href}" class="btn ${s.cta1.class} btn-lg">${s.cta1.text}</a>
              <a href="${s.cta2.href}" class="btn ${s.cta2.class} btn-lg">${s.cta2.text}</a>
            </div>
          </div>
        </div>
      </div>`;
  }

  function go(index) {
    const len = SLIDES.length;
    _current = ((index % len) + len) % len; // normaliza negativos
    document.querySelectorAll(".hs-slide").forEach((s, i) => s.classList.toggle("active", i === _current));
    document.querySelectorAll(".hs-dot").forEach((d, i)  => d.classList.toggle("active", i === _current));
  }

  function _startAutoplay() {
    _stopAutoplay();
    _resetProgressBar();
    _timer = setInterval(() => {
      if (!_paused) go(_current + 1);
      _resetProgressBar();
    }, AUTOPLAY_MS);
  }

  function _stopAutoplay() {
    if (_timer) clearInterval(_timer);
    _timer = null;
  }

  function _restartAutoplay() {
    _stopAutoplay();
    _startAutoplay();
  }

  function _resetProgressBar() {
    const bar = document.getElementById("hs-progress-bar");
    if (!bar) return;
    bar.style.transition = "none";
    bar.style.width = "0%";
    // forzar reflow para que la transición se aplique
    void bar.offsetWidth;
    bar.style.transition = `width ${AUTOPLAY_MS}ms linear`;
    bar.style.width = "100%";
  }

  function _initSwipe() {
    let startX = 0;
    let endX   = 0;
    _wrap.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, { passive: true });
    _wrap.addEventListener("touchmove",  e => { endX   = e.touches[0].clientX; }, { passive: true });
    _wrap.addEventListener("touchend",   () => {
      const diff = startX - endX;
      if (Math.abs(diff) > 60) {
        if (diff > 0) go(_current + 1);
        else          go(_current - 1);
        _restartAutoplay();
      }
      startX = 0; endX = 0;
    });
  }

  return { init, go };
})();
