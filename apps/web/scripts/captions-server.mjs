#!/usr/bin/env node

import crypto from "node:crypto";
import http from "node:http";
import https from "node:https";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { jwtVerify } from "jose";
import { io } from "socket.io-client";
import WebSocket, { WebSocketServer } from "ws";
import {
  CaptionEpochBuffer,
  CaptionEpochReferenceTracker,
  CaptionJournalStore,
  captionFinalCommitsProvisional,
  captionProviderDedupeMarker,
  captionProviderSignalsTerminal,
  classifyFinalizeStatus,
  finalizeRetryDelay,
  settleProviderDrain,
} from "./captions-relay-durability.mjs";

const portalDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

for (const envFile of [
  ".env.production.local",
  ".env.production",
  ".env.local",
  ".env",
]) {
  dotenv.config({ path: path.join(portalDir, envFile), override: false, quiet: true });
}

const START_FLAG = 1 << 0;
const FINAL_FLAG = 1 << 1;
const DIARIZATION_FLAG = 1 << 2;
const MAX_AUDIO_BUFFER_BYTES = numberEnv("CAPTIONS_MAX_AUDIO_BUFFER_BYTES", 512 * 1024);
const MAX_CLIENT_BUFFERED_BYTES = numberEnv("CAPTIONS_MAX_CLIENT_BUFFERED_BYTES", 256 * 1024);
const MAX_AUDIO_FRAME_BYTES = numberEnv("CAPTIONS_MAX_AUDIO_FRAME_BYTES", 64 * 1024);
const CAPTIONS_HISTORY_SEGMENT_LIMIT = numberEnv(
  "CAPTIONS_HISTORY_SEGMENT_LIMIT",
  160,
);
const CAPTIONS_HISTORY_ROOM_LIMIT = numberEnv("CAPTIONS_HISTORY_ROOM_LIMIT", 500);
const CAPTIONS_HISTORY_TTL_MS = numberEnv(
  "CAPTIONS_HISTORY_TTL_MS",
  24 * 60 * 60 * 1_000,
);
const CAPTIONS_EPOCH_SEGMENT_LIMIT = numberEnv(
  "CAPTIONS_EPOCH_SEGMENT_LIMIT",
  160,
);
const CAPTIONS_EPOCH_BYTE_LIMIT = numberEnv(
  "CAPTIONS_EPOCH_BYTE_LIMIT",
  512 * 1_024,
);
const CAPTIONS_EPOCH_DURATION_MS = numberEnv(
  "CAPTIONS_EPOCH_DURATION_MS",
  15 * 60 * 1_000,
);
const HANDSHAKE_TIMEOUT_MS = numberEnv("CAPTIONS_HANDSHAKE_TIMEOUT_MS", 10_000);
const FINALIZE_DELAY_MS = numberEnv("CAPTIONS_FINALIZE_DELAY_MS", 8_000);
const FINALIZE_REQUEST_TIMEOUT_MS = numberEnv("CAPTIONS_FINALIZE_REQUEST_TIMEOUT_MS", 180_000);
const TRANSLATION_REQUEST_TIMEOUT_MS = numberEnv(
  "CAPTIONS_TRANSLATION_REQUEST_TIMEOUT_MS",
  10_000,
);
const PROVIDER_DRAIN_TIMEOUT_MS = numberEnv("CAPTIONS_PROVIDER_DRAIN_TIMEOUT_MS", 5_000);
const SILENT_SESSION_TTL_MS = numberEnv("CAPTIONS_SILENT_SESSION_TTL_MS", 60_000);
const SILENT_SESSION_SWEEP_INTERVAL_MS = Math.min(SILENT_SESSION_TTL_MS, 30_000);
const SHUTDOWN_TIMEOUT_MS = numberEnv("CAPTIONS_SHUTDOWN_TIMEOUT_MS", 20_000);
const CAPTIONS_FINALIZE_SECRET = requiredEnv("CAPTIONS_FINALIZE_SECRET");
const configuredJournalDirectory = readEnv("CAPTIONS_JOURNAL_DIR");

if (process.env.NODE_ENV === "production" && !configuredJournalDirectory) {
  throw new Error(
    "CAPTIONS_JOURNAL_DIR must point to persistent storage in production.",
  );
}

const CAPTIONS_JOURNAL_DIR = path.resolve(
  configuredJournalDirectory ?? path.join(portalDir, ".next", "cache", "captions-relay"),
);
const journalStore = new CaptionJournalStore(CAPTIONS_JOURNAL_DIR);
const roomSessions = new Map();
const roomHistoryCache = new Map();
const publisherEpochs = new Map();
const publisherLeases = new Map();
const epochStates = new Map();
const pendingFinalizeJobs = new Set();
const finalizeAbortControllers = new Set();
const translationAbortControllers = new Set();
const jwtKeyEncoder = new TextEncoder();
let silentSessionSweepTimer = null;
let shuttingDown = false;
let shutdownDeadlineReached = false;

function readEnv(...keys) {
  for (const key of keys) {
    const value = process.env[key];

    if (value) {
      return value;
    }
  }

  return undefined;
}

function requiredEnv(...keys) {
  const value = readEnv(...keys);

  if (!value) {
    throw new Error(`${keys.join(" or ")} is required.`);
  }

  return value;
}

