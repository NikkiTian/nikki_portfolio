import sharp from 'sharp';
import { readFile, writeFile, readdir, mkdir, stat } from 'node:fs/promises';
import { dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cache = new Map();
let originalBytes = 0;
let previewBytes = 0;

async function preview(source, page) {
  if (/^(?:[a-z]+:|\/\/|#)/i.test(source)) return source;
  const original = resolve(dirname(page), decodeURIComponent(source));
  if (!original.startsWith(root + sep)) throw new Error(`Image outside site: ${source}`);
  if (!/\.(?:png|jpe?g|jfif|webp)$/i.test(original)) return source;
  const output = resolve(dirname(original), 'previews', relative(dirname(original), original) + '.webp');
  if (!cache.has(original)) {
    cache.set(original, (async () => {
      await mkdir(dirname(output), { recursive: true });
      await sharp(original).rotate().resize({ width: 960, height: 960, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 72 }).toFile(output);
      originalBytes += (await stat(original)).size;
      previewBytes += (await stat(output)).size;
    })());
  }
  await cache.get(original);
  return relative(dirname(page), output).split(sep).map(encodeURIComponent).join('/');
}

async function updatePage(page) {
  const html = await readFile(page, 'utf8');
  let updated = '';
  let end = 0;
  let imageIndex = 0;
  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = match[0];
    const src = tag.match(/\ssrc="([^"]+)"/);
    if (!src) continue;
    const original = tag.match(/\bdata-original-src="([^"]+)"/)?.[1] ?? src[1];
    const url = await preview(original, page);
    let replacement = tag;
    if (url !== original) {
      replacement = tag.replace(/\ssrc="[^"]+"/, ` src="${url}"`);
      if (!tag.includes('data-original-src=')) replacement = replacement.replace('<img', `<img data-original-src="${original}"`);
      if (!/\sdecoding=/.test(replacement)) replacement = replacement.replace('<img', '<img decoding="async"');
      if (imageIndex > 0 && !/\sloading=/.test(replacement)) replacement = replacement.replace('<img', '<img loading="lazy"');
    }
    imageIndex++;
    updated += html.slice(end, match.index) + replacement;
    end = match.index + tag.length;
  }
  updated += html.slice(end);
  if (updated !== html) await writeFile(page, updated);
}

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === 'previews') continue;
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (entry.name.endsWith('.html')) await updatePage(path);
  }
}

await walk(resolve(root, 'projects'));
for (const name of await readdir(root)) {
  if (name.endsWith('.html')) await updatePage(resolve(root, name));
}
const dataPath = resolve(root, 'data/projects.json');
const projects = JSON.parse(await readFile(dataPath, 'utf8'));
for (const project of projects) {
  if (project.image) project.preview = await preview(project.image, resolve(root, 'index.html'));
}
await writeFile(dataPath, JSON.stringify(projects, null, 2) + '\n');
console.log(`Generated ${cache.size} previews: ${(originalBytes / 1048576).toFixed(1)} MB originals -> ${(previewBytes / 1048576).toFixed(1)} MB previews.`);
