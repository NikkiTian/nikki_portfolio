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
