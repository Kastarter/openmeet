import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { AccessToken, EgressStatus, WebhookReceiver } from "livekit-server-sdk";
import { createHash } from "node:crypto";

import {
  computeRecordingLayout,
  DEFAULT_MAX_RECORDING_SECONDS,
  EGRESS_STATUS,
  egressOutcome,
  isRecordingStale,
  normalizeRecordingContentType,
  parseMaxRecordingSeconds,
  parseEgressEnabled,
  parsePartSequence,
  pickRecorderMimeType,
  recorderTransition,
  RECORDING_DISABLED_MESSAGE,
  recordingPermission,
  recordingLimitReached,
  recordingObjectKey,
  recordingPartKey,
  RECORDING_MAX_PARTS,
  resolveRecordingDuration,
  resolveRecordingMode,
} from "../lib/recording/live-recording.mjs";

test("auto picks Egress only when the Egress service is configured", () => {
  const own = { hosted: false, liveKitServer: true, storage: true };
  // No LIVEKIT_EGRESS_ENABLED (the compose profile is off): the host's browser records.
  assert.equal(resolveRecordingMode({ ...own, requested: "auto" }), "browser");
  assert.equal(resolveRecordingMode({ ...own, egressEnabled: false }), "browser");
  assert.equal(resolveRecordingMode({ ...own, egressEnabled: true, requested: "auto" }), "egress");
  // Explicit choices and off still win.
  assert.equal(resolveRecordingMode({ ...own, egressEnabled: false, requested: "egress" }), "egress");
  assert.equal(resolveRecordingMode({ ...own, egressEnabled: true, requested: "browser" }), "browser");
  assert.equal(resolveRecordingMode({ ...own, egressEnabled: true, requested: "off" }), "off");
  assert.equal(resolveRecordingMode({ ...own, egressEnabled: true, storage: false }), "off");
  // A hosted LiveKit never has Egress.
  assert.equal(resolveRecordingMode({ egressEnabled: true, hosted: true, liveKitServer: false, storage: true }), "browser");

  for (const value of ["true", "TRUE", " 1 ", "yes", "on"]) assert.equal(parseEgressEnabled(value), true, value);
  for (const value of [undefined, "", "false", "0", "no", "off", "enabled"]) {
    assert.equal(parseEgressEnabled(value), false, String(value));
  }
});

test("recording permission: deployment mode, then the org switch, then the host role", () => {
  assert.deepEqual(recordingPermission({ mode: "browser", organizationAllowed: true, role: "host" }), {
    allowed: true,
    reason: null,
  });
  assert.equal(recordingPermission({ mode: "browser", organizationAllowed: false, role: "host" }).reason, "recording_disabled");
  assert.equal(recordingPermission({ mode: "egress", organizationAllowed: true, role: "participant" }).reason, "host_required");
  // RECORDING_MODE=off overrides the org switch.
  assert.equal(recordingPermission({ mode: "off", organizationAllowed: true, role: "host" }).reason, "recording_unavailable");
  assert.equal(recordingPermission({ mode: "off", organizationAllowed: false, role: "host" }).reason, "recording_unavailable");
  assert.match(RECORDING_DISABLED_MESSAGE, /turned off for your organization/);
});

test("recording mode follows the LiveKit backend and storage", () => {
  const base = { egressEnabled: true, hosted: false, liveKitServer: true, storage: true };
  assert.equal(resolveRecordingMode({ ...base, requested: undefined }), "egress");
  assert.equal(resolveRecordingMode({ ...base, hosted: true, liveKitServer: false }), "browser");
  assert.equal(resolveRecordingMode({ ...base, requested: "browser" }), "browser");
  assert.equal(resolveRecordingMode({ ...base, requested: "OFF" }), "off");
  assert.equal(resolveRecordingMode({ ...base, storage: false }), "off");
  // Egress needs our own server API.
  assert.equal(resolveRecordingMode({ ...base, hosted: true, requested: "egress" }), "off");
  assert.equal(resolveRecordingMode({ hosted: false, liveKitServer: false, storage: true }), "off");
});

