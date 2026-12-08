import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../season-carousel.js', import.meta.url), 'utf8');
function setup(reduced = false) {
  const element = () => ({
    events: {}, attributes: {}, classList: { add() {}, toggle() {} },
    addEventListener(type, handler) { this.events[type] = handler; },
    setAttribute(name, value) { this.attributes[name] = value; },
  });
  const slides = Array.from({ length: 5 }, element);
  const previous = element(), next = element(), pause = element(), status = element();
  const controls = element();
  controls.querySelector = (selector) => selector.includes('previous') ? previous : selector.includes('next') ? next : pause;
  const gallery = element();
  gallery.querySelectorAll = () => slides;
  gallery.querySelector = (selector) => selector === '.season-controls' ? controls : status;
  gallery.contains = (target) => [previous, next, pause, ...slides].includes(target);
  const document = { ...element(), hidden: false, querySelectorAll: () => [gallery] };
  const preference = { ...element(), matches: reduced };
  let tick;
  const window = {
    matchMedia: () => preference,
    clearInterval() { tick = null; },
    setInterval(callback, delay) { assert.equal(delay, 2000); tick = callback; return 1; },
  };
  vm.runInNewContext(source, { document, window });
  return { slides, previous, next, pause, status, gallery, document, preference, tick: () => tick };
}
const app = setup();
assert.equal(app.status.textContent, '1 / 5');
app.tick()();
assert.equal(app.status.textContent, '2 / 5');
app.previous.events.click();
app.previous.events.click();
assert.equal(app.status.textContent, '5 / 5');
app.next.events.click();
assert.equal(app.status.textContent, '1 / 5');
assert.equal(app.slides[0].tabIndex, 0);
assert(app.slides.slice(1).every((slide) => slide.tabIndex === -1));
app.gallery.events.mouseenter();
assert.equal(app.tick(), null);
app.gallery.events.mouseleave();
assert.equal(typeof app.tick(), 'function');
app.gallery.events.focusin();
assert.equal(app.tick(), null);
app.gallery.events.focusout({ relatedTarget: null });
assert.equal(typeof app.tick(), 'function');
app.gallery.events.keydown({ key: 'ArrowRight', preventDefault() {} });
assert.equal(app.status.textContent, '2 / 5');
app.document.hidden = true;
app.document.events.visibilitychange();
assert.equal(app.tick(), null);
assert.equal(setup(true).tick(), null);
console.log('PASS: autoplay timing, wraparound, controls, hover/focus pause, keyboard, background pause and reduced motion (DOM test double).');
