---
title: OpenMeet AI and @agent
description: The assistant that answers from your own messages, meetings and calendar, in a private thread or in a meeting's chat.
order: 6
---

OpenMeet AI is the assistant built into OpenMeet. It runs on the LLM your admin configured and reads only what the person asking can see.

## Ask from Home

Type a question on Home and the answer opens as a thread in Chat, under OpenMeet AI in the sidebar. Each thread is named after its first exchange, and you can rename it.

OpenMeet AI can:

- Search your messages, meetings, notes and calendar.
- Tell you what you missed: recent activity, mentions and unread conversations.
- Look things up on the web, when web research is on.
- Draft replies and follow-ups, and find meeting times.

It asks before it sends anything. Actions such as posting a message come back as a card you confirm.

![An OpenMeet AI thread answering from chat and meeting notes](/images/openmeet-ai.png)

## Ask in a meeting's chat

In a meeting's chat, start a message with `/agent` or mention `@agent`. This works in the call and in Chat, because both show the same room.

- Everyone sees it working, and the answer streams in.
- Files it writes appear as cards you can preview, download or open in the Space.
- It answers only from what everyone in that chat may see. Notes, action items and meeting files are used only when every member of the chat is the organizer or an invitee.
- The person who asked can stop it.
- Link guests cannot ask `@agent`.

![OpenMeet AI answering @agent in the in-call chat with a Word document card](/images/meeting-agent.png)

## Meeting AI

Meeting AI is a private panel in the call. It is covered in [Meetings and calls](/docs/using/meetings/#meeting-ai).

## Voice

- **Dictation.** The microphone button in a message or prompt box records up to two minutes, turns it into text through the server's speech provider, and puts the text at the cursor. It never sends on its own.
- **Talk to OpenMeet AI.** When your admin sets up a voice provider (`VOICE_PROVIDER`), AI chats offer a spoken conversation. The voice agent has no access to OpenMeet data, and voice sessions are not saved.

## Your own agents

OpenMeet AI is built in. To add your own assistants, see [Agents overview](/docs/agents/).