test("content types keep only MP4 and WebM, without codec parameters", () => {
  assert.deepEqual(normalizeRecordingContentType("video/mp4;codecs=avc1,opus"), {
    contentType: "video/mp4",
    extension: "mp4",
  });
  assert.deepEqual(normalizeRecordingContentType(" Video/WebM; codecs=vp9,opus"), {
    contentType: "video/webm",
    extension: "webm",
  });
  assert.equal(normalizeRecordingContentType("video/x-matroska"), null);
  assert.equal(normalizeRecordingContentType("text/html"), null);
  assert.equal(normalizeRecordingContentType(undefined), null);
});

test("object keys are confined to the recordings prefix and chunks sort in order", () => {
  const key = recordingObjectKey("../team sync", "abc/../x", "mp4");
  assert.equal(key, "recordings/team-sync/abc-..-x.mp4");
  assert.equal(key.split("/").length, 3);
  assert.ok(key.split("/").every((segment) => segment !== ".." && segment !== "."));
  const parts = [10, 2, 1].map((sequence) => recordingPartKey("recordings/s/r.webm", sequence));
  assert.deepEqual([...parts].sort(), [parts[2], parts[1], parts[0]]);
  assert.equal(recordingPartKey("recordings/s/r.webm", 7), "recordings/s/r.webm.parts/000007");
});

test("chunk sequence numbers are bounded integers", () => {
  assert.equal(parsePartSequence("0"), 0);
  assert.equal(parsePartSequence("42"), 42);
  assert.equal(parsePartSequence(String(RECORDING_MAX_PARTS)), null);
  for (const bad of ["-1", "1.5", "1e3", "", " 1", "abc", null]) {
    assert.equal(parsePartSequence(bad), null, String(bad));
  }
});

test("maximum length, staleness and duration", () => {
  assert.equal(parseMaxRecordingSeconds(undefined), DEFAULT_MAX_RECORDING_SECONDS);
  assert.equal(parseMaxRecordingSeconds("90"), 5400);
  assert.equal(parseMaxRecordingSeconds("-5"), DEFAULT_MAX_RECORDING_SECONDS);

  const startedAt = new Date("2026-11-27T10:00:00Z");
  const now = startedAt.getTime();
  assert.equal(recordingLimitReached({ maxSeconds: 60, now: now + 59_000, startedAt }), false);
  assert.equal(recordingLimitReached({ maxSeconds: 60, now: now + 60_000, startedAt }), true);

  assert.equal(isRecordingStale({ lastPartAt: null, now: now + 10_000, startedAt }), false);
  assert.equal(isRecordingStale({ lastPartAt: null, now: now + 91_000, startedAt }), true);
  assert.equal(
    isRecordingStale({ lastPartAt: new Date(now + 80_000), now: now + 100_000, startedAt }),
    false,
  );

  // Probed wins, then reported, then wall clock; clamped to the limit.
  assert.equal(resolveRecordingDuration({ endedAt: now + 600_000, probed: 312.4, reported: 300, startedAt }), 312);
  assert.equal(resolveRecordingDuration({ endedAt: now + 600_000, probed: null, reported: 300, startedAt }), 300);
  assert.equal(resolveRecordingDuration({ endedAt: now + 600_000, startedAt }), 600);
  assert.equal(resolveRecordingDuration({ endedAt: now + 600_000, maxSeconds: 120, startedAt }), 120);
  assert.equal(resolveRecordingDuration({ endedAt: null, startedAt: null }), 0);
});

test("recorder state machine", () => {
  let state = "idle";
  for (const [event, expected] of [
    ["stop", "idle"],
    ["start", "starting"],
    ["start", "starting"],
    ["started", "recording"],
    ["stop", "stopping"],
    ["stopped", "idle"],
    ["start", "starting"],
    ["fail", "failed"],
    ["start", "starting"],
    ["started", "recording"],
    ["fail", "failed"],
    ["reset", "idle"],
    ["fail", "idle"],
  ]) {
    state = recorderTransition(state, event);
    assert.equal(state, expected, `${event} -> ${expected}`);
  }
});

