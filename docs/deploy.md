# Deploying OpenMeet

OpenMeet is several services: the web app, a background worker, PostgreSQL,
Rocket.Chat with MongoDB, a LiveKit media server, and S3-compatible storage.
The fastest complete deployment is one Linux VM running the bundled Docker
Compose stack. Platforms without UDP can run part of it; see
[Platform options](#platform-options).

## One host with the installer

Requirements:

- A Linux VM with a public IP: 2 vCPUs and 4 GB RAM for a small team, 4 vCPUs
  and 8 GB for about 50 people in calls at once. Ubuntu 24.04 or Debian 12.
- Docker Engine with Compose v2.24 or newer. The installer checks this.
- A domain name with an A (and AAAA, if you use IPv6) record pointing at the VM.
- Open inbound ports:

| Port | Protocol | Used by |
| --- | --- | --- |
| 80 | TCP | Certificate issuance and redirect to HTTPS |
| 443 | TCP and UDP | Web app, LiveKit signalling (`/livekit`), HTTP/3 |
| 7881 | TCP | LiveKit media over TCP, for networks that block UDP |
| 7882 | UDP | LiveKit media (one muxed port) |
| 3478 | UDP | Optional embedded TURN (`LIVEKIT_TURN_ENABLED=true`) |

Install:

```sh
curl -fsSL https://raw.githubusercontent.com/Kastarter/openmeet/main/scripts/install.sh \
  | bash -s -- --domain meet.example.com --email admin@example.com
```

The installer:

1. Checks that Docker and Compose are installed and running.
2. Creates `/opt/openmeet` (or `~/openmeet` when not run as root) with
   `docker-compose.yml`, `Caddyfile` and `.env`.
3. Generates every secret with `openssl rand` on the first run. Re-running it
   keeps existing values, so it is safe to run again.
4. Pulls `ghcr.io/kastarter/openmeet-web` and `-worker` (tag `main` by
   default), starts the stack and waits until every service is healthy.
   Migrations run on each start.
5. Prints the URL, the team access code and the first steps.

Options: `--dir`, `--version 1.2.3`, `--upgrade`, `--build <checkout>` (build
images locally instead of pulling), `--set KEY=VALUE`, `--with-recording`
(server-side call recording, see below), `--http-port`, `--https-port`,
`--project`, `--no-start`, `--yes`. Run with `--help` for the list.

Image tags: `main` is published on every push to `main` and is the default.
`latest` exists only after a `v*` release tag, so pass `--version latest` (or a
release such as `--version 1.2.3`) once releases exist.

While the repository and its GHCR packages are private, the one-line `curl`
install cannot download `install.sh`, and pulls fail without a login. Either
clone the repository on the server and run `scripts/install.sh --build .`, or
log in first with a GitHub token that has `read:packages`:

```sh
echo "$GITHUB_TOKEN" | docker login ghcr.io -u <github-user> --password-stdin
bash scripts/install.sh --domain meet.example.com --email admin@example.com
```

The installer stops with this hint when the images cannot be pulled.

### First admin steps

1. Open `https://<domain>`, choose **Sign in with your work account**, and
   enter your name, your email and the access code the installer printed (also
   `OPENMEET_ACCESS_CODE` in `.env`), then **Sign in**. Share the code only
   with your team. Without an email you join as a meeting guest instead.
2. Make yourself an organization admin (Admin page: members, roles, the
   recording switch). From the install directory:

   ```sh
   docker compose exec worker node scripts/make-admin.mjs you@example.com
   ```

   It promotes someone who has signed in once and records it in the admin
   audit log. To promote people automatically instead, add Microsoft Entra ID
   sign-in: register an app, set `ENTRA_TENANT_ID`, `ENTRA_CLIENT_ID`,
   `ENTRA_CLIENT_SECRET`, `ENTRA_REDIRECT_URI`
   (`https://<domain>/api/auth/callback/microsoft`) and `OPENMEET_ADMIN_EMAILS`
   in `.env`, then run `docker compose up -d`. `OPENMEET_ADMIN_EMAILS` only
   promotes verified Microsoft sign-ins.
3. Chat works for access-code members because the installer sets
   `OPENMEET_MESSAGING_PILOT=1`. Set it to `0` once everyone signs in with
   Microsoft.
4. AI notes and the assistant need an LLM. Set the `LLM_PROVIDER`, `AWS_*` and
   `BEDROCK_*` values (or `LLM_OPENAI_*` for an OpenAI-compatible server) from
   `.env.example`.
5. Optional: SMTP (`OPENMEET_SMTP_*`) for invite email.
6. Optional: live captions, the live transcript and spoken translation. Set
   `COMPOSE_PROFILES=captions`, `SPEECH_PROVIDER=humain` with
   `HUMAIN_STT_API_KEY` (or `aws`, or `openai-compatible` with
   `SPEECH_OPENAI_*`), plus the Bedrock settings from step 4 for translation,
   then run `docker compose up -d`. This starts the `meeting-agent` service.
7. Optional: server-side call recording. See [Call recording](#call-recording).

### Call recording

Hosts can record calls, and the file plays from the meeting notes. Out of the
box the host's browser records and uploads every two seconds, so the host keeps
that tab open. Nothing extra runs on the server.

Server-side recording with LiveKit Egress is opt-in:

```sh
bash scripts/install.sh --with-recording      # or: --set LIVEKIT_EGRESS_ENABLED=true
```

This sets `LIVEKIT_EGRESS_ENABLED=true`, `LIVEKIT_REDIS_ADDRESS=redis:6379` and
adds `recording` to `COMPOSE_PROFILES`, which starts the `egress` and `redis`
services and restarts LiveKit with Redis. To set it up by hand, put those three
values in `.env` and run `docker compose up -d`. `RECORDING_MODE=auto` then
uses Egress; without `LIVEKIT_EGRESS_ENABLED=true` it always uses the browser,
so a stack without the service never tries to reach it.

- Test Egress on the real Linux server with one short recording. It joins
  calls from inside the Docker network but reaches LiveKit media on the
  server's advertised public IP, so the server must be able to reach its own
  public IP (hairpin NAT). Some cloud hosts do not route that, for example AWS
  Elastic IPs.
- Each recording in progress needs about 2-4 CPU cores.
- To turn it off again: `bash scripts/install.sh --set LIVEKIT_EGRESS_ENABLED=false`
  (stops `egress` and `redis`).
- Upgrading an install from before this change: Egress used to start by
  default. Run the installer once with `--with-recording` to keep it, or do
  nothing to switch to browser recording.

Who may record:

- `RECORDING_MODE=off` in `.env` hides recording for the whole server.
- Organization admins can turn recording off for their organization in Admin
  (Allow recording). The Record control disappears for everyone, starting a
  recording is refused, and recordings in progress are stopped and saved.
  Saved recordings stay playable.

### Upgrades and operations

```sh
cd /opt/openmeet
bash <(curl -fsSL https://raw.githubusercontent.com/Kastarter/openmeet/main/scripts/install.sh) --upgrade
docker compose ps                 # health of every service
docker compose logs -f web worker # app logs
```

Pin a release with `--version 1.2.3` (stored as `OPENMEET_VERSION`).
`--upgrade` keeps every value in `.env`, including the generated secrets,
refreshes `docker-compose.yml` and `Caddyfile`, restarts Caddy when its file
changed, and runs any new migrations before the app starts. An install made
with `--build` upgrades from its checkout:

```sh
cd ~/openmeet-src && git pull
scripts/install.sh --dir /opt/openmeet --build . --upgrade
```

Passing `--version` without `--build` switches a `--build` install back to the
published images. Back up
the `.env` file and the `postgres_data`, `mongo_data`, `rocketchat_uploads` and
`storage_data` volumes. `docker compose exec postgres pg_dump -U openmeet
openmeet` produces a logical dump.

### Installs from before November 28, 2026

Earlier stacks created Rocket.Chat's service account (`openmeet-bridge`, a
Rocket.Chat admin) with `OPENMEET_ADMIN_EMAIL`. Whoever then signed in to
OpenMeet with that email was linked to the service account. New installs give
it `openmeet-bridge@openmeet.local`, and OpenMeet now refuses that link. To fix
an older install, run from the install directory:

```sh
docker compose exec mongo mongosh rocketchat --quiet --eval \
  'db.users.updateOne({username: "openmeet-bridge"}, {$set: {"emails.0.address": "openmeet-bridge@openmeet.local"}})'
docker compose exec postgres psql -U openmeet openmeet -c \
  "DELETE FROM \"AiConversation\" WHERE \"userId\" IN (SELECT \"userId\" FROM \"MessagingIdentity\" WHERE \"rcUsername\" = 'openmeet-bridge')" -c \
  "DELETE FROM \"MessagingIdentity\" WHERE \"rcUsername\" = 'openmeet-bridge'"
docker compose restart web
```

That person gets their own chat account on their next visit. Their OpenMeet AI
chat threads are dropped (they lived in rooms of the service account); channel
messages they sent stay, shown as the service account.

### What runs

`deploy/docker-compose.yml`:

| Service | Image | Notes |
| --- | --- | --- |
| caddy | `caddy:2.11` | Automatic HTTPS for one domain. Serves the app on `/`, LiveKit on `/livekit` and the collab server on `/collab` (its `/collab/internal/*` API answers 404). |
| web | `ghcr.io/kastarter/openmeet-web` | Next.js standalone server, health at `/api/health`. Includes headless LibreOffice (Meeting AI docx/pdf files, Office previews in chat). |
| worker | `ghcr.io/kastarter/openmeet-worker` | `scripts/worker.mjs`: AI jobs, email outbox, reminders. |
| migrate | worker image | `prisma migrate deploy`, then exits. web and worker wait for it. |
| collab | worker image | Spaces co-editing server (Yjs over WebSocket), served by Caddy on `/collab/`. Saves documents to Postgres. |
| meeting-agent | worker image | Live captions, transcript and spoken translation. Only with `COMPOSE_PROFILES=captions`. |
| egress, redis | `livekit/egress:v1.11.0`, `redis:7.4-alpine` | Server-side call recording. Only with the `recording` profile (`install.sh --with-recording`). Internal only. |
| postgres | `postgres:17` | Internal only. |
| rocketchat, mongo, mongo-init | Rocket.Chat 8.5, MongoDB 8.2 | Single-node replica set. Internal only; the web app is the only client. |
| livekit | `livekit/livekit-server:v1.13.11` | Media on 7881/tcp and 7882/udp, `room.auto_create: false`. |
| searxng | `searxng/searxng:2026.10.30-ffa88e3ba` | Private web search for OpenMeet AI research (JSON API, internal only). Set `WEB_SEARCH_PROVIDER=brave` or `tavily` with its API key to use a hosted API instead, or `off` to disable research. |
| storage | `rustfs/rustfs:1.0.6` | S3-compatible storage. MinIO stopped publishing community images, so the stack ships RustFS. Set `S3_ENDPOINT` and the `S3_*` keys to use another S3 service. The app creates the bucket on its first upload. |

Each service has a health check, and services start in dependency order.

### LiveKit networking

- LiveKit finds the VM's public IP with STUN (`LIVEKIT_USE_EXTERNAL_IP=true`).
  Behind 1:1 NAT (AWS, GCP, Azure) this works as long as 7881/tcp and 7882/udp
  are open in the security group. Set `LIVEKIT_NODE_IP` to pin the address.
- Media uses one UDP port (`udp_port`) instead of a 10,000-port range, so Docker
  does not need host networking.
- Clients on networks that block UDP fall back to 7881/tcp. For networks that
  only allow 443, run LiveKit's TURN/TLS on a second domain (for example
  `turn.example.com`) with its own certificate and port 443 on a second IP, or
  use LiveKit Cloud. TURN/TLS is not set up by default because it cannot share
  port 443 with Caddy on one IP.
