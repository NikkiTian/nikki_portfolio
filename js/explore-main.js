import { loadProjects } from './project-data.js';
import { filterProjects } from './project-search.js';
import { createOptions, createCard, readCategoryTags } from './project-view.js';
import { mountMouseGame } from './mouse-game.js';

const form = document.querySelector('#explore-controls');
const fields = document.querySelector('#explore-fields');
const search = document.querySelector('#project-search');
const category = document.querySelector('#project-category');
const results = document.querySelector('#explore-results');
const status = document.querySelector('#explore-status');
const retry = document.querySelector('#explore-retry');
function getPageSize() {
  const columns = getComputedStyle(results).gridTemplateColumns.split(' ').filter(Boolean).length;
  return Math.max(6, columns * 3);
}
let pageSize = getPageSize();
let currentPage = 1;
const pagination = document.createElement('nav');
pagination.className = 'project-pagination';
pagination.setAttribute('aria-label', 'Project pages');
pagination.hidden = true;
results.after(pagination);
mountMouseGame();
status.tabIndex = -1;
let projects = [];
await customElements.whenDefined('site-navigation');
const tags = readCategoryTags(document.querySelector('.category-nav'));
const originalCards = {};
for (const card of results.children) {
  const url = card.querySelector('a').getAttribute('href');
  originalCards[url] = card;
}

function updateResults() {
  const visible = filterProjects(projects, search.value, category.value);
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  currentPage = Math.min(pageCount, Math.max(1, currentPage));
  const start = (currentPage - 1) * pageSize;
  results.replaceChildren();
  for (const project of visible.slice(start, start + pageSize)) {
    let card = originalCards[project.url];
    if (!card) {
      card = createCard(document, project);
    }
    results.append(card);
  }
  for (const tag of tags) {
    if (tag.label === category.value) {
      tag.link.setAttribute('aria-current', 'page');
    } else {
      tag.link.removeAttribute('aria-current');
    }
  }
  if (visible.length > 0) {
    status.textContent = `Showing ${start + 1}–${Math.min(start + pageSize, visible.length)} of ${visible.length} projects · Page ${currentPage} of ${pageCount}`;
  } else {
    status.textContent = 'No projects match. Try another search or category.';
  }
  pagination.replaceChildren();
  pagination.hidden = pageCount <= 1;
  const addPageButton = (label, page, disabled = false) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.disabled = disabled;
    button.setAttribute('aria-controls', 'explore-results');
    if (label === String(page)) {
      button.setAttribute('aria-label', `Page ${page}`);
      if (page === currentPage) button.setAttribute('aria-current', 'page');
    }
    button.addEventListener('click', () => {
      if (page === currentPage) return;
      currentPage = page;
      saveCategory();
      status.focus({ preventScroll: true });
      status.scrollIntoView({ block: 'start' });
    });
    pagination.append(button);
  };
  addPageButton('Previous', currentPage - 1, currentPage === 1);
  for (let page = 1; page <= pageCount; page++) addPageButton(String(page), page);
  addPageButton('Next', currentPage + 1, currentPage === pageCount);
}

function restoreCategory() {
  const params = new URLSearchParams(window.location.search);
  const page = Number(params.get('page'));
  currentPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  search.value = params.get('search') || '';
  let slug = params.get('category');
  if (slug === 'web-design-development' || slug === 'creative-coding') slug = 'web-creative-technology';
  if (slug === 'graphic-visual-design' || slug === 'visual-design' || slug === 'branding-marketing') slug = 'graphic-visual';
  category.value = '';
  for (const tag of tags) {
    if (tag.slug === slug) {
      category.value = tag.label;
    }
  }
}

function saveCategory() {
  updateResults();
  const url = new URL(window.location.href);
  url.searchParams.delete('page');
  url.searchParams.delete('search');
  if (currentPage > 1) url.searchParams.set('page', String(currentPage));
  if (search.value) url.searchParams.set('search', search.value);
  url.searchParams.delete('category');
  for (const tag of tags) {
    if (tag.label === category.value) {
      url.searchParams.set('category', tag.slug);
    }
  }
  window.history.pushState(null, '', url);
}

async function initialize() {
  fields.disabled = true;
  retry.hidden = true;
  results.setAttribute('aria-busy', 'true');
  status.textContent = 'Loading projects…';
  try {
    projects = await loadProjects(new URL('./data/projects.json', document.baseURI), fetch);
    category.replaceChildren();
    const options = createOptions(document, tags);
    for (const option of options) {
      category.append(option);
    }
    restoreCategory();
    updateResults();
    fields.disabled = false;
  } catch {
    status.textContent = 'Projects could not be loaded. Please try again. Existing portfolio pages remain available through the navigation.';
    retry.hidden = false;
  } finally {
    results.setAttribute('aria-busy', 'false');
  }
}

form.addEventListener('submit', (event) => event.preventDefault());
search.addEventListener('input', () => {
  currentPage = 1;
  saveCategory();
});
category.addEventListener('change', () => {
  currentPage = 1;
  saveCategory();
});
window.addEventListener('popstate', () => {
  restoreCategory();
  updateResults();
});
form.addEventListener('reset', () => {
  currentPage = 1;
  search.value = '';
  category.value = '';
  saveCategory();
});
retry.addEventListener('click', initialize);
new ResizeObserver(() => {
  const nextPageSize = getPageSize();
  if (nextPageSize === pageSize) return;
  const firstProject = (currentPage - 1) * pageSize;
  pageSize = nextPageSize;
  currentPage = Math.floor(firstProject / pageSize) + 1;
  if (projects.length) {
    updateResults();
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    if (currentPage > 1) url.searchParams.set('page', String(currentPage));
    window.history.replaceState(null, '', url);
  }
}).observe(results);
initialize();