function numberEnv(key, fallback) {
  const value = Number(process.env[key]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function normalizeSocketUrl(endpoint) {
  return endpoint.replace(/^wss:/, "https:").replace(/^ws:/, "http:").replace(/\/+$/, "");
}

function normalizeSocketPath(pathValue) {
  const withLeadingSlash = pathValue.startsWith("/") ? pathValue : `/${pathValue}`;
  return withLeadingSlash.endsWith("/") ? withLeadingSlash : `${withLeadingSlash}/`;
}

function languageToId(language) {
  switch ((language ?? "codeswitch").toLowerCase()) {
    case "ar":
      return 0;
    case "en":
      return 1;
    case "auto":
      return 255;
    case "codeswitch":
    default:
      return 2;
  }
}

function uuidToBytes(id) {
  return Buffer.from(id.replaceAll("-", ""), "hex");
}

function sanitizeText(value, fallback) {
  if (typeof value !== "string") {
    return fallback;
  }

  const sanitized = value.trim().slice(0, 160);
  return sanitized || fallback;
}

function stringValue(value) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function normalizeOrigin(value) {
  const origin = stringValue(value);

  if (!origin) {
    return null;
  }

  try {
    return new URL(origin).origin;
  } catch {
    return null;
  }
}

function addOrigin(allowedOrigins, value) {
  const origin = normalizeOrigin(value);

  if (origin) {
    allowedOrigins.add(origin);
  }
}

function createAllowedOrigins() {
  const allowedOrigins = new Set();
  const configuredOrigins = readEnv("CAPTIONS_ALLOWED_ORIGINS")
    ?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean) ?? [];

  for (const origin of configuredOrigins) {
    addOrigin(allowedOrigins, origin);
  }

  addOrigin(allowedOrigins, readEnv("OPENMEET_PORTAL_URL"));
  addOrigin(allowedOrigins, readEnv("NEXT_PUBLIC_PORTAL_URL"));

  for (const host of ["localhost", "127.0.0.1"]) {
    addOrigin(allowedOrigins, `http://${host}:3000`);
    addOrigin(allowedOrigins, `https://${host}:3000`);
  }

  return allowedOrigins;
}

function createAuthConfig() {
  const secret = readEnv("JITSI_JWT_APP_SECRET", "JWT_APP_SECRET");

  if (!secret) {
    console.warn(
      "Captions relay refusing clients because JITSI_JWT_APP_SECRET or JWT_APP_SECRET is not configured.",
    );
    return null;
  }

  return {
    appId: readEnv("JITSI_JWT_APP_ID", "JWT_APP_ID") ?? null,
    key: jwtKeyEncoder.encode(secret),
  };
}

function getTokenUser(payload) {
  const context = payload?.context;
  const user = typeof context === "object" && context ? context.user : null;

  if (!user || typeof user !== "object") {
    return null;
  }

  const email = stringValue(user.email);
  const id = stringValue(user.id);
  const name = stringValue(user.name);

  if (!email && !id) {
    return null;
  }

  return { email, id, name };
}

function clientIdentityMatches(value, tokenValues) {
  const provided = stringValue(value);

  if (!provided) {
    return true;
  }

  return tokenValues.some((tokenValue) => tokenValue && provided === tokenValue);
}

function speakerFromTokenUser(tokenUser) {
  return tokenUser.name ?? tokenUser.email ?? tokenUser.id ?? "Participant";
}

async function verifyCaptionToken({ authConfig, payload, room }) {
  const token = stringValue(payload?.token);
  const requestedRole = stringValue(payload?.role) ?? "publisher";

  if (requestedRole !== "publisher" && requestedRole !== "subscriber") {
    return { code: 1008, ok: false, reason: "invalid captions role" };
  }

  if (!authConfig) {
    return { code: 1011, ok: false, reason: "captions auth not configured" };
  }

  if (!token) {
    return { code: 1008, ok: false, reason: "token is required" };
  }

  let verifiedPayload;

  try {
    const verifyOptions = {
      algorithms: ["HS256"],
      audience: "jitsi",
    };

    if (authConfig.appId) {
      verifyOptions.issuer = authConfig.appId;
    }

    const result = await jwtVerify(token, authConfig.key, verifyOptions);
    verifiedPayload = result.payload;
  } catch (error) {
    const reason = error?.code === "ERR_JWT_EXPIRED" ? "token expired" : "token invalid";
    return { code: 1008, ok: false, reason };
  }

  if (verifiedPayload.room !== room) {
    return { code: 1008, ok: false, reason: "token room mismatch" };
  }

  const openmeetClaims =
    verifiedPayload.openmeet && typeof verifiedPayload.openmeet === "object"
      ? verifiedPayload.openmeet
      : null;

  const canPublish = openmeetClaims?.captionPublish === true;
  const canSubscribe = openmeetClaims?.captionSubscribe === true || canPublish;

  if (!canSubscribe) {
    return { code: 1008, ok: false, reason: "captions access not allowed" };
  }

  if (requestedRole === "publisher" && !canPublish) {
    return { code: 1008, ok: false, reason: "captions publication not allowed" };
  }

  const tokenUser = getTokenUser(verifiedPayload);

  if (!tokenUser) {
    return { code: 1008, ok: false, reason: "token user required" };
  }

  if (
    !clientIdentityMatches(payload?.displayName ?? payload?.speaker, [
      tokenUser.name,
      tokenUser.email,
      tokenUser.id,
    ]) ||
    !clientIdentityMatches(payload?.speakerId, [tokenUser.id, tokenUser.email])
  ) {
    return { code: 1008, ok: false, reason: "speaker does not match token" };
  }

  return {
    ok: true,
    publisherEmail: tokenUser.email,
    publisherId: tokenUser.id ?? tokenUser.email ?? null,
    role: requestedRole,
    speaker: speakerFromTokenUser(tokenUser),
    speakerId: tokenUser.id ?? tokenUser.email ?? null,
  };
}

function toBuffer(data) {
  if (Buffer.isBuffer(data)) {
    return data;
  }

  if (Array.isArray(data)) {
    return Buffer.concat(data);
  }

  if (data instanceof ArrayBuffer) {
    return Buffer.from(data);
  }

  return Buffer.from(data);
}

function buildAudioStreamPacket({ chunk, flags, languageId, transcriptionId }) {
  return Buffer.concat([
    uuidToBytes(transcriptionId),
    Buffer.from([flags, languageId]),
    chunk,
  ]);
}

function safeJsonParse(data) {
  try {
    return JSON.parse(data.toString("utf8"));
  } catch {
    return null;
  }
}

function sendJson(client, payload, { volatile = false } = {}) {
  if (client.readyState !== WebSocket.OPEN) {
    return false;
  }

  if (client.bufferedAmount > MAX_CLIENT_BUFFERED_BYTES) {
    return false;
  }

  if (volatile && client.bufferedAmount > 0) {
    return false;
  }

  client.send(JSON.stringify(payload), (error) => {
    if (error && client.readyState === WebSocket.OPEN) {
      client.close(1011, "send failed");
    }
  });

  return true;
}

function portalFinalizeUrl() {
  const explicitUrl = stringValue(readEnv("CAPTIONS_FINALIZE_URL"));

  if (explicitUrl) {
    return explicitUrl;
  }

  const portalOrigin =
    stringValue(readEnv("CAPTIONS_PORTAL_INTERNAL_URL")) ??
    stringValue(readEnv("OPENMEET_PORTAL_URL")) ??
    stringValue(readEnv("NEXT_PUBLIC_PORTAL_URL")) ??
    "http://127.0.0.1:3000";

  return `${portalOrigin.replace(/\/+$/, "")}/api/captions/finalize`;
}

function portalTranslationUrl() {
  const explicitUrl = stringValue(readEnv("CAPTIONS_TRANSLATION_URL"));

  if (explicitUrl) {
    return explicitUrl;
  }

  const portalOrigin =
    stringValue(readEnv("CAPTIONS_PORTAL_INTERNAL_URL")) ??
    stringValue(readEnv("OPENMEET_PORTAL_URL")) ??
    stringValue(readEnv("NEXT_PUBLIC_PORTAL_URL")) ??
    "http://127.0.0.1:3000";

  return `${portalOrigin.replace(/\/+$/, "")}/api/captions/translate`;
}

function translationSelection(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const sourceLanguage = stringValue(value.sourceLanguage)?.toLowerCase();
  const targetLanguage = stringValue(value.targetLanguage)?.toLowerCase();

  if (
    (sourceLanguage !== "ar" && sourceLanguage !== "en") ||
    (targetLanguage !== "ar" && targetLanguage !== "en") ||
    sourceLanguage === targetLanguage
  ) {
    return null;
  }

  return { sourceLanguage, targetLanguage };
}

function publisherEpochKey({ publisherEmail, publisherId, room }) {
  const identity = publisherId
    ? `id:${publisherId}`
    : `email:${publisherEmail?.toLowerCase()}`;
  return JSON.stringify([room, identity]);
}

async function acquirePublisherLease(session) {
  const leaseKey = publisherEpochKey(session);

  while (true) {
    const holder = publisherLeases.get(leaseKey);

    if (!holder) {
      publisherLeases.set(leaseKey, session);
      session.publisherLeaseKey = leaseKey;
      return true;
    }

    if (holder === session) {
      return true;
    }

    if (!holder.closing && holder.client.readyState === WebSocket.OPEN) {
      return false;
    }

    await closeSession(holder, "publisher lease handoff");
  }
}

function releasePublisherLease(session) {
  const leaseKey = session.publisherLeaseKey;

  if (leaseKey && publisherLeases.get(leaseKey) === session) {
    publisherLeases.delete(leaseKey);
  }

  session.publisherLeaseKey = null;
}

function createEpochState({
  buffer,
  closed = null,
  credential = null,
  filePath,
  finalizeAttempts = 0,
  lastActivityAt = null,
  publisherEpochKey: epochKey = null,
}) {
  return {
    buffer,
    closedAt: closed?.at ?? null,
    credential,
    filePath,
    finalizeAttempts,
    finalizeAfterCurrentReason: null,
    finalizeJob: null,
    finalizeTimer: null,
    initializing: Promise.resolve(),
    journalError: null,
    journalTail: Promise.resolve(),
    lastActivityAt: lastActivityAt ? Date.parse(lastActivityAt) : Date.now(),
    publisherEpochKey: epochKey,
    references: new CaptionEpochReferenceTracker(),
  };
}

function queueJournalRecord(state, record) {
  const write = state.journalTail.then(() => journalStore.appendRecord(state.filePath, record));

  state.journalTail = write.catch((error) => {
    state.journalError = error;
    console.error(
      `Caption journal write failed for ${state.buffer.room}/${state.buffer.epochId}: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  });

  return write;
}

async function getOrCreateEpoch(session) {
  const epochKey = publisherEpochKey(session);

  while (true) {
    const activeEpochId = publisherEpochs.get(epochKey);
    let state = activeEpochId ? epochStates.get(activeEpochId) : null;

    if (!state || state.closedAt || state.buffer.permanentFailure) {
      const epochId = crypto.randomUUID();
      const createdAt = new Date().toISOString();
      const buffer = new CaptionEpochBuffer({
        createdAt,
        epochId,
        publisherId: session.publisherId,
        publisherSessionId: session.publisherSessionId,
        room: session.room,
      });

      state = createEpochState({
        buffer,
        filePath: journalStore.pathFor(session.room, epochId),
        publisherEpochKey: epochKey,
      });
      state.credential = {
        at: createdAt,
        publisherEmail: session.publisherEmail,
        publisherId: session.publisherId,
        publisherSessionId: session.publisherSessionId,
        type: "credential",
      };
      epochStates.set(epochId, state);
      publisherEpochs.set(epochKey, epochId);
      const headerWrite = queueJournalRecord(state, {
        createdAt,
        epochId,
        publisherId: session.publisherId,
        publisherSessionId: session.publisherSessionId,
        room: session.room,
        type: "epoch",
      });
      state.initializing = headerWrite.then(() => queueJournalRecord(state, state.credential));
    }

    state.references.reserve(session);
    session.epochState = state;

    try {
      await state.initializing;
    } catch (error) {
      state.references.release(session);
      session.epochState = null;
      await closeEpochIfUnused(state, "caption epoch initialization failed");
      throw error;
    }

    const epochIsCurrent =
      !state.closedAt &&
      !state.buffer.permanentFailure &&
      epochStates.get(state.buffer.epochId) === state &&
      publisherEpochs.get(epochKey) === state.buffer.epochId;

    if (!epochIsCurrent) {
      state.references.release(session);
      session.epochState = null;
      await closeEpochIfUnused(state, "caption epoch replaced during handshake");
      continue;
    }

    if (
      state.buffer.publisherId !== session.publisherId ||
      state.credential?.publisherId !== session.publisherId
    ) {
      state.references.release(session);
      session.epochState = null;
      await closeEpochIfUnused(state, "caption epoch publisher identity changed");
      throw new Error("Caption epoch publisher identity changed unexpectedly.");
    }

    return state;
  }
}

function epochCheckpointReason(state) {
  if (state.buffer.segments.length >= CAPTIONS_EPOCH_SEGMENT_LIMIT) {
    return "active epoch segment checkpoint";
  }

  if (state.buffer.byteLength >= CAPTIONS_EPOCH_BYTE_LIMIT) {
    return "active epoch byte checkpoint";
  }

  const createdAt = Date.parse(state.buffer.createdAt);

  if (
    Number.isFinite(createdAt) &&
    Date.now() - createdAt >= CAPTIONS_EPOCH_DURATION_MS
  ) {
    return "active epoch time checkpoint";
  }

  return null;
}

async function rotatePublisherEpoch(session, state, reason) {
  if (
    session.closing ||
    session.epochState !== state ||
    state.closedAt ||
    state.buffer.permanentFailure
  ) {
    return;
  }

  state.references.release(session);
  session.epochState = null;
  await closeEpochIfUnused(state, reason);
  scheduleEpochFinalize(state, reason, 0);

  if (session.closing || session.client.readyState !== WebSocket.OPEN) {
    return;
  }

  const nextState = await getOrCreateEpoch(session);

  if (session.closing || session.client.readyState !== WebSocket.OPEN) {
    nextState.references.release(session);
    session.epochState = null;
    await closeEpochIfUnused(nextState, "caption client closed during epoch rotation");
    return;
  }

  nextState.references.activate(session);
}

async function appendCaptionSegmentNow(session, {
  dedupeKey,
  provisional = false,
  text,
  timestamp,
}) {
  const state = session.epochState;

  if (!state || !text) {
    return null;
  }

  const segment = state.buffer.addSegment({
    dedupeKey,
    provisional,
    publisherId: session.publisherId,
    publisherSessionId: session.publisherSessionId,
    speaker: session.speaker,
    speakerId: session.speakerId,
    text,
    timestamp,
  });

  if (!segment) {
    return null;
  }

  state.lastActivityAt = Date.now();
  await queueJournalRecord(state, {
    at: new Date().toISOString(),
    type: "segment",
    ...segment,
  });

  if (state.closedAt || state.buffer.submittedBoundary > 0) {
    scheduleEpochFinalize(state, "caption arrived after an earlier finalize", 0);
  }

  const checkpointReason = epochCheckpointReason(state);

  if (checkpointReason) {
    await rotatePublisherEpoch(session, state, checkpointReason);
  }

  return segment;
}

function appendCaptionSegment(session, input) {
  const operation = session.epochOperationTail.then(() =>
    appendCaptionSegmentNow(session, input));
  session.epochOperationTail = operation.catch(() => {});
  return operation;
}

async function removeCompletedEpoch(state) {
  if (
    !state.closedAt ||
    state.buffer.hasUnsubmittedSegments ||
    state.references.size > 0
  ) {
    return;
  }

  if (state.finalizeTimer) {
    clearTimeout(state.finalizeTimer);
    state.finalizeTimer = null;
  }

  epochStates.delete(state.buffer.epochId);

  if (
    state.publisherEpochKey &&
    publisherEpochs.get(state.publisherEpochKey) === state.buffer.epochId
  ) {
    publisherEpochs.delete(state.publisherEpochKey);
  }

  await journalStore.remove(state.filePath);
}

function publicHistorySegment(segment) {
  return {
    epochId: segment.epochId,
    id: segment.digest,
    sequence: segment.sequence,
    speaker: segment.speaker,
    ...(segment.speakerId ? { speakerId: segment.speakerId } : {}),
    text: segment.text,
    ts: segment.timestamp,
  };
}

function pruneRoomHistoryCache(now = Date.now()) {
  for (const [room, entry] of roomHistoryCache) {
    if (entry.expiresAt <= now) {
      roomHistoryCache.delete(room);
    }
  }

  if (roomHistoryCache.size <= CAPTIONS_HISTORY_ROOM_LIMIT) {
    return;
  }

  const oldestEntries = [...roomHistoryCache.entries()].sort(
    (left, right) => left[1].lastTouchedAt - right[1].lastTouchedAt,
  );

  for (const [room] of oldestEntries) {
    if (roomHistoryCache.size <= CAPTIONS_HISTORY_ROOM_LIMIT) {
      break;
    }

    roomHistoryCache.delete(room);
  }
}

function rememberSubmittedRoomHistory(room, segments) {
  const now = Date.now();
  pruneRoomHistoryCache(now);
  const existing = roomHistoryCache.get(room);
  const byId = new Map(
    (existing?.segments ?? []).map((segment) => [segment.id, segment]),
  );

  for (const segment of segments) {
    if (!segment.provisional) {
      const historySegment = publicHistorySegment(segment);
      byId.set(historySegment.id, historySegment);
    }
  }

  const boundedSegments = [...byId.values()]
    .sort((left, right) => {
      const timestampOrder = left.ts.localeCompare(right.ts);
      return timestampOrder || left.id.localeCompare(right.id);
    })
    .slice(-CAPTIONS_HISTORY_SEGMENT_LIMIT);

  if (boundedSegments.length === 0) {
    return;
  }

  roomHistoryCache.set(room, {
    expiresAt: now + CAPTIONS_HISTORY_TTL_MS,
    lastTouchedAt: now,
    segments: boundedSegments,
  });
  pruneRoomHistoryCache(now);
}

async function recordPermanentFinalizeFailure(state, request, {
  error,
  httpStatus = null,
}) {
  const record = {
    at: new Date().toISOString(),
    attempt: state.finalizeAttempts + 1,
    digest: request?.digest ?? null,
    error,
    httpStatus,
    sequenceEnd: request?.sequenceEnd ?? state.buffer.lastSequence,
    type: "permanent_failure",
  };

  state.buffer.markPermanentFailure(record);
  await queueJournalRecord(state, record).catch(() => {});
  console.error(
    `Caption transcript permanently failed for ${state.buffer.room}/${state.buffer.epochId}: ${error}`,
  );
}

function scheduleEpochFinalize(state, reason, delayMs = FINALIZE_DELAY_MS) {
  if (
    shuttingDown ||
    state.buffer.permanentFailure ||
    !state.buffer.hasUnsubmittedSegments ||
    (!state.closedAt && state.references.size > 0 && delayMs !== 0)
  ) {
    return;
  }

  if (state.finalizeJob) {
    state.finalizeAfterCurrentReason = reason;
    return;
  }

  if (state.finalizeTimer) {
    clearTimeout(state.finalizeTimer);
  }

  state.finalizeTimer = setTimeout(() => {
    state.finalizeTimer = null;
    startEpochFinalize(state, reason);
  }, Math.max(0, delayMs));
}

async function performEpochFinalize(state, request) {
  try {
    await state.journalTail;

    if (state.journalError) {
      throw new Error(
        `Caption journal is not durable; refusing portal finalize: ${
          state.journalError instanceof Error
            ? state.journalError.message
            : String(state.journalError)
        }`,
      );
    }

    if (!state.credential?.publisherId && !state.credential?.publisherEmail) {
      await recordPermanentFinalizeFailure(state, request, {
        error: "No authorized caption publisher identity was retained.",
      });
      return "permanent";
    }

    const abortController = new AbortController();
    const requestTimer = setTimeout(
      () => abortController.abort(new Error("Caption finalize request timed out.")),
      FINALIZE_REQUEST_TIMEOUT_MS,
    );
    finalizeAbortControllers.add(abortController);
    let response;

    try {
      response = await fetch(portalFinalizeUrl(), {
        body: JSON.stringify({
          ...request,
          publisherEmail: state.credential.publisherEmail,
          publisherId: state.credential.publisherId,
          publisherSessionId: state.credential.publisherSessionId,
        }),
        headers: {
          Authorization: `Bearer ${CAPTIONS_FINALIZE_SECRET}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        signal: abortController.signal,
      });
    } finally {
      clearTimeout(requestTimer);
      finalizeAbortControllers.delete(abortController);
    }
    const responseText = await response.text();

    if (!response.ok) {
      const error = `Portal finalize returned HTTP ${response.status}: ${responseText.slice(0, 400)}`;

      if (classifyFinalizeStatus(response.status) === "permanent") {
        await recordPermanentFinalizeFailure(state, request, {
          error,
          httpStatus: response.status,
        });
        return "permanent";
      }

      throw new Error(error);
    }

    await queueJournalRecord(state, {
      at: new Date().toISOString(),
      digest: request.digest,
      sequenceEnd: request.sequenceEnd,
      type: "submitted",
    });
    rememberSubmittedRoomHistory(state.buffer.room, request.segments);
    const needsFollowUp = state.buffer.completeFinalize(request.sequenceEnd);
    state.finalizeAttempts = 0;
    console.log(
      `Caption transcript finalized for ${state.buffer.room}/${state.buffer.epochId}: ` +
        `${request.segments.length} segments (${request.reason})`,
    );

    if (needsFollowUp) {
      state.finalizeAfterCurrentReason = "segments arrived during finalize";
    } else {
      await removeCompletedEpoch(state);
    }

    return "success";
  } catch (error) {
    state.buffer.failFinalize();
    state.finalizeAttempts += 1;
    const message = error instanceof Error ? error.message : String(error);
    await queueJournalRecord(state, {
      at: new Date().toISOString(),
      attempt: state.finalizeAttempts,
      digest: request.digest,
      error: message,
      sequenceEnd: request.sequenceEnd,
      type: "finalize_failure",
    }).catch(() => {});
    console.error(
      `Caption transcript finalize failed for ${state.buffer.room}/${state.buffer.epochId}: ${message}`,
    );

    if (!shuttingDown) {
      scheduleEpochFinalize(
        state,
        "retry after finalize failure",
        finalizeRetryDelay(state.finalizeAttempts, { baseMs: FINALIZE_DELAY_MS }),
      );
    }

    return "retryable";
  }
}

