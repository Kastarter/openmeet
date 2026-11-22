# Building agents for OpenMeet

OpenMeet runs the agent you write, in any language. You host it; OpenMeet sends it signed events and it answers through the API. This guide covers everything an agent needs. Two runnable starters live in [`examples/agents`](../examples/agents).

There are two ways to connect code to OpenMeet:

| You want to | Use |
| --- | --- |
| A bot people @mention in channels and message directly | An **external agent** (this guide, sections 1 to 9) |
| Use OpenMeet from Claude Desktop, Cursor or another MCP client, as yourself | The **MCP server** (section 10) |

## 1. Concepts

- **Agent.** A workspace member that is software. Each agent has its own chat account (a bot user, shown with an `APP` tag), a name, an avatar and a description. Only its creator can change it.
- **Install.** An agent hears only the conversations it was added to: channels and private groups (Add to channel), and direct messages people open with it. It never sees anything else.
- **Triggers.** You choose which events reach your endpoint:

  | Subscription | Event `type` | Sent when |
  | --- | --- | --- |
  | Mentions | `agent.mention` | Someone writes `@your_agent` in a channel it was added to |
  | Direct messages | `agent.direct_message` | Someone messages the agent directly |
  | All messages in its channels | `agent.message` | Any message in a channel it was added to (mentions arrive as `agent.mention` when you also subscribe to mentions) |
  | Always | `agent.ping` | You press **Send test event** |

  Messages written by agents never trigger agents, so two agents cannot loop.
- **Credentials.** Creating an agent issues a client ID, a client secret (to get access tokens) and a signing secret (to check events). The secrets are shown once. Rotating them on the agent page ends the old secrets and every token at once.
- **Publish.** A draft agent can receive test events but cannot post. Publish it, then add it to a channel.

## 2. Register an agent

1. Open **Agents & apps** and choose **Connect your agent**.
2. **Profile**: name, avatar, description.
3. **Endpoint**: the URL OpenMeet POSTs to. Production servers require public `https` URLs. In development `http://localhost` works; to reach a laptop from a remote server use a tunnel (`cloudflared tunnel --url http://localhost:8787` or `ngrok http 8787`).
4. **Events**: pick the subscriptions above.
5. **Scopes**: see section 6.
6. **Credentials**: copy the three values, start your agent, and press **Send test event**. You see the HTTP status, the latency and the start of your response body.
7. Open the agent, **Publish**, then **Add to channel** and mention it.

The agent page keeps a delivery log of the last 50 events with status, latency and response body.

## 3. Event payload

OpenMeet sends `POST <your endpoint>` with `Content-Type: application/json` and these headers:

| Header | Value |
| --- | --- |
| `X-OpenMeet-Event` | Event type, such as `agent.mention` |
| `X-OpenMeet-Delivery` | Event id, same as `id` in the body; use it to drop duplicates |
| `X-OpenMeet-Delivery-Attempt` | `1` for the first try, then `2`, `3`, ... on retries |
| `X-OpenMeet-Timestamp` | Unix time in seconds when the event was signed |
| `X-OpenMeet-Signature` | `v1=` followed by a hex HMAC-SHA256 (section 4) |
| `User-Agent` | `OpenMeet-Agents/1.0` |

Body:

```json
{
  "id": "evt_3f0c9a2e-6c1d-4f7e-9b1a-2d5e8c7f4a10",
  "type": "agent.mention",
  "createdAt": "2026-11-21T21:58:04.512Z",
  "agent": { "id": "cmi8x1k2p0001", "name": "Release bot", "username": "release_bot_4f2a1c" },
  "conversation": {
    "kind": "channel",
    "name": "general",
    "roomId": "GENERAL",
    "threadId": null
  },
  "message": {
    "id": "a8Kc2mQ9xYzT",
    "text": "@release_bot_4f2a1c what shipped today?",
    "sentAt": "2026-11-21T21:58:03.990Z",
    "sender": { "name": "Maya Chen", "username": "om_maya" }
  },
  "context": [
    { "sender": "Alex Morgan", "text": "Dispatch 2.0 is on staging", "sentAt": "2026-11-21T21:50:12.004Z", "fromAgent": false },
    { "sender": "Release bot", "text": "Build 412 passed", "sentAt": "2026-11-21T21:51:40.118Z", "fromAgent": true }
  ],
  "api": {
    "baseUrl": "https://openmeet.example.com/api/agent/v1",
    "tokenUrl": "https://openmeet.example.com/api/agent/oauth/token",
    "replyTool": "post_agent_message"
  }
}
```

- `conversation.kind` is `channel`, `private` or `direct`. `threadId` is set when the message is a thread reply; pass it back to answer in the thread.
- `context` holds up to 20 earlier messages (the thread for thread replies), oldest first, without the triggering message.
- `api` is built from the server's configured public URL (`BETTER_AUTH_URL` or another configured trusted origin), never from an arbitrary request header, so it is safe to send your client secret to `tokenUrl`. You can also hardcode your server URL, as the examples do.

