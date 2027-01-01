# OpenMeet web app

The Next.js app for OpenMeet: meetings, calendar, chat, and AI meeting notes.

## Requirements

- Node.js 22 or newer
- Docker, for the local Postgres, MinIO, and Mailpit services

## Local setup

From the repository root:

```bash
npm install
docker compose -f apps/web/docker-compose.yml up -d
```

Create `apps/web/.env.local` with at least:

```bash
DATABASE_URL="postgresql://openmeet:openmeet@127.0.0.1:5433/openmeet?schema=public"
OPENMEET_SESSION_SECRET="any-string-of-at-least-32-characters"
BETTER_AUTH_SECRET="a-different-string-of-at-least-32-characters"
OPENMEET_PORTAL_URL="http://localhost:3000"
NEXT_PUBLIC_PORTAL_URL="http://localhost:3000"
OPENMEET_DEV_LOGIN="1"
OPENMEET_SMTP_HOST="127.0.0.1"
OPENMEET_SMTP_PORT="1025"
OPENMEET_EMAIL_FROM="OpenMeet <meet@example.com>"
```

Then apply migrations and start the dev server:

```bash
cd apps/web
npm run db:deploy
npm run dev
```

Open http://localhost:3000. Mail sent in development shows up in Mailpit at http://localhost:8025.

To load demo data (users `jordan@example.com`, `alex@example.com`, and `sam@example.com`), run `OPENMEET_SEED_DEMO=1 node scripts/seed-demo.mjs`.

`scripts/start-all.sh` at the repository root starts the full stack, including the captions relay and notes worker.

## Shared teams

For a separate local database and Mailpit, set `OPENMEET_MULTI_TENANT=1`, `OPENMEET_EMAIL_OTP=1` and `BETTER_AUTH_URL=http://localhost:3000` alongside the local values above. Use a real sender address in the test domain and independent random secrets. Run `npm run db:deploy` with the flag set before starting the app. Open Mailpit to retrieve the sign-in code. Shared mode disables password sign-in and demo seeds.

Production requires HTTPS. Read the [activation and recovery guide](../site/docs/self-hosting/teams.md) before upgrading any installation.

## Configuration

`.env.production.example` lists every variable, grouped by area: core, auth, video, storage, AI, email, and messaging. Optional features stay off until their variables are set.

## Project layout

| Path | Contents |
|---|---|
| `app/` | Routes, layouts, and route handlers |
| `components/` | React components |
| `lib/` | Server and shared logic |
| `prisma/` | Database schema and migrations |
| `scripts/` | Worker, captions relay, seed script, and contract tests |
| `e2e/` | Playwright tests |

## Checks

```bash
npm run lint -- --max-warnings=0
NODE_OPTIONS=--max-old-space-size=8192 npx tsc --noEmit
npm run test:meeting-integrity   # one of several contract suites, see package.json
```

## License

AGPL-3.0. See the repository root for details.
