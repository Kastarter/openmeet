# Contributing to OpenMeet

Thanks for helping. This guide covers local setup, the repository layout, the checks a change must pass, and how to send it.

## Ground rules

- Follow the [code of conduct](CODE_OF_CONDUCT.md).
- Report security problems privately, as described in [SECURITY.md](SECURITY.md). Do not open a public issue for them.
- Read [AGENTS.md](AGENTS.md) for the stack, layout and conventions. It applies to people as much as to coding agents.
- Open an issue before you put real work into a large change or a roadmap item, so nobody duplicates it.

## Repository layout

| Path | What it is |
| --- | --- |
| `apps/web` | The Next.js 16 web app: UI, API routes, Prisma schema, worker and meeting agent |
| `apps/web/lib` | Server and shared logic, grouped by domain (`messaging`, `agents`, `agent-gateway`, `calendar`, `ai`, `speech`, `voice`, ...) |
| `apps/web/scripts` | Worker, meeting agent, demo seed and `*.test.mjs` contract tests |
| `apps/web/e2e` | Playwright end-to-end specs |
| `apps/desktop` | Tauri v2 desktop shell that loads the web app |
| `apps/site` | The openmeet.io landing page and docs. Docs are Markdown in `apps/site/docs` (`npm run site:build`) |
| `packages/ui` | `@openmeet/ui`, the component library, shipped as TypeScript source |
| `docker/messaging` | Rocket.Chat and MongoDB for local development |
| `docker/livekit` | Local LiveKit server |
| `deploy` | Production Docker Compose stack, Caddyfile and cloud-init |
| `scripts` | Installer and helpers to start and stop the local stack |

## Development setup

