---
title: The web demo
description: How the in-browser demo at openmeet.io/demo works, what is real and what is simulated, and how to keep it in step with the app.
order: 6
---

The demo at [openmeet.io/demo](https://openmeet.io/demo/) is the real OpenMeet web app running in the visitor's browser on fake data. The landing page shows it in the hero window. There is no server behind it: GitHub Pages serves it as static files with the rest of the site, and nothing a visitor does leaves their browser.

## How it works

The demo lives in `apps/site/demo`. It is a small Vite and React build that imports the web app's own client components from `apps/web` (through the app's `@/` path alias) and the UI library from `packages/ui`. It does not redraw any screen, so when the app changes, the demo changes with it on the next site build.

What the browser cannot run is swapped out:

| In the app | In the demo |
| --- | --- |
| Server components (`page.tsx`) that load data and render a shell | A thin wrapper per route in `src/pages/` that reads the same data from the mock store and renders the same shell with the same props |
| `/api/*` route handlers | Mock handlers in `src/mock/domains/`, called by a patched `window.fetch` (and `XMLHttpRequest` for uploads) |
| Server actions (`"use server"` files) | A Vite plugin replaces each export with a stub that calls a mock handler registered with `serverAction()` |
| Server-sent events (chat room streams) | An in-memory `EventSource` fed by the mock handlers |
| `next/navigation`, `next/link`, `next/image`, `next/dynamic` | Shims in `src/shims/` over a hash router (`/demo/#/chat?room=...`), so any static host works |
| LiveKit (`livekit-client`, `@livekit/components-react`) | A simulated room with scripted participants, speaking indicators and live captions. It never opens the camera or microphone and plays no audio |
| The Spaces collab server (`@hocuspocus/provider`) | In-memory Yjs documents, so the canvas, docs and sheets are fully editable |

The data is the fictional Fieldstone team from `apps/web/scripts/seed-demo.mjs`: Maya Chen (the visitor is signed in as Maya), Omar Haddad, Priya Nair, Lena Fischer, Sam Rivera, Daniel Brooks, Alex Morgan and Jordan Park, the `#dispatch-launch` channel, and the Dispatch 2.0 go or no-go prep meeting with its notes. The docs screenshots and the mobile app use the same story. `src/mock/story.ts` holds the shared ids, slugs and times; seeded times are relative to the moment the visitor arrives.

Changes are kept per visitor in `sessionStorage`, so a reload keeps them and a new tab starts fresh. If a page fails, its error screen has a "Start the demo over" button. The tabs above the landing page window (Chat, Call, AI notes, Spaces, Calendar) switch the embedded demo to that screen.

The demo makes no network calls besides its own static files: no real endpoints, no analytics, no secrets. A request to anything else is refused. Things that truly need a real server or another site, such as signing out or downloading a file, show a "Not available in the demo" message.

## Real and simulated

Real: every screen, component, layout and interaction comes from `apps/web` and `packages/ui`, including the call stage, captions, the chat timeline and composer, the notes page, the calendar and the Spaces canvas with its doc and sheet editors.

Simulated: the data, teammates who sometimes reply a few seconds after you post, OpenMeet AI answers (canned but written for this story, streamed like the real ones), the people in the call and what they say, and the notes written when you leave the call.

## Build and test

```bash
npm ci --ignore-scripts                 # the app workspaces the demo bundles
npm ci --prefix apps/site               # the site's build tools
npm ci --prefix apps/site/demo          # Vite
node apps/site/build.mjs                # landing page, docs and dist/demo
npm test --prefix apps/site/demo        # mock store unit tests
npx playwright test -c apps/site/demo/playwright.config.ts   # smoke test of dist/demo
```

The site build fails if the demo build fails. For work on the demo itself, `npm run dev --prefix apps/site/demo` serves it with hot reload at `http://localhost:4852/demo/`.

The landing page loads the demo into its hero window only when the window nears the viewport, and shows a screenshot until then. On phones it keeps the screenshot, and a tap opens `/demo/` full screen. After a visible change, refresh the screenshots with `node apps/site/demo/scripts/posters.mjs` (it writes `docs/images/demo-poster-*.jpg`).

## Keeping it in sync

- A new route in `apps/web/app`: add it to `src/routes.tsx` with a wrapper in `src/pages/` that mirrors the new `page.tsx`.
- A changed `page.tsx` (new props, new data): change its wrapper the same way.
- A new or changed `/api` route or response shape: change the handler in `src/mock/domains/`. While the demo runs, `window.__demoDebug()` in the browser console lists API paths and server actions it was asked for but has no handler for.
- A new server action: register it with `serverAction("<file>#<export>", ...)`. Without one, the action shows "Not available in the demo".
- A new browser API that reaches the network or a device: patch it in `src/mock/install.ts`.
- New seed data in `seed-demo.mjs`: add it to the matching domain seed, so the story stays the same everywhere.

The smoke test sends a message, opens a thread, opens the meeting notes, and joins and leaves the call, and fails on any console error or on any request that is not a static file.
