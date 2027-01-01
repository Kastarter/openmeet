import "server-only";

import { z, ZodError, type ZodTypeAny } from "zod";
import {
  createManualActionItemForVisibleMeeting,
  findOwnedActionItem,
  getOwnedActionItemsForUser,
  inspectManualActionItemCreation,
  sanitizeActionItemInput,
  setOwnedActionItemDone,
} from "@/lib/action-items";
import { hashAgentArguments, hashAgentSecret } from "@/lib/agent-gateway/crypto";
import {
  AgentGatewayError,
  agentNotFound,
} from "@/lib/agent-gateway/errors";
import type { AgentPrincipal, AgentTransport } from "@/lib/agent-gateway/types";
import {
  issueAgentWriteConfirmation,
  runIdempotentAgentWrite,
} from "@/lib/agent-gateway/write-safety";
import { requireAgentScope } from "@/lib/agent-gateway/auth";
import {
  getCalendarDirectory,
  requireEditableCalendarEvent,
} from "@/lib/calendar/access";
import { CalendarError } from "@/lib/calendar/errors";
import {
  createCalendarEvent,
  deleteCalendarEvent,
  inspectCalendarEventRsvp,
  updateCalendarEvent,
  updateCalendarEventRsvp,
} from "@/lib/calendar/events";
import { getFreeBusy } from "@/lib/calendar/free-busy";
import {
  parseCalendarWindow,
  parseCalendarMutationTarget,
  parseCalendarRsvpStatus,
  parseCreateCalendarEventInput,
  parseUpdateCalendarEventInput,
} from "@/lib/calendar/validation";
import { searchVisibleMeetings } from "@/lib/meeting-search";
import { getMeetingNotesForUser } from "@/lib/meeting-notes";
import { getMeetingSummariesForUser } from "@/lib/meeting-summaries";
import {
  addChannelMembers,
  createMessagingChannel,
  inspectMessagingDestination,
  listMessagingRooms,
  normalizeMessagingChannelName,
  searchMessagingMessages,
  sendMessagingToDestination,
} from "@/lib/messaging/service";
import { MessagingError } from "@/lib/messaging/errors";
import {
  decodeNotificationCursor,
  listNotificationsForUser,
} from "@/lib/notifications/service";
import {
  enforceRateLimit,
  RateLimitExceededError,
} from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import {
  listAgentConversationsInputSchema,
  editAgentMessageInputSchema,
  postAgentMessageInputSchema,
  readAgentConversationInputSchema,
  runListAgentConversations,
  runEditAgentMessage,
  runPostAgentMessage,
  runReadAgentConversation,
} from "@/lib/agents/conversation-tools";

const READ_LIMIT = { limit: 120, windowMs: 60_000 } as const;
const WRITE_LIMIT = { limit: 30, windowMs: 60_000 } as const;
// Streaming edits have their own budget; the tool coalesces them per message.
const AGENT_EDIT_LIMIT = { limit: 300, windowMs: 60_000 } as const;
const EXPLICIT_INSTANT_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})$/;

const instantSchema = z
  .string()
  .max(80)
  .refine(
    (value) => EXPLICIT_INSTANT_PATTERN.test(value) && Number.isFinite(new Date(value).getTime()),
    "Use an ISO-8601 instant with an explicit UTC offset or Z.",
  )
  .describe("ISO-8601 instant with an offset or Z, e.g. 2026-12-01T15:00:00Z or 2026-12-01T18:00:00+03:00.");
const instant = (description: string) => instantSchema.describe(`${description} ISO-8601 with an offset or Z, e.g. 2026-12-01T15:00:00Z.`);
const meetingIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .describe("Meeting id from list_meetings or search_meeting_notes (the `id` field).");
const timeZoneSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .describe("IANA time zone the person thinks in, e.g. Asia/Riyadh or America/New_York.");
const visibilitySchema = z
  .enum(["org_busy", "org_details", "private"])
  .describe("Who sees the event: private (only invitees), org_busy (others see busy), org_details (others see details).");
const emailListSchema = (description: string) =>
  z.array(z.string().trim().email().max(320)).max(100).optional().default([]).describe(description);
const writeSafetySchema = {
  confirm: z
    .boolean()
    .optional()
    .default(false)
    .describe("Set true to execute after the person approved the dry-run preview. Requires confirmationToken and idempotencyKey."),
  confirmationToken: z
    .string()
    .max(200)
    .optional()
    .describe("confirmationToken from the dry run of exactly these arguments. Single use, valid 10 minutes."),
  dryRun: z
    .boolean()
    .optional()
    .describe("Preview only, change nothing. Defaults to true, or to false when confirm is true."),
  idempotencyKey: z
    .string()
    .max(200)
    .optional()
    .describe("New unique key for this write, 8-200 visible ASCII characters, e.g. a UUID. Retrying with the same key never repeats the write."),
};

export const getAvailabilityInputSchema = z
  .object({
    end: instant("End of the window to check."),
    people: z
      .array(z.string().trim().min(1).max(200))
      .max(20)
      .optional()
      .describe("Colleagues by email or userId (from list_org_directory). Omit for the signed-in person only."),
    start: instant("Start of the window to check."),
  })
  .strict();

export const listMeetingsInputSchema = z
  .object({
    from: instant("Only meetings starting at or after this instant.").optional(),
    limit: z.number().int().min(1).max(100).optional().default(25).describe("Maximum meetings to return (1-100)."),
    range: z
      .enum(["all", "past", "upcoming"])
      .optional()
      .default("upcoming")
      .describe("upcoming (default), past, or all."),
    to: instant("Only meetings starting before this instant.").optional(),
  })
  .strict()
  .superRefine((value, context) => {
    if (
      value.from &&
      value.to &&
      new Date(value.from).getTime() >= new Date(value.to).getTime()
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "from must be before to.",
        path: ["to"],
      });
    }
  });

export const getMeetingNotesInputSchema = z
  .object({
    meetingId: meetingIdSchema,
  })
  .strict();

export const searchMeetingNotesInputSchema = z
  .object({
    limit: z.number().int().min(1).max(20).optional().default(10).describe("Maximum meetings to return (1-20)."),
    query: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .describe("Words to find in meeting titles, AI notes and transcripts, e.g. \"launch checklist\"."),
  })
  .strict();

export const listActionItemsInputSchema = z
  .object({
    limit: z.number().int().min(1).max(100).optional().default(50).describe("Maximum items to return (1-100)."),
    meetingId: meetingIdSchema.optional().describe("Only items from this meeting (id from list_meetings)."),
    status: z
      .enum(["all", "completed", "open"])
      .optional()
      .default("open")
      .describe("open (default), completed, or all."),
  })
  .strict();

export const listOrgDirectoryInputSchema = z
  .object({
    limit: z.number().int().min(1).max(100).optional().default(50).describe("Maximum people to return (1-100)."),
    query: z
      .string()
      .trim()
      .max(80)
      .optional()
      .default("")
      .describe("Part of a name or email, e.g. \"maya\". Empty lists everyone."),
  })
  .strict();

export const listNotificationsInputSchema = z
  .object({
    cursor: z
      .string()
      .trim()
      .min(1)
      .max(512)
      .optional()
      .describe("nextCursor from the previous page. Omit for the newest."),
    limit: z.number().int().min(1).max(50).optional().default(20).describe("Maximum notifications to return (1-50)."),
  })
  .strict();

export const searchMessagesInputSchema = z
  .object({
    limit: z.number().int().min(1).max(50).optional().default(20).describe("Maximum messages to return (1-50)."),
    query: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .describe("Words to find in chat messages, e.g. \"release date\"."),
  })
  .strict();

export const sendMessageInputSchema = z
  .object({
    ...writeSafetySchema,
    channelOrUser: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .describe("A joined channel as #name (e.g. #general) or a room id, or a person as @username or @email for a direct message."),
    dmConsent: z
      .boolean()
      .optional()
      .default(false)
      .describe("Must be true to open a new direct message with someone the person has never messaged. Ask them first."),
    text: z
      .string()
      .trim()
      .min(1)
      .max(5_000)
      .describe("Message text, GitHub-flavored Markdown, up to 5,000 characters."),
  })
  .strict();