You need Node.js 22 (see `.nvmrc`), npm, and Docker with Compose. Live captions in local development also need [uv](https://docs.astral.sh/uv/) on an Apple Silicon Mac, or any OpenAI-compatible speech server.

1. Install dependencies from the repository root. The root `.npmrc` sets `legacy-peer-deps`, so a plain install works.

   ```sh
   npm install
   ```

2. Create `apps/web/.env.local` from the example and fill in the local values.

   ```sh
   cp apps/web/.env.production.example apps/web/.env.local
   ```

   For local work, set at least these and leave the rest empty:

   ```sh
   DATABASE_URL=postgresql://openmeet:openmeet@localhost:5433/openmeet
   OPENMEET_SESSION_SECRET=<output of: openssl rand -hex 32>
   BETTER_AUTH_SECRET=<output of: openssl rand -hex 32>
   BETTER_AUTH_URL=http://localhost:3001
   OPENMEET_PORTAL_URL=http://localhost:3001
   NEXT_PUBLIC_PORTAL_URL=http://localhost:3001
   OPENMEET_DEV_LOGIN=1
   OPENMEET_MESSAGING_PILOT=1
   LIVEKIT_URL=ws://localhost:7880
   NEXT_PUBLIC_LIVEKIT_URL=ws://localhost:7880
   LIVEKIT_API_KEY=<any key name>
   LIVEKIT_API_SECRET=<output of: openssl rand -hex 32>
   ```

   `OPENMEET_DEV_LOGIN=1` turns on developer sign-in, where you type any name and email. Never set it in production. Never put a secret in a `NEXT_PUBLIC_*` variable.

3. Start PostgreSQL and apply the migrations before the meeting agent or collaboration server connects.

   ```sh
   docker compose -f apps/web/docker-compose.yml up -d --wait postgres
   npm run db:deploy -w apps/web
   ```

4. Start the remaining services and the web app.

   ```sh
   scripts/dev-services.sh start
   cd apps/web
   npx next dev -p 3001
   ```

   The scripts use PostgreSQL on `localhost:5433`, Rocket.Chat on `localhost:3100` and LiveKit on `localhost:7880`. On the first run, copy the generated Rocket.Chat values from `docker/messaging/.env` into `apps/web/.env.local` as described in [docker/messaging/README.md](docker/messaging/README.md).

   Open http://localhost:3001 and use developer sign-in.

5. Optional: load the demo workspace. It signs in through the running app, so start the app first.

   ```sh
   npm run seed:demo -- --base-url=http://localhost:3001
   ```

   Sign in as Maya Chen (`maya@example.com`). Running it again changes nothing.

`scripts/start-all.sh` starts a fuller stack (Postgres, MinIO, Mailpit, LiveKit, the web app on port 3000, the meeting agent and the notes worker). Use it when you work on email, storage or notes generation.

### AI features locally

- **LLM.** Set `LLM_PROVIDER=bedrock` with AWS credentials and `BEDROCK_*` model ids, or `LLM_PROVIDER=openai-compatible` with `LLM_OPENAI_BASE_URL` and `LLM_OPENAI_MODEL` pointing at a local server such as Ollama.
- **Live captions.** Set `SPEECH_PROVIDER=openai-compatible` and `SPEECH_OPENAI_BASE_URL=http://127.0.0.1:8792/v1`. `scripts/dev-services.sh` then starts `apps/web/scripts/dev-speech-server.py`, which uses local Whisper and the system voices on Apple Silicon. The same server handles chat dictation.

## Checks to run

Run these from `apps/web` before you open a pull request. CI runs the same set.

```sh
# Type check. The project is large, so raise the heap limit.
NODE_OPTIONS=--max-old-space-size=8192 npx tsc --noEmit

# CI treats lint warnings as failures.
npm run lint -- --max-warnings=0

# Contract tests that need no database or other service
npm run test:speech
npm run test:meeting-agent
npm run test:identity
npm run test:seed-safety
npm run test:installer
npm run test:meeting-integrity
npm run test:recording-playback
npm run test:worker-integrity
npm run test:call-session
npm run test:messaging
npm run test:messaging-ai
npm run test:agent-gateway
npm run test:agent-url-safety
npm run test:org-admin
npm run test:session-security
npm run test:ai-generation-retry
npm run test:ai-enhancement
npx playwright test --list
npm run test:spaces
npm run test:mobile-push
npm run test:notifications
npm run test:search
npm run test:guest-scope
npm run test:meeting-ai
npm run test:live-recording
```

The installer tests simulate Docker operations. CI also runs ShellCheck and validates the generated configuration with Docker Compose. Set `OPENMEET_TEST_DOCKER="$(command -v docker)"` to include that validation locally. `npm run test:media` uses local `ffmpeg` and `ffprobe` binaries.

### Database and browser checks

Use a **new disposable local database** on PostgreSQL 17. Do not point any of these variables at application data. These tests write fixtures and activate shared teams permanently in that database. In a clean shell in `apps/web`, set `DATABASE_URL` to the test database, then run the following.

```sh
export AI_PROPOSAL_TEST_DATABASE_URL="$DATABASE_URL"
export TEAM_TEST_DATABASE_URL="$DATABASE_URL"
npx prisma validate
npx prisma generate
OPENMEET_MULTI_TENANT=0 npm run db:deploy
npm run test:rate-limit
npm run test:mobile-routes
npm run test:ai-proposals
npx playwright install chromium
SINGLE_TEST_DATABASE_URL="$DATABASE_URL" npm run e2e:single
OPENMEET_MULTI_TENANT=1 npm run db:deploy
npm run test:teams

export BETTER_AUTH_SECRET="$(openssl rand -hex 32)"
export OPENMEET_SESSION_SECRET="$(openssl rand -hex 32)"
export BETTER_AUTH_URL=https://meet.example.test
export OPENMEET_PORTAL_URL="$BETTER_AUTH_URL"
npm run build
npm run e2e:teams
```

The single-workspace suite starts a development portal and a temporary recording store on loopback ports 3331 and 3332. The team browser suite starts the production app on loopback with a temporary certificate and local TLS mailbox. It covers browser and Expo-style HTTP sessions. For deployment instructions, see [shared teams](apps/site/docs/self-hosting/teams.md).

CI also checks the [native app](apps/mobile/README.md) from its independent lockfile, exports both platforms, tests the [offline demo](apps/site/docs/project/web-demo.md) and builds the docs. The complete job definitions are in [ci.yml](.github/workflows/ci.yml).

Other Playwright specs in `apps/web/e2e` need a running application with the appropriate services.

```sh
E2E_BASE_URL=http://localhost:3001 npm run e2e:livekit                       # two-person call
E2E_BASE_URL=http://localhost:3001 npx playwright test e2e/meeting-live-captions.spec.ts --workers=1
```

The live captions spec needs macOS (it generates speech with `say` and `sox`), the meeting agent, and a speech provider.

To measure caption accuracy (WER/CER and latency) after a speech change, run `node scripts/speech-accuracy.mjs` from `apps/web` (macOS). It streams generated English, Arabic and mixed speech through the configured provider. `--hard --gain=-20 --snr=15` adds hesitations, coughs, room reverb and a quiet, noisy mic; `--mode=livekit` sends the audio through a real meeting and the running meeting agent instead.

If you change `prisma/schema.prisma`, add a migration with `npx prisma migrate dev --name <short_name>` and commit it. Migrations must be additive and safe to apply before the code that uses them is deployed.

## Conventions

For authorization, data model, worker or client-cache changes, review the [security guide](SECURITY_GUIDE.md). Include a test for the same account in two different teams as well as a request by an unrelated account.

The full list is in [AGENTS.md](AGENTS.md). The ones reviewers check first:

- **UI.** Build on `@openmeet/ui` components and design tokens. Put new reusable parts in `packages/ui/src` instead of one-off styling in the app. Every screen works in light and dark themes and at 390px wide with no horizontal scroll. Touch targets are at least 44px.
- **Server code.** Server-only modules start with `import "server-only"`. Validate every browser input with zod. Route handlers stay thin and call into `lib/`.
- **Secrets.** Secrets live only in gitignored env files. Example files get empty or placeholder values.
- **Times.** Store UTC instants. The browser sends an explicit instant and an IANA time zone.
- **Writing.** Docs, comments and UI copy use plain, concrete sentences in sentence case. No marketing language. Do not name vendors in UI copy unless the vendor is a setting the user chose.

## Extending OpenMeet

### Add an LLM provider

Every text generation call goes through `apps/web/lib/ai/llm`. Call sites use `generateText`, `generateJson` or `getLlmProvider()` and never import a vendor SDK.

1. Implement `LlmProvider` from `lib/ai/llm/types.ts` in a new file next to `bedrock.ts` and `openai-compatible.ts`: `modelId(tier)`, `complete(request)` and `stream(request)`. Support both tiers, `quality` and `fast`.
2. Add the provider id to `LlmProviderId` and a `case` in `getLlmProvider()` in `lib/ai/llm/index.ts`. Read configuration from env vars with a common prefix.
3. Add the variables, empty, to `apps/web/.env.production.example` with a short comment, and list the provider in AGENTS.md.
4. Add a contract test that runs against a local stub server, as the Bedrock tests do.

### Add a speech provider (live captions)

Speech providers live in `apps/web/lib/speech` and implement `SpeechProvider` from `lib/speech/types.ts`: streaming recognition (`asr`), synthesis (`tts`) and a `translator`. Use `createLlmTranslator()` from `lib/speech/translate.ts` for translation unless your service translates itself.

1. Add `lib/speech/<name>.ts` and a `case` in `getSpeechProvider()` and `isSpeechConfigured()` in `lib/speech/provider.ts`.
2. Emit interim and final results with a language code (`en` or `ar` today). The meeting agent handles everything after that: packets, saving, translation tracks.
3. Document the env vars and add a test to `scripts/speech-contract.test.mjs` against a stub server.

### Add a voice provider ("Talk to OpenMeet AI")

Voice providers implement `VoiceProvider` from `lib/voice/types.ts` and are picked by `VOICE_PROVIDER` in `lib/voice/provider.ts`. A provider returns a LiveKit URL and token for a fresh room with its agent dispatched. Keep `persona.ts` in the system prompt so the voice agent introduces itself as OpenMeet AI.

### Add an agent tool

Workspace agents call OpenMeet through the same audited executor as MCP and REST clients.

1. Define the tool in `AGENT_TOOL_DEFINITIONS` in `lib/agent-gateway/tools.ts`: name, scope, input schema, and a handler that rechecks access for the calling user. Write tools need a dry run, confirmation and an idempotency key.
2. If the tool needs a new scope, add it to `lib/agent-gateway/scopes.ts` and to the database check that lists allowed scopes (a migration).
3. To offer it in the no-code builder, add an id to `AGENT_TOOL_IDS` and `AGENT_TOOL_INFO` in `lib/agents/catalog.ts` and map it to gateway tool names in `OPENMEET_TOOL_MAP` in `lib/agents/runtime.ts`.
4. Extend `scripts/agent-gateway-integrity.test.mjs`, and check that the tool appears in the OpenAPI document at `/api/agent/v1/openapi.json`.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):

