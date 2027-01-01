import "server-only";
import type { WorkspaceActor } from "@/lib/workspaces/membership";

import type { AiDraft, AiDraftKind, Prisma } from "@/generated/prisma/client";
import { requireAiConversationForUser } from "@/lib/messaging/ai-conversations";
import { prisma } from "@/lib/prisma";
import { MessagingError } from "@/lib/messaging/errors";

/**
 * Drafts are the assistant's scratchpad AND the anchor for cross-chat
 * reference. Because they are rows rather than text buried in a transcript,
 * "make it shorter" in a second chat resolves to the thing drafted in a first.
 *
 * Writing a draft is deliberately NOT gated behind confirmation: nothing here
 * leaves OpenMeet. Only a proposal built from a draft can do that.
 */
export const MAX_DRAFT_BODY_LENGTH = 20_000;
export const MAX_DRAFT_TITLE_LENGTH = 200;
export const MAX_DRAFT_SUBJECT_LENGTH = 300;
export const MAX_DRAFT_RECIPIENTS = 50;
const MAX_ACTIVE_DRAFTS = 200;

export type AiDraftRecipient = {
  email: string;
  name: string | null;
};

export type AiDraftRecord = Pick<
  AiDraft,
  | "body"
  | "createdAt"
  | "createdInConversationId"
  | "id"
  | "kind"
  | "lastEditedConversationId"
  | "sentAt"
  | "status"
  | "subject"
  | "title"
  | "updatedAt"
  | "version"
> & { recipients: AiDraftRecipient[] };

const AI_DRAFT_SELECT = {
  body: true,
  createdAt: true,
  createdInConversationId: true,
  id: true,
  kind: true,
  lastEditedConversationId: true,
  recipients: true,
  sentAt: true,
  status: true,
  subject: true,
  title: true,
  updatedAt: true,
  version: true,
} satisfies Prisma.AiDraftSelect;

type AiDraftRow = Prisma.AiDraftGetPayload<{ select: typeof AI_DRAFT_SELECT }>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

function invalidDraft(message: string) {
  return new MessagingError(message, 400, "invalid_arguments");
}

export function parseDraftRecipients(value: unknown): AiDraftRecipient[] {
  if (value == null) return [];
  if (!Array.isArray(value)) {
    throw invalidDraft("Recipients must be a list.");
  }
  if (value.length > MAX_DRAFT_RECIPIENTS) {
    throw invalidDraft(`Provide at most ${MAX_DRAFT_RECIPIENTS} recipients.`);
  }

  const seen = new Set<string>();
  const recipients: AiDraftRecipient[] = [];
  for (const entry of value) {
    const raw =
      typeof entry === "string"
        ? { email: entry, name: null }
        : (entry as { email?: unknown; name?: unknown } | null);
    const email =
      typeof raw?.email === "string" ? raw.email.trim().toLowerCase() : "";
    if (!email || email.length > 320 || !EMAIL_PATTERN.test(email)) {
      throw invalidDraft(`"${String(raw?.email ?? entry)}" is not a valid email address.`);
    }
    if (seen.has(email)) continue;
    seen.add(email);
    recipients.push({
      email,
      name:
        typeof raw?.name === "string" && raw.name.trim()
          ? raw.name.trim().slice(0, 200)
          : null,
    });
  }
  return recipients;
}

function mapDraft(row: AiDraftRow): AiDraftRecord {
  return { ...row, recipients: parseDraftRecipientsLenient(row.recipients) };
}

/**
 * Stored recipients were validated on write; a shape change must not make an
 * existing draft unreadable.
 */
function parseDraftRecipientsLenient(value: unknown): AiDraftRecipient[] {
  try {
    return parseDraftRecipients(value);
  } catch {
    return [];
  }
}

function requireBody(body: string) {
  const normalized = body.replace(/\r\n/gu, "\n").trim();
  if (!normalized) throw invalidDraft("Draft body must not be empty.");
  if (normalized.length > MAX_DRAFT_BODY_LENGTH) {
    throw invalidDraft(`Draft body must be at most ${MAX_DRAFT_BODY_LENGTH} characters.`);
  }
  return normalized;
}

