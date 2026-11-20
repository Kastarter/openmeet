export const MEETING_ADMISSION_STATUSES = [
  "waiting",
  "admitted",
  "denied",
] as const;

export type MeetingAdmissionStatus = (typeof MEETING_ADMISSION_STATUSES)[number];

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function isMeetingAdmissionStatus(
  value: unknown,
): value is MeetingAdmissionStatus {
  return (
    typeof value === "string" &&
    MEETING_ADMISSION_STATUSES.includes(value as MeetingAdmissionStatus)
  );
}

export function parseLobbyEnabled(value: unknown) {
  if (
    !isRecord(value) ||
    Object.keys(value).length !== 1 ||
    typeof value.lobbyEnabled !== "boolean"
  ) {
    throw new Error("lobbyEnabled must be a boolean.");
  }

  return value.lobbyEnabled;
}

export function parseAdmissionDecision(value: unknown) {
  if (
    !isRecord(value) ||
    Object.keys(value).length !== 1 ||
    (value.status !== "admitted" && value.status !== "denied")
  ) {
    throw new Error("Admission status must be admitted or denied.");
  }

  return value.status;
}
