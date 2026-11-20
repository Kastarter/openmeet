# AGENTS.md

Guidance for coding agents and contributors working in this repository. Keep it short and current. Put durable facts here, not progress logs.

OpenMeet is a self-hostable meetings, chat, calendar, and AI notes app. The video layer is migrating from Jitsi to LiveKit, and the AI provider integrations will be replaced. Do not invest in Jitsi-specific code or provider internals without an issue that asks for it.

## Stack

- Node.js 22, npm workspaces (`apps/web`, `packages/ui`). The root `.npmrc` sets `legacy-peer-deps=true`.
- Next.js 16 App Router, React 19. This Next.js version has breaking changes from older releases. Read the matching guide in `node_modules/next/dist/docs/` before you use an API you are unsure of.
- `proxy.ts` replaces `middleware.ts` in Next 16.
- Prisma 7 with the `prisma-client` generator. The client is generated into `apps/web/generated/prisma` and imported as `@/generated/prisma/client`. Config lives in `apps/web/prisma.config.ts`, not in `schema.prisma`.
- PostgreSQL through `@prisma/adapter-pg`. Every connection sets `timezone=UTC`. The pool is capped per process (`DATABASE_POOL_MAX`, default 3).
- Better Auth 1.6 with the Prisma adapter, alongside a legacy signed session cookie (`openmeet_session`) for guest, access-code, and invite-link sessions.
- `@openmeet/ui` (`packages/ui`): OpenMeet's component library, shipped as TypeScript source in `packages/ui/src` with no build step. AGPL-3.0-only, with parts derived from Humain Foundation UI (Apache-2.0): keep `packages/ui/NOTICE` and `LICENSE` until a clean-room rewrite passes `node scripts/check-ui-overlap.mjs --strict`. Built on Base UI, class-variance-authority and Tailwind CSS 4. Next compiles it through `transpilePackages`.
- Rocket.Chat (separate service in `docker/messaging`) backs messaging.
- S3-compatible storage (MinIO locally) for recordings and generated images.
- Tauri v2 desktop shell (`apps/desktop`) that loads the web app. No second frontend.

## Layout

```
apps/web/
  app/                 routes; (portal)/ holds the signed-in shell pages
  app/api/             route handlers; keep them thin
  components/          React components
  lib/                 server and shared logic, grouped by domain
    agent-gateway/     OAuth, MCP, REST, scopes, audited tool executor
    calendar/          access, free/busy, recurrence, validation
    messaging/         Rocket.Chat adapter, DTOs, AI assistant
    notifications/     notification ledger and contracts
    org-admin/         roles, lifecycle, audit
    search/            search projection and queries
    ai/                notes pipeline, templates, retry policy
  prisma/              schema.prisma and migrations
  scripts/             worker, captions relay, seeders, *.test.mjs contract tests
  e2e/                 Playwright specs
packages/ui/src/       component library source and styles.css (tokens)
apps/desktop/          Tauri shell
docker/messaging/      Rocket.Chat + MongoDB compose
scripts/               start-all.sh / stop-all.sh for the full local stack
```

## Conventions

### Commands

- Type check from `apps/web`: `NODE_OPTIONS=--max-old-space-size=8192 npx tsc --noEmit`.
- Lint: `npm run lint -w apps/web`.
- Contract tests are plain `node --test` files in `apps/web/scripts/*.test.mjs`, wired as `test:*` scripts in `apps/web/package.json`. See CONTRIBUTING.md for the service-free set that CI runs.
- Every schema change needs a Prisma migration. Migrations must be additive and safe to apply before the code that uses them is deployed.

### Code

- Server-only modules start with `import "server-only"`. Do not import a server-only module from a client component, even transitively through an error or type file. Local `tsc` passes in that case but the production build fails.
- Logic shared between TypeScript and plain Node scripts (worker, relay, tests) is written as `.mjs` with a sibling `.d.mts` for types.
- Contract tests import TypeScript through `jiti`. Pass React server conditions with the CLI flag `node --conditions=react-server`. Do not set `NODE_OPTIONS` inside a `package.json` script, because that discards the caller's heap limit.
- Treat every browser boundary as untrusted. Validate input with zod on the server.
- Never put secrets in `NEXT_PUBLIC_*` variables. `.env.production.example` lists every variable.
- Times: store UTC instants. The browser submits an explicit instant plus an IANA time zone. Do not rely on server local time.
- Rate limits are Postgres-backed fixed windows in `lib/rate-limit.ts`. Return `429` with retry metadata from API routes.

