---
title: Contributing
description: Run OpenMeet locally, run the checks, and send a change.
order: 2
---

Contributions are welcome. This page gets you to a running development setup. [CONTRIBUTING.md](https://github.com/Kastarter/openmeet/blob/main/CONTRIBUTING.md) in the repository is the full guide: layout, checks, commit style, the DCO sign-off and how to extend OpenMeet with new providers and tools.

## Local development

You need Node.js 22, npm, and Docker with Compose. macOS and Linux both work.

```bash
git clone https://github.com/Kastarter/openmeet.git
cd openmeet
npm install
cp apps/web/.env.production.example apps/web/.env.local   # then set the values below
docker compose -f apps/web/docker-compose.yml up -d --wait postgres
npm run db:deploy -w apps/web
scripts/dev-services.sh start    # Rocket.Chat, LiveKit, meeting agent and collab server
cd apps/web
npx next dev -p 3001
```

For local work, set at least `DATABASE_URL`, `OPENMEET_SESSION_SECRET`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `OPENMEET_PORTAL_URL`, `NEXT_PUBLIC_PORTAL_URL`, `OPENMEET_DEV_LOGIN=1`, the `LIVEKIT_*` values and the `ROCKETCHAT_*` values. `OPENMEET_DEV_LOGIN=1` turns on developer sign-in, where you type any name and email. Never set it in production.

Open http://localhost:3001 and use developer sign-in.

## Demo data

Load a demo workspace with people, channels, meetings, notes and an agent:

```bash
npm run seed:demo -w apps/web -- --base-url=http://localhost:3001
```

Then sign in as Maya Chen (`maya@example.com`). Running it again changes nothing.

## Checks

Run these from `apps/web` before you open a pull request. CI runs the same set.

```bash
NODE_OPTIONS=--max-old-space-size=8192 npx tsc --noEmit
npm run lint -- --max-warnings=0
npm run test:agent-gateway   # and the other service-free test:* scripts
```

CI also uses a disposable PostgreSQL database to exercise both deployment modes, tests a production build with a local HTTPS mailbox, and checks the native and demo apps. Follow the [test instructions](https://github.com/Kastarter/openmeet/blob/main/CONTRIBUTING.md#checks-to-run). Activating shared teams in an existing database is a one-way change.

## Sending a change

- Open an issue before a large change or a roadmap item.
- Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) and sign off every commit (`git commit -s`).
- Check UI changes in light and dark, at 1440px and 390px wide.
- Keep secrets, personal data and real names out of code, fixtures and screenshots.

## Working on these docs

The docs are Markdown in `apps/site/docs`, built into static pages by `apps/site/build.mjs`:

```bash
npm ci --prefix apps/site    # marked and highlight.js, used only at build time
npm run site:build
python3 -m http.server -d apps/site/dist 4173
```

`apps/site/README.md` explains the front matter and the build.
