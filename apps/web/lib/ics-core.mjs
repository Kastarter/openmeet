const WEEKDAY_CODES = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

export function formatIcsUtcDate(value) {
  return value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function formatIcsLocalDate(value, timeZone) {
  const resolvedTimeZone = timeZone || "UTC";
  const parts = new Intl.DateTimeFormat("en-US-u-ca-gregory-nu-latn", {
    day: "2-digit",
    month: "2-digit",
    timeZone: resolvedTimeZone,
    year: "numeric",
  }).formatToParts(value);
  const part = (type) => parts.find((item) => item.type === type)?.value ?? "";
  const date = `${part("year")}${part("month")}${part("day")}`;

  if (!/^\d{8}$/u.test(date)) {
    throw new TypeError("Calendar date could not be formatted.");
  }

  return date;
}

export function foldIcsLine(line) {
  const chunks = [];
  let chunk = "";
  let chunkBytes = 0;
  let limit = 75;

  for (const codePoint of line) {
    const codePointBytes = Buffer.byteLength(codePoint, "utf8");
    if (chunk && chunkBytes + codePointBytes > limit) {
      chunks.push(chunk);
      chunk = "";
      chunkBytes = 0;
      // RFC 5545 continuation lines begin with one space, which counts toward
      // the 75-octet physical-line limit.
      limit = 74;
    }

    chunk += codePoint;
    chunkBytes += codePointBytes;
  }

  chunks.push(chunk);
  return chunks.join("\r\n ");
}

export function buildStandaloneEventDateLines(event) {
  if (event.allDay) {
    return {
      endLine: `DTEND;VALUE=DATE:${formatIcsLocalDate(
        event.endsAt,
        event.scheduledTimeZone,
      )}`,
      startLine: `DTSTART;VALUE=DATE:${formatIcsLocalDate(
        event.startsAt,
        event.scheduledTimeZone,
      )}`,
    };
  }

  return {
    endLine: `DTEND:${formatIcsUtcDate(event.endsAt)}`,
    startLine: `DTSTART:${formatIcsUtcDate(event.startsAt)}`,
  };
}

export function buildStandaloneEventRrule(event) {
  if (!event.recurrenceFreq) {
    return null;
  }

  const frequency = String(event.recurrenceFreq).toUpperCase();
  if (!["DAILY", "MONTHLY", "WEEKLY"].includes(frequency)) {
    throw new TypeError("Unsupported calendar recurrence frequency.");
  }

  const interval = Number.isSafeInteger(event.recurrenceInterval)
    && event.recurrenceInterval > 0
    ? event.recurrenceInterval
    : 1;
  const parts = [`FREQ=${frequency}`, `INTERVAL=${interval}`];
  if (frequency === "WEEKLY" && Array.isArray(event.recurrenceByWeekday)) {
    const weekdays = [
      ...new Set(
        event.recurrenceByWeekday.filter(
          (weekday) => Number.isSafeInteger(weekday) && weekday >= 0 && weekday <= 6,
        ),
      ),
    ].sort((left, right) => left - right);
    if (weekdays.length) {
      parts.push(`BYDAY=${weekdays.map((weekday) => WEEKDAY_CODES[weekday]).join(",")}`);
    }
  }
  if (event.recurrenceUntil) {
    parts.push(`UNTIL=${formatIcsUtcDate(event.recurrenceUntil)}`);
  }
  if (Number.isSafeInteger(event.recurrenceCount) && event.recurrenceCount > 0) {
    parts.push(`COUNT=${event.recurrenceCount}`);
  }

  return `RRULE:${parts.join(";")}`;
}
