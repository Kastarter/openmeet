import crypto from "node:crypto";
import { mkdir, open, readFile, readdir, unlink } from "node:fs/promises";
import path from "node:path";

export const CAPTION_JOURNAL_VERSION = 1;

export class CaptionEpochReferenceTracker {
  #references = new Map();

  reserve(reference) {
    if (!this.#references.has(reference)) {
      this.#references.set(reference, "pending");
    }
  }

  activate(reference) {
    this.#references.set(reference, "active");
  }

  release(reference) {
    this.#references.delete(reference);
  }

  get activeCount() {
    let count = 0;

    for (const phase of this.#references.values()) {
      if (phase === "active") {
        count += 1;
      }
    }

    return count;
  }

  get pendingCount() {
    return this.size - this.activeCount;
  }

  get size() {
    return this.#references.size;
  }
}

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function normalizedText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function publicSegment(segment) {
  return {
    digest: segment.digest,
    epochId: segment.epochId,
    provisional: segment.provisional,
    publisherId: segment.publisherId,
    publisherSessionId: segment.publisherSessionId,
    sequence: segment.sequence,
    speaker: segment.speaker,
    ...(segment.speakerId ? { speakerId: segment.speakerId } : {}),
    text: segment.text,
    timestamp: segment.timestamp,
  };
}

function serializedSegmentBytes(segment) {
  return Buffer.byteLength(JSON.stringify(segment), "utf8");
}

export function captionSegmentDigest(segment) {
  return sha256(JSON.stringify({
    epochId: segment.epochId,
    provisional: Boolean(segment.provisional),
    publisherId: segment.publisherId ?? null,
    publisherSessionId: segment.publisherSessionId ?? null,
    sequence: segment.sequence,
    speaker: segment.speaker,
    speakerId: segment.speakerId ?? null,
    text: segment.text,
    timestamp: segment.timestamp,
  }));
}

export function captionFinalizeDigest({ epochId, room, sequenceEnd, segments }) {
  return sha256(JSON.stringify({
    epochId,
    room,
    sequenceEnd,
    segments: segments.map(publicSegment),
    version: CAPTION_JOURNAL_VERSION,
  }));
}

export function classifyFinalizeStatus(status) {
  if (status >= 400 && status < 500) {
    return [408, 425, 429].includes(status) ? "retryable" : "permanent";
  }

  return "retryable";
}

function providerMarkerValue(value) {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return null;
}

export function captionProviderDedupeMarker(payload) {
  const markers = [
    ["segment", providerMarkerValue(payload?.segment_id)],
    ["utterance", providerMarkerValue(payload?.utterance_id)],
    ["seq", providerMarkerValue(payload?.seq)],
    ["start", providerMarkerValue(payload?.start_time)],
  ];
  const marker = markers.find(([, value]) => value !== null);

  if (marker) {
    const transcription = normalizedText(payload?.transcription).normalize("NFKC");
    const textMarker = transcription ? `:text:${sha256(transcription)}` : "";
    return `${marker[0]}:${marker[1]}${textMarker}`;
  }

  try {
    const serialized = JSON.stringify(payload ?? null);
    return serialized === undefined ? null : `payload:${sha256(serialized)}`;
  } catch {
    return null;
  }
}

function normalizedCaptionTokens(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[\p{P}\p{S}]+/gu, " ")
    .trim()
    .split(/\s+/u)
    .filter(Boolean);
}

export function captionFinalCommitsProvisional(finalText, provisionalText) {
  const finalTokens = normalizedCaptionTokens(finalText);
  const provisionalTokens = normalizedCaptionTokens(provisionalText);

  if (finalTokens.length === 0 || provisionalTokens.length === 0) {
    return false;
  }

  const finalNormalized = finalTokens.join(" ");
  const provisionalNormalized = provisionalTokens.join(" ");

  if (
    finalNormalized.includes(provisionalNormalized) ||
    provisionalNormalized.includes(finalNormalized)
  ) {
    return true;
  }

  const finalVocabulary = new Set(finalTokens);
  const provisionalVocabulary = new Set(provisionalTokens);
  const smallerVocabulary =
    finalVocabulary.size <= provisionalVocabulary.size
      ? finalVocabulary
      : provisionalVocabulary;
  const largerVocabulary =
    smallerVocabulary === finalVocabulary ? provisionalVocabulary : finalVocabulary;
  let overlap = 0;

  for (const token of smallerVocabulary) {
    if (largerVocabulary.has(token)) {
      overlap += 1;
    }
  }

  return overlap / smallerVocabulary.size >= 0.6;
}