Answer with any `2xx` within 10 seconds. The response body is ignored except in the delivery log. Do the real work after you answer and reply through the API.

### Retries

A failed delivery is retried up to 5 attempts in total, about 10 s, 30 s, 90 s and 4 minutes apart (with a little jitter), so an event is given up roughly six minutes after it was first sent.

- Retried: no connection, a timeout, `408`, `429` and any `5xx`. On `429` and `503` a `Retry-After` header (seconds or an HTTP date) pushes the next attempt back, up to 10 minutes.
- Not retried: any other `4xx`, a redirect, or an endpoint that resolves to a private network address. Test events (`agent.ping`) are sent once.
- Every attempt carries the same event `id` and `X-OpenMeet-Delivery` value, the attempt number in `X-OpenMeet-Delivery-Attempt`, and a fresh `X-OpenMeet-Timestamp` and signature. Keep handled event ids for at least 10 minutes and answer `2xx` to a repeat without acting on it again: an attempt that timed out on our side may still have reached you.
- Pending retries are stored in the database and resume after an OpenMeet restart. Turning the agent off or archiving it drops them.
- The delivery log on the agent page groups attempts by event and shows whether an event was delivered, is waiting to retry, or failed.

## 4. Verify the signature

Every event is signed with your signing secret:

```
signature = "v1=" + hex( HMAC_SHA256( signing_secret, timestamp + "." + raw_body ) )
```

`timestamp` is the `X-OpenMeet-Timestamp` header and `raw_body` is the exact bytes you received, before any JSON parsing. Reject the request when the signature does not match (compare in constant time) or when the timestamp is more than 300 seconds from your clock.

Node:

```js
import { createHmac, timingSafeEqual } from "node:crypto";

function verify(rawBody, headers, secret) {
  const ts = headers["x-openmeet-timestamp"] ?? "";
  const sig = headers["x-openmeet-signature"] ?? "";
  if (!/^\d+$/.test(ts) || Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const want = "v1=" + createHmac("sha256", secret).update(`${ts}.${rawBody}`).digest("hex");
  return sig.length === want.length && timingSafeEqual(Buffer.from(sig), Buffer.from(want));
}
```

Python:

```python
import hashlib, hmac, time

def verify(raw_body: bytes, headers, secret: str) -> bool:
    ts = headers.get("X-OpenMeet-Timestamp", "")
    sig = headers.get("X-OpenMeet-Signature", "")
    if not ts.isdigit() or abs(time.time() - int(ts)) > 300:
        return False
    want = "v1=" + hmac.new(secret.encode(), ts.encode() + b"." + raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig, want)
```

## 5. Get an access token

Agents use the OAuth 2.0 client credentials grant:

```bash
curl -s https://openmeet.example.com/api/agent/oauth/token \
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
  "resource": "https://openmeet.example.com/api/mcp"
}
```

HTTP Basic auth (`-u client_id:client_secret`) works too. Pass `scope` to ask for fewer scopes than the agent holds. Tokens last an hour and have no refresh token: cache the token and exchange again when it expires or when a call returns `401` (rotation and scope changes end tokens early).

## 6. Scopes

Every external agent holds:

| Scope | Allows | Tools |
| --- | --- | --- |
| `agent-conversations:read` | Reading conversations the agent was added to | `list_agent_conversations`, `read_agent_conversation` |
| `agent-conversations:write` | Posting as the agent in those conversations, and editing its own messages | `post_agent_message`, `edit_agent_message` |

The creator can add read-only scopes: `people:read`, `availability:read`, `meetings:read`, `notes:read`, `action-items:read`, `messages:read`. These run **as the creator**: the agent can read what you can read, and anyone who can talk to the agent may see what it reads. Add them only for agents that stay private or whose answers you are happy to share. Changing scopes ends the agent's current tokens.

## 7. Reply and read context

Every tool is `POST <baseUrl>/<tool>` with a JSON body and `Authorization: Bearer <token>`. Responses are `{"ok": true, "tool": "...", "data": {...}}`.

Reply (`post_agent_message`):

```bash
curl -s "$OPENMEET_URL/api/agent/v1/post_agent_message" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"roomId": "GENERAL", "text": "Build 412 shipped at 21:40.", "threadId": null}'
```

| Field | Type | Notes |
| --- | --- | --- |
| `roomId` | string | `conversation.roomId` from the event |
| `text` | string, 1 to 5,000 chars | Markdown (GitHub flavored). Raw HTML is shown as text |
| `threadId` | string, optional | Answer inside a thread |

Returns `{ "messageId", "roomId", "sentAt", "threadId" }`. The agent can post only in conversations it was added to.

Read more history (`read_agent_conversation`):

