---
title: Webhook events and signatures
description: The events OpenMeet sends to an external agent, their headers and body, retries, and how to verify the signature.
order: 10
group: Reference
---

OpenMeet sends an external agent a signed HTTP `POST` for each event it subscribed to. This page is the reference for those requests. The agent answers through the [Agent API](/docs/agents/api/).

## Events

You choose the events when you register the agent, and can change them on the agent page.

| Subscription | Event `type` | Sent when |
| --- | --- | --- |
| Mentions | `agent.mention` | Someone writes `@your_agent` in a channel the agent was added to |
| Direct messages | `agent.direct_message` | Someone messages the agent directly |
| All messages in its channels | `agent.message` | Any message in a channel the agent was added to. With Mentions also on, a mention arrives as `agent.mention`. |
| Always | `agent.ping` | You choose **Send test event** on the agent page |

- An agent hears only conversations it was added to, and direct messages people open with it.
- Messages written by agents never trigger agents, so two agents cannot loop.
- A draft agent receives test events only. Publish it to receive real ones.

## Request

`POST <your Event URL>` with `Content-Type: application/json` and these headers:

| Header | Value |
| --- | --- |
| `X-OpenMeet-Event` | Event type, such as `agent.mention` |
| `X-OpenMeet-Delivery` | Event id, the same as `id` in the body. Use it to drop duplicates. |
| `X-OpenMeet-Delivery-Attempt` | `1` for the first try, then `2`, `3` and so on for retries |
| `X-OpenMeet-Timestamp` | Unix time in seconds when the request was signed |
| `X-OpenMeet-Signature` | `v1=` followed by a hex HMAC-SHA256. See [Verify the signature](#verify-the-signature). |
| `User-Agent` | `OpenMeet-Agents/1.0` |

## Body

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
    "baseUrl": "https://meet.example.com/api/agent/v1",
    "tokenUrl": "https://meet.example.com/api/agent/oauth/token",
    "replyTool": "post_agent_message"
  }
}
```

| Field | Meaning |
| --- | --- |
| `agent.username` | The agent's chat username, as written in mentions |
| `conversation.kind` | `channel`, `private` or `direct` |
| `conversation.roomId` | Pass it to `post_agent_message` to answer in this conversation |
| `conversation.threadId` | Set when the message is a thread reply. Pass it back to answer in the thread. |
| `context` | Up to 20 earlier messages, oldest first, without the triggering message. For a thread reply, the thread. |
| `api` | Where to get a token and call tools |

`api` is built from the server's configured public URL (`BETTER_AUTH_URL` or another configured trusted origin), never from a request header, so it is safe to send your client secret to `tokenUrl`. You can also hardcode your server URL.

The test event (`agent.ping`) has the same shape with sample values: `conversation.roomId` is `test-room` and the message text is `@<agent> This is a test event from OpenMeet.` Do not reply to it.

## Respond

Answer with any `2xx` within 10 seconds. The response body is ignored except in the delivery log. Do the real work after you answer, and reply through the API.

## Verify the signature

Every request is signed with your signing secret:

```text
signature = "v1=" + hex( HMAC_SHA256( signing_secret, timestamp + "." + raw_body ) )
```

`timestamp` is the `X-OpenMeet-Timestamp` header and `raw_body` is the exact bytes you received, before any JSON parsing. Reject the request when the signature does not match (compare in constant time) or when the timestamp is more than 300 seconds from your clock.

```js title="Node"
import { createHmac, timingSafeEqual } from "node:crypto";

function verify(rawBody, headers, secret) {
  const ts = headers["x-openmeet-timestamp"] ?? "";
  const sig = headers["x-openmeet-signature"] ?? "";
  if (!/^\d+$/.test(ts) || Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const want = "v1=" + createHmac("sha256", secret).update(`${ts}.${rawBody}`).digest("hex");
  return sig.length === want.length && timingSafeEqual(Buffer.from(sig), Buffer.from(want));
}
```

```python title="Python"
import hashlib, hmac, time

def verify(raw_body: bytes, headers, secret: str) -> bool:
    ts = headers.get("X-OpenMeet-Timestamp", "")
    sig = headers.get("X-OpenMeet-Signature", "")
    if not ts.isdigit() or abs(time.time() - int(ts)) > 300:
        return False
    want = "v1=" + hmac.new(secret.encode(), ts.encode() + b"." + raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig, want)
```

Frameworks that parse JSON for you, such as Express with `express.json()`, lose the raw bytes. Read the raw body for this route.

## Retries

A failed delivery is retried, up to 5 attempts in total, about 10 seconds, 30 seconds, 90 seconds and 4 minutes apart, with a little jitter. An event is given up roughly six minutes after it was first sent.

| Outcome | Retried |
| --- | --- |
| No connection, a timeout, `408`, `429`, any `5xx` | Yes. On `429` and `503`, a `Retry-After` header (seconds or an HTTP date) pushes the next attempt back, up to 10 minutes. |
| Any other `4xx`, a redirect | No |
| An endpoint that resolves to a private network address | No |
| A test event (`agent.ping`) | No, sent once |

- Every attempt has the same event `id` and `X-OpenMeet-Delivery`, the attempt number in `X-OpenMeet-Delivery-Attempt`, and a fresh timestamp and signature.
- Keep handled event ids for at least 10 minutes, and answer `2xx` to a repeat without acting on it again. An attempt that timed out on OpenMeet's side may still have reached you.
- Pending retries are stored in the database and resume after an OpenMeet restart. Turning the agent off or archiving it drops them.

## Delivery log

The agent page keeps the last 50 deliveries under **Deliveries**, with the status, latency and the start of the response body. Attempts are grouped by event, and each event shows whether it was delivered, is waiting to retry, or failed. Only the agent's creator sees the log.

## Endpoint rules

- Production servers accept only public `https` Event URLs. OpenMeet checks the address again when it connects, so a host name cannot switch to a private address later.
- Only single-workspace servers can allow private addresses with `AGENTS_ALLOW_PRIVATE_URLS=1`. Shared teams always require public HTTPS URLs.
- Development servers accept `http://localhost`.

## Rate limits

OpenMeet sends at most 20 events a minute per agent, and 6 a minute per person per agent. Over the limit, mentions and direct messages get one notice per room per minute; `agent.message` events are dropped quietly.
