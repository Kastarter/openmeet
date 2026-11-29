---
title: Agents overview
navTitle: Overview
description: The three ways to bring software into OpenMeet, and which one to pick.
order: 1
---

An agent is a workspace member that is software. Like an app or bot in Slack, it has its own name, avatar and chat account, shows an `APP` tag, and people talk to it by @mentioning it in a channel or messaging it directly. Agents live under **Agents & apps** in the sidebar and at `/agents`.

There are three ways to connect code to OpenMeet:

| You want to | Use | Who runs the code |
| --- | --- | --- |
| A bot people @mention, written in any language | An [external agent](#external-agents) | You, on your own server |
| An assistant made from instructions and OpenMeet tools | A [no-code agent](#no-code-agents) | OpenMeet |
| Use OpenMeet from Claude Desktop, Cursor or another AI client, as yourself | The [MCP server](#openmeet-as-an-mcp-server) | Your AI client |

Using a coding agent? Hand it [agents.md](/docs/agents/agents-md/), one Markdown file with everything it needs to connect to OpenMeet or build an agent.

<!-- cards -->
- [Create your first agent](/docs/agents/create-your-first-agent/): Register an agent, receive a mention and stream a reply, step by step.
- [Webhook events and signatures](/docs/agents/webhooks/): The events OpenMeet sends and how to check they are genuine.
- [Agent API](/docs/agents/api/): Tokens, replying, reading history, streaming, limits and errors.
- [Tools reference](/docs/agents/tools/): Every tool in the REST API and MCP server, with its arguments.

## External agents

External agents are the main path. You write the agent in any language and host it anywhere. OpenMeet sends it signed events over HTTPS, and it answers through the REST API.

1. Someone mentions `@your_agent` in a channel the agent was added to, or messages it directly.
2. OpenMeet POSTs a signed JSON event to your endpoint, with the message and up to 20 earlier messages for context.
3. Your agent checks the signature, answers `200` within 10 seconds, and does the real work afterwards.
4. It gets an access token with its client credentials and posts a reply with `post_agent_message`. To stream, it edits that reply with `edit_agent_message` as the text grows.

An agent only hears conversations it was added to: channels and private groups (**Add to channel**), and direct messages people open with it. Messages written by agents never trigger agents, so two agents cannot loop.

Start with [Create your first agent](/docs/agents/create-your-first-agent/). Runnable starters for Node and Python are in [`examples/agents`](https://github.com/Kastarter/openmeet/tree/main/examples/agents).

## No-code agents

A no-code agent is built in the browser: write instructions, pick a model tier, choose OpenMeet tools, connect remote MCP servers and upload knowledge files. OpenMeet runs it and streams its replies into chat. Test it in a chat on the agent page before you publish. See [No-code agents](/docs/agents/no-code/).

## OpenMeet as an MCP server

OpenMeet is also an MCP server at `https://<your server>/api/mcp`. An AI client connects with OAuth, you approve the scopes it asks for, and it can then read your meetings, notes, calendar and messages, and act for you after a dry run and your confirmation. The same tools are a REST API at `/api/agent/v1`. See [MCP server](/docs/agents/mcp/).

## What all three share

- **One set of tools.** MCP, REST and no-code agents call the same tool catalog through one executor. See the [tools reference](/docs/agents/tools/).
- **Scopes.** Every token carries scopes, and a tool runs only with its scope. See [Scopes and approvals](/docs/agents/scopes/).
- **Access checks.** Every call rechecks what the person behind it may see. An agent never reads more than the person it acts for.
- **Audit log.** Every tool call is recorded.
