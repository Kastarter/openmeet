import { z } from "zod";

/**
 * Validation for the assistant's own tool inputs. Kept separate from the agent
 * gateway's schemas: those carry OAuth scope semantics this assistant does not
 * use, and separate from `ai-assistant.ts` so tests can exercise them without
 * pulling in the LLM provider.
 *
 * Every schema is strict, so a hallucinated field fails loudly instead of being
 * silently dropped on the way to a write.
 */

const trimmedString = (max: number) =>
  z.string().trim().min(1).max(max);

export const searchAiConversationsInputSchema = z
  .object({
    limit: z.number().int().min(1).max(25).default(10),
    query: trimmedString(200),
  })
  .strict();

export const listRecentActivityInputSchema = z
  .object({
    limit: z.number().int().min(1).max(12).default(8),
    since: z.string().datetime({ offset: true }).optional(),
  })
  .strict();

export const listAiConversationsInputSchema = z
  .object({
    limit: z.number().int().min(1).max(25).default(10),
  })
  .strict();

export const draftKindSchema = z.enum(["agenda", "email", "message", "note"]);

const draftRecipientSchema = z
  .object({
    email: z.string().trim().min(3).max(320),
    name: z.string().trim().max(200).optional(),
  })
  .strict();

export const createDraftInputSchema = z
  .object({
    body: trimmedString(20_000),
    kind: draftKindSchema,
    recipients: z.array(draftRecipientSchema).max(50).optional(),
    subject: z.string().trim().max(300).optional(),
    title: trimmedString(200),
  })
  .strict();

export const updateDraftInputSchema = z
  .object({
    body: trimmedString(20_000).optional(),
    changeSummary: z.string().trim().max(300).optional(),
    draftId: trimmedString(200),
    recipients: z.array(draftRecipientSchema).max(50).optional(),
    subject: z.string().trim().max(300).optional(),
    title: trimmedString(200).optional(),
  })
  .strict()
  // An update naming no field is a no-op that still burns a revision, and it is
  // usually a sign the model meant to write something.
  .refine(
    (value) =>
      value.body !== undefined ||
      value.recipients !== undefined ||
      value.subject !== undefined ||
      value.title !== undefined,
    { message: "Provide at least one field to change." },
  );

export const getDraftInputSchema = z
  .object({ draftId: trimmedString(200) })
  .strict();

export const discardDraftInputSchema = z
  .object({ draftId: trimmedString(200) })
  .strict();

export const listDraftsInputSchema = z
  .object({
    kind: draftKindSchema.optional(),
    limit: z.number().int().min(1).max(50).default(20),
    status: z.enum(["discarded", "draft", "sent"]).default("draft"),
  })
  .strict();

/**
 * Proposal payloads. These are the ONLY shapes that can become an outward-facing
 * action, and they are re-validated at confirm time against the stored payload
 * — never against anything the model says later.
 */
const isoInstant = z
  .string()
  .trim()
  .regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/u,
    "Provide an ISO-8601 instant with an explicit offset or Z.",
  );

export const proposeMeetingInputSchema = z
  .object({
    agenda: z.string().trim().max(10_000).optional(),
    attendeeEmails: z.array(z.string().trim().min(3).max(320)).max(50).default([]),
    description: z.string().trim().max(10_000).optional(),
    endsAt: isoInstant,
    location: z.string().trim().max(300).optional(),
    startsAt: isoInstant,
    timeZone: z.string().trim().max(100).optional(),
    title: trimmedString(200),
  })
  .strict()
  .refine((value) => new Date(value.endsAt) > new Date(value.startsAt), {
    message: "endsAt must be after startsAt.",
  });

export const proposeEmailInputSchema = z
  .object({
    body: trimmedString(20_000).optional(),
    draftId: trimmedString(200).optional(),
    recipients: z.array(z.string().trim().min(3).max(320)).max(50).optional(),
    subject: z.string().trim().max(300).optional(),
  })
  .strict()
  // Either send an existing draft or supply the whole email; a half-specified
  // proposal would render a card the employee cannot meaningfully approve.
  .refine(
    (value) => Boolean(value.draftId) || Boolean(value.body && value.subject),
    { message: "Provide draftId, or both subject and body." },
  );

export const proposeMessageInputSchema = z
  .object({
    roomId: trimmedString(200),
    text: trimmedString(5_000),
  })
  .strict();

export const proposeActionItemInputSchema = z
  .object({
    dueAt: isoInstant.optional(),
    meetingId: trimmedString(200),
    owner: z.string().trim().max(200).optional(),
    text: trimmedString(500),
  })
  .strict();

export const suggestMeetingSlotsInputSchema = z
  .object({
    attendeeEmails: z.array(z.string().trim().min(3).max(320)).max(50).default([]),
    durationMinutes: z.number().int().min(5).max(480).default(30),
    timeZone: z.string().trim().max(100).optional(),
  })
  .strict();

export const prepareMeetingBriefInputSchema = z
  .object({ meetingId: trimmedString(200) })
  .strict();

export type SearchAiConversationsInput = z.infer<
  typeof searchAiConversationsInputSchema
>;
export type ProposeMeetingInput = z.infer<typeof proposeMeetingInputSchema>;
export type ProposeEmailInput = z.infer<typeof proposeEmailInputSchema>;
export type ProposeMessageInput = z.infer<typeof proposeMessageInputSchema>;
export type ProposeActionItemInput = z.infer<typeof proposeActionItemInputSchema>;
export type ListAiConversationsInput = z.infer<typeof listAiConversationsInputSchema>;
export type CreateDraftInput = z.infer<typeof createDraftInputSchema>;
export type UpdateDraftInput = z.infer<typeof updateDraftInputSchema>;
export type ListDraftsInput = z.infer<typeof listDraftsInputSchema>;
