// Run after npm run build, with npm run preview running on port 4173.
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFile(resolve(root, path));
const importSource = async (path) => import(`data:text/javascript;base64,${(await read(path)).toString('base64')}`);
const { loadProjects } = await importSource('js/project-data.js');
const { filterProjects, getCategories } = await importSource('js/project-search.js');
const { renderProjects, renderCategories, readCategoryTags, markCategoryTags } = await importSource('js/project-view.js');
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:4173/';
const projects = await loadProjects(new URL('data/projects.json', origin));
const navigationSource = (await read('components.js')).toString();
const links = [...navigationSource.matchAll(/href="([^"]+)" data-category="([^"]+)"/g)].map((match) => ({
  href: new URL(match[1], origin).href,
  dataset: { category: match[2].replaceAll('&amp;', '&') },
  attributes: {},
  setAttribute(key, value) { this.attributes[key] = value; },
  removeAttribute(key) { delete this.attributes[key]; },
}));
const tags = readCategoryTags({ querySelectorAll: () => links });
assert.deepEqual(tags.map((tag) => tag.label), ['Game Design', 'Web Design & Development', 'Creative Coding', 'Branding/Marketing', 'Visual Design', 'Fine Arts', 'Sound Design']);
assert.equal(new Set(tags.map((tag) => tag.slug)).size, 7);
assert(projects.every((project) => tags.some((tag) => tag.label === project.category)));
assert.equal(filterProjects(projects, '', 'Web Design & Development')[0].id, 'gallery-inventory');
assert.equal(filterProjects(projects, '', 'Game Design')[0].id, 'making-out-with-your-pet');
markCategoryTags(tags, 'Sound Design');
assert.equal(links.filter((link) => link.attributes['aria-current'] === 'page').length, 1);
assert.equal(links[6].attributes['aria-current'], 'page');
markCategoryTags(tags, '');
assert(links.every((link) => !link.attributes['aria-current']));
assert.equal(projects.length, 23);
assert.equal(filterProjects(projects, '', 'Visual Design').length, 2);
assert.equal(filterProjects(projects, '', 'Branding/Marketing').length, 2);
assert.equal(filterProjects(projects, '', 'Branding/Marketing')[0].id, 'branding-mabvi');
assert(filterProjects(projects, '', 'Fine Arts').some((project) => project.id === 'zhu-instagram'));
assert.equal(filterProjects(projects, '', 'Fine Arts').length, 7);
assert.equal(filterProjects(projects, '', 'Game Design').length, 7);
assert.equal(filterProjects(projects, '  CREATIVE  ').length, 1);
assert.equal(filterProjects(projects, '', 'Sound Design').length, 3);
assert.equal(filterProjects(projects, 'sudden', 'Sound Design')[0].id, 'a-sudden');
assert.equal(filterProjects(projects, 'sudden', 'Fine Arts').length, 0);
assert.equal(filterProjects(projects, 'no-matching-project').length, 0);
assert.deepEqual(filterProjects(projects, '2024').map((project) => project.id), projects.filter((project) => project.year?.includes('2024')).map((project) => project.id));
assert.equal(filterProjects(projects, 'Kira 2022')[0].id, 'kira');
assert.equal(filterProjects(projects, 'Kira 2021').length, 0);
assert.equal(filterProjects(projects, 'Vermilion 2025', 'Branding/Marketing')[0].id, 'vermilion');
assert.equal(filterProjects(projects).length, 23);
assert.equal(getCategories(projects).length, 7);
await assert.rejects(loadProjects('test', async () => ({ ok: false, status: 404 })));
await assert.rejects(loadProjects('test', async () => { throw Error('offline'); }));
await assert.rejects(loadProjects('test', async () => ({ ok: true, json: async () => { throw Error('bad JSON'); } })));
for (const invalid of [{}, [null], [{ ...projects[0], url: 'javascript:alert(1)' }], [projects[0], projects[0]]]) {
  await assert.rejects(loadProjects('test', async () => ({ ok: true, json: async () => invalid })));
}

// Small DOM test double checks rendering output; it does not replace browser QA.
const document = { createElement(tag) {
  return { tag, ownerDocument: document, children: [],
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; } };
} };
const container = document.createElement('div');
assert.equal(renderProjects(container, projects), 23);
assert.equal(container.children[0].children[0].href, projects[0].url);
assert.equal(container.children[0].children[0].children[1].textContent, `${projects[0].title}, ${projects[0].year}`);
assert.equal(renderProjects(container, []), 0);
assert.equal(container.children.length, 0);
const existingCard = document.createElement('article');
renderProjects(container, projects, new Map([[projects[0].url, existingCard]]));
assert.equal(container.children[0], existingCard, 'Original home card must be reused');
const select = document.createElement('select');
assert.equal(renderCategories(select, tags.map((tag) => tag.label)), 8);
assert.deepEqual(select.children.slice(1).map((option) => option.value), tags.map((tag) => tag.label));
assert.equal(select.children[0].value, '');
console.log('PASS: loading, failed requests, invalid data, search, categories, combined filtering, empty results and rendering.');

