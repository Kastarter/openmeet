import "server-only";
import {
  providerRoomName,
  providerRoomPrefix,
  requireWorkspaceChannel,
  workspaceDirectory,
  workspaceRooms,
} from "@/lib/messaging/workspace-rooms";
import { activeMembership } from "@/lib/workspaces/membership";
import { isDevLoginEnabled, isEmailOtpEnabled, isMultiTenant } from "@/lib/identity-config";

import type { CurrentUser } from "@/lib/auth";
import { MEETING_AGENT_DISPLAY_NAME, MEETING_AGENT_USERNAME } from "@/lib/meeting-agent/trigger";
import { GUEST_EMAIL_SUFFIX } from "@/lib/guest-identity";
import { after } from "next/server";
import { generateAiThreadTitle } from "@/lib/messaging/ai-thread-title";
import type {
  MessagingAiAssistantDto,
  MessagingAiConversationDto,
  MessagingConversationListDto,
  MessagingMeetingInfoDto,
  MessagingMentionHistoryListDto,
  MessagingMessageDto,
  MessagingMentionSuggestionDto,
  MessagingNotificationLevel,
  MessagingRoomFilesPageDto,
  MessagingRoomFileType,
  MessagingRoomKind,
  MessagingRoomPriorityDto,
  MessagingSharedLinkDto,
  MessagingUserProfileDto,
} from "@/lib/messaging/contracts";
import type { MessagingAiRoomHistory } from "@/lib/messaging/ai";
import { normalizeMessagingAiConversationText } from "@/lib/messaging/ai-conversation";
import {
  adoptAiConversation,
  archiveAiConversationForUser,
  assertAiConversationCapacity,
  buildAiConversationIndex,
  countActiveAiConversations,
  DEFAULT_AI_CONVERSATION_TITLE,
  deriveAiConversationTitle,
  generateAiRoomName,
  getAiConversationByRoomName,
  LEGACY_AI_ROOM_NAME_PREFIX,
  listAiConversationsForUser,
  normalizeAiConversationTitle,
  reconcileAiConversation,
  registerAiConversation,
  renameAiConversationForUser,
  requireAiConversationForUser,
  type AiConversationIndex,
  type AiConversationRecord,
} from "@/lib/messaging/ai-conversations";
import {
  attachAiTurnArtifactsSafely,
  listAiChatAttachments,
} from "@/lib/messaging/ai-attachments";
import {
  confirmAiProposal,
  discardAiProposal,
  listAiProposalsForConversation,
  requireAiProposalForUser,
} from "@/lib/messaging/ai-proposals";
import {
  loadAssistantWorkspaceContext,
  recordAiTurnSafely,
} from "@/lib/messaging/ai-memory";
import {
  MessagingError,
  messagingForbidden,
  messagingNotFound,
  messagingUnavailable,
} from "@/lib/messaging/errors";
import {
  messagingFileKind,
  messagingFileProxyId,
  messagingFileProxyReference,
  sanitizeMessagingFilename,
} from "@/lib/messaging/files";
import { validateMessagingUpload } from "@/lib/messaging/upload-validation";
import {
  ensureMessagingIdentity,
  getMessagingRocketChatClient,
  getMessagingAdminCredentials,
  getMessagingUserSession,
  invalidateMessagingAdminCredentials,
  invalidateMessagingUserCredentials,
  type MessagingIdentityUser,
} from "@/lib/messaging/identity";
import {
  getRocketChatConfigurationState,
  RocketChatError,
  type RocketChatMessage,
  type RocketChatMessagePage,
  type RocketChatPresence,
  type RocketChatRoom,
} from "@/lib/messaging/rocketchat";
import { messagePermalinkPath } from "@/lib/messaging/permalink";
import {
  extractMentionUsernames,
  isRoomNotificationSuppressed,
  notificationDedupeKey,
} from "@/lib/notifications/contracts.mjs";
import { createMentionNotifications } from "@/lib/notifications/service";
import { pushNotificationsBestEffort } from "@/lib/push/service";
import { prisma } from "@/lib/prisma";
import {
  displayMentionText,
  withSystemEventNames,
  withSystemMessageNames,
  withSystemPreviewNames,
} from "@/lib/messaging/system-names";

export type MessagingActor = MessagingIdentityUser;

export interface MessagingRoom extends Omit<RocketChatRoom, "kind"> {
  aiAssistant: MessagingAiAssistantDto | null;
  aiConversation: MessagingAiConversationDto | null;
  groupName: string;
  kind: MessagingRoomKind;
  presence: RocketChatPresence["status"] | null;
  priority: MessagingRoomPriorityDto;
}

const DEFAULT_MESSAGING_ROOM_PRIORITY: MessagingRoomPriorityDto = Object.freeze({
  favorited: false,
  markedUnread: false,
  pinned: false,
});

