---
title: Hosted LiveKit
description: Run calls on a managed LiveKit through a token endpoint instead of the bundled server, and what changes.
order: 7
---

Calls can run on a managed LiveKit that hands out join tokens from an HTTP endpoint, instead of the bundled server. Set these in `.env` and run `docker compose up -d`:

```dotenv title=".env"
LIVEKIT_TOKEN_PROVIDER=token-endpoint
LIVEKIT_ENDPOINT_URL=wss://...          # LiveKit URL clients connect to
LIVEKIT_ENDPOINT_TOKEN_URL=https://...  # POST endpoint that mints join tokens
LIVEKIT_ENDPOINT_KEY=...
LIVEKIT_ENDPOINT_SECRET=...
```

The app sends `Authorization: Bearer KEY:SECRET` and a JSON body with `identity`, `roomName`, `participantName` and `attributes`, and expects `{ token, url }` back.

To let hosts add a voice agent from the provider as a test participant, also set `LIVEKIT_ENDPOINT_TEST_AGENT_NAME` to the agent name the endpoint dispatches (and optionally `LIVEKIT_ENDPOINT_TEST_AGENT_VOICE`). Adding or removing it moves the call to a fresh room. Leave it empty to hide the option.

OpenMeet still runs every access check (waiting room, guest scope, ended meetings) and then asks the endpoint for the join token. Rooms are named `om-<HMAC(slug, secret)>` with `LIVEKIT_ROOM_NAME_SECRET`, or `BETTER_AUTH_SECRET` when that is unset, so they cannot be guessed on the shared server. The bundled `livekit` service then sits idle.

## What changes

The endpoint gives no room admin and there is no server API, so:

- Host mute, mute all and remove are hidden. Raise hand works as a data message plus server state.
- "End meeting for all" is a host message that clients act on after the meeting status confirms it.
- Who is in a call comes from client pings held in the web process's memory. One web process, as in the bundled compose stack, is correct. Behind several processes each sees only its own pings, which affects in-call chat access, waiting-room re-admission and the meeting agent.
- Webinar attendees are kept from publishing by the client only, because the endpoint always grants publish. A modified client could still publish into the webinar room.
- A join token is valid for 6 hours and cannot be revoked. Someone removed, or whose meeting ended, could reconnect to that room until it expires. Nobody else gets a token for it.
- Recording uses the host's browser.