export const createChannelInputSchema = z
  .object({
    ...writeSafetySchema,
    name: z
      .string()
      .trim()
      .min(1)
      .max(80)
      .describe("Channel name, e.g. launch-war-room. It is normalized to lowercase with dashes."),
  })
  .strict();

export const addChannelMembersInputSchema = z
  .object({
    ...writeSafetySchema,
    roomId: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .describe("Id of a channel the person has joined (create_channel returns it)."),
    targetUserIds: z
      .array(z.string().trim().min(1).max(200))
      .min(1)
      .max(20)
      .describe("userId values from list_org_directory, 1 to 20."),
  })
  .strict();

const calendarRecurrenceFrequencySchema = z
  .enum(["daily", "weekly", "monthly"])
  .nullable()
  .describe("Repeat daily, weekly or monthly. Omit or null for a one-off event.");
const calendarShareSchema = z
  .object({
    permission: z.enum(["view", "edit"]),
    userId: z.string().trim().min(1).max(200).describe("userId from list_org_directory."),
  })
  .strict();
const recurrenceFields = {
  recurrenceByWeekday: z
    .array(z.number().int().min(0).max(6))
    .max(7)
    .nullable()
    .optional()
    .describe("For weekly repeats: weekdays, 0 = Sunday ... 6 = Saturday, e.g. [1, 3] for Monday and Wednesday."),
  recurrenceCount: z.number().int().min(1).nullable().optional().describe("Stop after this many occurrences."),
  recurrenceFreq: calendarRecurrenceFrequencySchema.optional(),
  recurrenceRule: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .optional()
    .describe("Advanced: an RRULE string such as RRULE:FREQ=WEEKLY;BYDAY=MO. Prefer the recurrence* fields."),
  recurrenceUntil: instantSchema
    .nullable()
    .optional()
    .describe("Last day a repeat may start. ISO-8601 with an offset or Z."),
};
const eventIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .describe("Calendar event id: result.id from an executed create_calendar_event or book_meeting.");

export const createCalendarEventInputSchema = z
  .object({
    ...writeSafetySchema,
    ...recurrenceFields,
    allDay: z.boolean().optional().default(false).describe("All-day event. startsAt and endsAt still need instants."),
    attendeeEmails: emailListSchema("Required attendees by email."),
    description: z.string().max(10_000).nullable().optional().describe("Agenda or notes, plain text."),
    endsAt: instant("When the event ends."),
    location: z.string().max(500).nullable().optional().describe("Room or address. Leave empty for an online meeting."),
    makeMeeting: z
      .boolean()
      .optional()
      .default(false)
      .describe("Also create an OpenMeet video room with a join link."),
    optionalAttendeeEmails: emailListSchema("Optional attendees by email."),
    recurrenceInterval: z.number().int().min(1).optional().default(1).describe("Repeat every N days, weeks or months."),
    scheduledTimeZone: timeZoneSchema
      .nullable()
      .optional()
      .describe("IANA time zone the person thinks in, e.g. Asia/Riyadh. Used for all-day and repeating events."),
    shares: z
      .array(calendarShareSchema)
      .max(100)
      .optional()
      .default([])
      .describe("Give colleagues view or edit access to the event."),
    startsAt: instant("When the event starts."),
    title: z.string().trim().min(1).max(200).describe("Event title, e.g. \"Launch review\"."),
    visibility: visibilitySchema.optional().default("private"),
  })
  .strict();

export const updateCalendarEventInputSchema = z
  .object({
    ...writeSafetySchema,
    ...recurrenceFields,
    allDay: z.boolean().optional().describe("All-day event."),
    description: z.string().max(10_000).nullable().optional().describe("New agenda or notes; null clears it."),
    endsAt: instant("New end.").optional(),
    eventId: eventIdSchema,
    location: z.string().max(500).nullable().optional().describe("New location; null clears it."),
    recurrenceInstanceDate: instantSchema
      .nullable()
      .optional()
      .describe("With scope occurrence: the original start of the occurrence to change, ISO-8601."),
    recurrenceInterval: z.number().int().min(1).optional().describe("Repeat every N days, weeks or months."),
    scope: z
      .enum(["occurrence", "series"])
      .optional()
      .default("series")
      .describe("series (default) changes every occurrence; occurrence changes one, given recurrenceInstanceDate."),
    startsAt: instant("New start.").optional(),
    title: z.string().trim().min(1).max(200).optional().describe("New title."),
    visibility: visibilitySchema.optional(),
  })
  .strict();

export const deleteCalendarEventInputSchema = z
  .object({
    ...writeSafetySchema,
    eventId: eventIdSchema,
    recurrenceInstanceDate: instantSchema
      .nullable()
      .optional()
      .describe("With scope occurrence: the original start of the occurrence to cancel, ISO-8601."),
    scope: z
      .enum(["occurrence", "series"])
      .optional()
      .default("series")
      .describe("series (default) deletes the whole event; occurrence cancels one, given recurrenceInstanceDate."),
  })
  .strict();

export const rsvpCalendarEventInputSchema = z
  .object({
    ...writeSafetySchema,
    eventId: eventIdSchema,
    rsvpStatus: z.enum(["accepted", "declined", "tentative"]).describe("The person's answer."),
  })
  .strict();

export const createActionItemInputSchema = z
  .object({
    ...writeSafetySchema,
    due: z.string().max(120).nullable().optional().describe("Due date as written, e.g. \"Friday\" or \"2026-12-05\"."),
    meetingId: meetingIdSchema,
    owner: z.string().max(120).nullable().optional().describe("Who owns it, by name. Omit for unassigned."),
    text: z.string().trim().min(1).max(500).describe("What needs to be done, e.g. \"Send the launch checklist to legal\"."),
  })
  .strict();

export const bookMeetingInputSchema = z
  .object({
    ...writeSafetySchema,
    attendeeEmails: emailListSchema("Required attendees by email. Check get_availability first."),
    description: z.string().max(10_000).nullable().optional().describe("Agenda, plain text."),
    endsAt: instant("When the meeting ends."),
    location: z.string().max(500).nullable().optional().describe("Room or address, if not only online."),
    makeMeeting: z
      .boolean()
      .optional()
      .default(true)
      .describe("Create an OpenMeet video room with a join link (default true)."),
    optionalAttendeeEmails: emailListSchema("Optional attendees by email."),
    scheduledTimeZone: timeZoneSchema,
    startsAt: instant("When the meeting starts."),
    title: z.string().trim().min(1).max(200).describe("Meeting title, e.g. \"Dispatch 2.0 launch review\"."),
    visibility: visibilitySchema.optional().default("private"),
  })
  .strict();

export const updateActionItemInputSchema = z
  .object({
    ...writeSafetySchema,
    actionItemId: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .describe("Action item id from list_action_items (the `id` field)."),
    done: z.boolean().describe("true marks it complete, false reopens it."),
  })
  .strict();

/** Appended to every write tool's description. */
const WRITE_FLOW =
  "Two steps: the first call changes nothing and returns a preview plus a confirmationToken. Show the preview to the person; only after they agree, call again with the same arguments plus confirm: true, that confirmationToken and a new idempotencyKey (e.g. a UUID).";

/**
 * Sent in the MCP initialize result. Clients put it in the model's context,
 * so it says what OpenMeet is and how the write flow works.
 */
