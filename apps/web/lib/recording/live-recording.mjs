/**
 * Pure rules for live call recording, shared by the server routes, the
 * recorder in the host's browser and the contract tests
 * (scripts/live-recording.test.mjs). No I/O here.
 */

/** A browser chunk is ~2 s of 720p video (~0.5 MB); 16 MiB leaves a wide margin. */
export const RECORDING_PART_MAX_BYTES = 16 * 1024 * 1024;
/** 4 h of 2 s chunks is 7,200; leave room for short slices. */
export const RECORDING_MAX_PARTS = 20_000;
/**
 * MediaRecorder timeslice. Chrome's MP4 muxer hands over a fragment one slice
 * late, and only at a keyframe, so short slices with a keyframe every second
 * keep what a closed tab loses to a few seconds (measured: 5 s slices lost up
 * to ~10 s, 2 s slices with 1 s keyframes ~2-4 s).
 */
export const RECORDING_CHUNK_MS = 2_000;
export const RECORDING_KEYFRAME_INTERVAL_MS = 1_000;
export const DEFAULT_MAX_RECORDING_SECONDS = 4 * 60 * 60;
/** A browser recording with no new chunk for this long is finalized by the server. */
export const RECORDING_STALE_MS = 90_000;
/** An assembly claimed this long ago without finishing (crashed process) is claimed again. */
export const RECORDING_ASSEMBLY_LEASE_MS = 30 * 60 * 1000;

const CONTENT_TYPES = {
  "video/mp4": "mp4",
  "video/webm": "webm",
};

/**
 * The stored type of a MediaRecorder stream. Codec parameters are dropped
 * (the container decides how the file is served); anything other than MP4 or
 * WebM is refused.
 */
export function normalizeRecordingContentType(value) {
  if (typeof value !== "string") return null;
  const base = value.split(";")[0].trim().toLowerCase();
  const extension = CONTENT_TYPES[base];
  return extension ? { contentType: base, extension } : null;
}

function safeSegment(value) {
  return String(value).replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^[-.]+|[-.]+$/g, "") || "meeting";
}

export function recordingObjectKey(slug, recordingId, extension) {
  return `recordings/${safeSegment(slug)}/${safeSegment(recordingId)}.${extension}`;
}

/** Chunks live next to the final object until assembly deletes them. */
export function recordingPartKey(objectKey, sequence) {
  return `${objectKey}.parts/${String(sequence).padStart(6, "0")}`;
}

export function parsePartSequence(value) {
  if (typeof value !== "string" || !/^\d{1,6}$/.test(value)) return null;
  const sequence = Number(value);
  return sequence < RECORDING_MAX_PARTS ? sequence : null;
}

/**
 * Which capture path this deployment uses.
 * - requested: RECORDING_MODE ("auto" | "egress" | "browser" | "off")
 * - hosted: LiveKit reached through a token endpoint (no server API, no Egress)
 * - liveKitServer: LIVEKIT_API_KEY/SECRET/URL set for our own server
 * - egressEnabled: LIVEKIT_EGRESS_ENABLED=true, set when the Egress service
 *   runs (compose profile `recording`). Without it `auto` never picks Egress,
 *   so a stack without the service records in the host's browser instead.
 * - storage: S3-compatible storage configured
 */
export function resolveRecordingMode({ egressEnabled = false, hosted, liveKitServer, requested, storage }) {
  const mode = (requested ?? "auto").trim().toLowerCase() || "auto";
  if (mode === "off" || !storage) return "off";
  if (mode === "browser") return "browser";
  if (mode === "egress") return !hosted && liveKitServer ? "egress" : "off";
  if (hosted) return "browser";
  if (!liveKitServer) return "off";
  return egressEnabled ? "egress" : "browser";
}

/** `LIVEKIT_EGRESS_ENABLED`: true, 1, yes or on (any case). */
export function parseEgressEnabled(value) {
  return typeof value === "string" && /^(true|1|yes|on)$/i.test(value.trim());
}

/**
 * Whether this person may start a recording now. The deployment mode wins
 * (`off` hides recording everywhere), then the organization's "Allow
 * recording" switch, then the call role (hosts only).
 */
export function recordingPermission({ mode, organizationAllowed, role }) {
  if (mode === "off") return { allowed: false, reason: "recording_unavailable" };
  if (!organizationAllowed) return { allowed: false, reason: "recording_disabled" };
  if (role !== "host") return { allowed: false, reason: "host_required" };
  return { allowed: true, reason: null };
}