- One LiveKit node handles a few hundred participants. Multi-node needs Redis
  and is out of scope for this compose file.

### Hosted LiveKit (HUMAIN token endpoint)

Calls can run on HUMAIN's managed LiveKit instead of the bundled server. Set
in `.env` and run `docker compose up -d`:

```sh
LIVEKIT_TOKEN_PROVIDER=humain-endpoint
HUMAIN_VOICE_AGENT_URL=wss://...          # from HUMAIN
HUMAIN_VOICE_AGENT_TOKEN_URL=https://...  # from HUMAIN
HUMAIN_VOICE_AGENT_KEY=...
HUMAIN_VOICE_AGENT_SECRET=...
```

OpenMeet still runs every access check (waiting room, guest scope, ended
meetings) and then asks the endpoint for the join token. Rooms are named
`om-<HMAC(slug, secret)>` (`LIVEKIT_ROOM_NAME_SECRET`, else `BETTER_AUTH_SECRET`)
so they cannot be guessed on the shared server. The bundled `livekit` service
then sits idle.

Differences and limits, because the endpoint gives no room admin and there is
no server API:

- Host mute, mute all and remove are hidden. Raise hand works as a data
  message plus portal state. "End meeting for all" is a host message that
  clients act on after the meeting status confirms it.
- Who is in a call comes from client pings (`/livekit/presence`) held in the
  web process's memory. One web process (this compose stack) is correct;
  behind several processes each sees only its own pings, which affects
  in-call chat access, waiting-room re-admission and the meeting agent.
