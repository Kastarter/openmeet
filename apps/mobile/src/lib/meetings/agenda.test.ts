import type { CalendarEvent } from "../api";
import { eventPhase, groupByDay, nextUp, rangeForDays, shiftAnchor, visibleDays } from "./agenda";

function event(id: string, start: string, end: string, extra: Partial<CalendarEvent> = {}): CalendarEvent {
  return {
    allDay: false,
    end,
    extendedProps: {
      attendees: [],
      description: null,
      eventId: id,
      isOwner: true,
      isRecurring: false,
      kind: "calendar",
      location: null,
      meetingId: null,
      meetingPath: null,
      ownerName: null,
    },
    id,
    start,
    title: id,
    ...extra,
  };
}

describe("agenda", () => {
  it("shows one day or the week around the anchor", () => {
    expect(visibleDays("day", "2026-12-02")).toEqual(["2026-12-02"]);
    expect(visibleDays("week", "2026-12-02")).toEqual([
      "2026-11-29",
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
    ]);
    expect(visibleDays("week", "2026-12-02", 1)[0]).toBe("2026-11-30");
  });

  it("requests midnight to midnight in the person's zone", () => {
    expect(rangeForDays(["2026-11-29"], "Asia/Riyadh")).toEqual({
      end: "2026-11-29T21:00:00.000Z",
      start: "2026-11-28T21:00:00.000Z",
    });
    expect(rangeForDays(visibleDays("week", "2026-12-02"), "UTC")).toEqual({
      end: "2026-12-06T00:00:00.000Z",
      start: "2026-11-29T00:00:00.000Z",
    });
  });

  it("groups by the zone's day, sorts, and dedupes", () => {
    const late = event("late", "2026-11-29T21:30:00.000Z", "2026-11-29T22:00:00.000Z");
    const early = event("early", "2026-11-29T06:00:00.000Z", "2026-11-29T06:30:00.000Z");
    const allDay = event("holiday", "2026-11-29", "2026-11-30", { allDay: true });
    const days = groupByDay([late, early, allDay, early], ["2026-11-29", "2026-11-30"], "Asia/Riyadh");
    // 21:30Z is 00:30 on the 30th in Riyadh.
    expect(days[0]!.events.map((item) => item.id)).toEqual(["holiday", "early"]);
    expect(days[1]!.events.map((item) => item.id)).toEqual(["late"]);
  });

  it("shows a meeting that crosses midnight on both days", () => {
    const overnight = event("overnight", "2026-11-29T23:30:00.000Z", "2026-11-30T00:30:00.000Z");
    const days = groupByDay([overnight], ["2026-11-29", "2026-11-30"], "UTC");
    expect(days.map((day) => day.events.length)).toEqual([1, 1]);
  });

  it("maps multi-day all-day events by date with an exclusive end", () => {
    const trip = event("trip", "2026-11-29", "2026-12-01", { allDay: true });
    const days = groupByDay([trip], ["2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01"], "America/Los_Angeles");
    expect(days.map((day) => day.events.length)).toEqual([0, 1, 1, 0]);
  });

  it("knows what is live and what is next", () => {
    const now = Date.parse("2026-11-29T10:10:00Z");
    const done = event("done", "2026-11-29T08:00:00.000Z", "2026-11-29T09:00:00.000Z");
    const live = event("live", "2026-11-29T10:00:00.000Z", "2026-11-29T10:30:00.000Z");
    const later = event("later", "2026-11-29T12:00:00.000Z", "2026-11-29T12:30:00.000Z");
    expect([done, live, later].map((item) => eventPhase(item, now))).toEqual(["ended", "live", "upcoming"]);
    expect(nextUp([done, live, later], now)?.id).toBe("live");
    expect(nextUp([done, later], now)?.id).toBe("later");
    expect(nextUp([done], now)).toBeNull();
  });

  it("steps a day or a week", () => {
    expect(shiftAnchor("day", "2026-11-30", -1)).toBe("2026-11-29");
    expect(shiftAnchor("week", "2026-11-30", 1)).toBe("2026-12-07");
  });
});
