// Resolve shared navigation from this script so nested pages and subpath hosting work.
const siteRoot = new URL('.', document.currentScript.src);

// Only external web links open new tabs, including dynamically added cards.
function openLinkInNewTab(link) {
  const href = link.getAttribute('href');
  if (!href) return;
  const url = new URL(link.href);
  if (['http:', 'https:'].includes(url.protocol) && url.origin !== window.location.origin) {
    link.target = '_blank';
    link.relList.add('noopener');
  } else {
    link.removeAttribute('target');
  }
}
function updateLinkTargets(root) {
  if (root.matches?.('a[href]')) openLinkInNewTab(root);
  root.querySelectorAll?.('a[href]').forEach(openLinkInNewTab);
}
updateLinkTargets(document);
new MutationObserver(records => {
  for (const record of records) {
    if (record.type === 'attributes') openLinkInNewTab(record.target);
    else record.addedNodes.forEach(updateLinkTargets);
  }
}).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });

// Shared navigation markup. Edit these templates to update every page.
const sidebarTemplate = `<aside class="sidebar">
  <a class="wordmark" href="index.html" aria-label="nikkitian, home">
    <span class="wordmark-track" aria-hidden="true"><span>nikkitian</span><span>nikkitian</span></span>
  </a>
  <nav class="project-nav" aria-label="Projects" tabindex="0">
    <a href="projects/web-creative-technology/gallery-inventory/gallery-inventory.html">Onishi Gallery Inventory Management System</a>
    <a href="projects/web-creative-technology/creative-coding/creative-coding.html">Creative Coding Website</a>
    <a href="projects/sound-design/sound-design.html">Sound Design</a>
    <a href="projects/game-design/potty-training/potty-training.html">Potty Training</a>
    <a href="projects/game-design/making-out-with-your-pet/making-out-with-your-pet.html">Making Out with Your Pet</a>
    <a href="projects/game-design/a-sorry-place/a-sorry-place.html">A Sorry Place</a>
    <a href="projects/graphic-visual/vermilion/vermilion.html">Vermilion</a>
    <a href="projects/fine-arts/frankenstein/frankenstein.html">Frankenstein</a>
    <a href="projects/game-design/four-seasons/four-seasons.html">Four Seasons</a>
    <a href="projects/fine-arts/picnic/picnic.html">Picnic</a>
    <a href="projects/fine-arts/dangled-dreams/dangled-dreams.html">Dangled Dreams</a>
    <a href="projects/fine-arts/stranded/stranded.html">Stranded</a>
    <a href="projects/fine-arts/zhu-instagram/zhu-instagram.html">Zhu’s Instagram Post</a>
    <a href="projects/fine-arts/the-best-thing-i-could-have/the-best-thing-i-could-have.html">The Best Thing I Could Have</a>
    <a href="projects/fine-arts/my-body-when-i-walk/my-body-when-i-walk.html">My Body When I Walk</a>
    <a href="projects/graphic-visual/branding-mabvi/branding-mabvi.html">Branding for MABVI</a>
    <a href="projects/graphic-visual/atayal-zine/atayal-zine.html">Tattoo in Atayal</a>
    <a href="projects/graphic-visual/water-zine/water-zine.html">The Story of Water</a>
    <a href="projects/game-design/kira/kira.html">Kira - Visual Novel</a>
    <a href="projects/game-design/paradox/paradox.html">Paradox - First-Person Puzzle Game</a>
    <a href="projects/game-design/call-of-nature/call-of-nature.html">Call of Nature - Immersive Exhibition</a>
    <a href="projects/game-design/memo/memo.html">Memo - Point-and-Click Puzzle Game</a>
  </nav>
  <nav class="sidebar-footer" aria-label="About and social links">
    <a href="about.html">About</a>
    <a href="mailto:notforsale0728@gmail.com">Email</a>
    <a href="https://nikkitian.itch.io/">itch.io</a>
    <a href="https://www.instagram.com/nikki_authenticartacc/">Instagram</a>
    <a href="https://docs.google.com/document/d/1mTEcJneLAHh8uAH4bA-jvNM_ykURSll2GaIUhne69HY/edit?usp=sharing">CV</a>
  </nav>
</aside>`;
const navigationTemplate = `<nav class="category-nav" aria-label="Work categories">
    <a href="index.html?category=game-design" data-category="Game Design"><span>Game Design</span></a>
    <a href="index.html?category=web-creative-technology" data-category="Web &amp; Creative Technology"><span>Web &amp; Creative Technology</span></a>
    <a href="index.html?category=graphic-visual" data-category="Graphic &amp; Visual"><span>Graphic &amp; Visual</span></a>
    <a href="index.html?category=fine-arts" data-category="Fine Arts"><span>Fine Arts</span></a>
    <a href="index.html?category=sound-design" data-category="Sound Design"><span>Sound Design</span></a>
  </nav>`;

