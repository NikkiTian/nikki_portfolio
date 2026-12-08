// Isolated from the existing art slideshow; also works when opened directly.
(() => {
  document.querySelectorAll('.season-carousel').forEach((gallery) => {
    const slides = Array.from(gallery.querySelectorAll('.season-slide'));
    if (slides.length < 2) return;
    const controls = gallery.querySelector('.season-controls');
    const status = gallery.querySelector('.season-status');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let current = 0;
    let hovered = false;
    let focused = false;
    let timer;

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, position) => {
        const active = position === current;
        slide.classList.toggle('is-current', active);
        slide.setAttribute('aria-hidden', String(!active));
        slide.tabIndex = active ? 0 : -1;
      });
      status.textContent = `${current + 1} / ${slides.length}`;
    }

    function schedule() {
      window.clearInterval(timer);
      const stopped = reducedMotion.matches || hovered || focused || document.hidden;
      status.setAttribute('aria-live', stopped ? 'polite' : 'off');
      if (!stopped) timer = window.setInterval(() => show(current + 1), 2000);
    }

    controls.querySelector('[data-action="previous"]').addEventListener('click', () => {
      show(current - 1);
      schedule();
    });
    controls.querySelector('[data-action="next"]').addEventListener('click', () => {
      show(current + 1);
      schedule();
    });
    gallery.addEventListener('mouseenter', () => { hovered = true; schedule(); });
    gallery.addEventListener('mouseleave', () => { hovered = false; schedule(); });
    gallery.addEventListener('focusin', () => { focused = true; schedule(); });
    gallery.addEventListener('focusout', (event) => {
      focused = gallery.contains(event.relatedTarget);
      schedule();
    });
    gallery.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        show(current + (event.key === 'ArrowLeft' ? -1 : 1));
        schedule();
      }
    });
    document.addEventListener('visibilitychange', schedule);
    reducedMotion.addEventListener('change', schedule);
    show(0);
    gallery.classList.add('is-ready');
    controls.hidden = false;
    schedule();
  });
})();
