import "server-only";

import { Temporal } from "temporal-polyfill";
import { requireCalendarMembership } from "@/lib/calendar/access";
import { calendarBadRequest } from "@/lib/calendar/errors";
import { getFreeBusy } from "@/lib/calendar/free-busy";
import type {
  AttendeeOptionality,
  CommonSlotSuggestion,
  CommonSlotSuggestionInput,
  CommonSlotSuggestionResult,
  FreeBusyBlock,
} from "@/lib/calendar/types";
import {
  defaultWorkingHours,
  parseStoredWorkingHours,
  WORKING_HOURS_END_OF_DAY_MINUTES,
  type CalendarWorkingHoursV1,
} from "@/lib/calendar/working-hours";
import { isGuestIdentityEmail } from "@/lib/guest-identity";
import { prisma } from "@/lib/prisma";

const GRID_MINUTES = 15;
const GRID_MILLISECONDS = GRID_MINUTES * 60_000;
const HORIZON_DAYS = 14;
const MAX_GRID_STARTS = HORIZON_DAYS * 24 * (60 / GRID_MINUTES);
const MAX_SUGGESTIONS = 5;

export interface CommonSlotParticipant {
  busy: FreeBusyBlock[];
  id: string;
  optionality: AttendeeOptionality;
  workingHours: CalendarWorkingHoursV1;
}

export interface RankCommonSlotsInput {
  durationMinutes: number;
  now: Date;
  participants: CommonSlotParticipant[];
  scheduledTimeZone: string;
  unknownOptionalAttendeeEmails: string[];
  unknownRequiredAttendeeEmails: string[];
}

interface ParsedBusyBlock {
  end: Temporal.Instant;
  start: Temporal.Instant;
}

interface RankedCandidate {
  backToBackCount: number;
  end: Temporal.Instant;
  meetingDay: string;
  optionalAvailableCount: number;
  start: Temporal.Instant;
}

function commonSlotWindow(now: Date) {
  const nowMilliseconds = now.getTime();
  if (!Number.isFinite(nowMilliseconds)) {
    throw calendarBadRequest("Suggestion clock must be a valid instant.");
  }

  const nextGridMilliseconds =
    (Math.floor(nowMilliseconds / GRID_MILLISECONDS) + 1) *
    GRID_MILLISECONDS;
  const start = Temporal.Instant.fromEpochMilliseconds(nextGridMilliseconds);
  const end = Temporal.Instant.fromEpochMilliseconds(
    nowMilliseconds + HORIZON_DAYS * 24 * 60 * 60_000,
  );

  return { end, start };
}

function parseBusyBlocks(blocks: FreeBusyBlock[]) {
  return blocks.map((block): ParsedBusyBlock => {
    const start = Temporal.Instant.from(block.start);
    const end = Temporal.Instant.from(block.end);

    if (Temporal.Instant.compare(end, start) <= 0) {
      throw new Error("Free/busy returned an invalid interval.");
    }

    return { end, start };
  });
}

function intervalOverlaps(
  start: Temporal.Instant,
  end: Temporal.Instant,
  busy: ParsedBusyBlock,
) {
  return (
    Temporal.Instant.compare(busy.start, end) < 0 &&
    Temporal.Instant.compare(busy.end, start) > 0
  );
}

function intervalIsAdjacent(
  start: Temporal.Instant,
  end: Temporal.Instant,
  busy: ParsedBusyBlock,
) {
  return (
    Temporal.Instant.compare(busy.end, start) === 0 ||
    Temporal.Instant.compare(busy.start, end) === 0
  );
}

