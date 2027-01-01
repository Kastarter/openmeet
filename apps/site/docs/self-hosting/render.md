---
title: Render and other platforms
navTitle: Render and other platforms
description: Which platforms can run OpenMeet, the Render Blueprint, and why most one-click platforms cannot run the whole stack.
order: 8
---

| Platform | Full stack | How |
| --- | --- | --- |
| Any Linux VM (DigitalOcean, Hetzner, AWS EC2, Azure, GCP, on-premises) | Yes | The [installer](/docs/self-hosting/install/), or `deploy/cloud-init.yaml` as user data |
| Render | No: web, worker, Postgres and Rocket.Chat | `render.yaml` Blueprint, plus LiveKit Cloud and MongoDB Atlas |
| Railway, Fly.io, Heroku, Vercel, DigitalOcean App Platform, Google Cloud Run | No | Not provided |
| Kubernetes | Possible | Not provided yet. LiveKit's Helm chart plus the two images. |

## Why most platforms cannot run everything

- LiveKit media needs inbound UDP, or at least raw TCP on a fixed port. Render, Railway, Heroku, Vercel, Cloud Run and App Platform route only HTTP(S), or TCP through a proxy without UDP. Fly.io supports UDP but not on the shared IPv4 address LiveKit needs for WebRTC without extra work.
- Rocket.Chat needs MongoDB with a replica set. None of these platforms offer a managed MongoDB; MongoDB Atlas works from any of them.
- The worker is a long-running process, not an HTTP service. Vercel and Cloud Run cannot host it.

## Render

The blueprint starts in single-workspace mode. To enable [shared teams](/docs/self-hosting/teams/), configure sign-in in the shared environment group, drain the old instances and run the worker's pre-deploy command before starting the new web service. Coordinate the first activation manually across services.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Kastarter/openmeet)

`render.yaml` creates `openmeet-web` (from the prebuilt image, health check on `/api/health`), `openmeet-worker` (runs migrations as its pre-deploy command), `openmeet-chat` (Rocket.Chat as a private service with a disk) and a Postgres database. Render asks for:

| Value | Where it comes from |
| --- | --- |
| `OPENMEET_PORTAL_URL`, `BETTER_AUTH_URL` | The web service URL |
| `LIVEKIT_URL`, `NEXT_PUBLIC_LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | A LiveKit Cloud project, or your own LiveKit server |
| `MONGO_URL` | A MongoDB Atlas connection string with a database name, for Rocket.Chat |
| `ROCKETCHAT_URL` | The internal address of `openmeet-chat`, shown on its service page, for example `http://openmeet-chat:3000` |

Trade-offs: paid plans are needed (workers and pre-deploy commands are not on the free tier), media traffic goes through LiveKit Cloud and is billed there, and chat data lives in Atlas. The worker reaches the web app through its public URL.

## Railway

Railway has no UDP, and one-click Railway templates are published from the Railway dashboard rather than from files in the repository. You can deploy the web and worker images as two services with a Railway Postgres, using LiveKit Cloud and an external Rocket.Chat, with the same values as Render. No button is provided until a maintained template exists.
