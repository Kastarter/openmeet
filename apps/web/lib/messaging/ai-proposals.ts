import "server-only";
import type { WorkspaceActor } from "@/lib/workspaces/membership";

import { randomBytes } from "node:crypto";

import type { AiProposal, AiProposalKind, Prisma } from "@/generated/prisma/client";
import { createManualActionItemForVisibleMeeting } from "@/lib/action-items";
import { createCalendarEvent } from "@/lib/calendar/events";
import { sendUserComposedEmail } from "@/lib/email";
import { MessagingError } from "@/lib/messaging/errors";
import {
  markAiDraftSent,
  requireAiDraftForUser,
  type AiDraftRecord,
} from "@/lib/messaging/ai-drafts";
import {
  proposeActionItemInputSchema,
  proposeEmailInputSchema,
  proposeMeetingInputSchema,
  proposeMessageInputSchema,
} from "@/lib/messaging/ai-tool-schemas";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit, RateLimitExceededError } from "@/lib/rate-limit";

/**
 * The assistant never performs an outward-facing action. It writes a proposal
 * with a FROZEN payload; the employee taps confirm and only then does that exact
 * payload execute.
 *
 * Three properties matter, in this order:
 *
 *  1. The payload cannot change between proposal and tap. Confirmation
 *     re-validates the stored JSON through the same schema and ignores anything
 *     the model says afterwards.
 *  2. A proposal executes at most once. Claiming is a compare-and-set from
 *     `pending`, so a double tap or two tabs cannot double-book a room.
 *  3. Authorization is rechecked at execution time, not at proposal time. The
 *     underlying domain seams own those checks, and a proposal may sit for
 *     hours before it is confirmed.
 */
export const AI_PROPOSAL_TTL_MS = 24 * 60 * 60 * 1_000;
/** Mirrors the existing meeting-invite recipient budget. */
const EMAIL_RECIPIENTS_PER_HOUR = 30;

export type AiProposalActor = {
  defaultNotesTemplate: string;
  email: string;
  id: string;
  name: string;
  organizationId: string;
};

export type AiProposalRecord = Pick<
  AiProposal,
  | "conversationId"
  | "createdAt"
  | "draftId"
  | "error"
  | "executedAt"
  | "expiresAt"
  | "id"
  | "kind"
  | "status"
  | "summary"
  | "title"
> & { preview: Prisma.JsonValue; resultRef: Prisma.JsonValue };

const AI_PROPOSAL_SELECT = {
  conversationId: true,
  createdAt: true,
  draftId: true,
  error: true,
  executedAt: true,
  expiresAt: true,
  id: true,
  kind: true,
  preview: true,
  resultRef: true,
  status: true,
  summary: true,
  title: true,
} satisfies Prisma.AiProposalSelect;

export type AiProposalDto = {
  conversationId: string;
  createdAt: string;
  draftId: string | null;
  error: string | null;
  executedAt: string | null;
  expired: boolean;
  expiresAt: string;
  id: string;
  kind: AiProposalKind;
  preview: Prisma.JsonValue;
  resultRef: Prisma.JsonValue;
  status: AiProposal["status"];
  summary: string;
  title: string;
};

export function mapAiProposalDto(
  proposal: AiProposalRecord,
  now = new Date(),
): AiProposalDto {
  const expired = proposal.status === "pending" && proposal.expiresAt <= now;
  return {
    conversationId: proposal.conversationId,
    createdAt: proposal.createdAt.toISOString(),
    draftId: proposal.draftId,
    error: proposal.error,
    executedAt: proposal.executedAt?.toISOString() ?? null,
    expired,
    expiresAt: proposal.expiresAt.toISOString(),
    id: proposal.id,
    kind: proposal.kind,
    preview: proposal.preview,
    resultRef: proposal.resultRef,
    // Expiry is derived at read time rather than swept by a job, so a stale
    // card can never present itself as actionable.
    status: expired ? "expired" : proposal.status,
    summary: proposal.summary,
    title: proposal.title,
  };
}

function generateIdempotencyKey() {
  return `aip_${randomBytes(24).toString("hex")}`;
}

