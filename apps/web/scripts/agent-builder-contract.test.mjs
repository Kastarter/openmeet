// The external-agent path from docs/agents.md, end to end without services:
// OpenMeet signs an event exactly as lib/agents/webhook.ts does, the starter
// in examples/agents verifies it, exchanges client credentials, posts a
// placeholder and streams the reply with edit_agent_message. A fake gateway
// checks every call against the real tool schemas.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const examplesRoot = fileURLToPath(new URL("../../../examples/agents/", import.meta.url));
process.env.DATABASE_URL ??= "postgresql://contract-test:contract-test@127.0.0.1:1/contract-test";
const jiti = createJiti(import.meta.url, {
  alias: { "@": portalRoot, "server-only": serverOnlyEmptyPath },
});
const { buildAgentWebhookEvent, signAgentWebhook } = await jiti.import("../lib/agents/webhook.ts");
const { editAgentMessageInputSchema, postAgentMessageInputSchema } = await jiti.import(
  "../lib/agents/conversation-tools.ts",
);

const CLIENT_ID = "om_client_contract";
const CLIENT_SECRET = "om_cs_contract-secret";
const SIGNING_SECRET = "om_whsec_contract-signing-secret";

async function fakeGateway() {
  const calls = [];
  const server = createServer((request, response) => {
    let raw = "";
    request.on("data", (chunk) => (raw += chunk));
    request.on("end", () => {
      const reply = (status, body) => {
        response.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(body));
      };
      if (request.url === "/api/agent/oauth/token") {
        const form = new URLSearchParams(raw);
        calls.push({ form: Object.fromEntries(form), tool: "token" });
        if (form.get("grant_type") !== "client_credentials" || form.get("client_id") !== CLIENT_ID || form.get("client_secret") !== CLIENT_SECRET) {
          return reply(401, { error: "invalid_client", error_description: "Client authentication failed." });
        }
        return reply(200, { access_token: "om_ac_contract", expires_in: 3600, scope: "agent-conversations:read agent-conversations:write", token_type: "Bearer" });
      }
      const tool = request.url.replace("/api/agent/v1/", "");
      if (request.headers.authorization !== "Bearer om_ac_contract") {
        return reply(401, { error: "invalid_token", error_description: "The access token is invalid or expired." });
      }
      const schema = tool === "post_agent_message" ? postAgentMessageInputSchema : tool === "edit_agent_message" ? editAgentMessageInputSchema : null;
      if (!schema) return reply(404, { error: "tool_not_found", error_description: "Unknown agent tool." });
      const parsed = schema.safeParse(JSON.parse(raw));
      calls.push({ input: JSON.parse(raw), ok: parsed.success, tool });
      if (!parsed.success) return reply(400, { error: "invalid_arguments", error_description: parsed.error.message });
      const data =
        tool === "post_agent_message"
          ? { messageId: "msg-1", roomId: parsed.data.roomId, sentAt: new Date().toISOString(), threadId: parsed.data.threadId ?? null }
          : { applied: true, messageId: parsed.data.messageId, roomId: parsed.data.roomId };
      return reply(200, { data, ok: true, tool });
    });
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return { calls, close: () => server.close(), url: `http://127.0.0.1:${server.address().port}` };
}

async function freePort() {
  const server = createServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  server.close();
  return port;
}

function mentionEvent(threadId) {
  return buildAgentWebhookEvent({
    agent: { id: "agent-1", name: "Echo", username: "echo_bot" },
    api: { baseUrl: "http://unused/api/agent/v1", replyTool: "post_agent_message", tokenUrl: "http://unused/api/agent/oauth/token" },
    context: [],
    conversation: { kind: "channel", name: "general", roomId: "GENERAL", threadId },
    message: { id: "m-1", sender: { name: "Maya Chen", username: "om_maya" }, sentAt: new Date().toISOString(), text: "@echo_bot hello there" },
    type: "agent.mention",
  });
}

async function deliver(port, event, { secret = SIGNING_SECRET, timestamp = String(Math.floor(Date.now() / 1000)) } = {}) {
  const body = JSON.stringify(event);
  return fetch(`http://127.0.0.1:${port}/`, {
    body,
    headers: {
      "Content-Type": "application/json",
      "X-OpenMeet-Delivery": event.id,
      "X-OpenMeet-Delivery-Attempt": "1",
      "X-OpenMeet-Event": event.type,
      "X-OpenMeet-Signature": signAgentWebhook(secret, timestamp, body),
      "X-OpenMeet-Timestamp": timestamp,
    },
    method: "POST",
  });
}

async function waitFor(check, timeoutMs = 15_000) {
  const started = Date.now();
  while (!check()) {
    if (Date.now() - started > timeoutMs) throw new Error("Timed out waiting for the agent");
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

async function runStarter(t, command, args) {
  const gateway = await fakeGateway();
  const port = await freePort();
  const child = spawn(command, args, {
    cwd: examplesRoot,
    env: {
      ...process.env,
      OPENMEET_CLIENT_ID: CLIENT_ID,
      OPENMEET_CLIENT_SECRET: CLIENT_SECRET,
      OPENMEET_SIGNING_SECRET: SIGNING_SECRET,
      OPENMEET_URL: `${gateway.url}/`,
      PORT: String(port),
      PYTHONUNBUFFERED: "1",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let output = "";
  child.stdout.on("data", (chunk) => (output += chunk));
  child.stderr.on("data", (chunk) => (output += chunk));
  t.after(() => {
    child.kill();
    gateway.close();
  });
  await waitFor(() => /listening/i.test(output), 10_000);

  // Forged and stale events are refused before anything else happens.
  const event = mentionEvent(null);
  assert.equal((await deliver(port, event, { secret: "om_whsec_wrong" })).status, 401);
  assert.equal((await deliver(port, event, { timestamp: String(Math.floor(Date.now() / 1000) - 600) })).status, 401);
  assert.equal(gateway.calls.length, 0);

  // A signed mention is acknowledged at once and answered by streaming.
  const first = await deliver(port, event);
  assert.equal(first.status, 200);
  // node-echo answers "You said: …", python-echo "Python heard: …".
  await waitFor(() => gateway.calls.some((call) => call.tool === "edit_agent_message" && /: hello there$/.test(call.input.text)));
  const [token, post, ...edits] = gateway.calls;
  assert.equal(token.tool, "token");
  assert.equal(token.form.grant_type, "client_credentials");
  assert.equal(post.tool, "post_agent_message");
  assert.equal(post.ok, true);
  assert.equal(post.input.roomId, "GENERAL");
  assert.ok(edits.length >= 2, "the reply grows over several edits");
  assert.ok(edits.every((call) => call.tool === "edit_agent_message" && call.ok && call.input.messageId === "msg-1"));
  assert.ok(edits.every((call, index) => index === 0 || call.input.text.startsWith(edits[index - 1].input.text)), "each edit sends the whole text so far");

  // A retried delivery (same event id) is acknowledged but not acted on twice.
  const before = gateway.calls.length;
  assert.equal((await deliver(port, event)).status, 200);
  await new Promise((resolve) => setTimeout(resolve, 300));
  assert.equal(gateway.calls.length, before);

  // Thread replies go back into the thread.
  const threaded = mentionEvent("thread-9");
  assert.equal((await deliver(port, threaded)).status, 200);
  await waitFor(() => gateway.calls.filter((call) => call.tool === "post_agent_message").length === 2);
  assert.equal(gateway.calls.filter((call) => call.tool === "post_agent_message")[1].input.threadId, "thread-9");
}

test("examples/agents/node-echo verifies, replies and streams against the real schemas", async (t) => {
  await runStarter(t, process.execPath, ["node-echo/server.mjs"]);
});

const hasPython = spawnSync("python3", ["--version"]).status === 0;
test("examples/agents/python-echo verifies, replies and streams against the real schemas", { skip: !hasPython && "python3 not installed" }, async (t) => {
  await runStarter(t, "python3", ["python-echo/server.py"]);
});
