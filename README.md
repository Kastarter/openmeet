<p align="center">
  <img src="docs/images/logo.svg" width="72" height="72" alt="OpenMeet logo">
</p>

<h1 align="center">OpenMeet</h1>

<p align="center">
  Chat, meetings, shared canvases, calendar and AI notes for your team, on your own server.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-D92D33" alt="License: AGPL-3.0"></a>
  <a href="https://github.com/Kastarter/openmeet/releases"><img src="https://img.shields.io/github/v/release/Kastarter/openmeet?include_prereleases&color=D92D33" alt="Latest release"></a>
  <a href="https://github.com/Kastarter/openmeet/actions/workflows/ci.yml"><img src="https://github.com/Kastarter/openmeet/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/Kastarter/openmeet/pkgs/container/openmeet-web"><img src="https://img.shields.io/badge/docker-ghcr.io%2Fkastarter%2Fopenmeet--web-555?logo=docker&logoColor=white" alt="Docker image"></a>
</p>

<p align="center">
  <a href="https://openmeet.io">Website</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#features">Features</a> ·
  <a href="#known-limits">Known limits</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#local-development">Development</a> ·
  <a href="https://openmeet.io/docs/">Docs</a> ·
  <a href="https://openmeet.io/docs/self-hosting/install/">Deploy guide</a> ·
  <a href="https://openmeet.io/docs/agents/create-your-first-agent/">Build an agent</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

<p align="center">
  <img src="docs/images/hero-chat.png" width="900" alt="A channel about a product launch with a thread open on the right">
</p>

---

