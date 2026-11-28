<p align="center">
  <img src="docs/images/logo.svg" width="72" height="72" alt="OpenMeet logo">
</p>

<h1 align="center">OpenMeet</h1>

<p align="center">
  Chat, meetings, calendar and AI for your team, on your own server.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-D92D33" alt="License: AGPL-3.0"></a>
  <a href="https://github.com/Kastarter/openmeet/releases"><img src="https://img.shields.io/github/v/release/Kastarter/openmeet?include_prereleases&color=D92D33" alt="Latest release"></a>
  <a href="https://github.com/Kastarter/openmeet/actions/workflows/ci.yml"><img src="https://github.com/Kastarter/openmeet/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/Kastarter/openmeet/pkgs/container/openmeet-web"><img src="https://img.shields.io/badge/docker-ghcr.io%2Fkastarter%2Fopenmeet--web-555?logo=docker&logoColor=white" alt="Docker image"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#features">Features</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#local-development">Development</a> ·
  <a href="docs/deploy.md">Deploy guide</a> ·
  <a href="docs/agents.md">Build an agent</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

<p align="center">
  <img src="docs/images/hero-chat.png" width="900" alt="OpenMeet chat with a channel and an open thread">
</p>

---

## Why OpenMeet

- **One app instead of four.** Channels and DMs, video meetings, a shared calendar and meeting notes live in the same place and link to each other.
- **Your server, your data.** Messages, recordings, transcripts and notes stay in your Postgres and object storage. One command installs the whole stack on a Linux VM.
- **AI that knows your work.** OpenMeet AI answers from your chats, meetings and calendar. Live captions translate English and Arabic during calls, and notes are written when the call ends.
- **Bring any model.** Every AI call goes through one provider interface: Amazon Bedrock or any OpenAI-compatible server, including models you run yourself.
- **Open to agents.** Bring your own agent in any language: OpenMeet sends it signed events and it replies through the API. You can also build one without code, and OpenMeet is an MCP server for desktop AI clients.
- **Open source.** AGPL-3.0. No seat limits, no feature tiers.

---

## Quick start

### One-line install

On a Linux VM with Docker and a domain pointing at it:

```sh
curl -fsSL https://raw.githubusercontent.com/Kastarter/openmeet/main/scripts/install.sh \
  | bash -s -- --domain meet.example.com --email admin@example.com
```

The installer writes `docker-compose.yml`, a `Caddyfile` and a `.env` with generated secrets, starts every service with automatic HTTPS, and prints the URL and your team access code. Sign in with your name, email and that code, then make yourself the first admin from the install directory (`/opt/openmeet`, or `~/openmeet` without root):

```sh
docker compose exec worker node scripts/make-admin.mjs admin@example.com
```

