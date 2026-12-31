---
title: Configuration
description: The settings in .env for a Docker install, grouped by what they control.
order: 2
---

A Docker install reads its settings from `.env` next to `docker-compose.yml`. The installer writes it with generated secrets; `deploy/.env.example` lists every value with comments. After a change, run `docker compose up -d`, or run the installer again with `--set KEY=VALUE`, which writes the value into `.env` and starts the stack.

Every value in `.env` reaches the web app and the worker, so the settings from the full list in `apps/web/.env.production.example` work too. Secrets are server-only. Never put one in a `NEXT_PUBLIC_*` variable.

## Site

| Variable | What it does |
| --- | --- |
| `OPENMEET_DOMAIN` | Public domain. Point its DNS at the host before starting. Required. |
| `OPENMEET_ADMIN_EMAIL` | Receives Let's Encrypt notices. Required. |
| `OPENMEET_VERSION` | Image tag: `main` (default), a release such as `0.2.0`, or `latest` |

## Generated secrets

The installer generates these. When you write `.env` by hand, fill each with `openssl rand -hex 32`.

`POSTGRES_PASSWORD`, `OPENMEET_SESSION_SECRET`, `BETTER_AUTH_SECRET`, `OPENMEET_ACCESS_CODE`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `ROCKETCHAT_ADMIN_PASS`, `ROCKETCHAT_CREATE_TOKEN_SECRET`, `S3_SECRET_ACCESS_KEY`, `AI_JOB_RUNNER_SECRET`, `CAPTIONS_FINALIZE_SECRET`, `RECORDINGS_INGEST_SECRET`

`OPENMEET_ACCESS_CODE` is the code people enter on the sign-in page. Share it with your team only.

## Sign-in and messaging

| Variable | What it does |
| --- | --- |
| `ENTRA_TENANT_ID`, `ENTRA_CLIENT_ID`, `ENTRA_CLIENT_SECRET`, `ENTRA_REDIRECT_URI` | Microsoft Entra ID sign-in. On only when all four are set. The redirect URI is `https://<domain>/api/auth/callback/microsoft`. |
| `OPENMEET_ADMIN_EMAILS` | Comma-separated emails promoted to admin after a verified Microsoft sign-in |
| `OPENMEET_MESSAGING_PILOT` | `1` lets access-code members use chat. Set it to `0` once everyone signs in with Microsoft. |
| `OPENMEET_AGENTS_ACCESS_CODE` | `1` lets access-code members connect MCP clients, personal tokens and external agents. The installer sets it. Changing `OPENMEET_ACCESS_CODE` ends those connections until people sign in with the new code. |
| `OPENMEET_MINDWIRE_ENABLED` | `1` enables [private CLI agent chats](/docs/agents/mindwire/) for members signed in individually. Off by default. |
| `OPENMEET_DEV_LOGIN` | Developer sign-in. Keep it `0` in production. |

## AI