- Webinar attendees: the endpoint always grants publish, so the app keeps
  attendees from publishing on the client only. A modified client could still
  publish into the webinar room.
- A join token is valid for 6 hours and cannot be revoked; someone removed or
  whose meeting ended could reconnect to that room name until it expires
  (nobody else gets a token for it).
- Hosts can add HUMAIN's voice agent as a test participant (More > Add HUMAIN
  voice agent). The provider dispatches it only when a room is created, so
  the call moves to a fresh room and everyone reconnects for a moment. It
  shows as "HUMAIN voice agent" and never counts as a person.

### Local test of the full stack

From a checkout, on a Mac or Linux machine with Docker. This builds the images
from the checkout, installs into a throwaway directory under `$HOME` with its
own Compose project, and moves every host port off the defaults so it does not
collide with a dev setup (Postgres, Rocket.Chat, LiveKit on 7880-7882, MinIO)
or other apps:

```sh
git clone https://github.com/Kastarter/openmeet.git ~/openmeet-src
cd ~/openmeet-src
scripts/install.sh --dir ~/openmeet-test --project openmeet-test \
  --domain localhost --email admin@example.com --build . \
  --http-port 18080 --https-port 18443 \
  --set LIVEKIT_TCP_PORT=17881 --set LIVEKIT_UDP_PORT=17882 --set LIVEKIT_TURN_PORT=13478
```

