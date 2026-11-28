---
title: OpenMeet documentation
navTitle: Introduction
description: Install OpenMeet on your own server, learn the app, and connect your own agents.
order: 1
prompt: true
---

OpenMeet is a self-hosted replacement for Slack or Teams. It puts channels and direct messages, video calls, a shared canvas for every meeting, a calendar and AI notes in one app that runs on your own server.

<!-- cards -->
- [Quick start](/docs/quick-start/): Install the whole stack on a Linux VM with one command.
- [Connect a coding agent](/docs/agents/connect-a-coding-agent/): Add OpenMeet to Claude Code, Cursor, Codex, VS Code or Claude Desktop, or have one build an agent for you.
- [Create your first agent](/docs/agents/create-your-first-agent/): Connect a bot that people @mention in chat, in about fifteen minutes.
- [Using OpenMeet](/docs/using/chat/): Chat, calls, Spaces, calendar, notes and OpenMeet AI.
- [Self-hosting](/docs/self-hosting/install/): Ports, configuration, captions, recording, upgrades and backups.
- [Known limits](/docs/project/known-limits/): What is not built yet, before you commit.

## What you get

- **One app.** Chat, calls, Spaces, calendar and notes link to each other. A call started in a DM posts a card that turns into a link to the notes when it ends.
- **Your server.** Messages, recordings, transcripts and files stay in your PostgreSQL database and S3-compatible storage.
- **Any model.** Every AI call goes through one interface: Amazon Bedrock or any OpenAI-compatible server, including models you run yourself.
- **Open to agents.** Connect your own agent over signed webhooks, build one without code, or use OpenMeet as an MCP server.
- **AGPL-3.0.** No seat limits and no paid tier.

## How it fits together

OpenMeet is built on open parts. [Rocket.Chat](https://www.rocket.chat) stores messages, [LiveKit](https://livekit.io) carries audio and video, and a Next.js web app ties them together with its own access checks, API and AI features. The [architecture page](/docs/project/architecture/) shows every service.

## Where to start

| You want to | Read |
| --- | --- |
| Try OpenMeet on a server | [Quick start](/docs/quick-start/), then [First admin steps](/docs/first-admin-steps/) |
| Plan a production install | [Requirements and sizing](/docs/requirements/) and [Install](/docs/self-hosting/install/) |
| Build a bot or integration | [Agents overview](/docs/agents/) |
| Use OpenMeet from Claude Code, Cursor or Claude Desktop | [Connect a coding agent](/docs/agents/connect-a-coding-agent/) |
| Have a coding agent build an OpenMeet agent | **Copy prompt for a coding agent** at the top of this page |
| Work on OpenMeet itself | [Contributing](/docs/project/contributing/) |
| Know what is missing before you commit | [Known limits](/docs/project/known-limits/) |
