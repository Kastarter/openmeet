import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";
import {
  MAX_RECURRENCE_INSTANCES,
  expandCalendarEventOccurrences,
  recurrenceInstanceKey,
} from "../lib/calendar/recurrence.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
process.env.DATABASE_URL ??=
  "postgresql://contract-test:contract-test@127.0.0.1:1/contract-test";

const files = {
  calendarEvents: "lib/calendar/events.ts",
  calendarUi: "components/calendar-workspace.tsx",
  freeBusy: "lib/calendar/free-busy.ts",
  migration:
    "prisma/migrations/20260718040000_calendar_recurrence_rsvp_reminders/migration.sql",
  notifications: "lib/notifications/service.ts",
  recurringMeetingDropMigration:
    "prisma/migrations/20260806090000_drop_recurring_meeting_check/migration.sql",
  rsvpRoute: "app/api/calendar/events/[id]/rsvp/route.ts",
  schema: "prisma/schema.prisma",
};
const sources = Object.fromEntries(
  await Promise.all(
    Object.entries(files).map(async ([name, relativePath]) => [
      name,
      await readFile(path.join(portalRoot, relativePath), "utf8"),
    ]),
  ),
);

function recurrenceEvent(overrides = {}) {
  return {
    cancelledAt: null,
    endsAt: new Date("2026-01-01T10:00:00.000Z"),
    recurrenceByWeekday: null,
    recurrenceCount: null,
    recurrenceFreq: "daily",
    recurrenceInterval: 1,
    recurrenceUntil: null,
    startsAt: new Date("2026-01-01T09:00:00.000Z"),
    title: "Series",
    ...overrides,
  };
}

function isoStarts(occurrences) {
  return occurrences.map((occurrence) => occurrence.start.toISOString());
}

test("schema and additive migration encode recurrence, exceptions, RSVP, and event outbox parents", () => {
  for (const field of [
    "recurrenceFreq",
    "recurrenceInterval",
    "recurrenceByWeekday",
    "recurrenceUntil",
    "recurrenceCount",
    "recurrenceParentId",
    "recurrenceInstanceDate",
    "rsvpStatus",
    "respondedAt",
    "calendarEventId",
  ]) {
    assert.match(sources.schema, new RegExp(`\\b${field}\\b`));
    assert.match(sources.migration, new RegExp(`"${field}"`));
  }
  assert.match(
    sources.schema,
    /@@unique\(\[recurrenceParentId, recurrenceInstanceDate\]\)/,
  );
  assert.match(sources.migration, /CalendarEvent_recurring_meeting_check/);
  assert.match(sources.migration, /jsonb_path_exists/);
  assert.match(sources.migration, /@\.type\(\) != "number"/);
});

test("daily recurrence honors interval, count, and inclusive until", () => {
  const window = {
    end: new Date("2026-01-10T00:00:00.000Z"),
    start: new Date("2026-01-01T00:00:00.000Z"),
  };
  const counted = expandCalendarEventOccurrences(
    recurrenceEvent({ recurrenceCount: 3, recurrenceInterval: 2 }),
    [],
    window,
  );
  assert.deepEqual(isoStarts(counted), [
    "2026-01-01T09:00:00.000Z",
    "2026-01-03T09:00:00.000Z",
    "2026-01-05T09:00:00.000Z",
  ]);

  const until = expandCalendarEventOccurrences(
    recurrenceEvent({
      recurrenceInterval: 2,
      recurrenceUntil: new Date("2026-01-05T09:00:00.000Z"),
    }),
    [],
    window,
  );
  assert.deepEqual(isoStarts(until), isoStarts(counted));
});