function isInsideWorkingHours(
  start: Temporal.Instant,
  end: Temporal.Instant,
  workingHours: CalendarWorkingHoursV1,
) {
  const localStart = start.toZonedDateTimeISO(workingHours.timeZone);
  const localEnd = end.toZonedDateTimeISO(workingHours.timeZone);
  const startDate = localStart.toPlainDate();
  const endDate = localEnd.toPlainDate();
  const startMinutes = localStart.hour * 60 + localStart.minute;
  const isSameLocalDate = Temporal.PlainDate.compare(startDate, endDate) === 0;
  const endsAtNextDayBoundary =
    workingHours.endMinutes === WORKING_HOURS_END_OF_DAY_MINUTES &&
    Temporal.PlainDate.compare(endDate, startDate.add({ days: 1 })) === 0 &&
    localEnd.hour === 0 &&
    localEnd.minute === 0 &&
    localEnd.second === 0 &&
    localEnd.millisecond === 0 &&
    localEnd.microsecond === 0 &&
    localEnd.nanosecond === 0;
  const endMinutes = isSameLocalDate
    ? localEnd.hour * 60 + localEnd.minute
    : endsAtNextDayBoundary
      ? WORKING_HOURS_END_OF_DAY_MINUTES
      : null;

  return (
    endMinutes != null &&
    workingHours.weekdays.includes(localStart.dayOfWeek) &&
    startMinutes >= workingHours.startMinutes &&
    endMinutes <= workingHours.endMinutes
  );
}

function instantRoundTripsInZone(instant: Temporal.Instant, timeZone: string) {
  try {
    const wallTime = instant.toZonedDateTimeISO(timeZone).toPlainDateTime();
    const roundTripped = wallTime
      .toZonedDateTime(timeZone, { disambiguation: "reject" })
      .toInstant();

    return Temporal.Instant.compare(instant, roundTripped) === 0;
  } catch {
    return false;
  }
}

function formatTime(instant: Temporal.Instant, timeZone: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    timeZone,
  }).format(new Date(instant.epochMilliseconds));
}

function formatZoneName(instant: Temporal.Instant, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone,
    timeZoneName: "short",
  }).formatToParts(new Date(instant.epochMilliseconds));

  return parts.find((part) => part.type === "timeZoneName")?.value ?? timeZone;
}

function formatDayLabel(
  instant: Temporal.Instant,
  now: Temporal.Instant,
  timeZone: string,
) {
  const date = instant.toZonedDateTimeISO(timeZone).toPlainDate();
  const today = now.toZonedDateTimeISO(timeZone).toPlainDate();

  if (date.toString() === today.toString()) {
    return "Today";
  }
  if (date.toString() === today.add({ days: 1 }).toString()) {
    return "Tomorrow";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    timeZone,
    weekday: "short",
  }).format(new Date(instant.epochMilliseconds));
}

function candidateExplanation({
  candidate,
  now,
  optionalParticipantCount,
  requiredParticipantCount,
  scheduledTimeZone,
  unknownOptionalAttendeeCount,
  unknownRequiredAttendeeCount,
}: {
  candidate: RankedCandidate;
  now: Temporal.Instant;
  optionalParticipantCount: number;
  requiredParticipantCount: number;
  scheduledTimeZone: string;
  unknownOptionalAttendeeCount: number;
  unknownRequiredAttendeeCount: number;
}) {
  const requiredParticipantWord =
    requiredParticipantCount === 1 ? "participant" : "participants";
  const optionalParticipantWord =
    optionalParticipantCount === 1 ? "attendee" : "attendees";
  const startDate = candidate.start
    .toZonedDateTimeISO(scheduledTimeZone)
    .toPlainDate()
    .toString();
  const endDate = candidate.end
    .toZonedDateTimeISO(scheduledTimeZone)
    .toPlainDate()
    .toString();
  const startDay = formatDayLabel(candidate.start, now, scheduledTimeZone);
  const endDay = formatDayLabel(candidate.end, now, scheduledTimeZone);
  const startTime = formatTime(candidate.start, scheduledTimeZone);
  const endTime = formatTime(candidate.end, scheduledTimeZone);
  const startZoneName = formatZoneName(candidate.start, scheduledTimeZone);
  const endZoneName = formatZoneName(candidate.end, scheduledTimeZone);
  let timeRange: string;

  if (startZoneName !== endZoneName) {
    timeRange = `${startDay} ${startTime} ${startZoneName}–${
      startDate === endDate ? "" : `${endDay} `
    }${endTime} ${endZoneName}`;
  } else {
    timeRange = `${startDay} ${startTime}–${
      startDate === endDate ? "" : `${endDay} `
    }${endTime} ${startZoneName}`;
  }

  const pieces = [
    timeRange,
    `all ${requiredParticipantCount} required ${requiredParticipantWord} free`,
    "inside all required working hours",
  ];

  if (optionalParticipantCount > 0) {
    pieces.push(
      `${candidate.optionalAvailableCount} of ${optionalParticipantCount} known optional ${optionalParticipantWord} available`,
    );
  }
  if (unknownRequiredAttendeeCount > 0) {
    pieces.push(
      `${unknownRequiredAttendeeCount} required guest${
        unknownRequiredAttendeeCount === 1 ? "" : "s"
      } availability unknown`,
    );
  }
  if (unknownOptionalAttendeeCount > 0) {
    pieces.push(
      `${unknownOptionalAttendeeCount} optional guest${
        unknownOptionalAttendeeCount === 1 ? "" : "s"
      } availability unknown`,
    );
  }

  return pieces.join(" · ");
}

