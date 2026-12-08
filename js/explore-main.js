import { loadProjects } from './project-data.js';
import { filterProjects } from './project-search.js';
import { renderCategories, renderProjects, readCategoryTags, markCategoryTags } from './project-view.js';

const form = document.querySelector('#explore-controls');
const fields = document.querySelector('#explore-fields');
const search = document.querySelector('#project-search');
const category = document.querySelector('#project-category');
const results = document.querySelector('#explore-results');
const status = document.querySelector('#explore-status');
const retry = document.querySelector('#explore-retry');
let projects = [];
await customElements.whenDefined('site-navigation');
const tags = readCategoryTags(document.querySelector('.category-nav'));
const originalCards = new Map(Array.from(results.children).map((card) => [
  card.querySelector('a[href]')?.getAttribute('href'), card,
]));

function updateResults() {
  const visible = filterProjects(projects, search.value, category.value);
  const count = renderProjects(results, visible, originalCards);
  markCategoryTags(tags, category.value);
  status.textContent = count
    ? `${count} of ${projects.length} projects`
    : 'No projects match. Try another search or category.';
}

function restoreCategory() {
  const slug = new URLSearchParams(window.location.search).get('category');
  category.value = tags.find((tag) => tag.slug === slug)?.label || '';
}

function saveCategory() {
  const url = new URL(window.location.href);
  const tag = tags.find((tag) => tag.label === category.value);
  if (tag) url.searchParams.set('category', tag.slug);
  else url.searchParams.delete('category');
  window.history.pushState(null, '', url);
  updateResults();
}

async function initialize() {
  fields.disabled = true;
  retry.hidden = true;
  results.setAttribute('aria-busy', 'true');
  status.textContent = 'Loading projects…';
  try {
    projects = await loadProjects(new URL('./data/projects.json', document.baseURI));
    renderCategories(category, tags.map((tag) => tag.label));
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
search.addEventListener('input', updateResults);
category.addEventListener('change', saveCategory);
window.addEventListener('popstate', () => {
  restoreCategory();
  updateResults();
});
form.addEventListener('reset', () => {
  search.value = '';
  category.value = '';
  saveCategory();
});
retry.addEventListener('click', initialize);
initialize();
