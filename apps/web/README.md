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
npx prisma migrate deploy
npm run dev
```

Open http://localhost:3000. Mail sent in development shows up in Mailpit at http://localhost:8025.

To load demo data (users `jordan@example.com`, `alex@example.com`, and `sam@example.com`), run `OPENMEET_SEED_DEMO=1 node scripts/seed-demo.mjs`.

`scripts/start-all.sh` at the repository root starts the full stack, including the captions relay and notes worker.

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
npm run lint
NODE_OPTIONS=--max-old-space-size=8192 npx tsc --noEmit
npm run test:meeting-integrity   # one of several contract suites, see package.json
```

## License

AGPL-3.0. See the repository root for details.
