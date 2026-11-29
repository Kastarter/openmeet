/**
 * Every query key in the app. Keys are arrays that start with the resource, so
 * `invalidateQueries({ queryKey: queryKeys.rooms.all })` refreshes the room
 * list and every room's messages. The whole cache is cleared on sign-out and
 * when the server changes, so keys never carry the server or the user.
 */
export const queryKeys = {
  calendar: {
    all: ["calendar"] as const,
    range: (startIso: string, endIso: string) => ["calendar", "range", startIso, endIso] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    list: () => ["notifications", "list"] as const,
  },
  rooms: {
    all: ["rooms"] as const,
    list: () => ["rooms", "list"] as const,
    messages: (roomId: string) => ["rooms", roomId, "messages"] as const,
  },
} as const;
