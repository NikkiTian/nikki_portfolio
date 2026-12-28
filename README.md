# Nikki's Portfolio

A multi-page HTML, CSS, and JavaScript portfolio, update in progress.

Project files live under `projects/` in the five site categories:

- `game-design/`
- `web-creative-technology/`
- `graphic-visual/`
- `fine-arts/`
- `sound-design/`

Each project folder contains its existing page (when it has one) and media.
Externally hosted projects have their local thumbnails in their own folders;
their external destinations are unchanged. Sketches remain one collection.
Category overview pages remain at the category level, including the shared
Sound Design page, whose three projects have their own media folders.

Shared site images (portrait, logos, favicon, texture, and cursors) live in
`assets/images/`. Project images stay beside their project pages.
Fonts live in `assets/diatype-font-family/`.
Shared styles and navigation scripts remain at the root.
`data/projects.json` supplies project links and thumbnails.
`data/legacy-routes.json` maps old page addresses to their new locations; Vite
serves these redirects during development and generates them in `dist` on build.
Redirects preserve query strings and section anchors.

Run `npm run build`, then `node scripts/verify.mjs dist` to check the built files.

After adding or replacing project images, run `npm run images:preview`.
This generates WebP previews (maximum 960px on either side, quality 72) in
each image folder's `previews/` directory and updates project HTML and card
metadata. Commit the generated previews with those changes. Original files
and full-size lightbox links are retained. `data-original-src` records the
source for regenerating HTML previews; `image` retains the card's original
and `preview` supplies its smaller display image. Animated GIFs and SVGs are
left as supplied. Both local development and static builds use the previews.
All root and project HTML pages are included. Images after the first use lazy
loading unless a loading preference is already set; previews decode asynchronously.
