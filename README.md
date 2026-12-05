# albertzorzolan.github.io

Source for Albert Zorzolan's personal site, served by GitHub Pages at https://albertzorzolan.github.io. It is plain HTML, CSS and JavaScript, with no build step. There are four pages: `index.html` (home), `projects.html`, `experience.html` and `creative.html`. `about.html` redirects to the home page. Edit a page, commit, and push to `main`.

## Files

- `tokens.css`: every colour, font, size and spacing value. Change a colour here and it changes everywhere.
- `base.css`: resets shared by every page.
- `styles.css`: the page styles. It imports the two files above.
- `site.js`: the top bar hiding on scroll, the word-by-word heading reveals, the statement that lights up as you scroll, the tabs on the home page, the project preview beside the home page list, the photo rail buttons, and the contents list on the Projects page.
- `map.js`: the network in the home page hero. Each dot links to an item on another page (the `to:` values). `w:` is a dot's position on the wide map and `t:` on the phone map. If you rename an item's `id`, update `map.js` too.

Every animation stops when the visitor's system asks for reduced motion, and every page reads fine with JavaScript off.

The top bar and footer are repeated on every page, so change all four when you edit them.

When you change `styles.css`, `tokens.css`, `site.js` or `map.js`, also change the `?v=` value where each page loads them (the same value on all pages), so visitors with an old cached copy get the new files.
