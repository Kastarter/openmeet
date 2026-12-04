/**
 * Every query key in the app. Keys are arrays that start with the resource, so
 * `invalidateQueries({ queryKey: queryKeys.rooms.all })` refreshes the room
 * list and every room's messages. The whole cache is cleared on sign-out and
 * when the server changes, so keys never carry the server or the user.
 */
export const queryKeys = {
  ai: {
    all: ["ai"] as const,
    conversations: () => ["ai", "conversations"] as const,
    meeting: (meetingId: string) => ["ai", "meeting", meetingId] as const,
  },
  me: {
    all: ["me"] as const,
    preferences: () => ["me", "preferences"] as const,
    profile: () => ["me", "profile"] as const,
    status: () => ["me", "status"] as const,
  },
  spaces: {
    all: ["spaces"] as const,
    item: (meetingId: string, itemId: string) => ["spaces", meetingId, "items", itemId] as const,
    list: () => ["spaces", "list"] as const,
    space: (meetingId: string) => ["spaces", meetingId] as const,
  },
  calendar: {
    all: ["calendar"] as const,
    range: (startIso: string, endIso: string) => ["calendar", "range", startIso, endIso] as const,
    /** The person's profile time zone (meeting times show in it). */
    timeZone: () => ["calendar", "time-zone"] as const,
  },
  meetings: {
    all: ["meetings"] as const,
    admission: (meetingId: string) => ["meetings", meetingId, "admission"] as const,
    captions: (meetingId: string) => ["meetings", meetingId, "captions"] as const,
    detail: (meetingId: string) => ["meetings", meetingId, "detail"] as const,
    notes: (meetingId: string) => ["meetings", meetingId, "notes"] as const,
    people: (query: string) => ["meetings", "people", query] as const,
    room: (meetingId: string) => ["meetings", meetingId, "room"] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    list: () => ["notifications", "list"] as const,
  },
  rooms: {
    all: ["rooms"] as const,
    list: () => ["rooms", "list"] as const,
    messages: (roomId: string) => ["rooms", roomId, "messages"] as const,
    threads: (roomId: string) => ["rooms", roomId, "thread"] as const,
    thread: (roomId: string, threadId: string) => ["rooms", roomId, "thread", threadId] as const,
    mentions: (roomId: string, query: string) => ["rooms", roomId, "mentions", query] as const,
    members: (roomId: string) => ["rooms", roomId, "members"] as const,
  },
  chat: {
    all: ["chat"] as const,
    search: (query: string) => ["chat", "search", query] as const,
    directory: (query: string) => ["chat", "directory", query] as const,
    channels: (query: string) => ["chat", "channels", query] as const,
    meetingPreview: (slug: string) => ["chat", "meeting-preview", slug] as const,
  },
  notes: {
    all: ["notes"] as const,
    list: () => ["notes", "list"] as const,
    search: (query: string) => ["notes", "search", query] as const,
  },
  actionItems: {
    all: ["action-items"] as const,
    list: () => ["action-items", "list"] as const,
  },
  webinars: {
    all: ["webinars"] as const,
    list: () => ["webinars", "list"] as const,
  },
  contacts: {
    all: ["contacts"] as const,
    list: () => ["contacts", "list"] as const,
  },
  updates: {
    all: ["updates"] as const,
    list: () => ["updates", "list"] as const,
  },
  recordings: {
    all: ["recordings"] as const,
    list: () => ["recordings", "list"] as const,
  },
} as const;
