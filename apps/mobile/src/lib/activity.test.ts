import type { NotificationItem } from "./api";
import { dayTitle, groupActivityByDay, matchesFilter, unreadIn } from "./activity";

const now = new Date(2026, 10, 29, 15, 0, 0);

function item(id: string, type: string, created: Date, readAt: string | null = null): NotificationItem {
  return { actor: null, body: "", createdAt: created.toISOString(), href: null, id, readAt, title: id, type };
}

const items = [
  item("a", "mention", new Date(2026, 10, 29, 14, 0)),
  item("b", "call_invite", new Date(2026, 10, 29, 9, 0), "2026-11-29T10:00:00.000Z"),
  item("c", "meeting_starting_soon", new Date(2026, 10, 28, 20, 0)),
  item("d", "ai_notes_ready", new Date(2026, 10, 20, 8, 0)),
];

describe("activity", () => {
  it("groups by local day, newest first", () => {
    const sections = groupActivityByDay(items, "all", now);
    expect(sections.map((section) => section.title)).toEqual(["Today", "Yesterday", expect.any(String)]);
    expect(sections[0]?.data.map((entry) => entry.id)).toEqual(["a", "b"]);
    expect(sections[2]?.data.map((entry) => entry.id)).toEqual(["d"]);
  });

  it("filters mentions, calls and meetings", () => {
    expect(groupActivityByDay(items, "mentions", now).flatMap((section) => section.data.map((entry) => entry.id))).toEqual(["a"]);
    expect(groupActivityByDay(items, "calls", now).flatMap((section) => section.data.map((entry) => entry.id))).toEqual(["b"]);
    expect(groupActivityByDay(items, "meetings", now).flatMap((section) => section.data.map((entry) => entry.id))).toEqual(["c", "d"]);
    expect(matchesFilter({ type: "unknown" }, "all")).toBe(true);
    expect(unreadIn(items, "meetings")).toBe(2);
  });

  it("names days within a week by weekday", () => {
    expect(dayTitle(new Date(2026, 10, 26), now)).toBe(new Date(2026, 10, 26).toLocaleDateString(undefined, { weekday: "long" }));
    expect(dayTitle(new Date(2026, 10, 30), now)).toBe("Today");
  });
});
