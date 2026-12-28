export function readCategoryTags(navigation) {
  const tags = [];
  const links = navigation.querySelectorAll('a[data-category]');
  for (const link of links) {
    const url = new URL(link.href);
    tags.push({
      label: link.dataset.category,
      slug: url.searchParams.get('category'),
      link: link,
    });
  }
  return tags;
}

// Return new elements; the main script puts them on the page.
export function createOptions(document, tags) {
  const options = [];
  const all = document.createElement('option');
  all.value = '';
  all.textContent = 'All categories';
  options.push(all);
  for (const tag of tags) {
    const option = document.createElement('option');
    option.value = tag.label;
    option.textContent = tag.label;
    options.push(option);
  }
  return options;
}

export function createCard(document, project) {
  const card = document.createElement('article');
  card.className = 'project-card';
  const link = document.createElement('a');
  link.href = project.url;
  if (project.lightbox) {
    link.dataset.lightbox = project.lightbox;
    card.classList.add('poster-card');
  }
  if (project.image) {
    const image = document.createElement('img');
    image.className = 'project-thumbnail';
    image.src = project.preview || project.image;
    image.alt = project.title;
    image.loading = 'lazy';
    link.append(image);
  }
  if (!project.hideTitle) {
    const heading = document.createElement('h2');
    heading.textContent = project.title;
    if (project.year) {
      heading.textContent += ', ' + project.year;
    }
    link.append(heading);
  }
  const category = document.createElement('p');
  category.className = 'explore-category';
  category.textContent = project.category;
  card.append(link, category);
  return card;
}