export async function createAiProposal(input: {
  conversationId: string;
  draftId?: string | null;
  kind: AiProposalKind;
  organizationId: string;
  payload: Prisma.InputJsonValue;
  preview: Prisma.InputJsonValue;
  summary: string;
  title: string;
  userId: string;
  now?: Date;
}): Promise<AiProposalRecord> {
  if (input.draftId) {
    await requireAiDraftForUser({ id: input.userId, organizationId: input.organizationId }, input.draftId);
  }
  const now = input.now ?? new Date();
  return prisma.aiProposal.create({
    data: {
      conversationId: input.conversationId,
      draftId: input.draftId ?? null,
      expiresAt: new Date(now.getTime() + AI_PROPOSAL_TTL_MS),
      idempotencyKey: generateIdempotencyKey(),
      kind: input.kind,
      organizationId: input.organizationId,
      payload: input.payload,
      preview: input.preview,
      summary: input.summary.slice(0, 500),
      title: input.title.slice(0, 200),
      userId: input.userId,
    },
    select: AI_PROPOSAL_SELECT,
  });
}

export async function getAiProposalForUser(actor: WorkspaceActor, proposalId: string) {
  const trimmed = proposalId.trim();
  if (!trimmed) return null;
  return prisma.aiProposal.findFirst({
    select: AI_PROPOSAL_SELECT,
    where: { id: trimmed, organizationId: actor.organizationId, userId: actor.id },
  });
}

export async function requireAiProposalForUser(actor: WorkspaceActor, proposalId: string) {
  const proposal = await getAiProposalForUser(actor, proposalId);
  if (!proposal) {
    throw new MessagingError("That proposal is unavailable.", 404, "messaging_not_found");
  }
  return proposal;
}

export async function listAiProposalsForConversation(input: {
  conversationId: string;
  limit?: number;
  organizationId: string;
  userId: string;
}) {
  const proposals = await prisma.aiProposal.findMany({
    orderBy: { createdAt: "desc" },
    select: AI_PROPOSAL_SELECT,
    take: input.limit ?? 100,
    where: { conversationId: input.conversationId, organizationId: input.organizationId, userId: input.userId },
  });
  return proposals.map((proposal) => mapAiProposalDto(proposal));
}

export async function discardAiProposal(actor: WorkspaceActor, proposalId: string) {
  await requireAiProposalForUser(actor, proposalId);
  const discarded = await prisma.aiProposal.updateMany({
    data: { status: "discarded" },
    where: { id: proposalId, status: "pending", organizationId: actor.organizationId, userId: actor.id },
  });
  if (!discarded.count) {
    throw new MessagingError(
      "That proposal is no longer pending.",
      409,
      "ai_proposal_not_pending",
    );
  }
  return mapAiProposalDto(await requireAiProposalForUser(actor, proposalId));
}

/**
 * Never surface a provider message to the employee: it can carry connection
 * strings, addresses, or upstream identifiers.
 */
function sanitizeExecutionError(error: unknown) {
  if (error instanceof MessagingError) return error.message.slice(0, 300);
  return "The action could not be completed. Nothing was sent or changed.";
}

type ProposalExecution = {
  message: string;
  resultRef: Prisma.InputJsonValue;
};

async function executeScheduleMeeting(
  actor: AiProposalActor,
  payload: unknown,
): Promise<ProposalExecution> {
  const input = proposeMeetingInputSchema.parse(payload);
  const event = await createCalendarEvent(
    {
      defaultNotesTemplate: actor.defaultNotesTemplate,
      email: actor.email,
      id: actor.id,
      organizationId: actor.organizationId,
    },
    {
      agenda: input.agenda ?? null,
      allDay: false,
      attendeeEmails: input.attendeeEmails,
      coHostEmails: [],
      description: input.description ?? null,
      endsAt: new Date(input.endsAt),
      location: input.location ?? null,
      makeMeeting: true,
      meetingType: "regular",
      optionalAttendeeEmails: [],
      recurrenceByWeekday: null,
      recurrenceCount: null,
      recurrenceFreq: null,
      recurrenceInterval: 1,
      recurrenceRule: null,
      recurrenceUntil: null,
      scheduledTimeZone: input.timeZone ?? null,
      shares: [],
      startsAt: new Date(input.startsAt),
      title: input.title,
      // Attendees need the title and agenda to act on the invite; org_busy
      // would hide both behind a bare busy block.
      visibility: "org_details",
    },
  );

  return {
    message: `Scheduled "${input.title}".`,
    resultRef: {
      eventId: event.eventId ?? null,
      kind: "calendar_event",
      meetingPath: event.meetingPath ?? null,
      meetingSlug: event.meetingSlug ?? null,
    },
  };
}

