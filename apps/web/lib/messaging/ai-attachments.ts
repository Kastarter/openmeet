import "server-only";

import { prisma } from "@/lib/prisma";

/**
 * Cards are bound to the Rocket.Chat message that produced them rather than
 * held in component state, so a proposal or draft still renders in place after
 * a reload.
 *
 * The binding happens after the reply is posted: tools run before Rocket.Chat
 * has assigned the assistant message an id, so it cannot be recorded at tool
 * time.
 */
export async function attachAiTurnArtifacts(input: {
  conversationId: string;
  draftIds: readonly string[];
  proposalIds: readonly string[];
  rcMessageId: string;
  organizationId: string;
  userId: string;
}) {
  const rcMessageId = input.rcMessageId.trim();
  if (!rcMessageId) return;

  const draftIds = [...new Set(input.draftIds)];
  const proposalIds = [...new Set(input.proposalIds)];
  if (!draftIds.length && !proposalIds.length) return;

  // Only bind rows the caller actually owns. A tool result is model-influenced
  // input, so an id arriving here is not proof of ownership.
  const [ownedDrafts, ownedProposals] = await Promise.all([
    draftIds.length
      ? prisma.aiDraft.findMany({
          select: { id: true, version: true },
          where: { id: { in: draftIds }, organizationId: input.organizationId, userId: input.userId },
        })
      : Promise.resolve([]),
    proposalIds.length
      ? prisma.aiProposal.findMany({
          select: { id: true },
          where: { conversationId: input.conversationId, id: { in: proposalIds }, organizationId: input.organizationId, userId: input.userId },
        })
      : Promise.resolve([]),
  ]);

  const rows = [
    ...ownedProposals.map((proposal) => ({
      conversationId: input.conversationId,
      draftId: null,
      draftVersion: null,
      kind: "proposal" as const,
      proposalId: proposal.id,
      rcMessageId,
      organizationId: input.organizationId,
      userId: input.userId,
    })),
    ...ownedDrafts.map((draft) => ({
      conversationId: input.conversationId,
      draftId: draft.id,
      // Pin the version so the card shows the wording as of this turn.
      draftVersion: draft.version,
      kind: "draft" as const,
      proposalId: null,
      rcMessageId,
      organizationId: input.organizationId,
      userId: input.userId,
    })),
  ];
  if (!rows.length) return;

  await prisma.aiChatAttachment.createMany({ data: rows, skipDuplicates: true });
}

export type AiChatAttachmentDto = {
  draft: {
    body: string;
    id: string;
    kind: string;
    recipients: Array<{ email: string; name: string | null }>;
    status: string;
    subject: string | null;
    title: string;
    version: number;
    /** The version this card was bound to; a later edit shows as superseded. */
    versionAtMessage: number | null;
  } | null;
  id: string;
  kind: "draft" | "proposal";
  proposalId: string | null;
  rcMessageId: string;
};

/**
 * Cards for one thread, keyed by the message they hang under. Proposals are
 * returned separately and joined by id on the client, because a proposal's
 * status changes independently of the message it was announced in.
 */
export async function listAiChatAttachments(input: {
  conversationId: string;
  organizationId: string;
  userId: string;
}): Promise<AiChatAttachmentDto[]> {
  const rows = await prisma.aiChatAttachment.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      draft: {
        select: {
          body: true,
          id: true,
          kind: true,
          recipients: true,
          status: true,
          subject: true,
          title: true,
          version: true,
        },
      },
      draftVersion: true,
      id: true,
      kind: true,
      proposalId: true,
      rcMessageId: true,
    },
    take: 200,
    where: { conversationId: input.conversationId, organizationId: input.organizationId, userId: input.userId },
  });

  return rows.map((row) => ({
    draft: row.draft
      ? {
          body: row.draft.body,
          id: row.draft.id,
          kind: row.draft.kind,
          recipients: Array.isArray(row.draft.recipients)
            ? (row.draft.recipients as Array<{ email: string; name: string | null }>)
            : [],
          status: row.draft.status,
          subject: row.draft.subject,
          title: row.draft.title,
          version: row.draft.version,
          versionAtMessage: row.draftVersion,
        }
      : null,
    id: row.id,
    kind: row.kind,
    proposalId: row.proposalId,
    rcMessageId: row.rcMessageId,
  }));
}

export async function attachAiTurnArtifactsSafely(
  input: Parameters<typeof attachAiTurnArtifacts>[0],
) {
  try {
    await attachAiTurnArtifacts(input);
  } catch (error) {
    console.error("Failed to bind OpenMeet AI cards to their message", error);
  }
}