test("weekly recurrence applies BYWEEKDAY inside interval weeks", () => {
  const occurrences = expandCalendarEventOccurrences(
    recurrenceEvent({
      endsAt: new Date("2026-01-04T10:00:00.000Z"),
      recurrenceByWeekday: [1, 3],
      recurrenceCount: 4,
      recurrenceFreq: "weekly",
      recurrenceInterval: 2,
      startsAt: new Date("2026-01-04T09:00:00.000Z"),
    }),
    [],
    {
      end: new Date("2026-01-25T00:00:00.000Z"),
      start: new Date("2026-01-01T00:00:00.000Z"),
    },
  );
  assert.deepEqual(isoStarts(occurrences), [
    "2026-01-05T09:00:00.000Z",
    "2026-01-07T09:00:00.000Z",
    "2026-01-19T09:00:00.000Z",
    "2026-01-21T09:00:00.000Z",
  ]);
});

test("monthly recurrence skips months without the UTC day of month", () => {
  const occurrences = expandCalendarEventOccurrences(
    recurrenceEvent({
      endsAt: new Date("2026-01-31T10:00:00.000Z"),
      recurrenceCount: 3,
      recurrenceFreq: "monthly",
      startsAt: new Date("2026-01-31T09:00:00.000Z"),
    }),
    [],
    {
      end: new Date("2026-06-01T00:00:00.000Z"),
      start: new Date("2026-01-01T00:00:00.000Z"),
    },
  );
  assert.deepEqual(isoStarts(occurrences), [
    "2026-01-31T09:00:00.000Z",
    "2026-03-31T09:00:00.000Z",
    "2026-05-31T09:00:00.000Z",
  ]);
});

test("explicit UTC recurrence instants remain stable across a DST boundary", () => {
  const occurrences = expandCalendarEventOccurrences(
    recurrenceEvent({
      endsAt: new Date("2026-03-07T15:00:00.000Z"),
      recurrenceCount: 4,
      startsAt: new Date("2026-03-07T14:00:00.000Z"),
    }),
    [],
    {
      end: new Date("2026-03-12T00:00:00.000Z"),
      start: new Date("2026-03-06T00:00:00.000Z"),
    },
  );
  assert.deepEqual(isoStarts(occurrences), [
    "2026-03-07T14:00:00.000Z",
    "2026-03-08T14:00:00.000Z",
    "2026-03-09T14:00:00.000Z",
    "2026-03-10T14:00:00.000Z",
  ]);
});

test("exception rows override or suppress their canonical occurrence", () => {
  const event = recurrenceEvent({ recurrenceCount: 3 });
  const occurrences = expandCalendarEventOccurrences(
    event,
    [
      {
        ...event,
        endsAt: new Date("2026-01-02T16:00:00.000Z"),
        recurrenceFreq: null,
        recurrenceInstanceDate: new Date("2026-01-02T09:00:00.000Z"),
        startsAt: new Date("2026-01-02T15:00:00.000Z"),
        title: "Moved occurrence",
      },
      {
        ...event,
        cancelledAt: new Date("2025-12-01T00:00:00.000Z"),
        recurrenceFreq: null,
        recurrenceInstanceDate: new Date("2026-01-03T09:00:00.000Z"),
      },
    ],
    {
      end: new Date("2026-01-05T00:00:00.000Z"),
      start: new Date("2026-01-01T00:00:00.000Z"),
    },
  );
  assert.deepEqual(isoStarts(occurrences), [
    "2026-01-01T09:00:00.000Z",
    "2026-01-02T15:00:00.000Z",
  ]);
  assert.equal(occurrences[1].event.title, "Moved occurrence");
  assert.equal(occurrences[1].isException, true);
});

test("each event expansion is hard-bounded to 200 instances", () => {
  const occurrences = expandCalendarEventOccurrences(
    recurrenceEvent(),
    [],
    {
      end: new Date("2028-01-01T00:00:00.000Z"),
      start: new Date("2026-01-01T00:00:00.000Z"),
    },
    10_000,
  );
  assert.equal(MAX_RECURRENCE_INSTANCES, 200);
  assert.equal(occurrences.length, 200);
});

