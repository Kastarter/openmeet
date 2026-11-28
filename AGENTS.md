# AGENTS.md

Guidance for coding agents and contributors working in this repository. Keep it short and current. Put durable facts here, not progress logs.

OpenMeet is a self-hostable meetings, chat, calendar, and AI notes app. Meetings run on LiveKit, LLM calls go through one provider interface (Amazon Bedrock by default), and voice mode uses a pluggable voice-agent provider.

## Stack

- Node.js 22, npm workspaces (`apps/web`, `packages/ui`). The root `.npmrc` sets `legacy-peer-deps=true`.
- Next.js 16 App Router, React 19. This Next.js version has breaking changes from older releases. Read the matching guide in `node_modules/next/dist/docs/` before you use an API you are unsure of.
- `proxy.ts` replaces `middleware.ts` in Next 16.
- Prisma 7 with the `prisma-client` generator. The client is generated into `apps/web/generated/prisma` and imported as `@/generated/prisma/client`. Config lives in `apps/web/prisma.config.ts`, not in `schema.prisma`.
- PostgreSQL through `@prisma/adapter-pg`. Every connection sets `timezone=UTC`. The pool is capped per process (`DATABASE_POOL_MAX`, default 3).
- Better Auth 1.6 with the Prisma adapter, alongside a legacy signed session cookie (`openmeet_session`) for guest, access-code, and invite-link sessions.
- `@openmeet/ui` (`packages/ui`): OpenMeet's component library, shipped as TypeScript source in `packages/ui/src` with no build step. AGPL-3.0-only, with parts derived from Humain Foundation UI (Apache-2.0): keep `packages/ui/NOTICE` and `LICENSE` until a clean-room rewrite passes `node scripts/check-ui-overlap.mjs --strict`. Built on Base UI, class-variance-authority and Tailwind CSS 4. Next compiles it through `transpilePackages`.
- Rocket.Chat (separate service in `docker/messaging`) backs messaging.
- LiveKit (`livekit-client`, `@livekit/components-react` hooks, `livekit-server-sdk`) carries meeting audio and video. Local dev runs `livekit-server` from `docker/livekit`.
- LLMs: `lib/ai/llm` provider interface; Amazon Bedrock (`@aws-sdk/client-bedrock-runtime`, Converse API) by default, or any OpenAI-compatible server.
- Voice mode: `lib/voice` provider interface; HUMAIN's hosted LiveKit voice agent is the one implementation.
- S3-compatible storage (MinIO locally) for recordings and generated images.
- Tauri v2 desktop shell (`apps/desktop`) that loads the company's server (local setup page first, validated with `GET /api/health`). No second frontend. Server pages get IPC only for the `desktop_*` bridge commands via a runtime capability; keep `/api/health` public and returning `service: "openmeet"`. See `apps/desktop/README.md`.

## Layout

```
apps/web/
  app/                 routes; (portal)/ holds the signed-in shell pages
  app/api/             route handlers; keep them thin
  components/          React components
  lib/                 server and shared logic, grouped by domain
    agent-gateway/     OAuth, MCP, REST, scopes, audited tool executor
    agents/            workspace agents: runtime, bots, MCP client, webhooks
    calendar/          access, free/busy, recurrence, validation
    messaging/         Rocket.Chat adapter, DTOs, AI assistant
    notifications/     notification ledger and contracts
    org-admin/         roles, lifecycle, audit
    search/            search projection and queries
    ai/                notes pipeline, templates, retry policy; llm/ provider interface
    speech/            live captions: speech providers, meeting agent, live transcript
  prisma/              schema.prisma and migrations
  scripts/             worker, meeting agent, seeders, *.test.mjs contract tests
  e2e/                 Playwright specs
packages/ui/src/       component library source and styles.css (tokens)
apps/desktop/          Tauri shell
docker/messaging/      Rocket.Chat + MongoDB compose
docker/livekit/        local LiveKit server config + compose (dev only)
deploy/                production compose stack, Caddyfile, cloud-init (docs/deploy.md)
scripts/               start-all.sh / stop-all.sh for the full local stack; dev-services.sh for Postgres, Rocket.Chat, LiveKit
```

## Conventions

### Commands

- Type check from `apps/web`: `NODE_OPTIONS=--max-old-space-size=8192 npx tsc --noEmit`.
- Lint: `npm run lint -w apps/web`.
- Contract tests are plain `node --test` files in `apps/web/scripts/*.test.mjs`, wired as `test:*` scripts in `apps/web/package.json`. See CONTRIBUTING.md for the service-free set that CI runs.
- Demo data: `npm run seed:demo -w apps/web -- --base-url=http://localhost:3001` (needs the running app with `OPENMEET_DEV_LOGIN=1`). It creates the fictional Fieldstone workspace (sign in as `maya@example.com`) through the app's API and is safe to rerun. Docs screenshots in `docs/images/` come from it.
- Every schema change needs a Prisma migration. Migrations must be additive and safe to apply before the code that uses them is deployed.
- In dev, `lib/prisma.ts` and `lib/messaging/identity.ts` rebuild their cached clients when a hot reload brings a new class, so `prisma generate` does not need a dev server restart.

### Code

