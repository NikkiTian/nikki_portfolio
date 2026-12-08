// Network effects are explicit and injectable for verification.
export async function loadProjects(url, fetcher = fetch) {
  const response = await fetcher(url);
  if (!response.ok) throw new Error(`Project request failed (${response.status}).`);
  const projects = await response.json();
  if (!Array.isArray(projects)) throw new Error('Expected a project list.');
  const ids = new Set();
  const localPath = (value) => typeof value === 'string'
    && /^(?!\/)(?!.*(?:\.\.|:|\\))(?:[\w./#-]|%20)+$/.test(value);
  for (const project of projects) {
    if (!project || !['id', 'title', 'category'].every((key) =>
      typeof project[key] === 'string' && project[key].trim())
      || ids.has(project.id) || !localPath(project.url)
      || (project.image !== undefined && (!localPath(project.image)
        || typeof project.alt !== 'string' || !project.alt.trim()))) {
      throw new Error('Invalid project record.');
    }
    ids.add(project.id);
  }
  return projects;
}
