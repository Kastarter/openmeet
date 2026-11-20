const DAY_MS = 24 * 60 * 60 * 1_000;
const WEEK_MS = 7 * DAY_MS;
const WEEKDAY_CODES = Object.freeze(["SU", "MO", "TU", "WE", "TH", "FR", "SA"]);

export const MAX_RECURRENCE_INSTANCES = 200;

function dateValue(value, label) {
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);

  if (!Number.isFinite(date.getTime())) {
    throw new TypeError(`${label} must be a valid date.`);
  }

  return date;
}

function overlaps(start, end, window) {
  return start.getTime() < window.end.getTime() && end.getTime() > window.start.getTime();
}

function normalizedInterval(value) {
  return Number.isSafeInteger(value) && value >= 1 ? value : 1;
}

function normalizedCount(value) {
  return Number.isSafeInteger(value) && value >= 1 ? value : null;
}

export function normalizeRecurrenceWeekdays(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return [...new Set(value.filter((day) => Number.isInteger(day) && day >= 0 && day <= 6))]
    .sort((left, right) => left - right);
}

function recurrenceDetails(event) {
  const start = dateValue(event.startsAt, "Event start");
  const end = dateValue(event.endsAt, "Event end");
  const until = event.recurrenceUntil
    ? dateValue(event.recurrenceUntil, "Recurrence until")
    : null;

  return {
    count: normalizedCount(event.recurrenceCount),
    durationMs: end.getTime() - start.getTime(),
    end,
    frequency: event.recurrenceFreq ?? null,
    interval: normalizedInterval(event.recurrenceInterval),
    start,
    until,
    weekdays: normalizeRecurrenceWeekdays(event.recurrenceByWeekday),
  };
}

function utcMidnight(value) {
  const date = new Date(value.getTime());
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

function utcWeekStart(value) {
  const date = utcMidnight(value);
  date.setUTCDate(date.getUTCDate() - date.getUTCDay());
  return date;
}

function withUtcTime(date, source) {
  const result = new Date(date.getTime());
  result.setUTCHours(
    source.getUTCHours(),
    source.getUTCMinutes(),
    source.getUTCSeconds(),
    source.getUTCMilliseconds(),
  );
  return result;
}

function createUtcDate(year, month, day, source) {
  const result = new Date(0);
  result.setUTCHours(
    source.getUTCHours(),
    source.getUTCMinutes(),
    source.getUTCSeconds(),
    source.getUTCMilliseconds(),
  );
  result.setUTCFullYear(year, month, day);
  return result;
}

function daysInUtcMonth(year, month) {
  const result = new Date(0);
  result.setUTCHours(0, 0, 0, 0);
  result.setUTCFullYear(year, month + 1, 0);
  return result.getUTCDate();
}

function greatestCommonDivisor(left, right) {
  let a = Math.abs(left);
  let b = Math.abs(right);

  while (b !== 0) {
    const remainder = a % b;
    a = b;
    b = remainder;
  }

  return a || 1;
}

function countValidMonthlyStepsBefore(
  startMonth,
  interval,
  step,
  dayOfMonth,
) {
  if (step <= 0) {
    return 0;
  }

  const cycleLength = 4_800 / greatestCommonDivisor(4_800, interval);
  let validPerCycle = 0;

  for (let index = 0; index < cycleLength; index += 1) {
    const monthIndex = startMonth + index * interval;
    const year = Math.floor(monthIndex / 12);
    const month = monthIndex % 12;

    if (daysInUtcMonth(year, month) >= dayOfMonth) {
      validPerCycle += 1;
    }
  }

  const fullCycles = Math.floor(step / cycleLength);
  const remainder = step % cycleLength;
  let total = fullCycles * validPerCycle;

  for (let index = 0; index < remainder; index += 1) {
    const monthIndex = startMonth + index * interval;
    const year = Math.floor(monthIndex / 12);
    const month = monthIndex % 12;

    if (daysInUtcMonth(year, month) >= dayOfMonth) {
      total += 1;
    }
  }

  return total;
}

function exceptionMap(exceptions) {
  const mapped = new Map();

  for (const exception of exceptions ?? []) {
    if (!exception?.recurrenceInstanceDate) {
      continue;
    }

    const instanceDate = dateValue(
      exception.recurrenceInstanceDate,
      "Exception instance date",
    );
    mapped.set(instanceDate.getTime(), { exception, instanceDate });
  }

  return mapped;
}

function compareOccurrences(left, right) {
  return left.start.getTime() - right.start.getTime() ||
    left.instanceDate.getTime() - right.instanceDate.getTime();
}

function addBoundedOccurrence(results, occurrence, limit) {
  let low = 0;
  let high = results.length;

  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (compareOccurrences(results[middle], occurrence) <= 0) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }

  if (results.length >= limit && low >= limit) {
    return;
  }

  results.splice(low, 0, occurrence);
  if (results.length > limit) {
    results.pop();
  }
}

