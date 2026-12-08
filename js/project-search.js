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
  return matches;
}
