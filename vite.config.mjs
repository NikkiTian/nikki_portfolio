import { defineConfig } from 'vite';
import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const preserved = [
  '.nojekyll', // Let GitHub Pages serve image names that start with an underscore.
  'assets/images',
  'components.js', 'art-slideshow.js', 'style.css',
  'assets/diatype-font-family', 'projects', 'data',
];
const pages = [];
for (const name of readdirSync(root)) {
  if (name.endsWith('.html')) {
    pages.push(resolve(root, name));
    if (name !== 'index.html' && name !== 'explore.html') {
      preserved.push(name);
    }
  }
}
function collectProjectPages(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) collectProjectPages(path);
    else if (entry.name.endsWith('.html')) pages.push(path);
  }
}
collectProjectPages(resolve(root, 'projects'));
const legacyRoutes = JSON.parse(readFileSync(resolve(root, 'data/legacy-routes.json'), 'utf8'));
function redirectPage(destination) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Moved</title>
<script>location.replace(${JSON.stringify(destination)} + location.search + location.hash);</script>
<noscript><meta http-equiv="refresh" content="0;url=${destination}"></noscript>
<a href="${destination}">Continue to project</a></html>`;
}

export default defineConfig({
  base: './',
  appType: 'mpa',
  publicDir: false,
  build: {
    outDir: 'dist',
    rolldownOptions: { input: pages },
  },
  plugins: [{
    name: 'legacy-page-addresses',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = new URL(req.url, 'http://localhost').pathname.slice(1);
        if (!Object.hasOwn(legacyRoutes, path)) return next();
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(redirectPage(legacyRoutes[path]));
      });
    },
  }, {
    name: 'preserve-original-portfolio',
    apply: 'build',
    // Keep the original paths for project pages and full-size images.
    closeBundle() {
      for (const name of preserved) {
        cpSync(resolve(root, name), resolve(root, 'dist', name), { recursive: true });
      }
      for (const [old, destination] of Object.entries(legacyRoutes)) {
        writeFileSync(resolve(root, 'dist', old), redirectPage(destination));
      }
    },
  }],
});
