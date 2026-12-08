export function filterProjects(projects, query = '', category = '') {
  const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return projects.filter((project) => {
    const text = `${project.title} ${project.year ?? ''} ${project.category}`.toLocaleLowerCase();
    return (!category || project.category === category)
      && words.every((word) => text.includes(word));
  });
}

export function getCategories(projects) {
  return [...new Set(projects.map((project) => project.category))].sort();
}