const MESSAGING_CONVERSATION_LIST_NAME_MAX_LENGTH = 80;
const MESSAGING_AI_ROOM_NAME_PREFIX = "openmeet-ai-";
const MESSAGING_AI_ASSISTANT: MessagingAiAssistantDto = Object.freeze({
  avatarUrl: "",
  id: "openmeet-ai",
  name: "OpenMeet AI",
  username: "openmeet-ai",
});
const MESSAGING_URL_PATTERN = /\bhttps?:\/\/[^\s<>"'`()[\]{}]+/giu;
const messagingAiTurnQueues = new Map<string, Promise<void>>();

type MessagingRoomPreferenceFields = {
  favorited: boolean;
  markedUnreadAt: Date | null;
  pinned: boolean;
  roomId: string;
};

function defaultMessagingRoomPriority(): MessagingRoomPriorityDto {
  return { ...DEFAULT_MESSAGING_ROOM_PRIORITY };
}

function mapMessagingRoomPriority(
  preference?: Pick<
    MessagingRoomPreferenceFields,
    "favorited" | "markedUnreadAt" | "pinned"
  > | null,
): MessagingRoomPriorityDto {
  return {
    favorited: preference?.favorited ?? false,
    markedUnread: Boolean(preference?.markedUnreadAt),
    pinned: preference?.pinned ?? false,
  };
}

function mapMessagingConversationList(list: {
  id: string;
  memberships: Array<{ roomId: string }>;
  name: string;
}): MessagingConversationListDto {
  return {
    id: list.id,
    name: list.name,
    roomIds: list.memberships.map((membership) => membership.roomId),
  };
}

function normalizeMessagingConversationListId(listId: string) {
  const normalized = listId.trim();
  if (!normalized || normalized.length > 200) {
    throw new MessagingError(
      "A valid conversation list id is required.",
      400,
      "invalid_conversation_list_id",
    );
  }
  return normalized;
}

function normalizeMessagingConversationListName(name: string) {
  const normalized = name.normalize("NFKC").trim();
  if (!normalized || normalized.length > MESSAGING_CONVERSATION_LIST_NAME_MAX_LENGTH) {
    throw new MessagingError(
      `Conversation list names must be between 1 and ${MESSAGING_CONVERSATION_LIST_NAME_MAX_LENGTH} characters.`,
      400,
      "invalid_conversation_list_name",
    );
  }
  return normalized;
}

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

async function messagingRoomPriorityById(
  actor: MessagingActor,
  roomIds: string[],
): Promise<Map<string, MessagingRoomPriorityDto>> {
  const uniqueRoomIds = [...new Set(roomIds)];
  if (uniqueRoomIds.length === 0) {
    return new Map();
  }

  const preferences = await prisma.messagingRoomPreference.findMany({
    where: {
      roomId: { in: uniqueRoomIds },
      organizationId: actor.organizationId,
      userId: actor.id,
    },
    select: {
      favorited: true,
      markedUnreadAt: true,
      pinned: true,
      roomId: true,
    },
  });

  return new Map(
    preferences.map((preference) => [
      preference.roomId,
      mapMessagingRoomPriority(preference),
    ]),
  );
}

async function messagingRoomPriorityForRoom(
  actor: MessagingActor,
  roomId: string,
): Promise<MessagingRoomPriorityDto> {
  return (
    (await messagingRoomPriorityById(actor, [roomId])).get(roomId) ??
    defaultMessagingRoomPriority()
  );
}

export interface MessagingDestination {
  displayName: string;
  kind: "channel" | "direct" | "private";
  requiresDmConsent: boolean;
  roomId: string | null;
  targetUserId: string | null;
}

function isTokenExpired(error: unknown) {
  return error instanceof RocketChatError && error.code === "rocketchat_token_expired";
}

function toMessagingError(error: unknown): never {
  if (error instanceof MessagingError) throw error;
  if (error instanceof RocketChatError) {
    if (error.code === "rocketchat_rate_limited") {
      // Rocket.Chat's text ("Error, too many requests... [error-too-many-requests]")
      // is not for people.
      console.error("[messaging] Rocket.Chat rate limited a request", error.message);
      throw new MessagingError(
        "Chat is busy right now. Try again in a few seconds.",
        429,
        error.code,
        { cause: error },
      );
    }
    // Rocket.Chat's own rejection text ("Not authorized [error-not-authorized]")
    // means nothing to people; log it and show a plain message instead.
    if (error.code === "rocketchat_request_failed" && /\[error-[a-z0-9-]+\]\s*$/iu.test(error.message)) {
      console.error("[messaging] Rocket.Chat rejected a request", error.message);
      throw new MessagingError(
        "Chat could not complete that right now. Try again in a moment.",
        error.status,
        error.code,
        { cause: error },
      );
    }
    throw new MessagingError(error.message, error.status, error.code, { cause: error });
  }
  throw error;
}

async function requireVerifiedIdentity(actor: MessagingActor) {
  if (!isMultiTenant() && process.env.OPENMEET_MESSAGING_PILOT === "1") return;
  const providers = ["microsoft"];
  if (isEmailOtpEnabled()) providers.push("email-otp");
  if (isDevLoginEnabled()) providers.push("dev");
  const verified = await prisma.externalIdentity.findFirst({
    select: { id: true },
    where: { userId: actor.id, provider: { in: providers } },
  });
  if (!verified) throw messagingForbidden("Sign in with a verified account to use team messaging.");
}

async function requireOrganization(actor: MessagingActor) {
  const membership = await activeMembership(actor);
  if (!membership) {
    throw messagingForbidden("Team messaging requires an active organization membership.");
  }
  await requireVerifiedIdentity(actor);
  return membership.organizationId;
}

async function runAsMessagingUser<T>(
  actor: MessagingActor,
  action: (
    context: Awaited<ReturnType<typeof getMessagingUserSession>>,
    organizationId: string,
  ) => Promise<T>,
) {
  const organizationId = await requireOrganization(actor);
  try {
    const context = await getMessagingUserSession(actor);
    try {
      return await action(context, organizationId);
    } catch (error) {
      if (!isTokenExpired(error)) throw error;
      invalidateMessagingUserCredentials(context.identity.rcUserId);
      // The expired token may be the shared admin session an action used.
      invalidateMessagingAdminCredentials();
      return action(await getMessagingUserSession(actor, true), organizationId);
    }
  } catch (error) {
    return toMessagingError(error);
  }
}

function roomPresence(
  room: RocketChatRoom,
  presenceById: Map<string, RocketChatPresence["status"]>,
): RocketChatPresence["status"] | null {
  if (room.kind !== "direct") return null;
  const statuses = room.peerUserIds.map((id) => presenceById.get(id) ?? "offline");
  if (statuses.includes("online")) return "online";
  if (statuses.includes("busy")) return "busy";
  if (statuses.includes("away")) return "away";
  return "offline";
}

function legacyMessagingAiRoomName(userId: string) {
  return `${MESSAGING_AI_ROOM_NAME_PREFIX}${userId}`;
}

/**
 * Keep a room's user-message/history/reply sequence atomic within this server
 * process. The stable room name is available before the room is first created,
 * so it also protects simultaneous first sends from the same user.
 */
export async function serializeMessagingAiRoomTurn<T>(
  roomKey: string,
  action: () => Promise<T>,
): Promise<T> {
  const previous = messagingAiTurnQueues.get(roomKey) ?? Promise.resolve();
  const result = previous.catch(() => undefined).then(action);
  const completion = result.then(
    () => undefined,
    () => undefined,
  );
  messagingAiTurnQueues.set(roomKey, completion);

  try {
    return await result;
  } finally {
    if (messagingAiTurnQueues.get(roomKey) === completion) {
      messagingAiTurnQueues.delete(roomKey);
    }
  }
}

/**
 * Ownership of an AI room is resolved through Postgres rather than by parsing
 * the room name. A user can create private groups, so a name-shaped check would
 * let them mint a room the portal treats as an assistant thread.
 */
function isMessagingAiRoom(index: AiConversationIndex, room: RocketChatRoom) {
  return room.kind === "private" && index.byRoomName.has(room.name);
}

async function aiConversationForRoom(actor: MessagingActor, room: RocketChatRoom) {
  if (room.kind !== "private") return null;
  return getAiConversationByRoomName(actor, room.name);
}

function mapMessagingRoom(
  room: RocketChatRoom,
  {
    aiAssistant = null,
    aiConversation = null,
    displayName,
    groupName = "",
    kind = room.kind,
    presence = null,
    priority = defaultMessagingRoomPriority(),
  }: {
    aiAssistant?: MessagingAiAssistantDto | null;
    aiConversation?: AiConversationRecord | null;
    displayName?: string;
    groupName?: string;
    kind?: MessagingRoomKind;
    presence?: RocketChatPresence["status"] | null;
    priority?: MessagingRoomPriorityDto;
  } = {},
): MessagingRoom {
  // The raw system event only feeds the preview text; it is not part of the DTO.
  const dto: RocketChatRoom = { ...room };
  delete dto.lastMessageSystem;
  return {
    ...dto,
    aiAssistant,
    aiConversation: aiConversation ? mapAiConversationDto(aiConversation) : null,
    displayName: displayName ?? room.displayName,
    groupName,
    kind,
    presence,
    priority,
  };
}

function mapAiConversationDto(
  conversation: AiConversationRecord,
): MessagingAiConversationDto {
  return {
    archived: Boolean(conversation.archivedAt),
    createdAt: conversation.createdAt.toISOString(),
    id: conversation.id,
    lastMessageAt: conversation.lastMessageAt?.toISOString() ?? null,
    roomId: conversation.rcRoomId,
    title: conversation.title,
    titleSetByUser: conversation.titleSetByUser,
  };
}

const AI_STREAM_EDIT_MS = 450;
const AI_STREAM_PLACEHOLDER = "_Thinking…_";

/**
 * Streams an OpenMeet AI reply into the thread: the first text posts the
 * message, later text edits it (at most about two writes a second), and the
 * finished reply is the last edit. Nothing is posted until text exists, so a
 * failed turn leaves no message unless one was already streaming.
 */
function streamAiReply(
  client: Awaited<ReturnType<typeof getMessagingUserSession>>["client"],
  credentials: Awaited<
    ReturnType<Awaited<ReturnType<typeof getMessagingUserSession>>["client"]["authenticateAdmin"]>
  >,
  roomId: string,
) {
  let messageId: string | null = null;
  let latest = "";
  let shown = "";
  let timer: ReturnType<typeof setTimeout> | null = null;
  let chain: Promise<unknown> = Promise.resolve();

  const flush = () => {
    timer = null;
    const text = latest.trim() ? latest : AI_STREAM_PLACEHOLDER;
    if (text === shown || (!messageId && !latest.trim())) return;
    shown = text;
    chain = chain
      .then(async () => {
        if (messageId) await client.updateMessage(credentials, roomId, messageId, text);
        else messageId = (await client.sendMessage(credentials, roomId, text)).id;
      })
      .catch((error) => console.warn("[messaging] AI reply stream write failed", error));
  };

  return {
    async discard() {
      if (timer) clearTimeout(timer);
      timer = null;
      latest = "";
      await chain;
      if (messageId) {
        await client.deleteMessage(credentials, roomId, messageId).catch(() => undefined);
      }
    },
    async finish(text: string) {
      if (timer) clearTimeout(timer);
      timer = null;
      await chain;
      return messageId
        ? client.updateMessage(credentials, roomId, messageId, text)
        : client.sendMessage(credentials, roomId, text);
    },
    /** The reply text streamed so far. */
    text() {
      return latest;
    },
    write(text: string) {
      latest = text;
      if (!messageId && !shown && text.trim()) flush();
      else if (!timer) timer = setTimeout(flush, AI_STREAM_EDIT_MS);
    },
  };
}

function mapMessagingAiMessage(
  message: MessagingMessageDto,
  assistantUserId: string,
): MessagingMessageDto {
  if (message.sender.id !== assistantUserId) return { ...message, ai: null };
  return {
    ...message,
    ai: { assistantId: MESSAGING_AI_ASSISTANT.id, status: "complete" },
    // Replies stream by editing one message; that is not a person's edit.
    editedAt: null,
    sender: {
      id: MESSAGING_AI_ASSISTANT.id,
      name: MESSAGING_AI_ASSISTANT.name,
      username: MESSAGING_AI_ASSISTANT.username,
    },
  };
}

function normalizeMessagingUrl(value: string) {
  const normalized = value.replace(/[.,;:!?]+$/u, "");
  try {
    const url = new URL(normalized);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function extractMessagingUrls(message: MessagingMessageDto) {
  const urls = new Set<string>();
  for (const preview of message.urls) {
    const normalized = normalizeMessagingUrl(preview.url);
    if (normalized) urls.add(normalized);
  }
  for (const match of message.text.matchAll(MESSAGING_URL_PATTERN)) {
    const normalized = normalizeMessagingUrl(match[0]);
    if (normalized) urls.add(normalized);
  }
  return [...urls];
}

function normalizeMessagingListOptions(
  options: { limit?: number; offset?: number } = {},
) {
  const limit = options.limit ?? 50;
  const offset = options.offset ?? 0;
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new MessagingError("limit must be an integer between 1 and 100.", 400, "invalid_limit");
  }
  if (!Number.isInteger(offset) || offset < 0 || offset > 10_000) {
    throw new MessagingError(
      "offset must be an integer between 0 and 10,000.",
      400,
      "invalid_offset",
    );
  }
  return { limit, offset };
}

async function roomsForContext(
  context: Awaited<ReturnType<typeof getMessagingUserSession>>,
) {
  const rooms = await context.client.listRooms(context.credentials, context.identity.rcUsername);
  return workspaceRooms(context.identity.organizationId, rooms);
}

function isDuplicateRoomNameError(error: unknown) {
  return (
    error instanceof Error &&
    /duplicate-channel-name|already exists|exists \[error-duplicate/i.test(
      `${error.message} ${(error as { code?: unknown }).code ?? ""}`,
    )
  );
}

/**
 * Creates the private AI room, or adopts it when a concurrent request (two
 * tabs, React dev double mount) created it first: Rocket.Chat answers
 * `error-duplicate-channel-name` and the room is already there to reuse.
 */
async function createAiConversationRoom(
  context: Awaited<ReturnType<typeof getMessagingUserSession>>,
  roomName: string,
) {
  try {
    return await context.client.createPrivateGroup(context.credentials, roomName, [
      context.client.config.adminUsername,
    ]);
  } catch (error) {
    if (!isDuplicateRoomNameError(error)) {
      throw error;
    }

    const existing = (await roomsForContext(context)).find(
      (room) => room.kind === "private" && room.name === roomName,
    );
    if (!existing) {
      throw error;
    }
    return existing;
  }
}

// One reconcile per user at a time in this process. Overlapping calls (the
// chat page and the room list load together on first visit) otherwise race:
// both see "no thread yet" and create two rooms, or both re-provision one.
const aiConversationReconciles = new Map<
  string,
  Promise<{ index: AiConversationIndex; rooms: RocketChatRoom[] }>
>();

/**
 * Reconciles the user's Postgres threads with the Rocket.Chat rooms actually
 * joined, and guarantees at least one thread exists.
 *
 * The pre-existing `openmeet-ai-<userId>` room is adopted as an ordinary thread
 * rather than migrated, so upgrading does not rename or orphan anyone's chat
 * history.
 */
async function ensureAiConversationRooms(
  actor: MessagingActor,
  context: Awaited<ReturnType<typeof getMessagingUserSession>>,
  organizationId: string,
  rooms?: readonly RocketChatRoom[],
): Promise<{ index: AiConversationIndex; rooms: RocketChatRoom[] }> {
  const reconcileKey = JSON.stringify([actor.organizationId, actor.id]);
  const inFlight = aiConversationReconciles.get(reconcileKey);
  if (inFlight) {
    // The running reconcile's room list is at least as fresh as ours.
    return inFlight.catch(() =>
      reconcileAiConversationRooms(actor, context, organizationId, rooms),
    );
  }

  const run = reconcileAiConversationRooms(actor, context, organizationId, rooms);
  aiConversationReconciles.set(reconcileKey, run);
  try {
    return await run;
  } finally {
    if (aiConversationReconciles.get(reconcileKey) === run) {
      aiConversationReconciles.delete(reconcileKey);
    }
  }
}

async function reconcileAiConversationRooms(
  actor: MessagingActor,
  context: Awaited<ReturnType<typeof getMessagingUserSession>>,
  organizationId: string,
  rooms?: readonly RocketChatRoom[],
): Promise<{ index: AiConversationIndex; rooms: RocketChatRoom[] }> {
  let currentRooms = rooms ? [...rooms] : await roomsForContext(context);
  let conversations = await listAiConversationsForUser(actor);

  const legacyRoomName = legacyMessagingAiRoomName(actor.id);
  const legacyRoom = currentRooms.find(
    (room) => room.kind === "private" && room.name === legacyRoomName,
  );
  if (legacyRoom && !conversations.some((entry) => entry.rcRoomName === legacyRoomName)) {
    await adoptAiConversation({
      organizationId,
      rcRoomId: legacyRoom.id,
      rcRoomName: legacyRoomName,
      title: DEFAULT_AI_CONVERSATION_TITLE,
      userId: actor.id,
    });
    conversations = await listAiConversationsForUser(actor);
  }

  if (!conversations.length) {
    const roomName = generateAiRoomName(actor.id);
    const created = await createAiConversationRoom(context, roomName);
    await adoptAiConversation({
      organizationId,
      rcRoomId: created.id,
      rcRoomName: roomName,
      title: DEFAULT_AI_CONVERSATION_TITLE,
      userId: actor.id,
    });
    currentRooms = [...currentRooms, created];
    conversations = await listAiConversationsForUser(actor);
  }

  // A thread whose Rocket.Chat room vanished (or was never observed) is
  // re-provisioned in place so the Postgres history stays reachable.
  const roomsByName = new Map(currentRooms.map((room) => [room.name, room]));
  for (const conversation of conversations) {
    const room = roomsByName.get(conversation.rcRoomName);
    if (room) {
      if (conversation.rcRoomId !== room.id) {
        await reconcileAiConversation({
          conversationId: conversation.id,
          rcRoomId: room.id,
          organizationId: actor.organizationId,
          userId: actor.id,
        });
      }
      continue;
    }
    const recreated = await createAiConversationRoom(context, conversation.rcRoomName);
    await reconcileAiConversation({
      conversationId: conversation.id,
      rcRoomId: recreated.id,
      organizationId: actor.organizationId,
      userId: actor.id,
    });
    currentRooms = [...currentRooms, recreated];
    roomsByName.set(recreated.name, recreated);
  }

  return {
    index: buildAiConversationIndex(await listAiConversationsForUser(actor)),
    rooms: currentRooms,
  };
}

async function withPortalDirectMessageNames(organizationId: string, rooms: readonly RocketChatRoom[]) {
  const peerUserIds = [...new Set(rooms.flatMap((room) => room.peerUserIds))];
  const peerUsernames = [...new Set(rooms.flatMap((room) => room.peerUsernames))];
  if (!peerUserIds.length && !peerUsernames.length) return [...rooms];
  const identities = await prisma.messagingIdentity.findMany({
    select: {
      rcUserId: true,
      rcUsername: true,
      // Selected as a presence check only — the bytes never leave the server,
      // they are served by the authenticated avatar route.
      user: { select: { avatarDataUri: true, name: true } },
    },
    where: {
      organizationId,
      OR: [
        ...(peerUserIds.length ? [{ rcUserId: { in: peerUserIds } }] : []),
        ...(peerUsernames.length
          ? [{ rcUsername: { in: peerUsernames } }]
          : []),
      ],
    },
  });
  // Agent bot users have no portal account; their DMs use the agent's name.
  const agentBots = await prisma.agent.findMany({
    select: { avatarDataUri: true, botRcUserId: true, botRcUsername: true, name: true },
    where: {
      organizationId,
      OR: [
        ...(peerUserIds.length ? [{ botRcUserId: { in: peerUserIds } }] : []),
        ...(peerUsernames.length ? [{ botRcUsername: { in: peerUsernames } }] : []),
      ],
    },
  });
  const people = [
    ...identities.map((identity) => ({
      hasAvatar: Boolean(identity.user.avatarDataUri),
      name: identity.user.name,
      rcUserId: identity.rcUserId,
      rcUsername: identity.rcUsername,
    })),
    ...agentBots.map((agent) => ({
      hasAvatar: Boolean(agent.avatarDataUri),
      name: agent.name,
      rcUserId: agent.botRcUserId ?? "",
      rcUsername: agent.botRcUsername ?? "",
    })),
  ];
  const nameById = new Map(people.map((person) => [person.rcUserId, person.name]));
  const nameByUsername = new Map(people.map((person) => [person.rcUsername, person.name]));
  const hasAvatarById = new Map(people.map((person) => [person.rcUserId, person.hasAvatar]));

  return rooms.map((room) => {
    if (room.kind !== "direct") return room;
    const labels = room.peerUsernames.map(
      (username) => nameByUsername.get(username) ?? username,
    );
    for (const userId of room.peerUserIds) {
      const name = nameById.get(userId);
      if (name && !labels.includes(name)) labels.push(name);
    }
    return {
      ...room,
      displayName: labels.join(", ") || room.displayName,
      peerHasAvatar: room.peerUserIds.some((userId) =>
        hasAvatarById.get(userId),
      ),
    };
  });
}

function findJoinedRoom(rooms: readonly RocketChatRoom[], roomId: string) {
  const room = rooms.find((candidate) => candidate.id === roomId);
  if (!room) throw messagingNotFound("This conversation isn't available. You may have left it, or it was deleted.");
  return room;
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

function requireThreadRoot(message: RocketChatMessage) {
  if (message.threadId) {
    throw messagingNotFound("That thread is not available in this room.");
  }
  return message;
}

export function getMessagingAvailability() {
  const configuration = getRocketChatConfigurationState();
  return {
    available: configuration.available && Boolean(getMessagingRocketChatClient()),
    reason: configuration.available ? null : "configuration_missing",
  } as const;
}

export async function getMessagingAccessState(user: MessagingApiUser) {
  if (user.sessionScope !== "full") {
    return { available: false as const, reason: "full_session_required" as const };
  }
  const configuration = getMessagingAvailability();
  if (!configuration.available) return configuration;

  const membership = await activeMembership(user);
  if (!membership) {
    return { available: false as const, reason: "membership_required" as const };
  }
  return { available: true as const, reason: null };
}

export async function listMessagingRooms(actor: MessagingActor) {
  return runAsMessagingUser(actor, async (context, organizationId) => {
    const withAiConversation = await ensureAiConversationRooms(
      actor,
      context,
      organizationId,
    );
    const aiIndex = withAiConversation.index;
    // Archiving a thread only sets `archivedAt` in Postgres — it does not leave
    // the Rocket.Chat room, so the room keeps coming back from the subscription
    // list. The index holds ACTIVE conversations only, so an AI-named room with
    // no entry in it is an archived thread and must not be listed; it would
    // otherwise render under its raw `openmeet-ai-…` room name, since no active
    // conversation supplies a title. The Postgres row is untouched and
    // unarchiving restores the thread.
    const visibleRooms = withAiConversation.rooms.filter(
      (room) =>
        !room.name.startsWith(LEGACY_AI_ROOM_NAME_PREFIX) ||
        aiIndex.byRoomName.has(room.name),
    );
    const rooms = await withSystemPreviewNames(
      actor.organizationId,
      await withPortalDirectMessageNames(actor.organizationId, visibleRooms),
    );
    const priorityByRoomId = await messagingRoomPriorityById(
      actor,
      rooms.map((room) => room.id),
    );
    // Meeting chat rooms are named "meeting-<slug>" in Rocket.Chat; show the
    // meeting's title instead of that internal name.
    const meetingTitleByRoomId = new Map(
      (
        await prisma.meeting.findMany({
          select: { messagingRoomId: true, title: true },
          where: {
            organizationId: actor.organizationId,
            messagingRoomId: {
              in: rooms
                .filter((room) => room.kind === "private")
                .map((room) => room.id),
            },
          },
        })
      ).flatMap((meeting) =>
        meeting.messagingRoomId ? [[meeting.messagingRoomId, meeting.title] as const] : [],
      ),
    );
    const meetingRoomIds = new Set(meetingTitleByRoomId.keys());
    const peerUserIds = rooms.flatMap((room) => room.peerUserIds);
    const presence = await context.client.getPresence(context.credentials, [
      context.identity.rcUserId,
      ...peerUserIds,
    ]);
    const presenceById = new Map(
      presence.map((entry) => [
        entry.userId,
        entry.userId === context.identity.rcUserId ? viewerPresence(entry.status) : entry.status,
      ]),
    );
    const selfPresence = presence.find(
      (entry) => entry.userId === context.identity.rcUserId,
    );
    const mapped: MessagingRoom[] = rooms
      .map((room) => {
        const conversation = aiIndex.byRoomName.get(room.name) ?? null;
        const aiRoom = isMessagingAiRoom(aiIndex, room);
        const group = room.kind === "private" && !aiRoom && !meetingRoomIds.has(room.id);
        return mapMessagingRoom(room, {
          aiAssistant: aiRoom ? MESSAGING_AI_ASSISTANT : null,
          aiConversation: aiRoom ? conversation : null,
          // Show the thread's title instead of the internal openmeet-ai-* room name.
          displayName:
            aiRoom && conversation
              ? conversation.title
              : meetingTitleByRoomId.get(room.id)?.trim() || room.displayName,
          groupName: group ? room.displayName : "",
          kind: aiRoom ? "ai" : group ? "group" : room.kind,
          presence: roomPresence(room, presenceById),
          priority: priorityByRoomId.get(room.id) ?? defaultMessagingRoomPriority(),
        });
      })
      .sort((left, right) => {
        if (left.priority.pinned !== right.priority.pinned) {
          return Number(right.priority.pinned) - Number(left.priority.pinned);
        }
        if (left.priority.favorited !== right.priority.favorited) {
          return Number(right.priority.favorited) - Number(left.priority.favorited);
        }
        const leftTime = left.lastMessageAt ?? "";
        const rightTime = right.lastMessageAt ?? "";
        return rightTime.localeCompare(leftTime) || left.displayName.localeCompare(right.displayName);
      });
    return {
      rooms: mapped,
      self: {
        name: actor.name,
        presence: viewerPresence(selfPresence?.status),
        rcUserId: context.identity.rcUserId,
        rcUsername: context.identity.rcUsername,
        statusText: selfPresence?.statusText ?? "",
      },
    };
  });
}

export async function listMessagingConversationLists(actor: MessagingActor) {
  await requireOrganization(actor);
  const lists = await prisma.messagingRoomList.findMany({
    include: {
      memberships: {
        orderBy: { roomId: "asc" },
        select: { roomId: true },
        where: { userId: actor.id },
      },
    },
    orderBy: [{ updatedAt: "desc" }, { name: "asc" }],
    where: { userId: actor.id, organizationId: actor.organizationId },
  });
  return { lists: lists.map(mapMessagingConversationList) };
}

export async function createMessagingConversationList(
  actor: MessagingActor,
  name: string,
) {
  await requireOrganization(actor);
  const normalizedName = normalizeMessagingConversationListName(name);
  try {
    const list = await prisma.messagingRoomList.create({
      data: { name: normalizedName, userId: actor.id, organizationId: actor.organizationId },
      include: { memberships: { select: { roomId: true } } },
    });
    return { list: mapMessagingConversationList(list) };
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new MessagingError(
        "You already have a conversation list with this name.",
        409,
        "conversation_list_name_taken",
      );
    }
    throw error;
  }
}

export async function renameMessagingConversationList(
  actor: MessagingActor,
  listId: string,
  name: string,
) {
  await requireOrganization(actor);
  const normalizedListId = normalizeMessagingConversationListId(listId);
  const normalizedName = normalizeMessagingConversationListName(name);
  const existing = await prisma.messagingRoomList.findFirst({
    select: { id: true },
    where: { id: normalizedListId, userId: actor.id, organizationId: actor.organizationId },
  });
  if (!existing) throw messagingNotFound("Conversation list not found.");

  try {
    const list = await prisma.messagingRoomList.update({
      data: { name: normalizedName },
      include: {
        memberships: {
          orderBy: { roomId: "asc" },
          select: { roomId: true },
          where: { userId: actor.id },
        },
      },
      where: { id: existing.id, organizationId: actor.organizationId, userId: actor.id },
    });
    return { list: mapMessagingConversationList(list) };
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new MessagingError(
        "You already have a conversation list with this name.",
        409,
        "conversation_list_name_taken",
      );
    }
    throw error;
  }
}

export async function setMessagingConversationListMembership(
  actor: MessagingActor,
  listId: string,
  roomId: string,
  included: boolean,
) {
  const normalizedListId = normalizeMessagingConversationListId(listId);
  const normalizedRoomId = normalizeRoomId(roomId);
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    const list = await prisma.messagingRoomList.findFirst({
      select: { id: true },
      where: { id: normalizedListId, userId: actor.id, organizationId: actor.organizationId },
    });
    if (!list) throw messagingNotFound("Conversation list not found.");

    if (included) {
      await prisma.messagingRoomListMembership.upsert({
        create: { listId: list.id, roomId: room.id, userId: actor.id },
        update: {},
        where: {
          userId_roomId_listId: {
            listId: list.id,
            roomId: room.id,
            userId: actor.id,
          },
        },
      });
    } else {
      await prisma.messagingRoomListMembership.deleteMany({
        where: { listId: list.id, roomId: room.id, userId: actor.id },
      });
    }
    return { included, listId: list.id, roomId: room.id };
  });
}