async function executeSendEmail(
  actor: AiProposalActor,
  payload: unknown,
  draftId: string | null,
): Promise<ProposalExecution> {
  const input = proposeEmailInputSchema.parse(payload);

  let subject = input.subject ?? "";
  let body = input.body ?? "";
  let recipients = input.recipients ?? [];
  let draft: AiDraftRecord | null = null;

  if (draftId) {
    // Read the draft fresh: the employee may have revised it between the
    // proposal and the tap, and the version they see is the one they approved.
    draft = await requireAiDraftForUser(actor, draftId);
    subject = draft.subject ?? subject;
    body = draft.body;
    if (draft.recipients.length) {
      recipients = draft.recipients.map((recipient) => recipient.email);
    }
  }

  const to = [...new Set(recipients.map((email) => email.trim().toLowerCase()))].filter(
    Boolean,
  );
  if (!to.length) {
    throw new MessagingError(
      "This email has no recipients.",
      400,
      "ai_proposal_invalid",
    );
  }
  if (!subject.trim() || !body.trim()) {
    throw new MessagingError(
      "This email is missing a subject or body.",
      400,
      "ai_proposal_invalid",
    );
  }

  // Charged per recipient, matching how meeting invites are budgeted. Without
  // it, 20 confirmations a minute times 50 recipients is a usable spam relay.
  await enforceRateLimit({
    cost: to.length,
    limit: EMAIL_RECIPIENTS_PER_HOUR,
    scope: "ai-proposal-email-recipients",
    userId: actor.id,
    windowMs: 60 * 60_000,
  });

  const delivered: string[] = [];
  const skipped: string[] = [];
  const failed: string[] = [];
  for (const recipient of to) {
    try {
      const result = await sendUserComposedEmail({
        body,
        replyToEmail: actor.email,
        replyToName: actor.name,
        subject,
        to: recipient,
      });
      (result.skipped ? skipped : delivered).push(recipient);
    } catch {
      // A later recipient failing must not retroactively claim the earlier
      // ones were never sent. Delivery is partial, and the card has to say so.
      // Transport errors can contain the recipient and the message body.
      console.error("OpenMeet AI email delivery failed for a recipient");
      failed.push(recipient);
    }
  }

  if (draft && delivered.length) {
    await markAiDraftSent(draft.id, actor);
  }

  if (!delivered.length && !skipped.length) {
    throw new MessagingError(
      "The email could not be delivered to any recipient. Nothing was sent.",
      502,
      "ai_proposal_failed",
    );
  }

  const parts: string[] = [];
  if (delivered.length) parts.push(`Sent to ${delivered.join(", ")}.`);
  // Report a skip or a partial failure honestly rather than implying delivery
  // the mailer did not perform.
  if (skipped.length) {
    parts.push(
      `Email delivery is not configured, so ${skipped.join(", ")} received nothing.`,
    );
  }
  if (failed.length) parts.push(`Delivery failed for ${failed.join(", ")}.`);

  return {
    message: parts.join(" "),
    resultRef: { delivered, failed, kind: "email", skipped },
  };
}

async function executeSendMessage(
  actor: AiProposalActor,
  payload: unknown,
): Promise<ProposalExecution> {
  const input = proposeMessageInputSchema.parse(payload);
  // Imported lazily: the messaging service imports this module's siblings.
  const { sendMessagingMessage } = await import("@/lib/messaging/service");
  const sent = await sendMessagingMessage(actor, input.roomId, input.text);
  return {
    message: "Message sent.",
    resultRef: { kind: "message", messageId: sent.id, roomId: input.roomId },
  };
}

