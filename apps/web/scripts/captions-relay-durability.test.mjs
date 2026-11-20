import assert from "node:assert/strict";
import { appendFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

import {
  CaptionEpochBuffer,
  CaptionEpochReferenceTracker,
  CaptionJournalStore,
  CAPTION_JOURNAL_VERSION,
  captionFinalizeDigest,
  captionFinalCommitsProvisional,
  captionProviderDedupeMarker,
  captionProviderSignalsTerminal,
  classifyFinalizeStatus,
  replayCaptionJournal,
  settleProviderDrain,
} from "./captions-relay-durability.mjs";

function addSegment(buffer, sequenceLabel) {
  return buffer.addSegment({
    dedupeKey: `dedupe-${sequenceLabel}`,
    publisherId: "publisher-1",
    publisherSessionId: "session-1",
    speaker: "Alex",
    speakerId: "publisher-1",
    text: `segment ${sequenceLabel}`,
    timestamp: `2026-07-11T10:00:0${sequenceLabel}.000Z`,
  });
}

test("a slow finalize keeps later segments for a cumulative follow-up", () => {
  const buffer = new CaptionEpochBuffer({
    epochId: "epoch-1",
    room: "room-1",
  });
  addSegment(buffer, 1);
  const first = buffer.beginFinalize("first attempt");
  assert.equal(first.sequenceEnd, 1);

  addSegment(buffer, 2);
  assert.equal(buffer.completeFinalize(first.sequenceEnd), true);

  const followUp = buffer.beginFinalize("follow-up");
  assert.equal(followUp.sequenceStart, 1);
  assert.equal(followUp.sequenceEnd, 2);
  assert.deepEqual(
    followUp.segments.map((segment) => segment.text),
    ["segment 1", "segment 2"],
  );
  assert.equal(
    followUp.digest,
    captionFinalizeDigest({
      epochId: "epoch-1",
      room: "room-1",
      segments: followUp.segments,
      sequenceEnd: 2,
    }),
  );
});

test("an epoch cannot accept segments from a different publisher", () => {
  const buffer = new CaptionEpochBuffer({
    epochId: "epoch-publisher",
    publisherId: "publisher-1",
    room: "room-1",
  });

  assert.throws(
    () => buffer.addSegment({
      publisherId: "publisher-2",
      speaker: "Imposter",
      text: "This segment must not enter the epoch.",
    }),
    /publisher identity cannot change/,
  );
});

test("fsynced JSONL recovers closed, partially submitted caption epochs", async () => {
  const cacheRoot = path.join(process.cwd(), ".next", "cache");
  await mkdir(cacheRoot, { recursive: true });
  const directory = await mkdtemp(path.join(cacheRoot, "captions-relay-test-"));
  const store = new CaptionJournalStore(directory);
  const filePath = store.pathFor("room-1", "epoch-2");

  try {
    await store.appendRecord(filePath, {
      createdAt: "2026-07-11T10:00:00.000Z",
      epochId: "epoch-2",
      publisherId: "publisher-1",
      publisherSessionId: "session-1",
      room: "room-1",
      type: "epoch",
    });
    await store.appendRecord(filePath, {
      at: "2026-07-11T10:00:00.100Z",
      publisherEmail: "alex@example.com",
      publisherId: "publisher-1",
      publisherSessionId: "session-1",
      type: "credential",
    });

    const source = new CaptionEpochBuffer({ epochId: "epoch-2", room: "room-1" });
    const first = addSegment(source, 1);
    const second = addSegment(source, 2);
    await store.appendRecord(filePath, { at: first.timestamp, type: "segment", ...first });
    await store.appendRecord(filePath, { at: second.timestamp, type: "segment", ...second });
    await store.appendRecord(filePath, {
      at: "2026-07-11T10:00:03.000Z",
      digest: "submitted-digest",
      sequenceEnd: 1,
      type: "submitted",
    });
    await store.appendRecord(filePath, {
      at: "2026-07-11T10:00:04.000Z",
      reason: "relay restart",
      type: "closed",
    });

    const [recovered] = await store.recover();
    assert.equal(recovered.buffer.epochId, "epoch-2");
    assert.equal(recovered.buffer.submittedBoundary, 1);
    assert.equal(recovered.buffer.hasUnsubmittedSegments, true);
    assert.equal(recovered.buffer.lastSequence, 2);
    assert.equal(recovered.credential.publisherId, "publisher-1");
    assert.equal(recovered.closed.reason, "relay restart");
  } finally {
    await rm(directory, { force: true, recursive: true });
  }
});

test("journal replay rejects duplicate, gapped, or tampered caption sequences", () => {
  const source = new CaptionEpochBuffer({ epochId: "epoch-integrity", room: "room-1" });
  const first = addSegment(source, 1);
  const second = addSegment(source, 2);
  const header = {
    createdAt: "2026-07-11T10:00:00.000Z",
    epochId: "epoch-integrity",
    journalVersion: CAPTION_JOURNAL_VERSION,
    room: "room-1",
    type: "epoch",
  };
  const record = (segment) => ({
    ...segment,
    journalVersion: CAPTION_JOURNAL_VERSION,
    type: "segment",
  });

  assert.throws(
    () => replayCaptionJournal([header, record(first), record(first)]),
    /duplicate caption sequence 1/,
  );
  assert.throws(
    () => replayCaptionJournal([header, { ...record(second), sequence: 2 }]),
    /gap at caption sequence 1/,
  );
  assert.throws(
    () => replayCaptionJournal([
      header,
      record(first),
      { ...record(second), text: "tampered after fsync" },
    ]),
    /invalid caption segment/,
  );
});

test("recovery tolerates only a torn final line and retains middle corruption", async () => {
  const cacheRoot = path.join(process.cwd(), ".next", "cache");
  await mkdir(cacheRoot, { recursive: true });
  const directory = await mkdtemp(path.join(cacheRoot, "captions-relay-corruption-test-"));
  const warnings = [];
  const store = new CaptionJournalStore(directory, {
    logger: { warn: (message) => warnings.push(message) },
  });

  try {
    const tornPath = store.pathFor("room-1", "epoch-torn");
    await store.appendRecord(tornPath, {
      createdAt: "2026-07-11T10:00:00.000Z",
      epochId: "epoch-torn",
      room: "room-1",
      type: "epoch",
    });
    await appendFile(tornPath, '{"journalVersion":1,"type":"segment"', "utf8");

    const corruptPath = store.pathFor("room-2", "epoch-corrupt");
    await store.appendRecord(corruptPath, {
      createdAt: "2026-07-11T10:00:00.000Z",
      epochId: "epoch-corrupt",
      room: "room-2",
      type: "epoch",
    });
    await appendFile(corruptPath, "not-json\n", "utf8");
    await store.appendRecord(corruptPath, {
      at: "2026-07-11T10:00:01.000Z",
      reason: "relay restart",
      type: "closed",
    });

    const recovered = await store.recover();
    assert.deepEqual(recovered.map((entry) => entry.buffer.epochId), ["epoch-torn"]);
    assert.equal(warnings.some((message) => message.includes("torn final journal line")), true);
    assert.equal(warnings.some((message) => message.includes("retained corrupt journal")), true);

    await store.appendRecord(tornPath, {
      at: "2026-07-11T10:00:02.000Z",
      reason: "relay restart",
      type: "closed",
    });
    const recoveredAfterSecondRestart = await store.recover();
    const repairedEpoch = recoveredAfterSecondRestart.find(
      (entry) => entry.buffer.epochId === "epoch-torn",
    );
    assert.equal(repairedEpoch?.closed?.reason, "relay restart");
  } finally {
    await rm(directory, { force: true, recursive: true });
  }
});

test("provider drain retains any partial left uncommitted at terminal or timeout", async () => {
  const persisted = [];
  const timeoutResult = await settleProviderDrain({
    getProvisional: () => ({ text: "final uncommitted thought" }),
    persistProvisional: async (value) => persisted.push(value.text),
    terminalPromise: new Promise(() => {}),
    timeoutMs: 5,
  });
  assert.equal(timeoutResult.kind, "provisional");
  assert.deepEqual(persisted, ["final uncommitted thought"]);

  const committedTerminalResult = await settleProviderDrain({
    getProvisional: () => null,
    persistProvisional: async (value) => persisted.push(value.text),
    terminalPromise: Promise.resolve(),
    timeoutMs: 50,
  });
  assert.equal(committedTerminalResult.kind, "terminal");
  assert.deepEqual(persisted, ["final uncommitted thought"]);

  const emptyTerminalResult = await settleProviderDrain({
    getProvisional: () => ({ text: "partial before empty terminal" }),
    persistProvisional: async (value) => persisted.push(value.text),
    terminalPromise: Promise.resolve(),
    timeoutMs: 50,
  });
  assert.equal(emptyTerminalResult.kind, "provisional");
  assert.deepEqual(persisted, [
    "final uncommitted thought",
    "partial before empty terminal",
  ]);
});

test("a stale terminal result cannot consume a newer provisional utterance", () => {
  assert.equal(
    captionFinalCommitsProvisional(
      "Approved the Falcon budget and send the finance brief Monday",
      "Evidence in Jeddah: the team selected the Atlas launch checklist Tuesday",
    ),
    false,
  );
  assert.equal(
    captionFinalCommitsProvisional(
      "Evidence in Jeddah, the team selected the Atlas launch checklist on Tuesday.",
      "evidence in jeddah the team selected atlas launch checklist tuesday",
    ),
    true,
  );
  assert.equal(
    captionFinalCommitsProvisional(
      "اتفق الفريق على إرسال ملخص المخاطر غدًا",
      "اتفق الفريق على ارسال ملخص المخاطر غدا",
    ),
    true,
  );
});

test("auth denials are quarantined while transient responses remain queued", () => {
  assert.equal(classifyFinalizeStatus(401), "permanent");
  assert.equal(classifyFinalizeStatus(403), "permanent");
  assert.equal(classifyFinalizeStatus(422), "permanent");
  assert.equal(classifyFinalizeStatus(408), "retryable");
  assert.equal(classifyFinalizeStatus(425), "retryable");
  assert.equal(classifyFinalizeStatus(429), "retryable");
  assert.equal(classifyFinalizeStatus(503), "retryable");
});

test("a reconnect reservation prevents closure while epoch initialization awaits", async () => {
  const references = new CaptionEpochReferenceTracker();
  const existingSession = { id: "existing" };
  const reconnectingSession = { id: "reconnecting" };
  let continueInitialization;
  const initialization = new Promise((resolve) => {
    continueInitialization = resolve;
  });
  let closeCount = 0;
  const closeIfUnused = () => {
    if (references.size === 0) {
      closeCount += 1;
    }
  };

  references.reserve(existingSession);
  references.activate(existingSession);
  references.reserve(reconnectingSession);
  const activateReconnect = initialization.then(() => {
    references.activate(reconnectingSession);
  });

  references.release(existingSession);
  closeIfUnused();
  assert.equal(references.activeCount, 0);
  assert.equal(references.pendingCount, 1);
  assert.equal(references.size, 1);
  assert.equal(closeCount, 0);

  continueInitialization();
  await activateReconnect;
  assert.equal(references.activeCount, 1);
  assert.equal(references.pendingCount, 0);
  assert.equal(references.size, 1);

  references.release(reconnectingSession);
  closeIfUnused();
  assert.equal(references.size, 0);
  assert.equal(closeCount, 1);
});

test("provider sequence markers dedupe replayed results and documented finals drain", () => {
  assert.equal(captionProviderDedupeMarker({ seq: 0 }), "seq:0");
  assert.equal(captionProviderDedupeMarker({ seq: 42 }), "seq:42");
  const replayMarker = captionProviderDedupeMarker({
    seq: 42,
    transcription: "same provider replay",
  });
  assert.match(replayMarker, /^seq:42:text:[a-f0-9]{64}$/u);
  assert.equal(
    replayMarker,
    captionProviderDedupeMarker({
      seq: 42,
      transcription: "same provider replay",
    }),
  );
  assert.notEqual(
    replayMarker,
    captionProviderDedupeMarker({
      seq: 42,
      transcription: "new utterance reusing the provider sequence",
    }),
  );
  assert.equal(captionProviderSignalsTerminal({ is_final: true }), true);
  assert.equal(captionProviderSignalsTerminal({ is_speech_final: true }), true);
  assert.equal(captionProviderSignalsTerminal({ is_final: false }), false);
});