function startEpochFinalize(state, reason) {
  if (shutdownDeadlineReached) {
    return null;
  }

  if (state.finalizeJob) {
    state.finalizeAfterCurrentReason = reason;
    return state.finalizeJob;
  }

  const request = state.buffer.beginFinalize(reason);

  if (!request) {
    return null;
  }

  const job = performEpochFinalize(state, request)
    .catch(async (error) => {
      state.buffer.failFinalize();
      const message = error instanceof Error ? error.message : String(error);
      console.error(
        `Caption transcript finalize crashed for ${state.buffer.room}/${state.buffer.epochId}: ${message}`,
      );
      return "retryable";
    })
    .then((outcome) => {
      state.finalizeJob = null;
      pendingFinalizeJobs.delete(job);
      const followUpReason = state.finalizeAfterCurrentReason;
      state.finalizeAfterCurrentReason = null;

      if (
        outcome === "success" &&
        followUpReason &&
        state.buffer.hasUnsubmittedSegments &&
        !state.buffer.permanentFailure
      ) {
        if (shuttingDown) {
          startEpochFinalize(state, followUpReason);
        } else {
          scheduleEpochFinalize(state, followUpReason, 0);
        }
      }

      return outcome;
    });

  state.finalizeJob = job;
  pendingFinalizeJobs.add(job);
  return job;
}

