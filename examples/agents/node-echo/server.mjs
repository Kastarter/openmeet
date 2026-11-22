// Minimal OpenMeet agent: verifies the signature, gets a token, echoes back.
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

async function handle(event) {
  if (event.type === "agent.ping") return; // "Send test event" from the agent page.
  const text = event.message.text.replace(new RegExp(`@${event.agent.username}\\b`, "g"), "").trim();
  await callTool("post_agent_message", {
    roomId: event.conversation.roomId,
    text: `You said: ${text || "(nothing)"}`,
    ...(event.conversation.threadId ? { threadId: event.conversation.threadId } : {}),
  });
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
    // Answer fast; OpenMeet waits 10 seconds at most. Reply through the API.
    response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ received: event.id }));
    handle(event).catch((error) => console.error(error.message));
  });
}).listen(PORT, () => console.log(`node-echo listening on http://localhost:${PORT}`));
