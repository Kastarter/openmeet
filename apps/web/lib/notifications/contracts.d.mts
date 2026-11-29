export const NOTIFICATION_TYPES: readonly [
  "meeting_invited",
  "meeting_cancelled",
  "meeting_participant_joined",
  "meeting_starting_soon",
  "mention",
  "ai_notes_ready",
  "action_item_assigned",
  "call_invite",
];
export const EMAIL_NOTIFICATION_TYPES: readonly [
  "ai_notes_ready",
  "meeting_starting_soon",
];

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
export type EmailNotificationType = (typeof EMAIL_NOTIFICATION_TYPES)[number];

export function isNotificationType(value: unknown): value is NotificationType;
export function isNotificationEmailType(value: unknown): value is EmailNotificationType;
export function normalizeNotificationHref(value: unknown): string;
export function normalizeNotificationEmail(value: unknown): string;
export function extractMentionUsernames(text: unknown): string[];
export function isRoomNotificationSuppressed(level: unknown): boolean;
export function notificationDedupeKey(
  type: NotificationType,
  sourceId: string,
  userId: string,
): string;
export function truncateNotificationText(value: unknown, maxLength: number): string;
