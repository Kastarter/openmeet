import { hrefForPush, pushDataFromNotification, readPushData } from "./deep-link";

describe("push deep links", () => {
  it("opens the room (at the message) for DMs and mentions", () => {
    expect(hrefForPush(readPushData({ href: "/chat?room=r1&msg=m1", messageId: "m1", roomId: "r1", type: "mention" }))).toEqual({
      params: { messageId: "m1", roomId: "r1" },
      pathname: "/room/[roomId]",
    });
    expect(hrefForPush(readPushData({ roomId: "r1", type: "direct_message" }))).toEqual({ params: { roomId: "r1" }, pathname: "/room/[roomId]" });
  });

  it("opens the pre-join screen for a call invite", () => {
    expect(hrefForPush(readPushData({ meetingId: "mt1", meetingSlug: "abc-def", type: "call_invite" }))).toEqual({
      params: { id: "mt1", slug: "abc-def", title: "" },
      pathname: "/join/[id]",
    });
  });

  it("opens the meeting from the calendar cache, else by meeting id, else the Meetings tab", () => {
    const data = readPushData({ meetingId: "mt1", meetingSlug: "abc", type: "meeting_starting_soon" });
    expect(hrefForPush(data, { calendarEventIdForMeeting: (meetingId) => (meetingId === "mt1" ? "ev9" : null) })).toEqual({
      params: { id: "ev9" },
      pathname: "/meeting/[id]",
    });
    expect(hrefForPush(data)).toEqual({ params: { id: "mt1", meetingId: "mt1" }, pathname: "/meeting/[id]" });
    expect(hrefForPush(readPushData({ meetingSlug: "abc", type: "meeting_starting_soon" }))).toBe("/(tabs)/meetings");
  });

  it("falls back to Activity and drops malformed values", () => {
    expect(hrefForPush(readPushData(null))).toBe("/(tabs)/activity");
    expect(readPushData({ href: "https://evil.example", roomId: "../x", type: 3 })).toEqual({
      audio: false,
      href: undefined,
      meetingId: undefined,
      meetingSlug: undefined,
      messageId: undefined,
      notificationId: undefined,
      roomId: undefined,
      type: undefined,
    });
  });

  it("maps a ledger row's href the same way", () => {
    expect(pushDataFromNotification({ href: "/chat?room=r1&msg=m1", id: "n1", type: "mention" })).toMatchObject({ messageId: "m1", roomId: "r1" });
    expect(pushDataFromNotification({ href: "/m/abc-def/notes", id: "n2", type: "ai_notes_ready" })).toMatchObject({ meetingSlug: "abc-def" });
    expect(hrefForPush(pushDataFromNotification({ href: "/calendar", id: "n3", type: "meeting_starting_soon" }))).toBe("/(tabs)/activity");
  });
});
