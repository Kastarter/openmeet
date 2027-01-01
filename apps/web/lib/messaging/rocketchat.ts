import "server-only";

import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import WebSocket, { type RawData } from "ws";

import type {
  MessagingNotificationLevel,
  MessagingNotificationPreferenceDto,
  MessagingMessageAttachmentDto,
  MessagingMessageDto,
  MessagingMessageFileDto,
  MessagingMessageUrlDto,
  MessagingMessageWindowDto,
  MessagingRoomEventDto,
  MessagingRoomMemberDto,
  MessagingSafeValue,
  MessagingSystemEventDto,
  MessagingSystemEventType,
} from "@/lib/messaging/contracts";
import {
  buildMessagingFileProxyUrl,
  rewriteRocketChatFileUrl,
  sanitizeMessagingFilename,
} from "@/lib/messaging/files";

const DEFAULT_TIMEOUT_MS = 10_000;
const MEDIA_UPLOAD_TIMEOUT_MS = 60_000;
const MAX_FILE_REDIRECTS = 5;
const CREATE_TOKEN_TRANSIENT_RETRY_MS = 150;
const MAX_SEARCH_ROOMS = 50;
const SEARCH_CONCURRENCY = 4;
const MENTION_PERMISSION_CACHE_MS = 60_000;

export interface RocketChatConfig {
  adminPassword: string;
  adminUsername: string;
  baseUrl: string;
  createTokenSecret?: string;
  requestTimeoutMs?: number;
}

export interface RocketChatCredentials {
  authToken: string;
  userId: string;
  username?: string;
}

export type RocketChatRoomKind = "channel" | "direct" | "private";

export interface RocketChatRoom {
  actorRoles: string[];
  description: string;
  displayName: string;
  id: string;
  kind: RocketChatRoomKind;
  lastMessageAt: string | null;
  /** Set when the last message is a system event, so the preview can name the person. */
  lastMessageSystem?: MessagingSystemEventDto | null;
  lastMessageText: string | null;
  mentions: number;
  name: string;
  notificationPreference: MessagingNotificationPreferenceDto;
  peerHasAvatar: boolean;
  peerUserIds: string[];
  peerUsernames: string[];
  topic: string;
  unread: number;
  unreadThreadIds: string[];
}

export interface RocketChatPublicChannel {
  displayName: string;
  id: string;
  memberCount: number;
  name: string;
}

export interface RocketChatPublicChannelPage {
  channels: RocketChatPublicChannel[];
  count: number;
  offset: number;
  total: number;
}

export type RocketChatMessage = MessagingMessageDto;

export interface RocketChatMessagePage {
  count: number;
  hasMore: boolean;
  messages: RocketChatMessage[];
  offset: number;
  total: number;
}

export type RocketChatMessageWindow = MessagingMessageWindowDto;

export interface RocketChatPresence {
  name: string;
  status: "away" | "busy" | "offline" | "online";
  statusText: string;
  userId: string;
  username: string;
}

export interface RocketChatUser {
  email: string | null;
  id: string;
  name: string;
  status: RocketChatPresence["status"];
  username: string;
}

export interface RocketChatRealtimeSubscription {
  close: () => void;
  ready: Promise<void>;
}

export class RocketChatError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, status = 502, code = "rocketchat_error", options?: ErrorOptions) {
    super(message, options);
    this.name = "RocketChatError";
    this.code = code;
    this.status = status;
  }
}

type FetchLike = typeof fetch;

interface RcUserShape {
  _id: string;
  emails?: Array<{ address?: string }>;
  name?: string;
  roles?: string[];
  status?: string;
  statusText?: string;
  username?: string;
}

type RcDateValue =
  | number
  | string
  | { $date?: number | string | { $numberLong?: string } };

interface RcMessageShape {
  _id: string;
  _deletedAt?: RcDateValue;
  _updatedAt?: RcDateValue;
  attachments?: unknown[];
  editedAt?: RcDateValue;
  file?: unknown;
  files?: unknown[];
  md?: unknown[];
  mentions?: Array<{ _id?: string; username?: string }>;
  msg?: string;
  pinned?: boolean;
  reactions?: Record<string, unknown>;
  rid: string;
  /** Role name on subscription-role-added/removed system messages. */
  role?: string;
  starred?: unknown;
  t?: string;
  tcount?: number;
  tmid?: string;
  tshow?: boolean;
  ts?: RcDateValue;
  u?: { _id?: string; name?: string; username?: string };
  urls?: unknown[];
}

interface RcRoomShape {
  _id?: string;
  description?: string;
  fname?: string;
  lastMessage?: RcMessageShape;
  name?: string;
  rid?: string;
  t?: "c" | "d" | "p";
  topic?: string;
  uids?: string[];
  usernames?: string[];
  usersCount?: number;
}

interface RcSubscriptionShape {
  desktopNotifications?: string;
  disableNotifications?: boolean | string;
  emailNotifications?: string;
  fname?: string;
  name?: string;
  mobilePushNotifications?: string;
  muteGroupMentions?: boolean | string;
  rid: string;
  roles?: string[];
  t?: "c" | "d" | "p";
  tunread?: string[];
  unread?: number;
  userMentions?: number;
}

interface RcRoomRoleShape {
  roles?: string[];
  u?: {
    _id?: string;
    username?: string;
  };
}

interface RcMessageHistoryResponse {
  count?: number;
  messages?: RcMessageShape[];
  offset?: number;
  total?: number;
  unreadNotLoaded?: number;
}

interface RocketChatHistoryOptions {
  count: number;
  inclusive?: boolean;
  latest?: string;
  offset?: number;
  oldest?: string;
  unreads?: boolean;
}

function normalizeBaseUrl(value: string) {
  const parsed = new URL(value);
  if (!new Set(["http:", "https:"]).has(parsed.protocol)) {
    throw new Error("ROCKETCHAT_URL must use http or https.");
  }
  parsed.hash = "";
  parsed.search = "";
  parsed.pathname = parsed.pathname.replace(/\/+$/, "");
  return parsed.toString().replace(/\/$/, "");
}

function endpointUrl(baseUrl: string, path: string) {
  return new URL(path.replace(/^\/+/, ""), `${baseUrl}/`);
}

export function getRocketChatConfigurationState(
  env: Record<string, string | undefined> = process.env,
) {
  const required = [
    "ROCKETCHAT_URL",
    "ROCKETCHAT_ADMIN_USER",
    "ROCKETCHAT_ADMIN_PASS",
  ] as const;
  const missing = required.filter((name) => !env[name]?.trim());

  if (missing.length > 0) {
    return { available: false as const, missing };
  }

  try {
    normalizeBaseUrl(env.ROCKETCHAT_URL!);
    return { available: true as const, missing: [] as string[] };
  } catch {
    return { available: false as const, missing: ["ROCKETCHAT_URL"] };
  }
}

export function readRocketChatConfig(
  env: Record<string, string | undefined> = process.env,
): RocketChatConfig | null {
  if (!getRocketChatConfigurationState(env).available) return null;

  const configuredTimeout = Number(env.ROCKETCHAT_REQUEST_TIMEOUT_MS);
  const createTokenSecret = env.ROCKETCHAT_CREATE_TOKEN_SECRET?.trim();

  return {
    adminPassword: env.ROCKETCHAT_ADMIN_PASS!.trim(),
    adminUsername: env.ROCKETCHAT_ADMIN_USER!.trim(),
    baseUrl: normalizeBaseUrl(env.ROCKETCHAT_URL!.trim()),
    ...(createTokenSecret ? { createTokenSecret } : {}),
    ...(Number.isInteger(configuredTimeout) && configuredTimeout >= 1_000
      ? { requestTimeoutMs: Math.min(configuredTimeout, 60_000) }
      : {}),
  };
}

function roomKind(type: RcRoomShape["t"] | RcSubscriptionShape["t"]): RocketChatRoomKind {
  if (type === "d") return "direct";
  if (type === "p") return "private";
  return "channel";
}

function escapeRegex(value: string) {
  const specialCharacters = "\\^$.*+?()[]{}|";
  let escaped = "";
  for (const character of value) {
    escaped += specialCharacters.includes(character) ? "\\" + character : character;
  }
  return escaped;
}

function normalizeChannelRoom(room: RcRoomShape, fallbackName = ""): RocketChatRoom {
  const id = room._id ?? room.rid;
  const name = room.name ?? fallbackName;
  if (!id || !name) {
    throw new RocketChatError(
      "Rocket.Chat returned an invalid channel.",
      502,
      "rocketchat_invalid_response",
    );
  }
  return {
    actorRoles: [],
    description: room.description ?? "",
    displayName: room.fname ?? name,
    id,
    kind: "channel",
    lastMessageAt: normalizeDate(room.lastMessage?.ts),
    lastMessageSystem: room.lastMessage ? systemEvent(room.lastMessage) : null,
    lastMessageText: previewText(room.lastMessage),
    mentions: 0,
    name,
    notificationPreference: defaultNotificationPreference(),
    peerHasAvatar: false,
    peerUserIds: [],
    peerUsernames: [],
    topic: room.topic ?? "",
    unread: 0,
    unreadThreadIds: [],
  };
}

function notificationLevel(value: string | undefined): MessagingNotificationLevel {
  return value === "mentions" || value === "nothing" ? value : "all";
}

function notificationFlag(value: boolean | string | undefined) {
  return value === true || value === "1" || value === "true";
}

function defaultNotificationPreference(): MessagingNotificationPreferenceDto {
  return {
    desktopNotifications: "all",
    disableNotifications: false,
    emailNotifications: "all",
    level: "all",
    mobilePushNotifications: "all",
    muteGroupMentions: false,
  };
}

function normalizeNotificationPreference(
  subscription: RcSubscriptionShape,
): MessagingNotificationPreferenceDto {
  const desktopNotifications = notificationLevel(subscription.desktopNotifications);
  const emailNotifications = notificationLevel(subscription.emailNotifications);
  const mobilePushNotifications = notificationLevel(
    subscription.mobilePushNotifications,
  );
  const disableNotifications = notificationFlag(subscription.disableNotifications);
  const levels = [
    desktopNotifications,
    emailNotifications,
    mobilePushNotifications,
  ];
  const level: MessagingNotificationLevel = disableNotifications || levels.every(
    (candidate) => candidate === "nothing",
  )
    ? "nothing"
    : levels.some((candidate) => candidate === "mentions")
      ? "mentions"
      : "all";
  return {
    desktopNotifications,
    disableNotifications,
    emailNotifications,
    level,
    mobilePushNotifications,
    muteGroupMentions: notificationFlag(subscription.muteGroupMentions),
  };
}

function presenceStatus(value: string | undefined): RocketChatPresence["status"] {
  if (value === "online" || value === "away" || value === "busy") return value;
  return "offline";
}

