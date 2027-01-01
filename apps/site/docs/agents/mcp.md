---
title: MCP server
description: OpenMeet's MCP endpoint, its OAuth flow and discovery documents, and how tools behave over MCP.
order: 4
---

OpenMeet is an MCP server, so an AI client can work with your meetings, calendar, notes and messages as you. For client-by-client setup, see [Connect a coding agent](/docs/agents/connect-a-coding-agent/). This page has the protocol details.

## Endpoint

| | |
| --- | --- |
| URL | `https://<your-server>/api/mcp` |
| Transport | Streamable HTTP |
| Auth | Bearer access token from OpenMeet's OAuth server, or a [personal access token](#personal-access-tokens) |
| Tools | The full [tool catalog](/docs/agents/tools/), each gated by its scope |

**Settings > Agent connections** shows the MCP URL, the REST base URL and the OpenAPI document for your server. The URLs come from the server's configured public address (`BETTER_AUTH_URL` or another trusted origin), not from request headers.

## OAuth

OpenMeet runs its own OAuth 2.1 authorization server.

| Endpoint | Path |
| --- | --- |
| Protected resource metadata | `/.well-known/oauth-protected-resource` (also `/.well-known/oauth-protected-resource/api/mcp`) |
| Authorization server metadata | `/.well-known/oauth-authorization-server` |
| Authorization | `/agent/authorize` |
| Token | `/api/agent/oauth/token` |
| Dynamic client registration | `/api/agent/oauth/register` |
| Revocation | `/api/agent/oauth/revoke` |

- Grant types: `authorization_code` (with PKCE, `S256` only), `refresh_token` and `client_credentials`. `client_credentials` is for [external agents](/docs/agents/api/#get-an-access-token).
- Clients register themselves (dynamic client registration) or are registered by hand on **Agent settings** (`/settings/agents`). Registered clients are always public PKCE clients: a registration that asks for a secret-based `token_endpoint_auth_method` is registered as `none`, and the response says so.
- Redirect URIs may use `https`; `http` on `localhost` or a loopback address; or a native app's private-use scheme (RFC 8252), such as `cursor://…`, `vscode://…` or a reverse-domain scheme like `com.example.app:/callback`. Script and local schemes (`javascript:`, `data:`, `file:` and similar) are refused, and so are credentials and fragments. A loopback redirect may use any port at sign-in time, and `http://127.0.0.1:33418` matches `http://127.0.0.1:33418/`.
- Access tokens last one hour. A refresh token is issued only when the grant includes `offline_access`; refresh tokens last 30 days and rotate on use.
- A request without a token gets `401` with `WWW-Authenticate: Bearer realm="OpenMeet", resource_metadata="https://<your-server>/.well-known/oauth-protected-resource/api/mcp"`, which is how clients discover the rest. A bad or expired token gets the same header plus `error="invalid_token"`. The JSON body says what to do next.
- Protected resource metadata lists only the scopes a personal client can use. The `agent-conversations:*` scopes are for [external agents](/docs/agents/scopes/#scopes-for-external-agents); an authorization request that includes them has them dropped.
- `/api/mcp` answers CORS preflights and exposes `WWW-Authenticate`, so browser-based clients such as the MCP Inspector can connect directly.

## Consent

The authorization endpoint shows "**&lt;Client&gt;** wants to access your OpenMeet account", the account you are signed in as (with **Not you? Switch account**), and the permissions the client asked for, grouped by area. Permissions that can change something carry a **Can make changes** tag. Each one has a switch: switch off what you do not want to allow, then choose **Allow**, or **Cancel**. **Show technical details** lists the client ID, the redirect address and the raw scopes.

- Switching permissions off narrows the grant. Nothing on the page can add a scope the client did not ask for.
- Only a full workspace session can approve. Guests and meeting-scoped sessions cannot.
- On a shared server, sign in with a verified account and select the team to authorize. A different team needs separate consent. In a single workspace, Microsoft sign-in qualifies and the installer also enables access-code delegation with `OPENMEET_AGENTS_ACCESS_CODE=1`. Changing the code pauses those tokens until the person signs in again. Developer identities require developer login.
- If the client asks for no scopes, it gets the default read scopes: `availability:read`, `meetings:read`, `notes:read`, `action-items:read`, `messages:read`, `people:read`, `notifications:read` and `offline_access`.

Revoke a client under **Settings > Agent connections > Connected apps**. Its tokens stop working right away.

## Personal access tokens

**Settings > Agent connections > Personal access tokens** creates a bearer token for clients that cannot run the OAuth flow. You pick its permissions (any scope except `agent-conversations:*` and `offline_access`) and a lifetime of 7, 30 or 90 days. It is shown once, has no refresh token, and appears under **Connected apps**, where you revoke it. It has the same checks, limits and audit log as an OAuth client. See [Connect a coding agent](/docs/agents/connect-a-coding-agent/#personal-access-tokens).

## Tools over MCP

Every tool in the [tools reference](/docs/agents/tools/) is registered with the same name, title, description and input schema as the REST API. MCP annotations mark read tools as read-only and write tools as destructive and idempotent.

- `tools/list` shows only the tools the token's scopes allow. A client approved for read scopes sees no write tools.
- The `initialize` result carries `instructions` that explain the write flow and where ids come from.
- A tool result is returned as JSON text and as `structuredContent`. A failed call returns `isError: true` with `{"error", "message"}`.
- Write tools run as a dry run first. The dry run returns a `confirmationToken` and a `nextStep` hint; call again with the same arguments plus `confirm: true`, the token and an `idempotencyKey`. See [Writes: dry run, then confirm](/docs/agents/tools/#writes-dry-run-then-confirm).
- Every call rechecks what you may see, is limited per client, and is written to the audit log on **Agent settings**.

## The same tools over REST

Everything available over MCP is also `POST https://<your-server>/api/agent/v1/<tool>`, with the OpenAPI 3.1 document at `/api/agent/v1/openapi.json` and a tool list at `GET /api/agent/v1`. See [Agent API](/docs/agents/api/#calling-a-tool).