- Server-only modules start with `import "server-only"`. Do not import a server-only module from a client component, even transitively through an error or type file. Local `tsc` passes in that case but the production build fails.
- Logic shared between TypeScript and plain Node scripts (worker, meeting agent, tests) is written as `.mjs` with a sibling `.d.mts` for types.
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
- Section switches keep the previous page on screen until the next is ready: no `loading.tsx` under `app/(portal)` for top-level sections (a full-panel skeleton flashed on every switch). The rail highlights the target at once and `.portal-nav-progress` shows after 150 ms; `PageChrome` applies in a layout effect so no frame shows the old page's toolbar. `experimental.staleTimes` (30 s) makes revisits instant; nav items prefetch the full page on hover or focus (production only; `next dev` never prefetches). Chat keeps rooms, per-room messages, drafts, scroll position and the last room in `components/messaging/workspace-cache.ts`, and pools room event streams for 30 s, so leaving and returning to Chat neither blanks nor reconnects. `node scripts/nav-perf.mjs` (from `apps/web`) measures switches.
- Use the shared layout classes instead of ad hoc spacing: `.portal-content-container` for page gutters, `.portal-page-header` and `.portal-page-header-action` for title rows. Scroll wrappers do not add their own horizontal padding.
- Colors come from design tokens. Follow `docs/BRAND.md`. Destructive actions must not look like primary buttons.
- Fonts fall back to system UI fonts when `--font-inter` is absent. Do not use `next/font/google`; offline and sandboxed builds cannot fetch it.
- Touch targets are at least 44px. Check new pages at 1440px and 390px wide with no horizontal overflow.
- Use the library `Tabs` for tablists so roving focus and tab/panel linkage work.
- Portal pages put their title (and subtitle) in `PageChrome header`, not in a body `h1` under the small topbar label. On phones the header actions wrap below the title.
- Confirms go through `useConfirmDialog()` (`components/confirm-dialog.tsx`), never `window.confirm`. Render its element in a component that outlives the menu that triggered it.
- People fields pass `suggestions` (directory name and email) to `TokenInput`, so people are picked by name, not typed as emails.
- Format times with a fixed locale (`"en"`) and `useBrowserTimeZone()` in anything server-rendered; a default locale gives "a.m." on the server and "AM" in the browser (hydration error).
- Settings-style pages use `SettingsSection` / `SettingsRow` / `SettingsLinkRow` in a 720px column. Every control saves on change (text on blur or Enter) and calls `notifySaved()`; no Save buttons. Rows stack by container width, so they also work inside `Sheet` (the right side panel).
- Form dialogs use `Dialog.Popup size="form" layout="sectioned"` (fixed header and footer, scrolling body, bottom sheet under 640px) with `PropertyRow`, `DateTimeRangeField`, `TimeZonePicker`, `SegmentedControl`, `TokenInput`, `FileDropzone` and `Disclosure`. Field focus is neutral (`fieldFocusClasses`); only errors are red, because brand red and error red are nearly the same hue.
- `--card` is translucent in dark mode. Opaque overlays use `bg-dialog`; picker panels over a dialog use `bg-dialog-raised`.
- Form dialog rows: control text starts 12px inside the control column (ghost fields keep `px-3`, no negative margins); an end time never silently rolls to the next day; put `Dialog.SubmitHint` in the footer (sectioned dialogs submit their form on Cmd/Ctrl+Enter); dialogs opened outside `Dialog.Trigger` pass `finalFocus` back to the opener.
- `Dialog.Body` is a dialog's only scroller. It sets edge fades and header/footer hairlines itself (`data-overflow-*`, `data-scrolled`, `data-scroll-more`). Do not nest a `max-h-* overflow-y-auto` list inside it. Popups use `overflow-clip`, not `overflow-hidden`, so `scrollIntoView` cannot shift the header.

## Architecture

### Identity and access

- Microsoft Entra ID is an optional single-tenant social provider in Better Auth. It is enabled only when all of its variables are set.
- `OPENMEET_DEV_LOGIN=1` enables developer sign-in. Production must leave it unset.
- Invite-scoped sessions can only enter their own meeting. `proxy.ts` must not auto-forward them from `/login`, or navigation loops.
- Guest users are identified by the generated `@guest.openmeet.local` email suffix and are excluded server-side from directories, mentions, and email.
- Link guests are meeting-scoped like invite sessions, in every mode (with or without `OPENMEET_ACCESS_CODE`): `loginWithFormData` mints a name-only session as `invite-scoped` with `meetingScope` = the joined slug and no org membership, and `getCurrentUser` reports any guest identity as `sessionScope: "invite"` (`guest: true`). `proxy.ts` runs on pages and `/api` and applies `lib/session-scope.ts`: other pages redirect to `/guest`, other APIs return 403. Handlers still re-check (meeting-call-access by slug). Link guests get no Meeting AI (the dock hides it); they chat only through `/api/meetings/[id]/room` and `room/messages` while in the call (never `/api/messaging/*`); emailed invitees keep Meeting AI. `lib/guest-cleanup.ts` removes guest org memberships at every start. `npm run test:guest-scope` walks every page and route handler through the proxy.
- Organization roles are only `admin` and `member`. `lib/org-admin/` locks the organization row for role and lifecycle writes, checks actor and target in the same organization, and writes append-only audit rows. `User.deactivatedAt` is canonical; mirrors to other systems are best effort.
- `/m/[slug]` is a bearer capability for any signed-in user with the link. Notes, transcripts, and recordings stay organizer or invitee only. Page metadata uses the same visibility rules as the page body.

### Meetings

