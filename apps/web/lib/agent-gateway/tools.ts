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
  );
const writeSafetySchema = {
  confirm: z.boolean().optional().default(false),
  confirmationToken: z.string().max(200).optional(),
  dryRun: z.boolean().optional().default(true),
  idempotencyKey: z.string().max(200).optional(),
};

export const getAvailabilityInputSchema = z
  .object({
    end: instantSchema,
    people: z.array(z.string().trim().min(1).max(200)).max(20).optional(),
    start: instantSchema,
  })
  .strict();

export const listMeetingsInputSchema = z
  .object({
    from: instantSchema.optional(),
    limit: z.number().int().min(1).max(100).optional().default(25),
    range: z.enum(["all", "past", "upcoming"]).optional().default("upcoming"),
    to: instantSchema.optional(),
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
    meetingId: z.string().trim().min(1).max(200),
  })
  .strict();

export const searchMeetingNotesInputSchema = z
  .object({
    limit: z.number().int().min(1).max(20).optional().default(10),
    query: z.string().trim().min(1).max(120),
  })
  .strict();

export const listActionItemsInputSchema = z
  .object({
    limit: z.number().int().min(1).max(100).optional().default(50),
    meetingId: z.string().trim().min(1).max(200).optional(),
    status: z.enum(["all", "completed", "open"]).optional().default("open"),
  })
  .strict();

export const listOrgDirectoryInputSchema = z
  .object({
    limit: z.number().int().min(1).max(100).optional().default(50),
    query: z.string().trim().max(80).optional().default(""),
  })
  .strict();

export const listNotificationsInputSchema = z
  .object({
    cursor: z.string().trim().min(1).max(512).optional(),
    limit: z.number().int().min(1).max(50).optional().default(20),
  })
  .strict();

export const searchMessagesInputSchema = z
  .object({
    limit: z.number().int().min(1).max(50).optional().default(20),
    query: z.string().trim().min(1).max(120),
  })
  .strict();

export const sendMessageInputSchema = z
  .object({
    ...writeSafetySchema,
    channelOrUser: z.string().trim().min(1).max(200),
    dmConsent: z.boolean().optional().default(false),
    text: z.string().trim().min(1).max(5_000),
  })
  .strict();

export const createChannelInputSchema = z
  .object({
    ...writeSafetySchema,
    name: z.string().trim().min(1).max(80),
  })
  .strict();

export const addChannelMembersInputSchema = z
  .object({
    ...writeSafetySchema,
    roomId: z.string().trim().min(1).max(200),
    targetUserIds: z
      .array(z.string().trim().min(1).max(200))
      .min(1)
      .max(20),
  })
  .strict();

const calendarRecurrenceFrequencySchema = z
  .enum(["daily", "weekly", "monthly"])
  .nullable();
const calendarShareSchema = z
  .object({
    permission: z.enum(["view", "edit"]),
    userId: z.string().trim().min(1).max(200),
  })
  .strict();

export const createCalendarEventInputSchema = z
  .object({
    ...writeSafetySchema,
    allDay: z.boolean().optional().default(false),
    attendeeEmails: z
      .array(z.string().trim().email().max(320))
      .max(100)
      .optional()
      .default([]),
    description: z.string().max(10_000).nullable().optional(),
    endsAt: instantSchema,
    location: z.string().max(500).nullable().optional(),
    makeMeeting: z.boolean().optional().default(false),
    optionalAttendeeEmails: z
      .array(z.string().trim().email().max(320))
      .max(100)
      .optional()
      .default([]),
    recurrenceByWeekday: z
      .array(z.number().int().min(0).max(6))
      .max(7)
      .nullable()
      .optional(),
    recurrenceCount: z.number().int().min(1).nullable().optional(),
    recurrenceFreq: calendarRecurrenceFrequencySchema.optional(),
    recurrenceInterval: z.number().int().min(1).optional().default(1),
    recurrenceRule: z.string().trim().max(500).nullable().optional(),
    recurrenceUntil: instantSchema.nullable().optional(),
    scheduledTimeZone: z.string().trim().min(1).max(100).nullable().optional(),
    shares: z.array(calendarShareSchema).max(100).optional().default([]),
    startsAt: instantSchema,
    title: z.string().trim().min(1).max(200),
    visibility: z
      .enum(["org_busy", "org_details", "private"])
      .optional()
      .default("private"),
  })
  .strict();