/** Shown when an organization admin turned recording off. */
export const RECORDING_DISABLED_MESSAGE = "Recording is turned off for your organization.";

export function parseMaxRecordingSeconds(value) {
  const minutes = Number(value);
  if (!Number.isFinite(minutes) || minutes <= 0) return DEFAULT_MAX_RECORDING_SECONDS;
  return Math.round(Math.min(minutes, 24 * 60) * 60);
}

function toMs(value) {
  if (value == null) return null;
  const ms = value instanceof Date ? value.getTime() : Number(value);
  return Number.isFinite(ms) ? ms : null;
}

/** True once a recording ran past its allowed length. */
export function recordingLimitReached({ maxSeconds, now = Date.now(), startedAt }) {
  const started = toMs(startedAt);
  return started !== null && now - started >= maxSeconds * 1000;
}

/** A browser recording whose tab stopped sending chunks (closed, crashed, offline). */
export function isRecordingStale({ lastPartAt, now = Date.now(), staleMs = RECORDING_STALE_MS, startedAt }) {
  const last = toMs(lastPartAt) ?? toMs(startedAt);
  return last !== null && now - last >= staleMs;
}

/**
 * The stored duration: the file's own duration when it could be probed, else
 * what the recorder reported, else wall-clock time between start and the last
 * chunk. Never longer than the limit, never negative.
 */
export function resolveRecordingDuration({ endedAt, maxSeconds, probed, reported, startedAt }) {
  const pick = [probed, reported].find((value) => Number.isFinite(value) && value > 0);
  let seconds = pick;
  if (seconds === undefined) {
    const started = toMs(startedAt);
    const ended = toMs(endedAt);
    seconds = started !== null && ended !== null ? (ended - started) / 1000 : 0;
  }
  return Math.max(0, Math.min(Math.round(seconds), maxSeconds ?? Number.MAX_SAFE_INTEGER));
}

/** LiveKit EgressStatus values (livekit.EgressStatus). */
export const EGRESS_STATUS = {
  ABORTED: 5,
  ACTIVE: 1,
  COMPLETE: 3,
  ENDING: 2,
  FAILED: 4,
  LIMIT_REACHED: 6,
  STARTING: 0,
};

/**
 * What an `egress_ended` webhook means for the Recording row. A limit-reached
 * egress still wrote a usable file. Sizes are bigint in the protocol; duration
 * is nanoseconds.
 */
export function egressOutcome(info) {
  const file = Array.isArray(info?.fileResults) ? info.fileResults[0] : undefined;
  const sizeBytes = file?.size != null ? Number(file.size) : 0;
  const durationSeconds = file?.duration != null ? Number(file.duration) / 1e9 : 0;
  const usable =
    (info?.status === EGRESS_STATUS.COMPLETE || info?.status === EGRESS_STATUS.LIMIT_REACHED) &&
    sizeBytes > 0;
  if (usable) {
    return {
      durationSeconds: Math.max(0, Math.round(durationSeconds)),
      limitReached: info.status === EGRESS_STATUS.LIMIT_REACHED,
      ok: true,
      sizeBytes,
    };
  }
  const reason =
    (typeof info?.error === "string" && info.error.trim()) ||
    (info?.status === EGRESS_STATUS.ABORTED
      ? "The recording was aborted before it wrote a file."
      : sizeBytes <= 0 && info?.status === EGRESS_STATUS.COMPLETE
        ? "The recording finished without any media."
        : "The recorder failed.");
  return { ok: false, reason: reason.slice(0, 500) };
}

/**
 * LiveKit Cloud can report a finished egress (complete or limit reached)
 * with no fileResults, or with a file entry of size 0, although the MP4 is in
 * the bucket. Such an egress is checked against the bucket before it fails.
 */
export function egressNeedsBucketCheck(info) {
  const finished =
    info?.status === EGRESS_STATUS.COMPLETE || info?.status === EGRESS_STATUS.LIMIT_REACHED;
  if (!finished) return false;
  const files = Array.isArray(info?.fileResults) ? info.fileResults : [];
  return !files.some((file) => file?.size != null && Number(file.size) > 0);
}

/**
 * The outcome of a finished egress whose file was found in the bucket.
 * Duration comes from the file result when it has one, else from the
 * egress's start and end (nanoseconds), else from when the recording row
 * started.
 */
