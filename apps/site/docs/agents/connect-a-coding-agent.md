---
title: Connect a coding agent
description: Add OpenMeet to Claude Code, Cursor, Codex, VS Code, Claude Desktop or any MCP client, or have one build an OpenMeet agent for you.
order: 2
---

To chat directly with a CLI running on your computer, see [Chat with a CLI agent](/docs/agents/mindwire/). This page covers two other ways to use a coding agent with OpenMeet.

- **Use OpenMeet as a tool.** Connect it to OpenMeet's MCP server and it can read your meetings, notes, calendar and messages, and act for you after a dry run and your confirmation. This page shows the setup for each client.
- **Build an OpenMeet agent.** Choose **Copy prompt for a coding agent** at the top of this page, paste it into your coding agent and describe what the agent should do. The prompt links every doc it needs. See [Have it build an agent](#have-it-build-an-agent).

## Before you start

- **The server URL.** OpenMeet's MCP endpoint is `https://<your-server>/api/mcp`. **Settings > Agent connections** shows the exact URL for your server, with ready-to-paste steps for each client below.
- **A sign-in that can delegate.** A Microsoft sign-in always works. Members who signed in with the team access code can connect clients when the server sets `OPENMEET_AGENTS_ACCESS_CODE=1`, which the installer does. Otherwise the consent page says "Connecting agents needs a Microsoft sign-in". On a development server, developer sign-in works too.
- **A way to sign in.** Most clients use OAuth: they open an OpenMeet page in your browser, you approve, and they keep the token. For CI, scripts and clients that cannot open a browser, use a [personal access token](#personal-access-tokens) instead.

In the examples, replace `meet.example.com` with your server.

## Claude Code

```bash
claude mcp add --transport http --scope user openmeet https://meet.example.com/api/mcp
```

**Sign in:** run `claude mcp login openmeet`, or start `claude`, run `/mcp`, pick `openmeet` and choose **Authenticate**. Your browser opens the OpenMeet consent page; choose **Allow**.

**Check:** `claude mcp list` shows `openmeet: … (HTTP) - ✔ Connected`. Ask "List my upcoming OpenMeet meetings"; Claude Code calls `list_meetings`.

`--scope user` makes the server available in every project; `--scope project` shares it with your team through `.mcp.json`. On a machine without a browser (SSH), run `claude mcp login --no-browser openmeet`, open the printed address on any device, approve, and paste the address your browser ends on back into the terminal.

Headless runs (`claude -p`) need the tools allowed up front:

```bash
claude -p "What are my open OpenMeet action items?" --allowedTools 'mcp__openmeet__*'
```

## Cursor

Add the server to `~/.cursor/mcp.json` (every project) or `.cursor/mcp.json` (one project), or use **Add to Cursor** in **Settings > Agent connections**:

```json title="mcp.json"
{
  "mcpServers": {
    "openmeet": { "url": "https://meet.example.com/api/mcp" }
  }
}
```

**Sign in:** open **Cursor Settings > MCP**. Cursor shows that `openmeet` needs sign-in; choose it and approve on the OpenMeet consent page.

**Check:** the server shows a green dot and its tools. In Agent mode, ask "What are my open action items in OpenMeet?"; Cursor calls `list_action_items`.

## Codex CLI

```bash
codex mcp add openmeet --url https://meet.example.com/api/mcp
```

Codex detects that OpenMeet uses OAuth and opens the consent page right away. If you closed it, or the sign-in expires, run `codex mcp login openmeet`.

**Check:** `codex mcp list` shows `openmeet` with Auth `OAuth`. In a Codex session, ask "Search my OpenMeet meeting notes for the launch date"; Codex calls `search_meeting_notes`.

The same server in `~/.codex/config.toml`:

```toml title="~/.codex/config.toml"
[mcp_servers.openmeet]
url = "https://meet.example.com/api/mcp"
```

## VS Code and GitHub Copilot

Add `.vscode/mcp.json` to your project, use **Add to VS Code** in **Settings > Agent connections**, or run `code --add-mcp '{"name":"openmeet","type":"http","url":"https://meet.example.com/api/mcp"}'`:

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

**Sign in:** VS Code shows **Start** above the server in `mcp.json`. Start it; VS Code asks to sign in and opens the OpenMeet consent page.

**Check:** run **MCP: List Servers** from the Command Palette and confirm `openmeet` is running. In Copilot Chat's agent mode, the tools button lists the OpenMeet tools.

## Claude Desktop

If your server is reachable from the internet over HTTPS, use **Settings > Connectors > Add custom connector**, paste the MCP URL and choose **Connect**.

For a server on `localhost` or a private network, add it to `claude_desktop_config.json` (**Settings > Developer > Edit Config**). Claude Desktop reaches it through the `mcp-remote` bridge, which needs Node.js:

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

**Sign in:** restart Claude Desktop. `mcp-remote` opens the OpenMeet consent page in your browser. Approve it. A plain `http://` address other than `localhost` needs `"--allow-http"` added to `args`.

**Check:** the tools menu in a new chat lists `openmeet`. Ask "Who is free tomorrow afternoon?"; Claude calls `get_availability`.

## Personal access tokens

A personal access token is for CI, scripts and clients that cannot open a browser. It acts as you with only the permissions you pick.

1. Open **Settings > Agent connections > Personal access tokens**.
2. Name it after where it runs, pick permissions and a lifetime (7, 30 or 90 days), and choose **Create token**.
3. Copy it right away; it is shown once. Export it: `export OPENMEET_TOKEN=om_ac_…`

Tokens have no refresh token; make a new one when it expires. They are listed, and removed, under **Connected apps**.

Each client with a token:

```bash
# Claude Code (the shell puts the token into Claude Code's config)
claude mcp add --transport http --scope user openmeet https://meet.example.com/api/mcp \
  --header "Authorization: Bearer $OPENMEET_TOKEN"

# Codex CLI (reads the variable each time it starts the server)
codex mcp add openmeet --url https://meet.example.com/api/mcp --bearer-token-env-var OPENMEET_TOKEN
```

```json title="~/.cursor/mcp.json"
{
  "mcpServers": {
    "openmeet": {
      "url": "https://meet.example.com/api/mcp",
      "headers": { "Authorization": "Bearer ${env:OPENMEET_TOKEN}" }
    }
  }
}
```

```json title=".vscode/mcp.json"
{
  "inputs": [
    { "type": "promptString", "id": "openmeet-token", "description": "OpenMeet personal token", "password": true }
  ],
  "servers": {
    "openmeet": {
      "type": "http",
      "url": "https://meet.example.com/api/mcp",
      "headers": { "Authorization": "Bearer ${input:openmeet-token}" }
    }
  }
}
```

```json title="claude_desktop_config.json"
{
  "mcpServers": {
    "openmeet": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://meet.example.com/api/mcp", "--header", "Authorization:${OPENMEET_AUTH}"],
      "env": { "OPENMEET_AUTH": "Bearer om_ac_..." }
    }
  }
}
```

The same token works on the [REST API](/docs/agents/api/).

## Any other MCP client

| Setting | Value |
| --- | --- |
| URL | `https://meet.example.com/api/mcp` |
| Transport | Streamable HTTP (POST); no server-sent event stream on GET |
| Auth | OAuth 2.1 authorization code with PKCE (`S256`) and dynamic client registration, or `Authorization: Bearer <personal token>` |
| Protected resource metadata | `/.well-known/oauth-protected-resource/api/mcp` (also at `/.well-known/oauth-protected-resource`) |
| Authorization server metadata | `/.well-known/oauth-authorization-server` |
| Browser clients | CORS is open on `/api/mcp` and the OAuth endpoints; access is by bearer token only |

A client that supports remote servers with OAuth finds everything from the URL: an unauthenticated request returns `401` with a `WWW-Authenticate` header that points at the metadata. The MCP Inspector connects this way:

```bash
npx @modelcontextprotocol/inspector
# Streamable HTTP, URL https://meet.example.com/api/mcp, then Connect and approve.

# Or from a terminal, with a personal token:
npx -y @modelcontextprotocol/inspector --cli https://meet.example.com/api/mcp --transport http \
  --method tools/list --header "Authorization: Bearer $OPENMEET_TOKEN"
# Call a tool the same way:
npx -y @modelcontextprotocol/inspector --cli https://meet.example.com/api/mcp --transport http \
  --method tools/call --tool-name list_meetings --header "Authorization: Bearer $OPENMEET_TOKEN"
```

A client that runs only local (stdio) servers can use the bridge: `npx -y mcp-remote https://meet.example.com/api/mcp`.

To check the server from a terminal:

```bash
curl -si https://meet.example.com/api/mcp -X POST | grep -i www-authenticate
# www-authenticate: Bearer realm="OpenMeet", resource_metadata="https://meet.example.com/.well-known/oauth-protected-resource/api/mcp"
```

## What the client can do

The consent page lists what the client asked for, grouped by area. Switch off anything you do not want to allow; the client gets only what stays on. If it asks for nothing, it gets the read scopes and `offline_access`. The client sees only the tools its permissions allow.

Write tools always run as a dry run first and need a confirmation token and an idempotency key, so the client shows you what it is about to do before it does it. Every call is in your audit log.

To disconnect a client, open **Settings > Agent connections** and choose **Revoke** next to it under **Connected apps**. Its tokens stop working at once.

[MCP server](/docs/agents/mcp/) has the protocol details, and [Scopes and approvals](/docs/agents/scopes/) lists what each scope allows.

## Have it build an agent

Choose **Copy prompt for a coding agent** at the top of this page (it is on every page under Build agents and on the docs home). The prompt looks like this:

```text
Build me an OpenMeet agent that [describe what it should do].

OpenMeet is a self-hosted chat and meetings app. My server is https://[your-openmeet-server].
An external OpenMeet agent is a small web service: OpenMeet POSTs signed JSON events
to it when someone @mentions it or messages it, and it replies through OpenMeet's REST API.

Read these docs (Markdown) before you write code:
- Everything in one file: auth, MCP, webhooks, REST, scopes, tools, errors, limits: https://openmeet.io/agents.md
- Tutorial with a complete working example: https://openmeet.io/docs/agents/create-your-first-agent.md
- Webhook events, headers and the signature check: https://openmeet.io/docs/agents/webhooks.md
- Agent API: tokens, replying, streaming, limits and errors: https://openmeet.io/docs/agents/api.md
- Tools reference with every argument: https://openmeet.io/docs/agents/tools.md
- Scopes and approvals: https://openmeet.io/docs/agents/scopes.md
- Starter code in Node and Python: https://github.com/Kastarter/openmeet/tree/main/examples/agents
...
```

Fill in the two bracketed parts and paste it into Claude Code, Cursor, Codex or Copilot. For a shorter prompt, hand it [agents.md](/docs/agents/agents-md/) alone. Every docs page is also available as Markdown: add `.md` to its address, or use **View Markdown**.
