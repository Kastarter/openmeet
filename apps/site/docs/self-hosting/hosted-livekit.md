---
title: Hosted LiveKit
description: Run calls on HUMAIN's managed LiveKit through its token endpoint instead of the bundled server, and what changes.
order: 7
---

Calls can run on HUMAIN's managed LiveKit instead of the bundled server. Set these in `.env` and run `docker compose up -d`:

```dotenv title=".env"
LIVEKIT_TOKEN_PROVIDER=humain-endpoint
HUMAIN_VOICE_AGENT_URL=wss://...          # from HUMAIN
HUMAIN_VOICE_AGENT_TOKEN_URL=https://...  # from HUMAIN
HUMAIN_VOICE_AGENT_KEY=...
HUMAIN_VOICE_AGENT_SECRET=...
```

OpenMeet still runs every access check (waiting room, guest scope, ended meetings) and then asks the endpoint for the join token. Rooms are named `om-<HMAC(slug, secret)>` with `LIVEKIT_ROOM_NAME_SECRET`, or `BETTER_AUTH_SECRET` when that is unset, so they cannot be guessed on the shared server. The bundled `livekit` service then sits idle.

## What changes

The endpoint gives no room admin and there is no server API, so:

- Host mute, mute all and remove are hidden. Raise hand works as a data message plus server state.
- "End meeting for all" is a host message that clients act on after the meeting status confirms it.
- Who is in a call comes from client pings held in the web process's memory. One web process, as in the bundled compose stack, is correct. Behind several processes each sees only its own pings, which affects in-call chat access, waiting-room re-admission and the meeting agent.
- Webinar attendees are kept from publishing by the client only, because the endpoint always grants publish. A modified client could still publish into the webinar room.
- A join token is valid for 6 hours and cannot be revoked. Someone removed, or whose meeting ended, could reconnect to that room until it expires. Nobody else gets a token for it.
- Recording uses the host's browser.
