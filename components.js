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
      <a href="index.html">Home</a>
      <a href="games-concepts.html">Games/Concepts</a>
      <a href="posters-branding.html">Posters/Branding</a>
      <a href="sound-design.html">Sound Design</a>
      <a href="fine-arts.html">Fine Arts</a>
      <a href="sketches.html">Sketches</a>
    </nav>`;

  function renderNavigation(element, template) {
    element.innerHTML = template;
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    element.querySelectorAll('a[href]').forEach((link) => {
      if (link.getAttribute('href') === currentPage) {
        // The wordmark is a home link, not an active navigation item.
        if (!link.classList.contains('wordmark')) link.setAttribute('aria-current', 'page');
      }
    });
  }

  customElements.define('site-sidebar', class extends HTMLElement {
    connectedCallback() { renderNavigation(this, sidebarTemplate); }
  });
  customElements.define('site-navigation', class extends HTMLElement {
    connectedCallback() { renderNavigation(this, navigationTemplate); }
  });
})();