export function captionProviderSignalsTerminal(payload) {
  return Boolean(
    payload?.is_final ||
      payload?.is_speech_final ||
      payload?.is_stream_final ||
      payload?.is_terminal ||
      payload?.end_of_stream ||
      payload?.status === "completed",
  );
}

export function finalizeRetryDelay(attempt, { baseMs = 1_000, maximumMs = 30_000 } = {}) {
  const exponent = Math.max(0, Number.isSafeInteger(attempt) ? attempt - 1 : 0);
  return Math.min(maximumMs, baseMs * (2 ** exponent));
}

export function protectCaptionCredential(token, secret) {
  if (!normalizedText(token) || !normalizedText(secret)) {
    throw new Error("A caption credential and encryption secret are required.");
  }

  const key = crypto.createHash("sha256").update(secret).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return [
    "v1",
    iv.toString("base64url"),
    tag.toString("base64url"),
    ciphertext.toString("base64url"),
  ].join(".");
}

export function unprotectCaptionCredential(value, secret) {
  const [version, ivValue, tagValue, ciphertextValue, ...extra] = String(value ?? "").split(".");

  if (
    version !== "v1" ||
    !ivValue ||
    !tagValue ||
    !ciphertextValue ||
    extra.length > 0 ||
    !normalizedText(secret)
  ) {
    throw new Error("Caption credential is not a supported encrypted value.");
  }

  try {
    const key = crypto.createHash("sha256").update(secret).digest();
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      key,
      Buffer.from(ivValue, "base64url"),
    );
    decipher.setAuthTag(Buffer.from(tagValue, "base64url"));
    return Buffer.concat([
      decipher.update(Buffer.from(ciphertextValue, "base64url")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    throw new Error("Caption credential could not be decrypted.");
  }
}

export class CaptionEpochBuffer {
  constructor({
    createdAt = new Date().toISOString(),
    epochId,
    permanentFailure = null,
    publisherId = null,
    publisherSessionId = null,
    room,
    segments = [],
    submittedBoundary = 0,
  }) {
    this.createdAt = createdAt;
    this.dirty = false;
    this.epochId = epochId;
    this.finalizingBoundary = null;
    this.permanentFailure = permanentFailure;
    this.publisherId = publisherId;
    this.publisherSessionId = publisherSessionId;
    this.room = room;
    this.segments = [...segments].sort((left, right) => left.sequence - right.sequence);
    this.seen = new Set(this.segments.map((segment) => segment.dedupeKey ?? segment.digest));
    this.serializedBytes = this.segments.reduce(
      (total, segment) => total + serializedSegmentBytes(segment),
      0,
    );
    this.submittedBoundary = submittedBoundary;
    this.nextSequence = (this.segments.at(-1)?.sequence ?? 0) + 1;
  }

  addSegment({
    dedupeKey,
    provisional = false,
    publisherId = this.publisherId,
    publisherSessionId = this.publisherSessionId,
    speaker,
    speakerId,
    text,
    timestamp = new Date().toISOString(),
  }) {
    const normalized = normalizedText(text);

    if (this.publisherId && publisherId !== this.publisherId) {
      throw new Error("Caption epoch publisher identity cannot change.");
    }

    const stableDedupeKey = dedupeKey || sha256(JSON.stringify({
      provisional: Boolean(provisional),
      publisherId: publisherId ?? null,
      publisherSessionId: publisherSessionId ?? null,
      speaker,
      speakerId: speakerId ?? null,
      text: normalized,
      timestamp,
    }));

    if (!normalized || this.seen.has(stableDedupeKey)) {
      return null;
    }

    const segment = {
      dedupeKey: stableDedupeKey,
      digest: "",
      epochId: this.epochId,
      provisional: Boolean(provisional),
      publisherId: publisherId ?? null,
      publisherSessionId: publisherSessionId ?? null,
      sequence: this.nextSequence,
      speaker: normalizedText(speaker) || "Participant",
      ...(normalizedText(speakerId) ? { speakerId: normalizedText(speakerId) } : {}),
      text: normalized,
      timestamp,
    };
    segment.digest = captionSegmentDigest(segment);

    this.nextSequence += 1;
    this.seen.add(stableDedupeKey);
    this.segments.push(segment);
    this.serializedBytes += serializedSegmentBytes(segment);

    if (
      this.finalizingBoundary !== null &&
      segment.sequence > this.finalizingBoundary
    ) {
      this.dirty = true;
    }

    return segment;
  }

  beginFinalize(reason) {
    const sequenceEnd = this.lastSequence;

    if (
      this.finalizingBoundary !== null ||
      sequenceEnd === 0 ||
      sequenceEnd <= this.submittedBoundary ||
      this.permanentFailure
    ) {
      return null;
    }

    const segments = this.segments.filter((segment) => segment.sequence <= sequenceEnd);
    const digest = captionFinalizeDigest({
      epochId: this.epochId,
      room: this.room,
      segments,
      sequenceEnd,
    });

    this.dirty = false;
    this.finalizingBoundary = sequenceEnd;

    return {
      digest,
      epochId: this.epochId,
      reason,
      room: this.room,
      sequenceEnd,
      sequenceStart: segments[0]?.sequence ?? 1,
      segments: segments.map(publicSegment),
    };
  }

  completeFinalize(sequenceEnd) {
    this.submittedBoundary = Math.max(this.submittedBoundary, sequenceEnd);
    this.finalizingBoundary = null;
    const needsAnotherFinalize = this.dirty || this.lastSequence > this.submittedBoundary;
    this.dirty = false;
    return needsAnotherFinalize;
  }

  failFinalize() {
    this.finalizingBoundary = null;
  }

  markPermanentFailure(record) {
    this.permanentFailure = record;
    this.finalizingBoundary = null;
  }

  get hasSegments() {
    return this.lastSequence > 0;
  }

  get hasUnsubmittedSegments() {
    return this.lastSequence > this.submittedBoundary;
  }

  get byteLength() {
    return this.serializedBytes;
  }

  get lastSequence() {
    return this.segments.at(-1)?.sequence ?? 0;
  }
}

function journalName(room, epochId) {
  const roomPrefix = room.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 48) || "room";
  const roomDigest = sha256(room).slice(0, 12);
  return `${roomPrefix}-${roomDigest}-${epochId}.jsonl`;
}

export function replayCaptionJournal(records, source = "caption journal") {
  const epoch = records[0];

  if (epoch?.type !== "epoch" || !epoch.epochId || !epoch.room) {
    throw new Error(`${source} has no valid epoch header.`);
  }

  const segmentsBySequence = new Map();
  let closed = null;
  let credential = null;
  let finalizeAttempts = 0;
  let lastActivityAt = epoch.createdAt ?? null;
  let permanentFailure = null;
  let submittedBoundary = 0;

  for (const record of records) {
    if (record?.journalVersion !== CAPTION_JOURNAL_VERSION) {
      throw new Error(`${source} contains an unsupported journal version.`);
    }

    if (record?.at) {
      lastActivityAt = record.at;
    }

    if (record?.type === "segment" && Number.isSafeInteger(record.sequence)) {
      if (
        record.sequence < 1 ||
        record.epochId !== epoch.epochId ||
        (epoch.publisherId && record.publisherId !== epoch.publisherId) ||
        record.digest !== captionSegmentDigest(record)
      ) {
        throw new Error(`${source} contains an invalid caption segment.`);
      }

      if (segmentsBySequence.has(record.sequence)) {
        throw new Error(`${source} contains duplicate caption sequence ${record.sequence}.`);
      }

      segmentsBySequence.set(record.sequence, record);
    } else if (
      record?.type === "credential" &&
      (record.publisherId || record.publisherEmail)
    ) {
      if (epoch.publisherId && record.publisherId !== epoch.publisherId) {
        throw new Error(`${source} contains a credential for a different publisher.`);
      }

      credential = record;
    } else if (record?.type === "finalize_failure") {
      finalizeAttempts = Math.max(finalizeAttempts, Number(record.attempt) || 0);
    } else if (record?.type === "submitted" && Number.isSafeInteger(record.sequenceEnd)) {
      submittedBoundary = Math.max(submittedBoundary, record.sequenceEnd);
      finalizeAttempts = 0;
    } else if (record?.type === "permanent_failure") {
      permanentFailure = record;
    } else if (record?.type === "closed") {
      closed = record;
    }
  }

  const segments = [...segmentsBySequence.values()].sort(
    (left, right) => left.sequence - right.sequence,
  );

  for (const [index, segment] of segments.entries()) {
    if (segment.sequence !== index + 1) {
      throw new Error(`${source} contains a gap at caption sequence ${index + 1}.`);
    }
  }

  if (submittedBoundary > (segments.at(-1)?.sequence ?? 0)) {
    throw new Error(`${source} acknowledges caption data that is not present.`);
  }

  return {
    buffer: new CaptionEpochBuffer({
      createdAt: epoch.createdAt,
      epochId: epoch.epochId,
      permanentFailure,
      publisherId: epoch.publisherId ?? null,
      publisherSessionId: epoch.publisherSessionId ?? null,
      room: epoch.room,
      segments,
      submittedBoundary,
    }),
    closed,
    credential,
    finalizeAttempts,
    lastActivityAt,
    permanentFailure,
  };
}

export class CaptionJournalStore {
  constructor(directory, { logger = console } = {}) {
    this.directory = directory;
    this.logger = logger;
  }

  async initialize() {
    await mkdir(this.directory, { recursive: true, mode: 0o700 });
  }

  pathFor(room, epochId) {
    return path.join(this.directory, journalName(room, epochId));
  }

  async appendRecord(filePath, record) {
    await this.initialize();
    const handle = await open(filePath, "a", 0o600);

    try {
      await handle.writeFile(`${JSON.stringify({
        journalVersion: CAPTION_JOURNAL_VERSION,
        ...record,
      })}\n`, "utf8");
      await handle.sync();
    } finally {
      await handle.close();
    }
  }

  async recover() {
    await this.initialize();
    const entries = await readdir(this.directory, { withFileTypes: true });
    const recovered = [];

    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith(".jsonl")) {
        continue;
      }

      const filePath = path.join(this.directory, entry.name);
      const contentsBuffer = await readFile(filePath);
      const contents = contentsBuffer.toString("utf8");
      const records = [];
      const lines = contents.split("\n");
      let corruptionError = null;
      let needsFinalDelimiter = false;
      let tornTailLength = null;

      for (const [index, line] of lines.entries()) {
        if (!line.trim()) {
          continue;
        }

        try {
          records.push(JSON.parse(line));

          if (index === lines.length - 1 && !contents.endsWith("\n")) {
            needsFinalDelimiter = true;
          }
        } catch {
          const isTornTail = index === lines.length - 1 && !contents.endsWith("\n");

          if (isTornTail) {
            tornTailLength = contentsBuffer.lastIndexOf(0x0a) + 1;
            this.logger.warn(
              `Captions relay truncated a torn final journal line in ${entry.name}.`,
            );
            break;
          }

          corruptionError = new Error(
            `${entry.name} contains corrupt journal data at line ${index + 1}.`,
          );
          break;
        }
      }

      if (corruptionError) {
        this.logger.warn(
          `Captions relay retained corrupt journal ${entry.name}: ${corruptionError.message}`,
        );
        continue;
      }

      if (tornTailLength !== null) {
        const handle = await open(filePath, "r+");

        try {
          await handle.truncate(tornTailLength);
          await handle.sync();
        } finally {
          await handle.close();
        }
      } else if (needsFinalDelimiter) {
        const handle = await open(filePath, "a");

        try {
          await handle.writeFile("\n", "utf8");
          await handle.sync();
        } finally {
          await handle.close();
        }
      }

      try {
        recovered.push({
          filePath,
          ...replayCaptionJournal(records, entry.name),
        });
      } catch (error) {
        this.logger.warn(
          `Captions relay ignored journal ${entry.name}: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }

    return recovered;
  }

  async remove(filePath) {
    try {
      await unlink(filePath);
    } catch (error) {
      if (error?.code !== "ENOENT") {
        throw error;
      }
    }
  }
}

export async function settleProviderDrain({
  getProvisional,
  persistProvisional,
  terminalPromise,
  timeoutMs,
}) {
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => resolve({ kind: "timeout" }), timeoutMs);
  });
  let result;

  try {
    result = await Promise.race([
      Promise.resolve(terminalPromise).then(() => ({ kind: "terminal" })),
      timeout,
    ]);
  } finally {
    clearTimeout(timer);
  }

  const provisional = getProvisional();

  if (!provisional) {
    return result;
  }

  await persistProvisional(provisional);
  return { kind: "provisional" };
}
