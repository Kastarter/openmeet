import { searchTimeZones, timeZoneCity, timeZoneOffset } from "./time-zones";

describe("time zones", () => {
  const winter = new Date(Date.UTC(2026, 0, 15, 12, 0));
  it("formats offsets from the zone's wall clock", () => {
    expect(timeZoneOffset("Asia/Riyadh", winter)).toBe("GMT+3");
    expect(timeZoneOffset("America/New_York", winter)).toBe("GMT-5");
    expect(timeZoneOffset("Asia/Kolkata", winter)).toBe("GMT+5:30");
    expect(timeZoneOffset("Europe/London", winter)).toBe("GMT");
  });
  it("names cities and searches with spaces", () => {
    expect(timeZoneCity("America/Argentina/Buenos_Aires")).toBe("Buenos Aires");
    expect(searchTimeZones(["America/New_York", "Asia/Riyadh"], "new york")).toEqual(["America/New_York"]);
  });
});