export const updateCalendarEventInputSchema = z
  .object({
    ...writeSafetySchema,
    allDay: z.boolean().optional(),
    description: z.string().max(10_000).nullable().optional(),
    endsAt: instantSchema.optional(),
    eventId: z.string().trim().min(1).max(200),
    location: z.string().max(500).nullable().optional(),
    recurrenceByWeekday: z
      .array(z.number().int().min(0).max(6))
      .max(7)
      .nullable()
      .optional(),
    recurrenceCount: z.number().int().min(1).nullable().optional(),
    recurrenceFreq: calendarRecurrenceFrequencySchema.optional(),
    recurrenceInstanceDate: instantSchema.nullable().optional(),
    recurrenceInterval: z.number().int().min(1).optional(),
    recurrenceRule: z.string().trim().max(500).nullable().optional(),
    recurrenceUntil: instantSchema.nullable().optional(),
    scope: z.enum(["occurrence", "series"]).optional().default("series"),
    startsAt: instantSchema.optional(),
    title: z.string().trim().min(1).max(200).optional(),
    visibility: z.enum(["org_busy", "org_details", "private"]).optional(),
  })
  .strict();

export const deleteCalendarEventInputSchema = z
  .object({
    ...writeSafetySchema,
    eventId: z.string().trim().min(1).max(200),
    recurrenceInstanceDate: instantSchema.nullable().optional(),
    scope: z.enum(["occurrence", "series"]).optional().default("series"),
  })
  .strict();

export const rsvpCalendarEventInputSchema = z
  .object({
    ...writeSafetySchema,
    eventId: z.string().trim().min(1).max(200),
    rsvpStatus: z.enum(["accepted", "declined", "tentative"]),
  })
  .strict();

export const createActionItemInputSchema = z
  .object({
    ...writeSafetySchema,
    due: z.string().max(120).nullable().optional(),
    meetingId: z.string().trim().min(1).max(200),
    owner: z.string().max(120).nullable().optional(),
    text: z.string().trim().min(1).max(500),
  })
  .strict();

export const bookMeetingInputSchema = z
  .object({
    ...writeSafetySchema,
    attendeeEmails: z
      .array(z.string().trim().email().max(320))
      .max(100)
      .optional()
      .default([]),
    description: z.string().max(10_000).nullable().optional(),
    endsAt: instantSchema,
    location: z.string().max(500).nullable().optional(),
    makeMeeting: z.boolean().optional().default(true),
    optionalAttendeeEmails: z
      .array(z.string().trim().email().max(320))
      .max(100)
      .optional()
      .default([]),
    scheduledTimeZone: z.string().trim().min(1).max(100),
    startsAt: instantSchema,
    title: z.string().trim().min(1).max(200),
    visibility: z
      .enum(["org_busy", "org_details", "private"])
      .optional()
      .default("private"),
  })
  .strict();

export const updateActionItemInputSchema = z
  .object({
    ...writeSafetySchema,
    actionItemId: z.string().trim().min(1).max(200),
    done: z.boolean(),
  })
  .strict();