test("layout: grid of cameras fits inside the frame without overlap", () => {
  for (let count = 1; count <= 12; count += 1) {
    const tiles = Array.from({ length: count }, (_, index) => ({ id: `p${index}`, kind: "camera" }));
    const rects = computeRecordingLayout({ height: 720, tiles, width: 1280 });
    assert.equal(rects.length, Math.min(count, 9));
    for (const rect of rects) {
      assert.ok(rect.x >= 0 && rect.y >= 0, `count ${count}`);
      assert.ok(rect.x + rect.width <= 1280 && rect.y + rect.height <= 720, `count ${count}`);
    }
    for (let a = 0; a < rects.length; a += 1) {
      for (let b = a + 1; b < rects.length; b += 1) {
        const [l, r] = [rects[a], rects[b]];
        const overlap = l.x < r.x + r.width && r.x < l.x + l.width && l.y < r.y + r.height && r.y < l.y + l.height;
        assert.equal(overlap, false, `count ${count}: ${l.id} overlaps ${r.id}`);
      }
    }
  }
});

test("layout: a screen share takes the main area with cameras beside it", () => {
  const rects = computeRecordingLayout({
    height: 720,
    tiles: [
      { id: "s", kind: "screen" },
      ...Array.from({ length: 6 }, (_, index) => ({ id: `c${index}`, kind: "camera" })),
    ],
    width: 1280,
  });
  assert.equal(rects[0].id, "s");
  assert.equal(rects.length, 5);
  assert.ok(rects[0].width > 900);
  for (const rect of rects.slice(1)) assert.ok(rect.x >= rects[0].width);
  assert.deepEqual(computeRecordingLayout({ height: 720, tiles: [{ id: "s", kind: "screen" }], width: 1280 }), [
    { height: 720, id: "s", kind: "screen", width: 1280, x: 0, y: 0 },
  ]);
  assert.deepEqual(computeRecordingLayout({ height: 720, tiles: [], width: 1280 }), []);
});

test("MediaRecorder type prefers MP4, then WebM", () => {
  assert.equal(pickRecorderMimeType((type) => type.startsWith("video/webm")), "video/webm;codecs=vp9,opus");
  assert.equal(pickRecorderMimeType(() => true), "video/mp4;codecs=avc1,opus");
  assert.equal(pickRecorderMimeType(() => false), null);
  assert.equal(
    pickRecorderMimeType(() => {
      throw new Error("unsupported");
    }),
    null,
  );
});

test("egress outcome maps LiveKit results to the Recording row", () => {
  assert.deepEqual(
    egressOutcome({
      fileResults: [{ duration: 125_600_000_000n, size: 9_000_000n }],
      status: EGRESS_STATUS.COMPLETE,
    }),
    { durationSeconds: 126, limitReached: false, ok: true, sizeBytes: 9_000_000 },
  );
  assert.equal(
    egressOutcome({ fileResults: [{ duration: 1n, size: 10n }], status: EGRESS_STATUS.LIMIT_REACHED }).ok,
    true,
  );
  assert.deepEqual(egressOutcome({ error: "Start signal not received", status: EGRESS_STATUS.FAILED }), {
    ok: false,
    reason: "Start signal not received",
  });
  assert.equal(egressOutcome({ fileResults: [{ size: 0n }], status: EGRESS_STATUS.COMPLETE }).ok, false);
  assert.equal(egressOutcome({ status: EGRESS_STATUS.ABORTED }).ok, false);
  assert.equal(egressOutcome(null).ok, false);
  // Our constants match the protocol enum.
  assert.equal(EGRESS_STATUS.COMPLETE, EgressStatus.EGRESS_COMPLETE);
  assert.equal(EGRESS_STATUS.LIMIT_REACHED, EgressStatus.EGRESS_LIMIT_REACHED);
});

test("a signed egress_ended webhook verifies and maps; a forged one is refused", async () => {
  const apiKey = "devkey";
  const apiSecret = "a-test-secret-that-is-long-enough-123456";
  // The body LiveKit posts: protobuf JSON (enum names, int64 as strings).
  const body = JSON.stringify({
    egressInfo: {
      egressId: "EG_test",
      fileResults: [{ duration: "61000000000", filename: "recordings/s/r.mp4", size: "4096" }],
      status: "EGRESS_COMPLETE",
    },
    event: "egress_ended",
    id: "EV_test",
  });
  const token = new AccessToken(apiKey, apiSecret);
  token.sha256 = createHash("sha256").update(body).digest("base64");
  const authorization = await token.toJwt();

  const received = await new WebhookReceiver(apiKey, apiSecret).receive(body, authorization);
  assert.equal(received.event, "egress_ended");
  assert.deepEqual(egressOutcome(received.egressInfo), {
    durationSeconds: 61,
    limitReached: false,
    ok: true,
    sizeBytes: 4096,
  });

  await assert.rejects(new WebhookReceiver(apiKey, apiSecret).receive(`${body} `, authorization));
  await assert.rejects(new WebhookReceiver(apiKey, "another-secret-that-is-long-enough-0000").receive(body, authorization));
});