export async function listMessagingMessages(
  actor: MessagingActor,
  roomId: string,
  options: { count?: number; latest?: string; offset?: number },
): Promise<RocketChatMessagePage> {
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), roomId);
    const listed = await context.client.listMessages(context.credentials, room, options);
    const page = { ...listed, messages: await withSystemMessageNames(actor.organizationId, listed.messages) };
    if (!(await aiConversationForRoom(actor, room))) return page;
    const assistantCredentials = await getMessagingAdminCredentials(context.client);
    return {
      ...page,
      messages: page.messages.map((message) =>
        mapMessagingAiMessage(message, assistantCredentials.userId),
      ),
    };
  });
}

export async function listSharedLinks(
  actor: MessagingActor,
  roomId: string,
  options: { limit?: number; offset?: number } = {},
): Promise<MessagingSharedLinkDto[]> {
  const normalizedRoomId = normalizeRoomId(roomId);
  const { limit, offset } = normalizeMessagingListOptions(options);
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    const links: MessagingSharedLinkDto[] = [];
    const targetCount = limit + offset;
    let messageOffset = 0;

    while (links.length < targetCount) {
      const page = await context.client.listMessages(context.credentials, room, {
        count: 100,
        offset: messageOffset,
      });
      for (const message of page.messages) {
        const titleByUrl = new Map<string, string>();
        for (const preview of message.urls) {
          const url = normalizeMessagingUrl(preview.url);
          if (url) titleByUrl.set(url, preview.title?.trim() || url);
        }
        for (const url of extractMessagingUrls(message)) {
          links.push({
            messageId: message.id,
            postedAt: message.sentAt,
            posterUserId: message.sender.id,
            posterUsername: message.sender.username,
            roomId: room.id,
            title: titleByUrl.get(url) ?? url,
            url,
          });
        }
      }

      if (!page.hasMore || page.messages.length === 0) break;
      messageOffset = page.offset + page.messages.length;
    }

    return links
      .sort(
        (left, right) =>
          right.postedAt.localeCompare(left.postedAt) ||
          right.messageId.localeCompare(left.messageId) ||
          left.url.localeCompare(right.url),
      )
      .slice(offset, offset + limit);
  });
}

export async function listMessagingRoomFiles(
  actor: MessagingActor,
  roomId: string,
  options: {
    count?: number;
    offset?: number;
    type?: MessagingRoomFileType;
  } = {},
): Promise<MessagingRoomFilesPageDto> {
  const normalizedRoomId = normalizeRoomId(roomId);
  const count = Math.min(Math.max(options.count ?? 50, 1), 50);
  const offset = Math.max(options.offset ?? 0, 0);
  const type = options.type ?? "all";

  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    const page = await context.client.listMessages(context.credentials, room, {
      count,
      offset,
    });
    const files = page.messages
      .flatMap((message) =>
        message.files.flatMap((file) => {
          const kind = messagingFileKind(file.type);
          if (!messagingFileProxyId(file.url) || (type !== "all" && kind !== type)) {
            return [];
          }
          return [
            {
              file,
              message: {
                id: message.id,
                roomId: message.roomId,
                sentAt: message.sentAt,
                sender: message.sender,
              },
            },
          ];
        }),
      )
      .sort((left, right) => {
        const leftFileKey = left.file.id ?? left.file.url ?? left.file.name;
        const rightFileKey = right.file.id ?? right.file.url ?? right.file.name;
        return (
          right.message.sentAt.localeCompare(left.message.sentAt) ||
          left.message.id.localeCompare(right.message.id) ||
          leftFileKey.localeCompare(rightFileKey)
        );
      });

    return {
      files,
      hasMore: page.hasMore,
      nextOffset: page.hasMore ? page.offset + page.messages.length : null,
      offset: page.offset,
      scannedMessages: page.messages.length,
    };
  });
}

export async function listMessagingMessagesAround(
  actor: MessagingActor,
  roomId: string,
  messageId: string,
  count = 51,
) {
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), roomId);
    const window = await context.client.listMessagesAround(
      context.credentials,
      room,
      messageId,
      count,
    );
    return { ...window, messages: await withSystemMessageNames(actor.organizationId, window.messages) };
  });
}

export async function getMessagingAiMessage(
  actor: MessagingActor,
  roomId: string,
  messageId: string,
): Promise<MessagingMessageDto> {
  const target = normalizeMessageTarget(roomId, messageId);
  return runAsMessagingUser(actor, async (context) => {
    const { message, room } = await requireBoundMessage(
      context,
      target.roomId,
      target.messageId,
    );
    if (!(await aiConversationForRoom(actor, room))) return message;
    const assistantCredentials = await getMessagingAdminCredentials(context.client);
    return mapMessagingAiMessage(message, assistantCredentials.userId);
  });
}

export async function getMessagingAiRoomHistory(
  actor: MessagingActor,
  roomId: string,
): Promise<MessagingAiRoomHistory> {
  const normalizedRoomId = normalizeRoomId(roomId);
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    const page = await context.client.listMessages(context.credentials, room, {
      count: 100,
      offset: 0,
    });
    const conversation = await aiConversationForRoom(actor, room);
    const assistantCredentials = conversation
      ? await getMessagingAdminCredentials(context.client)
      : null;
    return {
      fetchedMessageCount: page.messages.length,
      messages: assistantCredentials
        ? page.messages.map((message) =>
            mapMessagingAiMessage(message, assistantCredentials.userId),
          )
        : page.messages,
      room: {
        displayName: conversation?.title ?? room.displayName,
        id: room.id,
      },
    };
  });
}

/**
 * Resolves a specific thread, defaulting to the most recently active one when
 * the caller does not name it.
 */
async function resolveAiConversationRoom(
  actor: MessagingActor,
  context: Awaited<ReturnType<typeof getMessagingUserSession>>,
  organizationId: string,
  conversationId?: string,
): Promise<{ conversation: AiConversationRecord; room: RocketChatRoom }> {
  const { index, rooms } = await ensureAiConversationRooms(actor, context, organizationId);
  const conversation = conversationId
    ? index.byId.get(conversationId.trim())
    : [...index.byId.values()].find((entry) => !entry.archivedAt);
  if (!conversation) {
    throw new MessagingError("That conversation is unavailable.", 404, "messaging_not_found");
  }
  const room = rooms.find((entry) => entry.name === conversation.rcRoomName);
  if (!room) {
    throw new MessagingError(
      "That conversation is unavailable right now.",
      503,
      "messaging_unavailable",
    );
  }
  return { conversation, room };
}

function mapAiConversationRoom(
  room: RocketChatRoom,
  conversation: AiConversationRecord,
  priority: MessagingRoomPriorityDto,
) {
  return mapMessagingRoom(room, {
    aiAssistant: MESSAGING_AI_ASSISTANT,
    aiConversation: conversation,
    displayName: conversation.title,
    kind: "ai",
    priority,
  });
}

export async function getAiConversation(
  actor: MessagingActor,
  conversationId?: string,
): Promise<MessagingRoom> {
  return runAsMessagingUser(actor, async (context, organizationId) => {
    const { conversation, room } = await resolveAiConversationRoom(
      actor,
      context,
      organizationId,
      conversationId,
    );
    return mapAiConversationRoom(
      room,
      conversation,
      await messagingRoomPriorityForRoom(actor, room.id),
    );
  });
}

export async function listAiConversations(
  actor: MessagingActor,
): Promise<MessagingAiConversationDto[]> {
  return runAsMessagingUser(actor, async (context, organizationId) => {
    const { index } = await ensureAiConversationRooms(actor, context, organizationId);
    return [...index.byId.values()].map(mapAiConversationDto);
  });
}

export async function createAiConversation(
  actor: MessagingActor,
  title?: string,
): Promise<MessagingRoom> {
  return runAsMessagingUser(actor, async (context, organizationId) => {
    assertAiConversationCapacity(await countActiveAiConversations(actor));
    const roomName = generateAiRoomName(actor.id);
    const created = await createAiConversationRoom(context, roomName);
    const conversation = await registerAiConversation({
      organizationId,
      rcRoomId: created.id,
      rcRoomName: roomName,
      title: title ? normalizeAiConversationTitle(title) : DEFAULT_AI_CONVERSATION_TITLE,
      titleSetByUser: Boolean(title),
      userId: actor.id,
    });
    return mapAiConversationRoom(
      created,
      conversation,
      await messagingRoomPriorityForRoom(actor, created.id),
    );
  });
}

export async function renameAiConversation(
  actor: MessagingActor,
  conversationId: string,
  title: string,
): Promise<MessagingAiConversationDto> {
  await requireOrganization(actor);
  return mapAiConversationDto(
    await renameAiConversationForUser(actor, conversationId, title),
  );
}

/**
 * Archiving hides the thread from the portal but keeps its turns, so anything
 * the assistant recalled from it stays attributable.
 */
export async function archiveAiConversation(
  actor: MessagingActor,
  conversationId: string,
): Promise<MessagingAiConversationDto> {
  await requireOrganization(actor);
  const remaining = await countActiveAiConversations(actor);
  if (remaining <= 1) {
    throw new MessagingError(
      "Keep at least one OpenMeet AI chat.",
      409,
      "ai_conversation_last",
    );
  }
  return mapAiConversationDto(
    await archiveAiConversationForUser(actor, conversationId),
  );
}