async function closeEpochIfUnused(state, reason) {
  if (!state || state.references.size > 0) {
    return;
  }

  if (
    state.publisherEpochKey &&
    publisherEpochs.get(state.publisherEpochKey) === state.buffer.epochId
  ) {
    publisherEpochs.delete(state.publisherEpochKey);
  }

  if (!state.closedAt) {
    state.closedAt = new Date().toISOString();
    await queueJournalRecord(state, {
      at: state.closedAt,
      reason,
      type: "closed",
    }).catch(() => {});
  }

  if (state.references.size > 0) {
    return;
  }

  if (!state.buffer.hasUnsubmittedSegments) {
    await removeCompletedEpoch(state);
    return;
  }

  if (!shuttingDown) {
    scheduleEpochFinalize(state, reason, FINALIZE_DELAY_MS);
  }
}

async function recoverCaptionEpochs() {
  const recovered = await journalStore.recover();

  for (const recovery of recovered.sort((left, right) =>
    String(left.buffer.createdAt).localeCompare(String(right.buffer.createdAt)))) {
    if (recovery.permanentFailure) {
      console.error(
        `Caption journal ${path.basename(recovery.filePath)} has a permanent failure and was retained.`,
      );
      continue;
    }

    const state = createEpochState({
      buffer: recovery.buffer,
      closed: recovery.closed,
      credential: recovery.credential,
      filePath: recovery.filePath,
      finalizeAttempts: recovery.finalizeAttempts,
      lastActivityAt: recovery.lastActivityAt,
    });
    epochStates.set(state.buffer.epochId, state);

    if (!state.closedAt) {
      state.closedAt = new Date().toISOString();
      await queueJournalRecord(state, {
        at: state.closedAt,
        reason: "relay recovery",
        type: "closed",
      }).catch(() => {});
    }

    if (!state.buffer.hasUnsubmittedSegments) {
      await removeCompletedEpoch(state);
      continue;
    }

    if (!state.credential?.publisherId && !state.credential?.publisherEmail) {
      await recordPermanentFinalizeFailure(state, null, {
        error: "Recovered caption epoch has no authorized publisher identity.",
      });
      continue;
    }

    scheduleEpochFinalize(
      state,
      "relay recovery",
      recovery.finalizeAttempts > 0
        ? finalizeRetryDelay(recovery.finalizeAttempts, { baseMs: FINALIZE_DELAY_MS })
        : 0,
    );
  }
}

function roomHistorySnapshot(room) {
  const now = Date.now();
  pruneRoomHistoryCache(now);
  const cached = roomHistoryCache.get(room);
  const segmentsById = new Map();

  if (cached) {
    cached.expiresAt = now + CAPTIONS_HISTORY_TTL_MS;
    cached.lastTouchedAt = now;

    for (const segment of cached.segments) {
      segmentsById.set(segment.id, segment);
    }
  }

  for (const state of epochStates.values()) {
    if (state.buffer.room !== room || state.buffer.permanentFailure) {
      continue;
    }

    for (const segment of state.buffer.segments) {
      if (segment.provisional) {
        continue;
      }

      const historySegment = publicHistorySegment(segment);
      segmentsById.set(historySegment.id, historySegment);
    }
  }

  return [...segmentsById.values()]
    .sort((left, right) => {
      const timestampOrder = left.ts.localeCompare(right.ts);
      return timestampOrder || left.id.localeCompare(right.id);
    })
    .slice(-CAPTIONS_HISTORY_SEGMENT_LIMIT);
}

function registerRoomSession(session) {
  if (!session.room) {
    return;
  }

  session.epochState?.references.activate(session);
  const sessions = roomSessions.get(session.room) ?? new Set();
  sessions.add(session);
  roomSessions.set(session.room, sessions);
}

function unregisterRoomSession(session) {
  session.epochState?.references.release(session);

  if (!session.room) {
    return;
  }

  const sessions = roomSessions.get(session.room);

  if (!sessions) {
    return;
  }

  sessions.delete(session);

  if (sessions.size === 0) {
    roomSessions.delete(session.room);
  }
}

function broadcastRoom(session, payload, options) {
  if (!session.room) {
    return;
  }

  const sessions = roomSessions.get(session.room);

  if (!sessions) {
    return;
  }

  for (const peer of sessions) {
    sendJson(peer.client, {
      ...payload,
      room: session.room,
    }, options);
  }
}

function translationUnavailable(reason, retryable = false) {
  return {
    reason,
    retryable,
    status: "not-delivered",
  };
}

function translatedCaption(value, sourceCaptionId, targetLanguage) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const translation = value.translation;

  if (!translation || typeof translation !== "object" || Array.isArray(translation)) {
    return null;
  }

  const text = stringValue(translation.text);

  if (
    value.status !== "delivered" ||
    !text ||
    translation.sourceCaptionId !== sourceCaptionId ||
    translation.targetLanguage !== targetLanguage
  ) {
    return null;
  }

  return text;
}

