export class RecordingRangeError extends Error {}

export interface RecordingByteRange {
  contentLength: bigint;
  contentRange: string;
  end: bigint;
  requestHeader: string;
  start: bigint;
}

export function recordingPlaybackPath(recordingId: string): string;

export function resolveRecordingByteRange(
  value: string | null,
  sizeBytes: bigint | number | string,
): RecordingByteRange | null;
