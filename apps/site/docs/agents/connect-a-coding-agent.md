---
title: Connect a coding agent
description: Add OpenMeet to Claude Code, Cursor, Codex, VS Code, Claude Desktop or any MCP client, or have one build an OpenMeet agent for you.
order: 2
---

There are two things a coding agent can do with OpenMeet:

- **Use OpenMeet as a tool.** Connect it to OpenMeet's MCP server and it can read your meetings, notes, calendar and messages, and act for you after a dry run and your confirmation. This page shows the setup for each client.
- **Build an OpenMeet agent.** Choose **Copy prompt for a coding agent** at the top of this page, paste it into your coding agent and describe what the agent should do. The prompt links every doc it needs. See [Have it build an agent](#have-it-build-an-agent).

## Before you start

You need three things:

- **The server URL.** OpenMeet's MCP endpoint is `https://<your-server>/api/mcp`. **Settings > Agent connections** in OpenMeet shows the exact URL for your server.
- **A Microsoft sign-in.** Connecting an AI client delegates your access to it, which needs a verified Microsoft sign-in to OpenMeet. Members who signed in only with the team access code get "Connect a verified OpenMeet Microsoft account before delegating an agent."
- **A client that can open a browser.** Sign-in is OAuth: the client opens an OpenMeet page in your browser, you approve, and the client keeps the token. There is no token to paste.

In the examples, replace `meet.example.com` with your server.

## Claude Code

```bash
claude mcp add --transport http openmeet https://meet.example.com/api/mcp
```

**Sign in:** start `claude`, run `/mcp`, pick `openmeet` and choose to authenticate. Your browser opens OpenMeet's **Authorize agent** page. Check the permissions, tick the box and choose **Allow Access**.

**Check:** `/mcp` shows `openmeet` as connected. Ask "List my upcoming OpenMeet meetings"; Claude Code calls `list_meetings`.

Add `--scope user` to the command to use the server in every project, or `--scope project` to share it with your team through `.mcp.json`.

## Cursor

Add the server to `~/.cursor/mcp.json` (every project) or `.cursor/mcp.json` (one project):

```json title="mcp.json"
{
  "mcpServers": {
    "openmeet": { "url": "https://meet.example.com/api/mcp" }
  }
}
```

**Sign in:** open **Cursor Settings > MCP**. Cursor shows that `openmeet` needs sign-in; choose it and approve on OpenMeet's **Authorize agent** page.

**Check:** the server shows a green dot and its tools. In Agent mode, ask "What are my open action items in OpenMeet?"; Cursor calls `list_action_items`.

> [!NOTE]
> OpenMeet accepts OAuth redirect addresses that use `https`, or `http` on `localhost` and loopback addresses. If sign-in fails with "Redirect URIs must use HTTPS, except for localhost and loopback clients", your client registered an app-specific redirect address. Use the [`mcp-remote` bridge](#any-other-mcp-client) instead, which signs in through `localhost`.

## Codex CLI

Add the server to `~/.codex/config.toml`:

```toml title="~/.codex/config.toml"
[mcp_servers.openmeet]
url = "https://meet.example.com/api/mcp"
```

**Sign in:**

```bash
codex mcp login openmeet
```

Your browser opens OpenMeet's **Authorize agent** page. Approve it.

**Check:** `codex mcp list` shows `openmeet`. In a Codex session, ask "Search my OpenMeet meeting notes for the launch date"; Codex calls `search_meeting_notes`.

If your Codex version cannot connect to remote HTTP servers, add OpenMeet through the bridge instead:

```bash
codex mcp add openmeet -- npx -y mcp-remote https://meet.example.com/api/mcp
```

## VS Code and GitHub Copilot

Add `.vscode/mcp.json` to your project:

```json title=".vscode/mcp.json"
{
  "servers": {
    "openmeet": {
      "type": "http",
      "url": "https://meet.example.com/api/mcp"
    }
  }
}
```

**Sign in:** VS Code shows **Start** above the server in `mcp.json`. Start it; VS Code asks to sign in and opens OpenMeet's **Authorize agent** page.

**Check:** run **MCP: List Servers** from the Command Palette and confirm `openmeet` is running. In Copilot Chat's agent mode, the tools button lists the OpenMeet tools.

## Claude Desktop

Add the server to `claude_desktop_config.json` (**Settings > Developer > Edit Config**). Claude Desktop reaches it through the `mcp-remote` bridge, which needs Node.js:

```json title="claude_desktop_config.json"
{
  "mcpServers": {
    "openmeet": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://meet.example.com/api/mcp"]
    }
  }
}
```

**Sign in:** restart Claude Desktop. `mcp-remote` opens OpenMeet's **Authorize agent** page in your browser. Approve it.

**Check:** the tools menu in a new chat lists `openmeet`. Ask "Who is free tomorrow afternoon?"; Claude calls `get_availability`.

## Any other MCP client

| Setting | Value |
| --- | --- |
| URL | `https://meet.example.com/api/mcp` |
| Transport | Streamable HTTP |
| Auth | OAuth 2.1 authorization code with PKCE (`S256`) and dynamic client registration |
| Protected resource metadata | `/.well-known/oauth-protected-resource` |
| Authorization server metadata | `/.well-known/oauth-authorization-server` |

A client that supports remote servers with OAuth finds everything from the URL: an unauthenticated request returns `401` with a `WWW-Authenticate` header that points at the metadata. A client that runs only local (stdio) servers can use the bridge:

```bash
npx -y mcp-remote https://meet.example.com/api/mcp
```

To check the server from a terminal:

```bash
curl -si https://meet.example.com/.well-known/oauth-protected-resource | head -1
# HTTP/2 200
```

## What the client can do

The client gets the scopes you approve on the consent screen. If it asks for none, it gets the read scopes and `offline_access`, so it can read but not write. Write tools always run as a dry run first and need a confirmation token and an idempotency key, so the client shows you what it is about to do before it does it. Every call is in your audit log.

To disconnect a client, open **Settings > Agent connections** and revoke it under **Authorized apps**. Its tokens stop working at once.

[MCP server](/docs/agents/mcp/) has the protocol details, and [Scopes and approvals](/docs/agents/scopes/) lists what each scope allows.

## Have it build an agent

Choose **Copy prompt for a coding agent** at the top of this page (it is on every page under Build agents and on the docs home). The prompt looks like this:

```text
Build me an OpenMeet agent that [describe what it should do].

OpenMeet is a self-hosted chat and meetings app. My server is https://[your-openmeet-server].
An external OpenMeet agent is a small web service: OpenMeet POSTs signed JSON events
to it when someone @mentions it or messages it, and it replies through OpenMeet's REST API.

Read these docs (Markdown) before you write code:
- Tutorial with a complete working example: https://openmeet.io/docs/agents/create-your-first-agent.md
- Webhook events, headers and the signature check: https://openmeet.io/docs/agents/webhooks.md
- Agent API: tokens, replying, streaming, limits and errors: https://openmeet.io/docs/agents/api.md
- Tools reference with every argument: https://openmeet.io/docs/agents/tools.md
- Scopes and approvals: https://openmeet.io/docs/agents/scopes.md
- Starter code in Node and Python: https://github.com/Kastarter/openmeet/tree/main/examples/agents
...
```

Fill in the two bracketed parts and paste it into Claude Code, Cursor, Codex or Copilot. Every docs page is also available as Markdown: add `.md` to its address, or use **View Markdown**.
