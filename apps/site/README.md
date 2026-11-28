# OpenMeet site

The public landing page. Plain HTML, CSS and a few lines of JavaScript, with no framework and no build dependencies.

```sh
npm run site:build                       # writes apps/site/dist
python3 -m http.server -d apps/site/dist 4173
```

- `src/` holds `index.html`, `site.css` and `site.js`. Edit these.
- Screenshots come from `docs/images`. `build.mjs` copies the ones the page references into `dist/images`, so the README and the site share one set.
- The "How it works" pictures are HTML mockups of the app, not screenshots. Each step in `index.html` holds one (`.mock`, drawn on a 560 x 440 canvas and scaled to its box); `site.js` copies it into the sticky stage on wide screens. They use the app's tokens from `packages/ui/src/styles.css` and only the seeded demo data.
- Colors follow `docs/BRAND.md`. The page follows the system theme, and the toggle in the header overrides it for that browser.
- Check changes at 1440px and 390px wide, in light and dark, with no horizontal scroll.
- Every link and asset path is relative (no leading `/`), because GitHub Pages serves the site under `/openmeet/`.
- The page loads Inter Tight (400, 500 and 400 italic) from Google Fonts and falls back to the system font. There are no other outside requests apart from the GitHub star count, which shows only once the API answers.
- Claims on the page come from the root README and `docs/`. Update the comparison table and the spec rows when the product changes.

`.github/workflows/site.yml` builds `dist/` and publishes it to GitHub Pages at https://openmeet.io (custom domain set in the repository's Pages settings; DNS for openmeet.io is on Cloudflare, DNS only, not proxied) on pushes to `main` that touch `apps/site/**` or `docs/images/**`. Pages must be set to "GitHub Actions" as its source. Any other static host can serve `dist/` too.