export const MCP_SERVER_INSTRUCTIONS = [
  "OpenMeet is the person's workspace for meetings, calendar, AI meeting notes, action items and team chat.",
  "Every tool acts as the signed-in person and sees only what they can see. Tools that are not listed were not granted; the person can reconnect this client and allow more on the consent screen.",
  "Times are ISO-8601 instants with an offset or Z (2026-12-01T15:00:00Z). Pass the person's IANA time zone where a tool asks for one.",
  `Writes (booking, calendar changes, messages, action items): ${WRITE_FLOW} A confirmation token is valid for 10 minutes and only for those exact arguments.`,
  "Ids come from other tools: meeting ids from list_meetings or search_meeting_notes, user ids from list_org_directory, action item ids from list_action_items.",
].join("\n");

export const AGENT_TOOL_DEFINITIONS = {
  add_channel_members: {
    description: `Add colleagues to a chat channel the person has joined. Use after create_channel, or when asked to invite people to a channel. Look up userIds with list_org_directory first. ${WRITE_FLOW}`,
    inputSchema: addChannelMembersInputSchema,
    scope: "messages:write",
    title: "Add channel members",
    write: true,
  },
  book_meeting: {
    description: `Book a meeting on the person's calendar and, by default, create an OpenMeet video room and invite attendees. Use for "set up a meeting with ...". Check get_availability first; the preview lists attendee conflicts. Example: {"title": "Launch review", "startsAt": "2026-12-01T15:00:00Z", "endsAt": "2026-12-01T15:30:00Z", "scheduledTimeZone": "Asia/Riyadh", "attendeeEmails": ["alex@example.com"]}. ${WRITE_FLOW}`,
    inputSchema: bookMeetingInputSchema,
    scope: "meetings:write",
    title: "Book meeting",
    write: true,
  },
  create_action_item: {
    description: `Add an action item to a meeting the person can see. Use when they ask to record a follow-up from a meeting. Find the meetingId with list_meetings or search_meeting_notes. ${WRITE_FLOW}`,
    inputSchema: createActionItemInputSchema,
    scope: "action-items:write",
    title: "Create action item",
    write: true,
  },
  create_calendar_event: {
    description: `Create a calendar event (timed or all-day, optionally repeating, with attendees and sharing) as the person. Use book_meeting instead for a simple meeting with a video link. Set makeMeeting: true to attach an OpenMeet room; a repeating event then shares one join link. ${WRITE_FLOW}`,
    inputSchema: createCalendarEventInputSchema,
    scope: "calendar:write",
    title: "Create calendar event",
    write: true,
  },
  create_channel: {
    description: `Create a chat channel owned by the person. Returns the channel's roomId for add_channel_members and send_message. ${WRITE_FLOW}`,
    inputSchema: createChannelInputSchema,
    scope: "messages:write",
    title: "Create channel",
    write: true,
  },
  delete_calendar_event: {
    description: `Delete a calendar event the person can edit, or cancel a single occurrence of a repeating one (set scope to occurrence and pass recurrenceInstanceDate). ${WRITE_FLOW}`,
    inputSchema: deleteCalendarEventInputSchema,
    scope: "calendar:write",
    title: "Delete calendar event",
    write: true,
  },
  edit_agent_message: {
    description:
      "Registered agents only (client-credentials token). Replace the whole text of a message this agent posted. To stream a reply: post a placeholder with post_agent_message, then call this with the full text so far as it grows. Edits land at most twice a second per message; a call that comes sooner returns applied: false and is replaced by the next, and the latest text always lands.",
    inputSchema: editAgentMessageInputSchema,
    scope: "agent-conversations:write",
    title: "Edit agent message",
    write: true,
  },
  get_availability: {
    description:
      "Get busy blocks for the person or for colleagues in a time window, to find a free slot before booking. Returns only busy start/end times, never titles or details. Example: {\"start\": \"2026-12-01T06:00:00Z\", \"end\": \"2026-12-01T16:00:00Z\", \"people\": [\"alex@example.com\"]}.",
    inputSchema: getAvailabilityInputSchema,
    scope: "availability:read",
    title: "Get availability",
    write: false,
  },
  get_meeting_notes: {
    description:
      "Get everything the person may see about one meeting: AI notes (summary, decisions), the transcript, action items and their own private rough note. Use after list_meetings or search_meeting_notes gave you a meetingId.",
    inputSchema: getMeetingNotesInputSchema,
    scope: "notes:read",
    title: "Get meeting notes",
    write: false,
  },
  list_action_items: {
    description:
      "List action items assigned to the person, open by default, optionally for one meeting. Use for \"what do I owe\" or \"my follow-ups\". Each item has an id for update_action_item.",
    inputSchema: listActionItemsInputSchema,
    scope: "action-items:read",
    title: "List action items",
    write: false,
  },
  list_agent_conversations: {
    description:
      "Registered agents only (client-credentials token). List the channels and direct messages the agent has been added to, with their roomIds.",
    inputSchema: listAgentConversationsInputSchema,
    scope: "agent-conversations:read",
    title: "List agent conversations",
    write: false,
  },
  list_meetings: {
    description:
      "List the person's meetings (organizer or invitee): upcoming by default, or past or all, optionally within from/to. Returns ids, titles, times and whether AI notes are ready. Use get_meeting_notes for the content.",
    inputSchema: listMeetingsInputSchema,
    scope: "meetings:read",
    title: "List meetings",
    write: false,
  },
  list_notifications: {
    description:
      "List the person's OpenMeet notifications (mentions, invites, notes ready), newest first. Pass nextCursor back as cursor for the next page.",
    inputSchema: listNotificationsInputSchema,
    scope: "notifications:read",
    title: "List notifications",
    write: false,
  },
  list_org_directory: {
    description:
      "Find colleagues in the person's organization by name or email. Returns name, email and userId; use it to resolve people before get_availability, book_meeting, add_channel_members or send_message.",
    inputSchema: listOrgDirectoryInputSchema,
    scope: "people:read",
    title: "List organization directory",
    write: false,
  },
  post_agent_message: {
    description:
      "Registered agents only (client-credentials token). Post as the agent in a conversation it was added to, optionally in a thread. Use it to answer an event delivered to the agent's webhook: pass conversation.roomId and, for a thread, conversation.threadId. Returns messageId for edit_agent_message.",
    inputSchema: postAgentMessageInputSchema,
    scope: "agent-conversations:write",
    title: "Post as agent",
    write: true,
  },
  read_agent_conversation: {
    description:
      "Registered agents only (client-credentials token). Read recent messages, or one thread, in a conversation the agent was added to.",
    inputSchema: readAgentConversationInputSchema,
    scope: "agent-conversations:read",
    title: "Read agent conversation",
    write: false,
  },
  rsvp_calendar_event: {
    description: `Accept, decline or tentatively accept a calendar invitation the person received. ${WRITE_FLOW}`,
    inputSchema: rsvpCalendarEventInputSchema,
    scope: "calendar:write",
    title: "RSVP to calendar event",
    write: true,
  },
  search_messages: {
    description:
      "Search chat messages in channels and direct messages the person has joined. Use for \"what did Alex say about ...\". Returns text, sender, room and time.",
    inputSchema: searchMessagesInputSchema,
    scope: "messages:read",
    title: "Search messages",
    write: false,
  },
  search_meeting_notes: {
    description:
      "Search the titles, AI notes and transcripts of meetings the person can see. Returns matching meetings with a highlighted snippet and the meeting id for get_meeting_notes.",
    inputSchema: searchMeetingNotesInputSchema,
    scope: "notes:read",
    title: "Search meeting notes",
    write: false,
  },
  send_message: {
    description: `Post a chat message as the person to a channel they joined (#name) or to a colleague (@username or @email). Opening a new direct message also needs dmConsent: true. ${WRITE_FLOW}`,
    inputSchema: sendMessageInputSchema,
    scope: "messages:write",
    title: "Send message",
    write: true,
  },
  update_calendar_event: {
    description: `Change a calendar event the person can edit: the whole series (default) or one occurrence (set scope to occurrence and pass recurrenceInstanceDate). Send only the fields that change. ${WRITE_FLOW}`,
    inputSchema: updateCalendarEventInputSchema,
    scope: "calendar:write",
    title: "Update calendar event",
    write: true,
  },
  update_action_item: {
    description: `Mark one of the person's action items done or not done. Get the id from list_action_items. ${WRITE_FLOW}`,
    inputSchema: updateActionItemInputSchema,
    scope: "action-items:write",
    title: "Update action item",
    write: true,
  },
} as const satisfies Record<
  string,
  {
    description: string;
    inputSchema: ZodTypeAny;
    scope: string;
    title: string;
    write: boolean;
  }
