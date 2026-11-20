const SINGLE_BYTE_RANGE = /^bytes=(\d*)-(\d*)$/;

export class RecordingRangeError extends Error {
  constructor(message) {
    super(message);
    this.name = "RecordingRangeError";
  }
}

export function recordingPlaybackPath(recordingId) {
  return `/api/recordings/${encodeURIComponent(recordingId)}/playback`;
}

export function resolveRecordingByteRange(value, sizeBytes) {
  if (!value) return null;

  const normalized = value.trim();
  const match = normalized.length <= 100 ? SINGLE_BYTE_RANGE.exec(normalized) : null;
  const size = BigInt(sizeBytes);

  if (!match || size <= 0n || (!match[1] && !match[2])) {
    throw new RecordingRangeError("Only one satisfiable byte range is supported.");
  }

  let start;
  let end;

  if (!match[1]) {
    const suffixLength = BigInt(match[2]);
    if (suffixLength <= 0n) {
      throw new RecordingRangeError("Only one satisfiable byte range is supported.");
    }
    start = suffixLength >= size ? 0n : size - suffixLength;
    end = size - 1n;
  } else {
    start = BigInt(match[1]);
    end = match[2] ? BigInt(match[2]) : size - 1n;
    if (start >= size || end < start) {
      throw new RecordingRangeError("Only one satisfiable byte range is supported.");
    }
    if (end >= size) end = size - 1n;
  }

  return {
    contentLength: end - start + 1n,
    contentRange: `bytes ${start}-${end}/${size}`,
    end,
    requestHeader: `bytes=${start}-${end}`,
    start,
  };
}