- Meeting lifecycle is derived at read time from `scheduledAt ?? createdAt`, duration, explicit end or cancellation, and a 15-minute grace period. A heartbeat from an active call extends it.
- The call surface is one persistent element owned by `CallSessionProvider`, positioned over the room, focus, or minimized target with CSS. Never re-parent or remount it on navigation; that drops the call.
- Minimized call: a draggable card on desktop; under 640px a bar docked to the bottom or top edge (`PhoneCallBar`) that reserves its strip of the app shell through `--mini-call-bar-space` and `html[data-mini-call-dock]`, so it never covers page controls.
- Video is LiveKit. `CallSessionProvider` owns the one `Room` and renders `MeetingStage` (our own tiles via `@livekit/components-react` hooks, no stock LiveKit styles) plus `RoomAudioRenderer` inside the persistent host. Other code reaches the room through `components/meeting/livekit-room.ts` (`getActiveMeetingRoom`, `useMeetingRoomEvent`, `broadcastMeetingMessage`); never open a second connection.
- Tokens come only from `POST /api/meetings/[id]/livekit/token` (never minted in a page). `lib/meeting-call-access.ts` decides access: bearer id+slug, invite scope, organizer or webinar co-host = host (`roomAdmin`), webinar attendee cannot publish, and with the waiting room on a non-host gets 403 `admission_required` until admitted (the client polls). Identity is the user id, so a second tab replaces the first (`DUPLICATE_IDENTITY`, shown as "Meeting open somewhere else" with no Retry). Tokens live 10 minutes (the server refreshes connected clients). The LiveKit server must run with `room.auto_create: false`; the token route calls `ensureMeetingRoom` after the access check, so an old token cannot recreate an ended room.
- Tokens never grant `canUpdateOwnMetadata`: name, metadata and attributes (`openmeet.role`, `openmeet.handRaisedAt`) come only from the token or the server API. Raise/lower hand goes through `POST /api/meetings/[id]/livekit/hand` (`updateParticipant`); a host may only lower someone else's hand.
- Host moderation (mute, mute all, remove) goes through `/api/meetings/[id]/livekit/moderation`, re-authorized server side. Ending a meeting deletes the LiveKit room; clients treat `ROOM_DELETED` as ended for all. Reactions, host options, ask-to-unmute and the lower-hand notice are reliable data packets on topic `openmeet.control`. Options, ask-to-unmute and lower-hand are honoured only from senders whose `openmeet.role` attribute is `host`; that is trustworthy only because participants cannot write their own attributes.
- Waiting room: a non-host knocks with `POST /api/meetings/[id]/admission?slug=<slug>`; the slug lets link-only guests (not invitees) knock, as the old Jitsi lobby allowed. The host's queue lists every waiting request.
- Not on LiveKit yet, and hidden in the room UI until built (no "Soon" items): breakout rooms, whiteboard, make co-host.
- Call recording (`lib/recording`, `components/meeting/use-meeting-recording.ts`): `RECORDING_MODE` auto = LiveKit Egress on our own LiveKit (RoomComposite MP4 uploaded straight to the S3 bucket; `egress_ended` webhook at `/api/livekit/webhook`, and the 30 s sweep in `instrumentation.ts` asks Egress when no webhook comes), the host's browser on a hosted LiveKit (`browser-recorder.ts`: canvas composite 1280x720 at 25 fps with names, WebAudio mix, MediaRecorder MP4 or WebM in 2 s slices with 1 s keyframes, uploaded in order to `recording/parts`; Chrome's MP4 muxer hands each fragment over one slice late). One live capture per meeting (partial unique index on `Recording`; live = `source` set and `endedAt` null). Browser chunks are joined and remuxed with ffmpeg on stop, page hide (beacon) or after 90 s without chunks; `endedAt` doubles as the assembly lease. Server state (`GET /api/meetings/[id]/recording`, polled every 20 s plus a host `recording` data message) drives the "Recording" chip and header badge for everyone, including late joiners; only hosts see the control. Locally: `RECORDING_MODE=browser`, or `OPENMEET_EGRESS=1 scripts/dev-services.sh start`.
- Room chrome: the title opens the Meeting info popover (link, copy, invite); the dock has one More menu (record panels, settings, host waiting room, Minimize call); the organizer's Leave opens Leave / End meeting for all. Under 640px (`useCompactDock`) the dock keeps mic, camera, reactions, chat, More and Leave, and the rest moves into More. `window.__openMeetLiveKitRoom` exists only in non-production builds, for e2e.
- In-meeting chat stays on the Rocket.Chat meeting room, not LiveKit data. Connect-time preferences (devices by label, start muted) are read through a ref; changing them must never reconnect the room.
- Meeting chat access: organizer and invitees always; an organization member connected to the call (link joiner) only while connected (`lib/messaging/meeting-room.ts` checks `listMeetingCallIdentities`). The service account is not a member of meeting groups, so Rocket.Chat refuses its `groups.members`/invite/kick; list through the organizer and invite/kick through a group owner. An in-process sweep removes call-only members about 30 s after they leave; a call-only member never creates (owns) the group.
- `components/meeting/use-media-watchdog.ts` reads inbound stats every second: all live tracks stalled shows "Reconnecting", one person stalled marks their tile lost, and local poor quality or >5% inbound audio loss caps remote cameras at the lowest layer. LiveKit runs with `congestion_control.allow_pause`, and the captions agent subscribes to microphones only (a subscribed camera kept every sender's top layers alive).
- Turning the waiting room on admits everyone already in the call, so a refresh does not make them wait.
- Personal rooms are reusable: "End meeting for all" there ends the call session (room closed, transcript and notes closed out) but never sets `endedAt`. It bumps `Meeting.callGeneration`, which is part of the LiveKit room name (`om-meeting-<slug>.<n>` locally, inside the HMAC on a hosted LiveKit), so old tokens cannot rejoin the ended session. Clients treat a meeting status `callGeneration` above the one they joined as ended for all. Scheduled meetings still end for good.
- Hosted LiveKit (`LIVEKIT_TOKEN_PROVIDER=humain-endpoint`, `lib/livekit-token-endpoint.ts`): every join token (people and the meeting agent) comes from HUMAIN's token endpoint after OpenMeet's own access checks; never send `agentName` (it dispatches the provider's AI agent). There is no server API there, so `ensureMeetingRoom`/`closeMeetingRoom` are no-ops, RoomService calls throw `LiveKitRoomAdminUnavailableError`, and the token response carries `capabilities.roomAdmin: false`, which hides host mute/mute all/remove. Room names are `om-<HMAC(slug:generation)>` (`lib/livekit-hosted-rooms.ts`). Who is in a call comes from client pings to `livekit/presence` (in-memory, one web process) and the agent reads `/api/internal/call-presence` (people and room names). Raise hand is a `hand` data message plus portal state (GET `livekit/presence`). Hosts can add HUMAIN's voice agent (`hv-agent-flex`): it is dispatched only by the token that creates a room, so adding or removing it bumps the generation and a host `call-moved` message moves everyone; it shows as a tile labelled "HUMAIN voice agent" (`isVisibleAgent`) and never counts as a person. End for all is a host `meeting-ended` data message confirmed by the meeting status. The agent joins as a standard participant, so clients recognise it by identity (`isAgentParticipant`). Webinar attendees are kept from publishing on the client only (the endpoint always grants publish).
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
- Clicking an attachment opens the in-app viewer (`components/messaging/file-preview/`, frame is `FileViewer` in `@openmeet/ui`); Download is a separate button. Images, video, audio, PDF (pdf.js with its worker bundled from `node_modules`, no CDN), text, Markdown, JSON, code and CSV render in the browser. Word, PowerPoint and spreadsheets go through `GET .../files/[fileId]/preview?format=pdf|csv`, which rechecks membership like the download proxy, converts with LibreOffice (`soffice --headless`, `LIBREOFFICE_PATH` optional) and caches per file in the OS temp dir (two conversions at a time; entries older than a week, or past 500 MB, are pruned). Without a working LibreOffice the viewer shows "Preview not available" with Download.
- Only PDF, plain text and the image, audio and video types render inline from the proxy; HTML and SVG are never previewed. Text files with an empty browser MIME type are typed by extension on upload (`inferMessagingUploadType`).
- Chat layout: `ChatSidebar` (OpenMeet AI threads, Channels, Direct messages, and an Agents & apps section whose entries come from `components/messaging/agents-apps-section.tsx`), message rows from `ChatMessageRow` grouped per author within 5 minutes (its action bar shows on hover or focus with a mouse, and after a long press on touch screens), threads in a right panel, `ChatComposer` with queued upload chips. Rooms other than the open one have no realtime stream; unread counts come from a 15 second room-list poll plus a refresh on window focus.
- OpenMeet AI threads: Home prompts create or reuse an empty thread and open `/chat?room=&prompt=`, which sends the prompt once. After the first exchange the fast model names the thread in `after()` (`lib/messaging/ai-thread-title.ts`), so the reply is not held back; the client refetches the room a few seconds later. A title the user set is never replaced.
- The portal holds no realtime Rocket.Chat session, so Rocket.Chat reports the viewer as offline; `viewerPresence` shows the signed-in viewer as online unless they chose away or busy. Generated `om_…` usernames are never shown; reactions and member lists use display names. System messages written by the portal's service account (`ROCKETCHAT_ADMIN_USER`) are attributed to "OpenMeet".
- Unread is Slack-style: Rocket.Chat counts all messages (`OVERWRITE_SETTING_Unread_Count`/`_DM` = all_messages in both compose files; changing it by API needs the `x-2fa-method: password` header). `lib/messaging/unread-badge.ts`: channels bold, a number only for @mentions (the mention count); DMs show their unread count.
- `_updatedAt` is not an edit marker. Only an explicit `editedAt` shows a message as edited.
- AI room reconcile (`ensureAiConversationRooms`) runs once per user at a time per process, and adopts an existing room on `error-duplicate-channel-name`; overlapping first loads used to fail.
- System messages (`au`, `ru`, `uj`, `ul`, role, mute and room-setting changes) become `MessagingMessageDto.system` in `rocketchat.ts`; `lib/messaging/system-names.ts` resolves the target username to a display name (batched, cached per process) for history, jump windows and SSE events. The timeline renders them as `ChatSystemRow` lines (`components/messaging/system-message.tsx`), merging back-to-back adds, removes, joins and leaves. `text` stays a name-free fallback for previews and search. Add a new event type in both places.
- Rocket.Chat quirks: `im.create` needs `username` or a comma-separated `usernames` string; `rooms.saveNotification` partially applies before failing if you send audio or unread-alert fields; EJSON dates need normalizing.

### Agent gateway

- External agents connect through OAuth authorization code with PKCE. Access tokens are opaque and hashed; refresh tokens rotate.
- MCP (`/api/mcp`) and REST (`/api/agent/v1`, with an OpenAPI document) share one audited executor in `lib/agent-gateway/`. Every call rechecks source ACLs and pins checks to the grant's organization.
- Generated agent secrets and client ids use the `om_` prefix. Token validation also accepts the legacy `hm_` prefix.
- Scopes are resource-first (`calendar:write`, `people:read`, ...). Writes support a dry run and require explicit confirmation plus an idempotency key.

### Workspace agents ("Agents & apps", `lib/agents`)

- `/agents` lists agents; `/agents/[id]` is the builder with a test chat. Kinds: `nocode` (instructions, model tier, OpenMeet tools, MCP servers, knowledge files, run by OpenMeet) and `webhook` (an external service). Visibility is `private` or `workspace`. Only the creator edits (instructions, tools, MCP servers, webhook URL, credentials); an org admin can only turn an agent off or archive it. Non-editors see `AgentOverview` at `/agents/[id]`.
- Each agent has its own Rocket.Chat bot user (`roles: ["bot"]`, no default channels), created on publish. OpenMeet mints its tokens with `users.createToken`. `AgentInstall` rows record the rooms it was added to (admin invite after a membership check) and the DMs people opened with it.
- Triggers run in `after()` from the message and thread-reply POST routes (`lib/agents/after-message.ts`): an @mention in an installed room, or any message in the agent's DM. Bot replies are posted directly to Rocket.Chat, so they never re-trigger. Limits: 20 runs a minute per agent, 6 per person per agent.
- No-code replies post a placeholder and stream by editing it (chat hides "edited" on agent messages). OpenMeet tools go through `executeAgentTool` with transport `agent`, as the person who asked, under a grant for the agent's own confidential client. The creator's grant is created on first use; anyone else must allow the scopes on the agent page (`POST /api/agents/[id]/access`) first and again when new scopes are added (a grant is narrowed silently, never widened); until then the agent replies with a link to that page. For non-creators `post_message` only posts in the current conversation, and MCP tools are refused for the rest of a run once an OpenMeet tool returned data. In shared rooms `search_messages` results are cut to that room. MCP tool calls and `post_message` write their own `AgentAuditLog` rows.
- Webhook ("external") agents are the primary path: `/agents/new` is a step flow (profile, endpoint, events, scopes, one-time credentials with snippets and a test event); `?kind=nocode` opens the no-code builder. They get a signed POST (`X-OpenMeet-Signature: v1=hex(HMAC-SHA256(secret, timestamp + "." + body))`) and reply with `post_agent_message` after a `client_credentials` token exchange. `AgentWebhook.events` picks `mention`, `direct_message` and `channel_message` (sent as `agent.message`); `agent.ping` is the "Send test event" (`POST /api/agents/[id]/test-event`). Every attempt is logged in `AgentWebhookDelivery` (latest 50 per agent, first 1,000 chars of the response, creator only). Failed non-test deliveries (network, timeout, 408, 429, 5xx; never a URL-safety refusal) retry from `AgentWebhookRetry` up to 5 attempts over about 6 minutes with the same event id, `X-OpenMeet-Delivery-Attempt` and a fresh signature; `instrumentation.ts` starts the in-process loop (`lib/agents/webhook-retry-loop.ts`, `SKIP LOCKED` claims) so retries resume after a restart. Agents stream by posting a placeholder and calling `edit_agent_message` (own bot messages only, coalesced to 2 writes a second per message, separate 300/min `agent-edit` limit). The creator's grant holds the token scopes: the two `agent-conversations:*` scopes plus optional read scopes that run as the creator; changing them revokes the agent's tokens. Only published agents may use the conversation tools. Client and signing secrets are shown once; rotation revokes old tokens. Scopes `agent-conversations:read|write` work only for clients linked to an agent. Developer docs: `docs/agents.md`, starters in `examples/agents`.
- Agent-facing URLs (event `api`, OAuth/MCP resource, Settings > Agent Connections) come from `resolveAgentOrigin` in `lib/agent-gateway/urls.ts`: the request origin only when it is a configured trusted origin (or loopback outside production), else `BETTER_AUTH_URL`.
- MCP, OAuth client and webhook secrets are AES-GCM sealed with `AGENTS_SECRET_KEY` (falls back to a key derived from `BETTER_AUTH_SECRET`). Outbound URLs must be https and public in production unless `AGENTS_ALLOW_PRIVATE_URLS=1`. All outbound calls use `agentOutboundFetch` (undici with a connect-time DNS check, so a rebinding host cannot swap in a private address); errors shown to people go through `describeOutboundError`, never the raw message, because it can carry the remote response body.
- Knowledge text is extracted on upload (pdf.js runs its worker in-process on the server; Office files go through LibreOffice) and ranked by term overlap per request.

### LLM provider

- Every LLM text call (notes, assistant, meeting chat, Brain advisor, caption translation) goes through `lib/ai/llm` (`getLlmProvider()`, `generateText`, `generateJson`). Call sites never import a vendor SDK.
- `LLM_PROVIDER=bedrock` (default, Converse/ConverseStream, standard AWS credential chain) or `openai-compatible` (`LLM_OPENAI_*`). Tiers: `quality` (`BEDROCK_MODEL_ID`) and `fast` (`BEDROCK_FAST_MODEL_ID`, used for caption translation).
- `sdkRetries` defaults to 0 so callers own retry policy. Current Claude models on Bedrock reject `temperature`; leave it unset there. A request without `tools` flattens earlier tool turns to text, because Converse rejects tool blocks without a tool config.
- The Bedrock runtime client speaks HTTP/2; tests stub it with `AWS_ENDPOINT_URL_BEDROCK_RUNTIME` pointing at a `node:http2` server, not by mocking `fetch`.
- `stream()` emits `tool_start` when a tool call begins and `tool_use` (input assembled from the streamed JSON) when it ends, when `tools` are set. `lib/ai/tool-loop.ts` (`runToolLoop`, `onToolStart`) is the shared streaming tool loop; its last round has no tools so the model must answer. Bedrock reports a model refusal as `content_filtered` with no text; show a fixed "can't help" reply, not a retryable failure.
- Web research (`lib/ai/web-search.ts`, `lib/ai/web-tools.ts`): `WEB_SEARCH_PROVIDER=searxng|brave|tavily|off` (`SEARXNG_URL`, `BRAVE_SEARCH_API_KEY`, `TAVILY_API_KEY`). SearXNG is the default and runs in `deploy/` and `docker/searxng` (JSON format on, limiter off, never public). The search endpoint is operator-trusted; pages go only through `publicWebFetch` (`lib/agents/url-safety.ts`: public addresses only in every environment, each redirect rechecked, 12 s, 2 MB, 12k chars). `read_web_pages` only opens URLs from this run's search results or the person's own message, so injected text cannot exfiltrate to an arbitrary URL. Meeting AI and the Chat assistant both use these tools.

### Meeting AI (`components/meeting-chat-panel.tsx`, `app/api/meetings/[id]/chat`, `lib/meeting-ai`)

- Organizer and invitees only (`visibleMeetingByIdWhere`); each person's thread is private. `POST` streams NDJSON `MeetingAiEvent`s (`lib/meeting-ai/protocol.ts`: `text`, `step`, `source`, `file`, `citations`, `done`); steps, sources, files and resolved `[S<n>]` citations persist on `MeetingChatMessage.parts`.
- Tools: `web_search`, `read_web_pages`, `create_meeting_file`. Files are real `MeetingAttachment`s uploaded as the asker (markdown always; docx/pdf via LibreOffice from sanitized HTML, raw HTML and images dropped), at most 3 per turn and under the attachment upload rate limit. Tool errors shown to the model are fixed strings; storage/config errors are only logged.
- The panel fills its container (one scroller, sticks to the bottom while streaming unless the reader scrolled up) and uses the shared `AIInput` (`autoGrow`, `streaming`/`onStop`). Citations become chips once the answer completes; clicking shows the cited transcript lines under the answer (and scrolls the notes-page transcript when that page passes `evidenceSegmentIndexes`). New files raise `openmeet:meeting-attachment-added` so the Files panel updates; meeting attachments open in the shared file viewer (Office via `.../download/preview?format=pdf`).
- Below `md` the room side panel overlays the stage at z-96 on opaque `bg-dialog`. `npm run test:meeting-ai` covers the tool loop, SSRF guard, page allowlist and route/panel contracts.
- Transcripts up to 160k chars (`FULL_TRANSCRIPT_CHAR_BUDGET`, about three hours) go to the model whole; lexical retrieval over a long meeting missed rephrased facts, Arabic lines, follow-ups and reversed decisions. Output is 12,000 tokens by default (`MEETING_CHAT_MAX_TOKENS`) because a whole document is one tool call. The meeting-context message carries `cache: true` (`LlmMessage.cache` becomes a Bedrock Converse cachePoint), so keep anything that changes per request (the live-call clock) out of it; dev logs "Meeting AI usage" with cache read/write tokens. Non-participants get 404, never 403. A 68-minute EN/AR eval (28 questions, citations, latency) lives outside the repo; rerun one like it after prompt or retrieval changes.

### Shared meeting agent (`lib/meeting-agent`, "OpenMeet AI" in a meeting's chat)

- A message in a meeting's Rocket.Chat group (the in-call chat and the meeting's channel in Chat are the same room) that starts with `/agent` or @mentions `@agent` asks it; `parseMeetingAgentTrigger` (`trigger.ts`, shared with the composers) ignores the bare word, look-alike handles, emails, code and quoted lines. Only top-level messages; never untagged. Both send routes (`/api/messaging/rooms/[roomId]/messages`, scoped `/api/meetings/[id]/room/messages`) call `checkMeetingAgentAsk` before posting (link guests get 403 `meeting_agent_guest` and their message is not sent) and `startMeetingAgentRun` after, returning `data.agent`.
- It posts as one built-in bot user, username `agent` (so `@agent` is a real mention), email `openmeet-ai@agents.openmeet.local`, name "OpenMeet AI"; it refuses to run if another account owns that username. The bot is added to the meeting group through an owner on first ask, and the call-chat sweep leaves it in. Reply: a "Working on it…" placeholder edited about twice a second, then the answer, file lines and an "Asked by <name>" line, in the format of `reply.ts` (`renderMeetingAgentReply`/`parseMeetingAgentReply`, shared with the UI). Chat and the call panel parse it back: the status becomes animated dots with the current step, file lines become chat file cards (preview, download, "Open in Space" via `POST .../space/items`), and a working row (`MeetingAgentWorkingRow`) shows from send until the placeholder arrives. The call panel also polls the last messages while its viewer waits on an answer or its event stream is down. `MeetingAgentRun` rows track asker, prompt and reply ids and status; the asker stops it with `PATCH /api/meetings/[id]/agent-runs/[runId]` (the runner polls the row, so stop works across processes).
- Context and tools are the private Meeting AI's (`lib/meeting-ai/context.ts`, `meetingAiTools`, `runToolLoop`) with `audience: "shared"`: no `[S<n>]` markers, no rough notes, no private Meeting AI thread. `access.ts` decides the rest from the chat's current members: agenda, chat lines and live transcript always; AI notes, action items, the invitee list and file names only when every member is the organizer or an invitee; earlier meetings in the calendar series only when every member could see them; unknown accounts fail closed.
- Limits: `RATE_LIMIT_POLICIES.meetingAgent` per meeting (12 per 5 minutes; `MEETING_AGENT_RATE_LIMIT` overrides it for e2e). Over the limit the question still posts and the asker sees an inline note.
- Files the agent (or the private panel) writes raise `onMeetingAiFileCreated` in `lib/meeting-ai/files.ts` with the meeting, file and origin (`meeting-agent`: run, room, prompt and reply message ids). Listeners run in-process and are not awaited.
- `npm run test:meeting-agent` covers trigger parsing, the access filter and route wiring. `e2e/meeting-agent.spec.ts` runs a real call plus a link guest against `e2e/support/llm-stub.ts` (OpenAI-compatible stub; start the app with `LLM_PROVIDER=openai-compatible LLM_OPENAI_BASE_URL=http://127.0.0.1:8797/v1 LLM_OPENAI_MODEL=stub MEETING_AGENT_RATE_LIMIT=8`).

### Composers, dictation and voice

- Every prompt and message box looks the same: `AIInput` (Home, Meeting AI) and `MessageComposer` (`components/messaging/message-composer.tsx`, built on `ChatComposer`: channels, DMs, threads, OpenMeet AI chats and the in-call meeting chat) share the rounded box, brand focus ring and the round red `ChatSendButton` / AIInput send. Chat formatting sits behind the "Formatting" (Aa) toggle; attach and voice messages sit behind "+".
- Dictation (`components/voice/dictation*.ts(x)`, `DictationButton`): MediaRecorder, then 16 kHz mono 16-bit WAV in the browser (OfflineAudioContext), `POST /api/speech/transcribe` (signed in, 30 per 10 minutes, at most 2 minutes / 4 MB, WAV header checked), and the text is inserted at the cursor for editing; it never sends. While recording the button is a small pill with live bars and a stop square; Escape cancels. The route calls `transcribeFile` from `lib/speech/transcribe.ts`.
- AI chats show both Dictate (mic) and Talk to OpenMeet AI (waveform). The voice conversation (`VoiceSessionPanel`) opens in the chat's thread/profile column (`variant="aside"`, with "Add to chat" for the transcript) or a right `Sheet` elsewhere; there is no voice dialog any more.

### In-app AI assistant

- Lives in `lib/messaging/ai-*.ts`: conversations, memory, versioned drafts with compare-and-swap, proposals, and attachments.
- Context (open drafts, recent chats) is assembled on the server and injected into the system prompt, bounded and marked untrusted. Do not leave recall to the model.
- Replies stream: `runAssistantConversation({ onText })` streams each round and `streamAiReply` in `service.ts` posts the reply on first text, edits it about twice a second and deletes it if the turn fails. AI threads open the room event stream (events mapped to the assistant, the person's own echo skipped); streamed replies never show "edited".
- "What did I miss" uses `list_recent_activity` (joined rooms with activity in 24 h, mentioned and unread rooms first, unread/mention counts, `mentionsYou`/`fromYou`), not keyword search. Tool results are clamped per tool (`TOOL_RESULT_CHARS`; `get_meeting_notes` 90k with transcript segments dropped, since `text` has every line).
- Tool results are model-influenced input. An id in a tool result is not proof of ownership; recheck before binding.
- No tool performs an outward-facing action directly. Proposals produce a card the user must confirm. This confirm gate, not the prompt, bounds prompt injection.

### Voice mode ("Talk to OpenMeet AI")

- `POST /api/voice/session` mints a LiveKit token for a fresh room with the provider's agent dispatched; `GET` returns only `{available}` so the mic button hides when unconfigured. Provider code sits behind `lib/voice/provider.ts` (`VOICE_PROVIDER`, default `humain`).
- HUMAIN token API: the body must include `agentName` or no agent joins (`name` and participant attributes are ignored). `roomMetadata.voice`, `tts_mode` and `system_prompt` are honoured; the agent echoes `{requested, effective: {..., ignored_metadata}}` into room metadata, so check it there when adding keys. The service returns an `https` URL; clients need `wss`.
- The voice agent runs on the provider side with its own LLM and has no OpenMeet tools or data. `lib/voice/persona.ts` tells it to call itself OpenMeet AI and never name the vendor or model. It speaks Arabic or English and publishes `lk.transcription` text streams for both sides and `lk.agent.state` as a participant attribute.
- `e2e/voice-mode.spec.ts` drives a real session with Chrome's fake mic (`VOICE_E2E_WAV`).
- Agent speech streams carry no `lk.transcription_final="true"`; a stream that ends normally is the final agent line.

### Spaces (`lib/spaces`, `components/spaces`, `/m/[slug]/space`)

- One Space per meeting (`Space.meetingId`; `channelId` is reserved for channel Spaces), created on first open with the meeting's files laid out. Cards are `SpaceItem`s: `file` cards point at a `MeetingAttachment` (permissions never fork); `doc` and `sheet` cards keep content in a Yjs document (`CollabDocument` "item:<id>"), optionally imported once from the attachment. Server code adds files with `addAttachmentToSpace(meetingId, attachmentId)`; Meeting AI and agent files arrive through `onMeetingAiFileCreated` (subscribed in `instrumentation.ts`).
- Roles (`lib/spaces/policy.ts`): organizer and invitees with a workspace session edit; a workspace member with the link edits while they could join the call; guests (link guests and invite-scoped sessions) view and comment. Every route takes `?slug=` (the bearer capability) and answers 404 without a role, 403 for guest edits.
- Realtime is the collab server (`scripts/collab-server.mjs` -> `lib/spaces/collab-server.ts`, Hocuspocus, port 8794, `collab` compose service behind Caddy `/collab/`). Browsers connect with a 10-minute HS256 token from `POST .../space/token` (key `COLLAB_TOKEN_SECRET`, else derived from `BETTER_AUTH_SECRET`), refetched on every reconnect. Comment tokens are read-only at the server; awareness `user` is rewritten from the token. Yjs state persists to Postgres (1 s debounce) and the canvas layout is mirrored into `SpaceItem` x/y/w/h/z. The web app reaches it over `COLLAB_INTERNAL_URL` (`/internal/signal` rebroadcasts "items"/"comments" changes, `/internal/state` gives exports the live document; both need a server-minted token, and Caddy 404s `/collab/internal/*`).
- Docs are Tiptap (MIT core only) on `Y.XmlFragment("default")`; the schema lives in `lib/spaces/doc-schema.ts` and is shared by the editor, importers (mammoth for .docx, marked for .md) and exporters (generateHTML + LibreOffice for docx/pdf, turndown for md). Sheets are `sheetOrder`/`sheets` Yjs maps (`lib/spaces/sheet-model.ts`), values and styles in separate maps, evaluated locally on each peer by HyperFormula (GPL-3.0, `licenseKey: "gpl-v3"`); SheetJS (CDN tarball, Apache-2.0) imports and exports xlsx/csv. Every export writes a `SpaceFileVersion`.
- Comments are Postgres threads (`SpaceCommentThread`/`SpaceComment`) with anchors validated per card kind (`lib/spaces/anchors.ts`): point (page, x, y), text (base64 Yjs relative positions, so highlights follow edits) or cell. @mentions use the notification ledger (`mention`); guests are never mentionable.
- Non-production builds expose the client as `window.__openMeetSpace` for e2e. `npm run test:spaces` (service-free) and `npm run e2e:spaces` (two browsers plus a guest).

### Background processes

- `scripts/worker.mjs` processes recordings and generates notes. `scripts/meeting-agent.mjs` is the live captions agent. Both run outside the Next.js server; `start-all.sh` and `dev-services.sh` start the agent.
- Background work that must run inside the web server (it is one container in `deploy/`) starts from `apps/web/instrumentation.ts` with a `globalThis`-guarded interval and claims Postgres rows with `SKIP LOCKED`.
- `CAPTIONS_FINALIZE_SECRET` is server-only. It still signs the legacy `/api/captions/finalize` route and is the dev fallback for `AI_JOB_RUNNER_SECRET`.

### Live captions and translation (`lib/speech`)

- The meeting agent is one Node process (`scripts/meeting-agent.mjs` loads `lib/speech/agent.ts` through jiti). It polls LiveKit `listRooms` every 3 s and joins `om-meeting-*` rooms that have people, whose meeting is live, and that have captions requested (`Meeting.liveCaptionsRequestedAt`) or the organizer's AI notes default on. `POST /api/meetings/[id]/live-captions` sets the flag and pings `MEETING_AGENT_URL/wake`; only hosts can turn it off.
- The agent mints its own token: identity `openmeet-ai`, kind `agent`, attribute `openmeet.role=agent`. Clients hide agent participants from tiles, roster and counts (`participant.isAgent`) and show an "OpenMeet AI" chip instead.
- Captions are reliable data packets on `openmeet.captions` (`lib/speech/protocol.ts`): interim and final `caption` packets with speaker id/name and language, then a `translation` packet per final (ar<->en through `lib/ai/llm` fast tier). Clients trust these only from the agent identity.
- Translated speech: a listener sends `{kind: "listen", language}` on `openmeet.speech` to the agent. The agent publishes one audio track per speaker per listen language (`openmeet-tr:<lang>:<speakerId>`), created when someone asks for that language, and speaks each translated final there. Clients `setSubscribed(true)` only on tracks for their language and not their own voice, and duck original speakers whose last language differs (volume 0.2).
- Final captions go to `LiveTranscriptSegment` (append-only) and are rebuilt into `Transcript` (provider `openmeet-live`) every few seconds, on every in-meeting AI question, and when the call ends. Ending a meeting (and the agent leaving an empty room) runs `finalizeLiveTranscript`, which generates notes once per transcript digest. A live transcript wins over a later recording transcript.
- Providers (`SPEECH_PROVIDER`): `humain` (`lib/speech/humain.ts`: HUMAIN Voice realtime recognition over socket.io at `/realtime/socket.io/` on the `HUMAIN_STT_URL` host, `HUMAIN_STT_API_KEY`, one stream and physical connection per speaker, `codeswitch` by default, server endpointing via `is_speech_final`; a speaker without a realtime connection after 4 s switches to utterance mode, local VAD plus the HTTP endpoint per utterance, with Whisper (`SPEECH_OPENAI_BASE_URL`) for utterances HTTP cannot answer, and back when realtime reconnects; `HUMAIN_STT_MODE=http` uses utterance mode only; the Whisper server's TTS speaks translations), `aws` (Transcribe streaming with language identification over en-US and `SPEECH_AWS_ARABIC_LOCALE`, Polly neural voices) and `openai-compatible` (energy VAD + batch `/audio/transcriptions`, re-transcribing the growing utterance for interim captions; `/audio/speech` for TTS). Off when unset. `scripts/dev-speech-server.py` (uv, mlx-whisper, macOS `say`) is a dev-only local server for Apple Silicon; it limits language detection to ar/en and returns `language_probability` and segment confidences.
- Whisper accuracy rules (`openai-compatible.ts`): never trust Whisper's language pick on a short clip. Detection outside ar/en or an unsure switch is re-run with the language forced and the higher log probability wins; mean log probability under -1 or Cyrillic/CJK letters means garbage. Never send a prompt in a different language from the audio (Whisper then decodes garbage); prompts go only with a known language. Interims never queue in front of a final. Fillers and silence phrases are dropped in `transcript-filter.ts`. The VAD endpoint adapts to utterance length (600 ms default; longer pauses merged English and Arabic sentences and raised mixed-language WER). Measure changes with `scripts/speech-accuracy.mjs` (WER/CER and latency, `--hard`, `--mode=livekit`).
- The HUMAIN voice agent was measured as an interpreter (system prompt "translate only", speaker audio bridged into its room): its user transcript arrives about 1.6 s and translated Arabic audio about 2.3 s after the speaker stops. It is not a provider here: it always greets (naming the vendor) on join, gives no interim captions, is turn-based (continued speech can interrupt a translation), and needs one hosted session per speaker per language.
- `e2e/meeting-live-captions.spec.ts` runs a two-browser call with generated `say` WAVs and checks captions, persistence, translated audio, the AI panel and notes. `npm run test:speech` covers VAD, WAV, protocol, the OpenAI-compatible and HUMAIN Voice clients (fake socket, failover) and dictation (`lib/speech/transcribe.ts`: `transcribeFile`, HUMAIN Voice HTTP first, then Whisper).

## Deployment

- `apps/web/Dockerfile` builds the `web` (Next standalone, `NEXT_OUTPUT_STANDALONE=1`) and `worker` targets from the repo root; the worker image also runs `prisma migrate deploy`. Images set no `NEXT_PUBLIC_*` at build, so server code reads them at runtime.
- `scripts/install.sh` writes `deploy/` files plus a generated `.env` and starts the stack. LiveKit signalling is proxied on `/livekit`; media uses one UDP port, and host and container media ports must match.
- Images default to the `main` tag (`latest` exists only after a `v*` tag). GHCR packages are private, so a server needs `docker login ghcr.io` or `install.sh --build <checkout>`; the installer stops with that hint when a pull fails.
- The web image carries headless LibreOffice. The worker image also runs the meeting agent (`meeting-agent` service, compose profile `captions`, off unless `COMPOSE_PROFILES=captions` and `SPEECH_PROVIDER` are set). The app creates the S3 bucket on its first upload (a fresh RustFS volume has none).
- A local dry run of the production stack belongs in its own Docker VM (for example `colima start --profile <name> --network-address`), with `LIVEKIT_NODE_IP` set to the VM address for real UDP media. Starting a Colima profile switches the global Docker context; switch it back.
- MinIO no longer publishes container images; the production stack uses RustFS. `apps/web/docker-compose.yml` still references `minio/minio:latest` for dev.
- Colima only mounts `$HOME`, so a local test install must use a directory under it.

## Known issues

Verified against the current tree. Remove an entry when you fix it.

- Background blur and virtual backgrounds are not applied in calls yet (planned with `@livekit/track-processors` once its MediaPipe assets are self-hosted); the background library only stores images.
- Guests (guest or invite-scoped sessions, and users outside the organization) still cannot use meeting chat in the call: they have no Rocket.Chat identity.
- The call-chat sweep is per process and in memory; after a restart a call-only member stays in the meeting group until that meeting's next membership sync.
- Chrome's CDP network emulation does not touch WebRTC packets. To test calls on a bad network, route media through a userspace UDP proxy (rewrite the remote ICE candidates in page) or use OS-level shaping.
- Removing a participant does not ban them; the token route will issue a new token if they reopen the link, and a token they already hold works until it expires (10 minutes).
- Not rebuilt on LiveKit yet: breakout rooms, the shared whiteboard, and make co-host. In-call recordings get no transcript of their own: notes still come from live captions (the worker's recording transcription reads only `JIBRI_RECORDINGS_DIR`). There is no organization-level "allow recording" setting; `RECORDING_MODE=off` turns it off per deployment.
- LiveKit in dev advertises the LAN address it started with; after a network change every new WebRTC connection fails ICE (`wait_pc_connection timed out`). `scripts/dev-services.sh start` restarts it when the address changed (`livekit.node-ip` in the run dir) and leaves a watcher (`livekit-ip-watch.log`) that does the same every 10 s; `status` warns.
- HUMAIN Voice (`api.voice.humain.com`) answers 404 on every path from some networks (the office Wi-Fi) and works from others (a phone hotspot); the key is fine. Captions fail over to Whisper and dictation falls back per request, so keep `SPEECH_OPENAI_BASE_URL` set in dev.
- The AWS keys in local `.env.local` are denied `transcribe:StartStreamTranscription` and `polly:SynthesizeSpeech`, so the `aws` speech provider is untested live; local dev uses `openai-compatible` with `scripts/dev-speech-server.py`.
- A newly published translated track is auto-subscribed by every client for a moment before they unsubscribe; the agent waits 800 ms before speaking on a new track so only silence leaks.
- Live captions run one agent process; it is not sharded across rooms, and a crash drops in-flight captions (saved ones survive and it rejoins on the next poll).
- The voice agent cannot see OpenMeet data, voice sessions are not saved, and there is no server-side session length cap besides the provider token expiry.
- The voice session rate limit is a fixed window (10 per 10 minutes), so up to about 20 can start across a window boundary.
- `npx tsc --noEmit` reports one error in `apps/web/lib/better-auth.ts` from Better Auth version drift.
- `npm run lint` passes, but `eslint.config.mjs` downgrades `react-hooks/set-state-in-effect`, `react-hooks/immutability` and `react-hooks/refs` to warnings. About 28 existing sites need refactoring before those rules go back to errors.
- `scripts/global-search-contract.test.mjs` and `scripts/notifications-contract.test.mjs` (not wired to npm scripts) still read the removed `components/portal-sidebar.tsx` and fail. jiti-based tests alias `server-only` through `scripts/server-only-path.mjs`.
- `test:rate-limit` and `test:ai-proposals` need a real Postgres database. `test:ai-proposals` skips unless `AI_PROPOSAL_TEST_DATABASE_URL` is set.
- Agents: MCP servers support no auth, bearer tokens and OAuth client credentials, not the interactive OAuth authorization-code flow. Knowledge retrieval is keyword based, with no embeddings. Streaming-edit coalescing is per process, so behind several web processes an agent can see up to two writes a second per process.
- When you touch AI notes or action items, check for lost updates. Edits, regeneration, and live versus recording transcripts write the same rows, so use version or compare-and-swap checks.