>;

export type AgentToolName = keyof typeof AGENT_TOOL_DEFINITIONS;

export const AGENT_TOOL_NAMES = Object.keys(
  AGENT_TOOL_DEFINITIONS,
) as AgentToolName[];

export function isAgentToolName(value: string): value is AgentToolName {
  return Object.hasOwn(AGENT_TOOL_DEFINITIONS, value);
}

export function getAgentToolCatalog() {
  return AGENT_TOOL_NAMES.map((name) => {
    const definition = AGENT_TOOL_DEFINITIONS[name];
    return {
      description: definition.description,
      name,
      scope: definition.scope,
      title: definition.title,
      write: definition.write,
    };
  });
}

interface AgentAuditStart {
  agentClientId: string;
  argsHash: string;
  delegatedUserId: string;
  grantId: string;
  idempotencyKeyHash: string | null;
  organizationId: string;
  outcome: "started";
  tool: AgentToolName;
  transport: AgentTransport;
}

interface AgentAuditFinish {
  completedAt: Date;
  durationMs: number;
  errorCode?: string;
  outcome: "failed" | "succeeded";
}

interface AgentToolDependencies {
  addChannelMembers: typeof addChannelMembers;
  createCalendarEvent: typeof createCalendarEvent;
  createManualActionItemForVisibleMeeting: typeof createManualActionItemForVisibleMeeting;
  createMessagingChannel: typeof createMessagingChannel;
  createAgentAudit: (data: AgentAuditStart) => Promise<{ id: string }>;
  deleteCalendarEvent: typeof deleteCalendarEvent;
  enforceRateLimit: typeof enforceRateLimit;
  getCalendarDirectory: typeof getCalendarDirectory;
  inspectMessagingDestination: typeof inspectMessagingDestination;
  inspectCalendarEventRsvp: typeof inspectCalendarEventRsvp;
  inspectEditableCalendarEvent: typeof inspectEditableCalendarEventForAgent;
  inspectManualActionItemCreation: typeof inspectManualActionItemCreation;
  issueAgentWriteConfirmation: typeof issueAgentWriteConfirmation;
  listMessagingRooms: typeof listMessagingRooms;
  listNotificationsForUser: typeof listNotificationsForUser;
  runIdempotentAgentWrite: typeof runIdempotentAgentWrite;
  searchMessagingMessages: typeof searchMessagingMessages;
  sendMessagingToDestination: typeof sendMessagingToDestination;
  updateCalendarEvent: typeof updateCalendarEvent;
  updateCalendarEventRsvp: typeof updateCalendarEventRsvp;
  updateAgentAudit: (id: string, data: AgentAuditFinish) => Promise<void>;
}

async function inspectEditableCalendarEventForAgent(
  principal: AgentPrincipal,
  eventId: string,
) {
  return prisma.$transaction(async (transaction) => {
    const { event } = await requireEditableCalendarEvent(
      transaction,
      eventId,
      principal.userId,
      principal.organizationId,
    );

    return {
      allDay: event.allDay,
      endsAt: event.endsAt.toISOString(),
      eventId: event.id,
      linkedMeeting: Boolean(event.meetingId),
      recurrenceByWeekday: event.recurrenceByWeekday,
      recurrenceCount: event.recurrenceCount,
      recurrenceFreq: event.recurrenceFreq,
      recurrenceInterval: event.recurrenceInterval,
      recurrenceUntil: event.recurrenceUntil?.toISOString() ?? null,
      startsAt: event.startsAt.toISOString(),
      title: event.title,
      visibility: event.visibility,
    };
  });
}

const defaultAgentToolDependencies: AgentToolDependencies = {
  addChannelMembers,
  createCalendarEvent,
  createManualActionItemForVisibleMeeting,
  createMessagingChannel,
  createAgentAudit: (data) =>
    prisma.agentAuditLog.create({ data, select: { id: true } }),
  deleteCalendarEvent,
  enforceRateLimit,
  getCalendarDirectory,
  inspectCalendarEventRsvp,
  inspectEditableCalendarEvent: inspectEditableCalendarEventForAgent,
  inspectManualActionItemCreation,
  inspectMessagingDestination,
  issueAgentWriteConfirmation,
  listMessagingRooms,
  listNotificationsForUser,
  runIdempotentAgentWrite,
  searchMessagingMessages,
  sendMessagingToDestination,
  updateCalendarEvent,
  updateCalendarEventRsvp,
  updateAgentAudit: async (id, data) => {
    await prisma.agentAuditLog.update({ data, where: { id } });
  },
};

function currentUserFromPrincipal(principal: AgentPrincipal) {
  return {
    email: principal.email,
    id: principal.userId,
    name: principal.name,
    organizationId: principal.organizationId,
  };
}

function resolveDirectoryPeople(
  directory: Awaited<ReturnType<typeof getCalendarDirectory>>,
  requested: string[] | undefined,
  principal: AgentPrincipal,
) {
  if (!requested?.length) {
    const self = directory.find((person) => person.id === principal.userId);
    if (!self) {
      throw new AgentGatewayError(
        "The delegated employee is no longer in the organization directory.",
        403,
        "membership_required",
      );
    }
    return [self];
  }

  const resolved = new Map<string, (typeof directory)[number]>();
  for (const query of requested) {
    const normalized = query.toLocaleLowerCase().trim();
    const exact = directory.filter(
      (person) =>
        person.id === query ||
        person.email.toLocaleLowerCase() === normalized ||
        person.name.toLocaleLowerCase() === normalized,
    );
    const matches =
      exact.length > 0
        ? exact
        : directory.filter(
            (person) =>
              person.email.toLocaleLowerCase().includes(normalized) ||
              person.name.toLocaleLowerCase().includes(normalized),
          );

    if (matches.length === 0) {
      throw agentNotFound(`No colleague matched “${query}”.`);
    }
    if (matches.length > 1) {
      throw new AgentGatewayError(
        `“${query}” is ambiguous. Use an exact email or user ID. Matches: ${matches
          .slice(0, 5)
          .map((person) => `${person.name} <${person.email}>`)
          .join(", ")}`,
        409,
        "ambiguous_person",
      );
    }

    resolved.set(matches[0].id, matches[0]);
  }

  return [...resolved.values()];
}

async function runGetAvailability(
  rawInput: unknown,
  principal: AgentPrincipal,
) {
  const input = getAvailabilityInputSchema.parse(rawInput);
  const window = parseCalendarWindow(input.start, input.end);
  const directory = await getCalendarDirectory(
    principal.userId,
    principal.organizationId,
  );
  const people = resolveDirectoryPeople(directory, input.people, principal);
  const availability = await getFreeBusy(
    people.map((person) => person.id),
    { ...window, organizationId: principal.organizationId, viewerUserId: principal.userId },
  );
  const busyByUser = new Map(
    availability.map((entry) => [entry.userId, entry.busy]),
  );

  return {
    people: people.map((person) => ({
      busy: busyByUser.get(person.id) ?? [],
      email: person.email,
      name: person.name,
      userId: person.id,
    })),
    window: { end: window.end.toISOString(), start: window.start.toISOString() },
  };
}

