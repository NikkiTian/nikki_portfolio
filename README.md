# Nikki - Design portfolio

A static HTML, CSS, and JavaScript portfolio. Open `index.html` directly in a browser or serve the folder with any static web server. No build step is required.

## Shared navigation

Edit `components.js` to update navigation across every page:

- `sidebarTemplate`: name animation, project links, About, contact, social links, and CV.
- `navigationTemplate`: top category links.

Every HTML page loads `components.js` and includes `<site-sidebar></site-sidebar>` before `<main>` and `<site-navigation></site-navigation>` inside `<main>`. The components automatically mark the current page with `aria-current="page"`. Styles remain in `style.css`.

Navigation requires JavaScript. Pages still use normal links and browser page loads; these shared components centralize editing rather than turning the site into a single-page app.

## Add a project

Create an HTML page using an existing project page as a starting point. Keep the shared component tags and script, replace the project content, and add its link once in `sidebarTemplate`. Add a home-page thumbnail in `index.html` if desired.

Image assets live in their project folders. Font files are in `diatype-font-family/`.

## Development and production build

The existing pages can still be opened directly. The new Explore page uses ES6
modules and fetched JSON, so serve it over HTTP:

```sh
npm install
npm run dev
npm run build
npm run preview
```

The home page now includes search and category filtering in its existing project
grid. Its two original project cards are reused unchanged when data loads and
remain available if loading fails or the source page is opened directly.
`/explore.html` also remains available at its original URL. The right-edge tags
remain on the right. Vite builds all root HTML pages into `dist/`;
there is no SPA routing fallback and no deployment configuration.

The preservation plugin in `vite.config.mjs` copies unchanged legacy pages, scripts,
styles, and asset folders unchanged after Vite builds. This deliberately retains
classic-script behavior and original asset URLs, including full-image links.
Vite's classic-script warnings are expected; those scripts are copied unchanged.
Home and Explore are processed by Vite so their module bundles and CSS are optimized. Generated hashed copies of
some legacy assets also remain in the output; preservation takes priority over
deduplicating the existing site's assets.

## Explore extension

`data/projects.json` indexes twenty-three projects without moving their original
content. Titles, image descriptions, and links come from existing pages.
The right-edge tags in `components.js` define the category names and order used
by both the home and Explore dropdowns: Game Design, Web Design & Development,
Creative Coding, Branding/Marketing, Visual Design, Fine Arts, and Sound Design.
Categories without projects remain selectable and show an empty-results message.
Tags open the home page with a category query parameter; dropdown changes update
that parameter and the active tag. Reload and browser Back/Forward restore the
selected category. The wordmark returns to the unfiltered home page.

Onishi Gallery Inventory Management System is one project under Web Design &
Development. Creative Coding Website is under Creative Coding; Frankenstein is
under Fine Arts; the three sound projects remain under Sound Design. Project
cards retain their original destination URLs. Existing category page URLs remain
available; their shared tags now lead to the unified category filters.

`js/explore-main.js` coordinates asynchronous loading, search and category events.
`project-data.js` loads and validates JSON; `project-search.js` filters data without
DOM effects; `project-view.js` renders into explicitly supplied elements. Search
and category filters combine, and Clear filters restores the full list. Loading,
empty-result and retry states are included. `explore.css` is scoped to the new page.

With a production preview running on port 4173, run:

```sh
node scripts/verify.mjs
```

This checks module behavior, original file preservation against Git HEAD, all
production page responses, local links/assets and the absence of SPA fallback.
Set `PREVIEW_URL` if preview uses another port. DOM checks use a test double, not
a real browser; desktop/mobile appearance and keyboard/media behavior still need
browser QA when a browser testing surface is available. The known slideshow
status-element issue is intentionally unchanged.

## Later phase: playable projects

Playable game integration remains part of the Dynamic Playable Portfolio roadmap.
Four Seasons has a Game Design page using all five `Four Seasons/car-n.png`
images in numeric order. It uses the same horizontal scroll-snap gallery and
`art-slideshow.js` as Frankenstein, with swipe, arrow controls and keyboard
navigation instead of autoplay. Its arrows use the same yellow backgrounds as Frankenstein.
The supplied YouTube video is
embedded below the itch.io link at the bottom of the project content.
Its thumbnail is `car-1.png`; the play link uses the supplied itch.io URL.
A Sorry Place has a Game Design page with all eight supplied images in numeric
order, the original description, and the supplied itch.io play link. Its listing
thumbnail uses `A Sorry Place/1.png`.
Making Out with Your Pet now has a Game Design project page using the supplied
`makingoutpet/` images, including gameplay screenshots and both endings. Its
Play on itch.io button uses the supplied project URL. No embedded game or local
build has been added; embedding remains a later phase.
No local game builds or gameplay recordings were found in this repository. The
existing itch.io profile link is not a specific game embed URL. Existing creative
coding links are interactive-project candidates, not confirmed embeddable games.

Once actual builds or game URLs are provided, evaluate direct launch links first,
then optional click-to-load embeds if supported by the game's host. Local web
builds would require checking their asset paths and hosting requirements. Gameplay
previews should use supplied screenshots or recordings of the actual game. No
game URLs, builds, previews or embeds have been invented or added.