async function requestCaptionTranslation({
  continuation,
  occurredAt,
  room,
  sourceCaptionId,
  sourceLanguage,
  targetLanguage,
  text,
}) {
  if (shuttingDown) {
    return translationUnavailable("cancelled");
  }

  const abortController = new AbortController();
  const requestTimer = setTimeout(
    () => abortController.abort(new Error("Caption translation request timed out.")),
    TRANSLATION_REQUEST_TIMEOUT_MS,
  );
  translationAbortControllers.add(abortController);

  try {
    const response = await fetch(portalTranslationUrl(), {
      body: JSON.stringify({
        ...(continuation ? { continuation } : {}),
        occurredAt,
        room,
        sourceCaptionId,
        sourceLanguage,
        targetLanguage,
        text,
      }),
      headers: {
        Authorization: `Bearer ${CAPTIONS_FINALIZE_SECRET}`,
        "Content-Type": "application/json",
      },
      method: "POST",
      signal: abortController.signal,
    });
    const payload = await response.json().catch(() => null);
    const translatedText = translatedCaption(
      payload,
      sourceCaptionId,
      targetLanguage,
    );

    if (translatedText) {
      return {
        status: "delivered",
        text: translatedText,
      };
    }

    if (
      payload?.status === "not-delivered" &&
      typeof payload.reason === "string" &&
      typeof payload.retryable === "boolean"
    ) {
      return translationUnavailable(payload.reason, payload.retryable);
    }

    return translationUnavailable("provider-unavailable", response.status >= 500);
  } catch (error) {
    if (abortController.signal.aborted) {
      return translationUnavailable(
        shuttingDown ? "cancelled" : "deadline-exceeded",
      );
    }

    console.error(
      `Caption translation request failed for ${room}: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
    return translationUnavailable("provider-unavailable", true);
  } finally {
    clearTimeout(requestTimer);
    translationAbortControllers.delete(abortController);
  }
}

function translationPeerGroups(session) {
  const peers = roomSessions.get(session.room);

  if (!peers) {
    return new Map();
  }

  const recipientsByLanguagePair = new Map();

  for (const peer of peers) {
    const selection = peer.translation;

    if (!selection || peer.client.readyState !== WebSocket.OPEN) {
      continue;
    }

    const key = `${selection.sourceLanguage}\u0000${selection.targetLanguage}`;
    const group = recipientsByLanguagePair.get(key) ?? {
      recipients: [],
      selection,
    };
    group.recipients.push(peer);
    recipientsByLanguagePair.set(key, group);
  }

  return recipientsByLanguagePair;
}

// --- Speculative translation -------------------------------------------------
// Sautech finals trail speech by ~3s, but its partials stabilize within ~1.2s.
// A LocalAgreement-2 policy commits the prefix that two consecutive partials
// agree on, translates committed clauses immediately, and reconciles on the
// real final so listeners hear translation while the speaker is still talking.

const SPECULATIVE_MIN_COMMIT_WORDS = 3;
const SPECULATIVE_IDLE_COMMIT_MS = 2_500;
const CLAUSE_END_PATTERN = /[.!?\u061F\u060C\u2026:,]$/u;

function resetSpeculativeState(session) {
  session.speculative = {
    carryTextByPair: new Map(),
    committedWordCount: 0,
    lastCommitAt: Date.now(),
    lastPartialWords: [],
    ordinal: 0,
    sourceParts: [],
    translatedPartsByPair: new Map(),
  };
}

function stableWordCount(previousWords, currentWords) {
  const limit = Math.min(previousWords.length, currentWords.length);
  let count = 0;

  while (count < limit && previousWords[count] === currentWords[count]) {
    count += 1;
  }

  return count;
}

function splitWords(text) {
  return text.split(/\s+/u).filter(Boolean);
}

async function translateForGroup(session, group, { contextSourceText, sourceCaptionId, text, timestamp, voice }, spec) {
  const { recipients, selection } = group;
  const pairKey = `${selection.sourceLanguage}\u0000${selection.targetLanguage}`;
  const carried = spec?.carryTextByPair.get(pairKey);
  const requestText = carried ? `${carried} ${text}` : text;
  const priorTranslation = (spec?.translatedPartsByPair.get(pairKey) ?? []).join(" ");
  const continuation =
    contextSourceText && priorTranslation
      ? {
          sourceText: contextSourceText.slice(-600),
          translatedText: priorTranslation.slice(-600),
        }
      : null;

  const outcome = await requestCaptionTranslation({
    continuation,
    occurredAt: timestamp,
    room: session.room,
    sourceCaptionId,
    sourceLanguage: selection.sourceLanguage,
    targetLanguage: selection.targetLanguage,
    text: requestText,
  });

  if (outcome.status === "delivered") {
    spec?.carryTextByPair.delete(pairKey);
    const parts = spec?.translatedPartsByPair.get(pairKey) ?? [];
    parts.push(outcome.text);
    spec?.translatedPartsByPair.set(pairKey, parts);

    for (const recipient of recipients) {
      if (recipient.client.readyState !== WebSocket.OPEN) {
        continue;
      }

      sendJson(recipient.client, {
        room: session.room,
        sourceCaptionId,
        targetLanguage: selection.targetLanguage,
        text: outcome.text,
        ts: timestamp,
        type: "translation",
        ...(voice === "skip" ? { voice: "skip" } : {}),
      }, { volatile: true });
    }

    return outcome.text;
  }

  // Keep untranslated words so the next chunk (or the final remainder)
  // carries them instead of silently dropping speech.
  spec?.carryTextByPair.set(pairKey, requestText);

  if (voice !== "speculative") {
    for (const recipient of recipients) {
      sendJson(recipient.client, {
        reason: outcome.reason,
        retryable: outcome.retryable,
        room: session.room,
        status: "unavailable",
        ts: new Date().toISOString(),
        type: "translation-status",
      }, { volatile: true });
    }
  }

  return null;
}

function enqueueTranslationTask(session, task) {
  if (!session.speculative) {
    resetSpeculativeState(session);
  }

  const spec = session.speculative;
  task.contextSourceText = spec.sourceParts.join(" ");
  spec.sourceParts.push(task.text);
  session.translationChain = (session.translationChain ?? Promise.resolve())
    .then(async () => {
      const groups = translationPeerGroups(session);

      if (groups.size === 0) {
        return;
      }

      await Promise.all(
        [...groups.values()].map((group) => translateForGroup(session, group, task, spec)),
      );
    })
    .catch((error) => {
      console.error(
        `Caption translation task failed for ${session.room ?? "unknown"}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    });
}

function maybeCommitSpeculative(session, partialText, timestamp) {
  if (!session.room) {
    return;
  }

  if (!session.speculative) {
    resetSpeculativeState(session);
  }

  if (translationPeerGroups(session).size === 0) {
    // Nobody is listening; track the partial so a mid-utterance subscriber
    // starts from the words spoken after they joined.
    session.speculative.lastPartialWords = splitWords(partialText);
    session.speculative.committedWordCount = Math.min(
      session.speculative.committedWordCount,
      session.speculative.lastPartialWords.length,
    );
    return;
  }

  const spec = session.speculative;
  const currentWords = splitWords(partialText);
  const stable = stableWordCount(spec.lastPartialWords, currentWords);
  spec.lastPartialWords = currentWords;

  const pendingWords = currentWords.slice(spec.committedWordCount, stable);

  if (pendingWords.length === 0) {
    return;
  }

  const chunkText = pendingWords.join(" ");
  const endsClause = CLAUSE_END_PATTERN.test(chunkText);
  const idle = Date.now() - spec.lastCommitAt >= SPECULATIVE_IDLE_COMMIT_MS;

  if (pendingWords.length < SPECULATIVE_MIN_COMMIT_WORDS && !endsClause && !idle) {
    return;
  }

  spec.committedWordCount = stable;
  spec.lastCommitAt = Date.now();
  spec.ordinal += 1;

  enqueueTranslationTask(session, {
    sourceCaptionId: `spec:${session.publisherSessionId}:${session.transcriptionId}:${String(spec.ordinal)}`,
    text: chunkText,
    timestamp,
    voice: "speculative",
  });
}

async function translateFinalCaption(session, segment) {
  if (!session.room || !segment?.digest || !segment.text || !segment.timestamp) {
    return;
  }

  if (!session.speculative) {
    resetSpeculativeState(session);
  }

  const spec = session.speculative;
  const finalWords = splitWords(segment.text);
  const committed = Math.min(spec.committedWordCount, finalWords.length);
  const remainderText = finalWords.slice(committed).join(" ");
  const usedDigestDirectly = committed === 0;

  // Speak only the words not already spoken speculatively. When nothing was
  // committed, this IS the canonical translation and keys by the segment
  // digest so transcripts display it in place.
  if (remainderText) {
    enqueueTranslationTask(session, {
      sourceCaptionId: usedDigestDirectly ? segment.digest : `${segment.digest}:tail`,
      text: remainderText,
      timestamp: segment.timestamp,
      voice: "speculative-final",
    });
  }

  // Then publish the assembled full translation for the transcript display,
  // keyed by the real segment digest, without re-speaking it.
  const finalizeSpec = spec;
  session.translationChain = (session.translationChain ?? Promise.resolve()).then(() => {
    if (usedDigestDirectly) {
      return;
    }

    const groups = translationPeerGroups(session);

    for (const [pairKey, group] of groups) {
      const parts = finalizeSpec.translatedPartsByPair.get(pairKey);

      if (!parts || parts.length === 0) {
        continue;
      }

      for (const recipient of group.recipients) {
        if (recipient.client.readyState !== WebSocket.OPEN) {
          continue;
        }

        sendJson(recipient.client, {
          room: session.room,
          sourceCaptionId: segment.digest,
          targetLanguage: group.selection.targetLanguage,
          text: parts.join(" "),
          ts: segment.timestamp,
          type: "translation",
          voice: "skip",
        }, { volatile: true });
      }
    }
  });

  resetSpeculativeState(session);
}

function createProtocolConfig() {
  const endpoint = requiredEnv("SAUTECH_ASR_ENDPOINT", "SAUTECH_ENDPOINT");
  const language = readEnv("SAUTECH_ASR_LANGUAGE") ?? "codeswitch";

  return {
    apiKey: requiredEnv("SAUTECH_ASR_API_KEY", "SAUTECH_API_KEY"),
    diarizationEnabled: readEnv("SAUTECH_REALTIME_DIARIZATION") === "1",
    language,
    languageId: languageToId(language),
    origin: readEnv("SAUTECH_ASR_ORIGIN") ?? "https://asr.example.com",
    resultEvent: "transcription_result",
    socketPath: normalizeSocketPath(readEnv("SAUTECH_ASR_PATH", "SAUTECH_SOCKET_PATH") ?? "/realtime/socket.io/"),
    socketUrl: normalizeSocketUrl(endpoint),
  };
}

function createSession(client, protocol, authConfig, createProviderSocket = null) {
  return {
    authenticating: false,
    authConfig,
    audioQueue: [],
    bufferedBytes: 0,
    client,
    closePromise: null,
    closing: false,
    connected: false,
    createProviderSocket,
    epochOperationTail: Promise.resolve(),
    epochState: null,
    finalResultOrdinal: 0,
    finalSent: false,
    finalizeRequested: false,
    firstPacket: true,
    handshakePromise: null,
    handshakeComplete: false,
    lastActivityAt: Date.now(),
    latestPartial: null,
    pendingSegmentWrites: new Set(),
    providerDrainPromise: null,
    providerDrainResolve: null,
    publisherEmail: null,
    publisherId: null,
    publisherLeaseKey: null,
    publisherSessionId: crypto.randomUUID(),
    protocol,
    queueDrainTimer: null,
    speculative: null,
    translationChain: Promise.resolve(),
    reconnectAttempts: 0,
    reconnectTimer: null,
    role: null,
    room: null,
    sautech: null,
    speaker: "Participant",
    speakerId: null,
    transcriptionId: crypto.randomUUID(),
    translation: null,
  };
}

