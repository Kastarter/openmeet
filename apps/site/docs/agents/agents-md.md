---
title: Give your coding agent the guide
navTitle: agents.md for coding agents
description: One Markdown file that tells Claude Code, Codex, Cursor or any coding agent how to connect to OpenMeet or build an OpenMeet agent.
order: 1.5
prompt: false
---

[`https://openmeet.io/agents.md`](https://openmeet.io/agents.md) is a single Markdown file written for coding agents. It covers which interface to use (MCP, REST, webhooks or a no-code agent), how to authenticate, step-by-step recipes with a working TypeScript webhook agent, every scope and tool, error codes, limits, what is not supported yet, and rules the agent should follow, such as never logging tokens.

The tool list, scopes and limits in it are generated from OpenMeet's source when this site is built, so they match the code.

## Copy a prompt

Paste one of these into Claude Code, Codex, Cursor, Copilot or any coding agent, and fill in the bracketed parts. The agent reads the guide and asks you for anything it still needs, such as your server URL.

Build an agent that lives in chat:

```text
Read https://openmeet.io/agents.md and then help me build an OpenMeet agent
in TypeScript that [describe what it should do when someone @mentions it].
My OpenMeet server is https://[your-openmeet-server].
```

Connect this coding agent to OpenMeet:

```text
Read https://openmeet.io/agents.md and then connect yourself to my OpenMeet
server at https://[your-openmeet-server] over MCP, and show me my upcoming meetings.
```

Script OpenMeet over REST:

```text
Read https://openmeet.io/agents.md and then help me write a script that uses
a personal access token to [describe the task, for example: post our deploy
notes to #releases]. My OpenMeet server is https://[your-openmeet-server].
```

## What your agent will do

1. Ask for your server URL and check it with `GET /api/health`.
2. Pick MCP, REST or a webhook agent for the task.
3. Ask you to create credentials in OpenMeet (**Settings > Agent connections** for MCP and personal tokens, **Agents & apps > Connect your agent** for a webhook agent) and read them from the environment, never from code.
4. Show you a dry run before any write, and wait for your yes.

## Where the guide is listed

- [`/agents.md`](https://openmeet.io/agents.md): the guide, served as plain Markdown.
- [`/llms.txt`](https://openmeet.io/llms.txt): an index of the site for language models, which points to the guide and to the Markdown of every docs page.

Every docs page is also available as Markdown: add `.md` to its address. For the full detail behind the guide, see [Connect a coding agent](/docs/agents/connect-a-coding-agent/), [Webhook events and signatures](/docs/agents/webhooks/), [Agent API](/docs/agents/api/) and the [tools reference](/docs/agents/tools/).
