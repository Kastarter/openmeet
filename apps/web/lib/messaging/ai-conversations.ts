import "server-only";

import { randomBytes } from "node:crypto";

import type { AiConversation, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { MessagingError } from "@/lib/messaging/errors";

/**
 * Rocket.Chat stays the transport for OpenMeet AI threads, but Postgres owns
 * their identity. Room names are STORED rather than derived, so the original
 * single `openmeet-ai-<userId>` room is adopted as an ordinary thread without
 * renaming anything in Rocket.Chat.
 */
export const LEGACY_AI_ROOM_NAME_PREFIX = "openmeet-ai-";
export const AI_CONVERSATION_TITLE_MAX_LENGTH = 160;
export const AI_CONVERSATION_ROOM_NAME_MAX_LENGTH = 200;
export const DEFAULT_AI_CONVERSATION_TITLE = "New chat";
const MAX_ACTIVE_AI_CONVERSATIONS = 100;
const DERIVED_TITLE_MAX_LENGTH = 60;

export type AiConversationRecord = Pick<
  AiConversation,
  | "archivedAt"
  | "createdAt"
  | "id"
  | "lastMessageAt"
  | "organizationId"
  | "rcRoomId"
  | "rcRoomName"
  | "title"
  | "titleSetByUser"
  | "updatedAt"
  | "userId"
>;

const AI_CONVERSATION_SELECT = {
  archivedAt: true,
  createdAt: true,
  id: true,
  lastMessageAt: true,
  organizationId: true,
  rcRoomId: true,
  rcRoomName: true,
  title: true,
  titleSetByUser: true,
  updatedAt: true,
  userId: true,
} satisfies Prisma.AiConversationSelect;

export function legacyAiRoomName(userId: string) {
  return `${LEGACY_AI_ROOM_NAME_PREFIX}${userId}`;
}

/**
 * New threads do not encode the user id, because a cuid plus the prefix can
 * exceed what Rocket.Chat accepts as a channel name for long ids. Ownership is
 * resolved through Postgres, which is authoritative, not by parsing the name.
 */
export function generateAiRoomName(userId: string) {
  const slug = userId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 11).toLowerCase();
  const suffix = randomBytes(8).toString("hex");
  return `${LEGACY_AI_ROOM_NAME_PREFIX}${slug || "user"}-${suffix}`;
}

export function normalizeAiConversationTitle(value: string) {
  const normalized = value.replace(/\s+/gu, " ").trim();
  if (!normalized) {
    throw new MessagingError("Provide a conversation title.", 400, "invalid_arguments");
  }
  return normalized.slice(0, AI_CONVERSATION_TITLE_MAX_LENGTH);
}

/**
 * The first thing a user says is a better thread label than any id, and it is
 * available with no extra model call. Users can still rename a thread, and a
 * user-set title is never overwritten.
 */
export function deriveAiConversationTitle(firstMessage: string) {
  const firstLine = firstMessage
    .replace(/\s+/gu, " ")
    .trim()
    .slice(0, DERIVED_TITLE_MAX_LENGTH * 2);
  if (!firstLine) return DEFAULT_AI_CONVERSATION_TITLE;
  if (firstLine.length <= DERIVED_TITLE_MAX_LENGTH) return firstLine;
  const clipped = firstLine.slice(0, DERIVED_TITLE_MAX_LENGTH);
  const lastSpace = clipped.lastIndexOf(" ");
  const stem = lastSpace > DERIVED_TITLE_MAX_LENGTH / 2 ? clipped.slice(0, lastSpace) : clipped;
  return `${stem.trimEnd()}…`;
}

