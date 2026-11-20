export interface StandaloneRecurrenceInput {
  recurrenceByWeekday?: unknown;
  recurrenceCount?: number | null;
  recurrenceFreq?: "daily" | "monthly" | "weekly" | null;
  recurrenceInterval?: number | null;
  recurrenceUntil?: Date | null;
}

export interface StandaloneEventDateInput {
  allDay?: boolean;
  endsAt: Date;
  scheduledTimeZone?: string | null;
  startsAt: Date;
}

export function formatIcsUtcDate(value: Date): string;
export function formatIcsLocalDate(
  value: Date,
  timeZone?: string | null,
): string;
export function foldIcsLine(line: string): string;
export function buildStandaloneEventDateLines(
  event: StandaloneEventDateInput,
): {
  endLine: string;
  startLine: string;
};
export function buildStandaloneEventRrule(
  event: StandaloneRecurrenceInput,
): string | null;