function normalizeDate(value: RcDateValue | undefined) {
  let candidate: number | string | undefined;
  if (typeof value === "number" || typeof value === "string") {
    candidate = value;
  } else if (value && typeof value === "object") {
    const extended = value.$date;
    if (typeof extended === "number" || typeof extended === "string") {
      candidate = extended;
    } else if (
      extended &&
      typeof extended === "object" &&
      typeof extended.$numberLong === "string"
    ) {
      candidate = Number(extended.$numberLong);
    }
  }

  if (candidate === undefined) return null;
  const timestamp = typeof candidate === "string" && /^\d+$/.test(candidate)
    ? Number(candidate)
    : candidate;
  const parsed = new Date(timestamp);
  return Number.isFinite(parsed.getTime()) ? parsed.toISOString() : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function stringValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value : null;
}

function safeValue(value: unknown, depth = 0): MessagingSafeValue | undefined {
  if (value === null || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value === "string") return value.slice(0, 20_000);
  if (depth >= 6) return undefined;
  if (Array.isArray(value)) {
    return value
      .slice(0, 100)
      .map((item) => safeValue(item, depth + 1))
      .filter((item): item is MessagingSafeValue => item !== undefined);
  }
  if (!isRecord(value)) return undefined;

  const normalized: Record<string, MessagingSafeValue> = {};
  for (const [key, item] of Object.entries(value).slice(0, 100)) {
    // Rocket.Chat can include pre-rendered HTML. Portal clients only receive safe data.
    if (/html/i.test(key)) continue;
    const safeItem = safeValue(item, depth + 1);
    if (safeItem !== undefined) normalized[key] = safeItem;
  }
  return normalized;
}

function rewriteSafeFileUrls(
  value: MessagingSafeValue,
  roomId: string,
  messageId: string,
): MessagingSafeValue {
  if (typeof value === "string") {
    return rewriteRocketChatFileUrl(value, roomId, messageId) ?? value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => rewriteSafeFileUrls(item, roomId, messageId));
  }
  if (!isRecord(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      rewriteSafeFileUrls(item as MessagingSafeValue, roomId, messageId),
    ]),
  );
}

function safeMetadata(
  value: unknown,
  roomId?: string,
  messageId?: string,
): Record<string, MessagingSafeValue> {
  const normalized = safeValue(value);
  if (!isRecord(normalized)) return {};
  return roomId && messageId
    ? (rewriteSafeFileUrls(normalized, roomId, messageId) as Record<
        string,
        MessagingSafeValue
      >)
    : normalized;
}

function normalizeAttachment(
  value: unknown,
  roomId: string,
  messageId: string,
): MessagingMessageAttachmentDto | null {
  if (!isRecord(value)) return null;
  const fields = Array.isArray(value.fields)
    ? value.fields.flatMap((field) => {
        if (!isRecord(field)) return [];
        const title = stringValue(field.title);
        const fieldValue = stringValue(field.value);
        return title && fieldValue
          ? [{ short: field.short === true, title, value: fieldValue }]
          : [];
      })
    : [];

  return {
    authorName: stringValue(value.author_name),
    color: stringValue(value.color),
    description: stringValue(value.description),
    fields,
    imageUrl: rewriteRocketChatFileUrl(
      stringValue(value.image_url),
      roomId,
      messageId,
    ),
    link: rewriteRocketChatFileUrl(
      stringValue(value.message_link),
      roomId,
      messageId,
    ),
    metadata: safeMetadata(value, roomId, messageId),
    text: stringValue(value.text),
    title: stringValue(value.title),
    titleLink: rewriteRocketChatFileUrl(
      stringValue(value.title_link),
      roomId,
      messageId,
    ),
    type: stringValue(value.type),
  };
}

function normalizeFile(
  value: unknown,
  roomId: string,
  messageId: string,
): MessagingMessageFileDto | null {
  if (!isRecord(value)) return null;
  const id = stringValue(value._id);
  const name = stringValue(value.name) ?? id ?? "file";
  return {
    id,
    metadata: safeMetadata(value, roomId, messageId),
    name,
    size: typeof value.size === "number" && Number.isFinite(value.size) ? value.size : null,
    type: stringValue(value.type),
    url: id
      ? buildMessagingFileProxyUrl(roomId, messageId, id, name)
      : rewriteRocketChatFileUrl(stringValue(value.url), roomId, messageId),
  };
}

function normalizeUrl(
  value: unknown,
  roomId: string,
  messageId: string,
): MessagingMessageUrlDto | null {
  if (!isRecord(value)) return null;
  const url = rewriteRocketChatFileUrl(
    stringValue(value.url),
    roomId,
    messageId,
  );
  if (!url) return null;
  const meta = isRecord(value.meta) ? value.meta : {};
  return {
    contentType: stringValue(value.contentType) ?? stringValue(meta.contentType),
    description: stringValue(value.description) ?? stringValue(meta.description),
    imageUrl: rewriteRocketChatFileUrl(
      stringValue(value.imageUrl) ??
        stringValue(value.image_url) ??
        stringValue(meta.ogImage),
      roomId,
      messageId,
    ),
    metadata: safeMetadata(value, roomId, messageId),
    siteName: stringValue(value.siteName) ?? stringValue(meta.siteName),
    title: stringValue(value.title) ?? stringValue(meta.pageTitle),
    url,
  };
}

function normalizeReactions(
  value: RcMessageShape["reactions"],
  viewerUsername: string | undefined,
): RocketChatMessage["reactions"] {
  const normalized: RocketChatMessage["reactions"] = {};
  const viewer = viewerUsername?.toLocaleLowerCase("en");
  for (const [emoji, rawReaction] of Object.entries(value ?? {})) {
    if (!isRecord(rawReaction)) continue;
    const usernames = Array.isArray(rawReaction.usernames)
      ? [...new Set(rawReaction.usernames.filter((name): name is string => typeof name === "string"))]
      : [];
    normalized[emoji] = {
      count: usernames.length,
      mineReacted: Boolean(
        viewer && usernames.some((name) => name.toLocaleLowerCase("en") === viewer),
      ),
      usernames,
    };
  }
  return normalized;
}

function isStarredForViewer(value: unknown, credentials?: RocketChatCredentials) {
  if (typeof value === "boolean") return value;
  if (!credentials || !Array.isArray(value)) return false;
  const viewerIds = new Set(
    [credentials.userId, credentials.username]
      .filter((item): item is string => Boolean(item))
      .map((item) => item.toLocaleLowerCase("en")),
  );
  return value.some((item) => {
    if (typeof item === "string") return viewerIds.has(item.toLocaleLowerCase("en"));
    if (!isRecord(item)) return false;
    const identifier = stringValue(item._id) ?? stringValue(item.username);
    return identifier ? viewerIds.has(identifier.toLocaleLowerCase("en")) : false;
  });
}

/**
 * One-line preview for room lists: markdown markers (bold, italics, code,
 * headings, links) are dropped so AI replies do not show `**Title**`.
 */
function previewFileName(message: { file?: unknown; files?: unknown[] }) {
  const file = message.files?.[0] ?? message.file;
  if (!file || typeof file !== "object") return null;
  const name = (file as { name?: unknown }).name;
  return typeof name === "string" && name.trim() ? name.trim() : null;
}

