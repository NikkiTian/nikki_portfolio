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
