import type { Href } from "expo-router";

/**
 * The `data` the server attaches to every push (apps/web/lib/push/expo-push.mjs
 * `pushDeepLinkData`). Untrusted: everything is checked before use.
 */
export interface PushData {
  audio?: boolean;
  href?: string;
  meetingId?: string;
  meetingSlug?: string;
  messageId?: string;
  notificationId?: string;
  roomId?: string;
  type?: string;
}

const ID = /^[A-Za-z0-9_-]{1,200}$/;

function id(value: unknown) {
  return typeof value === "string" && ID.test(value) ? value : undefined;
}

export function readPushData(value: unknown): PushData {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const record = value as Record<string, unknown>;
  return {
    audio: record.audio === true,
    href: typeof record.href === "string" && record.href.startsWith("/") ? record.href : undefined,
    meetingId: id(record.meetingId),
    meetingSlug: id(record.meetingSlug),
    messageId: id(record.messageId),
    notificationId: id(record.notificationId),
    roomId: id(record.roomId),
    type: typeof record.type === "string" ? record.type.slice(0, 64) : undefined,
  };
}

export interface DeepLinkContext {
  /** The calendar event id of a meeting, when the calendar cache has it (the detail screen needs it). */
  calendarEventIdForMeeting?: (meetingId: string) => string | null;
}

/**
 * Where a tapped push (or Activity row) opens, using routes that exist in
 * the app: a room for DMs and mentions, the pre-join screen for a call invite, the
 * meeting for "starting soon", Activity for everything else.
 */
export function hrefForPush(data: PushData, context: DeepLinkContext = {}): Href {
  if (data.type === "call_invite" && data.meetingId && data.meetingSlug) {
    // The pre-join screen: preview, then the waiting room when the meeting has one.
    return { params: { id: data.meetingId, slug: data.meetingSlug, title: "" }, pathname: "/join/[id]" };
  }
  if (data.roomId) {
    return data.messageId
      ? { params: { messageId: data.messageId, roomId: data.roomId }, pathname: "/room/[roomId]" }
      : { params: { roomId: data.roomId }, pathname: "/room/[roomId]" };
  }
  if (data.meetingId || data.meetingSlug) {
    const eventId = data.meetingId ? context.calendarEventIdForMeeting?.(data.meetingId) : null;
    if (eventId) return { params: { id: eventId }, pathname: "/meeting/[id]" };
    // Not in the calendar cache: the detail screen loads it by meeting id.
    if (data.meetingId) return { params: { id: data.meetingId, meetingId: data.meetingId }, pathname: "/meeting/[id]" };
    return "/(tabs)/meetings";
  }
  return "/(tabs)/activity";
}

/** The same mapping for a ledger row (Activity screen): its href plus what the row knows. */
export function pushDataFromNotification(item: { href: string | null; id: string; type: string }): PushData {
  const data: PushData = { href: item.href ?? undefined, notificationId: item.id, type: item.type };
  if (!item.href) return data;
  try {
    const url = new URL(item.href, "http://openmeet.invalid");
    const room = id(url.searchParams.get("room"));
    if (url.pathname === "/chat" && room) {
      data.roomId = room;
      data.messageId = id(url.searchParams.get("msg"));
    }
    const meeting = url.pathname.match(/^\/m\/([^/]+)/);
    if (meeting?.[1]) data.meetingSlug = id(decodeURIComponent(meeting[1]));
  } catch {
    // Activity still opens.
  }
  return data;
}
