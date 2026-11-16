# albertzorzolan.github.io

Source for Albert Zorzolan's personal site, served by GitHub Pages at https://albertzorzolan.github.io. It is plain HTML, CSS and a little JavaScript, with no build step. There are four pages: `index.html` (home, with the network map), `projects.html`, `experience.html` and `creative.html`. `about.html` redirects to the home page. All pages share `styles.css`; `map.js` draws the map on the home page. Edit a page, commit, and push to `main`.

The top bar and footer are repeated on every page, so change all four when you edit them.

Each dot on the map links to an item on another page (the `to:` values in `map.js`). If you rename an item's `id`, update `map.js` too.

When you change `styles.css` or `map.js`, also change the `?v=` value where each page loads it (the same value on all pages), so visitors with an old cached copy get the new file.