function defaultOccurrenceCannotImprove(results, instanceDate, limit) {
  if (results.length < limit) {
    return false;
  }

  const latest = results.at(-1);
  return latest && (
    instanceDate.getTime() > latest.start.getTime() ||
    (
      instanceDate.getTime() === latest.start.getTime() &&
      instanceDate.getTime() >= latest.instanceDate.getTime()
    )
  );
}

function appendOccurrence(results, event, exceptions, instanceDate, window, limit) {
  const instanceTime = instanceDate.getTime();
  const matched = exceptions.get(instanceTime);
  exceptions.delete(instanceTime);

  if (matched?.exception.cancelledAt) {
    return;
  }

  const source = matched?.exception ?? event;
  const start = matched
    ? dateValue(source.startsAt, "Exception start")
    : new Date(instanceTime);
  const end = matched
    ? dateValue(source.endsAt, "Exception end")
    : new Date(instanceTime + (dateValue(event.endsAt, "Event end").getTime() - dateValue(event.startsAt, "Event start").getTime()));

  if (!overlaps(start, end, window)) {
    return;
  }

  addBoundedOccurrence(results, {
    end,
    event: source,
    instanceDate: new Date(instanceTime),
    isException: Boolean(matched),
    recurring: Boolean(event.recurrenceFreq),
    start,
  }, limit);
}

function dailyInstances(event, details, window, exceptions, results, limit) {
  const stepMs = details.interval * DAY_MS;
  const searchFromMs = window.start.getTime() - details.durationMs + 1;
  const firstIndex = Math.max(
    0,
    Math.ceil((searchFromMs - details.start.getTime()) / stepMs),
  );

  for (let index = firstIndex; ; index += 1) {
    if (details.count && index + 1 > details.count) {
      break;
    }

    const instanceDate = new Date(details.start.getTime() + index * stepMs);
    if (!Number.isFinite(instanceDate.getTime())) {
      break;
    }

    if (details.until && instanceDate.getTime() > details.until.getTime()) {
      break;
    }
    if (instanceDate.getTime() >= window.end.getTime()) {
      break;
    }
    if (defaultOccurrenceCannotImprove(results, instanceDate, limit)) {
      break;
    }

    appendOccurrence(results, event, exceptions, instanceDate, window, limit);
  }
}

function weeklyInstances(event, details, window, exceptions, results, limit) {
  const weekdays = details.weekdays.length
    ? details.weekdays
    : [details.start.getUTCDay()];
  const anchorWeek = utcWeekStart(details.start);
  const firstWeekCandidates = weekdays
    .map((weekday) =>
      withUtcTime(new Date(anchorWeek.getTime() + weekday * DAY_MS), details.start),
    )
    .filter((candidate) => candidate.getTime() >= details.start.getTime());
  const searchFrom = new Date(window.start.getTime() - details.durationMs + 1);
  const searchWeekOffset = Math.floor(
    (utcWeekStart(searchFrom).getTime() - anchorWeek.getTime()) / WEEK_MS,
  );
  const firstCycle = Math.max(0, Math.floor(searchWeekOffset / details.interval));

  for (let cycle = firstCycle; ; cycle += 1) {
    const weekStart = new Date(
      anchorWeek.getTime() + cycle * details.interval * WEEK_MS,
    );
    if (!Number.isFinite(weekStart.getTime())) {
      return;
    }
    const candidates = cycle === 0
      ? firstWeekCandidates
      : weekdays.map((weekday) =>
          withUtcTime(new Date(weekStart.getTime() + weekday * DAY_MS), details.start),
        );

    for (let position = 0; position < candidates.length; position += 1) {
      const ordinal = cycle === 0
        ? position + 1
        : firstWeekCandidates.length + (cycle - 1) * weekdays.length + position + 1;
      const instanceDate = candidates[position];

      if (details.count && ordinal > details.count) {
        return;
      }
      if (details.until && instanceDate.getTime() > details.until.getTime()) {
        return;
      }
      if (instanceDate.getTime() >= window.end.getTime()) {
        return;
      }
      if (defaultOccurrenceCannotImprove(results, instanceDate, limit)) {
        return;
      }

      appendOccurrence(results, event, exceptions, instanceDate, window, limit);
    }
  }
}

