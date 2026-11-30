# OpenMeet site

The public site at https://openmeet.io: the landing page, the docs and the in-browser demo at `/demo/`. The output is static files with no runtime dependencies. The build uses `marked` and `highlight.js` to turn the docs' Markdown into pages, and Vite to build the demo from the web app's own components.

```sh
npm ci --ignore-scripts                  # the app workspaces the demo bundles
npm ci --prefix apps/site                # build-time packages only
npm ci --prefix apps/site/demo           # Vite, for the demo
npm run site:build                       # writes apps/site/dist (fails if the demo build fails)
python3 -m http.server -d apps/site/dist 4173
```

Open http://localhost:4173/ and http://localhost:4173/docs/.

## Layout

- `src/` holds the landing page (`index.html`, `site.css`, `site.js`) and the docs assets (`docs/docs.css`, `docs/docs.js`).
- `docs/` holds the docs as Markdown. The folder is the sidebar section and the URL: `docs/agents/create-your-first-agent.md` becomes `/docs/agents/create-your-first-agent/`, and `index.md` in a folder is that folder's page. Sections and their order are `SECTIONS` in `build.mjs`.
- `build.mjs` writes `dist/`: the landing page with the shared header, one `index.html` per docs page, each page's Markdown next to it (`/docs/agents/create-your-first-agent.md`, for "Copy Markdown" and "View Markdown"), `docs/search.json` for search, and the screenshots the pages use, copied from `docs/images`.

## Docs pages

Each page starts with front matter:

```yaml
---
title: Create your first agent
description: The gray lead sentence under the title, also the meta description.
order: 3              # position in its section
navTitle: Overview    # optional, shorter sidebar label
group: Reference      # optional, puts the page in a collapsible sidebar group
steps: true           # optional, numbers the h2s up to <!-- steps-end -->
prompt: true          # optional, shows "Copy prompt for a coding agent" (on by default under agents/)
---
```

- Link other pages root-relative (`/docs/agents/scopes/#scopes-for-external-agents`). The build fails on a link to a page or heading that does not exist.
- `<!-- cards -->` before a list of `[Title](/docs/...): text` items renders it as link cards.
- `> [!NOTE]`, `> [!TIP]` and `> [!WARNING]` render as callouts.
- A code fence can take a title: ```` ```js title="server.mjs" ````.
- Write plain, direct sentences in sentence case, with no em dashes. Every command, variable, route, scope and event name must exist in the code.

`docs/agents/tools.md` contains `<!-- tool-reference -->`, which the build replaces with a reference generated from `docs/agents/openapi.json`, a snapshot of the app's `/api/agent/v1/openapi.json`. The build compares it with `AGENT_TOOL_DEFINITIONS` in `apps/web/lib/agent-gateway/tools.ts` and fails when they differ. Refresh it from a running app:

```sh
curl -s http://localhost:3001/api/agent/v1/openapi.json \
  | node -e 'const d=JSON.parse(require("fs").readFileSync(0));d.servers=[{url:"https://openmeet.example.com"}];console.log(JSON.stringify(d,null,2))' \
  > apps/site/docs/agents/openapi.json
```

## agents.md and llms.txt

- `agents.md` (this folder) is the one-file guide for coding agents, published at `/agents.md`. The build fills `<!-- @scopes -->`, `<!-- @tools -->` and the `{{...}}` limits from the app's source (`renderAgentsGuide` in `build.mjs`) and fails when a pattern stops matching, a placeholder is unknown, or the prose names a tool that does not exist. Edit the prose by hand; keep it accurate to the code.
- `/llms.txt` is generated from the docs pages and points to `/agents.md` first.

## Landing page

- The hero window holds the live demo (`demo/`, served at `/demo/`): the real web app on fake data, in an iframe that `site.js` loads when the window nears the viewport. A screenshot (`docs/images/demo-poster-*.jpg`) shows until then. Up to 760px wide there is no iframe; the phone screenshot opens `/demo/` full screen. How the demo works and how to keep it in step with the app: [docs/project/web-demo.md](docs/project/web-demo.md).
- The tour ("A morning at Fieldstone") mockups are static HTML and use the seeded demo data only.
- The header (progressive blur and floating nav) is shared with the docs: `renderHeader()` in `build.mjs` writes it where `index.html` has `<!-- @header -->`.
- Claims on the page come from the root README and the docs. Update the comparison table when the product changes, and keep it to claims you can check on each vendor's public pages ("Varies by plan" where it does).
- Red (`--live`) marks live things only: recording, the speaking ring, the newest caption. Do not use it for decoration.

## Both

- Colors follow `docs/BRAND.md`. Pages follow the system theme, and the toggle in the header overrides it for that browser (one setting for the landing page and the docs).
- Check changes at 1440, 1024 and 375 to 430px wide, in light and dark, with no horizontal scroll and 44px tap targets on phones.
- The site is served at the domain root, so docs use root-relative paths (`/docs/...`, `/images/...`). The landing page keeps relative paths.
- Pages use Switzer (Indian Type Foundry, ITF Free Font License) for headings and text, with an Arial fallback sized to its metrics so the swap does not move text. The license allows self-hosting on the site but not redistributing the files through a repository, so they are not committed: `build.mjs` fetches the 400, 500 and 600 weights from Fontshare into `dist/fonts` (cached in `apps/site/.cache/fonts`, gitignored). A build without network still succeeds and uses the fallback. The only outside request from a page is the GitHub star count on the landing page, shown from 50 stars.

`.github/workflows/site.yml` installs the build packages, builds `dist/` and publishes it to GitHub Pages at https://openmeet.io (custom domain set in the repository's Pages settings; DNS for openmeet.io is on Cloudflare, DNS only, not proxied) on pushes to `main` that touch `apps/site/**`, `docs/images/**` or the agent gateway's tool list. Pages must be set to "GitHub Actions" as its source. Any other static host can serve `dist/` too.
