---
title: Requirements and sizing
description: The server, network and domain OpenMeet needs, and how big to make the VM.
order: 3
---

OpenMeet runs as several services: the web app, a background worker, PostgreSQL, Rocket.Chat with MongoDB, a LiveKit media server and S3-compatible storage. The fastest complete deployment is one Linux VM running the bundled Docker Compose stack.

## Server

| Team | VM |
| --- | --- |
| Small team | 2 vCPUs and 4 GB RAM |
| About 50 people in calls at once | 4 vCPUs and 8 GB RAM |

- Ubuntu 24.04 or Debian 12.
- Docker Engine with Compose v2.24 or newer. The installer checks this.
- Server-side call recording, if you turn it on, needs about 2 to 4 more CPU cores for each recording in progress. See [Recording](/docs/self-hosting/recording/).
- One LiveKit node handles a few hundred participants. Several LiveKit nodes need Redis and are out of scope for the bundled compose file.

## Domain

A domain name with an A record (and AAAA, if you use IPv6) pointing at the VM. Caddy gets a certificate for it automatically.

## Ports

Open these inbound ports in the VM's firewall or security group:

| Port | Protocol | Used by |
| --- | --- | --- |
| 80 | TCP | Certificate issuance and redirect to HTTPS |
| 443 | TCP and UDP | Web app, LiveKit signalling (`/livekit`), HTTP/3 |
| 7881 | TCP | LiveKit media over TCP, for networks that block UDP |
| 7882 | UDP | LiveKit media (one muxed port) |
| 3478 | UDP | Optional embedded TURN (`LIVEKIT_TURN_ENABLED=true`) |

[Networking](/docs/self-hosting/networking/) explains how LiveKit finds its public address and what to do on networks that block UDP.

## Images

| Image | Size (linux/arm64) |
| --- | --- |
| `ghcr.io/kastarter/openmeet-web` | About 1.6 GB on disk, 420 MB compressed. Includes LibreOffice and ffmpeg. |
| `ghcr.io/kastarter/openmeet-worker` | About 2.0 GB on disk, 380 MB compressed. |

Both are built for `linux/amd64` and `linux/arm64`. Image builds install `xlsx` (SheetJS) from `cdn.sheetjs.com`, so a host that builds images itself must reach that domain.

## Optional services

| Feature | Needs |
| --- | --- |
| AI notes, OpenMeet AI, Meeting AI | An LLM: Amazon Bedrock or any OpenAI-compatible server |
| Live captions and translation | A speech provider: HUMAIN Voice, AWS, or an OpenAI-compatible Whisper server |
| Invite email | An SMTP server |
| Microsoft sign-in | A Microsoft Entra ID app registration |

## Platforms without UDP

Render, Railway, Heroku, Vercel, Cloud Run and similar platforms route only HTTP(S), so they cannot run LiveKit media. [Render and other platforms](/docs/self-hosting/render/) covers what runs there and what you pair it with.