async function executeCreateActionItem(
  actor: AiProposalActor,
  payload: unknown,
): Promise<ProposalExecution> {
  const input = proposeActionItemInputSchema.parse(payload);
  const saved = await createManualActionItemForVisibleMeeting(
    actor,
    {
      due: input.dueAt ?? null,
      meetingId: input.meetingId,
      owner: input.owner ?? null,
      text: input.text,
    },
  );
  if (!saved) {
    throw new MessagingError(
      "That meeting is unavailable.",
      404,
      "messaging_not_found",
    );
  }
  return {
    message: "Task added.",
    resultRef: {
      actionItemId: saved.item.id,
      kind: "action_item",
      meetingSlug: saved.meetingSlug,
    },
  };
}

async function executeProposal(
  actor: AiProposalActor,
  proposal: { draftId: string | null; kind: AiProposalKind; payload: unknown },
): Promise<ProposalExecution> {
  switch (proposal.kind) {
    case "schedule_meeting":
      return executeScheduleMeeting(actor, proposal.payload);
    case "send_email":
      return executeSendEmail(actor, proposal.payload, proposal.draftId);
    case "send_message":
      return executeSendMessage(actor, proposal.payload);
    case "create_action_item":
      return executeCreateActionItem(actor, proposal.payload);
    default:
      throw new MessagingError(
        "That proposal cannot be executed.",
        400,
        "ai_proposal_invalid",
      );
  }
}

export type ConfirmAiProposalResult = {
  message: string;
  proposal: AiProposalDto;
};

export async function confirmAiProposal(
  actor: AiProposalActor,
  proposalId: string,
  now = new Date(),
): Promise<ConfirmAiProposalResult> {
  await requireAiProposalForUser(actor, proposalId);

  // Claim by compare-and-set. Two taps race here and exactly one wins, so a
  // proposal cannot execute twice.
  const claimed = await prisma.aiProposal.updateMany({
    data: { confirmedAt: now, status: "executing" },
    where: {
      expiresAt: { gt: now },
      id: proposalId,
      status: "pending",
      organizationId: actor.organizationId,
      userId: actor.id,
    },
  });
  if (!claimed.count) {
    const current = await requireAiProposalForUser(actor, proposalId);
    const mapped = mapAiProposalDto(current, now);
    throw new MessagingError(
      mapped.status === "expired"
        ? "This proposal has expired. Ask OpenMeet AI to prepare it again."
        : `This proposal is already ${mapped.status}.`,
      409,
      "ai_proposal_not_pending",
    );
  }

  // The payload is read from the row, never from the caller, so what executes
  // is exactly what the employee was shown.
  const claimedProposal = await prisma.aiProposal.findUniqueOrThrow({
    select: { draftId: true, kind: true, payload: true },
    where: { id: proposalId, organizationId: actor.organizationId, userId: actor.id },
  });

  try {
    const execution = await executeProposal(actor, claimedProposal);
    await prisma.aiProposal.updateMany({
      data: {
        error: null,
        executedAt: new Date(),
        resultRef: execution.resultRef,
        status: "executed",
      },
      where: { id: proposalId, organizationId: actor.organizationId, userId: actor.id },
    });
    return {
      message: execution.message,
      proposal: mapAiProposalDto(await requireAiProposalForUser(actor, proposalId)),
    };
  } catch (error) {
    // A quota rejection happens before anything is attempted, so the proposal
    // is released back to pending. Burning it would make the employee ask the
    // assistant to prepare the identical thing again an hour later.
    if (error instanceof RateLimitExceededError) {
      await prisma.aiProposal.updateMany({
        data: { confirmedAt: null, status: "pending" },
        where: { id: proposalId, status: "executing", organizationId: actor.organizationId, userId: actor.id },
      });
      throw new MessagingError(
        `You have reached your sending quota. Try confirming again in ${error.result.retryAfterSeconds} seconds.`,
        429,
        "rate_limited",
        { cause: error },
      );
    }

    const message = sanitizeExecutionError(error);
    await prisma.aiProposal.updateMany({
      data: { error: message, status: "failed" },
      where: { id: proposalId, organizationId: actor.organizationId, userId: actor.id },
    });
    if (!(error instanceof MessagingError)) {
      console.error("OpenMeet AI proposal execution failed", error);
    }
    throw new MessagingError(message, 502, "ai_proposal_failed", { cause: error });
  }
}
