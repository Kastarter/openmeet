# Contributing to OpenMeet

Thanks for helping. This guide covers local setup, the checks a change must pass, and how to send it.

Meetings run on LiveKit. Recording (LiveKit Egress), live captions, breakout rooms and the shared whiteboard are not rebuilt on it yet, and the current AI provider integrations will be replaced. Open an issue before you put real work into those areas.

## Ground rules

- Follow the [code of conduct](CODE_OF_CONDUCT.md).
- Report security problems privately, as described in [SECURITY.md](SECURITY.md). Do not open a public issue for them.
- Read [AGENTS.md](AGENTS.md) for the stack, layout, and conventions. It applies to people as much as to coding agents.

## Repository layout

| Path | What it is |
|---|---|
| `apps/web` | The Next.js 16 web app: UI, API routes, Prisma schema, worker and relay scripts |
| `apps/desktop` | Tauri v2 desktop shell that loads the web app |
| `packages/ui` | `@openmeet/ui`, OpenMeet's own component library, shipped as TypeScript source in `packages/ui/src` |
| `docker/messaging` | Rocket.Chat and MongoDB for the messaging feature |
| `scripts` | Helpers to start and stop the full local stack |

## Development setup

You need Node.js 22 (see `.nvmrc`), npm, and Docker with Compose.

1. Install dependencies from the repository root. The root `.npmrc` sets `legacy-peer-deps`, so a plain install works.

   ```sh
   npm install
   ```

2. Create your environment file.

   ```sh
   cd apps/web
   cp .env.production.example .env
   ```

   For local work, set at least these values and leave the rest empty:

   ```sh
   DATABASE_URL=postgresql://openmeet:openmeet@localhost:5433/openmeet
   OPENMEET_SESSION_SECRET=<output of: openssl rand -hex 32>
   BETTER_AUTH_SECRET=<output of: openssl rand -hex 32>
   BETTER_AUTH_URL=http://localhost:3000
   OPENMEET_PORTAL_URL=http://localhost:3000
   NEXT_PUBLIC_PORTAL_URL=http://localhost:3000
   OPENMEET_DEV_LOGIN=1
   OPENMEET_SMTP_HOST=127.0.0.1
   OPENMEET_SMTP_PORT=1025
   ```

   `OPENMEET_DEV_LOGIN=1` turns on developer sign-in. Never set it in production. Never put a secret in a `NEXT_PUBLIC_*` variable.

3. Start Postgres, MinIO, and Mailpit.

   ```sh
   docker compose up -d
   ```

   Postgres listens on `localhost:5433`. Mailpit shows sent mail at http://localhost:8025. The MinIO console is at http://localhost:9001.

4. Apply the database migrations and generate the Prisma client.

   ```sh
   npx prisma migrate deploy
   npx prisma generate
   ```

5. Start the dev server.

   ```sh
   npm run dev
   ```

   Open http://localhost:3000.

`scripts/start-all.sh` starts the full stack, including the captions relay and the notes worker. You only need it when you work on those parts.

For chat and calls, `scripts/dev-services.sh start|stop|status` runs Postgres, Rocket.Chat (`docker/messaging`, port 3100) and a LiveKit server (`docker/livekit`, port 7880; the Homebrew `livekit-server` binary if installed, Docker otherwise). It reads `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` from `apps/web/.env.local` and creates `docker/messaging/.env` with generated secrets on first run. Copy the Rocket.Chat values into `apps/web/.env.local` as described in `docker/messaging/README.md`, and set `OPENMEET_MESSAGING_PILOT=1` when you sign in with developer login.

## Checks to run

Run these from `apps/web` before you open a pull request. CI runs the same set.

```sh
# Type check. The project is large, so raise the heap limit.
NODE_OPTIONS=--max-old-space-size=8192 npx tsc --noEmit

# Lint
npm run lint

# Contract tests that need no database or external service
npm run test:captions-relay
npm run test:identity
npm run test:seed-safety
npm run test:meeting-integrity
npm run test:recording-playback
npm run test:worker-integrity
npm run test:call-session
```

Other `test:*` scripts in `apps/web/package.json` need Postgres, Rocket.Chat, or other services. Run the ones that cover the code you changed. Playwright end-to-end specs live in `apps/web/e2e` and run with the `e2e:*` scripts against a running app. `npm run e2e:livekit -w apps/web` (with `E2E_BASE_URL=http://localhost:3001`) runs a real two-person call against the local LiveKit server using Chromium's fake camera and microphone.

If you change `prisma/schema.prisma`, add a migration with `npx prisma migrate dev --name <short_name>` and commit it.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):

```
<type>(<optional scope>): <summary in the imperative mood>
```

Common types: `feat`, `fix`, `docs`, `refactor`, `test`, `perf`, `build`, `ci`, `chore`. Mark breaking changes with `!` after the type or a `BREAKING CHANGE:` footer.

Examples:

```
feat(calendar): add weekly recurrence editor
fix(messaging): keep thread scroll position after reconnect
docs: explain local MinIO setup
```

## Branches

Branch from `main` and name the branch with a prefix that matches the change:

- `feat/` new features
- `fix/` bug fixes
- `docs/` documentation only
- `refactor/` code changes with no behavior change
- `test/` tests only
- `chore/` tooling, dependencies, and CI

Example: `fix/invite-email-timezone`.

## Pull requests

- Keep one logical change per pull request. Split unrelated fixes into separate pull requests.
- Add or update tests for any change in behavior. A bug fix should come with a test that fails without it.
- Make sure the checks above pass locally.
- Fill in the pull request template: what changed, why, and how you tested it.
- Include screenshots for visible UI changes, at desktop width and at 390px.
- Do not change layout or styling outside the scope of your change.
- Link the issue the pull request closes, if there is one.

A maintainer reviews every pull request. Expect questions and requested changes. Pull requests are squash-merged, so the title should be a valid Conventional Commit.

## AI-assisted contributions

You may use AI coding tools. The rules are the same as for any other code:

- You are the author and you are accountable for every line you submit.
- Read and understand the change before you open the pull request. You must be able to explain it in review.
- Run the code and the checks yourself. Do not submit output you have not executed and verified.
- Do not submit generated tests that only restate the implementation, or comments that describe what the code obviously does.
- Say in the pull request description if a large part of the change was generated.

Pull requests that show no sign of having been run or reviewed by their author may be closed without a full review.

## Issues

Use the issue templates:

- **Bug report**: something is broken. Include steps to reproduce, what you expected, what happened, and your environment.
- **Feature request**: a new capability or a change in behavior. Describe the problem first, then the proposed solution.

For questions and open-ended ideas, use GitHub Discussions if it is enabled. For security issues, follow [SECURITY.md](SECURITY.md).

Search existing issues before you open a new one.

## License

OpenMeet is licensed under the [GNU Affero General Public License v3.0 only](LICENSE). By submitting a contribution, you agree that it is licensed under the same terms (inbound = outbound). There is no contributor license agreement to sign.

`packages/ui` is distributed under AGPL-3.0-only, but parts of it are derived from Humain Foundation UI (Apache-2.0). Keep `packages/ui/NOTICE` and `packages/ui/LICENSE` with it. See [NOTICE](NOTICE) for details and for the packages it builds on.
