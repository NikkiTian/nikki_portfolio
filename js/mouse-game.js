export async function mountMouseGame() {
  await customElements.whenDefined('site-sidebar');
  const footer = document.querySelector('site-sidebar .sidebar-footer');
  if (!footer) return;
  const section = document.createElement('section');
  section.className = 'mouse-game';
  section.setAttribute('aria-label', 'Flappy mouse game');
  section.innerHTML = `
    <canvas width="720" height="360" tabindex="0" role="button" aria-label="Flappy mouse. Click, tap, or press Space to flap or restart. Avoid the pipes."></canvas>`;
  const bottom = document.createElement('div');
  bottom.className = 'sidebar-game-footer';
  footer.before(bottom);
  bottom.append(footer, section);
  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const logo = new Image();
  logo.src = new URL('../assets/images/mouseLogo_Blue_noBG.png', import.meta.url).href;
  const root = document.documentElement;
  const theme = getComputedStyle(root);
  const yellow = theme.getPropertyValue('--yellow').trim();
  const pink = theme.getPropertyValue('--pink').trim();
  const themeProperties = ['--yellow', '--pink', '--highlight'];
  const originalTheme = themeProperties.map(name => [name, root.style.getPropertyValue(name), root.style.getPropertyPriority(name)]);
  let pipeColor = pink;
  const W = 720, H = 360, X = 145, R = 32, GAP = 210, PIPE = 54;
  const gapCenter = () => GAP / 2 + 20 + Math.random() * (H - GAP - 40);
  let y = H / 2, velocity = 0, pipes = [], score = 0;
  let visible = false, loaded = false, dead = false, started = false;
  let frame = 0, previous = 0, countdown = 1.5;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function updateTheme() {
    const swapped = Math.floor(score / 5) % 2 === 1;
    pipeColor = swapped ? yellow : pink;
    if (swapped) {
      root.style.setProperty('--yellow', pink);
      root.style.setProperty('--pink', yellow);
      root.style.setProperty('--highlight', yellow);
    } else {
      for (const [name, value, priority] of originalTheme) {
        if (value) root.style.setProperty(name, value, priority);
        else root.style.removeProperty(name);
      }
    }
  }

  function reset() {
    y = H / 2;
    velocity = 0;
    score = 0;
    updateTheme();
    pipes = [{ x: W + 40, center: gapCenter() }];
    dead = false;
    countdown = 1.5;
    draw();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = pipeColor;
    for (const pipe of pipes) {
      const top = pipe.center - GAP / 2, bottom = pipe.center + GAP / 2;
      ctx.fillRect(pipe.x, 0, PIPE, top);
      ctx.fillRect(pipe.x, bottom, PIPE, H - bottom);
    }
    if (loaded) {
      const scale = Math.min(76 / logo.naturalWidth, 76 / logo.naturalHeight);
      const width = logo.naturalWidth * scale, height = logo.naturalHeight * scale;
      ctx.save();
      ctx.translate(X, y);
      ctx.scale(-1, 1);
      ctx.drawImage(logo, -width / 2, -height / 2, width, height);
      ctx.restore();
    }
  }
  function tick(time) {
    frame = 0;
    if (!visible || document.hidden || dead || !started) return;
    const dt = previous ? Math.min((time - previous) / 1000, .033) : 0;
    previous = time;
    if (countdown > 0) countdown -= dt;
    else {
      velocity += 680 * dt;
      y += velocity * dt;
      for (const pipe of pipes) {
        pipe.x -= 145 * dt;
        if (X + R > pipe.x && X - R < pipe.x + PIPE &&
            (y - R < pipe.center - GAP / 2 || y + R > pipe.center + GAP / 2)) dead = true;
      }
      if (pipes.at(-1).x < W - 235) pipes.push({ x: W + 10, center: gapCenter() });
      pipes = pipes.filter(pipe => pipe.x > -PIPE - 10);
      if (y - R <= 0 || y + R >= H) dead = true;
      if (!dead) {
        for (const pipe of pipes) {
          if (!pipe.passed && pipe.x + PIPE < X - R) {
            pipe.passed = true;
            score++;
            if (score % 5 === 0) updateTheme();
          }
        }
      }
    }
    draw();
    if (!dead) frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
    if (visible && !document.hidden && loaded && !dead && started) frame = requestAnimationFrame(tick);
  }
  function flap() {
    if (!visible || !loaded || document.hidden) return;
    if (dead) reset();
    started = true;
    countdown = 0;
    velocity = -260;
    sync();
  }
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.focus({ preventScroll: true });
    flap();
  });
  canvas.addEventListener('keydown', event => {
    if (!['Space', 'ArrowUp', 'Enter'].includes(event.code)) return;
    event.preventDefault();
    if (!event.repeat) flap();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .6;
    if (visible && !reducedMotion) started = true;
    sync();
    draw();
  }, { threshold: [0, .6] }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  logo.onload = () => { loaded = true; draw(); sync(); };
  reset();
}