function monthlyInstances(event, details, window, exceptions, results, limit) {
  const startMonth = details.start.getUTCFullYear() * 12 + details.start.getUTCMonth();
  const dayOfMonth = details.start.getUTCDate();
  const searchFrom = new Date(window.start.getTime() - details.durationMs + 1);
  const searchMonth = searchFrom.getUTCFullYear() * 12 + searchFrom.getUTCMonth();
  const firstStep = Math.max(
    0,
    Math.floor((searchMonth - startMonth) / details.interval),
  );

  for (let step = firstStep; ; step += 1) {
    const monthIndex = startMonth + step * details.interval;
    const year = Math.floor(monthIndex / 12);
    const month = monthIndex % 12;

    if (daysInUtcMonth(year, month) < dayOfMonth) {
      continue;
    }

    const instanceDate = createUtcDate(year, month, dayOfMonth, details.start);
    if (!Number.isFinite(instanceDate.getTime())) {
      break;
    }
    const ordinal = countValidMonthlyStepsBefore(
      startMonth,
      details.interval,
      step,
      dayOfMonth,
    ) + 1;

    if (details.count && ordinal > details.count) {
      break;
    }
    if (details.until && instanceDate.getTime() > details.until.getTime()) {
      break;
    }
    if (instanceDate.getTime() >= window.end.getTime()) {
      break;
    }
    if (defaultOccurrenceCannotImprove(results, instanceDate, limit)) {
      break;
    }

    appendOccurrence(results, event, exceptions, instanceDate, window, limit);
  }
}

export function expandCalendarEventOccurrences(
  event,
  exceptions,
  rawWindow,
  requestedLimit = MAX_RECURRENCE_INSTANCES,
) {
  const window = {
    end: dateValue(rawWindow.end, "Window end"),
    start: dateValue(rawWindow.start, "Window start"),
  };
  const limit = Math.min(
    MAX_RECURRENCE_INSTANCES,
    Math.max(1, Number.isSafeInteger(requestedLimit) ? requestedLimit : MAX_RECURRENCE_INSTANCES),
  );
  const details = recurrenceDetails(event);

  if (details.durationMs <= 0 || window.end.getTime() <= window.start.getTime()) {
    return [];
  }

  if (!details.frequency) {
    if (event.cancelledAt || !overlaps(details.start, details.end, window)) {
      return [];
    }

    return [{
      end: details.end,
      event,
      instanceDate: details.start,
      isException: false,
      recurring: false,
      start: details.start,
    }];
  }

  const mappedExceptions = exceptionMap(exceptions);
  for (const [instanceTime, matched] of mappedExceptions) {
    if (!isRecurrenceInstanceDate(event, matched.instanceDate)) {
      mappedExceptions.delete(instanceTime);
    }
  }
  const results = [];

  if (details.frequency === "daily") {
    dailyInstances(event, details, window, mappedExceptions, results, limit);
  } else if (details.frequency === "weekly") {
    weeklyInstances(event, details, window, mappedExceptions, results, limit);
  } else if (details.frequency === "monthly") {
    monthlyInstances(event, details, window, mappedExceptions, results, limit);
  }

  for (const matched of mappedExceptions.values()) {
    if (matched.exception.cancelledAt) {
      continue;
    }

    const start = dateValue(matched.exception.startsAt, "Exception start");
    const end = dateValue(matched.exception.endsAt, "Exception end");

    if (overlaps(start, end, window)) {
      addBoundedOccurrence(results, {
        end,
        event: matched.exception,
        instanceDate: matched.instanceDate,
        isException: true,
        recurring: true,
        start,
      }, limit);
    }
  }

  return results;
}

