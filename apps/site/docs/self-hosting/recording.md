---
title: Recording
description: Browser recording by default, server-side recording with LiveKit Egress, and the switches that turn recording off.
order: 5
---

Hosts can record calls, and the file plays from the meeting notes. There are two ways a recording is made.

| | Browser (default) | LiveKit Egress |
| --- | --- | --- |
| Who records | The host's browser | The server |
| Host keeps the tab open | Yes | No |
| Extra services | None | `egress` and `redis` |
| CPU | On the host's computer | About 2 to 4 cores on the server per recording |

## Browser recording

Out of the box the host's browser records the call and uploads it every two seconds. Nothing extra runs on the server. The upload is joined into one file when the host stops, leaves, or after 90 seconds without new parts.

## Server-side recording with Egress

Turn it on with the installer:

```bash
bash scripts/install.sh --with-recording      # or: --set LIVEKIT_EGRESS_ENABLED=true
```

This sets `LIVEKIT_EGRESS_ENABLED=true` and `LIVEKIT_REDIS_ADDRESS=redis:6379`, and adds `recording` to `COMPOSE_PROFILES`, which starts the `egress` and `redis` services and restarts LiveKit with Redis. To set it up by hand, put those three values in `.env` and run `docker compose up -d`.

- Test Egress on the real Linux server with one short recording. It joins calls from inside the Docker network but reaches LiveKit media on the server's public IP, so the server must be able to reach its own public IP (hairpin NAT). Some cloud hosts do not route that, for example AWS Elastic IPs.
- Each recording in progress needs about 2 to 4 CPU cores.
- `LIVEKIT_EGRESS_LAYOUT` picks the layout: `speaker` (default), `grid` or `single-speaker`.

To turn it off again:

```bash
bash scripts/install.sh --set LIVEKIT_EGRESS_ENABLED=false   # stops egress and redis
```

Installs from before Egress became opt-in started it by default. Run the installer once with `--with-recording` to keep it, or do nothing to switch to browser recording.

## RECORDING_MODE

| Value | Behavior |
| --- | --- |
| `auto` (default) | Egress when `LIVEKIT_EGRESS_ENABLED=true`, otherwise the browser. A stack without Egress never tries to reach it. |
| `egress` | Always Egress |
| `browser` | Always the browser |
| `off` | Recording is hidden for the whole server |

On a [hosted LiveKit](/docs/self-hosting/hosted-livekit/), recordings are made in the host's browser.

`RECORDING_MAX_MINUTES` (default 240) caps a recording. Longer ones stop and are saved.

## Who may record

- `RECORDING_MODE=off` hides recording for the whole server.
- Organization admins can turn recording off for their organization with **Allow recording** on the Admin page. The record control disappears for everyone, starting a recording is refused, and recordings in progress are stopped and saved. Saved recordings stay playable. The change is written to the admin audit log.

## Limits

In-call recordings get no transcript of their own. Notes come from [live captions](/docs/self-hosting/live-captions/), so a call without captions gets no AI notes.
