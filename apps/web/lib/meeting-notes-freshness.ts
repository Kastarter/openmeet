export const MEETING_NOTES_FRESHNESS_POLL_MS = 20_000;

export type MeetingNotesFreshness = {
  notes: {
    sourceRevision: number;
    status: "done" | "failed" | "pending" | "running";
    updatedAt: string;
    version: number;
  } | null;
  transcript: {
    revision: number;
    updatedAt: string;
  } | null;
};

function isNonNegativeInteger(value: unknown) {
  return Number.isSafeInteger(value) && Number(value) >= 0;
}

function isTimestamp(value: unknown) {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function isTranscriptFreshness(
  value: unknown,
): value is NonNullable<MeetingNotesFreshness["transcript"]> {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Record<string, unknown>;
  return isNonNegativeInteger(record.revision) && isTimestamp(record.updatedAt);
}

function isNotesFreshness(
  value: unknown,
): value is NonNullable<MeetingNotesFreshness["notes"]> {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    isNonNegativeInteger(record.sourceRevision) &&
    (record.status === "done" ||
      record.status === "failed" ||
      record.status === "pending" ||
      record.status === "running") &&
    isTimestamp(record.updatedAt) &&
    isNonNegativeInteger(record.version)
  );
}

export function isMeetingNotesFreshness(
  value: unknown,
): value is MeetingNotesFreshness {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    (record.notes === null || isNotesFreshness(record.notes)) &&
    (record.transcript === null || isTranscriptFreshness(record.transcript))
  );
}

export function meetingNotesFreshnessKey(value: MeetingNotesFreshness) {
  const transcriptKey = value.transcript
    ? `${value.transcript.revision}:${value.transcript.updatedAt}`
    : "none";
  const notesKey = value.notes
    ? [
        value.notes.status,
        value.notes.sourceRevision,
        value.notes.version,
        value.notes.updatedAt,
      ].join(":")
    : "none";

  return `${transcriptKey}|${notesKey}`;
}