export function bucketEgressOutcome(info, storedBytes, rowStartedAtMs, nowMs = Date.now()) {
  const file = Array.isArray(info?.fileResults) ? info.fileResults[0] : undefined;
  const fileSeconds = file?.duration != null ? Number(file.duration) / 1e9 : 0;
  const startedNs = Number(info?.startedAt ?? 0);
  const endedNs = Number(info?.endedAt ?? 0);
  const seconds =
    fileSeconds > 0
      ? fileSeconds
      : startedNs > 0 && endedNs > startedNs
        ? (endedNs - startedNs) / 1e9
        : rowStartedAtMs != null
          ? (nowMs - rowStartedAtMs) / 1000
          : 0;
  return {
    durationSeconds: Math.max(0, Math.round(seconds)),
    limitReached: info?.status === EGRESS_STATUS.LIMIT_REACHED,
    ok: true,
    sizeBytes: Number(storedBytes),
  };
}

/**
 * Recorder state in the host's browser:
 * idle -> starting -> recording -> stopping -> idle, with failed from any
 * active state. Unknown transitions keep the current state.
 */
export function recorderTransition(state, event) {
  switch (event) {
    case "start":
      return state === "idle" || state === "failed" ? "starting" : state;
    case "started":
      return state === "starting" ? "recording" : state;
    case "stop":
      return state === "recording" || state === "starting" ? "stopping" : state;
    case "stopped":
      return state === "stopping" || state === "recording" ? "idle" : state;
    case "fail":
      return state === "idle" ? state : "failed";
    case "reset":
      return "idle";
    default:
      return state;
  }
}

/**
 * Tile rectangles for the recorded 16:9 canvas.
 *
 * tiles: [{ id, kind: "camera" | "screen" }] in priority order (active
 * speaker first). With a screen share the share fills the left and up to four
 * cameras stack on the right; otherwise cameras form a grid of up to 9.
 */
export function computeRecordingLayout({ gap = 8, height, tiles, width }) {
  const screen = tiles.find((tile) => tile.kind === "screen");
  const cameras = tiles.filter((tile) => tile.kind === "camera");

  if (screen) {
    const side = cameras.slice(0, 4);
    if (side.length === 0) {
      return [{ height, id: screen.id, kind: "screen", width, x: 0, y: 0 }];
    }
    const sideWidth = Math.round(width * 0.22);
    const mainWidth = width - sideWidth - gap;
    const tileHeight = Math.min(Math.round((sideWidth * 9) / 16), Math.floor((height - gap * (side.length - 1)) / side.length));
    const used = tileHeight * side.length + gap * (side.length - 1);
    const top = Math.round((height - used) / 2);
    return [
      { height, id: screen.id, kind: "screen", width: mainWidth, x: 0, y: 0 },
      ...side.map((tile, index) => ({
        height: tileHeight,
        id: tile.id,
        kind: "camera",
        width: sideWidth,
        x: mainWidth + gap,
        y: top + index * (tileHeight + gap),
      })),
    ];
  }

  const shown = cameras.slice(0, 9);
  if (shown.length === 0) return [];
  const columns = Math.ceil(Math.sqrt(shown.length));
  const rows = Math.ceil(shown.length / columns);
  let cellWidth = Math.floor((width - gap * (columns - 1)) / columns);
  let cellHeight = Math.round((cellWidth * 9) / 16);
  if (cellHeight * rows + gap * (rows - 1) > height) {
    cellHeight = Math.floor((height - gap * (rows - 1)) / rows);
    cellWidth = Math.round((cellHeight * 16) / 9);
  }
  const gridHeight = cellHeight * rows + gap * (rows - 1);
  const top = Math.round((height - gridHeight) / 2);

  return shown.map((tile, index) => {
    const row = Math.floor(index / columns);
    const inRow = row === rows - 1 ? shown.length - row * columns : columns;
    const rowWidth = cellWidth * inRow + gap * (inRow - 1);
    const left = Math.round((width - rowWidth) / 2);
    const column = index - row * columns;
    return {
      height: cellHeight,
      id: tile.id,
      kind: "camera",
      width: cellWidth,
      x: left + column * (cellWidth + gap),
      y: top + row * (cellHeight + gap),
    };
  });
}

/** Picks the best MediaRecorder type the browser supports. MP4 first (plays everywhere). */
export const RECORDER_MIME_CANDIDATES = [
  "video/mp4;codecs=avc1,opus",
  "video/mp4;codecs=avc1.42E01F,opus",
  "video/mp4;codecs=avc1,mp4a.40.2",
  "video/mp4",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
];

export function pickRecorderMimeType(isTypeSupported) {
  return RECORDER_MIME_CANDIDATES.find((type) => {
    try {
      return isTypeSupported(type);
    } catch {
      return false;
    }
  }) ?? null;
}