async function runListMeetings(rawInput: unknown, principal: AgentPrincipal) {
  const input = listMeetingsInputSchema.parse(rawInput);
  const summaries = await getMeetingSummariesForUser(currentUserFromPrincipal(principal));
  const source =
    input.range === "past"
      ? summaries.pastMeetings
      : input.range === "upcoming"
        ? summaries.upcomingMeetings
        : summaries.allMeetings;
  const from = input.from ? new Date(input.from).getTime() : Number.NEGATIVE_INFINITY;
  const to = input.to ? new Date(input.to).getTime() : Number.POSITIVE_INFINITY;
  const meetings = source
    .filter((meeting) => {
      const instant = new Date(meeting.scheduledAt ?? meeting.createdAt).getTime();
      return instant >= from && instant < to;
    })
    .slice(0, input.limit);

  return { meetings, range: input.range, total: meetings.length };
}

async function runSearchMeetingNotes(
  rawInput: unknown,
  principal: AgentPrincipal,
) {
  const input = searchMeetingNotesInputSchema.parse(rawInput);
  const results = await searchVisibleMeetings(
    currentUserFromPrincipal(principal),
    input.query,
  );

  return { query: input.query, results: results.slice(0, input.limit) };
}

async function runGetMeetingNotes(rawInput: unknown, principal: AgentPrincipal) {
  const input = getMeetingNotesInputSchema.parse(rawInput);
  const notes = await getMeetingNotesForUser(
    currentUserFromPrincipal(principal),
    input.meetingId,
  );

  if (!notes) {
    throw agentNotFound("Meeting notes are unavailable to the delegated employee.");
  }

  return notes;
}

async function runListActionItems(rawInput: unknown, principal: AgentPrincipal) {
  const input = listActionItemsInputSchema.parse(rawInput);
  const items = await getOwnedActionItemsForUser(currentUserFromPrincipal(principal));
  const filtered = items
    .filter((item) => !input.meetingId || item.meetingId === input.meetingId)
    .filter((item) => {
      if (input.status === "open") return !item.done;
      if (input.status === "completed") return item.done;
      return true;
    })
    .slice(0, input.limit);

  return { actionItems: filtered, status: input.status, total: filtered.length };
}

async function runListOrgDirectory(
  rawInput: unknown,
  principal: AgentPrincipal,
  dependencies: AgentToolDependencies,
) {
  const input = listOrgDirectoryInputSchema.parse(rawInput);
  const normalizedQuery = input.query.toLocaleLowerCase().trim();
  const directory = await dependencies.getCalendarDirectory(
    principal.userId,
    principal.organizationId,
  );
  const people = directory
    .filter((person) => person.id !== principal.userId)
    .filter(
      (person) =>
        !normalizedQuery ||
        person.email.toLocaleLowerCase().includes(normalizedQuery) ||
        person.name.toLocaleLowerCase().includes(normalizedQuery),
    )
    .slice(0, input.limit)
    .map((person) => ({
      email: person.email,
      name: person.name,
      userId: person.id,
    }));

  return { people, total: people.length };
}

async function runListNotifications(
  rawInput: unknown,
  principal: AgentPrincipal,
  dependencies: AgentToolDependencies,
) {
  const input = listNotificationsInputSchema.parse(rawInput);
  const cursor = decodeNotificationCursor(input.cursor ?? null);

  if (input.cursor && !cursor) {
    throw new AgentGatewayError("cursor is invalid.", 400, "invalid_arguments");
  }

  return dependencies.listNotificationsForUser(currentUserFromPrincipal(principal), {
    cursor,
    limit: input.limit,
  });
}

async function runSearchMessages(
  rawInput: unknown,
  principal: AgentPrincipal,
  dependencies: AgentToolDependencies,
) {
  const input = searchMessagesInputSchema.parse(rawInput);
  return dependencies.searchMessagingMessages(
    currentUserFromPrincipal(principal),
    input.query,
    input.limit,
  );
}

type AgentWriteSafetyInput = {
  confirm: boolean;
  confirmationToken?: string;
  dryRun?: boolean;
  idempotencyKey?: string;
};

/**
 * A write previews unless the caller asks to execute. `confirm: true` alone
 * means execute, so a model that forgets `dryRun: false` does not loop on
 * previews; execution still needs the dry run's one-time token.
 */
function isDryRun(input: Pick<AgentWriteSafetyInput, "confirm" | "dryRun">) {
  return input.dryRun ?? !input.confirm;
}

const CONFIRM_NEXT_STEP =
  "Nothing has changed yet. Show this preview to the person. Only if they agree, call the same tool again with exactly the same arguments plus confirm: true, confirmationToken from this response, and a new idempotencyKey (for example a UUID).";

async function runConfirmedAgentWrite<T>({
  argsHash,
  dependencies,
  execute,
  input,
  preview,
  principal,
  tool,
}: {
  argsHash: string;
  dependencies: AgentToolDependencies;
  execute: () => Promise<T>;
  input: AgentWriteSafetyInput;
  preview: unknown;
  principal: AgentPrincipal;
  tool: AgentToolName;
}) {
  if (isDryRun(input)) {
    const confirmation = await dependencies.issueAgentWriteConfirmation({
      argsHash,
      principal,
      tool,
    });
    return {
      confirmationExpiresAt: confirmation.expiresAt,
      confirmationToken: confirmation.token,
      dryRun: true as const,
      nextStep: CONFIRM_NEXT_STEP,
      preview,
      requiresConfirmation: true as const,
    };
  }

  if (!input.confirm || !input.confirmationToken || !input.idempotencyKey) {
    throw new AgentGatewayError(
      "Execute a dry run first, then set confirm=true and provide its confirmationToken plus a unique idempotencyKey.",
      400,
      "confirmation_required",
    );
  }

  const write = await dependencies.runIdempotentAgentWrite({
    argsHash,
    confirmationToken: input.confirmationToken,
    execute,
    idempotencyKey: input.idempotencyKey,
    principal,
    tool,
  });

  return {
    dryRun: false as const,
    idempotentReplay: write.idempotentReplay,
    result: write.result,
  };
}

async function runCreateChannel(
  rawInput: unknown,
  principal: AgentPrincipal,
  dependencies: AgentToolDependencies,
) {
  const input = createChannelInputSchema.parse(rawInput);
  const name = normalizeMessagingChannelName(input.name);
  const businessInput = { name };

  return runConfirmedAgentWrite({
    argsHash: hashAgentArguments(businessInput),
    dependencies,
    execute: () =>
      dependencies.createMessagingChannel(
        currentUserFromPrincipal(principal),
        name,
      ),
    input,
    preview: { name },
    principal,
    tool: "create_channel",
  });
}

async function runAddChannelMembers(
  rawInput: unknown,
  principal: AgentPrincipal,
  dependencies: AgentToolDependencies,
) {
  const input = addChannelMembersInputSchema.parse(rawInput);
  const actor = currentUserFromPrincipal(principal);
  const room = (await dependencies.listMessagingRooms(actor)).rooms.find(
    (candidate) => candidate.id === input.roomId,
  );

  if (!room) {
    throw new AgentGatewayError(
      "Join this channel before adding members.",
      403,
      "messaging_forbidden",
    );
  }
  if (room.kind === "direct") {
    throw new AgentGatewayError(
      "Members cannot be added to a direct-message room.",
      400,
      "invalid_room_type",
    );
  }

  const uniqueTargetUserIds = [
    ...new Set(input.targetUserIds.map((userId) => userId.trim())),
  ];
  const directory = await dependencies.getCalendarDirectory(
    principal.userId,
    principal.organizationId,
  );
  const byId = new Map(directory.map((person) => [person.id, person]));
  const targets = uniqueTargetUserIds.map((userId) => byId.get(userId));

  if (targets.some((target) => !target || target.id === principal.userId)) {
    throw agentNotFound("One or more colleagues are unavailable.");
  }

  const resolvedTargets = targets as Array<(typeof directory)[number]>;
  const businessInput = {
    roomId: room.id,
    targetUserIds: resolvedTargets.map((target) => target.id),
  };

  return runConfirmedAgentWrite({
    argsHash: hashAgentArguments(businessInput),
    dependencies,
    execute: () =>
      dependencies.addChannelMembers(
        actor,
        businessInput.roomId,
        businessInput.targetUserIds,
      ),
    input,
    preview: {
      room: { displayName: room.displayName, roomId: room.id },
      targets: resolvedTargets.map((target) => ({
        email: target.email,
        name: target.name,
        userId: target.id,
      })),
    },
    principal,
    tool: "add_channel_members",
  });
}

