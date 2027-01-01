import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";
import { buildInternalJobRequest } from "./worker-integrity.mjs";

const jiti = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("..", import.meta.url)), "server-only": serverOnlyEmptyPath },
});
const { authorizeOperator, jobBatchLimit } = await jiti.import("../lib/http/operator.ts");
const secrets = Object.fromEntries(["jobs", "captions", "ingest"].map(role => [role, randomBytes(32).toString("hex")]));
const url = "https://meet.example.test/api/ai/jobs/run";

function request(token, body = "", type = "application/json") {
  const headers = { "content-type": type };
  if (token) headers.authorization = "Bearer " + token;
  return new Request(url, { method: "POST", headers, body });
}

test.beforeEach(() => {
  process.env.NODE_ENV = "production";
  process.env.OPENMEET_MULTI_TENANT = "1";
  process.env.AI_JOB_RUNNER_SECRET = secrets.jobs;
  process.env.CAPTIONS_FINALIZE_SECRET = secrets.captions;
  process.env.RECORDINGS_INGEST_SECRET = secrets.ingest;
});

test("operator roles only accept their own credential", async () => {
  for (const [role, secret] of Object.entries(secrets)) {
    assert.equal(authorizeOperator(request(null), role).status, 401);
    assert.equal(authorizeOperator(request("a"), role).status, 403);
    for (const token of Object.values(secrets)) {
      const denied = authorizeOperator(request(token), role);
      if (token === secret) assert.equal(denied, null);
      else {
        assert.equal(denied.status, 403);
        assert.equal(denied.headers.get("cache-control"), "no-store");
        assert.equal((await denied.text()).includes(secret), false);
      }
    }
  }
});

test("legacy development fallback never authorizes jobs on shared or production servers", () => {
  delete process.env.AI_JOB_RUNNER_SECRET;
  const status = () => authorizeOperator(request(secrets.captions), "jobs")?.status;
  assert.equal(status(), 503);
  process.env.NODE_ENV = "development";
  assert.equal(status(), 503);
  process.env.OPENMEET_MULTI_TENANT = "0";
  assert.equal(status(), undefined);
  process.env.NODE_ENV = "production";
  assert.equal(status(), 503);
});

test("short, absent and example secrets leave the shared service disabled", () => {
  for (const value of ["", "short", "replace-with-at-least-32-random-characters"]) {
    process.env.RECORDINGS_INGEST_SECRET = value;
    assert.equal(authorizeOperator(request(value), "ingest").status, 503);
  }
});

test("job batches validate credentials before reading bounded JSON", async () => {
  const read = (input) => jobBatchLimit(input, 2, 5);
  const job = (limit) => new Request(url, buildInternalJobRequest({ limit, secret: secrets.jobs }));
  assert.equal(await read(job(3)), 3);
  assert.equal(await read(job(99)), 5);
  assert.equal(await read(request(secrets.jobs)), 2);
  assert.equal(await read(request(secrets.jobs, "{}")), 2);
  const unauthorized = request(secrets.captions, "x".repeat(3000));
  assert.equal((await read(unauthorized)).status, 403);
  assert.equal(unauthorized.bodyUsed, false);
  assert.equal((await read(request(secrets.jobs, "x".repeat(2049)))).status, 413);
  assert.equal((await read(request(secrets.jobs, "{}", "text/plain"))).status, 415);
  for (const raw of ["{", "null", "[]", '{"limit":0}', '{"limit":2.5}', '{"limit":"4"}', '{"limit":1,"userId":"x"}']) {
    assert.equal((await read(request(secrets.jobs, raw))).status, 400);
  }
});
