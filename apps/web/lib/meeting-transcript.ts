export interface IndexedTranscriptSegment {
  index: number;
  speaker: string | null;
  text: string;
  timestamp: string | null;
}

function cleanText(value: string) {
  return value.replace(/\r\n/g, "\n").trim();
}

function getRecordString(record: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = record[key];

    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return null;
}

function getRecordNumberOrString(
  record: Record<string, unknown>,
  keys: string[],
) {
  for (const key of keys) {
    const value = record[key];

    if (typeof value === "number" || typeof value === "string") {
      return value;
    }
  }

  return null;
}

function formatSegmentTime(value: unknown) {
  if (typeof value === "string" && value.includes(":")) {
    return value;
  }

  const seconds =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value)
        : Number.NaN;

  if (!Number.isFinite(seconds) || seconds < 0) {
    return null;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

function wordsToText(value: unknown) {
  if (!Array.isArray(value)) {
    return null;
  }

  const words = value
    .map((item) => {
      if (typeof item === "string") {
        return item.trim();
      }

      if (item && typeof item === "object") {
        return getRecordString(item as Record<string, unknown>, [
          "word",
          "text",
          "token",
        ]);
      }

      return null;
    })
    .filter((item): item is string => Boolean(item));

  return words.length > 0 ? words.join(" ") : null;
}

export function normalizeTranscriptSegments(
  segments: unknown,
): IndexedTranscriptSegment[] {
  if (!Array.isArray(segments)) {
    return [];
  }

  const lines: IndexedTranscriptSegment[] = [];

  segments.forEach((segment, rawIndex) => {
    const index = rawIndex + 1;

    if (typeof segment === "string") {
      const text = cleanText(segment);

      if (text) {
        lines.push({ index, speaker: null, text, timestamp: null });
      }
      return;
    }

    if (!segment || typeof segment !== "object") {
      return;
    }

    const record = segment as Record<string, unknown>;
    const text =
      getRecordString(record, [
        "text",
        "transcript",
        "transcription",
        "sentence",
        "content",
        "word",
      ]) ?? wordsToText(record.words);

    if (!text) {
      return;
    }

    const speaker =
      getRecordString(record, [
        "speaker",
        "speaker_label",
        "speakerLabel",
        "speakerId",
        "channel",
      ]) ?? `Speaker ${index}`;

    lines.push({
      index,
      speaker,
      text,
      timestamp: formatSegmentTime(
        getRecordNumberOrString(record, [
          "start",
          "start_time",
          "startTime",
          "timestamp",
          "time",
        ]),
      ),
    });
  });

  return lines;
}

export function renderIndexedTranscriptSegment(
  segment: IndexedTranscriptSegment,
) {
  return [
    `[S${segment.index}]`,
    segment.timestamp ? `[${segment.timestamp}]` : null,
    segment.speaker ? `${segment.speaker}:` : null,
    segment.text,
  ]
    .filter(Boolean)
    .join(" ");
}

export function renderIndexedTranscript(
  segments: IndexedTranscriptSegment[],
) {
  return segments.map(renderIndexedTranscriptSegment).join("\n");
}
