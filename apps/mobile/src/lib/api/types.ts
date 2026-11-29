/**
 * Response shapes of the OpenMeet web API the app uses. They mirror the DTOs
 * in apps/web/lib/messaging/contracts.ts, apps/web/lib/calendar and
 * apps/web/lib/notifications, narrowed to the fields the app reads.
 */

export type RoomKind = "ai" | "channel" | "direct" | "group" | "private";
export type Presence = "away" | "busy" | "offline" | "online";

export interface Room {
  description: string;
  displayName: string;
  id: string;
  kind: RoomKind;
  lastMessageAt: string | null;
  lastMessageText: string | null;
  mentions: number;
  name: string;
  peerUserIds: string[];
  presence: Presence | null;
  topic: string;
  unread: number;
}

export interface RoomsResponse {
  data: {
    rooms: Room[];
    self: { name: string; presence: Presence; rcUserId: string; rcUsername: string; statusText: string };
  };
  ok: true;
}

export interface MessageFile {
  id?: string;
  name: string;
  size?: number;
  type?: string;
}

export interface Message {
  editedAt: string | null;
  files: MessageFile[];
  id: string;
  reactions: Record<string, { count?: number; usernames?: string[] }>;
  replyCount: number;
  roomId: string;
  sender: { id: string; name: string; username: string };
  sentAt: string;
  system: { type: string } | null;
  text: string;
  threadId: string | null;
}

export interface MessagesResponse {
  data: { hasMore: boolean; messages: Message[]; offset: number; total: number };
  ok: true;
}

export interface SendMessageResponse {
  data: { message: Message };
  ok: true;
}

export interface CalendarAttendee {
  email: string;
  name: string | null;
  optionality?: "optional" | "required";
  rsvpStatus: string | null;
}

export type RsvpStatus = "accepted" | "declined" | "tentative";

export interface CalendarEvent {
  allDay: boolean;
  end: string;
  extendedProps: {
    attendees: CalendarAttendee[];
    description: string | null;
    eventId: string;
    isOwner: boolean;
    isRecurring: boolean;
    kind: string;
    location: string | null;
    meetingId: string | null;
    meetingPath: string | null;
    /** "busy": someone else's event you may only see as busy (no title or details). */
    detailsVisibility?: "busy" | "full";
    meetingVersion?: number | null;
    ownerEmail?: string | null;
    ownerName: string | null;
    recurrenceInstanceDate?: string | null;
    recurrenceRule?: string | null;
    viewerCanDelete?: boolean;
    viewerCanEdit?: boolean;
    viewerCanEditSchedule?: boolean;
    viewerCanRsvp?: boolean;
    viewerRsvpStatus?: RsvpStatus | null;
  };
  id: string;
  start: string;
  title: string;
}

export interface CalendarEventsResponse {
  events: CalendarEvent[];
}

export interface CreatedMeeting {
  id: string;
  slug: string;
  title: string;
}

export interface CreateMeetingResponse {
  meeting: CreatedMeeting;
}

export interface LiveKitGrant {
  /** `roomAdmin` false on a hosted LiveKit: hide host mute/remove. */
  capabilities?: { roomAdmin: boolean };
  generation?: number;
  identity: string;
  role: string;
  room: string;
  token: string;
  url: string;
}

export interface NotificationItem {
  actor: { name?: string | null } | null;
  body: string;
  createdAt: string;
  href: string | null;
  id: string;
  readAt: string | null;
  title: string;
  type: string;
}

export interface NotificationsResponse {
  data: { nextCursor: string | null; notifications: NotificationItem[]; unreadCount: number };
  ok: true;
}

/** Events on `GET /api/messaging/rooms/[roomId]/events` (SSE `message` events; mirrors MessagingRoomEventDto). */
export type RoomEvent =
  | { message: Message; type: "message.created" }
  | { message: Message; type: "message.updated" }
  | { deletedAt: string | null; messageId: string; roomId: string; type: "message.deleted" }
  | { roomId: string; type: "typing.started"; user: { name: string; username: string } }
  | { roomId: string; type: "typing.stopped"; user: { name: string; username: string } };

export interface SignInProvider {
  /** Better Auth social provider id (`microsoft`). */
  id: string;
  /** Button label ("Microsoft"). */
  label: string;
}

/** `GET /api/health`. `signIn` is absent on servers older than mobile SSO. */
export interface HealthResponse {
  ok: boolean;
  service: string;
  signIn?: { password: boolean; providers: SignInProvider[] };
}

/** `/m/<slug>` or `/m/<slug>/notes` → `<slug>`. */
export function meetingSlugFromPath(path: string | null | undefined) {
  const match = path?.match(/^\/m\/([^/?#]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}
