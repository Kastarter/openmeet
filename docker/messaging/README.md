# OpenMeet messaging service

Rocket.Chat is deliberately isolated from the video server and the portal database. It
owns its rooms, subscriptions, messages, threads, mentions, and presence in its
MongoDB replica set. The portal stores only the stable mapping between a OpenMeet
`User` and the matching Rocket.Chat user ID/username; it never writes MongoDB.

## Local pilot

Copy `.env.example` to `.env`, replace every admin/secret placeholder, then run:

```bash
docker compose --env-file .env up -d --wait --wait-timeout 300
curl --fail http://127.0.0.1:3100/api/info
```

Configure the portal server with the same internal URL, admin username/password,
and token-exchange secret. Browser clients never receive those credentials or a
Rocket.Chat token.

```dotenv
ROCKETCHAT_URL=http://127.0.0.1:3100
ROCKETCHAT_ADMIN_USER=openmeet-portal
ROCKETCHAT_ADMIN_PASS=<same admin password>
ROCKETCHAT_CREATE_TOKEN_SECRET=<same token secret>
ROCKETCHAT_REQUEST_TIMEOUT_MS=10000
```

Stop only this service with:

```bash
docker compose --env-file .env down
```

Add `-v` only when the local messaging data should be permanently deleted.

## Production boundary

- Allocate an isolated host with at least the documented 4 GB Rocket.Chat app
  role plus 4 GB MongoDB role. Do not co-locate it with the LiveKit media
  server; media and chat compete for CPU and memory.
- Terminate HTTPS at a reverse proxy and keep MongoDB unexposed.
- Replace the single-node replica set with three MongoDB members for HA.
- Use object storage for uploads, backups for MongoDB, and a separately managed
  secret store.
- Complete native-speaker Arabic bidi, mixed Arabic/English search,
  notification, and mobile QA before accepting the pilot.
- Decide whether Rocket.Chat Starter/commercial terms fit the deployment before
  expanding beyond the <=50-person non-critical pilot.

`ROCKETCHAT_SETUP_WIZARD=completed` is an offline/air-gapped posture. It skips
Rocket.Chat Cloud registration, Marketplace apps, and cloud push notifications.
Set it to `pending` and complete registration if those capabilities are part of
the approved pilot.

Rocket.Chat's upstream API limit defaults to only 10 calls per minute for each
request IP and route. Because every portal request originates from the portal
server and performs fresh joined-room authorization checks, that default is too
small even for two simultaneously active employees. The compose stack keeps the
Rocket.Chat limiter enabled and sets its per-route budget to 300 calls/minute by
default through `ROCKETCHAT_API_RATE_LIMIT_CALLS`. The portal still enforces its
own PostgreSQL-backed limits of 180 reads and 30 writes per minute for each
employee. Tune the upstream budget from observed pilot traffic; do not disable
either layer.