Run the installer again with `--upgrade` to update. See the [deploy guide](docs/deploy.md) for ports, sizing, backups, optional captions and recording, and a [local test install](docs/deploy.md#local-test-of-the-full-stack) on a Mac or Linux machine.

### Other ways to deploy

| Where | How |
| --- | --- |
| Any Linux VM (DigitalOcean, Hetzner, AWS, Azure, on-premises) | The installer above, or [`deploy/cloud-init.yaml`](deploy/cloud-init.yaml) as user data |
| Docker Compose by hand | [`deploy/docker-compose.yml`](deploy/docker-compose.yml) with [`deploy/.env.example`](deploy/.env.example) |
| Render (no UDP, so calls need LiveKit Cloud) | [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Kastarter/openmeet) |

Images: `ghcr.io/kastarter/openmeet-web` and `ghcr.io/kastarter/openmeet-worker`, for amd64 and arm64.

### Desktop app

Download the installer for macOS (universal), Windows or Linux from [Releases](https://github.com/Kastarter/openmeet/releases). The app asks for your server address once, then opens your team's OpenMeet with native notifications, a dock badge and `openmeet://` meeting links.

---

## Features

### Chat

Channels, direct messages and group conversations with threads in a side panel, reactions, mentions, file uploads, voice messages, pinned and starred messages, unread counts and search. Formatting shows as you type, each conversation keeps its own draft, and room events read as plain lines with names ("Maya Chen added Alex Morgan and Jordan Park"). Messages from the same person are grouped, and the composer keeps files as chips until you send.

<p align="center"><img src="docs/images/chat-thread.gif" width="820" alt="Replying in a thread"></p>

### File preview

Click any attachment to open it in a full-screen viewer: images, PDF, video, audio, text, code, Markdown, JSON and CSV in the browser, and Word, PowerPoint and spreadsheets converted on your server. Arrow keys move between every file in the conversation. The side panel shows the file's thread with a reply box, so you can discuss a file without closing it.

<p align="center"><img src="docs/images/file-preview.png" width="820" alt="File viewer showing a PDF next to its thread"></p>

### Meetings

Video meetings on [LiveKit](https://livekit.io) with a pre-join screen, waiting room, screen share, hand raise, reactions, host controls and in-meeting chat. Minimize a call to keep working in chat or the calendar; on a phone it becomes a bar docked to the edge of the screen. Meeting links work for guests, who can use the meeting chat too, and invites go out by email with a calendar file. Hosts can record a call: everyone in it sees a "Recording" indicator, and the file plays from the meeting notes. By default the host's browser records and uploads every two seconds (keep that tab open); on your own server you can add LiveKit Egress for server-side recording with `install.sh --with-recording`. Organization admins can turn recording off for their organization.

### Live captions and translation

Turn on captions and the meeting agent joins the call. Everyone picks the caption language they read and the language they want to hear. When an Arabic speaker talks, an English listener sees English captions and hears a translated voice, and the other way round. The full transcript is saved with speaker names.

<p align="center"><img src="docs/images/meeting-captions.gif" width="820" alt="Live captions translating Arabic speech into English"></p>

### Meeting AI

Ask about anything said so far in the call. Answers cite the transcript lines they come from. Meeting AI can also look things up on the web and write a file for the meeting, such as an agenda or a brief, which appears in the meeting's files.

<p align="center"><img src="docs/images/meeting-ai.png" width="820" alt="Meeting AI answering a question about the call"></p>

### Spaces

Every meeting has a Space: a shared canvas where everyone sees the same files, each other's cursors and comments. Files live right on the canvas: double-click a doc or sheet to edit it together in real time, or a PDF to scroll, select and highlight text. Comments pin to text, cells or a spot on a page and open as small popovers next to their pin. A tool bar adds shapes, sticky notes, text, marker strokes and arrows that stay attached to what they point at, with box select, copy and paste, and undo. Ask OpenMeet AI about the file you are looking at: its edits arrive as suggestions anyone can accept or reject, and it can make new docs and sheets. During a call the Space keeps the call in a panel on the left, in Speaker, Gallery or Collapse view. Download any doc as Word, PDF or Markdown and any sheet as Excel or CSV. Guests can view and comment. Open it from the call, the meeting's files, a file in the meeting chat or the notes page.

### Notes after the call

When the meeting ends, OpenMeet writes notes from the transcript: summary, decisions, risks and action items with owners. Notes are editable, have a speaker timeline, and download as Markdown.

<p align="center"><img src="docs/images/notes.png" width="820" alt="Meeting notes with summary and speaker timeline"></p>

### OpenMeet AI

Ask from Home and the answer opens as a thread in chat. OpenMeet AI searches your messages, meetings, notes and calendar, looks things up on the web, drafts replies and follow-ups, and finds meeting times. It asks before it sends anything. Threads are named automatically and stay searchable.

<p align="center"><img src="docs/images/openmeet-ai.png" width="820" alt="An OpenMeet AI thread answering from chat and meeting notes"></p>

### Agents

- **Your own agents.** Connect an agent you run: pick the events it gets (mentions, DMs, every message in its channels) and its scopes, copy prefilled curl, Node and Python snippets, send a signed test event, and watch the delivery log. Failed deliveries are retried with backoff, and an agent can stream its reply by editing its message as it writes. Start from [`examples/agents`](examples/agents) and the [developer guide](docs/agents.md).
- **No-code agents.** Write instructions, pick tools (messages, calendar, meetings, notes, to-dos, posting), connect MCP servers, upload knowledge files, and test in a chat before you publish.
- **MCP and API.** OpenMeet is an MCP server at `/api/mcp` and a REST API at `/api/agent/v1`, with OAuth, scopes and an audit log for every tool call.

Agents get their own chat account, can be added to channels and DMs, and answer when someone @mentions them. People other than the creator approve an agent's access to their data first.

<p align="center">
  <img src="docs/images/agents.png" width="49%" alt="Agents directory">
  <img src="docs/images/agent-in-chat.png" width="49%" alt="An agent answering a mention in a channel">
</p>

### Calendar

Day, week and month views, recurring events, team availability, suggested meeting times, RSVPs and time zones. An event can carry an OpenMeet meeting link.

<p align="center"><img src="docs/images/calendar.png" width="820" alt="Week view of the calendar"></p>

### Desktop app

A small native shell for macOS, Windows and Linux built with Tauri. It loads your server, so there is no second frontend to keep in sync. IT can lock the server address with a managed config file.

<p align="center"><img src="docs/images/desktop-setup.png" width="640" alt="Desktop app asking for the server address"></p>

### Light and dark, desktop and phone

Every screen works in light and dark themes and down to 390px wide.

<p align="center">
  <img src="docs/images/chat-dark.png" width="70%" alt="Chat in the dark theme">
  <img src="docs/images/mobile-home.png" width="22%" alt="Home on a phone">
</p>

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
  V[Speech provider<br/>HUMAIN, AWS or OpenAI-compatible]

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
scripts/dev-services.sh start                              # Postgres, Rocket.Chat, LiveKit, meeting agent, collab server
cd apps/web
npx prisma migrate deploy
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
| `OPENMEET_ACCESS_CODE` | Team code for the name and email sign-in form |
| `ENTRA_TENANT_ID`, `ENTRA_CLIENT_ID`, `ENTRA_CLIENT_SECRET`, `ENTRA_REDIRECT_URI` | Optional Microsoft Entra ID sign-in |
| `OPENMEET_ADMIN_EMAILS` | People promoted to admin after verified sign-in |
| `LIVEKIT_URL`, `NEXT_PUBLIC_LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | Meeting audio and video |
| `ROCKETCHAT_URL`, `ROCKETCHAT_ADMIN_USER`, `ROCKETCHAT_ADMIN_PASS` | Messaging service |
| `LLM_PROVIDER` | `bedrock` (default) or `openai-compatible` |
| `BEDROCK_MODEL_ID`, `BEDROCK_FAST_MODEL_ID`, `AWS_REGION` | Models for Amazon Bedrock |
| `LLM_OPENAI_BASE_URL`, `LLM_OPENAI_MODEL`, `LLM_OPENAI_FAST_MODEL` | Any OpenAI-compatible server (vLLM, Ollama, LiteLLM) |
| `SPEECH_PROVIDER` | Live captions: `humain` (HUMAIN Voice), `aws`, `openai-compatible` (self-hosted Whisper), or empty for off |
| `WEB_SEARCH_PROVIDER` | Web research for OpenMeet AI and Meeting AI: `searxng` (bundled), `brave`, `tavily`, or `off` |
| `VOICE_PROVIDER` | "Talk to OpenMeet AI" voice mode, off by default |
| `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Object storage |
| `RECORDING_MODE`, `RECORDING_MAX_MINUTES` | Call recording: `auto` (Egress when `LIVEKIT_EGRESS_ENABLED=true`, otherwise the host's browser), `egress`, `browser` or `off`; default 240 minute cap |
| `LIVEKIT_EGRESS_ENABLED` | `true` when the LiveKit Egress service runs (`install.sh --with-recording`); off by default |
| `OPENMEET_SMTP_HOST`, `OPENMEET_SMTP_PORT`, `OPENMEET_EMAIL_FROM` | Optional invite email |
| `AGENTS_SECRET_KEY` | Key that seals agent secrets at rest |

Secrets are server-only. Never put one in a `NEXT_PUBLIC_*` variable.

---

## Roadmap

- Transcripts and notes from in-call recordings when live captions were off (today notes come from live captions)
- Breakout rooms, the shared whiteboard and co-hosts on LiveKit
- Background blur and virtual backgrounds in calls
- The meeting agent as a container in the production stack, so live captions work after a one-line install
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
