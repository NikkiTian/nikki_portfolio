// The right-edge tags are the category source, including categories with no projects.
export function readCategoryTags(navigation) {
  return Array.from(navigation.querySelectorAll('a[data-category]'), (link) => ({
    label: link.dataset.category,
    slug: new URL(link.href).searchParams.get('category'),
    link,
  }));
}

export function markCategoryTags(tags, category) {
  for (const tag of tags) {
    if (tag.label === category) tag.link.setAttribute('aria-current', 'page');
    else tag.link.removeAttribute('aria-current');
  }
}

export function renderCategories(select, categories) {
  const document = select.ownerDocument;
  const options = ['', ...categories].map((category) => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category || 'All categories';
    return option;
  });
  select.replaceChildren(...options);
  return options.length;
}

export function renderProjects(container, projects, originalCards = new Map()) {
  const document = container.ownerDocument;
  const cards = projects.map((project) => {
    // Reuse the original home cards verbatim when their project is in the results.
    if (originalCards.has(project.url)) return originalCards.get(project.url);
    const card = document.createElement('article');
    card.className = 'project-card';
    const link = document.createElement('a');
    link.href = project.url;
    if (project.image) {
      const image = document.createElement('img');
      image.className = 'project-thumbnail';
      image.src = project.image;
      image.alt = project.alt;
      image.loading = 'lazy';
      link.append(image);
    }
    const heading = document.createElement('h2');
    heading.textContent = project.year ? `${project.title}, ${project.year}` : project.title;
    link.append(heading);
    const category = document.createElement('p');
    category.className = 'explore-category';
    category.textContent = project.category;
    card.append(link, category);
    return card;
  });
  container.replaceChildren(...cards);
  return cards.length;
}
