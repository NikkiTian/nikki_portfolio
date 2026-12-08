const galleries = document.querySelectorAll('.art-slideshow');
for (const gallery of galleries) {
  const track = gallery.querySelector('.art-slides');
  const slides = track.children;
  const controls = gallery.querySelector('.art-slide-controls');
  const previous = controls.querySelector('[data-step="-1"]');
  const next = controls.querySelector('[data-step="1"]');
  const status = controls.querySelector('.art-slide-status');
  let current = 0;
  function update() {
    current = Math.round(track.scrollLeft / track.clientWidth);
    if (status) {
      status.textContent = `${current + 1} / ${slides.length}`;
    }
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
  }
  function move(step) {
    let target = current + step;
    if (target < 0) {
      target = 0;
    } else if (target >= slides.length) {
      target = slides.length - 1;
    }
    track.scrollTo({ left: target * track.clientWidth, behavior: 'instant' });
    update();
  }
  controls.hidden = false;
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      if (event.key === 'ArrowLeft') {
        move(-1);
      } else {
        move(1);
      }
    }
  });
  track.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(() => {
    track.scrollLeft = current * track.clientWidth;
    update();
  }).observe(track);
  update();
}
