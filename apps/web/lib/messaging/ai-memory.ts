import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { summarizeActiveAiDrafts } from "@/lib/messaging/ai-drafts";

/**
 * Cross-conversation recall. Without this the assistant is amnesiac between
 * threads: a draft discussed in one chat is invisible from another, and "change
 * it" has nothing to resolve against.
 *
 * Turns are mirrored here rather than read back from Rocket.Chat because
 * answering one question would otherwise require listing every AI room and
 * paging its history over REST.
 */
const MAX_TURN_CONTENT_LENGTH = 8_000;
const MAX_SEARCH_TERMS = 6;
const MAX_SNIPPET_LENGTH = 400;
const MIN_SEARCH_TERM_LENGTH = 2;

export type AiTurnRole = "assistant" | "user";

export type AiTurnMatch = {
  conversationId: string;
  conversationTitle: string;
  createdAt: Date;
  role: AiTurnRole;
  snippet: string;
};

export type AiConversationGist = {
  conversationId: string;
  lastActivityAt: Date | null;
  lastAssistantMessage: string;
  lastUserMessage: string;
  title: string;
};

function clampTurnContent(value: string) {
  const normalized = value.replace(/\r\n/gu, "\n").trim();
  return normalized.length > MAX_TURN_CONTENT_LENGTH
    ? normalized.slice(0, MAX_TURN_CONTENT_LENGTH)
    : normalized;
}

function snippetAround(content: string, terms: readonly string[]) {
  const normalized = content.replace(/\s+/gu, " ").trim();
  if (normalized.length <= MAX_SNIPPET_LENGTH) return normalized;

  const lowered = normalized.toLowerCase();
  const firstHit = terms
    .map((term) => lowered.indexOf(term.toLowerCase()))
    .filter((index) => index >= 0)
    .sort((left, right) => left - right)[0];
  if (firstHit === undefined) return `${normalized.slice(0, MAX_SNIPPET_LENGTH)}…`;

  const start = Math.max(0, firstHit - Math.floor(MAX_SNIPPET_LENGTH / 3));
  const slice = normalized.slice(start, start + MAX_SNIPPET_LENGTH);
  return `${start > 0 ? "…" : ""}${slice}${start + MAX_SNIPPET_LENGTH < normalized.length ? "…" : ""}`;
}

export function tokenizeAiSearchQuery(query: string) {
  return [
    ...new Set(
      query
        .toLowerCase()
        .split(/[^\p{L}\p{N}@._-]+/u)
        .map((term) => term.trim())
        .filter((term) => term.length >= MIN_SEARCH_TERM_LENGTH),
    ),
  ].slice(0, MAX_SEARCH_TERMS);
}

/**
 * Idempotent on `(conversationId, rcMessageId)` so a retried send cannot
 * duplicate a turn, and a turn whose Rocket.Chat write is not yet known still
 * records with a null message id.
 */
export async function recordAiTurn(input: {
  content: string;
  conversationId: string;
  rcMessageId?: string | null;
  role: AiTurnRole;
  organizationId: string;
  userId: string;
}) {
  const content = clampTurnContent(input.content);
  if (!content) return null;
  const rcMessageId = input.rcMessageId?.trim() || null;

  if (!rcMessageId) {
    return prisma.aiConversationTurn.create({
      data: {
        content,
        conversationId: input.conversationId,
        rcMessageId: null,
        role: input.role,
        organizationId: input.organizationId,
        userId: input.userId,
      },
      select: { id: true },
    });
  }

  return prisma.aiConversationTurn.upsert({
    create: {
      content,
      conversationId: input.conversationId,
      rcMessageId,
      role: input.role,
      organizationId: input.organizationId,
      userId: input.userId,
    },
    select: { id: true },
    update: { content },
    where: {
      conversationId_rcMessageId: { conversationId: input.conversationId, rcMessageId },
      organizationId: input.organizationId,
      userId: input.userId,
    },
  });
}

/**
 * Best-effort: a failed mirror degrades recall but must never break the reply
 * the user is waiting on.
 */
export async function recordAiTurnSafely(input: Parameters<typeof recordAiTurn>[0]) {
  try {
    return await recordAiTurn(input);
  } catch (error) {
    console.error("Failed to mirror OpenMeet AI turn", error);
    return null;
  }
}

