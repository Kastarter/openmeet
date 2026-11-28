---
title: Networking
description: How LiveKit finds its public address, the media ports, TURN, and networks that block UDP.
order: 3
---

Caddy serves the web app on 443 and proxies LiveKit signalling on `/livekit`, so browsers need only HTTPS for signalling. Audio and video go straight to LiveKit on its media ports.

## Media ports

| Port | Protocol | Purpose |
| --- | --- | --- |
| 7882 | UDP | Media, on one muxed port |
| 7881 | TCP | Media fallback for networks that block UDP |
| 3478 | UDP | Optional embedded TURN (`LIVEKIT_TURN_ENABLED=true`) |

Media uses one UDP port instead of a range of 10,000, so Docker does not need host networking. Host and container media ports must match; change them together with `LIVEKIT_UDP_PORT`, `LIVEKIT_TCP_PORT` and `LIVEKIT_TURN_PORT`.

## Public address

LiveKit finds the VM's public IP with STUN (`LIVEKIT_USE_EXTERNAL_IP=true`). Behind 1:1 NAT, as on AWS, GCP and Azure, this works as long as 7881/tcp and 7882/udp are open in the security group. Set `LIVEKIT_NODE_IP` to pin the address.

## Strict networks

- Clients on networks that block UDP fall back to 7881/tcp.
- For networks that only allow port 443, run LiveKit's TURN/TLS on a second domain (for example `turn.example.com`) with its own certificate and port 443 on a second IP, or use LiveKit Cloud. TURN/TLS is not set up by default because it cannot share port 443 with Caddy on one IP.

## Services that join calls from inside Docker

The meeting agent (captions) and Egress (server-side recording) join calls from inside the Docker network but reach LiveKit media on the server's advertised public IP. The server must be able to reach its own public IP (hairpin NAT). Some cloud hosts do not route that, for example AWS Elastic IPs. Test one call with captions, and one short recording, on the real server.

## Scaling

One LiveKit node handles a few hundred participants. Several nodes need Redis and are out of scope for the bundled compose file. The LiveKit server must run with `room.auto_create: false`; OpenMeet creates rooms itself after its access checks.

## Non-standard HTTPS port

With `--https-port` other than 443, the installer also writes `OPENMEET_PUBLIC_URL`, `OPENMEET_LIVEKIT_PUBLIC_URL` and `OPENMEET_COLLAB_PUBLIC_URL` so links, LiveKit and the Spaces collab server use the right port.
