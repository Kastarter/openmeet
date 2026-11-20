export const MEETING_AGENDA_MAX_LENGTH = 10_000;

export function normalizeMeetingAgenda(value: unknown): string | null {
  if (value == null) {
    return null;
  }

  if (typeof value !== "string") {
    throw new TypeError("Meeting agenda must be a string or null.");
  }

  const normalized = value.replace(/\r\n?/g, "\n").trim();

  if (normalized.length > MEETING_AGENDA_MAX_LENGTH) {
    throw new RangeError(
      `Meeting agenda cannot exceed ${MEETING_AGENDA_MAX_LENGTH} characters.`,
    );
  }

  return normalized || null;
}