export function isRecurrenceInstanceDate(event, value) {
  const instanceDate = dateValue(value, "Recurrence instance date");
  const details = recurrenceDetails(event);

  if (!details.frequency) {
    return instanceDate.getTime() === details.start.getTime();
  }
  if (
    instanceDate.getTime() < details.start.getTime() ||
    (details.until && instanceDate.getTime() > details.until.getTime())
  ) {
    return false;
  }

  if (details.frequency === "daily") {
    const stepMs = details.interval * DAY_MS;
    const difference = instanceDate.getTime() - details.start.getTime();
    const index = difference / stepMs;
    return Number.isInteger(index) && (!details.count || index + 1 <= details.count);
  }

  if (details.frequency === "weekly") {
    const weekdays = details.weekdays.length
      ? details.weekdays
      : [details.start.getUTCDay()];
    const anchorWeek = utcWeekStart(details.start);
    const instanceWeek = utcWeekStart(instanceDate);
    const weekOffset = (instanceWeek.getTime() - anchorWeek.getTime()) / WEEK_MS;

    if (
      !Number.isInteger(weekOffset) ||
      weekOffset < 0 ||
      weekOffset % details.interval !== 0 ||
      !weekdays.includes(instanceDate.getUTCDay()) ||
      withUtcTime(utcMidnight(instanceDate), details.start).getTime() !==
        instanceDate.getTime()
    ) {
      return false;
    }

    const cycle = weekOffset / details.interval;
    const firstWeekCandidates = weekdays
      .map((weekday) =>
        withUtcTime(new Date(anchorWeek.getTime() + weekday * DAY_MS), details.start),
      )
      .filter((candidate) => candidate.getTime() >= details.start.getTime());
    const position = cycle === 0
      ? firstWeekCandidates.findIndex(
          (candidate) => candidate.getTime() === instanceDate.getTime(),
        )
      : weekdays.indexOf(instanceDate.getUTCDay());

    if (position < 0) {
      return false;
    }

    const ordinal = cycle === 0
      ? position + 1
      : firstWeekCandidates.length + (cycle - 1) * weekdays.length + position + 1;
    return !details.count || ordinal <= details.count;
  }

  const startMonth = details.start.getUTCFullYear() * 12 + details.start.getUTCMonth();
  const instanceMonth = instanceDate.getUTCFullYear() * 12 + instanceDate.getUTCMonth();
  const monthOffset = instanceMonth - startMonth;

  if (
    monthOffset < 0 ||
    monthOffset % details.interval !== 0 ||
    instanceDate.getUTCDate() !== details.start.getUTCDate() ||
    createUtcDate(
      instanceDate.getUTCFullYear(),
      instanceDate.getUTCMonth(),
      details.start.getUTCDate(),
      details.start,
    ).getTime() !== instanceDate.getTime()
  ) {
    return false;
  }

  const step = monthOffset / details.interval;
  const ordinal = countValidMonthlyStepsBefore(
    startMonth,
    details.interval,
    step,
    details.start.getUTCDate(),
  ) + 1;
  return !details.count || ordinal <= details.count;
}

export function recurrenceInstanceKey(eventId, instanceDate) {
  return `${eventId}:${dateValue(instanceDate, "Recurrence instance date").toISOString()}`;
}

export function formatRecurrenceRule(event) {
  if (!event.recurrenceFreq) {
    return null;
  }

  const parts = [
    `FREQ=${String(event.recurrenceFreq).toUpperCase()}`,
    `INTERVAL=${normalizedInterval(event.recurrenceInterval)}`,
  ];
  const weekdays = normalizeRecurrenceWeekdays(event.recurrenceByWeekday);

  if (event.recurrenceFreq === "weekly" && weekdays.length) {
    parts.push(`BYDAY=${weekdays.map((weekday) => WEEKDAY_CODES[weekday]).join(",")}`);
  }
  if (event.recurrenceUntil) {
    parts.push(`UNTIL=${dateValue(event.recurrenceUntil, "Recurrence until").toISOString()}`);
  }
  if (normalizedCount(event.recurrenceCount)) {
    parts.push(`COUNT=${event.recurrenceCount}`);
  }

  return `RRULE:${parts.join(";")}`;
}
