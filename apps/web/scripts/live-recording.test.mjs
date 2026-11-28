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
  parsePartSequence,
  pickRecorderMimeType,
  recorderTransition,
  recordingLimitReached,
  recordingObjectKey,
  recordingPartKey,
  RECORDING_MAX_PARTS,
  resolveRecordingDuration,
  resolveRecordingMode,
} from "../lib/recording/live-recording.mjs";

test("recording mode follows the LiveKit backend and storage", () => {
  const base = { hosted: false, liveKitServer: true, storage: true };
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
