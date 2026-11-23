/**
 * Slack-style unread display. Rocket.Chat counts every new message
 * (`Unread_Count` / `Unread_Count_DM` = all_messages, set in the compose
 * files): a channel or group with new messages is shown bold, and only an
 * @mention adds a number (the mention count). A direct message shows its
 * unread count. Client-safe: no server imports.
 */
export interface UnreadSource {
  kind?: string;
  mentions?: number;
  unread?: number;
}

/** The number to show on a room's badge, or 0 for none. */
export function roomBadgeCount(room: UnreadSource) {
  const unread = room.unread ?? 0;
  const mentions = room.mentions ?? 0;
  return room.kind === "direct" ? Math.max(unread, mentions) : mentions;
}

/** Whether the room has anything new (shown bold). */
export function roomHasUnread(room: UnreadSource) {
  return (room.unread ?? 0) > 0 || (room.mentions ?? 0) > 0;
}