function compactObject(value: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(value).filter(([, entry]) => entry !== undefined),
  );
}

function serializedCreateCalendarEventInput(
  input: ReturnType<typeof parseCreateCalendarEventInput>,
) {
  return {
    allDay: input.allDay,
    attendeeEmails: input.attendeeEmails,
    description: input.description,
    endsAt: input.endsAt.toISOString(),
    location: input.location,
    makeMeeting: input.makeMeeting,
    optionalAttendeeEmails: input.optionalAttendeeEmails,
    recurrenceByWeekday: input.recurrenceByWeekday,
    recurrenceCount: input.recurrenceCount,
    recurrenceFreq: input.recurrenceFreq,
    recurrenceInterval: input.recurrenceInterval,
    recurrenceRule: input.recurrenceRule,
    recurrenceUntil: input.recurrenceUntil?.toISOString() ?? null,
    scheduledTimeZone: input.scheduledTimeZone,
    shares: input.shares,
    startsAt: input.startsAt.toISOString(),
    title: input.title,
    visibility: input.visibility,
  };
}

function serializedCalendarMutationInput(
  input: ReturnType<typeof parseUpdateCalendarEventInput>,
) {
  return Object.fromEntries(
    Object.entries(input).map(([key, value]) => [
      key,
      value instanceof Date ? value.toISOString() : value,
    ]),
  );
}

async function runCreateCalendarEvent(
  rawInput: unknown,
  principal: AgentPrincipal,
  dependencies: AgentToolDependencies,
) {
  const input = createCalendarEventInputSchema.parse(rawInput);
  const parsed = parseCreateCalendarEventInput(
    compactObject({
      allDay: input.allDay,
      attendeeEmails: input.attendeeEmails,
      description: input.description,
      endsAt: input.endsAt,
      location: input.location,
      makeMeeting: input.makeMeeting,
      optionalAttendeeEmails: input.optionalAttendeeEmails,
      recurrenceByWeekday: input.recurrenceByWeekday,
      recurrenceCount: input.recurrenceCount,
      recurrenceFreq: input.recurrenceFreq,
      recurrenceInterval: input.recurrenceInterval,
      recurrenceRule: input.recurrenceRule,
      recurrenceUntil: input.recurrenceUntil,
      scheduledTimeZone: input.scheduledTimeZone,
      shares: input.shares,
      startsAt: input.startsAt,
      title: input.title,
      visibility: input.visibility,
    }),
  );
  const directory = await dependencies.getCalendarDirectory(
    principal.userId,
    principal.organizationId,
  );
  const directoryById = new Map(directory.map((person) => [person.id, person]));
  const invalidShare = parsed.shares.find(
    (share) =>
      share.userId !== principal.userId && !directoryById.has(share.userId),
  );

  if (invalidShare) {
    throw new AgentGatewayError(
      "Events can only be shared with members of the delegated employee's organization.",
      403,
      "calendar_forbidden",
    );
  }

  const businessInput = serializedCreateCalendarEventInput(parsed);

  return runConfirmedAgentWrite({
    argsHash: hashAgentArguments(businessInput),
    dependencies,
    execute: () =>
      dependencies.createCalendarEvent(
        {
          defaultNotesTemplate: principal.defaultNotesTemplate,
          email: principal.email,
          id: principal.userId,
          organizationId: principal.organizationId,
        },
        parsed,
      ),
    input,
    preview: {
      ...businessInput,
      shares: parsed.shares.map((share) => {
        const person = directoryById.get(share.userId);
        return {
          email: person?.email ?? principal.email,
          name: person?.name ?? principal.name,
          permission: share.permission,
          userId: share.userId,
        };
      }),
    },
    principal,
    tool: "create_calendar_event",
  });
}

async function runUpdateCalendarEvent(
  rawInput: unknown,
  principal: AgentPrincipal,
  dependencies: AgentToolDependencies,
) {
  const input = updateCalendarEventInputSchema.parse(rawInput);
  const parsed = parseUpdateCalendarEventInput(
    compactObject({
      allDay: input.allDay,
      description: input.description,
      endsAt: input.endsAt,
      location: input.location,
      recurrenceByWeekday: input.recurrenceByWeekday,
      recurrenceCount: input.recurrenceCount,
      recurrenceFreq: input.recurrenceFreq,
      recurrenceInstanceDate: input.recurrenceInstanceDate,
      recurrenceInterval: input.recurrenceInterval,
      recurrenceRule: input.recurrenceRule,
      recurrenceUntil: input.recurrenceUntil,
      scope: input.scope,
      startsAt: input.startsAt,
      title: input.title,
      visibility: input.visibility,
    }),
  );
  const current = await dependencies.inspectEditableCalendarEvent(
    principal,
    input.eventId,
  );
  const changes = serializedCalendarMutationInput(parsed);
  const businessInput = { changes, eventId: current.eventId };

  return runConfirmedAgentWrite({
    argsHash: hashAgentArguments(businessInput),
    dependencies,
    execute: () =>
      dependencies.updateCalendarEvent(
        principal.userId,
        current.eventId,
        parsed,
        principal.organizationId,
      ),
    input,
    preview: { changes, current },
    principal,
    tool: "update_calendar_event",
  });
}

async function runDeleteCalendarEvent(
  rawInput: unknown,
  principal: AgentPrincipal,
  dependencies: AgentToolDependencies,
) {
  const input = deleteCalendarEventInputSchema.parse(rawInput);
  const target = parseCalendarMutationTarget(
    input.scope,
    input.recurrenceInstanceDate,
  );
  const current = await dependencies.inspectEditableCalendarEvent(
    principal,
    input.eventId,
  );
  const businessInput = {
    eventId: current.eventId,
    recurrenceInstanceDate: target.recurrenceInstanceDate?.toISOString() ?? null,
    scope: target.scope,
  };

  return runConfirmedAgentWrite({
    argsHash: hashAgentArguments(businessInput),
    dependencies,
    execute: () =>
      dependencies.deleteCalendarEvent(
        principal.userId,
        current.eventId,
        target,
        principal.organizationId,
      ),
    input,
    preview: { current, target: businessInput },
    principal,
    tool: "delete_calendar_event",
  });
}

async function runRsvpCalendarEvent(
  rawInput: unknown,
  principal: AgentPrincipal,
  dependencies: AgentToolDependencies,
) {
  const input = rsvpCalendarEventInputSchema.parse(rawInput);
  const rsvpStatus = parseCalendarRsvpStatus({
    rsvpStatus: input.rsvpStatus,
  });
  const viewer = {
    email: principal.email,
    id: principal.userId,
    organizationId: principal.organizationId,
  };
  const current = await dependencies.inspectCalendarEventRsvp(
    viewer,
    input.eventId,
  );
  const businessInput = { eventId: current.eventId, rsvpStatus };

  return runConfirmedAgentWrite({
    argsHash: hashAgentArguments(businessInput),
    dependencies,
    execute: () =>
      dependencies.updateCalendarEventRsvp(
        viewer,
        current.eventId,
        rsvpStatus,
      ),
    input,
    preview: {
      eventId: current.eventId,
      fromRsvpStatus: current.currentRsvpStatus,
      toRsvpStatus: rsvpStatus,
    },
    principal,
    tool: "rsvp_calendar_event",
  });
}