export async function searchAiConversationTurns(input: {
  excludeConversationId?: string;
  limit: number;
  query: string;
  organizationId: string;
  userId: string;
}): Promise<AiTurnMatch[]> {
  const terms = tokenizeAiSearchQuery(input.query);
  if (!terms.length) return [];

  const baseWhere: Prisma.AiConversationTurnWhereInput = {
    organizationId: input.organizationId,
    userId: input.userId,
    ...(input.excludeConversationId
      ? { conversationId: { not: input.excludeConversationId } }
      : {}),
  };
  const select = {
    content: true,
    conversation: { select: { id: true, title: true } },
    createdAt: true,
    role: true,
  } satisfies Prisma.AiConversationTurnSelect;
  const orderBy = { createdAt: "desc" } as const;

  // Require every term first; fall back to any term so a wordy question still
  // recalls the thread it refers to.
  const strict = await prisma.aiConversationTurn.findMany({
    orderBy,
    select,
    take: input.limit,
    where: {
      ...baseWhere,
      AND: terms.map((term) => ({
        content: { contains: term, mode: "insensitive" as const },
      })),
    },
  });
  const rows = strict.length
    ? strict
    : await prisma.aiConversationTurn.findMany({
        orderBy,
        select,
        take: input.limit,
        where: {
          ...baseWhere,
          OR: terms.map((term) => ({
            content: { contains: term, mode: "insensitive" as const },
          })),
        },
      });

  return rows.map((row) => ({
    conversationId: row.conversation.id,
    conversationTitle: row.conversation.title,
    createdAt: row.createdAt,
    role: row.role,
    snippet: snippetAround(row.content, terms),
  }));
}

/**
 * A compact picture of the user's other threads, injected into every request so
 * an ambiguous reference resolves without spending a tool round-trip on it.
 */
export async function summarizeOtherAiConversations(input: {
  currentConversationId?: string;
  limit: number;
  organizationId: string;
  userId: string;
}): Promise<AiConversationGist[]> {
  const conversations = await prisma.aiConversation.findMany({
    orderBy: [{ lastMessageAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
    select: {
      id: true,
      lastMessageAt: true,
      title: true,
      turns: {
        orderBy: { createdAt: "desc" },
        select: { content: true, role: true },
        take: 6,
      },
    },
    take: input.limit,
    where: {
      archivedAt: null,
      organizationId: input.organizationId,
      userId: input.userId,
      ...(input.currentConversationId ? { id: { not: input.currentConversationId } } : {}),
    },
  });

  return conversations
    .filter((conversation) => conversation.turns.length > 0)
    .map((conversation) => {
      const lastUser = conversation.turns.find((turn) => turn.role === "user");
      const lastAssistant = conversation.turns.find((turn) => turn.role === "assistant");
      return {
        conversationId: conversation.id,
        lastActivityAt: conversation.lastMessageAt,
        lastAssistantMessage: lastAssistant ? snippetAround(lastAssistant.content, []) : "",
        lastUserMessage: lastUser ? snippetAround(lastUser.content, []) : "",
        title: conversation.title,
      };
    });
}

/**
 * Assembles the digest folded into every assistant request.
 *
 * Fails soft: losing recall degrades an answer, but must never fail the reply
 * the employee is waiting on.
 */
export async function loadAssistantWorkspaceContext(input: {
  currentConversationId?: string;
  organizationId: string;
  userId: string;
}) {
  try {
    const [conversations, drafts] = await Promise.all([
      summarizeOtherAiConversations({
        currentConversationId: input.currentConversationId,
        limit: 5,
        organizationId: input.organizationId,
        userId: input.userId,
      }),
      summarizeActiveAiDrafts({ limit: 5, organizationId: input.organizationId, userId: input.userId }),
    ]);
    return {
      conversations: conversations.map((gist) => ({
        id: gist.conversationId,
        lastActivityAt: gist.lastActivityAt?.toISOString() ?? null,
        lastAssistantMessage: gist.lastAssistantMessage,
        lastUserMessage: gist.lastUserMessage,
        title: gist.title,
      })),
      drafts,
    };
  } catch (error) {
    console.error("Failed to assemble OpenMeet AI workspace context", error);
    return { conversations: [], drafts: [] };
  }
}

export async function listAiConversationTurns(input: {
  conversationId: string;
  limit: number;
  organizationId: string;
  userId: string;
}) {
  const turns = await prisma.aiConversationTurn.findMany({
    orderBy: { createdAt: "desc" },
    select: { content: true, createdAt: true, role: true },
    take: input.limit,
    where: { conversationId: input.conversationId, organizationId: input.organizationId, userId: input.userId },
  });
  return turns.reverse();
}
