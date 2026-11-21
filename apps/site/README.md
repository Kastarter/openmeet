# OpenMeet site

The public landing page. Plain HTML, CSS and a few lines of JavaScript, with no framework and no build dependencies.

```sh
npm run site:build                       # writes apps/site/dist
python3 -m http.server -d apps/site/dist 4173
```

- `src/` holds `index.html`, `site.css` and `site.js`. Edit these.
- Screenshots come from `docs/images`. `build.mjs` copies the ones the page references into `dist/images`, so the README and the site share one set.
- Colors follow `docs/BRAND.md`. The page follows the system theme, and the toggle in the header overrides it for that browser.
- Check changes at 1440px and 390px wide, in light and dark, with no horizontal scroll.

Any static host can serve `dist/`.
