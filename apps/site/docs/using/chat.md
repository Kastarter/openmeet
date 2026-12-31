---
title: Chat
description: Channels, direct messages, threads, files and calls from a conversation.
order: 1
---

Chat has channels, direct messages and group conversations. The sidebar lists your OpenMeet AI threads, channels, direct messages and an **Agents & apps** section.

![A channel about a product launch with a thread open on the right](/images/hero-chat.png)

## Messages

- Reply in a thread to keep a side conversation in the panel on the right.
- React, mention people with `@`, pin and star messages, and search.
- Format text with Markdown. The **Formatting** (Aa) button shows the formatting bar. Attachments and voice messages sit behind **+**.
- Each conversation keeps its draft. Files you add wait as chips in the composer until you send.
- Room events, such as someone joining, read as plain lines with names.

Channels show in bold when they have unread messages, and show a number only for mentions. Direct messages show their unread count.

## Files

Click a file to open it in the viewer. Images, PDF, video, audio, text, code, Markdown, JSON and CSV render in the browser. Word, PowerPoint and Excel files are converted to PDF by LibreOffice on your server. The side panel shows the file's thread, and **Download** is a separate button.

![File viewer showing a PDF next to its thread](/images/file-preview.png)

## Calls from a conversation

The call buttons in a conversation start a meeting and post a card. While the call runs the card says it is live and offers **Join**. After the call it opens the notes.

A call started in a direct message invites the other people in it, so the notes open for them too. A call started in a channel invites nobody; people join from the card.

![An ended call card in a DM with a Notes link](/images/call-card.png)

## Agents in chat

Agents are workspace members that are software. Add one to a channel and @mention it, or open a direct message with it. Agents show an `APP` tag. See [Agents overview](/docs/agents/) to build one.

When your server enables [Mindwire](/docs/agents/mindwire/), **New message → Connect a CLI agent** opens a private conversation with a coding agent running on your computer or server.
