import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));

test("seed-demo refuses direct execution without the explicit opt-in", () => {
  const result = spawnSync(process.execPath, [path.join(scriptDir, "seed-demo.mjs")], {
    encoding: "utf8",
    env: {
      ...process.env,
      OPENMEET_SEED_DEMO: "0",
    },
  });

  assert.notEqual(result.status, 0);
  assert.match(
    `${result.stdout}\n${result.stderr}`,
    /Demo seeding is disabled\. Set OPENMEET_SEED_DEMO=1/,
  );
});
