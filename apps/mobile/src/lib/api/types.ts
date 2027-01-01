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
  id?: string | null;
  metadata?: Record<string, unknown>;
  name: string;
  size?: number | null;
  type?: string | null;
  /** Portal proxy path (`/api/messaging/rooms/…/files/<id>?name=…`). */
  url?: string | null;
}

/** Rocket.Chat attachment (image previews, quotes); mirrors MessagingMessageAttachmentDto. */
export interface MessageAttachment {
  authorName: string | null;
  description: string | null;
  imageUrl: string | null;
  link: string | null;
  metadata: Record<string, unknown>;
  text: string | null;
  title: string | null;
  titleLink: string | null;
  type: string | null;
}

export interface MessageReaction {
  count?: number;
  mineReacted?: boolean;
  usernames?: string[];
}

export interface Message {
  attachments?: MessageAttachment[];
  editedAt: string | null;
  files: MessageFile[];
  id: string;
  /** Usernames the message @mentions. */
  mentions?: string[];
  /** Keys are Rocket.Chat shortnames with colons (`:thumbsup:`). */
  reactions: Record<string, MessageReaction>;
  replyCount: number;
  roomId: string;
  sender: { id: string; name: string; username: string };
  sentAt: string;
  system: { type: string } | null;
  /** A thread reply also sent to the channel. */
  showInChannel?: boolean;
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

export interface ThreadResponse {
  data: { following: boolean; hasMore: boolean; messages: Message[]; offset: number; parent: Message; total: number };
  ok: true;
}

export interface SearchResult {
  message: Message;
  room: { displayName: string; id: string; kind: RoomKind };
}

export interface SearchResponse {
  data: { query: string; results: SearchResult[] };
  ok: true;
}

export interface MentionSuggestion {
  id: string;
  kind: "person" | "special";
  name: string;
  username: string;
}

export interface MentionSuggestionsResponse {
  data: { suggestions: MentionSuggestion[] };
  ok: true;
}

export interface RoomMember {
  /** Rocket.Chat user id. */
  id: string;
  name: string;
  portalUserId: string | null;
  presence: Presence;
  username: string;
}

export interface RoomMembersResponse {
  data: { members: RoomMember[] };
  ok: true;
}

export interface DirectoryPerson {
  email: string;
  /** Portal user id (what `/api/messaging/dms` takes). */
  id: string;
  name: string;
  presence: Presence;
  username: string | null;
}

export interface DirectoryResponse {
  data: { people: DirectoryPerson[] };
  ok: true;
}

export interface PublicChannel {
  displayName: string;
  id: string;
  memberCount: number;
  name: string;
}

export interface PublicChannelsResponse {
  data: { channels: PublicChannel[] };
  ok: true;
}

export interface RoomResponse {
  data: { room: Room };
  ok: true;
}

/** `GET /api/meetings/preview?slug=` (what a call card shows). */
export interface MeetingPreview {
  endedAt: string | null;
  /** Absent on servers older than the mobile call card. */
  id?: string;
  participantCount: number | null;
  slug: string;
  startsAt: string | null;
  state: "ended" | "live" | "upcoming";
  title: string;
}

export interface MeetingPreviewResponse {
  data: MeetingPreview;
  ok: true;
}

export interface StartCallResponse {
  data: { meeting: { href: string; id: string; mode: "audio" | "video"; slug: string; title: string }; message: Message };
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
  signIn?: { emailOtp?: boolean; password: boolean; providers: SignInProvider[]; teams?: boolean };
}

/** `/m/<slug>` or `/m/<slug>/notes` → `<slug>`. */
export function meetingSlugFromPath(path: string | null | undefined) {
  const match = path?.match(/^\/m\/([^/?#]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}
