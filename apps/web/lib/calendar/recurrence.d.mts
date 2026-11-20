import type {
  CalendarRecurrenceFrequency,
  CalendarWindow,
} from "./types";

export const MAX_RECURRENCE_INSTANCES: 200;

export interface RecurrenceEventLike {
  cancelledAt?: Date | string | null;
  endsAt: Date | string;
  recurrenceByWeekday?: unknown;
  recurrenceCount?: number | null;
  recurrenceFreq?: CalendarRecurrenceFrequency | null;
  recurrenceInstanceDate?: Date | string | null;
  recurrenceInterval?: number;
  recurrenceUntil?: Date | string | null;
  startsAt: Date | string;
}

export interface CalendarOccurrence<TEvent extends RecurrenceEventLike> {
  end: Date;
  event: TEvent;
  instanceDate: Date;
  isException: boolean;
  recurring: boolean;
  start: Date;
}

export function expandCalendarEventOccurrences<
  TParent extends RecurrenceEventLike,
  TException extends RecurrenceEventLike,
>(
  event: TParent,
  exceptions: TException[],
  window: CalendarWindow,
  requestedLimit?: number,
): Array<CalendarOccurrence<TParent | TException>>;

export function formatRecurrenceRule(event: RecurrenceEventLike): string | null;
export function isRecurrenceInstanceDate(
  event: RecurrenceEventLike,
  value: Date | string,
): boolean;
export function normalizeRecurrenceWeekdays(value: unknown): number[];
export function recurrenceInstanceKey(
  eventId: string,
  instanceDate: Date | string,
): string;
