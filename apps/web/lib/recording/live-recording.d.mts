export declare const RECORDING_PART_MAX_BYTES: number;
export declare const RECORDING_MAX_PARTS: number;
export declare const RECORDING_CHUNK_MS: number;
export declare const RECORDING_KEYFRAME_INTERVAL_MS: number;
export declare const DEFAULT_MAX_RECORDING_SECONDS: number;
export declare const RECORDING_STALE_MS: number;
export declare const RECORDING_ASSEMBLY_LEASE_MS: number;

export type RecordingContentType = "video/mp4" | "video/webm";
export type RecordingMode = "browser" | "egress" | "off";
export type RecorderState = "failed" | "idle" | "recording" | "starting" | "stopping";
export type RecorderEvent = "fail" | "reset" | "start" | "started" | "stop" | "stopped";

export declare function normalizeRecordingContentType(
  value: unknown,
): { contentType: RecordingContentType; extension: "mp4" | "webm" } | null;
export declare function recordingObjectKey(slug: string, recordingId: string, extension: string): string;
export declare function recordingPartKey(objectKey: string, sequence: number): string;
export declare function parsePartSequence(value: unknown): number | null;
export declare function resolveRecordingMode(input: {
  egressEnabled?: boolean;
  hosted: boolean;
  liveKitServer: boolean;
  requested?: string | null;
  storage: boolean;
}): RecordingMode;
export declare function parseEgressEnabled(value: unknown): boolean;
export declare function recordingPermission(input: {
  mode: RecordingMode;
  organizationAllowed: boolean;
  role: string;
}):
  | { allowed: true; reason: null }
  | { allowed: false; reason: "host_required" | "recording_disabled" | "recording_unavailable" };
export declare const RECORDING_DISABLED_MESSAGE: string;
export declare function parseMaxRecordingSeconds(value: unknown): number;

type Instant = Date | number | null | undefined;

export declare function recordingLimitReached(input: {
  maxSeconds: number;
  now?: number;
  startedAt: Instant;
}): boolean;
export declare function isRecordingStale(input: {
  lastPartAt: Instant;
  now?: number;
  staleMs?: number;
  startedAt: Instant;
}): boolean;
export declare function resolveRecordingDuration(input: {
  endedAt: Instant;
  maxSeconds?: number;
  probed?: number | null;
  reported?: number | null;
  startedAt: Instant;
}): number;

export declare const EGRESS_STATUS: {
  ABORTED: 5;
  ACTIVE: 1;
  COMPLETE: 3;
  ENDING: 2;
  FAILED: 4;
  LIMIT_REACHED: 6;
  STARTING: 0;
};

export declare function egressOutcome(info: {
  error?: string;
  fileResults?: Array<{ duration?: bigint | number; size?: bigint | number }>;
  status?: number;
} | null | undefined):
  | { durationSeconds: number; limitReached: boolean; ok: true; sizeBytes: number }
  | { ok: false; reason: string };

type FinishedEgressInfo = {
  endedAt?: bigint | number;
  fileResults?: Array<{ duration?: bigint | number; size?: bigint | number }>;
  startedAt?: bigint | number;
  status?: number;
} | null | undefined;

export declare function egressNeedsBucketCheck(info: FinishedEgressInfo): boolean;

export declare function bucketEgressOutcome(
  info: FinishedEgressInfo,
  storedBytes: number,
  rowStartedAtMs: number | null | undefined,
  nowMs?: number,
): { durationSeconds: number; limitReached: boolean; ok: true; sizeBytes: number };

export declare function recorderTransition(state: RecorderState, event: RecorderEvent): RecorderState;

export interface RecordingLayoutTile {
  id: string;
  kind: "camera" | "screen";
}
export interface RecordingLayoutRect extends RecordingLayoutTile {
  height: number;
  width: number;
  x: number;
  y: number;
}
export declare function computeRecordingLayout(input: {
  gap?: number;
  height: number;
  tiles: RecordingLayoutTile[];
  width: number;
}): RecordingLayoutRect[];

export declare const RECORDER_MIME_CANDIDATES: string[];
export declare function pickRecorderMimeType(isTypeSupported: (type: string) => boolean): string | null;