export async function listAiConversationsForUser(
  userId: string,
  { includeArchived = false }: { includeArchived?: boolean } = {},
): Promise<AiConversationRecord[]> {
  return prisma.aiConversation.findMany({
    orderBy: [{ lastMessageAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
    select: AI_CONVERSATION_SELECT,
    take: MAX_ACTIVE_AI_CONVERSATIONS,
    where: { userId, ...(includeArchived ? {} : { archivedAt: null }) },
  });
}

export async function getAiConversationForUser(
  userId: string,
  conversationId: string,
): Promise<AiConversationRecord | null> {
  const trimmed = conversationId.trim();
  if (!trimmed) return null;
  return prisma.aiConversation.findFirst({
    select: AI_CONVERSATION_SELECT,
    where: { id: trimmed, userId },
  });
}

export async function getAiConversationByRoomName(
  userId: string,
  rcRoomName: string,
): Promise<AiConversationRecord | null> {
  const trimmed = rcRoomName.trim();
  if (!trimmed) return null;
  return prisma.aiConversation.findFirst({
    select: AI_CONVERSATION_SELECT,
    where: { rcRoomName: trimmed, userId },
  });
}

export async function requireAiConversationForUser(
  userId: string,
  conversationId: string,
): Promise<AiConversationRecord> {
  const conversation = await getAiConversationForUser(userId, conversationId);
  if (!conversation) {
    throw new MessagingError("That conversation is unavailable.", 404, "messaging_not_found");
  }
  return conversation;
}

export async function countActiveAiConversations(userId: string) {
  return prisma.aiConversation.count({ where: { archivedAt: null, userId } });
}

export async function registerAiConversation(input: {
  organizationId: string;
  rcRoomId: string | null;
  rcRoomName: string;
  title: string;
  titleSetByUser?: boolean;
  userId: string;
}): Promise<AiConversationRecord> {
  return prisma.aiConversation.create({
    data: {
      organizationId: input.organizationId,
      rcRoomId: input.rcRoomId,
      rcRoomName: input.rcRoomName.slice(0, AI_CONVERSATION_ROOM_NAME_MAX_LENGTH),
      title: input.title.slice(0, AI_CONVERSATION_TITLE_MAX_LENGTH),
      titleSetByUser: input.titleSetByUser ?? false,
      userId: input.userId,
    },
    select: AI_CONVERSATION_SELECT,
  });
}

/**
 * Adopting the pre-existing room is idempotent under concurrent first loads:
 * the unique `rcRoomName` turns a duplicate insert into a read.
 */
export async function adoptAiConversation(input: {
  organizationId: string;
  rcRoomId: string | null;
  rcRoomName: string;
  title: string;
  userId: string;
}): Promise<AiConversationRecord> {
  const existing = await prisma.aiConversation.findUnique({
    select: AI_CONVERSATION_SELECT,
    where: { rcRoomName: input.rcRoomName },
  });
  if (existing) {
    if (existing.userId !== input.userId) {
      throw new MessagingError(
        "That conversation is unavailable.",
        404,
        "messaging_not_found",
      );
    }
    return existing;
  }

  try {
    return await registerAiConversation({ ...input, titleSetByUser: false });
  } catch (error) {
    const conflict = await prisma.aiConversation.findUnique({
      select: AI_CONVERSATION_SELECT,
      where: { rcRoomName: input.rcRoomName },
    });
    if (conflict && conflict.userId === input.userId) return conflict;
    throw error;
  }
}

export async function renameAiConversationForUser(
  userId: string,
  conversationId: string,
  title: string,
): Promise<AiConversationRecord> {
  const normalized = normalizeAiConversationTitle(title);
  await requireAiConversationForUser(userId, conversationId);
  const updated = await prisma.aiConversation.updateMany({
    data: { title: normalized, titleSetByUser: true },
    where: { id: conversationId, userId },
  });
  if (!updated.count) {
    throw new MessagingError("That conversation is unavailable.", 404, "messaging_not_found");
  }
  return requireAiConversationForUser(userId, conversationId);
}

export async function archiveAiConversationForUser(
  userId: string,
  conversationId: string,
): Promise<AiConversationRecord> {
  await requireAiConversationForUser(userId, conversationId);
  await prisma.aiConversation.updateMany({
    data: { archivedAt: new Date() },
    where: { archivedAt: null, id: conversationId, userId },
  });
  return requireAiConversationForUser(userId, conversationId);
}

export async function restoreAiConversationForUser(
  userId: string,
  conversationId: string,
): Promise<AiConversationRecord> {
  await requireAiConversationForUser(userId, conversationId);
  await prisma.aiConversation.updateMany({
    data: { archivedAt: null },
    where: { id: conversationId, userId },
  });
  return requireAiConversationForUser(userId, conversationId);
}

/**
 * Records the Rocket.Chat room id the first time it is observed, and applies a
 * derived title only while the thread is still unnamed by its owner.
 */
export async function reconcileAiConversation(input: {
  conversationId: string;
  derivedTitle?: string;
  lastMessageAt?: Date;
  rcRoomId?: string | null;
  userId: string;
}) {
  const data: Prisma.AiConversationUpdateManyMutationInput = {};
  if (input.rcRoomId) data.rcRoomId = input.rcRoomId;
  if (input.lastMessageAt) data.lastMessageAt = input.lastMessageAt;
  if (Object.keys(data).length) {
    await prisma.aiConversation.updateMany({
      data,
      where: { id: input.conversationId, userId: input.userId },
    });
  }
  if (input.derivedTitle) {
    await prisma.aiConversation.updateMany({
      data: { title: input.derivedTitle.slice(0, AI_CONVERSATION_TITLE_MAX_LENGTH) },
      where: { id: input.conversationId, titleSetByUser: false, userId: input.userId },
    });
  }
}

export function assertAiConversationCapacity(activeCount: number) {
  if (activeCount >= MAX_ACTIVE_AI_CONVERSATIONS) {
    throw new MessagingError(
      `You can keep up to ${MAX_ACTIVE_AI_CONVERSATIONS} OpenMeet AI chats. Archive one to start another.`,
      409,
      "ai_conversation_limit",
    );
  }
}

export type AiConversationIndex = {
  byId: Map<string, AiConversationRecord>;
  byRoomName: Map<string, AiConversationRecord>;
};

export function buildAiConversationIndex(
  conversations: readonly AiConversationRecord[],
): AiConversationIndex {
  return {
    byId: new Map(conversations.map((conversation) => [conversation.id, conversation])),
    byRoomName: new Map(
      conversations.map((conversation) => [conversation.rcRoomName, conversation]),
    ),
  };
}

export const EMPTY_AI_CONVERSATION_INDEX: AiConversationIndex = Object.freeze({
  byId: new Map<string, AiConversationRecord>(),
  byRoomName: new Map<string, AiConversationRecord>(),
});