test("routes keep the access rules: host-only writes, chunk owner checks, signed webhook", async () => {
  const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
  const state = await read("app/api/meetings/[id]/recording/route.ts");
  assert.match(state, /resolveMeetingCallAccess/);
  assert.match(state, /access\.role === "host"/);
  const parts = await read("app/api/meetings/[id]/recording/parts/route.ts");
  assert.match(parts, /startedById: user\.id/);
  assert.match(parts, /meetingId/);
  const webhook = await read("app/api/livekit/webhook/route.ts");
  assert.match(webhook, /WebhookReceiver/);
  const scope = await read("lib/session-scope.ts");
  assert.match(scope, /"recording"/);
  assert.match(scope, /"recording\/parts"/);
  const migration = await read("prisma/migrations/20261127130000_live_call_recording/migration.sql");
  assert.match(migration, /CREATE UNIQUE INDEX "Recording_one_live_capture_per_meeting"/);
  assert.doesNotMatch(migration, /DROP |ALTER COLUMN/);
});

test("the org switch: start refuses with 403, state hides the control, off stops and saves", async () => {
  const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
  const [state, service, orgAdmin, config, schema, migration] = await Promise.all([
    read("app/api/meetings/[id]/recording/route.ts"),
    read("lib/recording/live-recordings.ts"),
    read("lib/org-admin/service.ts"),
    read("lib/recording/config.ts"),
    read("prisma/schema.prisma"),
    read("prisma/migrations/20261128090000_org_recording_allowed/migration.sql"),
  ]);
  // GET: canRecord comes from the shared permission rule.
  assert.match(state, /recordingPermission\(\{ mode, organizationAllowed, role: access\.role \}\)/);
  assert.match(state, /disabledByOrganization: !organizationAllowed/);
  // POST start: 403 with the clear message, before the rate limit.
  assert.ok(state.indexOf('"recording_disabled"') < state.indexOf("consumeRateLimit({"));
  assert.match(state, /error: "recording_disabled", message: RECORDING_DISABLED_MESSAGE \}, 403/);
  // Stop never checks the switch, so a recording can always be ended and saved.
  assert.doesNotMatch(state.slice(state.indexOf("const stopped = await stopMeetingRecording")), /isRecordingAllowedForMeeting/);
  // The service refuses too, and the sweep stops captures that raced the switch.
  assert.match(service, /new RecordingError\("recording_disabled", 403, RECORDING_DISABLED_MESSAGE\)/);
  assert.match(service, /const disallowed = [^\n]+isRecordingAllowedForMeeting\(row\.meetingId\)/);
  // Turning it off stops (finalizes) live captures; nothing is deleted.
  const stopOrg = service.slice(service.indexOf("export async function stopOrganizationRecordings"));
  assert.match(stopOrg.slice(0, 1200), /stopMeetingRecording\(/);
  assert.doesNotMatch(stopOrg.slice(0, 1200), /deletedAt|deleteRecordingObjects/);
  assert.match(orgAdmin, /allowed \? \[\] : await stopOrganizationRecordings\(organizationId\)/);
  // Egress only when configured.
  assert.match(config, /parseEgressEnabled\(process\.env\.LIVEKIT_EGRESS_ENABLED\)/);
  // Default on, additive migration.
  assert.match(schema, /recordingAllowed Boolean\s+@default\(true\)/);
  assert.match(migration, /ADD COLUMN "recordingAllowed" BOOLEAN NOT NULL DEFAULT true/);
  // The only drop is the audit check, re-added wider in the same statement.
  assert.deepEqual(migration.match(/DROP [^\n]+/g), ['DROP CONSTRAINT "OrgAdminAudit_action_check",']);
  for (const action of ["member.deactivated", "member.demoted", "member.promoted", "member.reactivated"]) {
    assert.match(migration, new RegExp(`'${action.replace(".", "\\.")}'`));
  }
  assert.match(migration, /'settings\.recording_allowed'/);
  assert.doesNotMatch(migration, /ALTER COLUMN|UPDATE |DELETE /);
});

