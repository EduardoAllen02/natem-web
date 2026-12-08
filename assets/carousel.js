const mobile = window.matchMedia("(max-width: 680px)");

for (const carousel of document.querySelectorAll("[data-carousel]")) {
  const cards = carousel.querySelector("[data-carousel-cards]");
  const slides = [...cards.children];
  const titles = slides.map((slide) => slide.querySelector("h3").textContent);
  const controls = carousel.querySelector("[data-carousel-controls]");
  const prev = carousel.querySelector("[data-carousel-prev]");
  const next = carousel.querySelector("[data-carousel-next]");
  const count = carousel.querySelector("[data-carousel-count]");
  const status = carousel.querySelector("[data-carousel-status]");
  let current = 0;
  let touchStart;
  let ignoreTap = false;

  function render() {
    slides.forEach((slide, index) => { slide.hidden = mobile.matches && index !== current; });
    count.textContent = `${current + 1} / ${slides.length}`;
  }

  function syncLayout() {
    const focusedSlide = slides.findIndex((slide) => slide.contains(document.activeElement));
    if (focusedSlide >= 0) current = focusedSlide;
    const focusInControls = controls.contains(document.activeElement);
    controls.hidden = !mobile.matches;
    status.textContent = "";
    if (mobile.matches) {
      carousel.setAttribute("role", "group");
      carousel.setAttribute("aria-roledescription", "carrusel");
    } else {
      carousel.removeAttribute("role");
      carousel.removeAttribute("aria-roledescription");
    }
    render();
    if (!mobile.matches && focusInControls) {
      const slide = slides[current];
      const link = slide.matches("a") ? slide : slide.querySelector("a");
      (link || document.getElementById(carousel.getAttribute("aria-labelledby"))).focus({ preventScroll: true });
    }
  }

  function advance(direction) {
    if (!mobile.matches) return;
    if (slides[current].contains(document.activeElement)) {
      (direction < 0 ? prev : next).focus({ preventScroll: true });
    }
    current = (current + direction + slides.length) % slides.length;
    render();
    status.textContent = `${current + 1} de ${slides.length}, ${titles[current]}`;
  }

  prev.addEventListener("click", () => advance(-1));
  next.addEventListener("click", () => advance(1));
  carousel.addEventListener("keydown", (event) => {
    if (!mobile.matches || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      advance(event.key === "ArrowLeft" ? -1 : 1);
    }
  });

  cards.addEventListener("pointerdown", (event) => {
    ignoreTap = false;
    if (!mobile.matches || !event.isPrimary || event.pointerType === "mouse") return;
    touchStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  cards.addEventListener("pointerup", (event) => {
    if (touchStart?.id !== event.pointerId) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = undefined;
    if (!mobile.matches || Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    ignoreTap = true;
    advance(dx > 0 ? -1 : 1);
  });
  cards.addEventListener("pointercancel", () => { touchStart = undefined; });
  cards.addEventListener("click", (event) => {
    if (ignoreTap && event.detail > 0) event.preventDefault();
  }, { capture: true });

  mobile.addEventListener("change", syncLayout);
  syncLayout();
}
