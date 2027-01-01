#!/usr/bin/env node
// OpenMeet meeting agent: joins live meeting rooms as "OpenMeet AI", produces
// live captions, saves the transcript and speaks translations.
// See lib/speech/agent.ts. Started by scripts/dev-services.sh and start-all.sh.
//
// Env: LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET, DATABASE_URL,
// SPEECH_PROVIDER (+ provider settings), LLM settings for translation.
// MEETING_AGENT_PORT (default 8791) serves GET /health and POST /wake on
// MEETING_AGENT_HOST (default 127.0.0.1; the compose stack sets 0.0.0.0 on
// its internal network). The portal calls /wake when someone turns captions on.

import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import dotenv from "dotenv";

import { serverOnlyEmptyPath } from "./server-only-path.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));

// Same precedence as Next: real environment first, then .env.local, then .env.
dotenv.config({ path: path.join(portalRoot, ".env.local"), quiet: true });
dotenv.config({ path: path.join(portalRoot, ".env"), quiet: true });

const jiti = createJiti(import.meta.url, {
  alias: { "server-only": serverOnlyEmptyPath },
  tsconfigPaths: path.join(portalRoot, "tsconfig.json"),
});

const { verifyWorkspaceInstallation } = await jiti.import(path.join(portalRoot, "lib/workspaces/startup.ts"));
await verifyWorkspaceInstallation();

const { createMeetingAgent } = await jiti.import(path.join(portalRoot, "lib/speech/agent.ts"));

const agent = createMeetingAgent({
  pollMs: Number(process.env.MEETING_AGENT_POLL_MS) || 3000,
});
agent.start();

const port = Number(process.env.MEETING_AGENT_PORT) || 8791;
const server = http.createServer((request, response) => {
  if (request.method === "GET" && request.url === "/health") {
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify(agent.describe()));
    return;
  }
  if (request.method === "POST" && request.url === "/wake") {
    agent.wake();
    response.writeHead(204);
    response.end();
    return;
  }
  response.writeHead(404);
  response.end();
});
const host = process.env.MEETING_AGENT_HOST?.trim() || "127.0.0.1";
server.listen(port, host, () => {
  console.log(`[meeting-agent] control on http://${host}:${port}`);
});

async function shutdown() {
  server.close();
  await agent.stop().catch(() => undefined);
  // Let finalize timers run.
  setTimeout(() => process.exit(0), 2500).unref();
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
