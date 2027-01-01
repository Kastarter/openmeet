---
title: Upgrades and backups
description: Upgrade with the installer, pin a release, and back up the data you cannot recreate.
order: 6
---

## Upgrade

For the first move to [shared teams](/docs/self-hosting/teams/), use the activation procedure. Back up the installation and stop all older servers before enabling the new database mode. Reverting the environment flag cannot undo activation.

From the install directory:

```bash
cd /opt/openmeet
bash <(curl -fsSL https://raw.githubusercontent.com/Kastarter/openmeet/main/scripts/install.sh) --upgrade
```

`--upgrade` keeps every value in `.env`, including the generated secrets, refreshes `docker-compose.yml` and `Caddyfile`, restarts Caddy when its file changed, and runs any new migrations before the app starts.

Pin a release with `--version 1.2.3`. It is stored as `OPENMEET_VERSION`.

An install made with `--build` upgrades from its checkout:

```bash
cd ~/openmeet-src && git pull
scripts/install.sh --dir /opt/openmeet --build . --upgrade
```

Passing `--version` without `--build` switches a `--build` install back to the published images.

## Check health

```bash
docker compose ps                 # health of every service
docker compose logs -f web worker # app logs
```

The web app answers `GET /api/health` with `{"service":"openmeet", ...}`.

## Back up

Back up the `.env` file and these Docker volumes:

| Volume | Holds |
| --- | --- |
| `postgres_data` | Meetings, notes, transcripts, calendar, agents, Spaces |
| `mongo_data` | Chat messages (Rocket.Chat) |
| `rocketchat_uploads` | Files sent in chat |
| `storage_data` | Recordings and other stored files |

For a logical dump of PostgreSQL:

```bash
docker compose exec postgres pg_dump -U openmeet openmeet > openmeet.sql
```

Without `.env` you lose the secrets that sign sessions and encrypt agent secrets, so keep it with the backups, somewhere safe.

## Installs from before November 28, 2026

Earlier stacks created Rocket.Chat's service account (`openmeet-bridge`, a Rocket.Chat admin) with `OPENMEET_ADMIN_EMAIL`. Whoever then signed in to OpenMeet with that email was linked to the service account. New installs give it `openmeet-bridge@openmeet.local`, and OpenMeet now refuses that link. To fix an older install, run from the install directory:

```bash
docker compose exec mongo mongosh rocketchat --quiet --eval \
  'db.users.updateOne({username: "openmeet-bridge"}, {$set: {"emails.0.address": "openmeet-bridge@openmeet.local"}})'
docker compose exec postgres psql -U openmeet openmeet -c \
  "DELETE FROM \"AiConversation\" WHERE \"userId\" IN (SELECT \"userId\" FROM \"MessagingIdentity\" WHERE \"rcUsername\" = 'openmeet-bridge')" -c \
  "DELETE FROM \"MessagingIdentity\" WHERE \"rcUsername\" = 'openmeet-bridge'"
docker compose restart web
```

That person gets their own chat account on their next visit. Their OpenMeet AI threads are dropped, because they lived in rooms of the service account. Channel messages they sent stay, shown as the service account.