export async function sendAiConversationMessage(
  actor: MessagingActor,
  text: string,
  conversationId?: string,
  signal?: AbortSignal,
) {
  const normalized = normalizeMessagingAiConversationText(text);

  // Resolve before taking the per-thread lock: provisioning is idempotent, and
  // two threads must not serialize against each other.
  const resolvedRoomName = await runAsMessagingUser(
    actor,
    async (context, organizationId) =>
      (await resolveAiConversationRoom(actor, context, organizationId, conversationId))
        .conversation.rcRoomName,
  );

  return serializeMessagingAiRoomTurn(resolvedRoomName, async () => {
    // Keep the initial write outside the retried read/generation work below. A
    // token refresh while loading history must never post the same prompt twice.
    const { userMessage } = await runAsMessagingUser(
      actor,
      async (context, organizationId) => {
        const { room } = await resolveAiConversationRoom(
          actor,
          context,
          organizationId,
          conversationId,
        );
        return {
          userMessage: await context.client.sendMessage(
            context.credentials,
            room.id,
            normalized,
          ),
        };
      },
    );

    return runAsMessagingUser(actor, async (context, organizationId) => {
      const { conversation, room } = await resolveAiConversationRoom(
        actor,
        context,
        organizationId,
        conversationId,
      );
      const assistantCredentials = await getMessagingAdminCredentials(context.client);
      const history = await context.client.listMessages(context.credentials, room, {
        count: 30,
        offset: 0,
      });

      await recordAiTurnSafely({
        content: normalized,
        conversationId: conversation.id,
        rcMessageId: userMessage.id,
        role: "user",
        organizationId: actor.organizationId,
        userId: actor.id,
      });
      // Only the first exchange names a thread. A derived title applies right
      // away; the fast model replaces it once the reply exists. A title the
      // user set is never overwritten.
      const firstExchange = !history.messages.some(
        (message) => message.id !== userMessage.id && message.text.trim(),
      );
      await reconcileAiConversation({
        conversationId: conversation.id,
        derivedTitle: firstExchange ? deriveAiConversationTitle(normalized) : undefined,
        lastMessageAt: new Date(),
        organizationId: actor.organizationId,
        userId: actor.id,
      });

      let replyText: string;
      let turnArtifacts = { draftIds: [] as string[], proposalIds: [] as string[] };
      const streamed = streamAiReply(context.client, assistantCredentials, room.id);
      const assistant = await import("@/lib/messaging/ai-assistant");
      try {
        const { runAssistantConversation } = assistant;
        const result = await runAssistantConversation({
          conversation: { id: conversation.id, title: conversation.title },
          latestText: normalized,
          onText: streamed.write,
          signal,
          priorTurns: history.messages
            .filter((message) => message.id !== userMessage.id)
            .map((message) => ({
              content: message.text,
              role: message.sender.id === assistantCredentials.userId ? "assistant" : "user",
            })),
          user: {
            email: actor.email,
            id: actor.id,
            name: actor.name,
            organizationId,
          },
          // Assembled here rather than discovered by the model, so a reference
          // made in another chat resolves without a tool round-trip first.
          workspaceContext: await loadAssistantWorkspaceContext({
            currentConversationId: conversation.id,
            organizationId: actor.organizationId,
            userId: actor.id,
          }),
        });
        replyText = result.text;
        turnArtifacts = result.artifacts;
        // A provider stream can end quietly on abort with the partial text as its reply.
        if (signal?.aborted) replyText = `${replyText.trim()}\n\n_Stopped._`;
      } catch (error) {
        // Stop keeps what already streamed, marked as stopped; nothing streamed
        // yet means there is no reply to keep.
        if (error instanceof assistant.AssistantStoppedError && streamed.text().trim()) {
          replyText = `${streamed.text().trim()}\n\n_Stopped._`;
        } else {
          await streamed.discard();
          if (error instanceof assistant.AssistantStoppedError) {
            throw new MessagingError("The reply was stopped.", 409, "messaging_ai_stopped");
          }
          if (error instanceof MessagingError) throw error;
          throw new MessagingError(
            "The AI conversation is unavailable right now. Try again.",
            503,
            "messaging_ai_unavailable",
            { cause: error },
          );
        }
      }

      const sentAssistantMessage = await streamed.finish(replyText);
      const assistantMessage = mapMessagingAiMessage(
        sentAssistantMessage,
        assistantCredentials.userId,
      );
      await recordAiTurnSafely({
        content: replyText,
        conversationId: conversation.id,
        rcMessageId: sentAssistantMessage.id,
        role: "assistant",
        organizationId: actor.organizationId,
        userId: actor.id,
      });
      // Bind any drafts or proposals this turn produced to the message that
      // announced them, so their cards survive a reload.
      await attachAiTurnArtifactsSafely({
        conversationId: conversation.id,
        draftIds: turnArtifacts.draftIds,
        proposalIds: turnArtifacts.proposalIds,
        rcMessageId: sentAssistantMessage.id,
        organizationId: actor.organizationId,
        userId: actor.id,
      });
      await reconcileAiConversation({
        conversationId: conversation.id,
        lastMessageAt: new Date(),
        organizationId: actor.organizationId,
        userId: actor.id,
      });
      if (firstExchange && !conversation.titleSetByUser) {
        // Naming the thread is another model call; it runs after the response
        // so the reply is not held back. The room list poll picks it up.
        const nameThread = async () => {
          const generatedTitle = await generateAiThreadTitle({ assistantReply: replyText, userText: normalized });
          if (generatedTitle) {
            await reconcileAiConversation({ conversationId: conversation.id, derivedTitle: generatedTitle, organizationId: actor.organizationId, userId: actor.id });
          }
        };
        try {
          after(() => nameThread().catch((error) => console.warn("Could not name the AI thread", error)));
        } catch {
          void nameThread().catch((error) => console.warn("Could not name the AI thread", error));
        }
      }

      // Re-read so the returned room carries the title derived above.
      const refreshed = await requireAiConversationForUser(actor, conversation.id);
      return {
        assistant: MESSAGING_AI_ASSISTANT,
        assistantMessage,
        room: mapAiConversationRoom(
          room,
          refreshed,
          await messagingRoomPriorityForRoom(actor, room.id),
        ),
        userMessage,
      };
    });
  });
}

type AiProposalRequester = MessagingActor & { defaultNotesTemplate: string };

/**
 * Posts the outcome of a confirmation back into the thread, so the transcript
 * reflects what actually happened instead of ending on "waiting for you".
 *
 * Best-effort: the action has already succeeded by this point, and failing to
 * narrate it must not report the action itself as failed.
 */
async function recordAiProposalOutcome(
  actor: MessagingActor,
  conversationId: string,
  text: string,
) {
  try {
    await runAsMessagingUser(actor, async (context, organizationId) => {
      const { conversation, room } = await resolveAiConversationRoom(
        actor,
        context,
        organizationId,
        conversationId,
      );
      const assistantCredentials = await getMessagingAdminCredentials(context.client);
      const posted = await context.client.sendMessage(
        assistantCredentials,
        room.id,
        text,
      );
      await recordAiTurnSafely({
        content: text,
        conversationId: conversation.id,
        rcMessageId: posted.id,
        role: "assistant",
        organizationId: actor.organizationId,
        userId: actor.id,
      });
      await reconcileAiConversation({
        conversationId: conversation.id,
        lastMessageAt: new Date(),
        organizationId: actor.organizationId,
        userId: actor.id,
      });
    });
  } catch (error) {
    console.error("Failed to record OpenMeet AI proposal outcome", error);
  }
}

export async function confirmAiProposalForActor(
  actor: AiProposalRequester,
  proposalId: string,
) {
  const organizationId = await requireOrganization(actor);
  const proposal = await requireAiProposalForUser(actor, proposalId);
  const result = await confirmAiProposal(
    {
      defaultNotesTemplate: actor.defaultNotesTemplate,
      email: actor.email,
      id: actor.id,
      name: actor.name,
      organizationId,
    },
    proposalId,
  );
  await recordAiProposalOutcome(actor, proposal.conversationId, result.message);
  return result;
}

export async function discardAiProposalForActor(
  actor: MessagingActor,
  proposalId: string,
) {
  await requireOrganization(actor);
  return discardAiProposal(actor, proposalId);
}

export async function listAiConversationCards(
  actor: MessagingActor,
  conversationId: string,
) {
  await requireOrganization(actor);
  const conversation = await requireAiConversationForUser(actor, conversationId);
  const [proposals, attachments] = await Promise.all([
    listAiProposalsForConversation({ conversationId: conversation.id, organizationId: actor.organizationId, userId: actor.id }),
    listAiChatAttachments({ conversationId: conversation.id, organizationId: actor.organizationId, userId: actor.id }),
  ]);
  return { attachments, conversationId: conversation.id, proposals };
}

export async function sendMessagingMessage(
  actor: MessagingActor,
  roomId: string,
  text: string,
  threadId?: string,
) {
  const normalized = text.trim();
  const normalizedThreadId = threadId?.trim();
  if (!normalized || normalized.length > 5_000) {
    throw new MessagingError("Message text must be between 1 and 5,000 characters.", 400, "invalid_message");
  }
  if (normalizedThreadId && normalizedThreadId.length > 200) {
    throw new MessagingError("Provide a valid thread id.", 400, "invalid_thread_id");
  }
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), roomId);
    if (normalizedThreadId) {
      requireThreadRoot(
        await context.client.getMessage(
          context.credentials,
          room.id,
          normalizedThreadId,
        ),
      );
    }
    return context.client.sendMessage(context.credentials, room.id, normalized, {
      threadId: normalizedThreadId,
    });
  });
}

async function findOrganizationMentionUsers(
  actor: MessagingActor,
  organizationId: string,
  {
    query = "",
    take = 12,
    usernames,
  }: {
    query?: string;
    take?: number;
    usernames?: string[];
  } = {},
) {
  return prisma.user.findMany({
    orderBy: { name: "asc" },
    select: {
      email: true,
      id: true,
      messagingIdentities: {
        where: { organizationId },
        select: { rcUsername: true },
      },
      name: true,
    },
    take,
    where: {
      email: { not: { endsWith: GUEST_EMAIL_SUFFIX } },
      id: { not: actor.id },
      deactivatedAt: null, memberships: { some: { organizationId, deactivatedAt: null } },
      ...(usernames
        ? {
            messagingIdentities: {
              some: { organizationId,
                rcUsername: {
                  in: usernames,
                  mode: "insensitive" as const,
                },
              },
            },
          }
        : query
          ? {
              OR: [
                { email: { contains: query, mode: "insensitive" as const } },
                { name: { contains: query, mode: "insensitive" as const } },
                {
                  messagingIdentities: {
                    some: { organizationId,
                      rcUsername: {
                        contains: query,
                        mode: "insensitive" as const,
                      },
                    },
                  },
                },
              ],
            }
          : {}),
    },
  });
}

export async function createMessagingMentionNotifications(
  actor: MessagingActor,
  roomId: string,
  text: string,
  message: RocketChatMessage,
) {
  const usernames = extractMentionUsernames(text).filter(
    (username) => username !== "all" && username !== "here",
  );

  if (usernames.length === 0) {
    return 0;
  }

  const organizationId = await requireOrganization(actor);
  const users = await findOrganizationMentionUsers(actor, organizationId, {
    take: Math.min(usernames.length, 100),
    usernames,
  });
  const targets = await mapWithConcurrency(users, 4, async (target) => {
    try {
      const targetContext = await getMessagingUserSession({ ...target, organizationId });
      const room = (await roomsForContext(targetContext)).find(
        (candidate) => candidate.id === roomId,
      );

      if (!room || isRoomNotificationSuppressed(room.notificationPreference.level)) {
        return null;
      }
    } catch (error) {
      console.warn(
        `Could not resolve Rocket.Chat notification preference for ${target.id}:`,
        error,
      );
      return null;
    }

    return { id: target.id };
  });

  // The body is shown as plain text, so generated usernames become names.
  const displayText = await displayMentionText(organizationId, text);
  const notified = targets.filter((target): target is { id: string } => Boolean(target));
  const created = await prisma.$transaction((transaction) =>
    createMentionNotifications(transaction, {
      organizationId,
      actorId: actor.id,
      actorName: actor.name,
      messageId: message.id,
      roomId,
      targets: notified,
      text: displayText,
    }),
  );
  // After the commit; each row is claimed once, so older duplicates never re-push.
  await pushNotificationsBestEffort(
    notified
      .filter((target) => target.id !== actor.id)
      .map((target) => notificationDedupeKey("mention", message.id, target.id)),
  );
  return created;
}

/**
 * Who gets a phone push for a direct message: the other people in the DM,
 * except anyone who muted it ("nothing") and anyone @mentioned in it (the
 * mention push covers them). Guests and deactivated accounts never.
 */
export async function resolveDirectMessagePushRecipients(
  actor: MessagingActor,
  roomId: string,
  text: string,
): Promise<string[]> {
  const { rooms } = await listMessagingRooms(actor);
  const room = rooms.find((candidate) => candidate.id === roomId);
  if (!room || room.kind !== "direct" || room.peerUserIds.length === 0) return [];
  const mentioned = new Set(extractMentionUsernames(text));
  const peers = await prisma.user.findMany({
    select: { email: true, id: true, messagingIdentities: { where: { organizationId: actor.organizationId }, select: { rcUsername: true } }, name: true },
    take: 20,
    where: {
      deactivatedAt: null,
      email: { not: { endsWith: GUEST_EMAIL_SUFFIX } },
      id: { not: actor.id },
      memberships: { some: { organizationId: actor.organizationId, deactivatedAt: null } },
      messagingIdentities: { some: { organizationId: actor.organizationId, rcUserId: { in: room.peerUserIds } } },
    },
  });
  const recipients = await mapWithConcurrency(peers, 4, async (peer) => {
    if (peer.messagingIdentities[0] && mentioned.has(peer.messagingIdentities[0].rcUsername.toLowerCase())) return null;
    try {
      const peerContext = await getMessagingUserSession({ ...peer, organizationId: actor.organizationId });
      const peerRoom = (await roomsForContext(peerContext)).find((candidate) => candidate.id === roomId);
      if (!peerRoom || isRoomNotificationSuppressed(peerRoom.notificationPreference.level)) return null;
    } catch (error) {
      console.warn(`Could not resolve Rocket.Chat notification preference for ${peer.id}:`, error);
      return null;
    }
    return peer.id;
  });
  return recipients.filter((id): id is string => Boolean(id));
}

interface MessagingUploadInput {
  broadcast?: boolean;
  file: File;
  text?: string;
  threadId?: string;
}

export async function uploadMessagingFile(
  actor: MessagingActor,
  roomId: string,
  readUpload: () => Promise<MessagingUploadInput>,
) {
  const normalizedRoomId = normalizeRoomId(roomId);
  return runAsMessagingUser(actor, async (context) => {
    // Resolve the fresh subscription before consuming multipart data. This keeps
    // room authorization ahead of file parsing and any Rocket.Chat forwarding.
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    const upload = await readUpload();
    const text = upload.text?.trim() ?? "";
    const threadId = upload.threadId?.trim();
    if (text.length > 5_000) {
      throw new MessagingError(
        "Message text must be no longer than 5,000 characters.",
        400,
        "invalid_message",
      );
    }
    if (threadId && threadId.length > 200) {
      throw new MessagingError("Provide a valid thread id.", 400, "invalid_thread_id");
    }
    if (threadId) {
      requireThreadRoot(
        await context.client.getMessage(context.credentials, room.id, threadId),
      );
    }
    const validated = await validateMessagingUpload(upload.file);
    return context.client.uploadRoomMedia(
      context.credentials,
      room.id,
      validated.file,
      {
        broadcast: upload.broadcast,
        text,
        threadId,
      },
    );
  });
}

