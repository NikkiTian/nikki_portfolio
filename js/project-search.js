function latestYear(project) {
  const years = String(project.year ?? '').match(/\b\d{4}\b/g);
  return years ? Math.max(...years.map(Number)) : null;
}

function hasPortfolioPage(project) {
  return /^(?![a-z][a-z\d+.-]*:|\/\/)[^?#]+\.html(?:[?#]|$)/i.test(project.url ?? '');
}

export function filterProjects(projects, query = '', category = '') {
  const words = query.trim().toLocaleLowerCase().split(/\s+/);
  const matches = [];
  for (const project of projects) {
    let text = project.title + ' ' + project.category;
    if (project.year) {
      text += ' ' + project.year;
    }
    text = text.toLocaleLowerCase();
    let match = true;
    if (category !== '' && project.category !== category) {
      match = false;
    }
    for (const word of words) {
      if (!text.includes(word)) {
        match = false;
      }
    }
    if (match) {
      matches.push(project);
    }
  }
  return matches.sort((a, b) => {
    if (category === 'Graphic & Visual') {
      const posterOrder = Number(b.lightbox === 'posters') - Number(a.lightbox === 'posters');
      if (posterOrder) return posterOrder;
    }
    const aYear = latestYear(a);
    const bYear = latestYear(b);
    // Undated work stays below every dated project, including in Game Design.
    if (aYear === null || bYear === null) {
      if (aYear !== bYear) return aYear === null ? 1 : -1;
    }
    if (category === 'Game Design') {
      const pageOrder = Number(hasPortfolioPage(b)) - Number(hasPortfolioPage(a));
      if (pageOrder) return pageOrder;
    }
    // For year ranges, use the most recent year. Ties retain the existing order.
    return (bYear ?? 0) - (aYear ?? 0);
  });
}