function requireTitle(title: string) {
  const normalized = title.replace(/\s+/gu, " ").trim();
  if (!normalized) throw invalidDraft("Draft title must not be empty.");
  return normalized.slice(0, MAX_DRAFT_TITLE_LENGTH);
}

function normalizeSubject(subject: string | null | undefined) {
  if (subject == null) return null;
  const normalized = subject.replace(/\s+/gu, " ").trim();
  return normalized ? normalized.slice(0, MAX_DRAFT_SUBJECT_LENGTH) : null;
}

export async function createAiDraft(input: {
  body: string;
  conversationId: string;
  kind: AiDraftKind;
  organizationId: string;
  recipients?: unknown;
  subject?: string | null;
  title: string;
  userId: string;
}): Promise<AiDraftRecord> {
  await requireAiConversationForUser(
    { id: input.userId, organizationId: input.organizationId },
    input.conversationId,
  );
  const activeCount = await prisma.aiDraft.count({
    where: { status: "draft", organizationId: input.organizationId, userId: input.userId },
  });
  if (activeCount >= MAX_ACTIVE_DRAFTS) {
    throw new MessagingError(
      `You already have ${MAX_ACTIVE_DRAFTS} open drafts. Discard some before creating more.`,
      409,
      "ai_draft_limit",
    );
  }

  const body = requireBody(input.body);
  const title = requireTitle(input.title);
  const subject = normalizeSubject(input.subject);
  const recipients = parseDraftRecipients(input.recipients);

  const created = await prisma.$transaction(async (transaction) => {
    const draft = await transaction.aiDraft.create({
      data: {
        body,
        createdInConversationId: input.conversationId,
        kind: input.kind,
        lastEditedConversationId: input.conversationId,
        organizationId: input.organizationId,
        recipients,
        subject,
        title,
        userId: input.userId,
        version: 1,
      },
      select: AI_DRAFT_SELECT,
    });
    await transaction.aiDraftRevision.create({
      data: {
        body,
        changeSummary: "Created",
        conversationId: input.conversationId,
        draftId: draft.id,
        recipients,
        subject,
        title,
        version: 1,
      },
      select: { id: true },
    });
    return draft;
  });

  return mapDraft(created);
}

export async function getAiDraftForUser(
  actor: WorkspaceActor,
  draftId: string,
): Promise<AiDraftRecord | null> {
  const trimmed = draftId.trim();
  if (!trimmed) return null;
  const draft = await prisma.aiDraft.findFirst({
    select: AI_DRAFT_SELECT,
    where: { id: trimmed, organizationId: actor.organizationId, userId: actor.id },
  });
  return draft ? mapDraft(draft) : null;
}

export async function requireAiDraftForUser(actor: WorkspaceActor, draftId: string) {
  const draft = await getAiDraftForUser(actor, draftId);
  if (!draft) {
    throw new MessagingError("That draft is unavailable.", 404, "messaging_not_found");
  }
  return draft;
}

export async function listAiDraftsForUser(input: {
  kind?: AiDraftKind;
  limit: number;
  status?: "discarded" | "draft" | "sent";
  organizationId: string;
  userId: string;
}): Promise<AiDraftRecord[]> {
  const drafts = await prisma.aiDraft.findMany({
    orderBy: { updatedAt: "desc" },
    select: AI_DRAFT_SELECT,
    take: input.limit,
    where: {
      organizationId: input.organizationId,
      userId: input.userId,
      ...(input.kind ? { kind: input.kind } : {}),
      ...(input.status ? { status: input.status } : {}),
    },
  });
  return drafts.map(mapDraft);
}

/**
 * Every edit bumps the version and records a revision, so "undo that" and "go
 * back to the shorter one" are answerable and each change stays attributable
 * to the chat that made it.
 *
 * A sent draft is frozen: editing it after the fact would misrepresent what was
 * actually delivered.
 */
