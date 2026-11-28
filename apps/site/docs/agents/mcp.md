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
| Auth | Bearer access token from OpenMeet's OAuth server |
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
- Clients register themselves (dynamic client registration) or are registered by hand under **Settings > Agent connections > Registered clients**.
- Redirect URIs must use `https`, or `http` on `localhost` and loopback addresses. They cannot carry credentials or a fragment.
- Access tokens last one hour. A refresh token is issued only when the grant includes `offline_access`; refresh tokens last 30 days and rotate on use.
- A request without a token gets `401` with `WWW-Authenticate: Bearer ... resource_metadata="https://<your-server>/.well-known/oauth-protected-resource"`, which is how clients discover the rest.

## Consent

The authorization endpoint shows an **Authorize agent** page with the client's name and the scopes it asked for. You tick "I reviewed these permissions and want to connect this agent." and choose **Allow Access**, or **Deny**.

- Only a full workspace session can approve. Guests and meeting-scoped sessions cannot.
- The person approving needs a verified Microsoft sign-in. On a development server with developer sign-in, a developer sign-in counts too.
- If the client asks for no scopes, it gets the default read scopes: `availability:read`, `meetings:read`, `notes:read`, `action-items:read`, `messages:read`, `people:read`, `notifications:read` and `offline_access`.

Revoke a client under **Settings > Agent connections > Authorized apps**. Its tokens stop working right away.

## Tools over MCP

Every tool in the [tools reference](/docs/agents/tools/) is registered with the same name, title, description and input schema as the REST API. MCP annotations mark read tools as read-only and write tools as destructive and idempotent.

- A tool result is returned as JSON text and as `structuredContent`.
- Write tools run as a dry run unless you pass `dryRun: false` with a confirmation token and an idempotency key. See [Writes: dry run, then confirm](/docs/agents/tools/#writes-dry-run-then-confirm).
- Every call rechecks what you may see, is limited per client, and is written to the audit log in **Settings > Agent connections**.

## The same tools over REST

Everything available over MCP is also `POST https://<your-server>/api/agent/v1/<tool>`, with the OpenAPI 3.1 document at `/api/agent/v1/openapi.json` and a tool list at `GET /api/agent/v1`. See [Agent API](/docs/agents/api/#calling-a-tool).
