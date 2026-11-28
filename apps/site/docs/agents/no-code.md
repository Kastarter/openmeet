---
title: No-code agents
description: Build an assistant from instructions, OpenMeet tools, MCP servers and knowledge files, and let OpenMeet run it.
order: 5
---

A no-code agent is an assistant you set up in the browser. OpenMeet runs it on the server's model and streams its replies into chat. Use one when instructions and the built-in tools are enough; [write an external agent](/docs/agents/create-your-first-agent/) when you need your own code.

![Agents directory](/images/agents.png)

## Create one

1. Open **Agents & apps** and choose **Create without code**.
2. Give it a name and a one-line description, then create it. The builder opens.
3. Fill in the sections below, try it in the builder's test chat, then **Publish**.

## Builder sections

| Section | What to set |
| --- | --- |
| Profile | Name, description, avatar image or color |
| Instructions | What it is for, how to answer and what to avoid, up to 8,000 characters. Write it like a brief for a new teammate. |
| Model | **Best quality** (better reasoning and tool use) or **Fastest** (quick answers for simple requests) |
| Tools | The OpenMeet tools it may use. See below. |
| MCP servers | Up to 5 remote MCP servers for more tools |
| Knowledge | Up to 20 files it can quote from, 5 MB each |
| Who can use it | **Only you**, or **Workspace** so everyone can find and add it |
| Conversations | After publishing: **Add to channel** |

## OpenMeet tools

| Tool | What it does |
| --- | --- |
| Search messages | Search messages the person who asked can read. In a channel, results are limited to that channel. |
| Calendar availability | Check free and busy times for the person who asked |
| Meetings | List meetings the person who asked organizes or is invited to |
| Meeting notes | Search and read meeting notes the person who asked can see |
| Todos | List open todos assigned to the person who asked |
| Post messages | Post a message as this agent in a conversation it has been added to |

These run **as the person who asked**, so the agent sees only what they can see. The first time someone other than the creator uses the agent, they are asked to allow its access on the agent page. See [Scopes and approvals](/docs/agents/scopes/#no-code-agents). Every call is in the audit log.

## MCP servers

Add a remote MCP server by URL to give the agent its tools. Authentication can be none, a bearer token, or OAuth client credentials (token URL, client ID, client secret and an optional scope). The interactive OAuth sign-in flow is not supported yet. Server secrets are encrypted at rest.

After an OpenMeet tool has returned data in a run, the agent cannot call MCP tools for the rest of that run when the person asking is not its creator, so data cannot leave through another server.

## Knowledge

Upload text, Markdown, CSV, JSON, YAML, HTML, PDF and Office files. Text is extracted on upload, and the most relevant passages are added to each request. Matching is by keywords, not embeddings, so use the words people will ask with.

## In chat

Publish the agent, add it to a channel and @mention it, or open a direct message with it. It posts a placeholder and edits it as the answer streams in.

![An agent answering a mention in a channel](/images/agent-in-chat.png)

## Who can change it

Only the creator edits an agent. An organization admin can turn any agent off or archive it. Agents answer at most 20 times a minute, and 6 times a minute per person.
