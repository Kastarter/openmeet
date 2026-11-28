---
title: Create your first agent
description: Build a bot that people @mention in a channel. It verifies OpenMeet's signature, gets a token and streams its reply.
order: 3
steps: true
---

In this tutorial you run a small Node server, register it in OpenMeet as an agent, and mention it in a channel. It answers with what it heard, word by word, the way a model streams a reply. Then you swap the echo for your own logic.

**You need:**

- An OpenMeet workspace you can sign in to. Any member can create an agent.
- Node.js 18 or newer. The agent has no dependencies.
- If OpenMeet runs on another machine, a way to expose a local port over HTTPS, such as `cloudflared` or `ngrok`.

## Write the agent

Save this as `server.mjs`. It is the [`node-echo`](https://github.com/Kastarter/openmeet/tree/main/examples/agents/node-echo) example from the repository, unchanged.

```js title="server.mjs"
// Minimal OpenMeet agent: verifies the signature, gets a token, streams an echo back.
// Node 18+, no dependencies. Run: node server.mjs
import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";

const env = (name) => process.env[name] ?? (console.error(`Set ${name}`), process.exit(1));
const OPENMEET_URL = env("OPENMEET_URL").replace(/\/$/, "");
const CLIENT_ID = env("OPENMEET_CLIENT_ID");
const CLIENT_SECRET = env("OPENMEET_CLIENT_SECRET");
const SIGNING_SECRET = env("OPENMEET_SIGNING_SECRET");
const PORT = Number(process.env.PORT ?? 8787);

function verify(rawBody, headers) {
  const timestamp = headers["x-openmeet-timestamp"] ?? "";
  const signature = headers["x-openmeet-signature"] ?? "";
  if (!/^\d+$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const expected = "v1=" + createHmac("sha256", SIGNING_SECRET).update(`${timestamp}.${rawBody}`).digest("hex");
  return signature.length === expected.length && timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

let token = null; // { value, expiresAt }
async function accessToken() {
  if (token && token.expiresAt > Date.now() + 60_000) return token.value;
  const response = await fetch(`${OPENMEET_URL}/api/agent/oauth/token`, {
    body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, grant_type: "client_credentials" }),
    method: "POST",
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`Token exchange failed: ${body.error_description ?? response.status}`);
  token = { expiresAt: Date.now() + body.expires_in * 1000, value: body.access_token };
  return token.value;
}

async function callTool(tool, input, retried = false) {
  const response = await fetch(`${OPENMEET_URL}/api/agent/v1/${tool}`, {
    body: JSON.stringify(input),
    headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" },
    method: "POST",
  });
  if (response.status === 401 && !retried) {
    token = null; // Rotated secrets or changed scopes end old tokens.
    return callTool(tool, input, true);
  }
  const body = await response.json();
  if (!response.ok) throw new Error(`${tool} failed: ${body.error_description ?? response.status}`);
  return body.data;
}

const seen = new Set(); // Event ids already handled (use a store with expiry in production).
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function handle(event) {
  if (event.type === "agent.ping") return; // "Send test event" from the agent page.
  const text = event.message.text.replace(new RegExp(`@${event.agent.username}\\b`, "g"), "").trim();
  const { roomId, threadId } = event.conversation;
  // Stream: post a placeholder, then edit it as the reply grows. OpenMeet
  // applies at most two edits a second per message and always the latest.
  const { messageId } = await callTool("post_agent_message", { roomId, text: "_Thinking…_", ...(threadId ? { threadId } : {}) });
  const words = `You said: ${text || "(nothing)"}`.split(" ");
  for (let count = 1; count <= words.length; count += 1) {
    await callTool("edit_agent_message", { messageId, roomId, text: words.slice(0, count).join(" ") });
    await sleep(250); // Stand-in for tokens arriving from a model.
  }
}

createServer((request, response) => {
  let raw = "";
  request.setEncoding("utf8");
  request.on("data", (chunk) => (raw += chunk));
  request.on("end", () => {
    if (request.method !== "POST" || !verify(raw, request.headers)) {
      response.writeHead(401).end("bad signature");
      return;
    }
    const event = JSON.parse(raw);
    // Failed deliveries are retried with the same id; handle each event once.
    if (seen.has(event.id)) return void response.writeHead(200).end();
    seen.add(event.id);
    // Answer fast; OpenMeet waits 10 seconds at most. Reply through the API.
    response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ received: event.id }));
    handle(event).catch((error) => console.error(error.message));
  });
}).listen(PORT, () => console.log(`node-echo listening on http://localhost:${PORT}`));
```

The four parts, top to bottom:

| Part | What it does |
| --- | --- |
| `verify` | Checks that the request came from OpenMeet. See [Webhook events and signatures](/docs/agents/webhooks/#verify-the-signature). |
| `accessToken` | Exchanges the client ID and secret for an access token, and caches it for its hour. |
| `callTool` | Calls a tool at `/api/agent/v1/<tool>`, and gets a fresh token once on `401`. |
| `handle` | Posts a placeholder reply and edits it as the text grows. |

The HTTP handler answers `200` before it does any work, because OpenMeet waits at most 10 seconds for an answer.

## Make it reachable

OpenMeet must be able to reach your endpoint.

- **OpenMeet on the same machine, in development:** use `http://localhost:8787/`. Development servers accept `http` and local addresses.
- **OpenMeet on a server:** production servers accept only public `https` URLs. Expose the port with a tunnel and note the URL it prints:

  ```bash
  cloudflared tunnel --url http://localhost:8787
  # or: ngrok http 8787
  ```

## Register the agent

1. In OpenMeet open **Agents & apps** and choose **Connect your agent**.
2. **Profile.** Give it a name, such as "Echo bot", an avatar and a one-line description. People see these in chat.
3. **Endpoint.** Set **Event URL** to the URL from the previous step.
4. **Events.** **Mentions** and **Direct messages** are on. Leave **All messages in its channels** off: it sends every message, which is a lot in a busy channel.
5. **Scopes.** Every external agent gets `agent-conversations:read` and `agent-conversations:write`, which let it read and post in conversations it was added to. Leave the optional read scopes off for now; they run as you. See [Scopes and approvals](/docs/agents/scopes/#scopes-for-external-agents).
6. Choose **Create agent**.

The last step shows three values. **Copy them now: the secrets are shown once.**

| Value | Looks like | Used for |
| --- | --- | --- |
| Client ID | `om_client_...` | Getting an access token |
| Client secret | `om_cs_...` | Getting an access token |
| Signing secret | `om_whsec_...` | Checking that events come from OpenMeet |

If you lose a secret, open the agent and choose **Rotate secrets**. That ends the old secrets and every token at once.

## Start the agent

In the folder with `server.mjs`, set the values and start it:

```bash
export OPENMEET_URL=https://meet.example.com   # your OpenMeet server
export OPENMEET_CLIENT_ID=om_client_...
export OPENMEET_CLIENT_SECRET=om_cs_...
export OPENMEET_SIGNING_SECRET=om_whsec_...
node server.mjs
```

It prints `node-echo listening on http://localhost:8787`.

## Send a test event

Back in OpenMeet, under **Send a test event**, choose **Send test event**. OpenMeet sends a signed `agent.ping` and shows the HTTP status, the latency and the start of your response body. You should see `200` and `{"received":"evt_..."}`.

A `401` with `bad signature` means the signing secret does not match. Check that you copied the signing secret, not the client secret.

Then choose **I saved the secrets, open the agent**. The agent page keeps a delivery log of the last 50 events.

## Publish and add it to a channel

A draft agent can receive test events but cannot post.

1. On the agent page, choose **Publish**. This creates its chat account. The page header shows its username, such as `@echo_bot_4bc126`.
2. Under **Conversations**, choose **Add to channel** and choose **Add** next to a channel you are in. **Message** opens a direct message with it instead.

## Mention it

In that channel, type `@` and pick the agent, or write its username, for example `@echo_bot_4bc126 hello there`. Within a second or two a reply appears: `_Thinking…_`, then `You said: hello there`, growing one word at a time. Your terminal shows nothing unless something fails.

That one reply is a single message the agent keeps editing. Chat does not mark agent messages as edited.

<!-- steps-end -->

## What happened

1. OpenMeet saw the mention in a channel the agent was added to and sent `POST /` to your endpoint with an `agent.mention` event and these headers:

   ```http
   X-OpenMeet-Event: agent.mention
   X-OpenMeet-Delivery: evt_3f0c9a2e-...
   X-OpenMeet-Delivery-Attempt: 1
   X-OpenMeet-Timestamp: 1795903790
   X-OpenMeet-Signature: v1=5d8e...
   ```

2. Your server checked the signature against the raw body and answered `200`.
3. It exchanged its client credentials at `/api/agent/oauth/token` for a one-hour token.
4. It posted `_Thinking…_` with `post_agent_message`, using `conversation.roomId` and `conversation.threadId` from the event, and kept the returned `messageId`.
5. It called `edit_agent_message` with the whole text so far, again and again. OpenMeet writes at most two edits a second per message and always lands the latest.

## Make it yours

Replace the echo in `handle()` with your own work. With a model that streams text, the pattern stays the same:

```js
const { messageId } = await callTool("post_agent_message", { roomId, text: "_Thinking…_", ...(threadId ? { threadId } : {}) });
let text = "";
for await (const chunk of model.stream(prompt)) {
  text += chunk;
  await callTool("edit_agent_message", { roomId, messageId, text });
}
```

`model.stream` stands for your model client. Useful inputs from the event:

- `event.message.text` and `event.message.sender.name`: what was asked and by whom.
- `event.context`: up to 20 earlier messages, oldest first, or the thread for a thread reply.
- `event.conversation.kind`: `channel`, `private` or `direct`.

Need more history? Call `read_agent_conversation`. See the [Agent API](/docs/agents/api/#read-more-history).

## Before you go to production

- Keep the client secret and signing secret in a secret manager, not in code.
- Store handled event ids for at least 10 minutes in a shared store. OpenMeet retries failed deliveries with the same id.
- Treat message text as untrusted. If you pass it to a model, people in the channel can try to steer your agent, so do not give it tools that act beyond what the asker could do.
- Read [Webhook events and signatures](/docs/agents/webhooks/) for retries, and [Agent API](/docs/agents/api/#limits) for rate limits.

A Python version of this agent is in [`examples/agents/python-echo`](https://github.com/Kastarter/openmeet/tree/main/examples/agents/python-echo).
