const DEFAULT_SEGMENT_LIMIT = 24;

function normalizedText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizedSequence(value) {
  const sequence = Number(value);
  return Number.isSafeInteger(sequence) && sequence > 0 ? sequence : null;
}

function normalizedTimestamp(value) {
  const timestamp = normalizedText(value);
  return timestamp || new Date().toISOString();
}

export function normalizeLiveCaptionSegment(value) {
  if (!value || typeof value !== "object") {
    return null;
  }

  const speaker = normalizedText(value.speaker) || "Participant";
  const text = normalizedText(value.text);
  const ts = normalizedTimestamp(value.ts ?? value.timestamp);

  if (!text) {
    return null;
  }

  const epochId = normalizedText(value.epochId);
  const sequence = normalizedSequence(value.sequence);
  const stableId =
    normalizedText(value.id) ||
    normalizedText(value.digest) ||
    (epochId && sequence ? `${epochId}:${sequence}` : `${ts}:${speaker}:${text}`);

  return {
    id: stableId,
    speaker,
    text,
    ts,
  };
}

export function mergeLiveCaptionSegments(
  currentSegments,
  incomingSegments,
  limit = DEFAULT_SEGMENT_LIMIT,
) {
  const merged = new Map();

  for (const candidate of [...currentSegments, ...incomingSegments]) {
    const segment = normalizeLiveCaptionSegment(candidate);

    if (segment) {
      merged.set(segment.id, segment);
    }
  }

  const boundedLimit =
    Number.isSafeInteger(limit) && limit > 0 ? limit : DEFAULT_SEGMENT_LIMIT;

  return [...merged.values()]
    .sort((left, right) => {
      const timestampOrder = left.ts.localeCompare(right.ts);
      return timestampOrder || left.id.localeCompare(right.id);
    })
    .slice(-boundedLimit);
}

const RECONNECTABLE_SOCKET_CLOSE_CODES = new Set([1001, 1006, 1012]);

export function liveCaptionReconnectDelay({
  attempt,
  baseMs = 500,
  code,
  currentGeneration,
  desiredRunning = true,
  intentional = false,
  maximumMs = 10_000,
  reconnectEnabled = true,
  socketGeneration,
}) {
  if (
    !desiredRunning ||
    intentional ||
    !reconnectEnabled ||
    (
      Number.isSafeInteger(currentGeneration) &&
      Number.isSafeInteger(socketGeneration) &&
      currentGeneration !== socketGeneration
    ) ||
    !RECONNECTABLE_SOCKET_CLOSE_CODES.has(code)
  ) {
    return null;
  }

  const normalizedAttempt =
    Number.isSafeInteger(attempt) && attempt > 0 ? attempt : 0;
  const normalizedBase = Number.isFinite(baseMs) && baseMs > 0 ? baseMs : 500;
  const normalizedMaximum =
    Number.isFinite(maximumMs) && maximumMs > 0 ? maximumMs : 10_000;

  return Math.min(
    normalizedMaximum,
    normalizedBase * (2 ** Math.min(normalizedAttempt, 20)),
  );
}

export function classifyLiveCaptionSocketClose({ code, reason }) {
  const normalizedReason = normalizedText(reason);

  if (code === 1008) {
    if (normalizedReason === "captions publication not allowed") {
      return {
        errorText:
          "You can view captions, but this account cannot publish microphone audio.",
        status: "access-denied",
      };
    }

    if (normalizedReason === "token expired") {
      return {
        errorText: "Captions access expired. Rejoin the meeting to refresh it.",
        status: "access-denied",
      };
    }

    return {
      errorText: normalizedReason
        ? `Captions access was denied: ${normalizedReason}.`
        : "Captions access was denied for this meeting.",
      status: "access-denied",
    };
  }

  if (code === 1000) {
    return {
      errorText: normalizedReason || "Live captions stopped.",
      status: "error",
    };
  }

  return {
    errorText: "Captions relay is unavailable.",
    status: "unavailable",
  };
}
