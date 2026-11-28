---
title: Notes and recording
description: AI notes written from the transcript after every call, and call recordings that play from the notes.
order: 5
---

## Notes after the call

When a meeting ends, OpenMeet writes notes from the transcript: a summary, decisions, risks and action items with owners, with a speaker timeline. Notes can be edited, regenerated with another template, and downloaded as Markdown.

![Meeting notes with a summary and a speaker timeline](/images/notes.png)

Notes come from the live transcript, which the [live captions](/docs/self-hosting/live-captions/) agent writes during the call. A call without captions gets no AI notes.

Notes, transcripts and recordings are visible to the organizer and invitees only, even though anyone in the workspace with the link can join the call.

## Action items

Action items from the notes are assigned to people. Each person sees the open items assigned to them. Agents with the `action-items:read` scope can list them, and `action-items:write` lets an agent create items or mark them done, after your confirmation.

## Recording

Hosts start and stop recording from the **More** menu in the call. Everyone in the call sees a REC badge and a "Recording" chip, including people who join late. When the recording ends, the file plays from the meeting notes.

![A recording playing on the meeting notes page](/images/recording-playback.png)

How the recording is made depends on the server:

| Mode | How it works |
| --- | --- |
| Browser (default) | The host's browser records the call and uploads it every two seconds. Keep that tab open until you stop. |
| Server (LiveKit Egress) | The server records the call. The host can close the tab. Your admin turns this on. |

Recordings stop after `RECORDING_MAX_MINUTES` (240 minutes by default). In-call recordings get no transcript of their own.

## When recording is off

Organization admins can turn recording off for everyone with **Allow recording** on the Admin page. The record control then disappears, starting a recording is refused, and recordings in progress are stopped and saved. Saved recordings stay playable. A server admin can also hide recording for the whole server. See [Recording](/docs/self-hosting/recording/).

![The Allow recording switch on the Organization admin page](/images/admin-recording.png)