| Variable | What it does |
| --- | --- |
| `LLM_PROVIDER` | `bedrock` (default) or `openai-compatible` |
| `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Credentials for Amazon Bedrock |
| `BEDROCK_MODEL_ID`, `BEDROCK_FAST_MODEL_ID` | The quality model (notes, assistant, meeting chat) and the fast model (caption translation, short jobs) |
| `LLM_OPENAI_BASE_URL`, `LLM_OPENAI_API_KEY`, `LLM_OPENAI_MODEL`, `LLM_OPENAI_FAST_MODEL` | Any OpenAI-compatible server, such as vLLM, Ollama or LiteLLM |
| `WEB_SEARCH_PROVIDER` | Web research for OpenMeet AI and Meeting AI: `searxng` (default, the bundled private SearXNG), `brave`, `tavily` or `off` |
| `SEARXNG_URL`, `BRAVE_SEARCH_API_KEY`, `TAVILY_API_KEY` | Settings for the search provider you picked |
| `VOICE_PROVIDER` | "Talk to OpenMeet AI" voice mode. `off` by default; `livekit-agent` with `VOICE_AGENT_TOKEN_URL`, `VOICE_AGENT_CLIENT_KEY`, `VOICE_AGENT_CLIENT_SECRET` and `VOICE_AGENT_NAME`. |

## Live captions

| Variable | What it does |
| --- | --- |
| `COMPOSE_PROFILES` | Add `captions` to start the `meeting-agent` service. Comma-separated, for example `captions,recording`. |
| `SPEECH_PROVIDER` | `aws` (Transcribe and Polly) or `openai-compatible` (a Whisper server). Empty means captions are off. |
| `SPEECH_OPENAI_BASE_URL`, `SPEECH_OPENAI_API_KEY` | An OpenAI-compatible speech server |

See [Live captions](/docs/self-hosting/live-captions/).

## Recording

| Variable | What it does |
| --- | --- |
| `RECORDING_MODE` | `auto` (default), `egress`, `browser` or `off`. `off` hides recording everywhere. |
| `RECORDING_MAX_MINUTES` | Longest recording, default 240. Longer ones stop and are saved. |
| `LIVEKIT_EGRESS_ENABLED` | `true` when the Egress service runs |
| `LIVEKIT_REDIS_ADDRESS` | `redis:6379` when Egress runs |
| `LIVEKIT_EGRESS_LAYOUT` | `speaker` (default), `grid` or `single-speaker` |

See [Recording](/docs/self-hosting/recording/).

## Email

| Variable | What it does |
| --- | --- |
| `OPENMEET_SMTP_HOST`, `OPENMEET_SMTP_PORT` | SMTP server for invite email |
| `OPENMEET_EMAIL_FROM` | Sender address |

Without SMTP, sharing falls back to copying the link.

## Network

| Variable | What it does |
| --- | --- |
| `LIVEKIT_USE_EXTERNAL_IP` | `true` (default): LiveKit finds its public IP with STUN |
| `LIVEKIT_NODE_IP` | Pin LiveKit's public IP instead |
| `LIVEKIT_TURN_ENABLED` | Embedded TURN on 3478/udp for clients behind strict NAT |
| `HTTP_PORT`, `HTTPS_PORT` | Host ports for Caddy, default 80 and 443 |
| `LIVEKIT_TCP_PORT`, `LIVEKIT_UDP_PORT`, `LIVEKIT_TURN_PORT` | Host ports for LiveKit media, default 7881, 7882 and 3478 |
| `LIVEKIT_TOKEN_PROVIDER` | `token-endpoint` for a [hosted LiveKit](/docs/self-hosting/hosted-livekit/) (with `LIVEKIT_ENDPOINT_URL`, `LIVEKIT_ENDPOINT_TOKEN_URL`, `LIVEKIT_ENDPOINT_KEY`, `LIVEKIT_ENDPOINT_SECRET`). Empty for the bundled server. |

See [Networking](/docs/self-hosting/networking/).

## Storage

| Variable | What it does |
| --- | --- |
| `S3_ENDPOINT` | Use an external S3 service instead of the bundled storage container |
| `S3_BUCKET` | Bucket name, default `openmeet`. Created on the first upload. |
| `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Region and keys |

## Agents

| Variable | What it does |
| --- | --- |
| `AGENTS_SECRET_KEY` | Key that encrypts agent secrets (MCP server tokens, OAuth client and webhook secrets) at rest. Without it, a key is derived from `BETTER_AUTH_SECRET`. |
| `AGENTS_ALLOW_PRIVATE_URLS` | `1` lets agents and their MCP servers reach private network addresses. Off by default in production. |

## Branding and support

| Variable | What it does |
| --- | --- |
| `OPENMEET_TERMS_URL`, `OPENMEET_PRIVACY_URL` | Links to your own terms of service and privacy policy |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Support address. Used by browser code, so it only shows when passed as a build argument to your own image build (`--build-arg NEXT_PUBLIC_SUPPORT_EMAIL=...`). |
