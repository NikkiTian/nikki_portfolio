// Shared navigation markup. Edit these templates to update every page.
(() => {
  const sidebarTemplate = `<aside class="sidebar">
    <a class="wordmark" href="index.html" aria-label="nikkitian, home">
      <span class="wordmark-track" aria-hidden="true"><span>nikkitian</span><span>nikkitian</span></span>
    </a>
    <nav class="project-nav" aria-label="Selected projects">
      <a href="gallery-inventory.html">Onishi Gallery Inventory Management System</a>
      <a href="creative-coding.html">Creative Coding Website</a>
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
      <a href="index.html?category=web-design-development" data-category="Web Design &amp; Development"><span>Web Design &amp; Development</span></a>
      <a href="index.html?category=creative-coding" data-category="Creative Coding"><span>Creative Coding</span></a>
      <a href="index.html?category=branding-marketing" data-category="Branding/Marketing"><span>Branding/Marketing</span></a>
      <a href="index.html?category=visual-design" data-category="Visual Design"><span>Visual Design</span></a>
      <a href="index.html?category=fine-arts" data-category="Fine Arts"><span>Fine Arts</span></a>
      <a href="index.html?category=sound-design" data-category="Sound Design"><span>Sound Design</span></a>
    </nav>`;

  function renderNavigation(element, template) {
    element.innerHTML = template;
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const category = ['index.html', 'explore.html'].includes(currentPage)
      ? new URLSearchParams(window.location.search).get('category')
      : {
        'gallery-inventory.html': 'web-design-development',
        'creative-coding.html': 'creative-coding',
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
        'a-sorry-place.html': 'game-design',
        'four-seasons.html': 'game-design',
        'kira.html': 'game-design',
        'paradox.html': 'game-design',
        'call-of-nature.html': 'game-design',
        'memo.html': 'game-design',
        'branding-mabvi.html': 'branding-marketing',
        'vermilion.html': 'branding-marketing',
        'atayal-zine.html': 'visual-design',
        'water-zine.html': 'visual-design',
        'posters-branding.html': 'visual-design',
        'sketches.html': 'visual-design',
      }[currentPage];
    element.querySelectorAll('a[href]').forEach((link) => {
      const matchesCategory = link.hasAttribute('data-category')
        && new URL(link.href).searchParams.get('category') === category;
      if (link.getAttribute('href') === currentPage || matchesCategory) {
        // The wordmark is a home link, not an active navigation item.
        if (!link.classList.contains('wordmark')) link.setAttribute('aria-current', 'page');
      }
    });
  }

  customElements.define('site-sidebar', class extends HTMLElement {
    connectedCallback() { renderNavigation(this, sidebarTemplate); }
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
})();