export const AGENT_TOOL_DEFINITIONS = {
  add_channel_members: {
    description:
      "Add organization-validated colleagues to a channel currently joined by the delegated employee. Always dry-runs first; execution requires the returned confirmation token and an idempotency key.",
    inputSchema: addChannelMembersInputSchema,
    scope: "messages:write",
    title: "Add channel members",
    write: true,
  },
  book_meeting: {
    description:
      "Book a calendar event as the delegated employee, optionally creating an OpenMeet room and invitations. Always dry-runs first; execution requires the returned confirmation token and an idempotency key.",
    inputSchema: bookMeetingInputSchema,
    scope: "meetings:write",
    title: "Book meeting",
    write: true,
  },
  create_action_item: {
    description:
      "Create or normalize a manual action item on a meeting visible to the delegated employee. Always dry-runs first; execution requires the returned confirmation token and an idempotency key.",
    inputSchema: createActionItemInputSchema,
    scope: "action-items:write",
    title: "Create action item",
    write: true,
  },
  create_calendar_event: {
    description:
      "Create a timed or all-day calendar event as the delegated employee, with optional recurrence, attendees, sharing, and OpenMeet linkage. A recurring event may link a meeting; the whole series then shares one join link. Always dry-runs first; execution requires the returned confirmation token and an idempotency key.",
    inputSchema: createCalendarEventInputSchema,
    scope: "calendar:write",
    title: "Create calendar event",
    write: true,
  },
  create_channel: {
    description:
      "Create a portal-native Rocket.Chat channel as the delegated employee. Always dry-runs first; execution requires the returned confirmation token and an idempotency key.",
    inputSchema: createChannelInputSchema,
    scope: "messages:write",
    title: "Create channel",
    write: true,
  },
  delete_calendar_event: {
    description:
      "Delete a whole editable calendar series or cancel one occurrence as the delegated employee. Always dry-runs first; execution requires the returned confirmation token and an idempotency key.",
    inputSchema: deleteCalendarEventInputSchema,
    scope: "calendar:write",
    title: "Delete calendar event",
    write: true,
  },
  edit_agent_message: {
    description:
      "For a registered OpenMeet agent: replace the text of a message the agent itself posted. To stream a reply, post a placeholder with post_agent_message, then edit it as text arrives; edits are applied at most twice a second per message and the latest text always lands.",
    inputSchema: editAgentMessageInputSchema,
    scope: "agent-conversations:write",
    title: "Edit agent message",
    write: true,
  },
  get_availability: {
    description:
      "Get redacted free/busy blocks for the delegated employee or named colleagues. Never returns event titles or private details.",
    inputSchema: getAvailabilityInputSchema,
    scope: "availability:read",
    title: "Get availability",
    write: false,
  },
  get_meeting_notes: {
    description:
      "Get the full participant-visible notes bundle for one meeting, including shared AI notes, transcript, action items, and only the delegated employee's rough note.",
    inputSchema: getMeetingNotesInputSchema,
    scope: "notes:read",
    title: "Get meeting notes",
    write: false,
  },
  list_action_items: {
    description:
      "List action items assigned to the delegated employee from meetings they can see, with optional status and meeting filters.",
    inputSchema: listActionItemsInputSchema,
    scope: "action-items:read",
    title: "List action items",
    write: false,
  },
  list_agent_conversations: {
    description:
      "For a registered OpenMeet agent: list the channels and direct messages the agent has been added to.",
    inputSchema: listAgentConversationsInputSchema,
    scope: "agent-conversations:read",
    title: "List agent conversations",
    write: false,
  },
  list_meetings: {
    description:
      "List upcoming, past, or all meetings where the delegated employee is organizer or invitee.",
    inputSchema: listMeetingsInputSchema,
    scope: "meetings:read",
    title: "List meetings",
    write: false,
  },
  list_notifications: {
    description:
      "List only the delegated employee's OpenMeet notifications, newest first, with bounded cursor pagination.",
    inputSchema: listNotificationsInputSchema,
    scope: "notifications:read",
    title: "List notifications",
    write: false,
  },
  list_org_directory: {
    description:
      "List minimally identified colleagues from the delegated employee's authorized organization only.",
    inputSchema: listOrgDirectoryInputSchema,
    scope: "people:read",
    title: "List organization directory",
    write: false,
  },
  post_agent_message: {
    description:
      "For a registered OpenMeet agent: post a message as the agent in a conversation it has been added to, optionally as a thread reply. Use this to answer an event delivered to your webhook.",
    inputSchema: postAgentMessageInputSchema,
    scope: "agent-conversations:write",
    title: "Post as agent",
    write: true,
  },
  read_agent_conversation: {
    description:
      "For a registered OpenMeet agent: read recent messages, or one thread, in a conversation the agent has been added to.",
    inputSchema: readAgentConversationInputSchema,
    scope: "agent-conversations:read",
    title: "Read agent conversation",
    write: false,
  },
  rsvp_calendar_event: {
    description:
      "Accept, decline, or tentatively accept the delegated employee's own calendar invitation. Always dry-runs first; execution requires the returned confirmation token and an idempotency key.",
    inputSchema: rsvpCalendarEventInputSchema,
    scope: "calendar:write",
    title: "RSVP to calendar event",
    write: true,
  },
  search_messages: {
    description:
      "Search Rocket.Chat messages only across channels and direct messages currently joined by the delegated employee.",
    inputSchema: searchMessagesInputSchema,
    scope: "messages:read",
    title: "Search messages",
    write: false,
  },
  search_meeting_notes: {
    description:
      "Search notes and transcripts only across meetings visible to the delegated employee.",
    inputSchema: searchMeetingNotesInputSchema,
    scope: "notes:read",
    title: "Search meeting notes",
    write: false,
  },
  send_message: {
    description:
      "Post to a joined Rocket.Chat channel or direct message as the delegated employee. Opening a new direct message requires explicit dmConsent. Always dry-runs first; execution requires the returned confirmation token and an idempotency key.",
    inputSchema: sendMessageInputSchema,
    scope: "messages:write",
    title: "Send message",
    write: true,
  },
  update_calendar_event: {
    description:
      "Update an editable calendar series or one occurrence as the delegated employee. Always dry-runs first; execution requires the returned confirmation token and an idempotency key.",
    inputSchema: updateCalendarEventInputSchema,
    scope: "calendar:write",
    title: "Update calendar event",
    write: true,
  },
  update_action_item: {
    description:
      "Mark an action item assigned to the delegated employee complete or incomplete. Always dry-runs first; execution requires the returned confirmation token and an idempotency key.",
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
    { ...window, viewerUserId: principal.userId },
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
  const summaries = await getMeetingSummariesForUser(principal.userId);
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

  return dependencies.listNotificationsForUser(principal.userId, {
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
  dryRun: boolean;
  idempotencyKey?: string;
};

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
  if (input.dryRun) {
    const confirmation = await dependencies.issueAgentWriteConfirmation({
      argsHash,
      principal,
      tool,
    });
    return {
      confirmationExpiresAt: confirmation.expiresAt,
      confirmationToken: confirmation.token,
      dryRun: true as const,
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

  if (input.dryRun) {
    const confirmation = await dependencies.issueAgentWriteConfirmation({
      argsHash,
      principal,
      tool: "send_message",
    });
    return {
      confirmationExpiresAt: confirmation.expiresAt,
      confirmationToken: confirmation.token,
      dryRun: true,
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

  if (input.dryRun) {
    const confirmation = await issueAgentWriteConfirmation({
      argsHash,
      principal,
      tool: "book_meeting",
    });
    return {
      confirmationExpiresAt: confirmation.expiresAt,
      confirmationToken: confirmation.token,
      dryRun: true,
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

  if (input.dryRun) {
    const confirmation = await issueAgentWriteConfirmation({
      argsHash,
      principal,
      tool: "update_action_item",
    });
    return {
      confirmationExpiresAt: confirmation.expiresAt,
      confirmationToken: confirmation.token,
      dryRun: true,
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
