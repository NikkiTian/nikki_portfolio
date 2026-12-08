# Nikki - Design portfolio

A multi-page HTML, CSS, and JavaScript portfolio with 23 projects. The home page
and Explore page load local JSON asynchronously and let visitors combine a text
search with seven category filters. No backend or frontend framework is needed.

## Run locally

1. Open a terminal in this project folder.
2. Run `npm install` once to install Vite.
3. Run `npm run dev` and keep that terminal open.
4. Open the URL Vite prints, normally `http://localhost:5173/`.
   Explore is at `http://localhost:5173/explore.html`.

Use the local server: opening the HTML file directly does not allow the JSON
request and ES modules to work normally.

## Production

1. Run `npm run build`. Production files are created in `dist/`.
2. Run `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`.
3. Open `http://127.0.0.1:4173/`.

Vite bundles and minifies the Home/Explore JavaScript and CSS. The small copy step
in `vite.config.mjs` keeps the other HTML pages, classic scripts, and original
asset paths in `dist/`. Vite warns that classic scripts cannot be bundled;
these scripts are deliberately copied and still run with `defer`. The other
project pages keep their readable HTML and CSS. Some images also have generated
hashed copies because Vite processes the HTML inputs.

## Code map

- `js/explore-main.js`: connects the form, URL history, loading, and page updates.
- `js/project-data.js`: receives a URL and fetch function, returns the JSON data.
- `js/project-search.js`: returns matching projects using loops and conditions.
- `js/project-view.js`: reads category links and returns new options or cards.
- `data/projects.json`: titles, years, categories, image paths, and project links.
- `components.js`: shared navigation templates and two small custom elements.
- `art-slideshow.js`: previous/next, keyboard arrows, scrolling, and resize handling.
- `style.css`: shared appearance, including concept-sheet and zine layouts.
- `explore.css`: search form styles.
- `vite.config.mjs`: multi-page build and copying original assets.

The reusable ES modules do not import each other or run page-changing code when
imported. They receive their inputs and return values. The view module creates
new detached elements; the main script inserts them and updates the active tags.
The search function is pure: it does not change its input or use the DOM.
Fetching necessarily performs I/O, so the data loader is not mathematically pure;
its fetch function is passed explicitly and the request starts only when called.
This follows the brief's examples of data-request and DOM-related modules while
keeping effects out of module initialization.

## Course brief checklist

| Requirement | Implementation |
| --- | --- |
| Frontend HTML/CSS/JS application | Existing portfolio pages and interactive project explorer |
| Asynchronous datasource | `await fetcher(url)` and `await response.json()` using local JSON |
| Reusable ES6 modules and main script | Data, search, and view modules coordinated by `explore-main.js` |
| Self-contained modules with return values | Explicit inputs and returned arrays/data/elements; no shared module state |
| User interaction and standard HTML | Search input, category select, reset/retry buttons, image galleries, audio and video |
| npm and Vite workflow | `dev`, `build`, and `preview` scripts |
| Production output | Vite generates `dist/`; Home/Explore bundles are minified |
| Avoid unnecessary libraries | Vite is the only direct development dependency; browser code uses native APIs |
| Git repository | Existing repository and GitHub URL in `package.json` |

The brief allows local JSON; an external API, authentication, backend, charting
library, and form submission are examples or optional choices, not all mandatory
features. Check the licenses of any borrowed code and assets before submission;
this code review cannot establish their provenance.

## Editing content

Add a project page by copying a similar HTML file, then add its record to
`data/projects.json`. Keep image path capitalization identical to the folder name.
Use the existing category names from `components.js`. Empty categories remain
selectable. The first two Home cards are kept as their original HTML elements.

Edit `sidebarTemplate` and `navigationTemplate` in `components.js` to update shared
navigation. Keep `<site-sidebar>` and `<site-navigation>` in each page. The
navigation uses two custom elements so the same markup can be reused everywhere.
Normal links still load normal pages; there is no single-page routing system.

Category changes update the URL and highlighted right-edge tag. Reload and
Back/Forward restore the category. Search terms are not stored in the URL.
Clear filters resets both fields. Loading errors show the existing retry button.
Project images, copy, page order, media, and external play/read links are retained.

## Review and verification (December 8, 2026)

Reviewed all 28 HTML pages, CSS, JavaScript modules, navigation/slideshow scripts,
data, build configuration, package files, and test scripts before editing.
Generated `dist/` and third-party `node_modules/` are outputs, not student source.

Simplified chained array operations and conditional expressions into loops and
`if/else`; removed the unused category helper, old season carousel and its tests,
and unnecessary direct dependencies already managed by Vite. Moved repeated zine
and concept-sheet CSS into the shared stylesheet and expanded CSS formatting.
Local JSON was checked during the review. The optional verification scripts were
later removed to simplify the project; they were not used by the website.

Also corrected `MakingOutPet` path capitalization and allowed the slideshow's
counter to be absent on Frankenstein, where it was already commented out. The
counter stays invisible and the existing arrow/scroll behavior can now finish
without a null-element exception.

Browser checks in Edge covered Home loading, multi-word search, combined category
filtering, no results, clearing filters, Back navigation, Explore category URLs,
and Four Seasons next-image controls. This is a targeted desktop check, not an
exhaustive mobile or external-media playback audit.