- Open `https://localhost:18443` and accept the certificate warning (Caddy's
  internal CA for `localhost`). Sign in and make yourself admin as in
  [First admin steps](#first-admin-steps), with `cd ~/openmeet-test` first.
- The first run builds the images and pulls the rest: about 5 minutes on 8
  CPUs, longer on smaller machines. Give Docker at least 4 CPUs and 8 GB of
  memory.
- Every host port is a flag: `--http-port`, `--https-port`, and
  `LIVEKIT_TCP_PORT`, `LIVEKIT_UDP_PORT`, `LIVEKIT_TURN_PORT`. Nothing else is
  published. Pick ports that are free (`lsof -nP -i :18443`).
- With `localhost`, LiveKit advertises `127.0.0.1`, and browsers on the same
  machine send media to the forwarded 17882/udp (checked with Colima 0.10;
  17881/tcp is the fallback). The meeting agent and Egress join calls from
  inside Docker, where `127.0.0.1` is the container itself, so to try captions
  or server-side recording give the Docker VM its own address, for example
  `colima start --profile openmeet-test --network-address` (`colima list`
  shows it), and add `--set LIVEKIT_NODE_IP=<VM address>`.
- Colima only mounts `$HOME`, so keep `--dir` under it. Starting a Colima
  profile switches the global Docker context; switch it back with
  `docker context use <previous>`, and run this test with
  `DOCKER_CONTEXT=colima-openmeet-test` set instead.
- Try the optional parts on the same install: `--with-recording` (Egress and
  Redis; `--set LIVEKIT_EGRESS_ENABLED=false` removes them) and
  `--set COMPOSE_PROFILES=captions --set SPEECH_PROVIDER=...` (meeting agent).

Remove everything (containers, volumes, network, files, local images):

```sh
docker compose --project-directory ~/openmeet-test down -v --remove-orphans
docker image rm openmeet-web:local openmeet-worker:local
rm -rf ~/openmeet-test
colima delete --profile openmeet-test   # only if you made a Colima VM for it
```

## Container images

`.github/workflows/images.yml` builds `apps/web/Dockerfile` for `linux/amd64`
and `linux/arm64`:

- push to `main`: `:main` and `:sha-<short>`
- tag `v1.2.3`: `:1.2.3`, `:1.2`, `:latest`
- pull requests: build only

The images contain no domain-specific build values. Server code reads
`NEXT_PUBLIC_*` values at runtime. `NEXT_PUBLIC_SUPPORT_EMAIL` is used by client
components, so it only shows when passed as a build arg
(`--build-arg NEXT_PUBLIC_SUPPORT_EMAIL=...`).

## Platform options

| Platform | Full stack? | How |
| --- | --- | --- |
| Any Linux VM (DigitalOcean Droplet, Hetzner Cloud, AWS EC2, Azure, GCP, on-premises) | Yes | The installer, or `deploy/cloud-init.yaml` as user data |
| Render | No: web, worker, Postgres and Rocket.Chat | `render.yaml` Blueprint, plus LiveKit Cloud and MongoDB Atlas |
| Railway, Fly.io, Heroku, Vercel, DigitalOcean App Platform, Google Cloud Run | No | Not provided. See below. |
| Kubernetes | Possible | Not provided yet. LiveKit's Helm chart plus the two images. |

Why most one-click platforms cannot run everything:

- LiveKit media needs inbound UDP (or at least raw TCP on a fixed port). Render,
  Railway, Heroku, Vercel, Cloud Run and App Platform only route HTTP(S), or TCP
  through a proxy without UDP. Fly.io supports UDP but not on the shared IPv4
  address LiveKit needs for WebRTC without extra work.
- Rocket.Chat needs MongoDB with a replica set. None of these platforms offer a
  managed MongoDB; MongoDB Atlas works from any of them.
- The worker is a long-running process, not an HTTP service. Vercel and Cloud
  Run cannot host it.

### DigitalOcean, Hetzner and other VMs

Create an Ubuntu 24.04 VM (4 GB or more), paste `deploy/cloud-init.yaml` as user
data after you replace the domain and email, then point DNS at the VM. Open the
ports in the table above in the provider's firewall. DigitalOcean and Hetzner do
not offer deploy buttons for arbitrary Docker Compose stacks, so this is the
one-step path for both.

### Render

`render.yaml` creates `openmeet-web` (from the prebuilt image, health check on
`/api/health`), `openmeet-worker` (runs migrations as its pre-deploy command),
`openmeet-chat` (Rocket.Chat as a private service with a disk) and a Postgres
database. Render asks for:

- `OPENMEET_PORTAL_URL` and `BETTER_AUTH_URL`: the web service URL.
- `LIVEKIT_URL`, `NEXT_PUBLIC_LIVEKIT_URL`, `LIVEKIT_API_KEY`,
  `LIVEKIT_API_SECRET`: from a LiveKit Cloud project (or your own LiveKit
  server). LiveKit Cloud rooms are created by the web app, matching the
  `auto_create: false` behaviour.
- `MONGO_URL` for Rocket.Chat: a MongoDB Atlas connection string with a database
  name.
- `ROCKETCHAT_URL`: the internal address of `openmeet-chat`, shown on its
  service page (for example `http://openmeet-chat:3000`).

Trade-offs: paid plans are needed (workers and pre-deploy commands are not on
the free tier), media traffic goes through LiveKit Cloud and is billed there,
and chat data lives in Atlas. The worker reaches the web app through its public
URL.

### Railway

Railway has no UDP, and one-click Railway templates are published from the
Railway dashboard rather than from files in this repository. You can deploy the
web and worker images as two services with a Railway Postgres, using LiveKit
Cloud and an external Rocket.Chat, with the same variables as the Render
section. No button is provided until a maintained template exists.

## Known gaps

- Server-side recording (`egress`, opt-in) must be tested on the real Linux
  server. Like the meeting agent it joins calls from inside the Docker
  network but reaches LiveKit media on the advertised public address, so it
  needs hairpin NAT; check one short recording on the real server. The old
  file-drop worker (`JIBRI_RECORDINGS_DIR`) is unused by in-call recording.
- The meeting agent (captions) joins calls from inside the Docker network but
  reaches LiveKit media on the advertised public address. Cloud hosts that do
  not route a VM's own public IP back to it (no hairpin NAT, for example AWS
  Elastic IPs) can block the agent's media; check captions on the real server.
- Image sizes (linux/arm64): web about 1.6 GB on disk, 420 MB compressed
  (Next standalone plus LibreOffice and ffmpeg); worker about 2.0 GB on disk,
  380 MB compressed (every production dependency of the web app). A slimmer worker dependency set is possible
  later.
- The build installs `xlsx` (SheetJS) from `cdn.sheetjs.com`, not the npm
  registry, so build hosts must reach that domain.
- The Rocket.Chat admin UI is not exposed. Add a site block to the Caddyfile if
  you need it.