### UI and CSS

- `app/globals.css` imports `@openmeet/ui/styles.css` once and has `@source "../../../packages/ui/src"`, so Tailwind scans the library and the app in one compile. Every standard Tailwind utility works in app code. Design tokens and `@theme` mappings live in `packages/ui/src/styles.css`.
- Layer order matters. Tailwind utilities are imported unlayered and after the prototype stylesheets. Inside a layer they lose to the unlayered global resets and spacing utilities silently stop working.
- The library API is a contract: app code imports only from `@openmeet/ui`. Change a component in `packages/ui/src/components`, not by overriding its internals from app CSS.
- `AppShellCard` (the main panel) is full-bleed with a 1px start border. Route panels inside it (`.portal-screen-panel`) drop their own radius and border.
- Use the shared layout classes instead of ad hoc spacing: `.portal-content-container` for page gutters, `.portal-page-header` and `.portal-page-header-action` for title rows. Scroll wrappers do not add their own horizontal padding.
- Colors come from design tokens. Follow `docs/BRAND.md`. Destructive actions must not look like primary buttons.
- Fonts fall back to system UI fonts when `--font-inter` is absent. Do not use `next/font/google`; offline and sandboxed builds cannot fetch it.
- Touch targets are at least 44px. Check new pages at 1440px and 390px wide with no horizontal overflow.
- Use the library `Tabs` for tablists so roving focus and tab/panel linkage work.
- Form dialogs use `Dialog.Popup size="form" layout="sectioned"` (fixed header and footer, scrolling body, bottom sheet under 640px) with `PropertyRow`, `DateTimeRangeField`, `TimeZonePicker`, `SegmentedControl`, `TokenInput`, `FileDropzone` and `Disclosure`. Field focus is neutral (`fieldFocusClasses`); only errors are red, because brand red and error red are nearly the same hue.
- `--card` is translucent in dark mode. Opaque overlays use `bg-dialog`; picker panels over a dialog use `bg-dialog-raised`.
- Form dialog rows: control text starts 12px inside the control column (ghost fields keep `px-3`, no negative margins); an end time never silently rolls to the next day; put `Dialog.SubmitHint` in the footer (sectioned dialogs submit their form on Cmd/Ctrl+Enter); dialogs opened outside `Dialog.Trigger` pass `finalFocus` back to the opener.

## Architecture

### Identity and access

- Microsoft Entra ID is an optional single-tenant social provider in Better Auth. It is enabled only when all of its variables are set.
- `OPENMEET_DEV_LOGIN=1` enables developer sign-in. Production must leave it unset.
- Invite-scoped sessions can only enter their own meeting. `proxy.ts` must not auto-forward them from `/login`, or navigation loops.
- Guest users are identified by the generated `@guest.openmeet.local` email suffix and are excluded server-side from directories, mentions, and email.
- Organization roles are only `admin` and `member`. `lib/org-admin/` locks the organization row for role and lifecycle writes, checks actor and target in the same organization, and writes append-only audit rows. `User.deactivatedAt` is canonical; mirrors to other systems are best effort.
- `/m/[slug]` is a bearer capability for any signed-in user with the link. Notes, transcripts, and recordings stay organizer or invitee only. Page metadata uses the same visibility rules as the page body.

### Meetings

- Meeting lifecycle is derived at read time from `scheduledAt ?? createdAt`, duration, explicit end or cancellation, and a 15-minute grace period. A heartbeat from an active call extends it.
- The call surface is one persistent element owned by `CallSessionProvider`, positioned over the room, focus, or minimized target with CSS. Never re-parent or remount it on navigation; that drops the call.
- Email goes through a transactional outbox (one job per parent), with stable provider idempotency keys and ICS attachments. Delivery rechecks recipient preferences. SMTP is optional; without it, sharing falls back to copy-link.
- Notifications use a user-scoped ledger with dedupe keys and portal-relative hrefs. The parent operation commits first; a notification failure is logged and never fails the parent.

### Calendar