export function rankCommonSlots(
  input: RankCommonSlotsInput,
): CommonSlotSuggestionResult {
  if (
    !Number.isInteger(input.durationMinutes) ||
    input.durationMinutes < 1 ||
    input.durationMinutes > 24 * 60
  ) {
    throw calendarBadRequest("durationMinutes must be between 1 and 1440.");
  }

  const { end: horizonEnd, start: searchStart } = commonSlotWindow(input.now);
  const now = Temporal.Instant.fromEpochMilliseconds(input.now.getTime());
  const duration = Temporal.Duration.from({
    minutes: input.durationMinutes,
  });
  const participants = input.participants.map((participant) => ({
    ...participant,
    parsedBusy: parseBusyBlocks(participant.busy),
  }));
  const requiredParticipantCount = participants.filter(
    (participant) => participant.optionality === "required",
  ).length;
  const optionalParticipantCount = participants.length - requiredParticipantCount;
  const candidates: RankedCandidate[] = [];

  for (let index = 0; index < MAX_GRID_STARTS; index += 1) {
    const start = searchStart.add({ minutes: index * GRID_MINUTES });
    const end = start.add(duration);
    if (
      Temporal.Instant.compare(start, horizonEnd) >= 0 ||
      Temporal.Instant.compare(end, horizonEnd) > 0
    ) {
      break;
    }
    if (
      !instantRoundTripsInZone(start, input.scheduledTimeZone) ||
      !instantRoundTripsInZone(end, input.scheduledTimeZone)
    ) {
      continue;
    }

    let backToBackCount = 0;
    let optionalAvailableCount = 0;
    let viable = true;
    for (const participant of participants) {
      const isAvailable =
        isInsideWorkingHours(start, end, participant.workingHours)
        && !participant.parsedBusy.some((busy) =>
          intervalOverlaps(start, end, busy),
        );

      if (participant.optionality === "optional") {
        if (isAvailable) {
          optionalAvailableCount += 1;
        }
        continue;
      }

      if (!isAvailable) {
        viable = false;
        break;
      }

      backToBackCount += participant.parsedBusy.filter((busy) =>
        intervalIsAdjacent(start, end, busy),
      ).length;
    }

    if (viable) {
      candidates.push({
        backToBackCount,
        end,
        meetingDay: start
          .toZonedDateTimeISO(input.scheduledTimeZone)
          .toPlainDate()
          .toString(),
        optionalAvailableCount,
        start,
      });
    }
  }

  candidates.sort(
    (left, right) =>
      left.meetingDay.localeCompare(right.meetingDay) ||
      right.optionalAvailableCount - left.optionalAvailableCount ||
      left.backToBackCount - right.backToBackCount ||
      Temporal.Instant.compare(left.start, right.start),
  );

  const suggestions: CommonSlotSuggestion[] = candidates
    .slice(0, MAX_SUGGESTIONS)
    .map((candidate) => ({
      durationMinutes: input.durationMinutes,
      end: candidate.end.toString(),
      explanation: candidateExplanation({
        candidate,
        now,
        optionalParticipantCount,
        requiredParticipantCount,
        scheduledTimeZone: input.scheduledTimeZone,
        unknownOptionalAttendeeCount: input.unknownOptionalAttendeeEmails.length,
        unknownRequiredAttendeeCount: input.unknownRequiredAttendeeEmails.length,
      }),
      scheduledTimeZone: input.scheduledTimeZone,
      start: candidate.start.toString(),
    }));

  return {
    horizonEnd: horizonEnd.toString(),
    suggestions,
    unknownAttendeeEmails: [
      ...input.unknownRequiredAttendeeEmails,
      ...input.unknownOptionalAttendeeEmails,
    ],
  };
}

