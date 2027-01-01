import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

const installer = fileURLToPath(new URL("../../../scripts/install.sh", import.meta.url));
const checkSettings = fileURLToPath(new URL("check-team-settings.mjs", import.meta.url));
const cloud = [
  "--set", "OPENMEET_MULTI_TENANT=1",
  "--set", "OPENMEET_EMAIL_OTP=1",
  "--set", "OPENMEET_EMAIL_FROM=meet@example.test",
  "--set", "OPENMEET_SMTP_HOST=smtp.example.test",
  "--set", "OPENMEET_SMTP_PORT=465",
];

// No daemon, pulls, builds or running containers. Only the read-only Compose
// config command uses the real CLI in CI. Run the real worker preflight locally.
function installation(t) {
  const dir = mkdtempSync(join(tmpdir(), "openmeet install-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const commands = join(dir, "commands");
  const envFile = join(dir, ".env");
  writeFileSync(join(dir, "docker"), `#!/bin/bash
set -eu
echo "$*" >> "$INSTALL/commands"
case "$*" in
  "compose version --short") echo 2.40.3 ;;
  *" config --quiet")
    if [[ -n "$TEST_DOCKER" ]]; then
      "$TEST_DOCKER" compose --project-directory "$INSTALL" -f "$INSTALL/docker-compose.yml" \\
        --profile captions --profile recording config --quiet
    fi ;;
  *" run --rm --no-deps -T worker npm run check:teams -- --require-shared")
    export BETTER_AUTH_URL=https://meet.example.test
    node --env-file="$INSTALL/.env" --experimental-strip-types "$CHECK_SETTINGS" --require-shared ;;
  *" ps --status running -q "*) echo "$RUNNING" ;;
  "inspect --format "*shared) echo yes ;;
esac
`, { mode: 0o700 });
  return (args, running = "") => {
    writeFileSync(commands, "");
    const result = spawnSync("bash", [installer, "--dir", dir, "--yes", "--domain", "meet.example.test",
      "--email", "admin@example.test", ...args], {
      encoding: "utf8",
      cwd: dir,
      env: {
        PATH: dir + ":" + process.env.PATH,
        HOME: dir,
        INSTALL: dir,
        CHECK_SETTINGS: checkSettings,
        RUNNING: running,
        TEST_DOCKER: process.env.OPENMEET_TEST_DOCKER ?? "",
        // A value inherited from the operator's shell must never activate a database.
        OPENMEET_MULTI_TENANT: "1",
        ENTRA_CLIENT_ID: "",
        RESEND_API_KEY: "",
      },
    });
    assert.ifError(result.error);
    assert.equal(statSync(envFile).mode & 0o777, 0o600);
    return {
      status: result.status,
      output: result.stdout + result.stderr,
      calls: readFileSync(commands, "utf8"),
      settings: parseEnv(readFileSync(envFile, "utf8")),
    };
  };
}

test("a default install stays single-workspace and keeps its secrets on upgrade", (t) => {
  const run = installation(t);
  const first = run([]);
  assert.equal(first.status, 0, first.output);
  assert.equal(first.settings.OPENMEET_MULTI_TENANT, "0");
  assert.match(first.output, /Team access code/);
  assert.doesNotMatch(first.calls, /check:teams/);
  const upgraded = run(["--upgrade", "--with-recording"]);
  assert.equal(upgraded.status, 0, upgraded.output);
  assert.equal(upgraded.settings.OPENMEET_SESSION_SECRET, first.settings.OPENMEET_SESSION_SECRET);
  assert.equal(upgraded.settings.BETTER_AUTH_SECRET, first.settings.BETTER_AUTH_SECRET);
  assert.notEqual(upgraded.settings.OPENMEET_SESSION_SECRET, first.settings.BETTER_AUTH_SECRET);
  assert.equal(upgraded.settings.COMPOSE_PROFILES, "recording");
});

test("validate shared sign-in before draining older replicas, only on first activation", (t) => {
  const run = installation(t);
  const staged = run([...cloud, "--no-start"]);
  assert.equal(staged.status, 0, staged.output);
  assert.match(staged.output, /back up the database/);
  assert.doesNotMatch(staged.calls, /check:teams| pull | up | stop /);
  const upgrade = run(["--upgrade"], "shared\nlegacy");
  assert.equal(upgrade.status, 0, upgrade.output);
  assert.match(upgrade.calls, /check:teams -- --require-shared[\s\S]+ stop web worker collab meeting-agent[\s\S]+ up -d/);
  assert.ok(!upgrade.output.includes(upgrade.settings.OPENMEET_ACCESS_CODE));
  assert.doesNotMatch(upgrade.output, /Team access code/);
  const repeat = run(["--upgrade"], "shared");
  assert.equal(repeat.status, 0, repeat.output);
  assert.match(repeat.calls, /check:teams[\s\S]+ up -d/);
  assert.doesNotMatch(repeat.calls, / stop web/);
});

test("failed cloud preflight leaves running services alone", (t) => {
  const run = installation(t);
  const original = run([]);
  assert.equal(original.status, 0, original.output);
  const result = run([...cloud, "--set", "OPENMEET_SMTP_PORT=587", "--set", "OPENMEET_SMTP_TLS="], "legacy");
  assert.notEqual(result.status, 0);
  assert.match(result.output, /OPENMEET_SMTP_TLS/);
  assert.deepEqual(result.settings, original.settings);
  assert.doesNotMatch(result.calls, / up | stop | rm /);
});

test("settings must have a valid key and stay on a single line", (t) => {
  const run = installation(t);
  const literal = run(["--set", "NOTE=one", "--set", "NOTE=two\\nOPENMEET_MULTI_TENANT=1"]);
  assert.equal(literal.status, 0, literal.output);
  assert.equal(literal.settings.OPENMEET_MULTI_TENANT, "0");
  for (const value of ["bad.key=1", "NOTE=hello\nOPENMEET_MULTI_TENANT=1", "OPENMEET_MULTI_TENANT=yes"]) {
    const result = run(["--set", value]);
    assert.notEqual(result.status, 0);
    assert.doesNotMatch(result.calls, / up | stop | rm /);
  }
});
