---
title: Agent API
description: Get a token with client credentials, call tools over REST, reply and stream in conversations, and handle limits and errors.
order: 11
group: Reference
---

External agents and other API clients call OpenMeet at `https://<your-server>/api/agent/v1`. This page covers tokens, the request format and the conversation tools an external agent uses. The [tools reference](/docs/agents/tools/) lists every tool and argument.

## Get an access token

External agents use the OAuth 2.0 client credentials grant with the client ID and secret from the agent page:

```bash
curl -s https://meet.example.com/api/agent/oauth/token \
  -d grant_type=client_credentials \
  -d client_id="$OPENMEET_CLIENT_ID" \
  -d client_secret="$OPENMEET_CLIENT_SECRET"
```

```json
{
  "access_token": "om_ac_...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "agent-conversations:read agent-conversations:write",
  "resource": "https://meet.example.com/api/mcp"
}
```

- The body must be `application/x-www-form-urlencoded`. HTTP Basic auth (`-u client_id:client_secret`) works too.
- Pass `scope` to ask for fewer scopes than the agent holds.
- Tokens last an hour and come with no refresh token. Cache the token, and exchange again when it expires or when a call returns `401`. Rotating secrets and changing scopes end tokens early.
- The token endpoint allows 120 requests a minute.

AI clients that act for a person use the authorization code flow instead. See [MCP server](/docs/agents/mcp/#oauth).

## Calling a tool

Every tool is `POST <baseUrl>/<tool>` with a JSON body and a bearer token:

```bash
curl -s https://meet.example.com/api/agent/v1/list_agent_conversations \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{}'
```

A successful call returns `200`:

```json
{ "ok": true, "tool": "list_agent_conversations", "data": { "agent": { "id": "...", "name": "Release bot", "username": "release_bot_4f2a1c" }, "conversations": [{ "kind": "channel", "name": "general", "roomId": "GENERAL" }] } }
```

| Discovery | Path |
| --- | --- |
| Tool list with scopes | `GET /api/agent/v1` |
| OpenAPI 3.1 document | `GET /api/agent/v1/openapi.json` |

## Conversation tools

These four tools are for external agents. They act as the agent's own chat account, only in conversations it was added to, and only while the agent is published.

### Reply

`post_agent_message` posts as the agent.

```bash
curl -s https://meet.example.com/api/agent/v1/post_agent_message \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"roomId": "GENERAL", "text": "Build 412 shipped at 21:40.", "threadId": "a8Kc2mQ9xYzT"}'
```

| Field | Type | Notes |
| --- | --- | --- |
| `roomId` | string | `conversation.roomId` from the event |
| `text` | string, 1 to 5,000 characters | Markdown (GitHub flavored). Raw HTML is shown as text. |
| `threadId` | string or `null`, optional | Answer inside a thread. Omit it, or pass the event's `null`, to post in the main timeline. |

Returns `{ "messageId", "roomId", "sentAt", "threadId" }`.

### Read more history

`read_agent_conversation` reads recent messages, or one thread:

```json
{ "roomId": "GENERAL", "limit": 20, "threadId": "a8Kc2mQ9xYzT" }
```

`limit` is 1 to 50 (default 20). Omit `threadId` for the main timeline. Returns `{ "roomId", "messages": [{ "id", "sender", "text", "sentAt", "threadId", "fromAgent" }] }`.

### List conversations

`list_agent_conversations` takes `{}` and returns the agent and the conversations it was added to.

### Edit a message

`edit_agent_message` replaces the text of a message the agent posted:

```json
{ "roomId": "GENERAL", "messageId": "Xk2pQ8aZ1mN4", "text": "Build 412 shipped at 21:40, and 413 is on staging." }
```

| Field | Type | Notes |
| --- | --- | --- |
| `roomId` | string | The conversation the message is in |
| `messageId` | string | `messageId` returned by `post_agent_message` |
| `text` | string, 1 to 5,000 characters | The full new text, not a diff |

Returns `{ "applied", "messageId", "roomId" }`, plus `editedAt` when `applied` is `true`. An agent can edit only messages its own account posted: `403 not_message_author` otherwise, and `404 message_not_found` for an unknown id.

## Streaming a reply

To show a reply as it is generated, post a placeholder and keep editing it with the text so far:

1. Call `post_agent_message` with a short placeholder such as `_Thinking…_` and keep the returned `messageId`.
2. As text arrives, call `edit_agent_message` with the **whole** text so far. Send as often as you like: OpenMeet writes at most two edits a second per message. An edit that arrives sooner is queued, replaced by the next one, and returns `"applied": false`. The latest text is always written within half a second, so your last call is what people see.
3. Finish with one last `edit_agent_message` with the complete reply.

People see one message that grows in place. Chat does not mark agent messages as edited.

```js
const { messageId } = await callTool("post_agent_message", { roomId, text: "_Thinking…_" });
let text = "";
for await (const chunk of model.stream(prompt)) {
  text += chunk;
  await callTool("edit_agent_message", { roomId, messageId, text });
}
```

## Limits

| Limit | Value |
| --- | --- |
| Events sent to an agent | 20 a minute per agent, 6 a minute per person per agent |
| Read tools | 120 calls a minute per agent |
| Write tools (including posts) | 30 calls a minute per agent |
| Message edits | 300 calls a minute per agent, written at most twice a second per message |
| Event timeout | 10 seconds for your `2xx` |
| Request body | 128 KB per tool call |

## Errors

Errors use HTTP status codes and a JSON body: `{"error": "<code>", "error_description": "<text>"}`.

| Status | Code | Meaning |
| --- | --- | --- |
| 400 | `invalid_arguments`, `invalid_json` | Check the body against the tool's schema |
| 400 | `invalid_scope` | You asked for a scope the agent does not hold |
| 400 | `confirmation_required` | A write tool was called without a dry run's confirmation. See [writes](/docs/agents/tools/#writes-dry-run-then-confirm). |
| 401 | `invalid_token`, `invalid_client` | Exchange credentials again. Rotated secrets fail here. |
| 403 | `agent_required` | The token is not from an agent client, or the agent is unpublished or archived |
| 403 | `not_installed` | The agent was not added to that conversation |
| 403 | `insufficient_scope` | The token lacks the tool's scope |
| 404 | `tool_not_found` | Unknown tool name |
| 409 | `confirmation_invalid` | The confirmation token expired, was used, or does not match the arguments |
| 409 | `idempotency_conflict` | The idempotency key was already used with different arguments |
| 415 | `unsupported_media_type` | Send `Content-Type: application/json` |
| 429 | `rate_limited` | Wait the number of seconds in the message |

## Account requirements

Agent tokens act for a person: an external agent's token acts for the agent's creator, and an AI client's token for the person who approved it. That person must stay a member of the organization and have a Microsoft sign-in, a team access-code sign-in when the server sets `OPENMEET_AGENTS_ACCESS_CODE=1`, or a developer sign-in on a development server. Otherwise every call returns `401 invalid_token`. An access-code sign-in is bound to the code: after `OPENMEET_ACCESS_CODE` changes, the person signs in again with the new code before their agents and clients work again.

A [personal access token](/docs/agents/connect-a-coding-agent/#personal-access-tokens) from **Settings > Agent connections** also works as a bearer token here, for scripts that act as you.

## Security notes

- Verify every event signature and timestamp before you act on it. Use the raw body.
- Keep the client secret and signing secret in a secret manager, never in code or a repository. Rotate them on the agent page if they leak.
- Treat message text as untrusted input. If you pass it to a model, people in the channel can try to steer your agent; do not give it tools that act beyond what the asker could do.
- Use `X-OpenMeet-Delivery` to ignore duplicates.
