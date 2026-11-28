---
title: Meetings and calls
description: Video calls on LiveKit with a waiting room, screen share, host controls, chat, captions and recording.
order: 2
---

Calls run on [LiveKit](https://livekit.io). Every meeting has a link that works for people in your workspace and for guests.

## Joining

A pre-join screen lets you pick your camera and microphone before you enter. With the waiting room on, people who are not hosts knock and wait until a host admits them. Turning the waiting room on admits everyone already in the call.

Meeting links work for guests. A guest enters a name and joins that one meeting; they cannot open other pages. Invites go out by email with a calendar file when SMTP is set.

## In the call

- Share your screen, raise your hand and send reactions.
- Open the in-call chat. It is the same room as the meeting's channel in Chat, so messages show up in both places.
- The meeting title opens **Meeting info** with the link and an invite option.
- The dock has one **More** menu with recording, settings, the waiting room (for hosts) and **Minimize call**.
- Minimize the call to keep working in Chat or the calendar. On a phone it becomes a bar at the edge of the screen.

## Hosts

The organizer is the host. Hosts can mute someone, mute everyone, remove someone and end the meeting for everyone (**Leave > End meeting for all**). Removing someone does not ban them: they can rejoin with the link.

> [!NOTE]
> On a [hosted LiveKit](/docs/self-hosting/hosted-livekit/), host mute, mute all and remove are hidden because that server gives no room admin.

## Recording

Hosts record from the **More** menu. Everyone in the call sees a REC badge, and the file plays from the meeting notes. Recording is covered in [Notes and recording](/docs/using/notes-and-recording/#recording).

![A call with the REC badge and the Recording indicator](/images/recording.png)

## Live captions and translation

With a speech provider configured, the meeting agent joins the call, captions each speaker and translates between English and Arabic, as text and as a spoken voice. The transcript is saved with speaker names and feeds the notes. Server setup is in [Live captions](/docs/self-hosting/live-captions/).

![Live captions translating Arabic speech into English](/images/meeting-captions.gif)

## Meeting AI

A private panel in the call answers questions about what has been said, cites the transcript lines it used, can search the web, and can write a file for the meeting. Each person's Meeting AI thread is private. Only the organizer and invitees have it; link guests do not.

![Meeting AI answering a question about the call](/images/meeting-ai.png)

## Not built yet

Breakout rooms, co-hosts, background blur and virtual backgrounds are not available on LiveKit yet. See [Known limits](/docs/project/known-limits/).