function previewText(
  message: { file?: unknown; files?: unknown[]; msg?: string; role?: string; t?: string } | null | undefined,
) {
  if (!message) return null;
  const systemText = systemMessageText(message);
  if (systemText !== null) return systemText;
  // A file sent without text previews as the file name, not an empty line.
  if (!message.msg?.trim()) {
    const fileName = previewFileName(message);
    // Voice messages are named "voice-message-<timestamp>.<ext>" by the recorder.
    if (fileName && /^voice-message-\d+\.[a-z0-9]+$/iu.test(fileName)) return "Voice message";
    if (fileName) return `Shared ${fileName}`;
  }
  if (typeof message.msg !== "string") return null;
  return message.msg
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/(\*\*|__|~~|`)/g, "")
    .replace(/(^|[\s(])[*_]([^*_\n]+)[*_](?=[\s).,!?:;]|$)/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

// Rocket.Chat system messages: `t` names the event, and `msg` carries either
// the internal username of the person acted on or the new setting value.
// The sender is the person who acted (or who joined or left).
const SYSTEM_EVENT_WITH_TARGET: Record<string, MessagingSystemEventType> = {
  "added-user-to-team": "user-added",
  au: "user-added",
  "removed-user-from-team": "user-removed",
  ru: "user-removed",
  "subscription-role-added": "role-added",
  "subscription-role-removed": "role-removed",
  "user-muted": "user-muted",
  "user-unmuted": "user-unmuted",
};

const SYSTEM_EVENT_WITH_VALUE: Record<string, MessagingSystemEventType> = {
  r: "room-renamed",
  room_changed_announcement: "announcement-changed",
  room_changed_description: "description-changed",
  room_changed_privacy: "privacy-changed",
  room_changed_topic: "topic-changed",
};

const SYSTEM_EVENT_PLAIN: Record<string, MessagingSystemEventType> = {
  message_pinned: "message-pinned",
  message_pinned_e2e: "message-pinned",
  room_changed_avatar: "avatar-changed",
  "room-archived": "room-archived",
  "room-removed-read-only": "read-only-removed",
  "room-set-read-only": "read-only-set",
  "room-unarchived": "room-unarchived",
  uj: "user-joined",
  ujt: "user-joined",
  ul: "user-left",
  ult: "user-left",
  ut: "user-joined",
};

function systemEvent(message: { msg?: string; role?: string; t?: string }): MessagingSystemEventDto | null {
  if (!message.t) return null;
  const msg = (message.msg ?? "").trim();
  const withTarget = SYSTEM_EVENT_WITH_TARGET[message.t];
  if (withTarget) {
    return {
      role: withTarget === "role-added" || withTarget === "role-removed" ? message.role?.trim() || null : null,
      target: msg ? { id: null, name: null, username: msg } : null,
      type: withTarget,
      value: null,
    };
  }
  const withValue = SYSTEM_EVENT_WITH_VALUE[message.t];
  if (withValue) return { role: null, target: null, type: withValue, value: msg || null };
  const plain = SYSTEM_EVENT_PLAIN[message.t];
  return plain ? { role: null, target: null, type: plain, value: null } : null;
}

/**
 * Plain-words fallback for a system event (room-list previews, search, copy).
 * It never contains the internal username; the timeline renders names from
 * `system` instead.
 */
const SYSTEM_EVENT_FALLBACK_TEXT: Record<MessagingSystemEventType, (event: MessagingSystemEventDto) => string> = {
  "announcement-changed": ({ value }) => (value ? `changed the announcement to: ${value}` : "removed the announcement"),
  "avatar-changed": () => "changed the channel image",
  "message-pinned": () => "pinned a message",
  "description-changed": ({ value }) => (value ? `changed the description to: ${value}` : "removed the description"),
  "privacy-changed": ({ value }) => (value ? `made the channel ${value.toLocaleLowerCase("en")}` : "changed who can join"),
  "read-only-removed": () => "let everyone post",
  "read-only-set": () => "made the channel read-only",
  "role-added": ({ role, target }) => (role ? `gave ${targetName(target)} the ${role} role` : "changed a member's role"),
  "role-removed": ({ role, target }) => (role ? `removed ${targetName(target)}'s ${role} role` : "changed a member's role"),
  "room-archived": () => "archived the channel",
  "room-renamed": ({ value }) => (value ? `renamed the channel to ${value}` : "renamed the channel"),
  "room-unarchived": () => "unarchived the channel",
  "topic-changed": ({ value }) => (value ? `changed the topic to: ${value}` : "removed the topic"),
  "user-added": ({ target }) => `added ${targetName(target)} to the conversation`,
  "user-joined": () => "joined the channel",
  "user-left": () => "left the channel",
  "user-muted": ({ target }) => `muted ${targetName(target)}`,
  "user-removed": ({ target }) => `removed ${targetName(target)} from the conversation`,
  "user-unmuted": ({ target }) => `unmuted ${targetName(target)}`,
};

// The internal username is never shown; an unresolved target reads "someone".
function targetName(target: MessagingSystemEventDto["target"]) {
  return target?.name?.trim() || "someone";
}

/** Preview text for a system event whose target name has been resolved. */
export function systemEventPreviewText(event: MessagingSystemEventDto) {
  return SYSTEM_EVENT_FALLBACK_TEXT[event.type](event);
}

function systemMessageText(message: { msg?: string; role?: string; t?: string }) {
  const event = systemEvent(message);
  return event ? SYSTEM_EVENT_FALLBACK_TEXT[event.type](event) : null;
}

/** Sender username for system messages the portal's service account wrote. */
export const PORTAL_SYSTEM_USERNAME = "openmeet";

// The portal's service account adds people and agents to rooms. Its internal
// username must never show, so its system messages are attributed to OpenMeet.
function portalSystemMessage(message: RcMessageShape) {
  const admin = process.env.ROCKETCHAT_ADMIN_USER?.trim().toLocaleLowerCase("en");
  return Boolean(message.t && admin && message.u?.username?.toLocaleLowerCase("en") === admin);
}

function normalizeMessage(
  message: RcMessageShape,
  credentials?: RocketChatCredentials,
): RocketChatMessage {
  const sentAt =
    normalizeDate(message.ts) ??
    normalizeDate(message._updatedAt) ??
    new Date(0).toISOString();
  const seenFiles = new Set<string>();
  const files = [...(message.files ?? []), ...(message.file ? [message.file] : [])]
    .map((file) => normalizeFile(file, message.rid, message._id))
    .filter((file): file is MessagingMessageFileDto => {
      if (!file) return false;
      const key = file.id ?? file.url ?? `${file.name}:${file.size ?? ""}`;
      if (seenFiles.has(key)) return false;
      seenFiles.add(key);
      return true;
    });

  return {
    attachments: (message.attachments ?? [])
      .map((attachment) => normalizeAttachment(attachment, message.rid, message._id))
      .filter((attachment): attachment is MessagingMessageAttachmentDto => Boolean(attachment)),
    ai: null,
    editedAt: normalizeDate(message.editedAt),
    files,
    id: message._id,
    md: (systemMessageText(message) !== null ? [] : (message.md ?? []))
      .map((item) => safeValue(item))
      .filter((item): item is MessagingSafeValue => item !== undefined),
    mentions: (message.mentions ?? [])
      .map((mention) => mention.username ?? mention._id ?? "")
      .filter(Boolean),
    pinned: message.pinned === true,
    reactions: normalizeReactions(message.reactions, credentials?.username),
    replyCount: message.tcount ?? 0,
    roomId: message.rid,
    sender: portalSystemMessage(message)
      ? { id: message.u?._id ?? "unknown", name: "OpenMeet", username: PORTAL_SYSTEM_USERNAME }
      : {
          id: message.u?._id ?? "unknown",
          name: message.u?.name ?? message.u?.username ?? "Unknown user",
          username: message.u?.username ?? "unknown",
        },
    sentAt,
    showInChannel: message.tshow === true,
    starred: isStarredForViewer(message.starred, credentials),
    system: systemEvent(message),
    text: systemMessageText(message) ?? message.msg ?? "",
    threadId: message.tmid ?? null,
    urls: (message.urls ?? [])
      .map((url) => normalizeUrl(url, message.rid, message._id))
      .filter((url): url is MessagingMessageUrlDto => Boolean(url)),
  };
}

const REALTIME_CREATE_WINDOW_MS = 1_000;

function normalizeRealtimeEvent(
  message: RcMessageShape,
  credentials: RocketChatCredentials,
): MessagingRoomEventDto {
  if (message.t === "rm" || message._deletedAt) {
    return {
      deletedAt: normalizeDate(message._deletedAt),
      messageId: message._id,
      roomId: message.rid,
      type: "message.deleted",
    };
  }

  const sentAt = normalizeDate(message.ts);
  const updatedAt = normalizeDate(message._updatedAt);
  // Rocket.Chat 8 stamps `_updatedAt` a few milliseconds after `ts` on insert,
  // so an exact comparison reported every new message as an update (no
  // scroll, no read receipt, stale room preview for other viewers).
  const updated =
    Boolean(updatedAt && sentAt) &&
    Date.parse(updatedAt!) - Date.parse(sentAt!) > REALTIME_CREATE_WINDOW_MS;
  return {
    message: normalizeMessage(message, credentials),
    type: updated || message.editedAt ? "message.updated" : "message.created",
  };
}

function authHeaders(credentials: RocketChatCredentials) {
  return {
    "X-Auth-Token": credentials.authToken,
    "X-User-Id": credentials.userId,
  };
}

function errorDetails(payload: unknown) {
  if (!payload || typeof payload !== "object") return null;
  const value = payload as Record<string, unknown>;
  for (const key of ["error", "message", "errorType"]) {
    if (typeof value[key] === "string" && value[key]) return value[key] as string;
  }
  return null;
}

function errorType(payload: unknown) {
  if (!payload || typeof payload !== "object") return null;
  const value = (payload as Record<string, unknown>).errorType;
  return typeof value === "string" && value ? value : null;
}

function isRateLimitResponse(payload: unknown) {
  if (!payload || typeof payload !== "object") return false;
  const value = payload as Record<string, unknown>;
  return (
    value.errorType === "error-too-many-requests" ||
    [value.error, value.message].some(
      (detail) =>
        typeof detail === "string" &&
        detail.includes("error-too-many-requests"),
    )
  );
}

async function mapWithConcurrency<T, R>(
  values: readonly T[],
  concurrency: number,
  mapper: (value: T) => Promise<R>,
) {
  const results = new Array<R>(values.length);
  let cursor = 0;
  await Promise.all(
    Array.from({ length: Math.min(concurrency, values.length) }, async () => {
      while (cursor < values.length) {
        const index = cursor++;
        results[index] = await mapper(values[index]);
      }
    }),
  );
  return results;
}

export class RocketChatClient {
  readonly config: RocketChatConfig;
  private readonly fetchImpl: FetchLike;
  private readonly mentionPermissionCache = new Map<
    string,
    { allowed: boolean; expiresAt: number }
  >();

  constructor(config: RocketChatConfig, fetchImpl: FetchLike = fetch) {
    this.config = { ...config, baseUrl: normalizeBaseUrl(config.baseUrl) };
    this.fetchImpl = fetchImpl;
  }

  private async request<T>({
    body,
    credentials,
    method = "GET",
    multipart,
    path,
    query,
    timeoutMs,
  }: {
    body?: unknown;
    credentials?: RocketChatCredentials;
    method?: "GET" | "POST";
    multipart?: FormData;
    path: string;
    query?: Record<string, boolean | number | string | undefined>;
    timeoutMs?: number;
  }): Promise<T> {
    const url = endpointUrl(this.config.baseUrl, path);
    for (const [name, value] of Object.entries(query ?? {})) {
      if (value !== undefined) url.searchParams.set(name, String(value));
    }
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      timeoutMs ?? this.config.requestTimeoutMs ?? DEFAULT_TIMEOUT_MS,
    );

    try {
      const response = await this.fetchImpl(url, {
        body: multipart ?? (body === undefined ? undefined : JSON.stringify(body)),
        headers: {
          Accept: "application/json",
          ...(body === undefined || multipart
            ? {}
            : { "Content-Type": "application/json" }),
          ...(credentials ? authHeaders(credentials) : {}),
        },
        method,
        signal: controller.signal,
      });
      const responseText = await response.text();
      let payload: unknown = {};
      if (responseText) {
        try {
          payload = JSON.parse(responseText) as unknown;
        } catch {
          throw new RocketChatError(
            "Rocket.Chat returned a non-JSON response.",
            502,
            "rocketchat_invalid_response",
          );
        }
      }

      if (!response.ok) {
        const rateLimited = response.status === 429 || isRateLimitResponse(payload);
        const lastOwner = errorType(payload) === "error-you-are-last-owner";
        throw new RocketChatError(
          lastOwner
            ? "Assign another room owner before leaving this channel."
            : errorDetails(payload) ?? `Rocket.Chat request failed with HTTP ${response.status}.`,
          rateLimited
            ? 429
            : lastOwner
              ? 409
              : response.status === 401 ||
                  response.status === 403 ||
                  response.status === 404
                ? response.status
                : 502,
          rateLimited
            ? "rocketchat_rate_limited"
            : lastOwner
              ? "rocketchat_last_owner"
              : response.status === 401
                ? "rocketchat_token_expired"
                : response.status === 404
                  ? "rocketchat_not_found"
                  : "rocketchat_request_failed",
        );
      }

      if (
        payload &&
        typeof payload === "object" &&
        "success" in payload &&
        (payload as { success?: unknown }).success === false
      ) {
        const rateLimited = isRateLimitResponse(payload);
        const lastOwner = errorType(payload) === "error-you-are-last-owner";
        throw new RocketChatError(
          lastOwner
            ? "Assign another room owner before leaving this channel."
            : errorDetails(payload) ?? "Rocket.Chat rejected the request.",
          rateLimited ? 429 : lastOwner ? 409 : 502,
          rateLimited
            ? "rocketchat_rate_limited"
            : lastOwner
              ? "rocketchat_last_owner"
              : "rocketchat_request_failed",
        );
      }

      return payload as T;
    } catch (error) {
      if (error instanceof RocketChatError) throw error;
      throw new RocketChatError(
        error instanceof Error && error.name === "AbortError"
          ? "Rocket.Chat did not respond before the request timeout."
          : "Rocket.Chat is unreachable.",
        503,
        "rocketchat_unreachable",
        { cause: error },
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  async authenticateAdmin(): Promise<RocketChatCredentials> {
    const response = await this.request<{
      data?: { authToken?: string; userId?: string };
      status?: string;
    }>({
      body: {
        password: this.config.adminPassword,
        user: this.config.adminUsername,
      },
      method: "POST",
      path: "/api/v1/login",
    });
    if (!response.data?.authToken || !response.data.userId) {
      throw new RocketChatError(
        "Rocket.Chat admin authentication returned an invalid response.",
        502,
        "rocketchat_invalid_response",
      );
    }
    return { authToken: response.data.authToken, userId: response.data.userId };
  }

  async findUserByEmail(
    credentials: RocketChatCredentials,
    email: string,
  ): Promise<RocketChatUser | null> {
    const response = await this.request<{ users?: RcUserShape[] }>({
      credentials,
      path: "/api/v1/users.listByStatus",
      query: { count: 50, searchTerm: email, status: "active", type: "user" },
    });
    const normalizedEmail = email.toLocaleLowerCase("en");
    const user = (response.users ?? []).find((candidate) =>
      candidate.emails?.some(
        ({ address }) => address?.toLocaleLowerCase("en") === normalizedEmail,
      ),
    );
    return user ? this.normalizeUser(user) : null;
  }

  async findUserByUsername(
    credentials: RocketChatCredentials,
    username: string,
  ): Promise<RocketChatUser | null> {
    try {
      const response = await this.request<{ user?: RcUserShape }>({
        credentials,
        path: "/api/v1/users.info",
        query: { username },
      });
      return response.user ? this.normalizeUser(response.user) : null;
    } catch (error) {
      if (error instanceof RocketChatError && error.code === "rocketchat_not_found") {
        return null;
      }
      throw error;
    }
  }

  async createUser(
    credentials: RocketChatCredentials,
    input: {
      email: string;
      /** False for link guests: default channels (#general) are the workspace's. */
      joinDefaultChannels?: boolean;
      name: string;
      password: string;
      username: string;
    },
  ): Promise<RocketChatUser> {
    const response = await this.request<{ user?: RcUserShape }>({
      body: {
        email: input.email,
        joinDefaultChannels: input.joinDefaultChannels ?? true,
        name: input.name,
        password: input.password,
        requirePasswordChange: false,
        sendWelcomeEmail: false,
        username: input.username,
        verified: true,
      },
      credentials,
      method: "POST",
      path: "/api/v1/users.create",
    });
    if (!response.user) {
      throw new RocketChatError(
        "Rocket.Chat user provisioning returned an invalid response.",
        502,
        "rocketchat_invalid_response",
      );
    }
    return this.normalizeUser(response.user);
  }

  /** Bot account for a workspace agent. It joins no default channels. */
  async createBotUser(
    credentials: RocketChatCredentials,
    input: { email: string; name: string; password: string; username: string },
  ): Promise<RocketChatUser> {
    const response = await this.request<{ user?: RcUserShape }>({
      body: {
        email: input.email,
        joinDefaultChannels: false,
        name: input.name,
        password: input.password,
        requirePasswordChange: false,
        roles: ["bot"],
        sendWelcomeEmail: false,
        username: input.username,
        verified: true,
      },
      credentials,
      method: "POST",
      path: "/api/v1/users.create",
    });
    if (!response.user) {
      throw new RocketChatError(
        "Rocket.Chat bot provisioning returned an invalid response.",
        502,
        "rocketchat_invalid_response",
      );
    }
    return this.normalizeUser(response.user);
  }

  async updateUserName(
    credentials: RocketChatCredentials,
    input: { name: string; userId: string },
  ): Promise<void> {
    await this.request({
      body: { data: { name: input.name }, userId: input.userId },
      credentials,
      method: "POST",
      path: "/api/v1/users.update",
    });
  }

  async setUserActiveStatus(
    credentials: RocketChatCredentials,
    input: { active: boolean; userId: string },
  ): Promise<void> {
    await this.request({
      body: { activeStatus: input.active, userId: input.userId },
      credentials,
      method: "POST",
      path: "/api/v1/users.setActiveStatus",
    });
  }

  async createUserToken(
    credentials: RocketChatCredentials,
    userId: string,
  ): Promise<RocketChatCredentials> {
    const createToken = () =>
      this.request<{
        data?: { authToken?: string; userId?: string };
      }>({
        body: {
          userId,
          ...(this.config.createTokenSecret
            ? { secret: this.config.createTokenSecret }
            : {}),
        },
        credentials,
        method: "POST",
        path: "/api/v1/users.createToken",
      });

    let response;
    try {
      response = await createToken();
    } catch (error) {
      // Rocket.Chat 7.4 inserts the login token before its non-atomic token-limit
      // read. Concurrent first-use requests can briefly observe no token array.
      const transientTokenRace =
        error instanceof RocketChatError &&
        error.code === "rocketchat_request_failed" &&
        /Cannot read properties of undefined \(reading ['"]tokens['"]\)/.test(
          error.message,
        );
      if (!transientTokenRace) throw error;
      await delay(CREATE_TOKEN_TRANSIENT_RETRY_MS);
      response = await createToken();
    }

    if (!response.data?.authToken || !response.data.userId) {
      throw new RocketChatError(
        "Rocket.Chat token creation returned an invalid response.",
        502,
        "rocketchat_invalid_response",
      );
    }
    return { authToken: response.data.authToken, userId: response.data.userId };
  }

  async listRooms(
    credentials: RocketChatCredentials,
    currentUsername: string,
  ): Promise<RocketChatRoom[]> {
    const [subscriptionsResponse, roomsResponse] = await Promise.all([
      this.request<{ update?: RcSubscriptionShape[] }>({
        credentials,
        path: "/api/v1/subscriptions.get",
      }),
      this.request<{ update?: RcRoomShape[] }>({
        credentials,
        path: "/api/v1/rooms.get",
      }),
    ]);
    const roomsById = new Map(
      (roomsResponse.update ?? []).map((room) => [room._id, room]),
    );

    return (subscriptionsResponse.update ?? []).map((subscription) => {
      const room = roomsById.get(subscription.rid);
      const kind = roomKind(room?.t ?? subscription.t);
      const peerUsernames = (room?.usernames ?? []).filter(
        (username) => username !== currentUsername,
      );
      const displayName =
        kind === "direct"
          ? peerUsernames.join(", ") || subscription.fname || subscription.name || "Direct message"
          : room?.fname || subscription.fname || room?.name || subscription.name || "Untitled room";
      const name = room?.name || subscription.name || displayName;

      return {
        actorRoles: [...new Set(subscription.roles ?? [])],
        description: room?.description ?? "",
        displayName,
        id: subscription.rid,
        kind,
        lastMessageAt: normalizeDate(room?.lastMessage?.ts),
        lastMessageSystem: room?.lastMessage ? systemEvent(room?.lastMessage) : null,
        lastMessageText: previewText(room?.lastMessage),
        mentions: Math.max(0, subscription.userMentions ?? 0),
        name,
        notificationPreference: normalizeNotificationPreference(subscription),
        peerHasAvatar: false,
        peerUserIds: (room?.uids ?? []).filter((id) => id !== credentials.userId),
        peerUsernames,
        topic: room?.topic ?? "",
        unread: Math.max(0, subscription.unread ?? 0),
        unreadThreadIds: [
          ...new Set(
            (subscription.tunread ?? [])
              .filter((threadId): threadId is string => typeof threadId === "string")
              .map((threadId) => threadId.trim())
              .filter((threadId) => threadId.length > 0 && threadId.length <= 200),
          ),
        ],
      } satisfies RocketChatRoom;
    });
  }

  async listDirectMessages(
    credentials: RocketChatCredentials,
    currentUsername: string,
  ) {
    return (await this.listRooms(credentials, currentUsername)).filter(
      (room) => room.kind === "direct",
    );
  }

  async openDirectMessage(
    credentials: RocketChatCredentials,
    usernames: readonly string[],
  ): Promise<RocketChatRoom> {
    // Rocket.Chat 7.4 im.create accepts {username: string} for one-to-one or
    // {usernames: string} as a COMMA-SEPARATED STRING for group DMs — an array
    // fails its oneOf schema with invalid-params.
    const response = await this.request<{ room?: RcRoomShape }>({
      body:
        usernames.length === 1
          ? { username: usernames[0] }
          : { usernames: usernames.join(",") },
      credentials,
      method: "POST",
      path: "/api/v1/im.create",
    });
    const room = response.room;
    const roomId = room?._id ?? room?.rid;
    if (!room || !roomId) {
      throw new RocketChatError(
        "Rocket.Chat did not return the direct-message room.",
        502,
        "rocketchat_invalid_response",
      );
    }
    const peers = (room.usernames ?? usernames).filter(
      (username) => username !== credentials.username,
    );
    return {
      actorRoles: [],
      description: room.description ?? "",
      displayName: peers.join(", ") || "Direct message",
      id: roomId,
      kind: "direct",
      lastMessageAt: normalizeDate(room.lastMessage?.ts),
      lastMessageSystem: room.lastMessage ? systemEvent(room.lastMessage) : null,
      lastMessageText: previewText(room.lastMessage),
      mentions: 0,
      name: room.name ?? (peers.join(", ") || "Direct message"),
      notificationPreference: defaultNotificationPreference(),
      peerHasAvatar: false,
      peerUserIds: (room.uids ?? []).filter((id) => id !== credentials.userId),
      peerUsernames: peers,
      topic: room.topic ?? "",
      unread: 0,
      unreadThreadIds: [],
    };
  }

  async canUseMentionAll(credentials: RocketChatCredentials, roomId: string) {
    const cacheKey = `${credentials.userId}:${roomId}`;
    const cached = this.mentionPermissionCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) return cached.allowed;

    try {
      const [permissionsResponse, userResponse, subscriptionsResponse] =
        await Promise.all([
          this.request<{
            permissions?: Array<{ _id?: string; roles?: string[] }>;
          }>({ credentials, path: "/api/v1/permissions.listAll" }),
          this.request<{ user?: RcUserShape }>({
            credentials,
            path: "/api/v1/users.info",
            query: { userId: credentials.userId },
          }),
          this.request<{ update?: RcSubscriptionShape[] }>({
            credentials,
            path: "/api/v1/subscriptions.get",
          }),
        ]);
      const actorRoles = new Set([
        ...(userResponse.user?.roles ?? []),
        ...(subscriptionsResponse.update?.find(
          (subscription) => subscription.rid === roomId,
        )?.roles ?? []),
      ]);
      const mentionAll = permissionsResponse.permissions?.find(
        (permission) => permission._id === "mention-all",
      );
      const allowed = Boolean(
        mentionAll?.roles?.some((role) => actorRoles.has(role)),
      );
      this.mentionPermissionCache.set(cacheKey, {
        allowed,
        expiresAt: Date.now() + MENTION_PERMISSION_CACHE_MS,
      });
      return allowed;
    } catch (error) {
      if (
        error instanceof RocketChatError &&
        (error.status === 403 || error.status === 404)
      ) {
        this.mentionPermissionCache.set(cacheKey, {
          allowed: false,
          expiresAt: Date.now() + MENTION_PERMISSION_CACHE_MS,
        });
        return false;
      }
      throw error;
    }
  }

  private fetchMessageHistory(
    credentials: RocketChatCredentials,
    room: Pick<RocketChatRoom, "id" | "kind">,
    options: RocketChatHistoryOptions,
  ) {
    const endpoint =
      room.kind === "direct"
        ? "/api/v1/im.history"
        : room.kind === "private"
          ? "/api/v1/groups.history"
          : "/api/v1/channels.history";
    return this.request<RcMessageHistoryResponse>({
      credentials,
      path: endpoint,
      query: { ...options, roomId: room.id },
    });
  }

  async listMessages(
    credentials: RocketChatCredentials,
    room: Pick<RocketChatRoom, "id" | "kind">,
    options: { count?: number; latest?: string; offset?: number } = {},
  ): Promise<RocketChatMessagePage> {
    const count = Math.min(Math.max(options.count ?? 50, 1), 100);
    const offset = Math.max(options.offset ?? 0, 0);
    // Rocket.Chat's *.history routes return no `total`, so ask for one row
    // more than the page: getting it means there is older history. (Without
    // this, hasMore was always false and no client could load past the
    // newest page.) 100 is Rocket.Chat's own page cap.
    const probe = Math.min(count + 1, 100);
    const response = await this.fetchMessageHistory(credentials, room, {
      count: probe,
      latest: options.latest,
      offset,
    });
    const responseOffset = response.offset ?? offset;
    // Newest first from Rocket.Chat: the probe row is the oldest one.
    const rows = (response.messages ?? []).slice(0, count);
    const received = response.messages?.length ?? 0;
    const hasMore =
      typeof response.total === "number"
        ? responseOffset + rows.length < response.total
        : received > count || (probe === count && received === count);
    const messages = rows
      .map((message) => normalizeMessage(message, credentials))
      .sort((left, right) => left.sentAt.localeCompare(right.sentAt));
    return {
      count: messages.length,
      hasMore,
      messages,
      offset: responseOffset,
      // A lower bound when Rocket.Chat does not report one.
      total: response.total ?? responseOffset + messages.length + (hasMore ? 1 : 0),
    };
  }

  async listMentionedMessages(
    credentials: RocketChatCredentials,
    room: Pick<RocketChatRoom, "id" | "kind">,
    options: { count?: number; offset?: number } = {},
  ): Promise<RocketChatMessagePage> {
    const count = Math.min(Math.max(options.count ?? 50, 1), 100);
    const offset = Math.max(options.offset ?? 0, 0);
    const response = await this.request<RcMessageHistoryResponse>({
      credentials,
      path: "/api/v1/chat.getMentionedMessages",
      query: { count, offset, roomId: room.id },
    });
    const total = response.total ?? response.messages?.length ?? 0;
    const responseOffset = response.offset ?? offset;
    const messages = (response.messages ?? [])
      .map((message) => normalizeMessage(message, credentials))
      .sort((left, right) => left.sentAt.localeCompare(right.sentAt));
    return {
      count: response.count ?? messages.length,
      hasMore: responseOffset + messages.length < total,
      messages,
      offset: responseOffset,
      total,
    };
  }

  async listPinnedMessages(
    credentials: RocketChatCredentials,
    roomId: string,
    options: { count?: number; offset?: number } = {},
  ): Promise<RocketChatMessagePage> {
    const count = Math.min(Math.max(options.count ?? 100, 1), 100);
    const offset = Math.max(options.offset ?? 0, 0);
    const response = await this.request<RcMessageHistoryResponse>({
      credentials,
      path: "/api/v1/chat.getPinnedMessages",
      query: { count, offset, roomId },
    });
    const rawCount = response.count ?? response.messages?.length ?? 0;
    const responseOffset = response.offset ?? offset;
    const total = response.total ?? responseOffset + rawCount;
    // Rocket.Chat 7.4 accepts a documented sort parameter here but does not
    // forward it to the pinned-message model query. Sort defensively so every
    // portal surface has stable newest-first ordering.
    const messages = (response.messages ?? [])
      .map((message) => normalizeMessage(message, credentials))
      .filter((message) => message.roomId === roomId)
      .sort(
        (left, right) =>
          right.sentAt.localeCompare(left.sentAt) || right.id.localeCompare(left.id),
      );
    return {
      count: rawCount,
      hasMore: responseOffset + rawCount < total,
      messages,
      offset: responseOffset,
      total,
    };
  }

  async listStarredMessages(
    credentials: RocketChatCredentials,
    roomId: string,
    options: { count?: number; offset?: number } = {},
  ): Promise<RocketChatMessagePage> {
    const count = Math.min(Math.max(options.count ?? 100, 1), 100);
    const offset = Math.max(options.offset ?? 0, 0);
    const response = await this.request<RcMessageHistoryResponse>({
      credentials,
      path: "/api/v1/chat.getStarredMessages",
      query: {
        count,
        offset,
        roomId,
        sort: JSON.stringify({ ts: -1, _id: -1 }),
      },
    });
    const rawCount = response.count ?? response.messages?.length ?? 0;
    const responseOffset = response.offset ?? offset;
    const total = response.total ?? responseOffset + rawCount;
    const messages = (response.messages ?? [])
      .map((message) => normalizeMessage(message, credentials))
      .filter((message) => message.roomId === roomId)
      .sort(
        (left, right) =>
          right.sentAt.localeCompare(left.sentAt) || right.id.localeCompare(left.id),
      );
    return {
      count: rawCount,
      hasMore: responseOffset + rawCount < total,
      messages,
      offset: responseOffset,
      total,
    };
  }

  async listMessagesAround(
    credentials: RocketChatCredentials,
    room: Pick<RocketChatRoom, "id" | "kind">,
    messageId: string,
    count = 51,
  ): Promise<RocketChatMessageWindow> {
    const boundedCount = Math.min(Math.max(Math.trunc(count), 1), 100);
    const beforeCount = Math.floor((boundedCount - 1) / 2);
    const afterCount = boundedCount - 1 - beforeCount;
    const target = await this.getMessage(credentials, room.id, messageId);
    const emptyHistory = Promise.resolve<RcMessageHistoryResponse>({ messages: [] });
    const [beforeResponse, afterProbeResponse] = await Promise.all([
      beforeCount > 0
        ? this.fetchMessageHistory(credentials, room, {
            count: beforeCount + 1,
            inclusive: true,
            latest: target.sentAt,
          })
        : emptyHistory,
      afterCount > 0
        ? this.fetchMessageHistory(credentials, room, {
            count: afterCount + 1,
            inclusive: true,
            oldest: target.sentAt,
            unreads: true,
          })
        : emptyHistory,
    ]);

    // Rocket.Chat 7.4 history endpoints always sort newest-first and ignore a
    // caller-provided sort. When the target has more newer messages than fit
    // in the window, `unreadNotLoaded` reports the gap between the target and
    // the oldest message in the first page. Skip that gap plus the target
    // boundary to fetch the page closest to the target, still in O(1) calls.
    const newerMessageGap = Math.max(
      Math.trunc(afterProbeResponse.unreadNotLoaded ?? 0),
      0,
    );
    const afterResponse =
      afterCount > 0 && newerMessageGap > 0
        ? await this.fetchMessageHistory(credentials, room, {
            count: afterCount + 1,
            inclusive: true,
            offset: newerMessageGap + 1,
            oldest: target.sentAt,
          })
        : afterProbeResponse;

    const messagesById = new Map<string, RocketChatMessage>([[target.id, target]]);
    for (const rawMessage of [
      ...(beforeResponse.messages ?? []),
      ...(afterResponse.messages ?? []),
    ]) {
      const message = normalizeMessage(rawMessage, credentials);
      if (message.roomId === room.id) messagesById.set(message.id, message);
    }
    const messages = [...messagesById.values()].sort(
      (left, right) =>
        left.sentAt.localeCompare(right.sentAt) || left.id.localeCompare(right.id),
    );
    const targetIndex = messages.findIndex((message) => message.id === target.id);
    const start = Math.max(
      0,
      Math.min(targetIndex - beforeCount, messages.length - boundedCount),
    );

    return {
      messages: messages.slice(start, start + boundedCount),
      targetMessageId: target.id,
    };
  }

  async getMessage(
    credentials: RocketChatCredentials,
    roomId: string,
    messageId: string,
  ): Promise<RocketChatMessage> {
    const normalizedMessageId = messageId.trim();
    if (!normalizedMessageId || normalizedMessageId.length > 200) {
      throw new RocketChatError(
        "Message ID must be between 1 and 200 characters.",
        400,
        "rocketchat_invalid_message",
      );
    }

    let response: { message?: RcMessageShape };
    try {
      response = await this.request<{ message?: RcMessageShape }>({
        credentials,
        path: "/api/v1/chat.getMessage",
        query: { msgId: normalizedMessageId },
      });
    } catch (error) {
      // Rocket.Chat 7.4 rejects lookups of deleted/unknown messages with an
      // explicit HTTP 400 (mapped to rocketchat_request_failed). For this
      // read-only lookup that rejection means "no such message" — surface the
      // same 404 as a wrong-room binding, not a 502. Auth, rate-limit, and
      // unreachable (503) errors pass through untouched.
      if (
        error instanceof RocketChatError &&
        error.code === "rocketchat_request_failed"
      ) {
        throw new RocketChatError(
          "That message is not available in this room.",
          404,
          "rocketchat_not_found",
          { cause: error },
        );
      }
      throw error;
    }
    if (
      !response.message?._id ||
      response.message._id !== normalizedMessageId ||
      response.message.rid !== roomId
    ) {
      throw new RocketChatError(
        "That message is not available in this room.",
        404,
        "rocketchat_not_found",
      );
    }
    return normalizeMessage(response.message, credentials);
  }

  async listThreadReplies(
    credentials: RocketChatCredentials,
    roomId: string,
    threadId: string,
    options: { count?: number; offset?: number } = {},
  ): Promise<RocketChatMessagePage> {
    const normalizedThreadId = threadId.trim();
    if (!normalizedThreadId || normalizedThreadId.length > 200) {
      throw new RocketChatError(
        "Thread ID must be between 1 and 200 characters.",
        400,
        "rocketchat_invalid_message",
      );
    }
    const count = Math.min(Math.max(Math.trunc(options.count ?? 50), 1), 100);
    const offset = Math.max(Math.trunc(options.offset ?? 0), 0);
    const response = await this.request<RcMessageHistoryResponse>({
      credentials,
      path: "/api/v1/chat.getThreadMessages",
      query: {
        count,
        offset,
        sort: JSON.stringify({ ts: 1, _id: 1 }),
        tmid: normalizedThreadId,
      },
    });
    const responseOffset = response.offset ?? offset;
    const rawCount = response.count ?? response.messages?.length ?? 0;
    const total = response.total ?? rawCount;
    const messages = (response.messages ?? [])
      .map((message) => normalizeMessage(message, credentials))
      .filter(
        (message) =>
          message.roomId === roomId && message.threadId === normalizedThreadId,
      )
      .sort(
        (left, right) =>
          left.sentAt.localeCompare(right.sentAt) || left.id.localeCompare(right.id),
      );
    return {
      count: rawCount,
      hasMore: responseOffset + rawCount < total,
      messages,
      offset: responseOffset,
      total,
    };
  }

  async isThreadFollowed(
    credentials: RocketChatCredentials,
    roomId: string,
    threadId: string,
  ): Promise<boolean> {
    // Do not use the endpoint's deprecated Mongo-style `query` parameter: it
    // is disabled by default in Rocket.Chat 7.x. Page the followed set instead.
    const count = 100;
    let offset = 0;
    while (true) {
      const response = await this.request<{
        count?: number;
        offset?: number;
        threads?: RcMessageShape[];
        total?: number;
      }>({
        credentials,
        path: "/api/v1/chat.getThreadsList",
        query: { count, offset, rid: roomId, type: "following" },
      });
      const threads = response.threads ?? [];
      if (
        threads.some(
          (message) => message._id === threadId && message.rid === roomId,
        )
      ) {
        return true;
      }
      const returnedCount = response.count ?? threads.length;
      const responseOffset = response.offset ?? offset;
      const total = response.total ?? responseOffset + returnedCount;
      const nextOffset = Math.max(offset, responseOffset) + returnedCount;
      if (returnedCount <= 0 || nextOffset >= total) {
        return false;
      }
      offset = nextOffset;
    }
  }

  async setThreadFollow(
    credentials: RocketChatCredentials,
    threadId: string,
    follow: boolean,
  ): Promise<void> {
    await this.request<{ success?: boolean }>({
      body: { mid: threadId },
      credentials,
      method: "POST",
      path: follow
        ? "/api/v1/chat.followMessage"
        : "/api/v1/chat.unfollowMessage",
    });
  }

  async uploadRoomMedia(
    credentials: RocketChatCredentials,
    roomId: string,
    file: File,
    options: { broadcast?: boolean; text?: string; threadId?: string } = {},
  ): Promise<RocketChatMessage> {
    const multipart = new FormData();
    multipart.set("file", file, sanitizeMessagingFilename(file.name));
    const staged = await this.request<{
      file?: { _id?: string; url?: string };
    }>({
      credentials,
      method: "POST",
      multipart,
      path: `/api/v1/rooms.media/${encodeURIComponent(roomId)}`,
      timeoutMs: MEDIA_UPLOAD_TIMEOUT_MS,
    });
    const fileId = staged.file?._id;
    if (!fileId) {
      throw new RocketChatError(
        "Rocket.Chat did not return the staged upload.",
        502,
        "rocketchat_invalid_response",
      );
    }

    const confirmed = await this.request<{ message?: RcMessageShape }>({
      body: {
        msg: options.text ?? "",
        ...(options.threadId
          ? {
              tmid: options.threadId,
              tshow: options.broadcast === true,
            }
          : {}),
      },
      credentials,
      method: "POST",
      path: `/api/v1/rooms.mediaConfirm/${encodeURIComponent(roomId)}/${encodeURIComponent(fileId)}`,
    });
    if (
      !confirmed.message?._id ||
      confirmed.message.rid !== roomId
    ) {
      throw new RocketChatError(
        "Rocket.Chat did not return the confirmed file message.",
        502,
        "rocketchat_invalid_response",
      );
    }
    return normalizeMessage(confirmed.message, credentials);
  }

  async downloadFile(
    credentials: RocketChatCredentials,
    fileId: string,
    filename: string,
    range?: string,
  ): Promise<Response> {
    const normalizedFileId = fileId.trim();
    if (!normalizedFileId || normalizedFileId.length > 200) {
      throw new RocketChatError(
        "Provide a valid file id.",
        400,
        "rocketchat_invalid_file",
      );
    }
    const url = endpointUrl(
      this.config.baseUrl,
      `/file-upload/${encodeURIComponent(normalizedFileId)}/${encodeURIComponent(
        sanitizeMessagingFilename(filename),
      )}`,
    );
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      this.config.requestTimeoutMs ?? DEFAULT_TIMEOUT_MS,
    );

    try {
      let currentUrl = url;
      let redirectCount = 0;
      let response: Response;
      while (true) {
        response = await this.fetchImpl(currentUrl, {
          headers: {
            Accept: "*/*",
            ...(currentUrl.origin === url.origin
              ? authHeaders(credentials)
              : {}),
            ...(range ? { Range: range } : {}),
          },
          redirect: "manual",
          signal: controller.signal,
        });
        if (response.status < 300 || response.status >= 400) break;

        const location = response.headers.get("location");
        await response.body?.cancel();
        if (!location) {
          throw new RocketChatError(
            "Rocket.Chat returned an invalid file redirect.",
            502,
            "rocketchat_invalid_response",
          );
        }
        if (redirectCount >= MAX_FILE_REDIRECTS) {
          throw new RocketChatError(
            "Rocket.Chat returned too many file redirects.",
            502,
            "rocketchat_invalid_response",
          );
        }
        const redirectUrl = new URL(location, currentUrl);
        if (
          !new Set(["http:", "https:"]).has(redirectUrl.protocol) ||
          redirectUrl.username ||
          redirectUrl.password
        ) {
          throw new RocketChatError(
            "Rocket.Chat returned an unsafe file redirect.",
            502,
            "rocketchat_invalid_response",
          );
        }
        // Follow every hop manually. Fetch only strips standard Authorization
        // headers when an automatic redirect changes origin; Rocket.Chat uses
        // custom X-Auth-Token/X-User-Id headers, so automatic following could
        // leak them after a same-origin redirect leads to object storage.
        currentUrl = redirectUrl;
        redirectCount += 1;
      }

      if (!response.ok && response.status !== 416) {
        throw new RocketChatError(
          response.status === 404
            ? "That file is no longer available."
            : `Rocket.Chat file request failed with HTTP ${response.status}.`,
          response.status === 401 || response.status === 403 || response.status === 404
            ? response.status
            : 502,
          response.status === 401
            ? "rocketchat_token_expired"
            : response.status === 404
              ? "rocketchat_not_found"
              : "rocketchat_request_failed",
        );
      }
      return response;
    } catch (error) {
      if (error instanceof RocketChatError) throw error;
      throw new RocketChatError(
        error instanceof Error && error.name === "AbortError"
          ? "Rocket.Chat did not respond before the file request timeout."
          : "Rocket.Chat file storage is unreachable.",
        503,
        "rocketchat_unreachable",
        { cause: error },
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  async sendMessage(
    credentials: RocketChatCredentials,
    roomId: string,
    text: string,
    options: { broadcast?: boolean; threadId?: string } = {},
  ): Promise<RocketChatMessage> {
    const response = await this.request<{ message?: RcMessageShape }>({
      body: {
        message: {
          msg: text,
          rid: roomId,
          ...(options.threadId
            ? {
                tmid: options.threadId,
                tshow: options.broadcast === true,
              }
            : {}),
        },
      },
      credentials,
      method: "POST",
      path: "/api/v1/chat.sendMessage",
    });
    if (!response.message?._id) {
      throw new RocketChatError(
        "Rocket.Chat did not return the sent message.",
        502,
        "rocketchat_invalid_response",
      );
    }
    return normalizeMessage(response.message, credentials);
  }

  async updateMessage(
    credentials: RocketChatCredentials,
    roomId: string,
    messageId: string,
    text: string,
  ): Promise<RocketChatMessage> {
    const response = await this.request<{ message?: RcMessageShape }>({
      body: { msgId: messageId, roomId, text },
      credentials,
      method: "POST",
      path: "/api/v1/chat.update",
    });
    if (
      !response.message?._id ||
      response.message._id !== messageId ||
      response.message.rid !== roomId
    ) {
      throw new RocketChatError(
        "Rocket.Chat did not return the updated message for this room.",
        502,
        "rocketchat_invalid_response",
      );
    }
    const message = normalizeMessage(response.message, credentials);
    return message.editedAt
      ? message
      : {
          ...message,
          // Rocket.Chat 7.4 normally sends editedAt. Retain its server-side
          // update timestamp as a compatibility fallback for partial responses.
          editedAt: normalizeDate(response.message._updatedAt),
        };
  }

  async deleteMessage(
    credentials: RocketChatCredentials,
    roomId: string,
    messageId: string,
  ): Promise<void> {
    await this.request<{ success?: boolean }>({
      body: { msgId: messageId, roomId },
      credentials,
      method: "POST",
      path: "/api/v1/chat.delete",
    });
  }

  async setReaction(
    credentials: RocketChatCredentials,
    messageId: string,
    reaction: `:${string}:`,
    shouldReact: boolean,
  ): Promise<void> {
    await this.request<{ success?: boolean }>({
      body: { messageId, reaction, shouldReact },
      credentials,
      method: "POST",
      path: "/api/v1/chat.react",
    });
  }

  async pinMessage(
    credentials: RocketChatCredentials,
    messageId: string,
  ): Promise<void> {
    await this.request<{ success?: boolean }>({
      body: { messageId },
      credentials,
      method: "POST",
      path: "/api/v1/chat.pinMessage",
    });
  }

  async unpinMessage(
    credentials: RocketChatCredentials,
    messageId: string,
  ): Promise<void> {
    await this.request<{ success?: boolean }>({
      body: { messageId },
      credentials,
      method: "POST",
      path: "/api/v1/chat.unPinMessage",
    });
  }

  async starMessage(
    credentials: RocketChatCredentials,
    messageId: string,
  ): Promise<void> {
    await this.request<{ success?: boolean }>({
      body: { messageId },
      credentials,
      method: "POST",
      path: "/api/v1/chat.starMessage",
    });
  }

  async unstarMessage(
    credentials: RocketChatCredentials,
    messageId: string,
  ): Promise<void> {
    await this.request<{ success?: boolean }>({
      body: { messageId },
      credentials,
      method: "POST",
      path: "/api/v1/chat.unStarMessage",
    });
  }

  async createChannel(
    credentials: RocketChatCredentials,
    name: string,
    members: string[] = [],
  ): Promise<RocketChatRoom> {
    const response = await this.request<{ channel?: RcRoomShape }>({
      body: { excludeSelf: false, members, name },
      credentials,
      method: "POST",
      path: "/api/v1/channels.create",
    });
    if (!response.channel?._id) {
      throw new RocketChatError(
        "Rocket.Chat did not return the created channel.",
        502,
        "rocketchat_invalid_response",
      );
    }
    return {
      actorRoles: ["owner"],
      description: response.channel.description ?? "",
      displayName: response.channel.fname ?? response.channel.name ?? name,
      id: response.channel._id,
      kind: "channel",
      lastMessageAt: null,
      lastMessageText: null,
      mentions: 0,
      name: response.channel.name ?? name,
      notificationPreference: defaultNotificationPreference(),
      peerHasAvatar: false,
    peerUserIds: [],
      peerUsernames: [],
      topic: response.channel.topic ?? "",
      unread: 0,
      unreadThreadIds: [],
    };
  }

  async createPrivateGroup(
    credentials: RocketChatCredentials,
    name: string,
    members: string[] = [],
  ): Promise<RocketChatRoom> {
    const response = await this.request<{ group?: RcRoomShape }>({
      body: { excludeSelf: false, members, name },
      credentials,
      method: "POST",
      path: "/api/v1/groups.create",
    });
    if (!response.group?._id) {
      throw new RocketChatError(
        "Rocket.Chat did not return the created private group.",
        502,
        "rocketchat_invalid_response",
      );
    }
    return {
      ...normalizeChannelRoom(response.group, name),
      actorRoles: ["owner"],
      kind: "private",
    };
  }

  async listPublicChannels(
    credentials: RocketChatCredentials,
    options: { count?: number; namePrefix?: string; offset?: number; query?: string } = {},
  ): Promise<RocketChatPublicChannelPage> {
    const count = Math.min(Math.max(options.count ?? 100, 1), 100);
    const offset = Math.max(options.offset ?? 0, 0);
    const search = options.query?.trim();
    const pattern = options.namePrefix
      ? `^${escapeRegex(options.namePrefix)}.*${escapeRegex(search ?? "")}`
      : search && escapeRegex(search);
    const response = await this.request<{
      channels?: RcRoomShape[];
      count?: number;
      offset?: number;
      total?: number;
    }>({
      credentials,
      path: "/api/v1/channels.list",
      query: {
        count,
        offset,
        ...(pattern
          ? {
              query: JSON.stringify({
                name: { $options: "i", $regex: pattern },
              }),
            }
          : {}),
        sort: JSON.stringify({ name: 1 }),
      },
    });
    const channels = (response.channels ?? []).flatMap((room) => {
      const id = room._id ?? room.rid;
      const name = room.name?.trim();
      if (!id || !name) return [];
      return [
        {
          displayName: room.fname?.trim() || name,
          id,
          memberCount: Math.max(0, room.usersCount ?? room.uids?.length ?? 0),
          name,
        } satisfies RocketChatPublicChannel,
      ];
    });

    return {
      channels,
      count: response.count ?? channels.length,
      offset: response.offset ?? offset,
      total: response.total ?? channels.length,
    };
  }

  async joinPublicChannel(
    credentials: RocketChatCredentials,
    roomId: string,
  ): Promise<RocketChatRoom> {
    const response = await this.request<{ channel?: RcRoomShape }>({
      body: { joinCode: "", roomId },
      credentials,
      method: "POST",
      path: "/api/v1/channels.join",
    });
    if (!response.channel) {
      throw new RocketChatError(
        "Rocket.Chat did not return the joined channel.",
        502,
        "rocketchat_invalid_response",
      );
    }
    return normalizeChannelRoom(response.channel);
  }

  async inviteUserToRoom(
    credentials: RocketChatCredentials,
    room: Pick<RocketChatRoom, "id" | "kind">,
    userId: string,
  ) {
    if (room.kind === "direct") {
      throw new RocketChatError(
        "Members cannot be added to a direct-message room.",
        400,
        "invalid_room_type",
      );
    }
    await this.request<{ success?: boolean }>({
      body: { roomId: room.id, userId },
      credentials,
      method: "POST",
      path: room.kind === "private" ? "/api/v1/groups.invite" : "/api/v1/channels.invite",
    });
  }

  async removeUserFromRoom(
    credentials: RocketChatCredentials,
    room: Pick<RocketChatRoom, "id" | "kind">,
    userId: string,
  ) {
    if (room.kind === "direct") {
      throw new RocketChatError(
        "Members cannot be removed from a direct-message room.",
        400,
        "invalid_room_type",
      );
    }
    await this.request<{ success?: boolean }>({
      body: { roomId: room.id, userId },
      credentials,
      method: "POST",
      path: room.kind === "private" ? "/api/v1/groups.kick" : "/api/v1/channels.kick",
    });
  }

  async updateRoomSettings(
    credentials: RocketChatCredentials,
    room: Pick<RocketChatRoom, "id" | "kind">,
    input: { description?: string; name?: string; topic?: string },
  ) {
    if (room.kind === "direct") {
      throw new RocketChatError(
        "Direct-message rooms do not have channel settings.",
        400,
        "invalid_room_type",
      );
    }
    const namespace = room.kind === "private" ? "groups" : "channels";
    const requests: Array<Promise<unknown>> = [];
    if (input.name !== undefined) {
      requests.push(
        this.request({
          body: { name: input.name, roomId: room.id },
          credentials,
          method: "POST",
          path: `/api/v1/${namespace}.rename`,
        }),
      );
    }
    if (input.topic !== undefined) {
      requests.push(
        this.request({
          body: { roomId: room.id, topic: input.topic },
          credentials,
          method: "POST",
          path: `/api/v1/${namespace}.setTopic`,
        }),
      );
    }
    if (input.description !== undefined) {
      requests.push(
        this.request({
          body: { description: input.description, roomId: room.id },
          credentials,
          method: "POST",
          path: `/api/v1/${namespace}.setDescription`,
        }),
      );
    }
    await Promise.all(requests);
  }

  async leaveRoom(
    credentials: RocketChatCredentials,
    room: Pick<RocketChatRoom, "id" | "kind">,
  ) {
    if (room.kind === "direct") {
      throw new RocketChatError(
        "Direct-message rooms cannot be left through channel settings.",
        400,
        "invalid_room_type",
      );
    }
    await this.request({
      body: { roomId: room.id },
      credentials,
      method: "POST",
      path:
        room.kind === "private"
          ? "/api/v1/groups.leave"
          : "/api/v1/channels.leave",
    });
  }

  async closeDirectMessage(
    credentials: RocketChatCredentials,
    roomId: string,
  ) {
    await this.request({
      body: { roomId },
      credentials,
      method: "POST",
      path: "/api/v1/dm.close",
    });
  }

  async clearRoomHistory(
    credentials: RocketChatCredentials,
    roomId: string,
  ) {
    await this.request({
      body: {
        excludePinned: false,
        ignoreDiscussion: false,
        ignoreThreads: false,
        inclusive: true,
        latest: new Date().toISOString(),
        limit: 0,
        oldest: new Date(0).toISOString(),
        roomId,
      },
      credentials,
      method: "POST",
      path: "/api/v1/rooms.cleanHistory",
    });
  }

  async listRoomMembers(
    credentials: RocketChatCredentials,
    room: Pick<RocketChatRoom, "id" | "kind">,
  ): Promise<MessagingRoomMemberDto[]> {
    const namespace =
      room.kind === "direct" ? "dm" : room.kind === "private" ? "groups" : "channels";
    const pageSize = 100;
    const loadMemberPage = (offset: number) =>
      this.request<{ members?: RcUserShape[]; total?: number }>({
        credentials,
        path: `/api/v1/${namespace}.members`,
        query: { count: pageSize, offset, roomId: room.id },
      });
    const [firstMembersResponse, rolesResponse] = await Promise.all([
      loadMemberPage(0),
      room.kind === "direct"
        ? Promise.resolve({ roles: [] as RcRoomRoleShape[] })
        : this.request<{ roles?: RcRoomRoleShape[] }>({
            credentials,
            path: `/api/v1/${namespace}.roles`,
            query: { roomId: room.id },
          }),
    ]);
    const memberPages = [firstMembersResponse.members ?? []];
    const total = firstMembersResponse.total ?? memberPages[0].length;
    for (let offset = pageSize; offset < total; offset += pageSize) {
      const page = await loadMemberPage(offset);
      memberPages.push(page.members ?? []);
    }
    const rolesByUserId = new Map<string, string[]>(
      (rolesResponse.roles ?? []).flatMap((entry) =>
        entry.u?._id ? [[entry.u._id, [...new Set(entry.roles ?? [])]]] : [],
      ),
    );
    const rolesByUsername = new Map<string, string[]>(
      (rolesResponse.roles ?? []).flatMap((entry) =>
        entry.u?.username
          ? [[entry.u.username, [...new Set(entry.roles ?? [])]]]
          : [],
      ),
    );
    return memberPages
      .flat()
      .map((member) => ({
        id: member._id,
        name: member.name ?? member.username ?? "Unknown user",
        // Rocket.Chat knows nothing about portal ids; the service layer fills this in.
        portalUserId: null,
        presence: presenceStatus(member.status),
        roles:
          rolesByUserId.get(member._id) ??
          rolesByUsername.get(member.username ?? "") ??
          [],
        statusText: member.statusText?.trim() ?? "",
        username: member.username ?? member._id,
      }))
      .sort(
        (left, right) =>
          Number(right.roles.includes("owner")) - Number(left.roles.includes("owner")) ||
          left.name.localeCompare(right.name),
      );
  }

  async saveRoomNotification(
    credentials: RocketChatCredentials,
    roomId: string,
    level: MessagingNotificationLevel,
  ): Promise<MessagingNotificationPreferenceDto> {
    const disabled = level === "nothing";
    await this.request({
      // Only the preferences we surface: desktop/mobile/email accept
      // default|all|mentions|nothing. audioNotifications and unreadAlert use
      // DIFFERENT enums in Rocket.Chat 7.4 (e.g. "none"), and one invalid field
      // makes rooms.saveNotification fail AFTER applying the earlier ones.
      body: {
        notifications: {
          desktopNotifications: level,
          disableNotifications: disabled ? "1" : "0",
          emailNotifications: level,
          mobilePushNotifications: level,
        },
        roomId,
      },
      credentials,
      method: "POST",
      path: "/api/v1/rooms.saveNotification",
    });
    return {
      desktopNotifications: level,
      disableNotifications: disabled,
      emailNotifications: level,
      level,
      mobilePushNotifications: level,
      muteGroupMentions: false,
    };
  }

  async setUserStatus(
    credentials: RocketChatCredentials,
    status: RocketChatPresence["status"],
    statusText: string,
  ) {
    await this.request({
      body: { message: statusText, status },
      credentials,
      method: "POST",
      path: "/api/v1/users.setStatus",
    });
  }

  async markRoomRead(credentials: RocketChatCredentials, roomId: string) {
    await this.request<{ success?: boolean }>({
      body: { rid: roomId },
      credentials,
      method: "POST",
      path: "/api/v1/subscriptions.read",
    });
  }

  async searchMessages(
    credentials: RocketChatCredentials,
    rooms: readonly RocketChatRoom[],
    query: string,
    limit = 20,
    /**
     * Keeps only some matches. Applied before the limit, with a deeper fetch
     * per room, so filtering cannot empty a page that had matches further down.
     */
    keep?: (message: RocketChatMessage) => boolean,
  ) {
    const safeLimit = Math.min(Math.max(limit, 1), 50);
    const perRoomCount = keep ? Math.min(safeLimit * 4, 100) : safeLimit;
    const selectedRooms = rooms.slice(0, MAX_SEARCH_ROOMS);
    const batches = await mapWithConcurrency(
      selectedRooms,
      SEARCH_CONCURRENCY,
      async (room) => {
        const response = await this.request<{
          messages?: RcMessageShape[] | { docs?: RcMessageShape[] };
        }>({
          credentials,
          path: "/api/v1/chat.search",
          query: {
            count: perRoomCount,
            roomId: room.id,
            searchText: query,
          },
        });
        const source = Array.isArray(response.messages)
          ? response.messages
          : response.messages?.docs ?? [];
        return source.map((message) => ({
          message: normalizeMessage(message, credentials),
          room,
        }));
      },
    );
    return batches
      .flat()
      .filter(({ message }) => !keep || keep(message))
      .sort((left, right) => right.message.sentAt.localeCompare(left.message.sentAt))
      .slice(0, safeLimit);
  }

  async getPresence(
    credentials: RocketChatCredentials,
    userIds: readonly string[],
  ): Promise<RocketChatPresence[]> {
    const ids = [...new Set(userIds.filter(Boolean))];
    if (!ids.length) return [];
    const chunks: string[][] = [];
    for (let index = 0; index < ids.length; index += 50) {
      chunks.push(ids.slice(index, index + 50));
    }
    const results = await Promise.all(
      chunks.map(async (chunk) => {
        const response = await this.request<{ users?: RcUserShape[] }>({
          credentials,
          path: "/api/v1/users.presence",
          query: { ids: chunk.join(",") },
        });
        return (response.users ?? []).map((user) => ({
          name: user.name ?? user.username ?? "Unknown user",
          status: presenceStatus(user.status),
          statusText: user.statusText?.trim() ?? "",
          userId: user._id,
          username: user.username ?? "unknown",
        }));
      }),
    );
    return results.flat();
  }

  sendRoomUserActivity(
    credentials: RocketChatCredentials,
    roomId: string,
    typing: boolean,
    displayName: string,
  ) {
    const username = credentials.username?.trim();
    if (!username) {
      return Promise.reject(
        new RocketChatError(
          "Rocket.Chat username is required for typing activity.",
          502,
          "rocketchat_invalid_response",
        ),
      );
    }
    const websocketUrl = endpointUrl(this.config.baseUrl, "/websocket");
    websocketUrl.protocol = websocketUrl.protocol === "https:" ? "wss:" : "ws:";

    return new Promise<void>((resolve, reject) => {
      const socket = new WebSocket(websocketUrl);
      const loginId = randomUUID();
      const methodId = randomUUID();
      let settled = false;
      const timeout = setTimeout(
        () =>
          fail(
            new RocketChatError(
              "Rocket.Chat Realtime did not accept typing activity before the request timeout.",
              503,
              "rocketchat_unreachable",
            ),
          ),
        this.config.requestTimeoutMs ?? DEFAULT_TIMEOUT_MS,
      );
      const send = (payload: unknown) => socket.send(JSON.stringify(payload));
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        resolve();
        socket.close();
      };
      function fail(error: RocketChatError) {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        reject(error);
        socket.close();
      }

      socket.on("open", () => send({ msg: "connect", version: "1", support: ["1"] }));
      socket.on("message", (raw: RawData) => {
        try {
          const event = JSON.parse(raw.toString()) as Record<string, unknown>;
          if (event.msg === "ping") {
            send({ id: event.id, msg: "pong" });
            return;
          }
          if (event.msg === "connected") {
            send({
              id: loginId,
              method: "login",
              msg: "method",
              params: [{ resume: credentials.authToken }],
            });
            return;
          }
          if (event.msg === "result" && event.id === loginId) {
            if (event.error) {
              fail(
                new RocketChatError(
                  "Rocket.Chat Realtime login failed.",
                  401,
                  "rocketchat_token_expired",
                ),
              );
              return;
            }
            send({
              id: methodId,
              method: "stream-notify-room",
              msg: "method",
              params: [
                `${roomId}/user-activity`,
                username,
                typing ? ["user-typing"] : [],
                { name: displayName },
              ],
            });
            return;
          }
          if (event.msg === "result" && event.id === methodId) {
            if (event.error) {
              fail(
                new RocketChatError(
                  "Rocket.Chat rejected typing activity.",
                  403,
                  "rocketchat_request_failed",
                ),
              );
              return;
            }
            finish();
          }
        } catch (error) {
          fail(
            new RocketChatError(
              "Rocket.Chat sent an invalid Realtime response.",
              502,
              "rocketchat_invalid_response",
              { cause: error },
            ),
          );
        }
      });
      socket.on("error", (error) =>
        fail(
          new RocketChatError(
            "Rocket.Chat Realtime is unreachable.",
            503,
            "rocketchat_unreachable",
            { cause: error },
          ),
        ),
      );
      socket.on("close", () => {
        if (!settled) {
          fail(
            new RocketChatError(
              "Rocket.Chat Realtime closed before typing activity was accepted.",
              503,
              "rocketchat_unreachable",
            ),
          );
        }
      });
    });
  }

  subscribeToRoomEvents(
    credentials: RocketChatCredentials,
    roomId: string,
    onEvent: (event: MessagingRoomEventDto) => void,
    onError: (error: RocketChatError) => void = () => undefined,
  ): RocketChatRealtimeSubscription {
    const websocketUrl = endpointUrl(this.config.baseUrl, "/websocket");
    websocketUrl.protocol = websocketUrl.protocol === "https:" ? "wss:" : "ws:";
    const socket = new WebSocket(websocketUrl);
    const loginId = randomUUID();
    const messageSubscriptionId = randomUUID();
    const activitySubscriptionId = randomUUID();
    const deleteSubscriptionId = randomUUID();
    const readySubscriptions = new Set<string>();
    let readySettled = false;
    let failureReported = false;
    let closedByClient = false;
    let resolveReady!: () => void;
    let rejectReady!: (error: Error) => void;
    const ready = new Promise<void>((resolve, reject) => {
      resolveReady = resolve;
      rejectReady = reject;
    });
    const connectionTimeout = setTimeout(() => {
      reportFailure(
        new RocketChatError(
          "Rocket.Chat Realtime did not become ready before the request timeout.",
          503,
          "rocketchat_unreachable",
        ),
      );
      socket.close();
    }, this.config.requestTimeoutMs ?? DEFAULT_TIMEOUT_MS);

    function reportFailure(error: RocketChatError) {
      clearTimeout(connectionTimeout);
      if (!readySettled) {
        readySettled = true;
        rejectReady(error);
      }
      if (failureReported) return;
      failureReported = true;
      onError(error);
    }
    const send = (payload: unknown) => socket.send(JSON.stringify(payload));
    socket.on("open", () => send({ msg: "connect", version: "1", support: ["1"] }));
    socket.on("message", (raw: RawData) => {
      try {
        const event = JSON.parse(raw.toString()) as Record<string, unknown>;
        if (event.msg === "ping") {
          send({ id: event.id, msg: "pong" });
          return;
        }
        if (event.msg === "connected") {
          send({
            id: loginId,
            method: "login",
            msg: "method",
            params: [{ resume: credentials.authToken }],
          });
          return;
        }
        if (event.msg === "result" && event.id === loginId) {
          if (event.error) {
            reportFailure(new RocketChatError("Rocket.Chat Realtime login failed.", 401, "rocketchat_token_expired"));
            return;
          }
          send({
            id: messageSubscriptionId,
            msg: "sub",
            name: "stream-room-messages",
            params: [roomId, false],
          });
          send({
            id: activitySubscriptionId,
            msg: "sub",
            name: "stream-notify-room",
            params: [`${roomId}/user-activity`, false],
          });
          // Deletions arrive here, not on stream-room-messages, so other
          // viewers kept seeing a deleted message until they reloaded.
          send({
            id: deleteSubscriptionId,
            msg: "sub",
            name: "stream-notify-room",
            params: [`${roomId}/deleteMessage`, false],
          });
          return;
        }
        if (event.msg === "ready" && Array.isArray(event.subs)) {
          for (const id of event.subs) {
            if (id === messageSubscriptionId || id === activitySubscriptionId || id === deleteSubscriptionId) {
              readySubscriptions.add(id);
            }
          }
          if (readySubscriptions.size === 3 && !readySettled) {
            clearTimeout(connectionTimeout);
            readySettled = true;
            resolveReady();
          }
          return;
        }
        if (event.msg === "changed" && event.collection === "stream-room-messages") {
          const fields = event.fields as { args?: RcMessageShape[] } | undefined;
          const message = fields?.args?.[0];
          if (message?._id && message.rid === roomId) {
            onEvent(normalizeRealtimeEvent(message, credentials));
          }
          return;
        }
        if (event.msg === "changed" && event.collection === "stream-notify-room") {
          const fields = event.fields as
            | { args?: unknown[]; eventName?: string }
            | undefined;
          if (fields?.eventName === `${roomId}/deleteMessage`) {
            const deleted = fields.args?.[0] as { _id?: unknown } | undefined;
            if (typeof deleted?._id === "string" && deleted._id) {
              onEvent({ deletedAt: null, messageId: deleted._id, roomId, type: "message.deleted" });
            }
            return;
          }
          if (fields?.eventName !== `${roomId}/user-activity`) return;
          const username =
            typeof fields.args?.[0] === "string" ? fields.args[0].trim() : "";
          if (!username) return;
          const activities = Array.isArray(fields.args?.[1])
            ? fields.args[1]
            : [];
          const metadata =
            fields.args?.[2] && typeof fields.args[2] === "object"
              ? (fields.args[2] as { name?: unknown })
              : undefined;
          onEvent({
            roomId,
            type: activities.includes("user-typing")
              ? "typing.started"
              : "typing.stopped",
            user: {
              name:
                typeof metadata?.name === "string" && metadata.name.trim()
                  ? metadata.name.trim()
                  : username,
              username,
            },
          });
        }
      } catch (error) {
        reportFailure(
          new RocketChatError(
            "Rocket.Chat sent an invalid Realtime event.",
            502,
            "rocketchat_invalid_response",
            { cause: error },
          ),
        );
      }
    });
    socket.on("error", (error) => {
      reportFailure(
        new RocketChatError(
          "Rocket.Chat Realtime is unreachable.",
          503,
          "rocketchat_unreachable",
          { cause: error },
        ),
      );
    });
    socket.on("close", () => {
      if (closedByClient) return;
      reportFailure(
        new RocketChatError(
          readySettled
            ? "Rocket.Chat Realtime disconnected."
            : "Rocket.Chat Realtime closed before it was ready.",
          503,
          "rocketchat_unreachable",
        ),
      );
    });

    return {
      close: () => {
        closedByClient = true;
        clearTimeout(connectionTimeout);
        socket.close();
      },
      ready,
    };
  }

  private normalizeUser(user: RcUserShape): RocketChatUser {
    return {
      email: user.emails?.[0]?.address ?? null,
      id: user._id,
      name: user.name ?? user.username ?? "Unknown user",
      status: presenceStatus(user.status),
      username: user.username ?? user._id,
    };
  }
}

export function createConfiguredRocketChatClient(
  env: Record<string, string | undefined> = process.env,
  fetchImpl: FetchLike = fetch,
) {
  const config = readRocketChatConfig(env);
  return config ? new RocketChatClient(config, fetchImpl) : null;
}
