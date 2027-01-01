import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { isGuestIdentityEmail } from "@/lib/guest-identity";
import { createNotification } from "@/lib/notifications/service";
import { prisma } from "@/lib/prisma";

import { anchorMatchesItem, anchorSchema, type SpaceAnchor } from "./anchors";
import { notifySpaceSignal } from "./notify";
import { canResolveThread } from "./policy";
import { presenceColor, type SpaceRole } from "./shared";
import type { SpacePersonDto, SpaceThreadDto } from "./types";

export const MAX_COMMENT_CHARS = 4_000;
const MAX_THREADS = 500;

export class SpaceCommentError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const threadSelect = {
  anchor: true,
  comments: {
    orderBy: { createdAt: "asc" },
    select: {
      author: { select: { id: true, name: true } },
      body: true,
      createdAt: true,
      id: true,
      mentions: true,
    },
    take: 200,
  },
  createdAt: true,
  createdById: true,
  id: true,
  itemId: true,
  resolvedAt: true,
  resolvedBy: { select: { id: true, name: true } },
} satisfies Prisma.SpaceCommentThreadSelect;

type ThreadRow = Prisma.SpaceCommentThreadGetPayload<{ select: typeof threadSelect }>;

function serializeThread(row: ThreadRow): SpaceThreadDto | null {
  const anchor = anchorSchema.safeParse(row.anchor);
  if (!anchor.success) return null;
  return {
    anchor: anchor.data,
    comments: row.comments.map((comment) => ({
      author: { color: presenceColor(comment.author.id), id: comment.author.id, name: comment.author.name },
      body: comment.body,
      createdAt: comment.createdAt.toISOString(),
      id: comment.id,
      mentions: Array.isArray(comment.mentions) ? (comment.mentions as unknown[]).filter((id): id is string => typeof id === "string") : [],
    })),
    createdAt: row.createdAt.toISOString(),
    createdById: row.createdById,
    id: row.id,
    itemId: row.itemId,
    resolvedAt: row.resolvedAt?.toISOString() ?? null,
    resolvedBy: row.resolvedBy,
  };
}

export async function listSpaceThreads(spaceId: string, itemId?: string) {
  const rows = await prisma.spaceCommentThread.findMany({
    orderBy: { createdAt: "asc" },
    select: threadSelect,
    take: MAX_THREADS,
    where: { spaceId, ...(itemId ? { itemId } : {}) },
  });
  return rows.map(serializeThread).filter((thread): thread is SpaceThreadDto => thread !== null);
}

/** Thread counts per card (open threads only), for the canvas badges. */
export async function countOpenThreads(spaceId: string) {
  const rows = await prisma.spaceCommentThread.groupBy({
    _count: { _all: true },
    by: ["itemId"],
    where: { resolvedAt: null, spaceId },
  });
  return Object.fromEntries(rows.map((row) => [row.itemId, row._count._all]));
}

/**
 * People who can be @mentioned in a meeting's Space: the organizer and
 * invitees with an account. Link guests are never offered (AGENTS.md).
 */
export async function listMentionablePeople(meetingId: string): Promise<SpacePersonDto[]> {
  const meeting = await prisma.meeting.findUnique({
    select: {
      invites: { select: { email: true }, where: { status: "invited" } },
      organizationId: true,
      organizer: { select: { email: true, id: true, name: true } },
    },
    where: { id: meetingId },
  });
  if (!meeting) return [];
  const emails = meeting.invites.map((invite) => invite.email.trim().toLowerCase());
  const invitees = emails.length
    ? await prisma.user.findMany({
        select: { email: true, id: true, name: true },
        take: 300,
        where: {
          deactivatedAt: null,
          email: { in: emails, mode: "insensitive" },
          memberships: { some: { deactivatedAt: null, organizationId: meeting.organizationId } },
        },
      })
    : [];
  const people = new Map<string, SpacePersonDto>();
  for (const person of [meeting.organizer, ...invitees]) {
    if (isGuestIdentityEmail(person.email)) continue;
    people.set(person.id, { color: presenceColor(person.id), id: person.id, name: person.name });
  }
  return [...people.values()].sort((left, right) => left.name.localeCompare(right.name));
}

function cleanBody(body: string) {
  const text = body.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim();
  if (!text) throw new SpaceCommentError("Write a comment first.", 400);
  if (text.length > MAX_COMMENT_CHARS) throw new SpaceCommentError("Comments are limited to 4,000 characters.", 400);
  return text;
}

/** Keeps only mentions of people who can be mentioned and whose @name is in the text. */
async function resolveMentions(meetingId: string, body: string, requested: string[]) {
  if (requested.length === 0) return [];
  const people = await listMentionablePeople(meetingId);
  const byId = new Map(people.map((person) => [person.id, person]));
  return [...new Set(requested)]
    .map((id) => byId.get(id))
    .filter((person): person is SpacePersonDto => Boolean(person) && body.includes(`@${person!.name}`))
    .slice(0, 20);
}

