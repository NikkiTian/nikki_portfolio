import { defineConfig } from 'vite';
import { cpSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const preserved = [
  '.nojekyll', // Let GitHub Pages serve image names that start with an underscore.
  'main bg.png',
  'components.js', 'art-slideshow.js', 'style.css', 'headshot.png', 'mouseLogo_Blue_noBG.ico', 'cursor.png', 'cursor_arrow.png',
  'CreativeCodingWebsite', 'GalleryInventoryWeb', 'diatype-font-family',
  'frankenstein', 'soundscapes', 'MakingOutPet', 'A Sorry Place', 'Four Seasons',
  'Picnic', 'Dangled Dreams', 'Stranded', 'zhu shan', 'best thing fish', 'my body',
  'Game Concepts', 'Games', 'Branding', 'Courseworks', 'Zines', 'sketches', 'data',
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

export default defineConfig({
  base: './',
  appType: 'mpa',
  publicDir: false,
  build: {
    outDir: 'dist',
    rolldownOptions: { input: pages },
  },
  plugins: [{
    name: 'preserve-original-portfolio',
    apply: 'build',
    // Keep the original paths for project pages and full-size images.
    closeBundle() {
      for (const name of preserved) {
        cpSync(resolve(root, name), resolve(root, 'dist', name), { recursive: true });
      }
    },
  }],
});