function resetProviderStream(session) {
  resetSpeculativeState(session);
  session.transcriptionId = crypto.randomUUID();
  session.finalResultOrdinal = 0;
  session.firstPacket = true;
  session.finalSent = false;
  session.latestPartial = null;
}

function packetFlags(session, extraFlags = 0) {
  let flags = extraFlags;

  if (session.firstPacket) {
    flags |= START_FLAG;
    session.firstPacket = false;
  }

  if (session.protocol.diarizationEnabled) {
    flags |= DIARIZATION_FLAG;
  }

  return flags;
}

function emitAudio(session, chunk, extraFlags = 0) {
  if (!session.connected || !session.sautech?.connected || session.finalSent) {
    return false;
  }

  session.sautech.emit(
    "audio_stream",
    buildAudioStreamPacket({
      chunk,
      flags: packetFlags(session, extraFlags),
      languageId: session.protocol.languageId,
      transcriptionId: session.transcriptionId,
    }),
  );

  return true;
}

// Sautech's realtime backend rejects a stream whose first packets arrive in a
// single synchronous burst (ASR_TRANSCRIPTION_FAILED, verified 2026-08-16), so
// the reconnect backlog must drain paced rather than in one loop.
const QUEUE_DRAIN_INTERVAL_MS = 50;

function stopQueueDrain(session) {
  if (session.queueDrainTimer) {
    clearInterval(session.queueDrainTimer);
    session.queueDrainTimer = null;
  }
}

function drainOneQueuedChunk(session) {
  if (
    session.audioQueue.length === 0 ||
    !session.sautech?.connected ||
    session.finalSent
  ) {
    stopQueueDrain(session);
    return;
  }

  const chunk = session.audioQueue.shift();
  session.bufferedBytes -= chunk.length;
  emitAudio(session, chunk);

  if (session.audioQueue.length === 0) {
    stopQueueDrain(session);
  }
}

function flushQueuedAudio(session) {
  drainOneQueuedChunk(session);

  if (session.audioQueue.length > 0 && !session.queueDrainTimer) {
    session.queueDrainTimer = setInterval(
      () => drainOneQueuedChunk(session),
      QUEUE_DRAIN_INTERVAL_MS,
    );
  }
}

function flushQueuedAudioImmediately(session) {
  stopQueueDrain(session);

  while (session.audioQueue.length > 0 && session.sautech?.connected && !session.finalSent) {
    const chunk = session.audioQueue.shift();
    session.bufferedBytes -= chunk.length;
    emitAudio(session, chunk);
  }
}

function enqueueAudio(session, chunk) {
  session.audioQueue.push(chunk);
  session.bufferedBytes += chunk.length;

  while (session.bufferedBytes > MAX_AUDIO_BUFFER_BYTES && session.audioQueue.length > 0) {
    const dropped = session.audioQueue.shift();
    session.bufferedBytes -= dropped.length;
    sendJson(session.client, {
      message: "Live captions skipped audio during provider reconnect.",
      retryable: true,
      ts: new Date().toISOString(),
      type: "error",
    });
  }
}

function scheduleReconnect(session, reason) {
  if (session.closing || session.client.readyState !== WebSocket.OPEN) {
    return;
  }

  if (session.reconnectTimer) {
    return;
  }

  const delay = Math.min(10_000, 500 * 2 ** session.reconnectAttempts);
  session.reconnectAttempts += 1;
  sendJson(session.client, {
    reason,
    status: "reconnecting",
    ts: new Date().toISOString(),
    type: "status",
  }, { volatile: true });

  session.reconnectTimer = setTimeout(() => {
    session.reconnectTimer = null;
    void reconnectProvider(session).catch((error) => {
      console.error(
        `Caption provider reconnect failed for ${session.room ?? "unknown room"}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    });
  }, delay);
}

function trackSegmentWrite(session, write) {
  const tracked = Promise.resolve(write).catch((error) => {
    sendJson(session.client, {
      message: "Caption persistence failed; capture was stopped to avoid silent transcript loss.",
      retryable: true,
      ts: new Date().toISOString(),
      type: "error",
    });

    if (session.client.readyState === WebSocket.OPEN) {
      session.client.close(1011, "caption persistence failed");
    }

    throw error;
  });

  session.pendingSegmentWrites.add(tracked);
  void tracked
    .finally(() => session.pendingSegmentWrites.delete(tracked))
    .catch(() => {});
  return tracked;
}

function providerDedupeKey(session, payload, kind) {
  let marker = captionProviderDedupeMarker(payload);

  if (!marker) {
    session.finalResultOrdinal += 1;
    marker = `ordinal:${session.finalResultOrdinal}`;
  }

  return `${session.transcriptionId}:${kind}:${marker}`;
}

function resolveProviderDrain(session) {
  if (session.providerDrainResolve) {
    session.providerDrainResolve();
    session.providerDrainResolve = null;
  }
}

function ensureProviderDrainPromise(session) {
  if (!session.providerDrainPromise) {
    session.providerDrainPromise = new Promise((resolve) => {
      session.providerDrainResolve = resolve;
    });
  }

  return session.providerDrainPromise;
}

function persistProvisional(session, partial = session.latestPartial) {
  if (!partial) {
    return Promise.resolve(null);
  }

  return trackSegmentWrite(session, appendCaptionSegment(session, {
    dedupeKey: providerDedupeKey(session, partial.payload, "provisional"),
    provisional: true,
    text: partial.text,
    timestamp: partial.timestamp,
  }));
}

async function reconnectProvider(session) {
  await persistProvisional(session);

  if (session.closing || session.client.readyState !== WebSocket.OPEN) {
    return;
  }

  resetProviderStream(session);
  connectSautech(session);
}

async function handleProviderResult(session, payload) {
  if (payload?.id && payload.id !== session.transcriptionId) {
    return;
  }

  const isTerminal = captionProviderSignalsTerminal(payload);
  const text = typeof payload?.transcription === "string" ? payload.transcription.trim() : "";

  if (!text) {
    if (session.finalSent && isTerminal) {
      session.lastActivityAt = Date.now();
      resolveProviderDrain(session);
    }

    return;
  }

  const isFinal = Boolean(payload?.is_final || payload?.is_speech_final || isTerminal);
  const ts = new Date().toISOString();
  session.lastActivityAt = Date.now();

  if (isFinal) {
    const partialAtFinal = session.latestPartial;
    const segment = await trackSegmentWrite(session, appendCaptionSegment(session, {
      dedupeKey: providerDedupeKey(session, payload, "final"),
      text,
      timestamp: ts,
    }));

    if (
      partialAtFinal &&
      session.latestPartial === partialAtFinal &&
      captionFinalCommitsProvisional(text, partialAtFinal.text)
    ) {
      session.latestPartial = null;
    }

    if (segment) {
      broadcastRoom(session, {
        epochId: segment.epochId,
        id: segment.digest,
        sequence: segment.sequence,
        speaker: session.speaker,
        text,
        ts,
        type: "final",
      }, { volatile: false });
      void translateFinalCaption(session, segment);
    }

    if (session.finalSent && isTerminal) {
      resolveProviderDrain(session);
    }

    return;
  }

  session.latestPartial = { payload, text, timestamp: ts };
  broadcastRoom(session, {
    speaker: session.speaker,
    text,
    ts,
    type: "partial",
  }, { volatile: true });
  maybeCommitSpeculative(session, text, ts);
}

function connectSautech(session) {
  stopQueueDrain(session);

  if (session.sautech) {
    session.sautech.removeAllListeners();
    session.sautech.disconnect();
  }

  const socket = session.createProviderSocket
    ? session.createProviderSocket(session)
    : io(session.protocol.socketUrl, {
        extraHeaders: {
          Origin: session.protocol.origin,
          "x-api-key": session.protocol.apiKey,
        },
        // Each transcription stream must own its physical connection.
        // socket.io-client otherwise caches one Manager per URL and
        // multiplexes every session and reconnect over the same engine
        // connection, which Sautech rejects with ASR_TRANSCRIPTION_FAILED.
        forceNew: true,
        path: session.protocol.socketPath,
        reconnection: false,
        timeout: 30_000,
        transports: ["websocket"],
      });

  session.sautech = socket;
  session.connected = false;

  socket.on("connect", () => {
    session.connected = true;
    session.reconnectAttempts = 0;
    sendJson(session.client, {
      room: session.room,
      speaker: session.speaker,
      status: "ready",
      ts: new Date().toISOString(),
      type: "status",
    });
    flushQueuedAudio(session);
  });

  socket.on("connect_error", (error) => {
    session.connected = false;
    scheduleReconnect(session, error.message);
  });

  socket.on("disconnect", (reason) => {
    session.connected = false;

    if (!session.closing) {
      scheduleReconnect(session, reason);
    }
  });

  socket.on("error", (payload) => {
    const retryable = typeof payload === "object" && payload ? Boolean(payload.retryable) : false;
    const message =
      typeof payload === "string"
        ? payload
        : typeof payload?.message === "string"
          ? payload.message
          : "Sautech realtime error";

    console.error(
      `Sautech provider error for room ${session.room ?? "unknown"} (retryable=${String(retryable)}): ${message}`,
    );

    sendJson(session.client, {
      message,
      retryable,
      ts: new Date().toISOString(),
      type: "error",
    });

    if (retryable) {
      session.connected = false;
      socket.disconnect();
      scheduleReconnect(session, message);
    }
  });

  socket.on(session.protocol.resultEvent, (payload) => {
    void handleProviderResult(session, payload).catch((error) => {
      console.error(
        `Caption provider result failed for ${session.room ?? "unknown room"}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    });
  });
}

async function reconnectQueuedAudioForDrain(session) {
  if (session.sautech?.connected || session.audioQueue.length === 0) {
    return;
  }

  await persistProvisional(session);

  resetProviderStream(session);
  connectSautech(session);
  const socket = session.sautech;

  if (!socket) {
    return;
  }

  await new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timer);
      socket.off("connect", finish);
      socket.off("connect_error", finish);
      resolve();
    };
    const timer = setTimeout(finish, PROVIDER_DRAIN_TIMEOUT_MS);

    socket.once("connect", finish);
    socket.once("connect_error", finish);
  });

  if (!session.sautech?.connected && session.audioQueue.length > 0) {
    sendJson(session.client, {
      message: "Queued caption audio could not reconnect to the provider before shutdown.",
      retryable: true,
      ts: new Date().toISOString(),
      type: "error",
    });
  }
}