async function runCreateActionItem(
  rawInput: unknown,
  principal: AgentPrincipal,
  dependencies: AgentToolDependencies,
) {
  const input = createActionItemInputSchema.parse(rawInput);
  let sanitized: ReturnType<typeof sanitizeActionItemInput>;
  try {
    sanitized = sanitizeActionItemInput(input);
  } catch (error) {
    throw new AgentGatewayError(
      error instanceof Error ? error.message : "Action item input is invalid.",
      400,
      "invalid_arguments",
    );
  }
  const creationInput = {
    ...sanitized,
    meetingId: input.meetingId,
  };
  const inspected = await dependencies.inspectManualActionItemCreation(
    currentUserFromPrincipal(principal),
    creationInput,
  );

  if (!inspected) {
    throw agentNotFound("Meeting not found.");
  }

  const businessInput = {
    due: inspected.item.due,
    meetingId: inspected.meeting.id,
    normalizedText: inspected.item.normalizedText,
    owner: inspected.item.owner,
    text: inspected.item.text,
  };

  return runConfirmedAgentWrite({
    argsHash: hashAgentArguments(businessInput),
    dependencies,
    execute: async () => {
      const saved = await dependencies.createManualActionItemForVisibleMeeting(
        currentUserFromPrincipal(principal),
        creationInput,
      );
      if (!saved) {
        throw agentNotFound("Meeting not found.");
      }
      return saved.item;
    },
    input,
    preview: {
      due: inspected.item.due,
      meeting: {
        meetingId: inspected.meeting.id,
        title: inspected.meeting.title,
      },
      normalizedText: inspected.item.normalizedText,
      owner: inspected.item.owner,
      text: inspected.item.text,
    },
    principal,
    tool: "create_action_item",
  });
}

function sendMessageBusinessInput(
  input: z.infer<typeof sendMessageInputSchema>,
  destination: Awaited<ReturnType<typeof inspectMessagingDestination>>,
) {
  return {
    channelOrUser: input.channelOrUser,
    dmConsent: input.dmConsent,
    resolvedRoomId: destination.roomId,
    resolvedTargetUserId: destination.targetUserId,
    text: input.text,
  };
}

async function runSendMessage(
  rawInput: unknown,
  principal: AgentPrincipal,
  dependencies: AgentToolDependencies,
) {
  const input = sendMessageInputSchema.parse(rawInput);
  const destination = await dependencies.inspectMessagingDestination(
    currentUserFromPrincipal(principal),
    input.channelOrUser,
  );
  const businessInput = sendMessageBusinessInput(input, destination);

  if (destination.requiresDmConsent && !input.dmConsent) {
    throw new AgentGatewayError(
      "Opening this direct-message conversation requires dmConsent=true before the dry run.",
      400,
      "dm_consent_required",
    );
  }

  const argsHash = hashAgentArguments(businessInput);
  const preview = {
    destination: {
      displayName: destination.displayName,
      kind: destination.kind,
      opensNewDirectMessage: destination.requiresDmConsent,
      roomId: destination.roomId,
    },
    text: input.text,
  };

  if (isDryRun(input)) {
    const confirmation = await dependencies.issueAgentWriteConfirmation({
      argsHash,
      principal,
      tool: "send_message",
    });
    return {
      confirmationExpiresAt: confirmation.expiresAt,
      confirmationToken: confirmation.token,
      dryRun: true,
      nextStep: CONFIRM_NEXT_STEP,
      preview,
      requiresConfirmation: true,
    };
  }

  if (!input.confirm || !input.confirmationToken || !input.idempotencyKey) {
    throw new AgentGatewayError(
      "Execute a dry run first, then set confirm=true and provide its confirmationToken plus a unique idempotencyKey.",
      400,
      "confirmation_required",
    );
  }

  const write = await dependencies.runIdempotentAgentWrite({
    argsHash,
    confirmationToken: input.confirmationToken,
    execute: () =>
      dependencies.sendMessagingToDestination(
        currentUserFromPrincipal(principal),
        destination,
        input.text,
        input.dmConsent,
      ),
    idempotencyKey: input.idempotencyKey,
    principal,
    tool: "send_message",
  });

  return {
    dryRun: false,
    idempotentReplay: write.idempotentReplay,
    result: write.result,
  };
}

function bookMeetingBusinessInput(
  input: z.infer<typeof bookMeetingInputSchema>,
) {
  return {
    attendeeEmails: input.attendeeEmails,
    description: input.description ?? null,
    endsAt: input.endsAt,
    location: input.location ?? null,
    makeMeeting: input.makeMeeting,
    optionalAttendeeEmails: input.optionalAttendeeEmails,
    scheduledTimeZone: input.scheduledTimeZone,
    startsAt: input.startsAt,
    title: input.title,
    visibility: input.visibility,
  };
}

async function getBookingConflictCheck(
  input: {
    attendeeEmails: string[];
    endsAt: Date;
    optionalAttendeeEmails: string[];
    startsAt: Date;
  },
  principal: AgentPrincipal,
) {
  const directory = await getCalendarDirectory(
    principal.userId,
    principal.organizationId,
  );
  const requestedEmails = new Set(
    input.attendeeEmails.map((email) => email.toLocaleLowerCase()),
  );
  const optionalAttendeeEmailSet = new Set(
    input.optionalAttendeeEmails.map((email) => email.toLocaleLowerCase()),
  );
  const people = directory.filter(
    (person) =>
      person.id === principal.userId ||
      requestedEmails.has(person.email.toLocaleLowerCase()),
  );
  const availability = await getFreeBusy(
    people.map((person) => person.id),
    {
      end: input.endsAt,
      start: input.startsAt,
      organizationId: principal.organizationId,
      viewerUserId: principal.userId,
    },
  );
  const busyByUser = new Map(
    availability.map((entry) => [entry.userId, entry.busy]),
  );
  const internalEmails = new Set(
    people.map((person) => person.email.toLocaleLowerCase()),
  );
  const conflicts = people
    .map((person) => ({
      busy: busyByUser.get(person.id) ?? [],
      email: person.email,
      name: person.name,
      optionality:
        person.id !== principal.userId &&
        optionalAttendeeEmailSet.has(person.email.toLocaleLowerCase())
          ? "optional"
          : "required",
      userId: person.id,
    }))
    .filter((person) => person.busy.length > 0);

  return {
    checkedPeople: people.map((person) => ({
      email: person.email,
      name: person.name,
      optionality:
        person.id !== principal.userId &&
        optionalAttendeeEmailSet.has(person.email.toLocaleLowerCase())
          ? "optional"
          : "required",
      userId: person.id,
    })),
    conflicts,
    hasConflicts: conflicts.some(
      (conflict) => conflict.optionality === "required",
    ),
    optionalConflicts: conflicts.filter(
      (conflict) => conflict.optionality === "optional",
    ),
    requiredConflicts: conflicts.filter(
      (conflict) => conflict.optionality === "required",
    ),
    uncheckedAttendeeEmails: input.attendeeEmails.filter(
      (email) => !internalEmails.has(email.toLocaleLowerCase()),
    ),
  };
}

async function runBookMeeting(rawInput: unknown, principal: AgentPrincipal) {
  const input = bookMeetingInputSchema.parse(rawInput);
  const businessInput = bookMeetingBusinessInput(input);
  const parsed = parseCreateCalendarEventInput({
    ...businessInput,
    allDay: false,
    recurrenceRule: null,
    shares: [],
  });
  const argsHash = hashAgentArguments(businessInput);
  const conflictCheck = await getBookingConflictCheck(parsed, principal);
  const preview = {
    attendeeEmails: parsed.attendeeEmails,
    description: parsed.description,
    endsAt: parsed.endsAt.toISOString(),
    location: parsed.location,
    makeMeeting: parsed.makeMeeting,
    optionalAttendeeEmails: parsed.optionalAttendeeEmails,
    scheduledTimeZone: parsed.scheduledTimeZone,
    startsAt: parsed.startsAt.toISOString(),
    title: parsed.title,
    visibility: parsed.visibility,
    conflictCheck,
  };

  if (isDryRun(input)) {
    const confirmation = await issueAgentWriteConfirmation({
      argsHash,
      principal,
      tool: "book_meeting",
    });
    return {
      confirmationExpiresAt: confirmation.expiresAt,
      confirmationToken: confirmation.token,
      dryRun: true,
      nextStep: CONFIRM_NEXT_STEP,
      preview,
      requiresConfirmation: true,
    };
  }

  if (!input.confirm || !input.confirmationToken || !input.idempotencyKey) {
    throw new AgentGatewayError(
      "Execute a dry run first, then set confirm=true and provide its confirmationToken plus a unique idempotencyKey.",
      400,
      "confirmation_required",
    );
  }

  const write = await runIdempotentAgentWrite({
    argsHash,
    confirmationToken: input.confirmationToken,
    execute: () =>
      createCalendarEvent(
        {
          defaultNotesTemplate: principal.defaultNotesTemplate,
          email: principal.email,
          id: principal.userId,
          organizationId: principal.organizationId,
        },
        parsed,
      ),
    idempotencyKey: input.idempotencyKey,
    principal,
    tool: "book_meeting",
  });

  return {
    dryRun: false,
    idempotentReplay: write.idempotentReplay,
    meeting: write.result,
  };
}