test("feed and free-busy use the same recurrence expansion seam", () => {
  assert.match(
    sources.calendarEvents,
    /import \{[\s\S]*expandCalendarEventOccurrences[\s\S]*\} from "@\/lib\/calendar\/recurrence\.mjs"/,
  );
  assert.match(
    sources.freeBusy,
    /import \{ expandCalendarEventOccurrences \} from "@\/lib\/calendar\/recurrence\.mjs"/,
  );
  assert.match(sources.calendarEvents, /expandCalendarEventOccurrences\(\s*event,/);
  assert.match(sources.freeBusy, /expandCalendarEventOccurrences\(\s*event,/);
});

test("calendar UI exposes occurrence and series edits while drag defaults to one occurrence", () => {
  assert.match(sources.calendarUi, /This event only/);
  assert.match(sources.calendarUi, /Entire series/);
  assert.match(sources.calendarUi, /Save this event/);
  assert.match(sources.calendarUi, /Save entire series/);
  assert.match(
    sources.calendarUi,
    /scope: isOccurrence \? "occurrence" : "series"/,
  );
  assert.doesNotMatch(
    sources.calendarUi,
    /Recurring events cannot be linked to an? OpenMeet meeting yet/,
  );
});

test("RSVP writes are actor-scoped and recurring responses are series-wide", () => {
  const rsvpGuard = sources.calendarEvents.slice(
    sources.calendarEvents.indexOf("async function requireCalendarEventRsvpAttendee"),
    sources.calendarEvents.indexOf("export async function inspectCalendarEventRsvp"),
  );
  const rsvpService = sources.calendarEvents.slice(
    sources.calendarEvents.indexOf("export async function updateCalendarEventRsvp"),
  );
  assert.match(rsvpGuard, /seriesEventId = requestedEvent\.recurrenceParentId \?\? requestedEvent\.id/);
  assert.match(rsvpService, /id: attendee\.id/);
  assert.match(rsvpGuard, /userId: viewer\.id/);
  assert.match(rsvpGuard, /email: \{ equals: normalizedEmail, mode: "insensitive" \}/);
  assert.match(rsvpService, /scope: "series"/);
  assert.match(sources.rsvpRoute, /updateCalendarEventRsvp\(/);
  assert.match(sources.calendarUi, /For recurring events, your response applies to the entire series/);
});

test("standalone reminders dedupe each event occurrence and reuse the v2 email kind", () => {
  const first = recurrenceInstanceKey("event-1", new Date("2026-01-01T09:00:00.000Z"));
  const second = recurrenceInstanceKey("event-1", new Date("2026-01-02T09:00:00.000Z"));
  assert.notEqual(first, second);
  assert.match(
    sources.notifications,
    /recurrenceInstanceKey\(event\.id, occurrence\.instanceDate\)/,
  );
  assert.match(sources.notifications, /href: "\/calendar"/);
  assert.match(sources.notifications, /const type = "meeting_starting_soon" as const/);
  assert.match(sources.notifications, /calendarEventId: event\.id/);
  assert.match(sources.notifications, /expansionWindowEnd = new Date\(windowEnd\.getTime\(\) \+ 1\)/);
});

test("validation accepts a meeting link on a recurring event", async () => {
  const jiti = createJiti(import.meta.url, {
    alias: {
      "@": portalRoot,
      "server-only": serverOnlyEmptyPath,
    },
  });
  const { parseCreateCalendarEventInput } = await jiti.import(
    path.join(portalRoot, "lib/calendar/validation.ts"),
  );
  const startsAt = new Date(Date.now() + 48 * 60 * 60 * 1_000);
  const endsAt = new Date(startsAt.getTime() + 30 * 60 * 1_000);

  const input = parseCreateCalendarEventInput({
    endsAt: endsAt.toISOString(),
    makeMeeting: true,
    recurrenceFreq: "daily",
    recurrenceInterval: 1,
    scheduledTimeZone: "UTC",
    startsAt: startsAt.toISOString(),
    title: "Recurring meeting",
  });

  assert.equal(input.makeMeeting, true);
  assert.equal(input.recurrenceFreq, "daily");
});

test("a follow-up migration drops the recurring meeting constraint", () => {
  assert.match(
    sources.recurringMeetingDropMigration,
    /DROP CONSTRAINT "CalendarEvent_recurring_meeting_check"/,
  );
});