function sendFinal(session) {
  if (session.finalSent) {
    return;
  }

  // Ship any backlog before the FINAL marker; a mid-stream burst is accepted
  // by the provider once the transcription pipeline is initialized.
  flushQueuedAudioImmediately(session);

  session.finalSent = true;
  ensureProviderDrainPromise(session);

  if (session.sautech?.connected) {
    session.sautech.emit(
      "audio_stream",
      buildAudioStreamPacket({
        chunk: Buffer.alloc(0),
        flags: FINAL_FLAG | (session.protocol.diarizationEnabled ? DIARIZATION_FLAG : 0),
        languageId: session.protocol.languageId,
        transcriptionId: session.transcriptionId,
      }),
    );
  }
}

function closeSession(session, reason = "caption client disconnected") {
  if (session.closePromise) {
    return session.closePromise;
  }

  session.closing = true;

  if (session.reconnectTimer) {
    clearTimeout(session.reconnectTimer);
    session.reconnectTimer = null;
  }

  session.closePromise = (async () => {
    try {
      await session.handshakePromise?.catch(() => {});
      const hasProviderWork = Boolean(
        session.role === "publisher" &&
          (session.handshakeComplete ||
            session.sautech ||
            session.audioQueue.length > 0 ||
            session.latestPartial),
      );

      if (hasProviderWork) {
        await reconnectQueuedAudioForDrain(session);
        sendFinal(session);
        const terminalPromise = ensureProviderDrainPromise(session);

        await settleProviderDrain({
          getProvisional: () => session.latestPartial,
          persistProvisional: (partial) => persistProvisional(session, partial),
          terminalPromise,
          timeoutMs: PROVIDER_DRAIN_TIMEOUT_MS,
        });
      }

      await Promise.allSettled([...session.pendingSegmentWrites]);
      session.sautech?.removeAllListeners();
      session.sautech?.disconnect();
      session.sautech = null;
      session.connected = false;
      session.audioQueue = [];
      session.bufferedBytes = 0;
    } finally {
      unregisterRoomSession(session);
      try {
        await closeEpochIfUnused(
          session.epochState,
          session.finalizeRequested ? "last client finalized" : reason,
        );
      } finally {
        releasePublisherLease(session);
      }
    }

    sendJson(session.client, {
      status: "drained",
      ts: new Date().toISOString(),
      type: "finalized",
    });
  })().catch((error) => {
    console.error(
      `Caption session close failed for ${session.room ?? "unknown room"}: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );

    if (session.client.readyState === WebSocket.OPEN) {
      session.client.close(1011, "caption drain failed");
    }
  });

  return session.closePromise;
}

async function handleHandshake(session, payload) {
  const room = sanitizeText(payload?.room, "");

  if (!room) {
    session.client.close(1008, "room is required");
    return;
  }

  session.authenticating = true;
  let tokenResult;

  try {
    tokenResult = await verifyCaptionToken({
      authConfig: session.authConfig,
      payload,
      room,
    });
  } finally {
    session.authenticating = false;
  }

  if (!tokenResult.ok) {
    session.client.close(tokenResult.code, tokenResult.reason);
    return;
  }

  if (session.closing || session.client.readyState !== WebSocket.OPEN) {
    return;
  }

  session.room = room;
  session.publisherEmail = tokenResult.publisherEmail;
  session.publisherId = tokenResult.publisherId;
  session.role = tokenResult.role;
  session.speaker = tokenResult.speaker;
  session.speakerId = tokenResult.speakerId;
  session.translation = translationSelection(payload?.translation);

  if (session.role === "publisher") {
    const leaseAcquired = await acquirePublisherLease(session);

    if (!leaseAcquired) {
      session.client.close(1008, "caption publisher already active");
      return;
    }

    try {
      await getOrCreateEpoch(session);
    } catch (error) {
      releasePublisherLease(session);
      console.error(
        `Caption epoch initialization failed for ${room}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      session.client.close(1011, "caption journal unavailable");
      return;
    }
  }

  if (session.closing || session.client.readyState !== WebSocket.OPEN) {
    const state = session.epochState;
    state?.references.release(session);
    session.epochState = null;
    await closeEpochIfUnused(state, "caption client closed during handshake");
    releasePublisherLease(session);
    return;
  }

  session.handshakeComplete = true;
  session.lastActivityAt = Date.now();
  registerRoomSession(session);
  sendJson(session.client, {
    room: session.room,
    segments: roomHistorySnapshot(session.room),
    ts: new Date().toISOString(),
    type: "history",
  });

  if (session.role === "subscriber") {
    sendJson(session.client, {
      room: session.room,
      status: "ready",
      ts: new Date().toISOString(),
      type: "status",
    });
    return;
  }

  sendJson(session.client, {
    room: session.room,
    speaker: session.speaker,
    status: "connecting",
    ts: new Date().toISOString(),
    type: "status",
  });
  connectSautech(session);
}

async function handleClientMessage(session, data, isBinary) {
  if (!session.handshakeComplete) {
    if (session.handshakePromise) {
      return;
    }

    if (isBinary) {
      session.client.close(1008, "initial JSON message required");
      return;
    }

    const handshakePromise = handleHandshake(session, safeJsonParse(data));
    session.handshakePromise = handshakePromise;

    try {
      await handshakePromise;
    } finally {
      if (session.handshakePromise === handshakePromise) {
        session.handshakePromise = null;
      }
    }
    return;
  }

  if (!isBinary) {
    const payload = safeJsonParse(data);

    if (payload?.type === "translation") {
      const selection = translationSelection(payload.translation);

      if (!selection) {
        session.translation = null;
        sendJson(session.client, {
          reason: "policy-blocked",
          retryable: false,
          room: session.room,
          status: "unavailable",
          ts: new Date().toISOString(),
          type: "translation-status",
        });
        return;
      }

      session.translation = selection;
      sendJson(session.client, {
        room: session.room,
        sourceLanguage: selection.sourceLanguage,
        status: "selected",
        targetLanguage: selection.targetLanguage,
        ts: new Date().toISOString(),
        type: "translation-status",
      });
      return;
    }

    if (payload?.type === "end" || payload?.type === "finalize") {
      session.finalizeRequested ||= payload.type === "finalize";
      void closeSession(
        session,
        payload.type === "finalize" ? "client finalize" : "captions stopped",
      );
      return;
    }

    if (payload?.type === "ping") {
      sendJson(session.client, { ts: new Date().toISOString(), type: "pong" });
    }

    return;
  }

  if (session.closing) {
    return;
  }

  if (session.role !== "publisher") {
    session.client.close(1008, "captions publication not allowed");
    return;
  }

  const chunk = toBuffer(data);

  if (chunk.length === 0 || chunk.length > MAX_AUDIO_FRAME_BYTES || session.finalSent) {
    return;
  }

  session.lastActivityAt = Date.now();

  // While a reconnect backlog is draining, later frames must queue behind it
  // to preserve ordering instead of jumping straight to the provider.
  if (session.audioQueue.length > 0) {
    enqueueAudio(session, chunk);
    flushQueuedAudio(session);
    return;
  }

  if (!emitAudio(session, chunk)) {
    enqueueAudio(session, chunk);
  }
}

const PLAINTEXT_WS_LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

async function readTlsConfig() {
  const publicSocketUrl = readEnv("NEXT_PUBLIC_CAPTIONS_WS_URL");

  if (publicSocketUrl?.toLowerCase().startsWith("ws://")) {
    // Plaintext ws:// is only acceptable when the relay is loopback-only (local
    // dev) or explicitly sits behind a TLS-terminating reverse proxy (prod VM:
    // nginx serves wss:// publicly and proxies to us over the host network).
    let hostname = "";
    try {
      hostname = new URL(publicSocketUrl).hostname.toLowerCase();
    } catch {
      throw new Error(
        `NEXT_PUBLIC_CAPTIONS_WS_URL is not a valid URL: ${publicSocketUrl}`,
      );
    }

    const behindTlsProxy = readEnv("CAPTIONS_BEHIND_TLS_PROXY") === "1";

    if (!PLAINTEXT_WS_LOOPBACK_HOSTS.has(hostname) && !behindTlsProxy) {
      throw new Error(
        `Refusing plaintext ws:// on non-loopback host "${hostname}". Use wss:// ` +
          "(set CAPTIONS_TLS_KEY/CAPTIONS_TLS_CERT), or set CAPTIONS_BEHIND_TLS_PROXY=1 " +
          "only when a TLS-terminating reverse proxy fronts this relay.",
      );
    }

    return null;
  }

  const keyPath =
    readEnv("CAPTIONS_TLS_KEY", "CAPTIONS_HTTPS_KEY") ??
    path.join(portalDir, ".next", "certificates", "openmeet-lan-key.pem");
  const certPath =
    readEnv("CAPTIONS_TLS_CERT", "CAPTIONS_HTTPS_CERT") ??
    path.join(portalDir, ".next", "certificates", "openmeet-lan-cert.pem");

  try {
    const [key, cert] = await Promise.all([readFile(keyPath), readFile(certPath)]);
    return { cert, key };
  } catch {
    return null;
  }
}

export async function startCaptionsRelay({
  allowedOrigins = createAllowedOrigins(),
  authConfig = createAuthConfig(),
  createProviderSocket = null,
  host = readEnv("CAPTIONS_WS_HOST") ?? "0.0.0.0",
  listen,
  port = numberEnv("CAPTIONS_WS_PORT", 8790),
  protocol = createProtocolConfig(),
  tlsConfig,
  webSocketServer = null,
} = {}) {
  const shouldListen = listen ?? webSocketServer === null;
  const resolvedTlsConfig =
    tlsConfig === undefined ? await readTlsConfig() : tlsConfig;
  const server = resolvedTlsConfig
    ? https.createServer(resolvedTlsConfig)
    : http.createServer();
  const wss =
    webSocketServer ??
    new WebSocketServer({
      maxPayload: MAX_AUDIO_FRAME_BYTES,
      server,
      verifyClient: ({ origin }, done) => {
        if (shuttingDown) {
          done(false, 503, "Captions relay is shutting down");
          return;
        }

        const normalizedOrigin = normalizeOrigin(origin);

        if (normalizedOrigin && allowedOrigins.has(normalizedOrigin)) {
          done(true);
          return;
        }

        console.warn(`Captions relay rejected origin: ${origin || "missing"}`);
        done(false, 403, "Forbidden origin");
      },
    });
  const sessions = new Set();
  const pendingSessionDrains = new Set();

  const drainSession = (session, reason) => {
    const drain = closeSession(session, reason);

    if (!pendingSessionDrains.has(drain)) {
      pendingSessionDrains.add(drain);
      void drain
        .finally(() => {
          pendingSessionDrains.delete(drain);
          sessions.delete(session);
        })
        .catch(() => {});
    }

    return drain;
  };

  await journalStore.initialize();
  await recoverCaptionEpochs();

  wss.on("connection", (client) => {
    if (shuttingDown) {
      client.close(1012, "server shutdown");
      return;
    }

    const session = createSession(
      client,
      protocol,
      authConfig,
      createProviderSocket,
    );
    sessions.add(session);

    const handshakeTimer = setTimeout(() => {
      if (!session.handshakeComplete && client.readyState === WebSocket.OPEN) {
        client.close(1008, "initial JSON message required");
      }
    }, HANDSHAKE_TIMEOUT_MS);

    client.on("message", (data, isBinary) => {
      void handleClientMessage(session, data, isBinary).catch((error) => {
        console.error(
          `Caption client message failed for ${session.room ?? "unknown room"}: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );

        if (client.readyState === WebSocket.OPEN) {
          client.close(1011, "caption relay error");
        }
      });
    });

    client.on("close", () => {
      clearTimeout(handshakeTimer);
      void drainSession(session, "caption client disconnected");
    });

    client.on("error", () => {
      clearTimeout(handshakeTimer);
      void drainSession(session, "caption client error");
    });
  });

  silentSessionSweepTimer = setInterval(() => {
    const cutoff = Date.now() - SILENT_SESSION_TTL_MS;

    for (const session of sessions) {
      if (
        session.role === "publisher" &&
        !session.closing &&
        session.lastActivityAt < cutoff
      ) {
        void drainSession(session, "caption session inactive");
        session.client.close(1000, "caption session inactive");
      }
    }
  }, SILENT_SESSION_SWEEP_INTERVAL_MS);
  silentSessionSweepTimer.unref?.();

  const shutdown = async () => {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    for (const abortController of translationAbortControllers) {
      abortController.abort(new Error("Captions relay is shutting down."));
    }
    if (silentSessionSweepTimer) {
      clearInterval(silentSessionSweepTimer);
      silentSessionSweepTimer = null;
    }

    for (const state of epochStates.values()) {
      if (state.finalizeTimer) {
        clearTimeout(state.finalizeTimer);
        state.finalizeTimer = null;
      }
    }

    const webSocketServerClosed = new Promise((resolve) => {
      wss.close(() => resolve());
    });
    const httpServerClosed = shouldListen
      ? new Promise((resolve) => {
          server.close(() => resolve());
        })
      : Promise.resolve();

    const drain = (async () => {
      for (const session of sessions) {
        session.finalizeRequested = true;
        void drainSession(session, "relay shutdown");
        session.client.close(1001, "server shutdown");
      }

      const attemptedBoundaries = new Map();

      while (true) {
        if (shutdownDeadlineReached) {
          break;
        }

        await Promise.allSettled([...pendingSessionDrains]);

        for (const state of [...epochStates.values()]) {
          await closeEpochIfUnused(state, "relay shutdown");

          if (state.finalizeJob) {
            attemptedBoundaries.set(
              state.buffer.epochId,
              Math.max(
                attemptedBoundaries.get(state.buffer.epochId) ?? 0,
                state.buffer.finalizingBoundary ?? state.buffer.lastSequence,
              ),
            );
            continue;
          }

          const attemptedBoundary = attemptedBoundaries.get(state.buffer.epochId) ?? 0;

          if (
            state.buffer.hasUnsubmittedSegments &&
            !state.buffer.permanentFailure &&
            state.buffer.lastSequence > attemptedBoundary
          ) {
            attemptedBoundaries.set(state.buffer.epochId, state.buffer.lastSequence);
            startEpochFinalize(state, "relay shutdown");
          }
        }

        await Promise.allSettled([...pendingFinalizeJobs]);
        await Promise.allSettled(
          [...epochStates.values()].map((state) => state.journalTail),
        );

        if (shutdownDeadlineReached) {
          break;
        }

        const hasNewBoundary = [...epochStates.values()].some((state) =>
          state.buffer.hasUnsubmittedSegments &&
          !state.buffer.permanentFailure &&
          !state.finalizeJob &&
          state.buffer.lastSequence > (attemptedBoundaries.get(state.buffer.epochId) ?? 0));

        if (
          pendingSessionDrains.size === 0 &&
          pendingFinalizeJobs.size === 0 &&
          !hasNewBoundary
        ) {
          break;
        }
      }
    })().catch((error) => {
      console.error(
        `Captions relay shutdown drain failed: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      process.exitCode = 1;
    });
    let timedOut = false;
    let shutdownTimer;
    const timeout = new Promise((resolve) => {
      shutdownTimer = setTimeout(() => {
        timedOut = true;
        shutdownDeadlineReached = true;
        resolve();
      }, SHUTDOWN_TIMEOUT_MS);
    });

    await Promise.race([drain, timeout]);
    clearTimeout(shutdownTimer);

    if (timedOut) {
      for (const abortController of finalizeAbortControllers) {
        abortController.abort(new Error("Captions relay shutdown deadline reached."));
      }

      for (const session of sessions) {
        session.sautech?.removeAllListeners();
        session.sautech?.disconnect();
        session.client.terminate();
      }

      for (const client of wss.clients) {
        client.terminate();
      }

      if (shouldListen) {
        server.closeAllConnections?.();
      }
    }

    await Promise.race([
      Promise.allSettled([drain, webSocketServerClosed, httpServerClosed]),
      new Promise((resolve) => setTimeout(resolve, 1_000)),
    ]);

    if (timedOut) {
      console.error("Captions relay shutdown reached its bounded drain deadline.");
      process.exitCode = 1;
    }
  };

  if (shouldListen) {
    await new Promise((resolve, reject) => {
      const handleError = (error) => {
        server.off("listening", handleListening);
        reject(error);
      };
      const handleListening = () => {
        server.off("error", handleError);
        resolve();
      };

      server.once("error", handleError);
      server.once("listening", handleListening);
      server.listen(port, host);
    });
  }

  const address = shouldListen ? server.address() : null;
  const listeningPort =
    address && typeof address === "object" ? address.port : shouldListen ? port : null;
  const scheme = resolvedTlsConfig ? "wss" : "ws";

  if (shouldListen) {
    console.log(`Captions relay listening on ${scheme}://${host}:${listeningPort}`);
  }

  return {
    host,
    port: listeningPort,
    server,
    shutdown,
    url: shouldListen ? `${scheme}://${host}:${listeningPort}` : null,
    wss,
  };
}

async function main() {
  const relay = await startCaptionsRelay();
  process.on("SIGINT", () => void relay.shutdown());
  process.on("SIGTERM", () => void relay.shutdown());
}

const isMainModule =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  main().catch((error) => {
    console.error(`Captions relay failed: ${error.message}`);
    process.exitCode = 1;
  });
}
