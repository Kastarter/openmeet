import assert from "node:assert/strict";
import test from "node:test";

import {
  RecordingRangeError,
  recordingPlaybackPath,
  resolveRecordingByteRange,
} from "../lib/recording-playback.mjs";

test("recording playback paths keep object keys and storage endpoints private", () => {
  assert.equal(
    recordingPlaybackPath("recording/id"),
    "/api/recordings/recording%2Fid/playback",
  );
});

test("recording byte ranges resolve bounded, open, and suffix requests", () => {
  assert.equal(resolveRecordingByteRange(null, 1_000n), null);
  assert.deepEqual(resolveRecordingByteRange("bytes=0-99", 1_000n), {
    contentLength: 100n,
    contentRange: "bytes 0-99/1000",
    end: 99n,
    requestHeader: "bytes=0-99",
    start: 0n,
  });
  assert.deepEqual(resolveRecordingByteRange("bytes=900-", 1_000n), {
    contentLength: 100n,
    contentRange: "bytes 900-999/1000",
    end: 999n,
    requestHeader: "bytes=900-999",
    start: 900n,
  });
  assert.deepEqual(resolveRecordingByteRange("bytes=-100", 1_000n), {
    contentLength: 100n,
    contentRange: "bytes 900-999/1000",
    end: 999n,
    requestHeader: "bytes=900-999",
    start: 900n,
  });
  assert.equal(
    resolveRecordingByteRange("bytes=950-2000", 1_000n)?.contentRange,
    "bytes 950-999/1000",
  );
});

test("recording byte ranges reject malformed and unsatisfiable requests", () => {
  for (const value of [
    "items=0-1",
    "bytes=",
    "bytes=0-1,4-5",
    "bytes=1000-",
    "bytes=400-399",
    "bytes=-0",
  ]) {
    assert.throws(
      () => resolveRecordingByteRange(value, 1_000n),
      RecordingRangeError,
      value,
    );
  }
  assert.throws(
    () => resolveRecordingByteRange("bytes=0-1", 0n),
    RecordingRangeError,
  );
});
