import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const read = (file) => readFile(`${portalRoot}/${file}`, "utf8");

test("a person without a time zone gets the browser's, never replacing a chosen one", async () => {
  // Server-rendered times (admin, agents) and agent answers fell back to UTC
  // because new accounts have no User.timeZone.
  const route = await read("app/api/profile/time-zone/route.ts");
  assert.match(route, /where: \{ id: user\.id, timeZone: null \}/u);
  assert.match(route, /new Intl\.DateTimeFormat\("en", \{ timeZone: value \}\)/u);
  assert.match(route, /user\.sessionScope === "invite"/u);
  const layout = await read("app/(portal)/layout.tsx");
  assert.match(layout, /<TimeZoneSync missing=\{!profile\?\.timeZone\} \/>/u);
  const runtime = await read("lib/agents/runtime.ts");
  assert.match(runtime, /Tool results give times as UTC instants\. Always state dates and times in/u);
});
