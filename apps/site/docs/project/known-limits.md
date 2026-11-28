---
title: Known limits
description: What OpenMeet does not do yet, so you can decide before you install.
order: 4
---

## Calls

- Not built yet on LiveKit: breakout rooms, co-hosts, background blur and virtual backgrounds.
- Removing someone from a call does not ban them. They can rejoin with the link.
- Most of the call screen is English only, even when the Language setting is Arabic.

## Captions, notes and recording

- Live captions need a speech provider (`SPEECH_PROVIDER`) and the `captions` compose profile. They are off after a plain install.
- Captions and translation cover English and Arabic only.
- In-call recordings get no transcript of their own. Notes come from live captions, so a call without captions gets no AI notes.
- Server-side recording and live captions join calls from inside Docker and reach LiveKit on the public address, so they need hairpin NAT on the host. Test one call on the real server.
- One meeting agent process serves every call; it is not sharded.

## Guests

- Link guests (people without an account in your organization) get no Meeting AI and cannot ask `@agent`.

## Agents

- Connecting an AI client over MCP, and the tokens of external agents, need a Microsoft sign-in for the person they act for, or an access-code sign-in when `OPENMEET_AGENTS_ACCESS_CODE=1` (the installer's default). The access code proves only that someone knows the shared code, so anyone with it can act as any member, in the browser and through agents alike; changing the code ends every agent token approved through it.
- MCP servers added to a no-code agent support no auth, bearer tokens and OAuth client credentials, not the interactive OAuth sign-in flow.
- Knowledge files are matched by keywords, not embeddings.
- Behind several web processes, an agent's streaming edits are limited per process, so it can see up to two writes a second per process.

## Desktop app

- Builds are unsigned unless you add signing keys to the release workflow, and there is no auto-update by default.

## Deployment

- Platforms without inbound UDP cannot run LiveKit media. See [Render and other platforms](/docs/self-hosting/render/).
- The bundled stack runs one LiveKit node.
- On a [hosted LiveKit](/docs/self-hosting/hosted-livekit/), host mute and remove are hidden, and call presence is held in one web process's memory.

The [roadmap](https://github.com/Kastarter/openmeet#roadmap) lists what is planned. Open an issue before you start on one of these, so work is not duplicated.
