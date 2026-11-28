---
title: Live captions
description: Turn on live captions, the saved transcript and spoken English and Arabic translation in calls.
order: 4
---

Live captions are off after a plain install. When they are on, the meeting agent joins calls as "OpenMeet AI", captions each speaker, translates between English and Arabic as text and as a spoken voice, and saves the transcript with speaker names. The transcript is what AI notes are written from.

## Turn them on

Set three things in `.env`, then run `docker compose up -d`:

1. `COMPOSE_PROFILES=captions`, which starts the `meeting-agent` service. Keep any other profile, for example `captions,recording`.
2. `SPEECH_PROVIDER` and its settings, from the table below.
3. The LLM settings from [First admin steps](/docs/first-admin-steps/#turn-on-ai). Translation uses the fast model.

| `SPEECH_PROVIDER` | Service | Settings |
| --- | --- | --- |
| `humain` | HUMAIN Voice realtime recognition | `HUMAIN_STT_API_KEY`, and `HUMAIN_STT_URL` if you use another host |
| `aws` | Amazon Transcribe for recognition and Polly for the translated voice | The `AWS_*` credentials. The key needs Transcribe streaming and Polly permissions. |
| `openai-compatible` | A Whisper-style server with `/audio/transcriptions`, and `/audio/speech` for the voice | `SPEECH_OPENAI_BASE_URL`, `SPEECH_OPENAI_API_KEY` |

With `humain`, keep `SPEECH_OPENAI_BASE_URL` set if you can. When HUMAIN Voice cannot be reached, captions fall back to that server.

## How it works

- The agent watches LiveKit for rooms with people in them and joins meetings that have captions turned on, or whose organizer has AI notes on by default.
- Hosts turn captions on in the call. Only hosts can turn them off.
- Captions go to everyone in the call. Each listener can ask for translated speech in their language; the agent publishes a translated voice track per speaker and lowers the original speaker's volume for that listener.
- Final captions are saved as they arrive. When the meeting ends, the transcript is closed out and the notes are written.

## Limits

- English and Arabic only.
- One agent process serves every call. A crash drops captions in flight; saved lines survive, and the agent rejoins on its next check.
- The agent joins from inside Docker and reaches LiveKit on the public address, so it needs hairpin NAT. See [Networking](/docs/self-hosting/networking/#services-that-join-calls-from-inside-docker).