- Postgres is canonical. The calendar UI fetches range-scoped feed DTOs; authorization, redaction, writes, and free/busy stay in `lib/calendar/`.
- Recurrence uses UTC parent rows plus keyed exception rows. Feed, free/busy, and reminders share `lib/calendar/recurrence.mjs`, with a hard cap of 200 instances per parent per range.
- Drive range loading from the calendar's date-change callback into an abortable fetch with a stable event array. Async event-source callbacks raced React dev remounts and dropped events.

### Search

- Global search reads a tenant-scoped `SearchDocument` projection in Postgres.
- Writes enqueue versioned outbox rows in the same transaction. Inline application runs in a savepoint; a retry drainer uses bounded `SKIP LOCKED` batches. Reads fail closed while a source is pending.
- Ranking uses `simple` full-text search plus `pg_trgm`, filtered by organization and owner or invitee ACLs. Message search is delegated to Rocket.Chat and returned as a separate group.
- `scripts/backfill-search.mjs` rebuilds the projection.

### Messaging

- The portal talks to Rocket.Chat with delegated per-user credentials and normalizes messages once into DTOs for history, search, send, and realtime. Clients get typed SSE events (`message.created|updated|deleted`, typing).
- Recheck fresh room membership before every write, reaction, pin, forward, and file download. Discovery returns 404 for unknown rooms; writes without membership return 403.
- Message text renders through one allowlisted GFM renderer. Raw HTML is escaped. Only `http:`, `https:`, `mailto:`, and same-origin relative links are allowed.
- Files are served only through an authenticated portal proxy that rebinds file to message to room, forces unsafe MIME types to download, and sets `nosniff`. Uploads are size, type, and magic-byte checked.
- `_updatedAt` is not an edit marker. Only an explicit `editedAt` shows a message as edited.
- Rocket.Chat quirks: `im.create` needs `username` or a comma-separated `usernames` string; `rooms.saveNotification` partially applies before failing if you send audio or unread-alert fields; EJSON dates need normalizing.

### Agent gateway

- External agents connect through OAuth authorization code with PKCE. Access tokens are opaque and hashed; refresh tokens rotate.
- MCP (`/api/mcp`) and REST (`/api/agent/v1`, with an OpenAPI document) share one audited executor in `lib/agent-gateway/`. Every call rechecks source ACLs and pins checks to the grant's organization.
- Generated agent secrets and client ids use the `om_` prefix. Token validation also accepts the legacy `hm_` prefix.
- Scopes are resource-first (`calendar:write`, `people:read`, ...). Writes support a dry run and require explicit confirmation plus an idempotency key.

### In-app AI assistant

- Lives in `lib/messaging/ai-*.ts`: conversations, memory, versioned drafts with compare-and-swap, proposals, and attachments.
- Context (open drafts, recent chats) is assembled on the server and injected into the system prompt, bounded and marked untrusted. Do not leave recall to the model.
- Tool results are model-influenced input. An id in a tool result is not proof of ownership; recheck before binding.
- No tool performs an outward-facing action directly. Proposals produce a card the user must confirm. This confirm gate, not the prompt, bounds prompt injection.

### Background processes

- `scripts/worker.mjs` processes recordings and generates notes. `scripts/captions-server.mjs` is the live captions relay. Both run outside the Next.js server.
- The relay and portal share `CAPTIONS_FINALIZE_SECRET`, which must stay server-only. Deploy the relay before the portal when the protocol changes.

## Known issues

Verified against the current tree. Remove an entry when you fix it.

- `npx tsc --noEmit` reports one error in `apps/web/lib/better-auth.ts` from Better Auth version drift.
- `npm run lint` passes, but `eslint.config.mjs` downgrades `react-hooks/set-state-in-effect`, `react-hooks/immutability` and `react-hooks/refs` to warnings. About 28 existing sites need refactoring before those rules go back to errors.
- `scripts/global-search-contract.test.mjs` and `scripts/notifications-contract.test.mjs` (not wired to npm scripts) still read the removed `components/portal-sidebar.tsx` and fail. jiti-based tests alias `server-only` through `scripts/server-only-path.mjs`.
- `test:rate-limit` and `test:ai-proposals` need a real Postgres database. `test:ai-proposals` skips unless `AI_PROPOSAL_TEST_DATABASE_URL` is set.
- When you touch AI notes or action items, check for lost updates. Edits, regeneration, and live versus recording transcripts write the same rows, so use version or compare-and-swap checks.