export async function suggestCommonSlots(
  viewerUserId: string,
  organizationId: string,
  input: CommonSlotSuggestionInput,
  now = new Date(),
): Promise<CommonSlotSuggestionResult> {
  const membership = await requireCalendarMembership(viewerUserId, organizationId);
  const attendeeEmails = [
    ...new Set(
      input.attendeeEmails
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
  const optionalAttendeeEmailSet = new Set(
    input.optionalAttendeeEmails
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
  const resolvableAttendeeEmails = attendeeEmails.filter(
    (email) => !isGuestIdentityEmail(email),
  );
  const memberships = await prisma.membership.findMany({
    orderBy: [{ user: { email: "asc" } }, { userId: "asc" }],
    select: {
      user: {
        select: {
          calendarWorkingHours: true,
          email: true,
          id: true,
        },
      },
      userId: true,
    },
    where: {
      organizationId: membership.organizationId,
      deactivatedAt: null,
      user: { deactivatedAt: null },
      OR: [
        { userId: viewerUserId },
        {
          user: {
            email: {
              in: resolvableAttendeeEmails,
              mode: "insensitive",
            },
          },
        },
      ],
    },
  });
  const organizer = memberships.find(({ userId }) => userId === viewerUserId);
  if (!organizer) {
    throw new Error("Authenticated organizer membership could not be resolved.");
  }

  const membershipByEmail = new Map(
    memberships
      .filter(({ user }) => !isGuestIdentityEmail(user.email))
      .map(({ user }) => [user.email.trim().toLowerCase(), user]),
  );
  const unknownAttendeeEmails = attendeeEmails.filter(
    (email) => !membershipByEmail.has(email),
  );
  const optionalUserIds = new Set(
    [...membershipByEmail.entries()]
      .filter(([email]) => optionalAttendeeEmailSet.has(email))
      .map(([, user]) => user.id),
  );
  const unknownOptionalAttendeeEmails = unknownAttendeeEmails.filter((email) =>
    optionalAttendeeEmailSet.has(email),
  );
  const unknownRequiredAttendeeEmails = unknownAttendeeEmails.filter(
    (email) => !optionalAttendeeEmailSet.has(email),
  );
  const knownUsers = new Map(
    memberships.map(({ user }) => [user.id, user]),
  );
  knownUsers.set(organizer.user.id, organizer.user);

  const { end: horizonEnd } = commonSlotWindow(now);
  const knownUserIds = [...knownUsers.keys()].sort();
  const busyUsers = await getFreeBusy(knownUserIds, {
    end: new Date(horizonEnd.epochMilliseconds),
    excludeMeetingId: input.excludeMeetingId,
    start: new Date(now.getTime()),
    organizationId,
    viewerUserId,
  });
  const busyByUserId = new Map(
    busyUsers.map((user) => [user.userId, user.busy]),
  );
  const participants: CommonSlotParticipant[] = [];

  for (const user of knownUsers.values()) {
    const stored = parseStoredWorkingHours(user.calendarWorkingHours);
    if (stored.kind === "malformed") {
      throw calendarBadRequest(
        "Working hours are invalid for one or more known participants.",
      );
    }

    participants.push({
      busy: busyByUserId.get(user.id) ?? [],
      id: user.id,
      optionality:
        user.id !== organizer.user.id && optionalUserIds.has(user.id)
          ? "optional"
          : "required",
      workingHours:
        stored.kind === "valid"
          ? stored.value
          : defaultWorkingHours(input.scheduledTimeZone),
    });
  }

  participants.sort((left, right) => left.id.localeCompare(right.id));
  const result = rankCommonSlots({
    durationMinutes: input.durationMinutes,
    now,
    participants,
    scheduledTimeZone: input.scheduledTimeZone,
    unknownOptionalAttendeeEmails,
    unknownRequiredAttendeeEmails,
  });

  return result;
}
