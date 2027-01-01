import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";
import { test } from "node:test";
import { jiti, person, prisma } from "./team-fixtures.mjs";
import { recordingPartKey } from "../lib/recording/live-recording.mjs";

const { appendRecordingPart, CLOUD_BROWSER_RECORDING_BYTES, finalizeBrowserRecording } =
  await jiti.import("../lib/recording/live-recordings.ts");

async function recordingFor(owner, data = {}) {
  const meeting = await prisma.meeting.create({
    data: { organizationId: owner.organizationId, organizerId: owner.id, slug: randomUUID(), title: "Stand-up" },
  });
  return prisma.recording.create({
    data: {
      meetingId: meeting.id, objectKey: randomUUID(), sizeBytes: 0n, source: "browser", startedAt: new Date(),
      startedById: owner.id, status: "recording", ...data,
    },
  });
}

// Exercise the real S3 client against loopback. The store only implements
// HEAD and conditional PUT so a regression cannot silently replace media.
async function temporaryBucket(t) {
  const objects = new Map();
  const writes = [];
  const server = createServer(async (request, response) => {
    const key = new URL(request.url, "http://localhost").pathname.split("/").slice(2).join("/");
    if (request.method === "HEAD") {
      response.writeHead(!key || objects.has(key) ? 200 : 404, { "Content-Length": objects.get(key)?.length ?? 0 });
      response.end();
      return;
    }
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    writes.push(key);
    if (request.method !== "PUT" || request.headers["if-none-match"] !== "*") {
      response.writeHead(400).end();
    } else if (objects.has(key)) {
      response.writeHead(412, { "Content-Type": "application/xml" }).end("<Error><Code>PreconditionFailed</Code></Error>");
    } else {
      objects.set(key, Buffer.concat(chunks));
      response.writeHead(200).end();
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  Object.assign(process.env, {
    S3_ACCESS_KEY_ID: "fixture", S3_SECRET_ACCESS_KEY: "fixture", S3_BUCKET: "test", S3_REGION: "us-east-1",
    S3_ENDPOINT: `http://127.0.0.1:${server.address().port}`,
  });
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  return { objects, writes };
}

test("concurrent uploads commit one chunk, retries keep the original bytes and the byte limit runs before storage", async (t) => {
  const { objects, writes } = await temporaryBucket(t);
  const user = await person("Host");
  const row = await recordingFor(user);
  const upload = (sequence, ...bytes) => appendRecordingPart({
    data: Uint8Array.from(bytes), meetingId: row.meetingId, recordingId: row.id, sequence, user,
  });
  const stored = () => prisma.recording.findUniqueOrThrow({ where: { id: row.id } });
  const attempts = await Promise.all([upload(0, 1, 2), upload(0, 3, 4, 5)]);
  assert.equal(attempts.filter((result) => result.duplicate).length, 1);
  const key = recordingPartKey(row.objectKey, 0);
  const committed = objects.get(key);
  assert.ok(committed?.length === 2 || committed?.length === 3);
  assert.equal((await stored()).partBytes, BigInt(committed.length));
  const puts = writes.length;
  assert.equal((await upload(0, 9)).duplicate, true);
  assert.equal(objects.get(key), committed);
  assert.equal(writes.length, puts);
  // Simulate the object reaching storage before a database connection failed.
  objects.set(recordingPartKey(row.objectKey, 1), Buffer.from([10, 11]));
  await upload(1, 12);
  assert.equal((await stored()).partBytes, BigInt(committed.length + 2));
  assert.equal((await stored()).partCount, 2);
  await prisma.recording.update({ data: { partBytes: BigInt(CLOUD_BROWSER_RECORDING_BYTES) }, where: { id: row.id } });
  await assert.rejects(upload(2, 13), { code: "limit_reached" });
  assert.equal(writes.length, puts + 1);
});

test("a stale assembly claim cannot process another worker's recording", async () => {
  const user = await person("Host");
  const claim = new Date();
  const row = await recordingFor(user, { endedAt: claim, status: "ingesting" });
  const stored = () => prisma.recording.findUniqueOrThrow({ where: { id: row.id } });
  await finalizeBrowserRecording(row.id, { claim: new Date(claim.getTime() - 1) });
  assert.equal((await stored()).failedAt, null);
  assert.deepEqual((await stored()).endedAt, claim);
  // A current claim handles the empty capture exactly once.
  await finalizeBrowserRecording(row.id, { claim });
  assert.ok((await stored()).failedAt);
  assert.match((await stored()).failureReason, /No video reached the server/);
});
