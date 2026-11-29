export const NOTIFICATION_TYPES = Object.freeze([
  "meeting_invited",
  "meeting_cancelled",
  "meeting_participant_joined",
  "meeting_starting_soon",
  "mention",
  "ai_notes_ready",
  "action_item_assigned",
  "call_invite",
]);

export const EMAIL_NOTIFICATION_TYPES = Object.freeze([
  "ai_notes_ready",
  "meeting_starting_soon",
]);

const NOTIFICATION_TYPE_SET = new Set(NOTIFICATION_TYPES);
const EMAIL_NOTIFICATION_TYPE_SET = new Set(EMAIL_NOTIFICATION_TYPES);
const MENTION_PATTERN = /(?:^|[^\p{L}\p{N}_.-])@([a-z0-9][a-z0-9._-]{0,63})/giu;

export function isNotificationType(value) {
  return typeof value === "string" && NOTIFICATION_TYPE_SET.has(value);
}

export function isNotificationEmailType(value) {
  return typeof value === "string" && EMAIL_NOTIFICATION_TYPE_SET.has(value);
}

export function normalizeNotificationHref(value) {
  if (typeof value !== "string") {
    throw new TypeError("Notification href must be a string.");
  }

  const href = value.trim();

  if (
    !href.startsWith("/") ||
    href.startsWith("//") ||
    href.includes("\\") ||
    /[\u0000-\u001f\u007f]/u.test(href)
  ) {
    throw new TypeError("Notification href must be a portal-relative path.");
  }

  return href;
}

export function normalizeNotificationEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function extractMentionUsernames(text) {
  if (typeof text !== "string" || !text.includes("@")) {
    return [];
  }

  const usernames = new Set();

  for (const match of text.matchAll(MENTION_PATTERN)) {
    usernames.add(match[1].toLowerCase());
  }

  return [...usernames];
}

export function isRoomNotificationSuppressed(level) {
  return typeof level === "string" && level.toLowerCase() === "nothing";
}

export function notificationDedupeKey(type, sourceId, userId) {
  if (!isNotificationType(type) || !sourceId || !userId) {
    throw new TypeError("Notification dedupe inputs are invalid.");
  }

  return `${type}:${sourceId}:${userId}`;
}

export function truncateNotificationText(value, maxLength) {
  const normalized = String(value ?? "").replace(/\s+/gu, " ").trim();

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}