interface CommentContext {
  meeting: { id: string; organizationId: string; slug: string; title: string };
  role: SpaceRole;
  spaceId: string;
  user: { id: string; name: string };
}

async function notifyMentions(
  context: CommentContext,
  input: { body: string; commentId: string; itemId: string; itemTitle: string; mentioned: SpacePersonDto[]; threadId: string },
) {
  const targets = input.mentioned.filter((person) => person.id !== context.user.id);
  if (targets.length === 0) return;
  const href = `/m/${encodeURIComponent(context.meeting.slug)}/space?item=${encodeURIComponent(input.itemId)}&thread=${encodeURIComponent(input.threadId)}`;
  try {
    await prisma.$transaction(async (transaction) => {
      for (const target of targets) {
        await createNotification(transaction, {
          organizationId: context.meeting.organizationId,
          body: input.body.slice(0, 180),
          dedupeKey: `mention:space-comment:${input.commentId}:${target.id}`,
          href,
          meta: { commentId: input.commentId, itemId: input.itemId, meetingId: context.meeting.id, threadId: input.threadId },
          title: `${context.user.name} mentioned you on ${input.itemTitle}`.slice(0, 160),
          type: "mention",
          userId: target.id,
        });
      }
    });
  } catch (error) {
    // The comment is saved; a notification failure never fails it.
    console.error("Space mention notifications failed", { error, threadId: input.threadId });
  }
}

export async function createSpaceThread(
  context: CommentContext,
  input: { anchor: SpaceAnchor; body: string; itemId: string; mentions: string[] },
) {
  const body = cleanBody(input.body);
  const item = await prisma.spaceItem.findFirst({
    select: { id: true, kind: true, title: true },
    where: { id: input.itemId, spaceId: context.spaceId },
  });
  if (!item) throw new SpaceCommentError("Card not found", 404);
  if (!anchorMatchesItem(input.anchor, item.kind)) throw new SpaceCommentError("That spot cannot take a comment.", 400);
  const mentioned = await resolveMentions(context.meeting.id, body, input.mentions);

  const created = await prisma.spaceCommentThread.create({
    data: {
      anchor: input.anchor as Prisma.InputJsonValue,
      comments: {
        create: { authorId: context.user.id, body, mentions: mentioned.map((person) => person.id) },
      },
      createdById: context.user.id,
      itemId: item.id,
      spaceId: context.spaceId,
    },
    select: { ...threadSelect, comments: { ...threadSelect.comments } },
  });
  await notifyMentions(context, {
    body,
    commentId: created.comments[0]?.id ?? created.id,
    itemId: item.id,
    itemTitle: item.title,
    mentioned,
    threadId: created.id,
  });
  notifySpaceSignal(context.spaceId, { itemId: item.id, t: "comments" });
  return serializeThread(created);
}

export async function replyToSpaceThread(
  context: CommentContext,
  input: { body: string; mentions: string[]; threadId: string },
) {
  const body = cleanBody(input.body);
  const thread = await prisma.spaceCommentThread.findFirst({
    select: { id: true, item: { select: { id: true, title: true } } },
    where: { id: input.threadId, spaceId: context.spaceId },
  });
  if (!thread) throw new SpaceCommentError("Thread not found", 404);
  const mentioned = await resolveMentions(context.meeting.id, body, input.mentions);
  const comment = await prisma.spaceComment.create({
    data: { authorId: context.user.id, body, mentions: mentioned.map((person) => person.id), threadId: thread.id },
    select: { id: true },
  });
  // A reply reopens a resolved thread, as in Docs.
  await prisma.spaceCommentThread.update({
    data: { resolvedAt: null, resolvedById: null },
    where: { id: thread.id },
  });
  await notifyMentions(context, {
    body,
    commentId: comment.id,
    itemId: thread.item.id,
    itemTitle: thread.item.title,
    mentioned,
    threadId: thread.id,
  });
  notifySpaceSignal(context.spaceId, { itemId: thread.item.id, t: "comments" });
  const row = await prisma.spaceCommentThread.findUnique({ select: threadSelect, where: { id: thread.id } });
  return row ? serializeThread(row) : null;
}

export async function setSpaceThreadResolved(context: CommentContext, threadId: string, resolved: boolean) {
  const thread = await prisma.spaceCommentThread.findFirst({
    select: { createdById: true, id: true, itemId: true },
    where: { id: threadId, spaceId: context.spaceId },
  });
  if (!thread) throw new SpaceCommentError("Thread not found", 404);
  if (!canResolveThread(context.role, context.user.id, thread.createdById)) {
    throw new SpaceCommentError("Only editors and the person who started the thread can resolve it.", 403);
  }
  const row = await prisma.spaceCommentThread.update({
    data: resolved ? { resolvedAt: new Date(), resolvedById: context.user.id } : { resolvedAt: null, resolvedById: null },
    select: threadSelect,
    where: { id: thread.id },
  });
  notifySpaceSignal(context.spaceId, { itemId: thread.itemId, t: "comments" });
  return serializeThread(row);
}