function normalizeMessageTarget(roomId: string, messageId: string) {
  const normalizedRoomId = roomId.trim();
  const normalizedMessageId = messageId.trim();
  if (
    !normalizedRoomId ||
    normalizedRoomId.length > 200 ||
    !normalizedMessageId ||
    normalizedMessageId.length > 200
  ) {
    throw new MessagingError(
      "Provide a valid room and message.",
      400,
      "invalid_message",
    );
  }
  return { messageId: normalizedMessageId, roomId: normalizedRoomId };
}

function normalizeRoomId(roomId: string) {
  const normalized = roomId.trim();
  if (!normalized || normalized.length > 200) {
    throw new MessagingError("A valid room id is required.", 400, "invalid_room_id");
  }
  return normalized;
}

async function requireBoundMessage(
  context: Awaited<ReturnType<typeof getMessagingUserSession>>,
  roomId: string,
  messageId: string,
) {
  const room = findJoinedRoom(await roomsForContext(context), roomId);
  // getMessage is the canonical MSG-2 message-to-room binding check. Resolve
  // before every message mutation so guessed IDs cannot cross room boundaries.
  const message = await context.client.getMessage(
    context.credentials,
    room.id,
    messageId,
  );
  return { message, room };
}

/**
 * The portal talks to Rocket.Chat over REST and holds no realtime session, so
 * Rocket.Chat reports the signed-in viewer as offline. Whoever makes this
 * request is using the app right now, so an "offline" self reads as online.
 * An explicit away or busy status is kept.
 */
function viewerPresence<T extends string>(status: T | null | undefined): T | "online" {
  return !status || status === "offline" ? "online" : status;
}

export async function downloadMessagingFile(
  actor: MessagingActor,
  roomId: string,
  messageId: string,
  fileId: string,
  range?: string,
) {
  const target = normalizeMessageTarget(roomId, messageId);
  const normalizedFileId = fileId.trim();
  if (!normalizedFileId || normalizedFileId.length > 200) {
    throw new MessagingError("Provide a valid file id.", 400, "invalid_file_id");
  }

  return runAsMessagingUser(actor, async (context) => {
    const { message } = await requireBoundMessage(
      context,
      target.roomId,
      target.messageId,
    );
    const file = message.files.find(
      (candidate) =>
        candidate.id === normalizedFileId ||
        messagingFileProxyId(candidate.url) === normalizedFileId,
    );
    const attachment = message.attachments.find((candidate) =>
      [candidate.imageUrl, candidate.link, candidate.titleLink].some(
        (url) => messagingFileProxyId(url) === normalizedFileId,
      ),
    );
    const urlPreview = message.urls.find(
      (candidate) =>
        messagingFileProxyId(candidate.url) === normalizedFileId ||
        messagingFileProxyId(candidate.imageUrl) === normalizedFileId,
    );
    if (!file && !attachment && !urlPreview) {
      throw messagingNotFound("That file is not attached to this message.");
    }

    const linkedProxy = [
      attachment?.imageUrl,
      attachment?.link,
      attachment?.titleLink,
      urlPreview?.url,
      urlPreview?.imageUrl,
    ].find((url) => messagingFileProxyId(url) === normalizedFileId);
    const linkedName = messagingFileProxyReference(linkedProxy)?.name;
    const filename = sanitizeMessagingFilename(
      file?.name ?? linkedName ?? attachment?.title ?? urlPreview?.title ?? "file",
    );
    const response = await context.client.downloadFile(
      context.credentials,
      normalizedFileId,
      filename,
      range,
    );
    return { filename, response };
  });
}

async function requireOwnedMessage(
  context: Awaited<ReturnType<typeof getMessagingUserSession>>,
  roomId: string,
  messageId: string,
  action: "delete" | "edit",
) {
  const { message, room } = await requireBoundMessage(context, roomId, messageId);
  if (message.sender.id !== context.identity.rcUserId) {
    throw messagingForbidden(`You can only ${action} your own messages.`);
  }
  return { message, room };
}

export async function editMessagingMessage(
  actor: MessagingActor,
  roomId: string,
  messageId: string,
  text: string,
) {
  const target = normalizeMessageTarget(roomId, messageId);
  const normalizedText = text.trim();
  if (!normalizedText || normalizedText.length > 5_000) {
    throw new MessagingError(
      "Message text must be between 1 and 5,000 characters.",
      400,
      "invalid_message",
    );
  }
  return runAsMessagingUser(actor, async (context) => {
    const { room } = await requireOwnedMessage(
      context,
      target.roomId,
      target.messageId,
      "edit",
    );
    return context.client.updateMessage(
      context.credentials,
      room.id,
      target.messageId,
      normalizedText,
    );
  });
}

export async function deleteMessagingMessage(
  actor: MessagingActor,
  roomId: string,
  messageId: string,
) {
  const target = normalizeMessageTarget(roomId, messageId);
  return runAsMessagingUser(actor, async (context) => {
    const { room } = await requireOwnedMessage(
      context,
      target.roomId,
      target.messageId,
      "delete",
    );
    await context.client.deleteMessage(
      context.credentials,
      room.id,
      target.messageId,
    );
    return { messageId: target.messageId, roomId: room.id };
  });
}

export async function listMessagingThread(
  actor: MessagingActor,
  roomId: string,
  threadId: string,
  options: { count?: number; offset?: number } = {},
) {
  const normalizedThreadId = threadId.trim();
  if (!normalizedThreadId || normalizedThreadId.length > 200) {
    throw new MessagingError("Provide a valid thread id.", 400, "invalid_thread_id");
  }
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), roomId);
    const parent = requireThreadRoot(
      await context.client.getMessage(
        context.credentials,
        room.id,
        normalizedThreadId,
      ),
    );
    const [page, following] = await Promise.all([
      context.client.listThreadReplies(
        context.credentials,
        room.id,
        normalizedThreadId,
        options,
      ),
      context.client.isThreadFollowed(
        context.credentials,
        room.id,
        normalizedThreadId,
      ),
    ]);
    return {
      ...page,
      following,
      parent,
      unread: room.unreadThreadIds.includes(normalizedThreadId),
    };
  });
}

export async function setMessagingThreadFollow(
  actor: MessagingActor,
  roomId: string,
  threadId: string,
  follow: boolean,
) {
  const normalizedThreadId = threadId.trim();
  if (!normalizedThreadId || normalizedThreadId.length > 200) {
    throw new MessagingError("Provide a valid thread id.", 400, "invalid_thread_id");
  }
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), roomId);
    requireThreadRoot(
      await context.client.getMessage(
        context.credentials,
        room.id,
        normalizedThreadId,
      ),
    );
    await context.client.setThreadFollow(
      context.credentials,
      normalizedThreadId,
      follow,
    );
    return { following: follow, roomId: room.id, threadId: normalizedThreadId };
  });
}

export async function sendMessagingThreadReply(
  actor: MessagingActor,
  roomId: string,
  threadId: string,
  text: string,
  options: { broadcast: boolean },
) {
  const normalizedThreadId = threadId.trim();
  const normalizedText = text.trim();
  if (!normalizedThreadId || normalizedThreadId.length > 200) {
    throw new MessagingError("Provide a valid thread id.", 400, "invalid_thread_id");
  }
  if (!normalizedText || normalizedText.length > 5_000) {
    throw new MessagingError("Message text must be between 1 and 5,000 characters.", 400, "invalid_message");
  }
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), roomId);
    requireThreadRoot(
      await context.client.getMessage(
        context.credentials,
        room.id,
        normalizedThreadId,
      ),
    );
    return context.client.sendMessage(context.credentials, room.id, normalizedText, {
      broadcast: options.broadcast,
      threadId: normalizedThreadId,
    });
  });
}

function normalizeReactionName(value: string): `:${string}:` {
  const normalized = value
    .normalize("NFKC")
    .trim()
    .replace(/^:+|:+$/g, "")
    .toLocaleLowerCase("en");
  if (!/^(?=.*[a-z0-9])[a-z0-9_+-]{1,64}$/.test(normalized)) {
    throw new MessagingError(
      "Emoji must be a valid Rocket.Chat emoji name.",
      400,
      "invalid_reaction",
    );
  }
  return `:${normalized}:`;
}

export async function setMessagingReaction(
  actor: MessagingActor,
  roomId: string,
  messageId: string,
  emoji: string,
  react: boolean,
) {
  const normalizedRoomId = roomId.trim();
  const normalizedMessageId = messageId.trim();
  if (
    !normalizedRoomId ||
    normalizedRoomId.length > 200 ||
    !normalizedMessageId ||
    normalizedMessageId.length > 200
  ) {
    throw new MessagingError("Provide a valid room and message.", 400, "invalid_reaction");
  }
  const reaction = normalizeReactionName(emoji);
  return runAsMessagingUser(actor, async (context) => {
    const joinedRooms = await roomsForContext(context);
    const room = joinedRooms.find((candidate) => candidate.id === normalizedRoomId);
    if (!room) {
      throw messagingForbidden("Join this room before reacting to messages.");
    }
    await context.client.getMessage(
      context.credentials,
      room.id,
      normalizedMessageId,
    );
    await context.client.setReaction(
      context.credentials,
      normalizedMessageId,
      reaction,
      react,
    );
    return {
      emoji: reaction.slice(1, -1),
      messageId: normalizedMessageId,
      react,
      roomId: normalizedRoomId,
    };
  });
}

function throwPinPermissionError(error: unknown): never {
  if (
    error instanceof RocketChatError &&
    error.status !== 429 &&
    (error.status === 403 || /not allowed|permission|pin-message/i.test(error.message))
  ) {
    throw new MessagingError(
      "Rocket.Chat denied this pin change. Enable message pinning and grant the `pin-message` permission to the `user` role for this room.",
      403,
      "messaging_pin_permission_required",
      { cause: error },
    );
  }
  throw error;
}

export async function setMessagingPinned(
  actor: MessagingActor,
  roomId: string,
  messageId: string,
  pinned: boolean,
) {
  const target = normalizeMessageTarget(roomId, messageId);
  return runAsMessagingUser(actor, async (context) => {
    const { room } = await requireBoundMessage(
      context,
      target.roomId,
      target.messageId,
    );
    try {
      if (pinned) {
        await context.client.pinMessage(context.credentials, target.messageId);
      } else {
        await context.client.unpinMessage(context.credentials, target.messageId);
      }
    } catch (error) {
      throwPinPermissionError(error);
    }
    return context.client.getMessage(
      context.credentials,
      room.id,
      target.messageId,
    );
  });
}

export async function setMessagingStarred(
  actor: MessagingActor,
  roomId: string,
  messageId: string,
  starred: boolean,
) {
  const target = normalizeMessageTarget(roomId, messageId);
  return runAsMessagingUser(actor, async (context) => {
    const { room } = await requireBoundMessage(
      context,
      target.roomId,
      target.messageId,
    );
    if (starred) {
      await context.client.starMessage(context.credentials, target.messageId);
    } else {
      await context.client.unstarMessage(context.credentials, target.messageId);
    }
    return context.client.getMessage(
      context.credentials,
      room.id,
      target.messageId,
    );
  });
}

export async function listMessagingPinnedMessages(
  actor: MessagingActor,
  roomId: string,
  options: { count?: number; offset?: number } = {},
) {
  const normalizedRoomId = normalizeRoomId(roomId);
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    return context.client.listPinnedMessages(context.credentials, room.id, options);
  });
}

export async function listMessagingStarredMessages(actor: MessagingActor) {
  return runAsMessagingUser(actor, async (context) => {
    const rooms = (await roomsForContext(context)).slice(0, 50);
    const pages = await mapWithConcurrency(rooms, 4, (room) =>
      context.client.listStarredMessages(context.credentials, room.id, {
        count: 100,
      }),
    );
    const roomById = new Map(rooms.map((room) => [room.id, room]));
    return {
      messages: pages
        .flatMap((page) => page.messages)
        .flatMap((message) => {
          const room = roomById.get(message.roomId);
          return room
            ? [
                {
                  message,
                  room: {
                    displayName: room.displayName,
                    id: room.id,
                    kind: room.kind,
                  },
                },
              ]
            : [];
        })
        .sort(
          (left, right) =>
            right.message.sentAt.localeCompare(left.message.sentAt) ||
            right.message.id.localeCompare(left.message.id),
        ),
    };
  });
}

