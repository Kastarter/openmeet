---
title: Test the stack locally
description: Install the production stack from a checkout into a throwaway directory on a Mac or Linux machine, without clashing with a dev setup.
order: 9
---

This builds the images from a checkout, installs into a throwaway directory under `$HOME` with its own Compose project, and moves every host port off the defaults, so it does not collide with a development setup or other apps.

```bash
git clone https://github.com/Kastarter/openmeet.git ~/openmeet-src
cd ~/openmeet-src
scripts/install.sh --dir ~/openmeet-test --project openmeet-test \
  --domain localhost --email admin@example.com --build . \
  --http-port 18080 --https-port 18443 \
  --set LIVEKIT_TCP_PORT=17881 --set LIVEKIT_UDP_PORT=17882 --set LIVEKIT_TURN_PORT=13478
```

- Open `https://localhost:18443` and accept the certificate warning (Caddy's internal CA for `localhost`). Sign in and make yourself admin as in [First admin steps](/docs/first-admin-steps/), after `cd ~/openmeet-test`.
- The first run builds the images and pulls the rest: about 5 minutes on 8 CPUs, longer on smaller machines. Give Docker at least 4 CPUs and 8 GB of memory.
- Every host port is a flag: `--http-port`, `--https-port`, and `LIVEKIT_TCP_PORT`, `LIVEKIT_UDP_PORT`, `LIVEKIT_TURN_PORT`. Nothing else is published. Pick ports that are free (`lsof -nP -i :18443`).

## Captions and recording locally

With `localhost`, LiveKit advertises `127.0.0.1`, and browsers on the same machine send media to the forwarded 17882/udp. The meeting agent and Egress join calls from inside Docker, where `127.0.0.1` is the container itself. To try captions or server-side recording, give the Docker VM its own address, for example `colima start --profile openmeet-test --network-address` (`colima list` shows it), and add `--set LIVEKIT_NODE_IP=<VM address>`.

Colima only mounts `$HOME`, so keep `--dir` under it. Starting a Colima profile switches the global Docker context; switch it back with `docker context use <previous>`, and run this test with `DOCKER_CONTEXT=colima-openmeet-test` set instead.

Try the optional parts on the same install: `--with-recording` (Egress and Redis; `--set LIVEKIT_EGRESS_ENABLED=false` removes them) and `--set COMPOSE_PROFILES=captions --set SPEECH_PROVIDER=...` (meeting agent).

## Remove it

```bash
docker compose --project-directory ~/openmeet-test down -v --remove-orphans
docker image rm openmeet-web:local openmeet-worker:local
rm -rf ~/openmeet-test
colima delete --profile openmeet-test   # only if you made a Colima VM for it
```
