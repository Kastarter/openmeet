import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  buildStandaloneEventDateLines,
  buildStandaloneEventRrule,
  foldIcsLine,
  formatIcsLocalDate,
} from "../lib/ics-core.mjs";
import {
  formatMeetingDisplayDate,
  resolveMeetingDisplayTimeZone,
} from "../lib/meeting-email-format.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const INSTANT = new Date("2027-01-15T06:00:00.000Z");

test("meeting email dates use the scheduled IANA time zone", () => {
  const display = formatMeetingDisplayDate(INSTANT, "Asia/Riyadh");

  assert.match(display, /Jan 15, 2027/);
  assert.match(display, /9:00 AM/);
  assert.match(display, /GMT\+3/);
});

test("legacy, absent, and invalid time zones fall back to UTC", () => {
  for (const timeZone of [null, undefined, "", "Not/A_Time_Zone"]) {
    assert.equal(resolveMeetingDisplayTimeZone(timeZone), "UTC");
    const display = formatMeetingDisplayDate(INSTANT, timeZone);
    assert.match(display, /Jan 15, 2027/);
    assert.match(display, /6:00 AM/);
    assert.match(display, /UTC/);
  }
});

test("standalone recurring event ICS uses an RFC 5545 RRULE", () => {
  assert.equal(
    buildStandaloneEventRrule({
      recurrenceByWeekday: [1],
      recurrenceCount: 4,
      recurrenceFreq: "weekly",
      recurrenceInterval: 1,
      recurrenceUntil: null,
    }),
    "RRULE:FREQ=WEEKLY;INTERVAL=1;BYDAY=MO;COUNT=4",
  );
  assert.equal(
    buildStandaloneEventRrule({
      recurrenceCount: null,
      recurrenceFreq: "daily",
      recurrenceInterval: 2,
      recurrenceUntil: new Date("2027-02-01T08:30:00.000Z"),
    }),
    "RRULE:FREQ=DAILY;INTERVAL=2;UNTIL=20270201T083000Z",
  );
});

test("all-day event dates preserve the event's local calendar day", () => {
  assert.equal(
    formatIcsLocalDate(
      new Date("2026-07-29T21:00:00.000Z"),
      "Asia/Riyadh",
    ),
    "20260730",
  );
  assert.equal(
    formatIcsLocalDate(
      new Date("2026-07-30T21:00:00.000Z"),
      "Asia/Riyadh",
    ),
    "20260731",
  );
});

test("ICS folding stays within 75 octets without splitting surrogate pairs", () => {
  const original = `SUMMARY:${"a".repeat(64)}😀Z`;
  const folded = foldIcsLine(original);
  const physicalLines = folded.split("\r\n");

  for (const line of physicalLines) {
    assert.ok(Buffer.byteLength(line, "utf8") <= 75);
  }
  const unfolded = folded.replace(/\r\n /g, "");
  assert.equal(unfolded, original);
  assert.equal(Buffer.from(unfolded, "utf8").toString("utf8"), original);
  assert.doesNotMatch(unfolded, /\ufffd/u);
});

test("meeting invitations distinguish required and optional attendees", async () => {
  const [emailSource, icsSource, schemaSource] = await Promise.all([
    readFile(path.join(portalRoot, "lib/email.ts"), "utf8"),
    readFile(path.join(portalRoot, "lib/ics.ts"), "utf8"),
    readFile(path.join(portalRoot, "prisma/schema.prisma"), "utf8"),
  ]);

  assert.match(emailSource, /Required attendees:/);
  assert.match(emailSource, /Optional attendees:/);
  assert.match(icsSource, /ROLE=OPT-PARTICIPANT/);
  assert.match(schemaSource, /enum AttendeeOptionality/);
});

test("standalone email serialization carries recurrence and all-day time zone data", async () => {
  const [icsSource, calendarSource, schemaSource] = await Promise.all([
    readFile(path.join(portalRoot, "lib/ics.ts"), "utf8"),
    readFile(path.join(portalRoot, "lib/calendar/events.ts"), "utf8"),
    readFile(path.join(portalRoot, "prisma/schema.prisma"), "utf8"),
  ]);

  assert.match(icsSource, /buildStandaloneEventRrule\(event\)/);
  assert.match(
    icsSource,
    /buildStandaloneEventDateLines\(event\)/,
  );
  assert.deepEqual(
    buildStandaloneEventDateLines({
      allDay: true,
      endsAt: new Date("2026-07-30T21:00:00.000Z"),
      scheduledTimeZone: "Asia/Riyadh",
      startsAt: new Date("2026-07-29T21:00:00.000Z"),
    }),
    {
      endLine: "DTEND;VALUE=DATE:20260731",
      startLine: "DTSTART;VALUE=DATE:20260730",
    },
  );
  assert.match(
    calendarSource,
    /scheduledTimeZone: input\.scheduledTimeZone/,
  );
  assert.match(schemaSource, /model CalendarEvent \{[\s\S]*?scheduledTimeZone\s+String\?/);
});