OpenMeet is a self-hosted replacement for Slack or Teams: channels and DMs on [Rocket.Chat](https://www.rocket.chat), video calls on [LiveKit](https://livekit.io), a Space (shared canvas) for every meeting, a calendar, and AI that writes notes and answers from your own data.

- **One app.** Chat, calls, Spaces, calendar and notes link to each other. A call started in a DM posts a card that turns into a link to the notes when it ends.
- **Your server.** Messages, recordings, transcripts and files stay in your Postgres and S3-compatible storage. One script installs the whole stack on a Linux VM.
- **Any model.** Every AI call goes through one interface: Amazon Bedrock or any OpenAI-compatible server, including models you run yourself.
- **Open to agents.** Connect your own agent over signed webhooks, build one without code, or use OpenMeet as an MCP server.
- **AGPL-3.0.** No seat limits and no paid tier.

## Quick start

On a Linux VM with Docker and a domain pointing at it:

```sh
curl -fsSL https://raw.githubusercontent.com/Kastarter/openmeet/main/scripts/install.sh \
  | bash -s -- --domain meet.example.com --email admin@example.com
```

The installer writes `docker-compose.yml`, a `Caddyfile` and a `.env` with generated secrets into `/opt/openmeet` (or `~/openmeet` without root), starts every service with automatic HTTPS, and prints the URL and your team access code. Sign in with your name, email and that code, then make yourself the first admin:

```sh
cd /opt/openmeet && docker compose exec worker node scripts/make-admin.mjs admin@example.com
```

Run the installer again with `--upgrade` to update. If the container images cannot be pulled (private GHCR packages), clone the repository on the server and run `scripts/install.sh --build .`.

### Host several teams

Shared teams are opt-in. Each login selects a team with its own meetings, messages, calendar, files and permissions. Team administrators invite verified addresses and manage membership. Web and mobile clients can switch teams independently.

**Read the [activation and recovery guide](apps/site/docs/self-hosting/teams.md) before changing an existing database.** Shared mode requires verified sign-in, a backup and a coordinated cutover. Earlier access-code memberships need administrator review. A default installation stays in single-workspace mode.

<p align="center"><img src="docs/images/team-workspaces.png" width="820" alt="Switching teams and managing invitations in OpenMeet" /></p>

### Self-hosting

The [self-hosting docs](https://openmeet.io/docs/self-hosting/install/) cover ports, sizing, backups, upgrades, live captions, server-side recording, hosted LiveKit and a [local test of the full stack](https://openmeet.io/docs/self-hosting/local-test/). Other ways to run it:

| Where | How |
| --- | --- |
| Any Linux VM (DigitalOcean, Hetzner, AWS, Azure, on-premises) | The installer above, or [`deploy/cloud-init.yaml`](deploy/cloud-init.yaml) as user data |
| Docker Compose by hand | [`deploy/docker-compose.yml`](deploy/docker-compose.yml) with [`deploy/.env.example`](deploy/.env.example) |
| Render (no UDP, so calls need LiveKit Cloud) | [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Kastarter/openmeet) |

Images: `ghcr.io/kastarter/openmeet-web` and `ghcr.io/kastarter/openmeet-worker`, for amd64 and arm64. The `main` tag follows the main branch; `latest` exists once a version is tagged.

---

## Features

### Chat

Channels, DMs and group conversations with threads in a side panel, reactions, mentions, file uploads, voice messages, pinned and starred messages, unread counts and search. Each conversation keeps its draft, and the composer holds files as chips until you send. Room events read as plain lines with names.

<p align="center"><img src="docs/images/chat-thread.gif" width="820" alt="Replying in a thread"></p>

Click a file to open it in the viewer: images, PDF, video, audio, text, code, Markdown, JSON and CSV render in the browser; Word, PowerPoint and Excel files are converted to PDF by LibreOffice on your server. The side panel shows the file's thread.

<p align="center"><img src="docs/images/file-preview.png" width="820" alt="File viewer showing a PDF next to its thread"></p>

The call buttons in a conversation start a meeting and post a card. While the call runs the card says it is live and offers Join; after the call it opens the notes.

<p align="center"><img src="docs/images/call-card.png" width="620" alt="An ended call card in a DM with a Notes link"></p>

### Meetings

Calls run on LiveKit with a pre-join screen, waiting room, screen share, raised hands, reactions, host controls and in-call chat. Minimize a call to keep working in chat or the calendar; on a phone it becomes a bar at the edge of the screen. Meeting links work for guests, and invites go out by email with a calendar file when SMTP is set.

**Recording.** Hosts record from the More menu. Everyone in the call sees a REC badge, and the file plays from the meeting notes. By default the host's browser records and uploads every two seconds, so the host keeps that tab open; `install.sh --with-recording` adds LiveKit Egress for server-side recording. Organization admins can turn recording off for everyone.

<p align="center">
  <img src="docs/images/recording.png" width="49%" alt="A call with the REC badge and the Recording indicator">
  <img src="docs/images/recording-playback.png" width="49%" alt="A recording playing on the meeting notes page">
</p>

<p align="center"><img src="docs/images/admin-recording.png" width="720" alt="The Allow recording switch on the Organization admin page"></p>

**OpenMeet AI in the meeting chat.** Start a message with `/agent` or mention `@agent` in a meeting's chat, in the call or in Chat (it is the same room). Everyone sees it working, the answer streams in, and files it writes appear as cards you can preview, download or open in the Space. It answers only from what everyone in that chat may see.

<p align="center"><img src="docs/images/meeting-agent.png" width="820" alt="OpenMeet AI answering @agent in the in-call chat with a Word document card"></p>

**Meeting AI.** A private panel in the call answers questions about what has been said, cites the transcript lines it used, can search the web, and can write a file for the meeting.

<p align="center"><img src="docs/images/meeting-ai.png" width="820" alt="Meeting AI answering a question about the call"></p>

**Live captions and translation.** With a speech provider configured, the meeting agent joins the call, captions each speaker, and translates between English and Arabic, as text and as a spoken voice. The transcript is saved with speaker names.

<p align="center"><img src="docs/images/meeting-captions.gif" width="820" alt="Live captions translating Arabic speech into English"></p>

### Spaces

Every meeting has a Space: a canvas where everyone sees the same files, each other's cursors and comments. Docs and sheets are edited in place by several people at once, PDFs scroll and take text highlights, and comments pin to a spot on a page, to text or to a cell. The tool bar adds shapes, sticky notes, text, marker strokes and arrows that stay attached to what they point at. Download a doc as Word, PDF or Markdown and a sheet as Excel or CSV. Guests can view and comment.

<p align="center"><img src="docs/images/spaces.png" width="900" alt="A Space with a PDF with comment pins, a doc, a sheet, a sticky note, an ellipse and arrows"></p>

Ask OpenMeet AI about the card you selected. It reads docs, sheets and PDFs page by page, and its edits arrive as suggestions in the card: Accept, Reject, or Ask to change, which revises the same suggestion. It can also make new docs and sheets.

<p align="center"><img src="docs/images/spaces-ai.png" width="820" alt="An AI suggestion in a doc card with Accept, Reject and Ask to change buttons"></p>

During a call the Space keeps the call docked on the left, in Speaker, Gallery or Collapse view. Open a Space from the call, a file card in the meeting chat, the meeting's files or the notes page.

<p align="center"><img src="docs/images/call-dock.png" width="820" alt="A call docked on the left of a Space while recording"></p>

### Notes after the call

When a meeting ends, OpenMeet writes notes from the transcript: summary, decisions, risks and action items with owners, with a speaker timeline. Notes can be edited, regenerated with another template, and downloaded as Markdown.

<p align="center"><img src="docs/images/notes.png" width="820" alt="Meeting notes with a summary and a speaker timeline"></p>

### OpenMeet AI

Ask from Home and the answer opens as a thread in Chat. OpenMeet AI searches your messages, meetings, notes and calendar, looks things up on the web, drafts replies and follow-ups, and finds meeting times. It asks before it sends anything.

<p align="center"><img src="docs/images/openmeet-ai.png" width="820" alt="An OpenMeet AI thread answering from chat and meeting notes"></p>

### Agents

- **Your own agents.** Connect an agent you run: pick the events it gets and its scopes, copy curl, Node or Python snippets, send a signed test event, and read the delivery log. Failed deliveries are retried. Start from [`examples/agents`](examples/agents) and the [developer guide](https://openmeet.io/docs/agents/).
- **No-code agents.** Write instructions, pick OpenMeet tools, connect MCP servers, upload knowledge files, and test in a chat before you publish.
- **MCP and REST.** OpenMeet is an MCP server at `/api/mcp` and a REST API at `/api/agent/v1`, with OAuth, scopes and an audit log for every call.

<p align="center">
  <img src="docs/images/agents.png" width="49%" alt="Agents directory">
  <img src="docs/images/agent-in-chat.png" width="49%" alt="An agent answering a mention in a channel">
</p>

### Calendar

Day, week, month and list views, recurring events, team availability, RSVPs and time zones. An event can carry an OpenMeet meeting.

<p align="center"><img src="docs/images/calendar.png" width="820" alt="Week view of the calendar"></p>

### Desktop app

A Tauri shell for macOS, Windows and Linux that loads your server, so there is no second frontend. It asks for the server address once; IT can lock it with a managed config file. The account menu links to the download (set `NEXT_PUBLIC_OPENMEET_DESKTOP_DOWNLOAD_URL` to point it at your own build). Installers are attached to GitHub releases when a version is tagged; see [`apps/desktop/README.md`](apps/desktop/README.md).

<p align="center">
  <img src="docs/images/desktop-setup.png" width="54%" alt="Desktop app asking for the server address">
  <img src="docs/images/desktop-menu.png" width="25%" alt="Download desktop app in the account menu">
</p>

### Light and dark, desktop and phone

Every screen works in light and dark themes and down to 390px wide.

<p align="center">
  <img src="docs/images/chat-dark.png" width="70%" alt="Chat in the dark theme">
  <img src="docs/images/mobile-home.png" width="22%" alt="Home on a phone">
</p>

---

## Known limits

- Live captions need a speech provider (`SPEECH_PROVIDER`) and the `captions` compose profile; they are off after a plain install. Captions and translation cover English and Arabic only.
- In-call recordings get no transcript of their own. Notes come from live captions, so a call without captions gets no AI notes.
- Not built yet on LiveKit: breakout rooms, co-hosts, background blur and virtual backgrounds.
- Link guests (people without an account in your organization) get no Meeting AI and cannot ask `@agent`.
- Removing someone from a call does not ban them; they can rejoin with the link.
- Server-side recording and live captions join calls from inside Docker and reach LiveKit on the public address, so they need hairpin NAT on the host; test one call on the real server. See [Known limits](https://openmeet.io/docs/project/known-limits/).
- Most of the call screen is English only, even when the Language setting is Arabic.
- Desktop builds are unsigned unless you add signing keys to the release workflow, and there is no auto-update by default.

---

## Architecture

```mermaid
flowchart LR
  subgraph Clients
    B[Browser]
    D[Desktop app]
    X[AI clients and agents]
  end

  C[Caddy<br/>HTTPS]
  W[Next.js web app<br/>UI, API, MCP]
  K[Worker<br/>notes, email, recordings]
  A[Meeting agent<br/>captions, translation]
  P[(PostgreSQL)]
  R[Rocket.Chat + MongoDB<br/>messaging]
  L[LiveKit<br/>audio and video]
  S[(S3-compatible storage)]
  M[LLM provider<br/>Bedrock or OpenAI-compatible]
  V[Speech provider<br/>AWS or OpenAI-compatible]

  B --> C
  D --> C
  X --> C
  C --> W
  C --> L
  W --> P
  W --> R
  W --> L
  W --> S
  W --> M
  K --> P
  K --> M
  K --> S
  A --> L
  A --> V
  A --> M
  A --> P
```

- **Web app** (`apps/web`): Next.js 16 with React 19. It serves the UI and every API route, talks to Rocket.Chat with per-user credentials, mints LiveKit tokens after its own access checks, and exposes MCP and REST for agents.
- **Worker** (`apps/web/scripts/worker.mjs`): generates notes, sends the email outbox and processes uploaded recordings.
- **Meeting agent** (`apps/web/scripts/meeting-agent.mjs`): joins calls that have captions on, transcribes each speaker, translates and speaks the translation on per-language audio tracks.
- **Collab server** (`apps/web/scripts/collab-server.mjs`): Spaces co-editing. Yjs documents over WebSocket (Hocuspocus), authorized with short-lived tokens from the web app and saved to Postgres.
- **UI library** (`packages/ui`): `@openmeet/ui`, shipped as TypeScript source and shared by every screen.
- **Desktop** (`apps/desktop`): Tauri v2 shell around the web app.

[AGENTS.md](AGENTS.md) documents the conventions and the reasoning behind them.

---

## Local development

You need Node.js 22, npm, and Docker with Compose. macOS and Linux both work.

```sh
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

For local work, set at least `DATABASE_URL`, `OPENMEET_SESSION_SECRET`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `OPENMEET_PORTAL_URL`, `NEXT_PUBLIC_PORTAL_URL`, `OPENMEET_DEV_LOGIN=1`, the `LIVEKIT_*` values and the `ROCKETCHAT_*` values. [CONTRIBUTING.md](CONTRIBUTING.md) walks through each step.

Load a demo workspace with people, channels, meetings, notes and an agent:

```sh
npm run seed:demo -w apps/web -- --base-url=http://localhost:3001
```

Then use developer sign-in as Maya Chen (`maya@example.com`).

---

## Configuration

Every variable is listed with comments in [`apps/web/.env.production.example`](apps/web/.env.production.example). The installer fills in the secrets. These are the ones you are most likely to change:

| Variable | What it does |
| --- | --- |
| `OPENMEET_PORTAL_URL`, `NEXT_PUBLIC_PORTAL_URL`, `BETTER_AUTH_URL` | Public URL of your server |
| `OPENMEET_MULTI_TENANT` | `1` enables shared teams after [database activation](apps/site/docs/self-hosting/teams.md). Defaults to `0`. |
| `OPENMEET_EMAIL_OTP` | `1` allows email sign-in and private team creation on a shared server |
| `OPENMEET_TRUSTED_IP_HEADER` | Optional client address header overwritten by the trusted ingress |
| `OPENMEET_ACCESS_CODE` | Code for the single-workspace sign-in form |
| `ENTRA_TENANT_ID`, `ENTRA_CLIENT_ID`, `ENTRA_CLIENT_SECRET`, `ENTRA_REDIRECT_URI` | Optional Microsoft Entra ID sign-in |
| `OPENMEET_ADMIN_EMAILS` | Single-workspace admin promotion after verified Microsoft sign-in |
| `LIVEKIT_URL`, `NEXT_PUBLIC_LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | Meeting audio and video |
| `ROCKETCHAT_URL`, `ROCKETCHAT_ADMIN_USER`, `ROCKETCHAT_ADMIN_PASS` | Messaging service |
| `LLM_PROVIDER` | `bedrock` (default) or `openai-compatible` |
| `BEDROCK_MODEL_ID`, `BEDROCK_FAST_MODEL_ID`, `AWS_REGION` | Models for Amazon Bedrock |
| `LLM_OPENAI_BASE_URL`, `LLM_OPENAI_MODEL`, `LLM_OPENAI_FAST_MODEL` | Any OpenAI-compatible server (vLLM, Ollama, LiteLLM) |
| `SPEECH_PROVIDER` | Live captions: `aws`, `openai-compatible` (self-hosted Whisper), or empty for off |
| `WEB_SEARCH_PROVIDER` | Web research for OpenMeet AI and Meeting AI: `searxng` (bundled), `brave`, `tavily`, or `off` |
| `VOICE_PROVIDER` | "Talk to OpenMeet AI" voice mode, off by default |
| `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Object storage |
| `RECORDING_MODE`, `RECORDING_MAX_MINUTES` | Call recording: `auto` (Egress when `LIVEKIT_EGRESS_ENABLED=true`, otherwise the host's browser), `egress`, `browser` or `off`; default 240 minute cap |
| `LIVEKIT_EGRESS_ENABLED` | `true` when the LiveKit Egress service runs (`install.sh --with-recording`); off by default |
| `OPENMEET_EMAIL_FROM`, `RESEND_API_KEY` | Sender and optional Resend service for invitations and email sign-in |
| `OPENMEET_SMTP_HOST`, `OPENMEET_SMTP_PORT`, `OPENMEET_SMTP_TLS` | Mail relay alternative. Port 465 uses implicit TLS. |
| `AGENTS_SECRET_KEY` | Key that seals agent secrets at rest |

Secrets are server-only. Never put one in a `NEXT_PUBLIC_*` variable.

---

## Roadmap

- Transcripts and notes from in-call recordings when live captions were off
- Breakout rooms and co-hosts on LiveKit
- Background blur and virtual backgrounds in calls
- More caption languages beyond English and Arabic
- Interactive OAuth for MCP servers, and embeddings for agent knowledge files
- Signed and notarized desktop builds with auto-update

Open an issue before you start on one of these, so work is not duplicated.

---

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, checks, commit style and the DCO sign-off, and [AGENTS.md](AGENTS.md) for conventions. Report security problems privately as described in [SECURITY.md](SECURITY.md).

## License

OpenMeet is licensed under the [GNU Affero General Public License v3.0 only](LICENSE). If you run a modified version for others over a network, you must offer them its source.

Parts of `packages/ui` are derived from an Apache-2.0 UI library. Those parts keep their Apache-2.0 notice; see [packages/ui/NOTICE](packages/ui/NOTICE) and [NOTICE](NOTICE).