function renderNavigation(element, template) {
  element.innerHTML = template;
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const pageCategories = {
    'gallery-inventory.html': 'web-creative-technology',
    'creative-coding.html': 'web-creative-technology',
    'frankenstein.html': 'fine-arts',
    'picnic.html': 'fine-arts',
    'dangled-dreams.html': 'fine-arts',
    'stranded.html': 'fine-arts',
    'the-best-thing-i-could-have.html': 'fine-arts',
    'my-body-when-i-walk.html': 'fine-arts',
    'zhu-instagram.html': 'fine-arts',
    'fine-arts.html': 'fine-arts',
    'sound-design.html': 'sound-design',
    'games-concepts.html': 'game-design',
    'making-out-with-your-pet.html': 'game-design',
    'potty-training.html': 'game-design',
    'a-sorry-place.html': 'game-design',
    'four-seasons.html': 'game-design',
    'kira.html': 'game-design',
    'paradox.html': 'game-design',
    'call-of-nature.html': 'game-design',
    'memo.html': 'game-design',
    'branding-mabvi.html': 'graphic-visual',
    'vermilion.html': 'graphic-visual',
    'atayal-zine.html': 'graphic-visual',
    'water-zine.html': 'graphic-visual',
    'posters-branding.html': 'graphic-visual',
    'sketches.html': 'graphic-visual',
  };
  let category = pageCategories[currentPage];
  if (currentPage === 'index.html' || currentPage === 'explore.html') {
    category = new URLSearchParams(window.location.search).get('category');
  }
  if (category === 'web-design-development' || category === 'creative-coding') category = 'web-creative-technology';
  if (category === 'graphic-visual-design' || category === 'visual-design' || category === 'branding-marketing') category = 'graphic-visual';
  const links = element.querySelectorAll('a[href]');
  for (const link of links) {
    link.href = new URL(link.getAttribute('href'), siteRoot).href;
    const matchesCategory = link.hasAttribute('data-category')
      && new URL(link.href).searchParams.get('category') === category;
    if (new URL(link.href).pathname === window.location.pathname || matchesCategory) {
      // The wordmark is a home link, not an active navigation item.
      if (!link.classList.contains('wordmark')) {
        link.setAttribute('aria-current', 'page');
      }
    }
  }
}

customElements.define('site-sidebar', class extends HTMLElement {
  connectedCallback() {
    this.cleanup?.();
    renderNavigation(this, sidebarTemplate);
    const sidebar = this.querySelector('.sidebar');
    sidebar.id = 'site-menu';
    const mobileWordmark = sidebar.querySelector('.wordmark').cloneNode(true);
    mobileWordmark.classList.add('mobile-wordmark');
    this.append(mobileWordmark);
    const mobileLinks = sidebar.querySelector('.sidebar-footer').cloneNode(true);
    mobileLinks.className = 'mobile-social-links';
    document.querySelector('main').append(mobileLinks);
    const divider = document.createElement('div');
    divider.className = 'sidebar-divider';
    divider.tabIndex = 0;
    divider.setAttribute('role', 'separator');
    divider.setAttribute('aria-orientation', 'vertical');
    divider.setAttribute('aria-label', 'Resize menu');
    divider.setAttribute('aria-controls', sidebar.id);
    divider.title = 'Drag to resize menu, or use left and right arrow keys';
    this.append(divider);

    const controller = new AbortController();
    const options = { signal: controller.signal };
    const root = document.documentElement;
    let preferredWidth = null;
    let drag = null;
    const limits = () => {
      const viewport = root.clientWidth;
      const min = Math.min(170, Math.floor(viewport * .45));
      const reserved = viewport > 650 && window.innerHeight > 500 ? 564 : 200;
      return { min, max: Math.max(min, Math.min(700, viewport - reserved)) };
    };
    const update = () => {
      const { min, max } = limits();
      const stacked = getComputedStyle(sidebar).position === 'static';
      divider.hidden = stacked;
      if (preferredWidth !== null) {
        root.style.setProperty('--sidebar-user-width', `${Math.round(Math.min(max, Math.max(min, preferredWidth)))}px`);
      }
      const width = Math.round(sidebar.getBoundingClientRect().width);
      divider.setAttribute('aria-valuemin', String(Math.min(min, width)));
      divider.setAttribute('aria-valuemax', String(Math.max(max, width)));
      divider.setAttribute('aria-valuenow', String(width));
      divider.setAttribute('aria-valuetext', `${width} pixels`);
    };
    const setWidth = width => {
      const { min, max } = limits();
      preferredWidth = Math.min(max, Math.max(min, width));
      update();
    };
    const stopDrag = () => {
      if (drag && divider.hasPointerCapture(drag.id)) divider.releasePointerCapture(drag.id);
      drag = null;
      root.classList.remove('sidebar-resizing');
    };
    divider.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || divider.hidden) return;
      event.preventDefault();
      divider.focus({ preventScroll: true });
      drag = { id: event.pointerId, x: event.clientX, width: sidebar.getBoundingClientRect().width };
      divider.setPointerCapture(event.pointerId);
      root.classList.add('sidebar-resizing');
    }, options);
    divider.addEventListener('pointermove', event => {
      if (drag && event.pointerId === drag.id) setWidth(drag.width + event.clientX - drag.x);
    }, options);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      divider.addEventListener(type, stopDrag, options);
    }
    divider.addEventListener('keydown', event => {
      const { min, max } = limits();
      const width = sidebar.getBoundingClientRect().width;
      const step = event.shiftKey ? 40 : 10;
      const targets = { ArrowLeft: width - step, ArrowRight: width + step, Home: min, End: max };
      if (!(event.key in targets)) return;
      event.preventDefault();
      setWidth(targets[event.key]);
    }, options);
    window.addEventListener('resize', () => { stopDrag(); update(); }, options);
    window.addEventListener('blur', stopDrag, options);
    this.cleanup = () => {
      stopDrag();
      controller.abort();
      mobileWordmark.remove();
      mobileLinks.remove();
      root.style.removeProperty('--sidebar-user-width');
    };
    update();
  }
  disconnectedCallback() { this.cleanup?.(); }
});
customElements.define('site-navigation', class extends HTMLElement {
  connectedCallback() {
    // Keep the bookmarks outside containers that constrain or clip its position.
    if (this.parentElement !== document.body) {
      document.body.append(this);
      return;
    }
    renderNavigation(this, navigationTemplate);
  }
});

