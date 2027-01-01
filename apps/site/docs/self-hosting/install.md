---
title: Install
description: Install the full OpenMeet stack on one Linux host with the installer, by hand with Docker Compose, or with cloud-init.
order: 1
---

The installer sets up the whole stack on one Linux VM with Docker. Check [Requirements and sizing](/docs/requirements/) first: the VM, the domain and the open ports.

For multiple teams on one server, start with `--no-start` and follow the [shared teams guide](/docs/self-hosting/teams/) before opening traffic. The default below creates one workspace.

## Run the installer

```bash
curl -fsSL https://raw.githubusercontent.com/Kastarter/openmeet/main/scripts/install.sh \
  | bash -s -- --domain meet.example.com --email admin@example.com
```

It writes `docker-compose.yml`, `Caddyfile` and `.env` into `/opt/openmeet` (or `~/openmeet` when not run as root), generates every secret, pulls the images, starts the stack with automatic HTTPS and waits until every service is healthy. Re-running it keeps the existing secrets. Migrations run on each start.

Then follow [First admin steps](/docs/first-admin-steps/).

## Installer options

| Option | What it does |
| --- | --- |
| `--domain NAME` | Public domain. Asked for when missing. |
| `--email ADDRESS` | Admin email for certificates. Asked for when missing. |
| `--dir PATH` | Install directory |
| `--version TAG` | Image tag: `main` (default), a release such as `1.2.3`, or `latest` |
| `--upgrade` | Refresh the compose files, pull new images and restart |
| `--build PATH` | Build images from an OpenMeet checkout instead of pulling |
| `--set KEY=VALUE` | Write `KEY=VALUE` into `.env`. Repeatable. |
| `--with-recording` | Run server-side call recording. See [Recording](/docs/self-hosting/recording/). |
| `--project NAME` | Docker Compose project name (default `openmeet`) |
| `--http-port N` | Host port for HTTP (default 80) |
| `--https-port N` | Host port for HTTPS (default 443) |
| `--no-start` | Write the files only |
| `-y`, `--yes` | Never prompt; fail if a required value is missing |

Run `bash scripts/install.sh --help` for the same list.

## Image tags

`ghcr.io/kastarter/openmeet-web` and `ghcr.io/kastarter/openmeet-worker` are built for `linux/amd64` and `linux/arm64`.

| Event | Tags |
| --- | --- |
| Push to `main` | `main` and `sha-<short>` |
| Tag `v1.2.3` | `1.2.3`, `1.2` and `latest` |

`main` is the default. `latest` exists only after a `v*` release tag, so pass `--version latest` or a release once releases exist. The images contain no domain-specific build values: the server reads its `NEXT_PUBLIC_*` values at runtime.

## Private images

While the repository and its container packages are private, the one-line `curl` install cannot download `install.sh`, and pulls fail without a login. Either build from a checkout:

```bash
git clone https://github.com/Kastarter/openmeet.git ~/openmeet-src
cd ~/openmeet-src
scripts/install.sh --domain meet.example.com --email admin@example.com --build .
```

or log in with a GitHub token that has `read:packages`:

```bash
echo "$GITHUB_TOKEN" | docker login ghcr.io -u <github-user> --password-stdin
bash scripts/install.sh --domain meet.example.com --email admin@example.com
```

The installer stops with this hint when the images cannot be pulled.

## By hand with Docker Compose

Copy `deploy/docker-compose.yml`, `deploy/Caddyfile` and `deploy/.env.example` to a directory on the server, rename `.env.example` to `.env`, fill in every value marked required (generate secrets with `openssl rand -hex 32`), and run `docker compose up -d`. [Configuration](/docs/self-hosting/configuration/) explains each value.

## With cloud-init

On DigitalOcean, Hetzner and other VM providers, paste `deploy/cloud-init.yaml` as user data when you create an Ubuntu 24.04 VM (4 GB or more), after you replace the domain and email in it. Point DNS at the VM and open the ports in the provider's firewall.

## What runs

| Service | Image | Notes |
| --- | --- | --- |
| caddy | `caddy:2.11` | Automatic HTTPS for one domain. Serves the app on `/`, LiveKit on `/livekit` and the collab server on `/collab`. |
| web | `ghcr.io/kastarter/openmeet-web` | Next.js server, health at `/api/health`. Includes headless LibreOffice for file previews and generated documents. |
| worker | `ghcr.io/kastarter/openmeet-worker` | AI jobs, email outbox, reminders |
| migrate | worker image | Runs `npm run db:deploy`. Application services wait for it to succeed. |
| collab | worker image | Spaces co-editing server (Yjs over WebSocket). Saves documents to Postgres. |
| meeting-agent | worker image | Live captions, transcript and spoken translation. Only with `COMPOSE_PROFILES=captions`. |
| egress, redis | `livekit/egress:v1.11.0`, `redis:7.4-alpine` | Server-side call recording. Only with the `recording` profile. |
| postgres | `postgres:17` | Internal only |
| rocketchat, mongo, mongo-init | Rocket.Chat 8.5, MongoDB 8.2 | Single-node replica set. Internal only; the web app is the only client. |
| livekit | `livekit/livekit-server:v1.13.11` | Media on 7881/tcp and 7882/udp |
| searxng | `searxng/searxng` | Private web search for OpenMeet AI. Internal only. |
| storage | `rustfs/rustfs:1.0.6` | S3-compatible storage. The app creates the bucket on its first upload. |

Each service has a health check, and services start in dependency order. The Rocket.Chat admin UI is not exposed; add a site block to the `Caddyfile` if you need it.

```bash
docker compose ps                 # health of every service
docker compose logs -f web worker # app logs
```
