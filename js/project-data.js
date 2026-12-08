export async function loadProjects(url, fetcher) {
  const response = await fetcher(url);
  if (!response.ok) {
    throw new Error('Projects could not be loaded.');
  }
  const projects = await response.json();
  return projects;
}