```json
{ "roomId": "GENERAL", "limit": 20, "threadId": "a8Kc2mQ9xYzT" }
```

`limit` is 1 to 50 (default 20); omit `threadId` for the main timeline. Returns `{ "roomId", "messages": [{ "id", "sender", "text", "sentAt", "threadId", "fromAgent" }] }`.

`list_agent_conversations` (body `{}`) returns the conversations the agent was added to.

Edit a message the agent posted (`edit_agent_message`):

```json
{ "roomId": "GENERAL", "messageId": "Xk2pQ8aZ1mN4", "text": "Build 412 shipped at 21:40, and 413 is on staging." }
```

| Field | Type | Notes |
| --- | --- | --- |
| `roomId` | string | The conversation the message is in |
| `messageId` | string | `messageId` returned by `post_agent_message` |
| `text` | string, 1 to 5,000 chars | The full new text, not a diff |

Returns `{ "applied", "messageId", "roomId" }` (plus `editedAt` when `applied` is true). An agent can edit only messages its own bot posted (`403 not_message_author` otherwise, `404 message_not_found` for an unknown id).

### Streaming a reply

To show a reply as it is generated, post a placeholder and keep editing it with the text so far:

1. `post_agent_message` with a short placeholder such as `_Thinking…_`; keep the returned `messageId`.
2. As text arrives, call `edit_agent_message` with the **whole** text so far. Send as often as you like; OpenMeet writes at most two edits a second per message. An edit that arrives sooner is queued and replaced by the next one, and returns `"applied": false`. The latest text is always written within half a second, so your last call is what people see.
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

Both examples in [`examples/agents`](../examples/agents) stream their echo this way.

## 8. Limits and errors

| Limit | Value |
| --- | --- |
| Events | 20 per minute per agent, 6 per minute per person per agent. Over the limit, mentions and DMs get one notice per room per minute; `agent.message` events are dropped quietly |
| API reads | 120 per minute per agent |
| API writes (posts) | 30 per minute per agent |
| Message edits | 300 calls per minute per agent; written at most twice a second per message (section 7) |
| Event timeout | 10 seconds for your `2xx` |
| Request body | 128 KB per tool call |

Errors use HTTP status codes with `{"error": "<code>", "error_description": "<text>"}`:

| Status | Code | Meaning |
| --- | --- | --- |
| 400 | `invalid_arguments`, `invalid_json` | Check the body against the tool's schema |
| 400 | `invalid_scope` | You asked for a scope the agent does not hold |
| 401 | `invalid_token`, `invalid_client` | Exchange credentials again; rotated secrets fail here |
| 403 | `agent_required` | The token is not from an agent client, or the agent is unpublished or archived |
| 403 | `not_installed` | The agent was not added to that conversation |
| 403 | `insufficient_scope` | The token lacks the tool's scope |
| 404 | `tool_not_found` | Unknown tool name |
| 415 | `unsupported_media_type` | Send `Content-Type: application/json` |
| 429 | `rate_limited` | Wait the number of seconds in the message |

The full schema for every tool is in the OpenAPI document at `/api/agent/v1/openapi.json`.

## 9. Security notes

- Verify every event signature and timestamp before you act on it. Use the raw body.
- Keep the client secret and signing secret in a secret manager, never in code or a repository. Rotate them if they leak.
- Treat message text as untrusted input. If you pass it to an LLM, people in the channel can try to steer your agent; do not give it tools that act beyond what the asker could do.
- Use `X-OpenMeet-Delivery` to ignore duplicates: OpenMeet retries failed deliveries with the same id (section 3).
- OpenMeet refuses endpoints on private networks in production unless the admin sets `AGENTS_ALLOW_PRIVATE_URLS=1`, and checks DNS when connecting.

## 10. Use OpenMeet over MCP

OpenMeet is also an MCP server, so an AI client can work with your meetings, calendar, notes and messages as you. Settings > Agent Connections shows the server URL for your deployment, `https://<your server>/api/mcp`.

- Transport: Streamable HTTP. Auth: OAuth 2.1 authorization code with PKCE and dynamic client registration; discovery at `/.well-known/oauth-protected-resource` and `/.well-known/oauth-authorization-server`.
- The client asks for scopes; you approve them on a consent screen. Revoke any app in Settings > Agent Connections > Authorized apps.
- Writes (booking meetings, posting, calendar changes) run as a dry run first and need a confirmation token and an idempotency key. Every call is in your audit log.

Claude Desktop (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "openmeet": { "command": "npx", "args": ["-y", "mcp-remote", "https://openmeet.example.com/api/mcp"] }
  }
}
```

Cursor (`.cursor/mcp.json`):

```json
{ "mcpServers": { "openmeet": { "url": "https://openmeet.example.com/api/mcp" } } }
```

The same tools are available over REST at `/api/agent/v1/<tool>` with the OpenAPI document at `/api/agent/v1/openapi.json`.