// Reusable viewer: add data-lightbox="group-name" to any image link.
const lightboxTemplate = `<dialog class="image-lightbox" aria-label="Image viewer">
  <button type="button" class="lightbox-close" aria-label="Close image viewer" autofocus>Close ×</button>
  <figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>
  <div class="lightbox-controls">
    <button type="button" data-direction="-1" aria-label="Previous image">← Previous</button>
    <button type="button" data-direction="1" aria-label="Next image">Next →</button>
  </div>
</dialog>`;
let imageViewer;
let viewerLinks = [];
let viewerIndex = 0;
let viewerTrigger;
function showViewerImage(index) {
  viewerIndex = (index + viewerLinks.length) % viewerLinks.length;
  const link = viewerLinks[viewerIndex];
  const image = imageViewer.querySelector('img');
  image.src = link.href;
  image.alt = link.querySelector('img')?.alt || link.dataset.caption || 'Enlarged image';
  imageViewer.querySelector('figcaption').textContent = `${image.alt} · ${viewerIndex + 1} / ${viewerLinks.length}`;
  for (const button of imageViewer.querySelectorAll('[data-direction]')) button.hidden = viewerLinks.length < 2;
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-lightbox]');
  if (link?.target === '_blank') return;
  if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (typeof HTMLDialogElement === 'undefined') return;
  event.preventDefault();
  if (!imageViewer) {
    document.body.insertAdjacentHTML('beforeend', lightboxTemplate);
    imageViewer = document.querySelector('.image-lightbox');
    imageViewer.querySelector('.lightbox-close').addEventListener('click', () => imageViewer.close());
    imageViewer.addEventListener('click', event => {
      if (event.target === imageViewer) imageViewer.close();
      const button = event.target.closest('[data-direction]');
      if (button) showViewerImage(viewerIndex + Number(button.dataset.direction));
    });
    imageViewer.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      showViewerImage(viewerIndex + (event.key === 'ArrowRight' ? 1 : -1));
    });
    imageViewer.addEventListener('close', () => {
      document.documentElement.classList.remove('lightbox-open');
      viewerTrigger?.focus({ preventScroll: true });
      imageViewer.querySelector('img').removeAttribute('src');
    });
  }
  viewerTrigger = link;
  viewerLinks = [...document.querySelectorAll('a[data-lightbox]')].filter(item => item.dataset.lightbox === link.dataset.lightbox);
  showViewerImage(viewerLinks.indexOf(link));
  imageViewer.showModal();
  document.documentElement.classList.add('lightbox-open');
});