export async function updateAiDraft(input: {
  body?: string;
  changeSummary?: string;
  conversationId: string;
  draftId: string;
  recipients?: unknown;
  subject?: string | null;
  title?: string;
  organizationId: string;
  userId: string;
}): Promise<AiDraftRecord> {
  const actor = { id: input.userId, organizationId: input.organizationId };
  await requireAiConversationForUser(actor, input.conversationId);
  const existing = await requireAiDraftForUser(actor, input.draftId);
  if (existing.status === "sent") {
    throw new MessagingError(
      "That draft has already been sent and can no longer be edited.",
      409,
      "ai_draft_sent",
    );
  }

  const body = input.body === undefined ? existing.body : requireBody(input.body);
  const title = input.title === undefined ? existing.title : requireTitle(input.title);
  const subject =
    input.subject === undefined ? existing.subject : normalizeSubject(input.subject);
  const recipients =
    input.recipients === undefined
      ? existing.recipients
      : parseDraftRecipients(input.recipients);

  const updated = await prisma.$transaction(async (transaction) => {
    // Version is advanced with a compare-and-set on the version we read, so two
    // concurrent edits cannot silently collapse into one.
    const applied = await transaction.aiDraft.updateMany({
      data: {
        body,
        lastEditedConversationId: input.conversationId,
        recipients,
        status: "draft",
        subject,
        title,
        version: existing.version + 1,
      },
      where: { id: input.draftId, organizationId: input.organizationId, userId: input.userId, version: existing.version },
    });
    if (!applied.count) {
      throw new MessagingError(
        "That draft changed while you were editing it. Read it again and retry.",
        409,
        "ai_draft_conflict",
      );
    }
    await transaction.aiDraftRevision.create({
      data: {
        body,
        changeSummary: input.changeSummary?.slice(0, 300) ?? null,
        conversationId: input.conversationId,
        draftId: input.draftId,
        recipients,
        subject,
        title,
        version: existing.version + 1,
      },
      select: { id: true },
    });
    return transaction.aiDraft.findUniqueOrThrow({
      select: AI_DRAFT_SELECT,
      where: { id: input.draftId, organizationId: input.organizationId, userId: input.userId },
    });
  });

  return mapDraft(updated);
}

/** Reversible by design: revisions are retained and the row is only flagged. */
export async function discardAiDraft(actor: WorkspaceActor, draftId: string) {
  const existing = await requireAiDraftForUser(actor, draftId);
  if (existing.status === "sent") {
    throw new MessagingError(
      "That draft has already been sent.",
      409,
      "ai_draft_sent",
    );
  }
  await prisma.aiDraft.updateMany({
    data: { status: "discarded" },
    where: { id: draftId, organizationId: actor.organizationId, userId: actor.id },
  });
  return requireAiDraftForUser(actor, draftId);
}

export async function restoreAiDraft(actor: WorkspaceActor, draftId: string) {
  await requireAiDraftForUser(actor, draftId);
  await prisma.aiDraft.updateMany({
    data: { status: "draft" },
    where: { id: draftId, status: "discarded", organizationId: actor.organizationId, userId: actor.id },
  });
  return requireAiDraftForUser(actor, draftId);
}

export async function listAiDraftRevisions(input: {
  draftId: string;
  limit: number;
  organizationId: string;
  userId: string;
}) {
  await requireAiDraftForUser({ id: input.userId, organizationId: input.organizationId }, input.draftId);
  return prisma.aiDraftRevision.findMany({
    orderBy: { version: "desc" },
    select: {
      changeSummary: true,
      conversationId: true,
      createdAt: true,
      subject: true,
      title: true,
      version: true,
    },
    take: input.limit,
    where: { draftId: input.draftId },
  });
}

export async function markAiDraftSent(draftId: string, actor: WorkspaceActor) {
  await prisma.aiDraft.updateMany({
    data: { sentAt: new Date(), status: "sent" },
    where: { id: draftId, organizationId: actor.organizationId, userId: actor.id },
  });
}

/**
 * The open drafts folded into every request. "Change it" almost always means
 * the most recently touched one, so ordering is the whole point.
 */
export async function summarizeActiveAiDrafts(input: {
  limit: number;
  organizationId: string;
  userId: string;
}) {
  const drafts = await listAiDraftsForUser({
    limit: input.limit,
    status: "draft",
    organizationId: input.organizationId,
    userId: input.userId,
  });
  return drafts.map((draft) => ({
    body: draft.body.length > 300 ? `${draft.body.slice(0, 300)}…` : draft.body,
    id: draft.id,
    kind: draft.kind,
    recipients: draft.recipients.map((recipient) => recipient.email),
    subject: draft.subject,
    title: draft.title,
    updatedAt: draft.updatedAt.toISOString(),
    version: draft.version,
  }));
}
