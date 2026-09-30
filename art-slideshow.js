document.querySelectorAll('.art-slideshow').forEach((gallery) => {
  const track = gallery.querySelector('.art-slides');
  const slides = Array.from(track.children);
  const controls = gallery.querySelector('.art-slide-controls');
  const previous = controls.querySelector('[data-step="-1"]');
  const next = controls.querySelector('[data-step="1"]');
  let current = 0;
  function update() {
    current = Math.round(track.scrollLeft / track.clientWidth);
    controls.querySelector('.art-slide-status').textContent = `${current + 1} / ${slides.length}`;
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
  }
  function move(step) {
    const target = Math.max(0, Math.min(slides.length - 1, current + step));
    track.scrollTo({ left: target * track.clientWidth, behavior: 'instant' });
    update();
  }
  controls.hidden = false;
  controls.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => move(Number(button.dataset.step)));
  });
  track.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  track.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(() => {
    track.scrollLeft = current * track.clientWidth;
    update();
  }).observe(track);
  update();
});