function escapeMarkdownLabel(value: string) {
  return value.replace(/[\\[\]*_`]/g, "\\$&");
}

function forwardedMessageText(
  source: RocketChatMessage,
  sourceRoom: RocketChatRoom,
  comment?: string,
) {
  const normalizedComment = comment?.normalize("NFKC").trim();
  if (normalizedComment && normalizedComment.length > 1_000) {
    throw new MessagingError(
      "Forward comments must be 1,000 characters or fewer.",
      400,
      "invalid_forward_comment",
    );
  }
  const footer = `> — **${escapeMarkdownLabel(source.sender.name)}** in **${escapeMarkdownLabel(sourceRoom.displayName)}** · [View original](${messagePermalinkPath(sourceRoom.id, source.id)})`;
  const prefix = normalizedComment ? `${normalizedComment}\n\n` : "";
  const build = (text: string) =>
    `${prefix}${text
      .split(/\r?\n/)
      .map((line) => `> ${line}`)
      .join("\n")}\n>\n${footer}`;
  const original = source.text.trim() || "(No message text)";
  let formatted = build(original);
  if (formatted.length > 5_000) {
    const overflow = formatted.length - 5_000;
    const shortened = `${original.slice(0, Math.max(1, original.length - overflow - 1)).trimEnd()}…`;
    formatted = build(shortened);
  }
  if (formatted.length > 5_000) {
    throw new MessagingError(
      "This message is too long to forward with attribution.",
      400,
      "invalid_forward_message",
    );
  }
  return formatted;
}

export async function forwardMessagingMessage(
  actor: MessagingActor,
  fromRoomId: string,
  messageId: string,
  toRoomId: string,
  comment?: string,
) {
  const sourceTarget = normalizeMessageTarget(fromRoomId, messageId);
  const normalizedTargetRoomId = normalizeRoomId(toRoomId);
  return runAsMessagingUser(actor, async (context) => {
    const rooms = await roomsForContext(context);
    const sourceRoom = findJoinedRoom(rooms, sourceTarget.roomId);
    const targetRoom = findJoinedRoom(rooms, normalizedTargetRoomId);
    const source = await context.client.getMessage(
      context.credentials,
      sourceRoom.id,
      sourceTarget.messageId,
    );
    const text = forwardedMessageText(source, sourceRoom, comment);
    const message = await context.client.sendMessage(
      context.credentials,
      targetRoom.id,
      text,
    );
    return { message, sourceMessageId: source.id, toRoomId: targetRoom.id };
  });
}

export function normalizeMessagingChannelName(name: string) {
  const normalized = name
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase("en")
    .replace(/\s+/g, "-");
  if (!/^[a-z0-9][a-z0-9._-]{1,78}[a-z0-9]$/.test(normalized)) {
    throw new MessagingError(
      "Channel names must be 3–80 characters using letters, numbers, dots, dashes, or underscores.",
      400,
      "invalid_channel_name",
    );
  }
  return normalized;
}

export async function createMessagingChannel(
  actor: MessagingActor,
  name: string,
  memberUserIds: string[] = [],
) {
  return createChannelWithMembers(actor, { memberUserIds, name });
}

function requireRoomSettingsRole(room: RocketChatRoom) {
  if (room.kind === "direct") {
    throw new MessagingError(
      "Direct-message rooms do not have channel settings.",
      400,
      "invalid_room_type",
    );
  }
  if (!room.actorRoles.some((role) => role === "owner" || role === "moderator")) {
    throw messagingForbidden(
      "Only room owners and moderators can change channel settings.",
    );
  }
}

function requireRoomMemberManagementRole(room: RocketChatRoom) {
  if (room.kind === "direct") {
    throw new MessagingError(
      "Direct-message rooms do not have removable members.",
      400,
      "invalid_room_type",
    );
  }
  if (!room.actorRoles.some((role) => role === "owner" || role === "moderator")) {
    throw messagingForbidden("Only room owners and moderators can remove members.");
  }
}

export async function updateMessagingRoomSettings(
  actor: MessagingActor,
  roomId: string,
  input: { description?: string; name?: string; topic?: string },
) {
  const normalizedRoomId = normalizeRoomId(roomId);
  if (
    input.name === undefined &&
    input.topic === undefined &&
    input.description === undefined
  ) {
    throw new MessagingError(
      "Provide at least one channel setting to update.",
      400,
      "invalid_room_settings",
    );
  }
  const settings = {
    ...(input.name !== undefined
      ? { name: normalizeMessagingChannelName(input.name) }
      : {}),
    ...(input.topic !== undefined
      ? {
          topic: input.topic.normalize("NFKC").trim(),
        }
      : {}),
    ...(input.description !== undefined
      ? {
          description: input.description.normalize("NFKC").trim(),
        }
      : {}),
  };
  if ((settings.topic?.length ?? 0) > 250 || (settings.description?.length ?? 0) > 1_000) {
    throw new MessagingError(
      "Topic must be 250 characters or fewer and description 1,000 characters or fewer.",
      400,
      "invalid_room_settings",
    );
  }
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    requireRoomSettingsRole(room);
    const changedSettings = {
      ...(settings.name !== undefined && settings.name !== room.name
        ? { name: settings.name }
        : {}),
      ...(settings.topic !== undefined && settings.topic !== room.topic
        ? { topic: settings.topic }
        : {}),
      ...(settings.description !== undefined &&
      settings.description !== room.description
        ? { description: settings.description }
        : {}),
    };
    if (Object.keys(changedSettings).length > 0) {
      await context.client.updateRoomSettings(
        context.credentials,
        room,
        changedSettings.name
          ? { ...changedSettings, name: providerRoomName(actor.organizationId, changedSettings.name) }
          : changedSettings,
      );
      if (changedSettings.name && room.kind === "channel" && isMultiTenant()) {
        await prisma.messagingChannel.update({
          data: { name: changedSettings.name },
          where: { organizationId: actor.organizationId, roomId: room.id },
        });
      }
    }
    return mapMessagingRoom(
      {
        ...room,
        ...(changedSettings.name !== undefined
          ? { displayName: changedSettings.name, name: changedSettings.name }
          : {}),
        ...(changedSettings.topic !== undefined
          ? { topic: changedSettings.topic }
          : {}),
        ...(changedSettings.description !== undefined
          ? { description: changedSettings.description }
          : {}),
      },
      {
        priority: await messagingRoomPriorityForRoom(actor, room.id),
      },
    );
  });
}

function throwCleanHistoryPermissionError(error: unknown): never {
  if (
    error instanceof RocketChatError &&
    error.status !== 429 &&
    (error.status === 403 || /clean-channel-history|not allowed|permission/i.test(error.message))
  ) {
    throw new MessagingError(
      "Rocket.Chat denied this action. Grant the `clean-channel-history` permission to clear conversation history.",
      403,
      "messaging_clean_history_permission_required",
      { cause: error },
    );
  }
  throw error;
}

export async function clearMessagingRoomHistory(actor: MessagingActor, roomId: string) {
  const normalizedRoomId = normalizeRoomId(roomId);
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    requireRoomSettingsRole(room);
    try {
      await context.client.clearRoomHistory(context.credentials, room.id);
    } catch (error) {
      throwCleanHistoryPermissionError(error);
    }
    return { roomId: room.id };
  });
}

export async function clearConversationHistory(actor: MessagingActor, roomId: string) {
  return clearMessagingRoomHistory(actor, roomId);
}

export async function leaveMessagingRoom(actor: MessagingActor, roomId: string) {
  const normalizedRoomId = normalizeRoomId(roomId);
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    if (room.kind === "direct") {
      await context.client.closeDirectMessage(context.credentials, room.id);
    } else {
      await context.client.leaveRoom(context.credentials, room);
    }
    await prisma.$transaction([
      prisma.messagingRoomListMembership.deleteMany({
        where: { list: { organizationId: actor.organizationId }, roomId: room.id, userId: actor.id },
      }),
      prisma.messagingRoomPreference.deleteMany({
        where: { organizationId: actor.organizationId, roomId: room.id, userId: actor.id },
      }),
    ]);
    return { kind: room.kind, roomId: room.id };
  });
}

export async function leaveConversation(actor: MessagingActor, roomId: string) {
  return leaveMessagingRoom(actor, roomId);
}

export async function listMessagingRoomMembers(actor: MessagingActor, roomId: string) {
  const normalizedRoomId = normalizeRoomId(roomId);
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    const members = await context.client.listRoomMembers(context.credentials, room);
    const presence = await context.client.getPresence(
      context.credentials,
      members.map((member) => member.id),
    );
    const presenceById = new Map(
      presence.map((entry) => [entry.userId, entry]),
    );
    // Member management routes resolve targets by portal `User.id`, but Rocket.Chat
    // only knows its own ids. Surface the portal id so clients can address members
    // without having to guess the mapping.
    const identities = await prisma.messagingIdentity.findMany({
      select: { rcUserId: true, userId: true },
      where: { organizationId: actor.organizationId, rcUserId: { in: members.map((member) => member.id) } },
    });
    const portalUserIdByRcUserId = new Map(
      identities.map((identity) => [identity.rcUserId, identity.userId]),
    );
    return {
      members: members.map((member) => {
        const currentPresence = presenceById.get(member.id);
        return {
          ...member,
          portalUserId: portalUserIdByRcUserId.get(member.id) ?? null,
          presence:
            member.id === context.identity.rcUserId
              ? viewerPresence(currentPresence?.status ?? member.presence)
              : currentPresence?.status ?? member.presence,
          statusText: currentPresence?.statusText ?? member.statusText,
        };
      }),
    };
  });
}

export async function saveMessagingRoomNotification(
  actor: MessagingActor,
  roomId: string,
  level: string,
) {
  const normalizedRoomId = normalizeRoomId(roomId);
  if (level !== "all" && level !== "mentions" && level !== "nothing") {
    throw new MessagingError(
      "Notification level must be all, mentions, or nothing.",
      400,
      "invalid_notification_level",
    );
  }
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    const notificationPreference = await context.client.saveRoomNotification(
      context.credentials,
      room.id,
      level satisfies MessagingNotificationLevel,
    );
    return { notificationPreference, roomId: room.id };
  });
}

export async function setMessagingPresenceStatus(
  actor: MessagingActor,
  status: string,
  statusText = "",
) {
  if (
    status !== "online" &&
    status !== "away" &&
    status !== "busy" &&
    status !== "offline"
  ) {
    throw new MessagingError(
      "Status must be online, away, busy, or offline.",
      400,
      "invalid_presence_status",
    );
  }
  const normalizedStatusText = statusText.normalize("NFKC").trim();
  if (normalizedStatusText.length > 120) {
    throw new MessagingError(
      "Status text must be 120 characters or fewer.",
      400,
      "invalid_status_text",
    );
  }
  return runAsMessagingUser(actor, async (context) => {
    await context.client.setUserStatus(
      context.credentials,
      status,
      normalizedStatusText,
    );
    return { status, statusText: normalizedStatusText };
  });
}

export async function getMessagingSelfStatus(actor: MessagingActor) {
  return runAsMessagingUser(actor, async (context) => {
    const [presence] = await context.client.getPresence(context.credentials, [
      context.identity.rcUserId,
    ]);
    return {
      status: viewerPresence(presence?.status),
      statusText: presence?.statusText ?? "",
    };
  });
}

export async function listPublicChannels(actor: MessagingActor, query = "") {
  const normalized = query.normalize("NFKC").trim();
  if (normalized.length > 80) {
    throw new MessagingError(
      "Channel search must be 80 characters or fewer.",
      400,
      "invalid_channel_search",
    );
  }
  return runAsMessagingUser(actor, async (context) => {
    const [joinedRooms, directory] = await Promise.all([
      roomsForContext(context),
      context.client.listPublicChannels(context.credentials, {
        count: 100,
        namePrefix: providerRoomPrefix(actor.organizationId),
        query: normalized,
      }),
    ]);
    const joinedIds = new Set(joinedRooms.map((room) => room.id));
    return {
      channels: await workspaceDirectory(
        actor.organizationId,
        directory.channels.filter((channel) => !joinedIds.has(channel.id)),
      ),
    };
  });
}

export async function joinPublicChannel(actor: MessagingActor, roomId: string) {
  const normalizedRoomId = roomId.trim();
  if (!normalizedRoomId || normalizedRoomId.length > 200) {
    throw new MessagingError("A valid room id is required.", 400, "invalid_room_id");
  }
  return runAsMessagingUser(actor, async (context) => {
    const channel = await requireWorkspaceChannel(actor.organizationId, normalizedRoomId);
    const existingRoom = (await roomsForContext(context)).find(
      (room) => room.id === normalizedRoomId,
    );
    if (existingRoom) {
      if (existingRoom.kind !== "channel") {
        throw new MessagingError(
          "Only public channels can be joined from the channel directory.",
          400,
          "invalid_room_type",
        );
      }
      return {
        ...existingRoom,
        priority: await messagingRoomPriorityForRoom(actor, existingRoom.id),
      };
    }
    const room = await context.client.joinPublicChannel(
      context.credentials,
      normalizedRoomId,
    );
    return {
      ...room,
      ...(channel ? { displayName: channel.name, name: channel.name } : {}),
      priority: await messagingRoomPriorityForRoom(actor, room.id),
    };
  });
}

export async function markMessagingRoomRead(actor: MessagingActor, roomId: string) {
  const normalizedRoomId = normalizeRoomId(roomId);
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    await context.client.markRoomRead(context.credentials, room.id);
    await prisma.messagingRoomPreference.updateMany({
      where: { organizationId: actor.organizationId, roomId: room.id, userId: actor.id },
      data: { markedUnreadAt: null },
    });
    return { roomId: room.id };
  });
}

export async function setMessagingRoomPriority(
  actor: MessagingActor,
  roomId: string,
  input: {
    favorited?: boolean;
    markedUnread?: boolean;
    pinned?: boolean;
  },
) {
  const normalizedRoomId = normalizeRoomId(roomId);
  if (
    input.favorited === undefined &&
    input.markedUnread === undefined &&
    input.pinned === undefined
  ) {
    throw new MessagingError(
      "Provide at least one room priority setting to update.",
      400,
      "invalid_arguments",
    );
  }

  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    const now = new Date();
    const markedUnreadAt =
      input.markedUnread === undefined ? undefined : input.markedUnread ? now : null;
    const preference = await prisma.messagingRoomPreference.upsert({
      where: {
        userId_organizationId_roomId: { organizationId: actor.organizationId, roomId: room.id, userId: actor.id },
      },
      create: {
        organizationId: actor.organizationId,
        favorited: input.favorited ?? false,
        markedUnreadAt: input.markedUnread ? now : null,
        pinned: input.pinned ?? false,
        roomId: room.id,
        userId: actor.id,
      },
      update: {
        ...(input.favorited !== undefined ? { favorited: input.favorited } : {}),
        ...(markedUnreadAt !== undefined ? { markedUnreadAt } : {}),
        ...(input.pinned !== undefined ? { pinned: input.pinned } : {}),
      },
      select: {
        favorited: true,
        markedUnreadAt: true,
        pinned: true,
      },
    });

    return {
      priority: mapMessagingRoomPriority(preference),
      roomId: room.id,
    };
  });
}

export async function listMessagingDirectory(actor: MessagingActor, query = "") {
  const organizationId = await requireOrganization(actor);
  const normalized = query.trim().slice(0, 80);
  const users = await prisma.user.findMany({
    orderBy: { name: "asc" },
    select: {
      email: true,
      id: true,
      messagingIdentities: { where: { organizationId }, select: { rcUserId: true, rcUsername: true } },
      name: true,
    },
    take: 50,
    where: {
      email: { not: { endsWith: GUEST_EMAIL_SUFFIX } },
      id: { not: actor.id },
      deactivatedAt: null, memberships: { some: { organizationId, deactivatedAt: null } },
      ...(normalized
        ? {
            OR: [
              { email: { contains: normalized, mode: "insensitive" as const } },
              { name: { contains: normalized, mode: "insensitive" as const } },
              {
                messagingIdentities: {
                  some: { organizationId, rcUsername: { contains: normalized, mode: "insensitive" as const } },
                },
              },
            ],
          }
        : {}),
    },
  });
  return runAsMessagingUser(actor, async (context) => {
    const presence = await context.client.getPresence(
      context.credentials,
      users.flatMap((user) =>
        user.messagingIdentities[0]?.rcUserId ? [user.messagingIdentities[0].rcUserId] : [],
      ),
    );
    const presenceById = new Map(
      presence.map((entry) => [entry.userId, entry.status]),
    );
    return users.map((user) => ({
      email: user.email,
      id: user.id,
      name: user.name,
      presence: user.messagingIdentities[0]?.rcUserId
        ? presenceById.get(user.messagingIdentities[0].rcUserId) ?? "offline"
        : "offline",
      username: user.messagingIdentities[0]?.rcUsername ?? null,
    }));
  });
}

export async function listMessagingMentionSuggestions(
  actor: MessagingActor,
  roomId: string,
  query = "",
) {
  const normalizedRoomId = roomId.trim();
  const normalized = query.normalize("NFKC").trim().slice(0, 80);
  if (!normalizedRoomId || normalizedRoomId.length > 200) {
    throw new MessagingError("A valid room id is required.", 400, "invalid_room_id");
  }
  const organizationId = await requireOrganization(actor);
  return runAsMessagingUser(actor, async (context) => {
    findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    const users = await prisma.user.findMany({
      orderBy: { name: "asc" },
      select: { email: true, id: true, name: true },
      take: 12,
      where: {
        email: { not: { endsWith: GUEST_EMAIL_SUFFIX } },
        id: { not: actor.id },
        deactivatedAt: null, memberships: { some: { organizationId, deactivatedAt: null } },
        ...(normalized
          ? {
              OR: [
                { email: { contains: normalized, mode: "insensitive" as const } },
                { name: { contains: normalized, mode: "insensitive" as const } },
                {
                  messagingIdentities: {
                    some: { organizationId,
                      rcUsername: {
                        contains: normalized,
                        mode: "insensitive" as const,
                      },
                    },
                  },
                },
              ],
            }
          : {}),
      },
    });
    const identities = await mapWithConcurrency(users, 4, (user) => ensureMessagingIdentity({ ...user, organizationId }));
    const suggestions: MessagingMentionSuggestionDto[] = identities.map(({ identity }, index) => ({
      id: users[index].id,
      kind: "person" as const,
      name: users[index].name,
      username: identity.rcUsername,
    }));
    // Agents added to this room can be @mentioned like people.
    const agents = await prisma.agent.findMany({
      select: { botRcUsername: true, id: true, name: true },
      take: 8,
      where: {
        archivedAt: null,
        botRcUsername: { not: null },
        installs: { some: { roomId: normalizedRoomId } },
        organizationId,
        status: "published",
        ...(normalized ? { name: { contains: normalized, mode: "insensitive" as const } } : {}),
      },
    });
    suggestions.unshift(
      ...agents.map((agent) => ({
        id: `agent:${agent.id}`,
        kind: "person" as const,
        name: agent.name,
        username: agent.botRcUsername!,
      })),
    );
    // A meeting's chat can always ask the shared meeting agent.
    const lowered = normalized.toLocaleLowerCase("en");
    if (
      (!lowered ||
        MEETING_AGENT_USERNAME.startsWith(lowered) ||
        MEETING_AGENT_DISPLAY_NAME.toLocaleLowerCase("en").includes(lowered)) &&
      (await prisma.meeting.count({ where: { messagingRoomId: normalizedRoomId } })) > 0
    ) {
      suggestions.unshift({
        id: "meeting-agent",
        kind: "person" as const,
        name: MEETING_AGENT_DISPLAY_NAME,
        username: MEETING_AGENT_USERNAME,
      });
    }
    if (await context.client.canUseMentionAll(context.credentials, normalizedRoomId)) {
      const specials = [
        { id: "special:all", kind: "special" as const, name: "Everyone", username: "all" },
        { id: "special:here", kind: "special" as const, name: "Online members", username: "here" },
      ].filter(
        (suggestion) =>
          !normalized ||
          suggestion.name.toLocaleLowerCase("en").includes(normalized.toLocaleLowerCase("en")) ||
          suggestion.username.includes(normalized.toLocaleLowerCase("en")),
      );
      suggestions.unshift(...specials);
    }
    return { suggestions };
  });
}

export async function listMentionHistory(
  actor: MessagingActor,
  options: { limit?: number; offset?: number } = {},
): Promise<MessagingMentionHistoryListDto> {
  const { limit, offset } = normalizeMessagingListOptions(options);
  const requiredPerRoom = limit + offset;
  return runAsMessagingUser(actor, async (context) => {
    const rooms = await withPortalDirectMessageNames(actor.organizationId, await roomsForContext(context));
    const pages = await mapWithConcurrency(rooms, 4, async (room) => {
      const messages: MessagingMessageDto[] = [];
      let roomOffset = 0;
      while (messages.length < requiredPerRoom) {
        const page = await context.client.listMentionedMessages(
          context.credentials,
          room,
          { count: Math.min(100, requiredPerRoom - messages.length), offset: roomOffset },
        );
        messages.push(...page.messages);
        if (!page.hasMore || page.messages.length === 0) break;
        roomOffset = page.offset + page.messages.length;
      }
      return { messages, room };
    });
    const seen = new Set<string>();
    const mentions = pages
      .flatMap(({ messages, room }) =>
        messages.flatMap((message) => {
          const key = `${room.id}:${message.id}`;
          if (seen.has(key)) return [];
          seen.add(key);
          return [
            {
              author: message.sender,
              messageId: message.id,
              roomDisplayName: room.displayName,
              roomId: room.id,
              sentAt: message.sentAt,
              text: message.text,
            },
          ];
        }),
      )
      .sort(
        (left, right) =>
          right.sentAt.localeCompare(left.sentAt) ||
          right.messageId.localeCompare(left.messageId),
      );
    return { mentions: mentions.slice(offset, offset + limit) };
  });
}

/**
 * Accept either a portal `User.id` or a Rocket.Chat user id/username and return the
 * portal id. Rocket.Chat ids never collide with portal cuids, so an identity match is
 * unambiguous; unmatched values pass through and fail the normal colleague lookup.
 */
async function resolvePortalUserId(organizationId: string, candidate: string) {
  const identity = await prisma.messagingIdentity.findFirst({
    select: { userId: true },
    where: { organizationId, OR: [{ rcUserId: candidate }, { rcUsername: candidate }] },
  });
  return identity?.userId ?? candidate;
}

async function getOrganizationColleague(
  actor: MessagingActor,
  targetUserId: string,
  organizationId?: string,
) {
  const scopedOrganizationId = organizationId ?? (await requireOrganization(actor));
  const target = await prisma.user.findFirst({
    select: { email: true, id: true, name: true },
    where: {
      id: targetUserId,
      deactivatedAt: null,
      memberships: { some: { organizationId: scopedOrganizationId, deactivatedAt: null } },
    },
  });
  if (!target || target.id === actor.id) {
    throw messagingNotFound("That colleague is unavailable.");
  }
  return { ...target, organizationId: scopedOrganizationId };
}

function messagingUserAvatarUrl(userId: string) {
  return `/api/profile/avatar/${encodeURIComponent(userId)}`;
}

function mapMessagingUserProfile(
  user: { email: string; id: string; name: string },
  identity: { rcUsername: string },
  presence?: RocketChatPresence,
): MessagingUserProfileDto {
  return {
    avatarUrl: messagingUserAvatarUrl(user.id),
    email: user.email,
    id: user.id,
    name: user.name,
    presence: presence?.status ?? "offline",
    statusText: presence?.statusText ?? "",
    username: identity.rcUsername,
  };
}

/**
 * Profile card for anyone in the viewer's organization, looked up by portal
 * user id or by Rocket.Chat user id (message senders carry the latter).
 * It also returns the viewer's own profile.
 */
export async function getMessagingPersonProfile(
  actor: MessagingActor,
  userId: string,
): Promise<MessagingUserProfileDto> {
  const normalizedUserId = userId.trim();
  if (!normalizedUserId || normalizedUserId.length > 200) {
    throw new MessagingError("Provide a valid colleague id.", 400, "invalid_user_id");
  }
  const organizationId = await requireOrganization(actor);
  const select = {
    department: true,
    email: true,
    id: true,
    jobTitle: true,
    name: true,
    timeZone: true,
  } as const;
  const inOrganization = { deactivatedAt: null, memberships: { some: { organizationId, deactivatedAt: null } } };
  const linked = await prisma.messagingIdentity.findFirst({
    select: { rcUserId: true, rcUsername: true, user: { select } },
    where: { organizationId, rcUserId: normalizedUserId, user: inOrganization },
  });
  const target =
    linked?.user ??
    (await prisma.user.findFirst({ select, where: { id: normalizedUserId, ...inOrganization } }));
  if (!target || target.email.toLocaleLowerCase("en").endsWith("@guest.openmeet.local")) {
    throw messagingNotFound("That colleague is unavailable.");
  }
  const identity = linked
    ? { rcUserId: linked.rcUserId, rcUsername: linked.rcUsername }
    : (await ensureMessagingIdentity({ ...target, organizationId })).identity;
  const self = target.id === actor.id;
  return runAsMessagingUser(actor, async (context) => {
    const [presence] = await context.client.getPresence(context.credentials, [identity.rcUserId]);
    const profile = mapMessagingUserProfile(target, identity, presence);
    return {
      ...profile,
      chatUserId: identity.rcUserId,
      department: target.department,
      jobTitle: target.jobTitle,
      presence: self ? viewerPresence(profile.presence) : profile.presence,
      self,
      timeZone: target.timeZone,
    };
  });
}

export async function getMeetingInfoForRoom(
  actor: MessagingActor,
  roomId: string,
): Promise<MessagingMeetingInfoDto> {
  const normalizedRoomId = normalizeRoomId(roomId);
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    const meeting = await prisma.meeting.findUnique({
      select: {
        agenda: true,
        attachments: {
          orderBy: { createdAt: "desc" },
          select: {
            contentType: true,
            createdAt: true,
            filename: true,
            id: true,
            sizeBytes: true,
            uploadedBy: { select: { id: true, name: true } },
          },
        },
        endedAt: true,
        id: true,
        invites: {
          orderBy: { email: "asc" },
          select: {
            email: true,
            id: true,
            isCoHost: true,
            name: true,
            optionality: true,
            respondedAt: true,
            rsvpStatus: true,
            status: true,
          },
        },
        organizer: { select: { email: true, id: true, name: true } },
        organizerId: true,
        recordings: {
          orderBy: { createdAt: "desc" },
          select: { id: true },
          take: 1,
          where: { status: "uploaded" },
        },
        scheduledAt: true,
        title: true,
      },
      where: { messagingRoomId: room.id, organizationId: actor.organizationId },
    });
    if (!meeting) throw messagingNotFound("No meeting is linked to this conversation.");
    const canManageMeeting = meeting.organizerId === actor.id;
    const participates =
      canManageMeeting ||
      meeting.invites.some(
        (invite) => invite.email.toLocaleLowerCase("en") === actor.email.toLocaleLowerCase("en"),
      );
    if (!participates) {
      throw messagingForbidden("Only meeting participants can view this meeting information.");
    }
    const { identity } = await ensureMessagingIdentity({ ...meeting.organizer, organizationId: actor.organizationId });
    const [presence] = await context.client.getPresence(context.credentials, [
      identity.rcUserId,
    ]);
    return {
      agenda: meeting.agenda,
      attachments: meeting.attachments.map((attachment) => ({
        contentType: attachment.contentType,
        createdAt: attachment.createdAt.toISOString(),
        filename: attachment.filename,
        id: attachment.id,
        sizeBytes: attachment.sizeBytes.toString(),
        uploadedBy: attachment.uploadedBy,
      })),
      endedAt: meeting.endedAt?.toISOString() ?? null,
      id: meeting.id,
      organizer: mapMessagingUserProfile(meeting.organizer, identity, presence),
      participants: meeting.invites.map((invite) => ({
        email: invite.email,
        id: invite.id,
        isCoHost: invite.isCoHost,
        name: invite.name,
        optionality: invite.optionality,
        respondedAt: canManageMeeting ? invite.respondedAt?.toISOString() ?? null : null,
        rsvpStatus: canManageMeeting ? invite.rsvpStatus : null,
        status: invite.status,
      })),
      recordingUrl: meeting.recordings[0]
        ? `/api/recordings/${encodeURIComponent(meeting.recordings[0].id)}/playback`
        : null,
      scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
      title: meeting.title,
    };
  });
}

function normalizeConversationMemberUserIds(memberUserIds: string[]) {
  const uniqueUserIds = [
    ...new Set(memberUserIds.map((userId) => userId.trim()).filter(Boolean)),
  ];
  if (uniqueUserIds.length > 20) {
    throw new MessagingError(
      "Select at most 20 colleagues.",
      400,
      "invalid_members",
    );
  }
  return uniqueUserIds;
}

async function resolveConversationMembers(
  actor: MessagingActor,
  memberUserIds: string[],
  organizationId: string,
) {
  const targets = await Promise.all(
    normalizeConversationMemberUserIds(memberUserIds).map((targetUserId) =>
      getOrganizationColleague(actor, targetUserId, organizationId),
    ),
  );
  const identities = await Promise.all(targets.map(ensureMessagingIdentity));
  return { usernames: identities.map(({ identity }) => identity.rcUsername) };
}

export async function createGroupConversation(
  actor: MessagingActor,
  input: { memberUserIds: string[]; name: string },
): Promise<MessagingRoom> {
  const name = normalizeMessagingChannelName(input.name);
  const organizationId = await requireOrganization(actor);
  const members = await resolveConversationMembers(
    actor,
    input.memberUserIds,
    organizationId,
  );
  return runAsMessagingUser(actor, async (context) => {
    const room = await context.client.createPrivateGroup(
      context.credentials,
      providerRoomName(organizationId, name),
      members.usernames,
    );
    return mapMessagingRoom({ ...room, displayName: name, name }, {
      groupName: name,
      kind: "group",
      priority: await messagingRoomPriorityForRoom(actor, room.id),
    });
  });
}

export async function createChannelWithMembers(
  actor: MessagingActor,
  input: { memberUserIds: string[]; name: string },
): Promise<MessagingRoom> {
  const name = normalizeMessagingChannelName(input.name);
  const organizationId = await requireOrganization(actor);
  const members = await resolveConversationMembers(
    actor,
    input.memberUserIds,
    organizationId,
  );
  return runAsMessagingUser(actor, async (context) => {
    const room = await context.client.createChannel(
      context.credentials,
      providerRoomName(organizationId, name),
      members.usernames,
    );
    if (isMultiTenant()) {
      await prisma.messagingChannel.create({ data: { name, organizationId, roomId: room.id } });
    }
    return mapMessagingRoom({ ...room, displayName: name, name }, {
      priority: await messagingRoomPriorityForRoom(actor, room.id),
    });
  });
}

export async function addChannelMembers(
  actor: MessagingActor,
  roomId: string,
  targetUserIds: string[],
) {
  const normalizedRoomId = roomId.trim();
  const uniqueTargetUserIds = [
    ...new Set(targetUserIds.map((userId) => userId.trim()).filter(Boolean)),
  ];
  if (
    !normalizedRoomId ||
    normalizedRoomId.length > 200 ||
    uniqueTargetUserIds.length === 0 ||
    uniqueTargetUserIds.length > 20
  ) {
    throw new MessagingError(
      "Provide a valid room and between 1 and 20 colleagues.",
      400,
      "invalid_members",
    );
  }
  return runAsMessagingUser(actor, async (context) => {
    const joinedRooms = await roomsForContext(context);
    const room = joinedRooms.find((candidate) => candidate.id === normalizedRoomId);
    if (!room) {
      throw messagingForbidden("Join this channel before adding members.");
    }
    if (room.kind === "direct") {
      throw new MessagingError(
        "Members cannot be added to a direct-message room.",
        400,
        "invalid_room_type",
      );
    }
    const organizationId = await requireOrganization(actor);
    const targets = await Promise.all(
      uniqueTargetUserIds.map((targetUserId) =>
        getOrganizationColleague(actor, targetUserId, organizationId),
      ),
    );
    const targetIdentities = await Promise.all(targets.map(ensureMessagingIdentity));
    // groups.invite only works for a member of the private group, which the
    // service account is not; the member adding people invites them directly.
    // In public channels owners and moderators invite as themselves too, so the
    // "added" line names them; other members go through the service account,
    // because Rocket.Chat only lets owners and moderators add people.
    const canInviteAsSelf =
      room.kind === "private" ||
      room.actorRoles.some((role) => role === "owner" || role === "moderator");
    let inviterCredentials = canInviteAsSelf
      ? context.credentials
      : await getMessagingAdminCredentials(context.client);
    for (const targetIdentity of targetIdentities) {
      try {
        await context.client.inviteUserToRoom(
          inviterCredentials,
          room,
          targetIdentity.identity.rcUserId,
        );
      } catch (error) {
        if (room.kind === "private" || inviterCredentials !== context.credentials) throw error;
        inviterCredentials = await getMessagingAdminCredentials(context.client);
        await context.client.inviteUserToRoom(
          inviterCredentials,
          room,
          targetIdentity.identity.rcUserId,
        );
      }
    }
    // Rocket.Chat counts the "added you" line as a mention, so a new member saw
    // a mention badge nobody wrote. Clear it as the new member; best effort.
    await Promise.all(
      targets.map(async (target) => {
        try {
          const session = await getMessagingUserSession({ ...target, organizationId });
          await session.client.markRoomRead(session.credentials, room.id);
        } catch (error) {
          console.warn("Could not clear the join mention for a new member", error);
        }
      }),
    );
    return { addedUserIds: targets.map((target) => target.id), roomId: normalizedRoomId };
  });
}

export async function removeGroupMember(
  actor: MessagingActor,
  roomId: string,
  userId: string,
) {
  const normalizedRoomId = normalizeRoomId(roomId);
  const normalizedUserId = userId.trim();
  if (!normalizedUserId || normalizedUserId.length > 200) {
    throw new MessagingError("Provide a valid colleague id.", 400, "invalid_members");
  }
  const organizationId = await requireOrganization(actor);
  // Callers may address a member by portal `User.id` or by the Rocket.Chat id/username
  // that member listings expose. Resolve the latter before the organization check so
  // both forms work; authorization is still enforced by getOrganizationColleague.
  const portalUserId = await resolvePortalUserId(organizationId, normalizedUserId);
  const target = await getOrganizationColleague(actor, portalUserId, organizationId);
  const { identity } = await ensureMessagingIdentity(target);
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    requireRoomMemberManagementRole(room);
    await context.client.removeUserFromRoom(context.credentials, room, identity.rcUserId);
    return { removedUserId: target.id, roomId: room.id };
  });
}

export async function openMessagingDirectMessage(
  actor: MessagingActor,
  targetUserIds: string[],
) {
  const uniqueTargetUserIds = [
    ...new Set(targetUserIds.map((userId) => userId.trim()).filter(Boolean)),
  ];
  if (uniqueTargetUserIds.length === 0 || uniqueTargetUserIds.length > 20) {
    throw new MessagingError(
      "Select between 1 and 20 colleagues.",
      400,
      "invalid_direct_message_members",
    );
  }
  const organizationId = await requireOrganization(actor);
  const targets = await Promise.all(
    uniqueTargetUserIds.map((targetUserId) =>
      getOrganizationColleague(actor, targetUserId, organizationId),
    ),
  );
  const targetIdentities = await Promise.all(targets.map(ensureMessagingIdentity));
  return runAsMessagingUser(actor, async (context) => {
    const created = await context.client.openDirectMessage(
      context.credentials,
      targetIdentities.map(({ identity }) => identity.rcUsername),
    );
    const refreshed = (await roomsForContext(context)).find(
      (room) => room.id === created.id,
    );
    const [room] = await withPortalDirectMessageNames(actor.organizationId, [refreshed ?? created]);
    const presence = await context.client.getPresence(
      context.credentials,
      room.peerUserIds,
    );
    const presenceById = new Map(
      presence.map((entry) => [entry.userId, entry.status]),
    );
    return mapMessagingRoom(room, {
      presence: roomPresence(room, presenceById),
      priority: await messagingRoomPriorityForRoom(actor, room.id),
    });
  });
}

/** In an AI thread every message not from the person is the assistant's. */
function aiSenderId(message: MessagingMessageDto, viewerRcUserId: string) {
  return message.sender.id === viewerRcUserId ? "" : message.sender.id;
}

/**
 * Search hits carry Rocket.Chat's internal room names (AI thread rooms,
 * meeting rooms, generated usernames for DMs). Resolve the names the sidebar
 * shows: AI thread titles, meeting titles and people's names.
 */
async function searchResultRoomLabels(actor: MessagingActor, rooms: RocketChatRoom[]) {
  const labels = new Map<string, { ai: boolean; displayName: string; hidden?: boolean }>();
  if (!rooms.length) return labels;
  const named = await withPortalDirectMessageNames(actor.organizationId, rooms);
  for (const room of named) labels.set(room.id, { ai: false, displayName: room.displayName });
  const privateRooms = rooms.filter((room) => room.kind === "private");
  if (!privateRooms.length) return labels;
  const meetings = await prisma.meeting.findMany({
    select: { messagingRoomId: true, title: true },
    where: { organizationId: actor.organizationId, messagingRoomId: { in: privateRooms.map((room) => room.id) } },
  });
  for (const meeting of meetings) {
    if (meeting.messagingRoomId && meeting.title.trim()) {
      labels.set(meeting.messagingRoomId, { ai: false, displayName: meeting.title.trim() });
    }
  }
  await Promise.all(
    privateRooms
      .filter((room) => room.name.startsWith(MESSAGING_AI_ROOM_NAME_PREFIX))
      .map(async (room) => {
        const conversation = await aiConversationForRoom(actor, room);
        // An AI room with no active conversation is archived, or not this
        // person's thread. The sidebar hides it, so search does too.
        if (!conversation) {
          labels.set(room.id, { ai: false, displayName: room.displayName, hidden: true });
          return;
        }
        labels.set(room.id, {
          ai: true,
          displayName: conversation.title?.trim() || MESSAGING_AI_ASSISTANT.name,
        });
      }),
  );
  return labels;
}

/**
 * Rocket.Chat's search matches any word, so "job board" also returned
 * "advisory board". Keep only messages that contain every word of the query.
 */
export function messageMatchesEveryWord(text: string, query: string) {
  const fold = (value: string) => value.normalize("NFKC").toLocaleLowerCase();
  const haystack = fold(text);
  return fold(query)
    .split(/\s+/u)
    // Quotes and punctuation around a word ("job, board.) are not part of it.
    .map((word) => word.replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, ""))
    .filter((word) => word.length > 1)
    .every((word) => haystack.includes(word));
}

export async function searchMessagingMessages(
  actor: MessagingActor,
  query: string,
  limit = 20,
  roomId?: string,
) {
  const normalized = query.trim();
  if (!normalized || normalized.length > 120) {
    throw new MessagingError("Search text must be between 1 and 120 characters.", 400, "invalid_search");
  }
  return runAsMessagingUser(actor, async (context) => {
    const joinedRooms = await roomsForContext(context);
    const normalizedRoomId = roomId === undefined ? undefined : normalizeRoomId(roomId);
    const searchableRooms = normalizedRoomId
      ? [findJoinedRoom(joinedRooms, normalizedRoomId)]
      : joinedRooms;
    // Filtered inside searchMessages, before its limit: filtering the
    // limited page could leave nothing although later matches qualified.
    const matches = await context.client.searchMessages(
      context.credentials,
      searchableRooms,
      normalized,
      limit,
      (message) => messageMatchesEveryWord(message.text, normalized),
    );
    const labels = await searchResultRoomLabels(
      actor,
      [...new Map(matches.map(({ room }) => [room.id, room])).values()],
    );
    return {
      query: normalized,
      results: matches.filter(({ room }) => !labels.get(room.id)?.hidden).map(({ message, room }) => {
        const label = labels.get(room.id);
        return {
          // OpenMeet AI replies are posted by the service account; show the assistant.
          message: label?.ai ? mapMessagingAiMessage(message, aiSenderId(message, context.identity.rcUserId)) : message,
          room: {
            displayName: label?.displayName ?? room.displayName,
            id: room.id,
            kind: label?.ai ? ("ai" as const) : room.kind,
          },
        };
      }),
    };
  });
}

export async function subscribeToMessagingRoom(
  actor: MessagingActor,
  roomId: string,
  onEvent: Parameters<
    Awaited<ReturnType<typeof getMessagingUserSession>>["client"]["subscribeToRoomEvents"]
  >[2],
  onError: Parameters<
    Awaited<ReturnType<typeof getMessagingUserSession>>["client"]["subscribeToRoomEvents"]
  >[3],
) {
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), roomId);
    // In an OpenMeet AI thread the reply streams by edits; present it as the
    // assistant, as history does.
    const assistantUserId = (await aiConversationForRoom(actor, room))
      ? (await getMessagingAdminCredentials(context.client)).userId
      : null;
    const asAssistant = (event: Parameters<typeof onEvent>[0]): Parameters<typeof onEvent>[0] =>
      assistantUserId && (event.type === "message.created" || event.type === "message.updated")
        ? { ...event, message: mapMessagingAiMessage(event.message, assistantUserId) }
        : event;
    // System events get display names before they are sent; the chain keeps
    // events in the order Rocket.Chat delivered them.
    let pending: Promise<void> = Promise.resolve();
    const subscription = context.client.subscribeToRoomEvents(
      context.credentials,
      roomId,
      (event) => {
        pending = pending
          .then(async () => onEvent(asAssistant(await withSystemEventNames(actor.organizationId, event))))
          .catch((error) => console.warn("[messaging] room event dropped", error));
      },
      onError,
    );
    try {
      await subscription.ready;
      return { close: subscription.close };
    } catch (error) {
      subscription.close();
      throw error;
    }
  });
}

export async function setMessagingTyping(
  actor: MessagingActor,
  roomId: string,
  typing: boolean,
) {
  const normalizedRoomId = roomId.trim();
  if (!normalizedRoomId || normalizedRoomId.length > 200) {
    throw new MessagingError("A valid room id is required.", 400, "invalid_room_id");
  }
  return runAsMessagingUser(actor, async (context) => {
    const room = findJoinedRoom(await roomsForContext(context), normalizedRoomId);
    await context.client.sendRoomUserActivity(
      context.credentials,
      room.id,
      typing,
      actor.name,
    );
    return { roomId: room.id, typing };
  });
}

function normalizeDestination(value: string) {
  return value.normalize("NFKC").trim().toLocaleLowerCase("en");
}

export async function inspectMessagingDestination(
  actor: MessagingActor,
  channelOrUser: string,
): Promise<MessagingDestination> {
  const query = normalizeDestination(channelOrUser);
  if (!query || query.length > 200) {
    throw new MessagingError("channelOrUser is required.", 400, "invalid_destination");
  }
  const roomMatch = await runAsMessagingUser(actor, async (context) => {
    const rooms = await roomsForContext(context);
    const channelQuery = query.replace(/^#/, "");
    const userQuery = query.replace(/^@/, "");
    return rooms.find((room) => {
      if (room.kind === "direct") {
        return (
          room.id.toLocaleLowerCase("en") === query ||
          room.peerUsernames.some(
            (username) => username.toLocaleLowerCase("en") === userQuery,
          ) ||
          room.displayName.toLocaleLowerCase("en") === userQuery
        );
      }
      return (
        room.id.toLocaleLowerCase("en") === query ||
        room.name.toLocaleLowerCase("en") === channelQuery ||
        room.displayName.toLocaleLowerCase("en") === channelQuery
      );
    });
  });
  if (roomMatch) {
    return {
      displayName: roomMatch.displayName,
      kind: roomMatch.kind,
      requiresDmConsent: false,
      roomId: roomMatch.id,
      targetUserId: null,
    };
  }

  if (!query.startsWith("@")) {
    throw messagingNotFound("No joined channel matched that destination. Use #channel or @username.");
  }
  const userQuery = query.slice(1);
  const directory = await listMessagingDirectory(actor, userQuery);
  const exact = directory.filter(
    (person) =>
      person.email.toLocaleLowerCase("en") === userQuery ||
      person.name.toLocaleLowerCase("en") === userQuery ||
      person.username?.toLocaleLowerCase("en") === userQuery,
  );
  const matches = exact.length ? exact : directory;
  if (matches.length === 0) throw messagingNotFound("No colleague matched that username.");
  if (matches.length > 1) {
    throw new MessagingError(
      `That direct-message target is ambiguous: ${matches
        .slice(0, 5)
        .map((person) => `${person.name} <${person.email}>`)
        .join(", ")}`,
      409,
      "ambiguous_destination",
    );
  }
  return {
    displayName: matches[0].name,
    kind: "direct",
    requiresDmConsent: true,
    roomId: null,
    targetUserId: matches[0].id,
  };
}

export async function sendMessagingToDestination(
  actor: MessagingActor,
  destination: MessagingDestination,
  text: string,
  dmConsent: boolean,
) {
  let roomId = destination.roomId;
  if (!roomId) {
    if (!destination.targetUserId || !dmConsent) {
      throw new MessagingError(
        "Opening a new direct-message conversation requires explicit dmConsent=true.",
        400,
        "dm_consent_required",
      );
    }
    roomId = (await openMessagingDirectMessage(actor, [destination.targetUserId])).id;
  }
  const message = await sendMessagingMessage(actor, roomId, text);
  return { destination: { ...destination, roomId }, message };
}

export type MessagingApiUser = CurrentUser;

export async function requireFullMessagingSession(user: MessagingApiUser) {
  if (user.sessionScope !== "full") {
    throw messagingForbidden("Full portal access is required.");
  }
  if (!getMessagingAvailability().available) throw messagingUnavailable();
  await requireOrganization(user);
  return user;
}
