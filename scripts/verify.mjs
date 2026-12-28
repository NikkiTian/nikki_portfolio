import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { filterProjects } from '../js/project-search.js';

const root = resolve(process.argv[2] ?? '.');
const origin = process.argv[3];
const base = new URL('https://portfolio.test/');
const checked = new Set();
function read(file) { return readFileSync(resolve(root, file), 'utf8'); }
function walk(dir = '') {
  return readdirSync(resolve(root, dir), { withFileTypes: true }).flatMap(entry => {
    if (['node_modules', 'dist', '.git'].includes(entry.name)) return [];
    const file = `${dir}${entry.name}`;
    return entry.isDirectory() ? walk(`${file}/`) : [file];
  });
}
function check(value, from) {
  const url = new URL(value.replaceAll('&amp;', '&'), new URL(from, base));
  if (url.origin !== base.origin) return;
  const path = decodeURIComponent(url.pathname).slice(1) || 'index.html';
  const absolute = resolve(root, path);
  assert.ok(absolute.startsWith(root + sep), `Path leaves site: ${from} -> ${value}`);
  assert.ok(existsSync(absolute) && statSync(absolute).isFile(), `Broken link: ${from} -> ${value}`);
  // Windows tolerates case differences; the deployment host may not.
  let parent = root;
  for (const segment of relative(root, absolute).split(sep)) {
    assert.ok(readdirSync(parent).includes(segment), `Wrong filename case: ${from} -> ${value}`);
    parent = resolve(parent, segment);
  }
  if (url.hash && path.endsWith('.html')) {
    const id = decodeURIComponent(url.hash.slice(1));
    assert.ok(read(path).includes(`id="${id}"`) || read(path).includes(`id='${id}'`), `Missing anchor: ${from} -> ${value}`);
  }
  checked.add(url.pathname);
}
const files = walk();
const html = files.filter(file => file.endsWith('.html'));
for (const file of html) {
  checked.add('/' + file);
  for (const match of read(file).matchAll(/\b(?:href|src|poster)=["']([^"']+)["']/g)) check(match[1], file);
  for (const match of read(file).matchAll(/<img\b[^>]*data-original-src="([^"]+)"[^>]*>/g)) {
    const preview = match[0].match(/\ssrc="([^"]+)"/)?.[1];
    assert.ok(preview && preview !== match[1] && preview.endsWith('.webp'), `Missing preview: ${file}`);
    check(match[1], file);
    check(preview, file);
  }
}
for (const file of files.filter(file => file.endsWith('.css'))) {
  for (const match of read(file).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) check(match[1].trim(), file);
}
for (const match of read('components.js').matchAll(/href="([^"]+)"/g)) check(match[1], 'index.html');
const projects = JSON.parse(read('data/projects.json'));
for (const project of projects) for (const key of ['url', 'image', 'preview']) if (project[key]) check(project[key], 'index.html');
const routes = JSON.parse(read('data/legacy-routes.json'));
for (const [old, destination] of Object.entries(routes)) {
  check(destination, 'index.html');
  if (root !== resolve('.')) {
    assert.ok(read(old).includes(JSON.stringify(destination) + ' + location.search + location.hash'), `Broken redirect: ${old}`);
  }
}
assert.deepEqual(filterProjects(projects, '', 'Graphic & Visual').slice(0, 3).map(p => p.id), ['poster-1', 'poster-2', 'poster-3']);
assert.equal(new Set(projects.map(p => p.category)).size, 5);
if (origin) {
  const paths = [...checked, ...Object.keys(routes).map(path => '/' + path)];
  for (let start = 0; start < paths.length; start += 20) {
    await Promise.all(paths.slice(start, start + 20).map(async path => {
      const url = new URL(path.slice(1), origin);
      const response = await fetch(url, { method: 'HEAD' });
      assert.ok(response.ok, `HTTP ${response.status}: ${url}`);
    }));
  }
  console.log(`HTTP checks passed for ${paths.length} URLs.`);
}
console.log(`Verified ${html.length} HTML pages, ${projects.length} projects, ${checked.size} local URLs, and ${Object.keys(routes).length} legacy routes.`);
