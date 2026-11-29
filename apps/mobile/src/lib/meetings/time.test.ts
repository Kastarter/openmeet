import {
  addDays,
  dayKey,
  daysBetween,
  durationLabel,
  formatDayLabel,
  formatTimeIn,
  formatTimeRangeIn,
  nextHalfHour,
  normalizeTimeZone,
  relativeStart,
  startOfWeek,
  startOfZonedDay,
  zonedTime,
  zoneOffsetMinutes,
} from "./time";

describe("meeting time zones", () => {
  it("formats an instant in the person's zone, not the device's", () => {
    const instant = "2026-11-29T06:30:00.000Z";
    expect(formatTimeIn(instant, "Asia/Riyadh")).toBe("9:30 AM");
    expect(formatTimeIn(instant, "America/New_York")).toBe("1:30 AM");
    expect(formatTimeRangeIn(instant, "2026-11-29T07:15:00.000Z", "Asia/Riyadh")).toBe("9:30 AM – 10:15 AM");
  });

  it("puts an instant on the day it falls on in the zone", () => {
    // 22:30 UTC is already the next day in Riyadh (UTC+3).
    expect(dayKey("2026-11-29T22:30:00.000Z", "Asia/Riyadh")).toBe("2026-11-30");
    expect(dayKey("2026-11-29T22:30:00.000Z", "America/Los_Angeles")).toBe("2026-11-29");
  });

  it("converts wall-clock times to instants, across DST changes", () => {
    expect(zonedTime("2026-11-29", 9, 30, "Asia/Riyadh").toISOString()).toBe("2026-11-29T06:30:00.000Z");
    // New York: EDT (UTC-4) in July, EST (UTC-5) in December.
    expect(zonedTime("2026-07-01", 9, 0, "America/New_York").toISOString()).toBe("2026-07-01T13:00:00.000Z");
    expect(zonedTime("2026-12-01", 9, 0, "America/New_York").toISOString()).toBe("2026-12-01T14:00:00.000Z");
    // The day DST starts (8 March 2026): 9:00 is already EDT.
    expect(zonedTime("2026-03-08", 9, 0, "America/New_York").toISOString()).toBe("2026-03-08T13:00:00.000Z");
    expect(startOfZonedDay("2026-11-29", "Asia/Kolkata").toISOString()).toBe("2026-11-28T18:30:00.000Z");
  });

  it("reads zone offsets", () => {
    expect(zoneOffsetMinutes(Date.parse("2026-11-29T00:00:00Z"), "Asia/Riyadh")).toBe(180);
    expect(zoneOffsetMinutes(Date.parse("2026-11-29T00:00:00Z"), "Asia/Kathmandu")).toBe(345);
    expect(zoneOffsetMinutes(Date.parse("2026-11-29T00:00:00Z"), "UTC")).toBe(0);
  });

  it("does calendar arithmetic on day keys", () => {
    expect(addDays("2026-11-29", 3)).toBe("2026-12-02");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(daysBetween("2026-11-29", "2026-12-06")).toBe(7);
    // 29 November 2026 is a Sunday.
    expect(startOfWeek("2026-12-02")).toBe("2026-11-29");
    expect(startOfWeek("2026-12-02", 1)).toBe("2026-11-30");
    expect(startOfWeek("2026-11-29", 1)).toBe("2026-11-23");
  });

  it("labels days relative to today", () => {
    expect(formatDayLabel("2026-11-29", "2026-11-29")).toBe("Today");
    expect(formatDayLabel("2026-11-30", "2026-11-29")).toBe("Tomorrow");
    expect(formatDayLabel("2026-11-28", "2026-11-29")).toBe("Yesterday");
    expect(formatDayLabel("2026-12-02", "2026-11-29", "Asia/Riyadh")).toBe("Wednesday, December 2");
  });

  it("falls back from an invalid profile zone", () => {
    expect(normalizeTimeZone("Asia/Riyadh")).toBe("Asia/Riyadh");
    expect(normalizeTimeZone("Mars/Olympus")).toBeNull();
    expect(normalizeTimeZone(null)).toBeNull();
  });

  it("describes start times and durations", () => {
    const start = "2026-11-29T10:00:00.000Z";
    const end = "2026-11-29T11:15:00.000Z";
    expect(relativeStart(start, end, Date.parse("2026-11-29T09:55:00Z"))).toBe("Starts in 5 min");
    expect(relativeStart(start, end, Date.parse("2026-11-29T10:00:20Z"))).toBe("Just started");
    expect(relativeStart(start, end, Date.parse("2026-11-29T10:12:00Z"))).toBe("Started 12 min ago");
    expect(relativeStart(start, end, Date.parse("2026-11-29T11:15:00Z"))).toBe("Ended");
    expect(relativeStart(start, end, Date.parse("2026-11-27T10:00:00Z"))).toBeNull();
    expect(durationLabel(start, end)).toBe("1 h 15 min");
    expect(durationLabel(start, "2026-11-29T10:30:00.000Z")).toBe("30 min");
  });

  it("rounds a new meeting's start to the next half hour", () => {
    expect(nextHalfHour(Date.parse("2026-11-29T10:05:00Z")).toISOString()).toBe("2026-11-29T10:30:00.000Z");
    expect(nextHalfHour(Date.parse("2026-11-29T10:29:30Z")).toISOString()).toBe("2026-11-29T11:00:00.000Z");
  });
});
