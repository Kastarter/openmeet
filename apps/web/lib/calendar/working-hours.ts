export const DEFAULT_WORKING_HOURS_START_MINUTES = 9 * 60;
export const DEFAULT_WORKING_HOURS_END_MINUTES = 17 * 60;
export const DEFAULT_WORKING_HOURS_WEEKDAYS = [1, 2, 3, 4, 5] as const;
export const WORKING_HOURS_END_OF_DAY_MINUTES = 24 * 60;

export interface CalendarWorkingHoursV1 {
  endMinutes: number;
  startMinutes: number;
  timeZone: string;
  version: 1;
  weekdays: number[];
}

export type StoredWorkingHoursResult =
  | { kind: "malformed" }
  | { kind: "unset" }
  | { kind: "valid"; value: CalendarWorkingHoursV1 };

function objectValue(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function isValidIanaTimeZone(value: string) {
  if (!value || value.length > 100) {
    return false;
  }

  try {
    new Intl.DateTimeFormat("en", { timeZone: value }).format(0);
    return true;
  } catch {
    return false;
  }
}

export function parseStoredWorkingHours(value: unknown): StoredWorkingHoursResult {
  if (value == null) {
    return { kind: "unset" };
  }

  const profile = objectValue(value);
  if (
    !profile ||
    profile.version !== 1 ||
    typeof profile.timeZone !== "string" ||
    !isValidIanaTimeZone(profile.timeZone) ||
    !Array.isArray(profile.weekdays) ||
    !Number.isInteger(profile.startMinutes) ||
    !Number.isInteger(profile.endMinutes)
  ) {
    return { kind: "malformed" };
  }

  const weekdays = profile.weekdays;
  if (
    weekdays.length === 0 ||
    weekdays.some(
      (weekday) =>
        !Number.isInteger(weekday) ||
        (weekday as number) < 1 ||
        (weekday as number) > 7,
    ) ||
    new Set(weekdays).size !== weekdays.length
  ) {
    return { kind: "malformed" };
  }

  const startMinutes = profile.startMinutes as number;
  const endMinutes = profile.endMinutes as number;
  if (
    startMinutes < 0 ||
    startMinutes >= WORKING_HOURS_END_OF_DAY_MINUTES ||
    startMinutes >= endMinutes ||
    endMinutes > WORKING_HOURS_END_OF_DAY_MINUTES
  ) {
    return { kind: "malformed" };
  }

  return {
    kind: "valid",
    value: {
      endMinutes,
      startMinutes,
      timeZone: profile.timeZone,
      version: 1,
      weekdays: [...weekdays]
        .map((weekday) => weekday as number)
        .sort((a, b) => a - b),
    },
  };
}

export function defaultWorkingHours(timeZone: string): CalendarWorkingHoursV1 {
  return {
    endMinutes: DEFAULT_WORKING_HOURS_END_MINUTES,
    startMinutes: DEFAULT_WORKING_HOURS_START_MINUTES,
    timeZone: isValidIanaTimeZone(timeZone) ? timeZone : "UTC",
    version: 1,
    weekdays: [...DEFAULT_WORKING_HOURS_WEEKDAYS],
  };
}

export function minutesToTimeInput(minutes: number) {
  if (
    !Number.isInteger(minutes) ||
    minutes < 0 ||
    minutes >= WORKING_HOURS_END_OF_DAY_MINUTES
  ) {
    return "";
  }

  const hours = Math.floor(minutes / 60);
  const minute = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export function timeInputToMinutes(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) {
    return null;
  }

  return hours * 60 + minutes;
}