async function runUpdateActionItem(
  rawInput: unknown,
  principal: AgentPrincipal,
) {
  const input = updateActionItemInputSchema.parse(rawInput);
  const businessInput = { actionItemId: input.actionItemId, done: input.done };
  const argsHash = hashAgentArguments(businessInput);
  const current = await findOwnedActionItem(
    currentUserFromPrincipal(principal),
    input.actionItemId,
  );

  if (!current) {
    throw agentNotFound("Action item not found.");
  }

  const preview = {
    actionItemId: current.id,
    fromDone: current.done,
    meetingId: current.meetingId,
    text: current.text,
    toDone: input.done,
  };

  if (isDryRun(input)) {
    const confirmation = await issueAgentWriteConfirmation({
      argsHash,
      principal,
      tool: "update_action_item",
    });
    return {
      confirmationExpiresAt: confirmation.expiresAt,
      confirmationToken: confirmation.token,
      dryRun: true,
      nextStep: CONFIRM_NEXT_STEP,
      preview,
      requiresConfirmation: true,
    };
  }

  if (!input.confirm || !input.confirmationToken || !input.idempotencyKey) {
    throw new AgentGatewayError(
      "Execute a dry run first, then set confirm=true and provide its confirmationToken plus a unique idempotencyKey.",
      400,
      "confirmation_required",
    );
  }

  const write = await runIdempotentAgentWrite({
    argsHash,
    confirmationToken: input.confirmationToken,
    execute: async () => {
      const saved = await setOwnedActionItemDone(
        currentUserFromPrincipal(principal),
        input.actionItemId,
        input.done,
      );
      if (!saved) {
        throw agentNotFound("Action item not found.");
      }
      return saved.item;
    },
    idempotencyKey: input.idempotencyKey,
    principal,
    tool: "update_action_item",
  });

  return {
    actionItem: write.result,
    dryRun: false,
    idempotentReplay: write.idempotentReplay,
  };
}

function toAgentGatewayError(error: unknown) {
  if (error instanceof AgentGatewayError) return error;
  if (error instanceof CalendarError) {
    return new AgentGatewayError(error.message, error.status, error.code);
  }
  if (error instanceof MessagingError) {
    return new AgentGatewayError(error.message, error.status, error.code);
  }
  if (error instanceof ZodError) {
    return new AgentGatewayError(
      error.issues.map((issue) => `${issue.path.join(".") || "input"}: ${issue.message}`).join("; "),
      400,
      "invalid_arguments",
    );
  }
  if (error instanceof RateLimitExceededError) {
    return new AgentGatewayError(
      `Agent call quota exceeded. Retry in ${error.result.retryAfterSeconds} seconds.`,
      429,
      "rate_limited",
    );
  }

  console.error("Agent tool execution failed", error);
  return new AgentGatewayError(
    "The agent tool could not complete the request.",
    500,
    "internal_error",
  );
}

async function runTool(
  tool: AgentToolName,
  input: unknown,
  principal: AgentPrincipal,
  dependencies: AgentToolDependencies,
) {
  switch (tool) {
    case "add_channel_members":
      return runAddChannelMembers(input, principal, dependencies);
    case "book_meeting":
      return runBookMeeting(input, principal);
    case "create_action_item":
      return runCreateActionItem(input, principal, dependencies);
    case "create_calendar_event":
      return runCreateCalendarEvent(input, principal, dependencies);
    case "create_channel":
      return runCreateChannel(input, principal, dependencies);
    case "delete_calendar_event":
      return runDeleteCalendarEvent(input, principal, dependencies);
    case "edit_agent_message":
      return runEditAgentMessage(input, principal);
    case "get_availability":
      return runGetAvailability(input, principal);
    case "get_meeting_notes":
      return runGetMeetingNotes(input, principal);
    case "list_action_items":
      return runListActionItems(input, principal);
    case "list_agent_conversations":
      return runListAgentConversations(input, principal);
    case "list_meetings":
      return runListMeetings(input, principal);
    case "post_agent_message":
      return runPostAgentMessage(input, principal);
    case "read_agent_conversation":
      return runReadAgentConversation(input, principal);
    case "list_notifications":
      return runListNotifications(input, principal, dependencies);
    case "list_org_directory":
      return runListOrgDirectory(input, principal, dependencies);
    case "rsvp_calendar_event":
      return runRsvpCalendarEvent(input, principal, dependencies);
    case "search_messages":
      return runSearchMessages(input, principal, dependencies);
    case "search_meeting_notes":
      return runSearchMeetingNotes(input, principal);
    case "send_message":
      return runSendMessage(input, principal, dependencies);
    case "update_calendar_event":
      return runUpdateCalendarEvent(input, principal, dependencies);
    case "update_action_item":
      return runUpdateActionItem(input, principal);
  }
}

export async function executeAgentTool(
  {
    input,
    principal,
    tool,
    transport,
  }: {
    input: unknown;
    principal: AgentPrincipal;
    tool: AgentToolName;
    transport: AgentTransport;
  },
  dependencies: AgentToolDependencies = defaultAgentToolDependencies,
) {
  const definition = AGENT_TOOL_DEFINITIONS[tool];
  const argsHash = hashAgentArguments(input);
  const idempotencyKey =
    input && typeof input === "object" && "idempotencyKey" in input
      ? (input as { idempotencyKey?: unknown }).idempotencyKey
      : null;
  const idempotencyKeyHash =
    typeof idempotencyKey === "string" && idempotencyKey
      ? hashAgentSecret(idempotencyKey)
      : null;
  const startedAt = Date.now();
  const audit = await dependencies.createAgentAudit({
    agentClientId: principal.agentClientDatabaseId,
    argsHash,
    delegatedUserId: principal.userId,
    grantId: principal.grantId,
    idempotencyKeyHash,
    organizationId: principal.organizationId,
    outcome: "started",
    tool,
    transport,
  });

  try {
    requireAgentScope(principal, definition.scope);
    await dependencies.enforceRateLimit({
      ...(tool === "edit_agent_message" ? AGENT_EDIT_LIMIT : definition.write ? WRITE_LIMIT : READ_LIMIT),
      scope: tool === "edit_agent_message" ? "agent-edit" : definition.write ? "agent-write" : "agent-read",
      userId: `agent:${principal.clientId}:${principal.grantId}`,
    });
    const result = await runTool(tool, input, principal, dependencies);

    await dependencies.updateAgentAudit(audit.id, {
      completedAt: new Date(),
      durationMs: Date.now() - startedAt,
      outcome: "succeeded",
    });
    return result;
  } catch (error) {
    const gatewayError = toAgentGatewayError(error);
    await dependencies.updateAgentAudit(audit.id, {
      completedAt: new Date(),
      durationMs: Date.now() - startedAt,
      errorCode: gatewayError.code,
      outcome: "failed",
    });
    throw gatewayError;
  }
}
