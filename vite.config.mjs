import { defineConfig } from 'vite';
import { cpSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const pages = readdirSync(root).filter((name) => name.endsWith('.html'));
const preserved = [
  ...pages.filter((name) => !['explore.html', 'index.html'].includes(name)),
  'components.js', 'art-slideshow.js', 'season-carousel.js', 'style.css', 'headshot.png',
  'CreativeCodingWebsite', 'GalleryInventoryWeb', 'diatype-font-family',
  'frankenstein', 'soundscapes', 'makingoutpet', 'A Sorry Place', 'Four Seasons', 'Picnic', 'Dangled Dreams', 'Stranded', 'zhu shan', 'best thing fish', 'my body', 'Game Concepts', 'Branding/MABVI', 'Branding/Vermilion', 'Zines', 'data',
];

export default defineConfig({
  base: './',
  appType: 'mpa',
  publicDir: false,
  build: {
    outDir: 'dist',
    rolldownOptions: { input: pages.map((page) => resolve(root, page)) },
  },
  plugins: [{
    name: 'preserve-original-portfolio',
    apply: 'build',
    // Preserve legacy HTML and every original URL byte-for-byte. Vite still
    // bundles and optimizes Explore's modules and CSS. Classic scripts stay classic.
    closeBundle() {
      for (const name of preserved) {
        if (existsSync(resolve(root, name))) {
          cpSync(resolve(root, name), resolve(root, 'dist', name), { recursive: true });
        }
      }
    },
  }],
});
