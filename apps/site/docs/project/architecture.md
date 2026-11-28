---
title: Architecture
description: The services that make up OpenMeet, what each one does, and how requests flow between them.
order: 1
---

OpenMeet is one Next.js web app in front of open services: Rocket.Chat for messaging, LiveKit for audio and video, PostgreSQL for everything else, and S3-compatible storage for files.

```text
Browser, desktop app, AI clients and agents
                  │
                  ▼
          Caddy (HTTPS, one domain)
        ┌─────────┼──────────────┐
        ▼         ▼              ▼
   Web app     LiveKit      Collab server
  (UI, API,   (/livekit)      (/collab)
   MCP, REST)
        │
        ├── PostgreSQL           meetings, notes, calendar, agents, Spaces
        ├── Rocket.Chat + MongoDB   channels, DMs, threads, files in chat
        ├── S3-compatible storage   recordings and other files
        └── LLM provider            Bedrock or OpenAI-compatible

   Worker          notes, email, recordings      → PostgreSQL, LLM, storage
   Meeting agent   captions, translation         → LiveKit, speech provider, LLM, PostgreSQL
```

## Services

| Service | Code | What it does |
| --- | --- | --- |
| Web app | `apps/web` | Next.js 16 with React 19. Serves the UI and every API route, talks to Rocket.Chat with per-user credentials, mints LiveKit tokens after its own access checks, and exposes MCP and REST for agents. |
| Worker | `apps/web/scripts/worker.mjs` | Generates notes, sends the email outbox and processes uploaded recordings |
| Meeting agent | `apps/web/scripts/meeting-agent.mjs` | Joins calls that have captions on, transcribes each speaker, translates, and speaks the translation on per-language audio tracks |
| Collab server | `apps/web/scripts/collab-server.mjs` | Spaces co-editing: Yjs documents over WebSocket, authorized with short-lived tokens from the web app and saved to PostgreSQL |
| UI library | `packages/ui` | `@openmeet/ui`, shipped as TypeScript source and shared by every screen |
| Desktop | `apps/desktop` | Tauri v2 shell around the web app |
| Website and docs | `apps/site` | This site: static HTML built from Markdown |

## Design choices

- **The web app is the only client of Rocket.Chat.** Rocket.Chat is internal. OpenMeet rechecks room membership before every write, renders message text through one allowlisted Markdown renderer, and serves files only through an authenticated proxy.
- **OpenMeet decides who joins a call.** Join tokens come only from the web app after its access checks, and LiveKit runs with `room.auto_create: false`, so an old token cannot recreate an ended room.
- **One LLM interface.** Every text-generation call goes through one provider interface with two tiers, quality and fast. Call sites never import a vendor SDK.
- **One tool executor for agents.** MCP, REST and no-code agents share one audited executor that rechecks access on every call. See [Agents overview](/docs/agents/).
- **Background work claims rows.** Work that runs inside the web server (webhook retries, recording checks) claims PostgreSQL rows with `SKIP LOCKED`, so it survives restarts.
- **Times are UTC instants.** The browser sends an explicit instant plus an IANA time zone.

`AGENTS.md` in the repository documents the conventions and the reasoning behind them in detail.
