#!/usr/bin/env node
// OpenMeet collab server: real-time co-editing for Spaces (Yjs over
// WebSocket, Hocuspocus). See lib/spaces/collab-server.ts. Started by
// scripts/dev-services.sh and start-all.sh in development and by the
// `collab` service of deploy/docker-compose.yml (worker image).
//
// Env: DATABASE_URL, S3_* (to import files), COLLAB_TOKEN_SECRET (or
// BETTER_AUTH_SECRET, from which a key is derived), COLLAB_PORT (default 8794),
// COLLAB_HOST (default 127.0.0.1; the compose stack sets 0.0.0.0 on its
// internal network). Browsers reach it at COLLAB_PUBLIC_URL (the web app
// hands that URL out with each token).

import path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import dotenv from "dotenv";

import { serverOnlyEmptyPath } from "./server-only-path.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));

// Same precedence as Next in development: real environment first, then the
// development overrides, then .env.local, then .env.
if (process.env.NODE_ENV !== "production") {
  dotenv.config({ path: path.join(portalRoot, ".env.development.local"), quiet: true });
}
dotenv.config({ path: path.join(portalRoot, ".env.local"), quiet: true });
dotenv.config({ path: path.join(portalRoot, ".env"), quiet: true });

const jiti = createJiti(import.meta.url, {
  alias: { "server-only": serverOnlyEmptyPath },
  tsconfigPaths: path.join(portalRoot, "tsconfig.json"),
});

const { verifyWorkspaceInstallation } = await jiti.import(path.join(portalRoot, "lib/workspaces/startup.ts"));
await verifyWorkspaceInstallation();

const { createCollabServer } = await jiti.import(path.join(portalRoot, "lib/spaces/collab-server.ts"));

const port = Number(process.env.COLLAB_PORT) || 8794;
const host = process.env.COLLAB_HOST?.trim() || "127.0.0.1";
const server = createCollabServer({ host, port });
await server.listen();
console.log(`[collab] listening on ws://${host}:${port}`);

let stopping = false;
async function shutdown() {
  if (stopping) return;
  stopping = true;
  // Flushes pending stores so no edit is lost on restart.
  await server.destroy().catch((error) => console.error("[collab] shutdown", error));
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
