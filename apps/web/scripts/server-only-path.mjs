import { createRequire } from "node:module";
import path from "node:path";

// Path to server-only's no-op module, used to alias "server-only" in jiti-based tests.
// Resolved at runtime because npm workspaces hoist the package to the repo root.
export const serverOnlyEmptyPath = path.join(
  path.dirname(createRequire(import.meta.url).resolve("server-only")),
  "empty.js",
);