```
<type>(<optional scope>): <summary in the imperative mood>
```

Common types: `feat`, `fix`, `docs`, `refactor`, `test`, `perf`, `build`, `ci`, `chore`. Mark breaking changes with `!` after the type or a `BREAKING CHANGE:` footer.

```
feat(calendar): add weekly recurrence editor
fix(chat): keep thread scroll position after reconnect
docs: explain the demo seed
```

### Sign off your commits (DCO)

OpenMeet uses the [Developer Certificate of Origin](https://developercertificate.org/) instead of a contributor license agreement. By signing off, you state that you wrote the change or have the right to submit it under the project's license. Add the sign-off with `-s`:

```sh
git commit -s -m "fix(chat): keep thread scroll position after reconnect"
```

This adds a line like `Signed-off-by: Your Name <you@example.com>` with the name and email from your git config. Every commit in a pull request needs one. To sign off commits you already made, run `git rebase --signoff main` and force-push your branch.

## Branches

Branch from `main` with a prefix that matches the change: `feat/`, `fix/`, `docs/`, `refactor/`, `test/` or `chore/`. Example: `fix/invite-email-timezone`.

## Pull requests

- Keep one logical change per pull request.
- Add or update tests for any change in behavior. A bug fix comes with a test that fails without it.
- Run the checks above and fill in the pull request template: what changed, why, and how you tested it.
- Include screenshots for visible UI changes at desktop width and at 390px, in light and dark.
- Do not change layout or styling outside the scope of your change.
- Link the issue the pull request closes, if there is one.

A maintainer reviews every pull request. Pull requests are squash-merged, so the title must be a valid Conventional Commit.

### Checklist

- [ ] TypeScript and lint pass with no errors or warnings.
- [ ] The service-free contract tests pass.
- [ ] New behavior has tests; schema changes have a migration.
- [ ] UI changes checked in light and dark, at 1440px and 390px.
- [ ] No secrets, personal data or real names in code, fixtures or screenshots.
- [ ] Every commit is signed off.

## AI-assisted contributions

You may use AI coding tools. The rules are the same as for any other code:

- You are the author and you are accountable for every line you submit.
- Read and understand the change before you open the pull request. You must be able to explain it in review.
- Run the code and the checks yourself. Do not submit output you have not run.
- Do not submit generated tests that only restate the implementation, or comments that describe what the code obviously does.
- Say in the pull request description if a large part of the change was generated.

## Issues

Use the issue templates: **Bug report** for something broken (steps, expected, actual, environment) and **Feature request** for a new capability (the problem first, then the proposal). Search existing issues before you open a new one. For questions and open ideas, use GitHub Discussions if it is enabled.

## License

OpenMeet is licensed under the [GNU Affero General Public License v3.0 only](LICENSE). Contributions are accepted under the same license (inbound = outbound), confirmed by the DCO sign-off.

Parts of `packages/ui` are derived from an Apache-2.0 UI library. Keep `packages/ui/NOTICE` and `packages/ui/LICENSE` with it. See [NOTICE](NOTICE).