const pages = (await readdir(root)).filter((name) => name.endsWith('.html'));
const originalPages = pages.filter((name) => !['explore.html', 'index.html'].includes(name));
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root }).toString().split('\0').filter(Boolean);
const originalHome = execFileSync('git', ['show', 'HEAD:index.html'], { cwd: root }).toString().replaceAll('\r\n', '\n');
const currentHome = (await read('index.html')).toString().replaceAll('\r\n', '\n');
for (const card of originalHome.matchAll(/<article class="project-card">[\s\S]*?<\/article>/g)) {
  assert(currentHome.replace(/, 2026<\/h1>|, 2024-2026<\/h1>/g, '</h1>').includes(card[0]), 'Original home card markup changed beyond approved years');
}
assert(currentHome.includes('<site-navigation></site-navigation>'));
const builtHome = (await read('dist/index.html')).toString();
assert(builtHome.includes('id="explore-controls"') && builtHome.includes('type="module"'));
assert(!builtHome.includes('src="js/explore-main.js"'), 'Home module was not bundled');
console.log('PASS: home integration retains original cards and shared navigation; module entry is bundled.');
const originals = tracked.filter((name) => originalPages.includes(name)
  || ['components.js', 'art-slideshow.js', 'style.css', 'headshot.png'].includes(name)
  || /^(CreativeCodingWebsite|GalleryInventoryWeb|diatype-font-family|frankenstein|soundscapes)\//.test(name));
let preservedCount = 0;
for (const path of originals) {
  const source = await read(path);
  if (['components.js', 'style.css', 'fine-arts.html', 'sound-design.html'].includes(path)) {
    assert.deepEqual(await read(`dist/${path}`), source, `Production changed: ${path}`);
    continue; // Category navigation changes explicitly authorized by the user.
  }
  const baseline = execFileSync('git', ['show', `HEAD:${path}`], { cwd: root, maxBuffer: 50 * 1024 * 1024 });
  // Git normalizes text line endings; Windows working files may use CRLF.
  if (/\.(html|css|js)$/.test(path)) {
    assert.equal(source.toString().replaceAll('\r\n', '\n'), baseline.toString().replaceAll('\r\n', '\n'), `Source changed: ${path}`);
  } else {
    assert.deepEqual(source, baseline, `Source changed: ${path}`);
  }
  assert.deepEqual(await read(`dist/${path}`), source, `Production changed: ${path}`);
  preservedCount++;
}
console.log(`PASS: ${preservedCount} original files match Git HEAD (normalized text line endings) and dist byte-for-byte.`);

const urls = new Set(pages);
const local = (value) => value && !/^(?:[a-z]+:|\/\/|#)/i.test(value);
for (const name of [...pages, 'components.js']) {
  const text = (await read(`dist/${name}`)).toString();
  for (const match of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (local(match[1])) urls.add(match[1].split('#')[0]);
  }
}
for (const name of ['style.css', ...(await readdir(resolve(root, 'dist/assets'))).filter((name) => name.endsWith('.css')).map((name) => `assets/${name}`)]) {
  const text = (await read(`dist/${name}`)).toString();
  for (const match of text.matchAll(/url\(["']?([^\s"')]+)["']?\)/g)) {
    if (local(match[1])) urls.add(relative(resolve(root, 'dist'), resolve(root, 'dist', name, '..', match[1])).replaceAll('\\', '/'));
  }
}
for (const project of projects) {
  const [page, anchor] = project.url.split('#');
  urls.add(page);
  if (project.image) urls.add(project.image);
  const source = (await read(page)).toString();
  assert(source.includes(project.title), `Title mismatch: ${project.title}`);
  if (anchor) assert(source.includes(`id="${anchor}"`));
}
urls.add('data/projects.json');
for (const path of urls) {
  const response = await fetch(new URL(path, origin));
  assert.equal(response.status, 200, `HTTP failure: ${path}`);
  const filePath = decodeURIComponent(new URL(path, origin).pathname).replace(/^\//, '');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), await read(`dist/${filePath}`), `Served content differs: ${path}`);
}
assert.equal((await fetch(new URL('missing-page.html', origin))).status, 404, 'Unexpected SPA fallback');
console.log(`PASS: all ${pages.length} production pages and ${urls.size} local URLs serve correct files; missing routes return 404.`);
console.log(`Verified existing pages: ${originalPages.join(', ')}`);
