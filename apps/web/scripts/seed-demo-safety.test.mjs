import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));

test("seed-stress refuses direct execution without its own opt-in", () => {
  const result = spawnSync(process.execPath, [path.join(scriptDir, "seed-stress.mjs"), "--cleanup"], {
    encoding: "utf8",
    env: { ...process.env, OPENMEET_SEED_DEMO: "1", OPENMEET_SEED_STRESS: "0" },
  });
  assert.notEqual(result.status, 0);
  assert.match(`${result.stdout}\n${result.stderr}`, /Stress seeding is disabled\. Set OPENMEET_SEED_STRESS=1/);
});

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
