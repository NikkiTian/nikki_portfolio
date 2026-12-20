import { loadProjects } from './project-data.js';
import { filterProjects } from './project-search.js';
import { createOptions, createCard, readCategoryTags } from './project-view.js';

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
const originalCards = {};
for (const card of results.children) {
  const url = card.querySelector('a').getAttribute('href');
  originalCards[url] = card;
}

function updateResults() {
  const visible = filterProjects(projects, search.value, category.value);
  results.replaceChildren();
  for (const project of visible) {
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
    status.textContent = `${visible.length} of ${projects.length} projects`;
  } else {
    status.textContent = 'No projects match. Try another search or category.';
  }
}

function restoreCategory() {
  let slug = new URLSearchParams(window.location.search).get('category');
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
  const url = new URL(window.location.href);
  url.searchParams.delete('category');
  for (const tag of tags) {
    if (tag.label === category.value) {
      url.searchParams.set('category', tag.slug);
    }
  }
  window.history.pushState(null, '', url);
  updateResults();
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