test("deploy: Egress and Redis are opt-in behind the recording profile", async () => {
  const read = (path) => readFile(new URL(`../../../${path}`, import.meta.url), "utf8");
  const [compose, install, envExample] = await Promise.all([
    read("deploy/docker-compose.yml"),
    read("scripts/install.sh"),
    read("deploy/.env.example"),
  ]);
  const block = (name) => compose.match(new RegExp(`\\n  ${name}:\\n([\\s\\S]+?)\\n\\n`))?.[1] ?? "";
  assert.match(block("egress"), /profiles: \["recording"\]/);
  assert.match(block("redis"), /profiles: \["recording"\]/);
  // LiveKit starts without Redis when the profile is off.
  assert.match(block("livekit"), /address: "\$\{LIVEKIT_REDIS_ADDRESS:-\}"/);
  assert.match(block("livekit"), /redis:\n\s+condition: service_healthy\n\s+required: false/);
  assert.match(install, /--with-recording\)/);
  assert.match(install, /LIVEKIT_EGRESS_ENABLED/);
  assert.match(envExample, /^LIVEKIT_EGRESS_ENABLED=/m);
});

test("a completed egress without fileResults is checked against the bucket before failing", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../lib/recording/live-recordings.ts", import.meta.url), "utf8");
  // LiveKit Cloud reported COMPLETE with no fileResults while the MP4 was stored.
  assert.match(source, /!outcome\.ok && egressNeedsBucketCheck\(info\)[\s\S]*?recordingObjectSize\(row\.objectKey\)/u);
  assert.match(source, /if \(stored && stored > 0\) \{\s*outcome = bucketEgressOutcome\(info, stored, row\.startedAt\?\.getTime\(\)\);/u);
  const storage = await readFile(new URL("../lib/storage.ts", import.meta.url), "utf8");
  assert.match(storage, /export async function recordingObjectSize\(objectKey: string\): Promise<number \| null>/u);
});

test("the bucket check covers empty and zero-size file results and keeps limit reached", async () => {
  const { bucketEgressOutcome, egressNeedsBucketCheck } = await import(
    "../lib/recording/live-recording.mjs"
  );
  const complete = EGRESS_STATUS.COMPLETE;
  const limit = EGRESS_STATUS.LIMIT_REACHED;
  assert.equal(egressNeedsBucketCheck({ fileResults: [], status: complete }), true);
  assert.equal(egressNeedsBucketCheck({ status: complete }), true);
  // A file entry of size 0 used to skip the check and fail the recording.
  assert.equal(egressNeedsBucketCheck({ fileResults: [{ size: 0 }], status: complete }), true);
  assert.equal(egressNeedsBucketCheck({ fileResults: [{ size: 0n }], status: limit }), true);
  assert.equal(egressNeedsBucketCheck({ fileResults: [{ size: 10 }], status: complete }), false);
  assert.equal(egressNeedsBucketCheck({ fileResults: [], status: EGRESS_STATUS.ABORTED }), false);

  // Limit reached is reported, not hard-coded false.
  const limited = bucketEgressOutcome(
    { endedAt: 7_000_000_000n, fileResults: [{ size: 0 }], startedAt: 1_000_000_000n, status: limit },
    2048,
    null,
  );
  assert.deepEqual(limited, { durationSeconds: 6, limitReached: true, ok: true, sizeBytes: 2048 });
  assert.equal(bucketEgressOutcome({ status: complete }, 10, null).limitReached, false);
  // A file duration wins; without times the row start is used.
  assert.equal(
    bucketEgressOutcome({ fileResults: [{ duration: 42_000_000_000n, size: 0 }], status: complete }, 1, null)
      .durationSeconds,
    42,
  );
  assert.equal(bucketEgressOutcome({ status: complete }, 1, 1_000, 31_000).durationSeconds, 30);
});
