// What the server pages and lib/* functions return, built from the meetings
// slice: the same field names and types as lib/meeting-summaries.ts,
// lib/home-action-feed.ts, lib/action-items.ts and lib/calendar/events.ts,
// so the real shells get the props and JSON they expect.

import { splitMeetingLifecycleGroups, getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import {
  expandCalendarEventOccurrences,
  formatRecurrenceRule,
  normalizeRecurrenceWeekdays,
  recurrenceInstanceKey,
} from "@/lib/calendar/recurrence.mjs";
import type { CalendarDirectoryUser, CalendarFeedEvent } from "@/lib/calendar/types";
import type {
  LatestReadyNotesSummary,
  MeetingSummary,
  MeetingSummaryGroups,
  NotesMeetingSummary,
  ScheduledMeetingConfirmation,
} from "@/lib/meeting-summaries";
import type { HomeActionFeedCard } from "@/lib/home-action-feed";
import type { SerializedActionItem, SerializedMeetingActionItem } from "@/lib/action-items";
import type { MeetingSearchResult } from "@/lib/meeting-search-types";
import { people, personById, viewer } from "../people";
import { call } from "../services";
import {
  effectiveLastActiveAt,
  isVisibleToViewer,
  listMeetings,
  meetingsSlice,
  type DemoActionItem,
  type DemoCalendarEvent,
  type DemoMeeting,
} from "./meetings-data";

const iso = (value: number | null | undefined) => (value == null ? null : new Date(value).toISOString());

export function directory(): CalendarDirectoryUser[] {
  return Object.values(people)
    .map((person) => ({ email: person.email, id: person.id, name: person.name }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

export function visibleMeetings() {
  return listMeetings().filter(isVisibleToViewer);
}

function actionItemsOf(meeting: DemoMeeting) {
  return meeting.notes?.actionItems ?? [];
}

export function toMeetingSummary(meeting: DemoMeeting): MeetingSummary {
  const canManage = meeting.organizerId === viewer.id;
  return {
    agenda: meeting.agenda,
    aiActionItemCount: actionItemsOf(meeting).length,
    aiNotesStatus: meeting.notes?.status ?? null,
    aiNotesUpdatedAt: iso(meeting.notes?.updatedAt),
    aiSummaryMd: meeting.notes?.summaryMd ?? "",
    canManageAiNotes: canManage,
    canManageMeeting: canManage,
    cancelledAt: iso(meeting.cancelledAt),
    createdAt: new Date(meeting.createdAt).toISOString(),
    directRsvpEnabled: true,
    durationMinutes: meeting.durationMinutes,
    endedAt: iso(meeting.endedAt),
    id: meeting.id,
    // The real query orders invites by email.
    invites: [...meeting.invites].sort((left, right) => left.email.localeCompare(right.email)).map((invite) => ({
      email: invite.email,
      id: invite.id,
      isCoHost: invite.isCoHost,
      name: invite.name,
      optionality: invite.optionality,
      respondedAt: canManage ? iso(invite.respondedAt) : null,
      rsvpStatus: canManage ? invite.rsvpStatus : null,
      status: invite.status,
    })),
    lastActiveAt: iso(effectiveLastActiveAt(meeting)),
    meetingType: meeting.meetingType,
    recordingCount: recordingsOf(meeting.id).length,
    scheduledAt: iso(meeting.scheduledAt),
    scheduledTimeZone: meeting.scheduledTimeZone,
    slug: meeting.slug,
    title: meeting.title,
    transcriptCreatedAt: iso(meeting.transcript?.createdAt),
    version: meeting.editVersion,
  };
}

function recordingsOf(meetingId: string) {
  return meetingsSlice().recordings.filter((recording) => recording.meetingId === meetingId && !recording.deletedAt);
}

export function meetingGroups(now = new Date()): MeetingSummaryGroups {
  const summaries = [...visibleMeetings()]
    .sort((left, right) => right.createdAt - left.createdAt)
    .map(toMeetingSummary);
  const { liveMeetings, pastMeetings, upcomingMeetings } = splitMeetingLifecycleGroups(summaries, now);
  return {
    allMeetings: [
      ...liveMeetings.filter((meeting) => meeting.scheduledAt === null),
      ...upcomingMeetings,
      ...pastMeetings,
    ],
    generatedAt: now.toISOString(),
    liveMeetings,
    pastMeetings,
    upcomingMeetings,
  };
}

export function scheduledConfirmation(slug: string): ScheduledMeetingConfirmation | null {
  const meeting = listMeetings().find(
    (entry) => entry.slug === slug && entry.organizerId === viewer.id && !entry.cancelledAt && entry.scheduledAt,
  );
  if (!meeting?.scheduledAt) return null;
  return {
    agenda: meeting.agenda,
    cancelledAt: null,
    createdAt: new Date(meeting.createdAt).toISOString(),
    durationMinutes: meeting.durationMinutes,
    id: meeting.id,
    invites: toMeetingSummary(meeting).invites,
    meetingType: meeting.meetingType,
    scheduledAt: new Date(meeting.scheduledAt).toISOString(),
    scheduledTimeZone: meeting.scheduledTimeZone,
    slug: meeting.slug,
    title: meeting.title,
    version: meeting.editVersion,
  };
}

export function notesMeetingSummaries(): NotesMeetingSummary[] {
  const roughNotes = meetingsSlice().roughNotes;
  return [...visibleMeetings()]
    .sort((left, right) => right.createdAt - left.createdAt)
    .flatMap((meeting) => {
      const rough = roughNotes[meeting.id];
      const hasRough = Boolean(rough?.contentMd.trim());
      const recordingCount = recordingsOf(meeting.id).length;
      if (!meeting.notes && !hasRough && recordingCount === 0) return [];
      return [
        {
          aiActionItemCount: actionItemsOf(meeting).length,
          aiNotesStatus: meeting.notes?.status ?? null,
          aiNotesUpdatedAt: iso(meeting.notes?.updatedAt),
          aiSummaryMd: meeting.notes?.summaryMd ?? "",
          createdAt: new Date(meeting.createdAt).toISOString(),
          durationMinutes: meeting.durationMinutes,
          id: meeting.id,
          latestRoughNoteUpdatedAt: hasRough ? iso(rough?.updatedAt) : null,
          organizerName: personById(meeting.organizerId)?.name ?? null,
          recordingCount,
          roughNoteCount: hasRough ? 1 : 0,
          scheduledAt: iso(meeting.scheduledAt),
          slug: meeting.slug,
          title: meeting.title,
          transcriptCreatedAt: iso(meeting.transcript?.createdAt),
        },
      ];
    });
}

export function latestReadyNotes(): LatestReadyNotesSummary | null {
  const latest = visibleMeetings()
    .filter((meeting) => meeting.notes?.status === "done")
    .sort((left, right) => (right.notes?.updatedAt ?? 0) - (left.notes?.updatedAt ?? 0))[0];
  if (!latest?.notes) return null;
  return {
    actionItemCount: latest.notes.actionItems.length,
    actionItems: latest.notes.actionItems.slice(0, 3).map((item) => ({
      item: item.item,
      ...(item.owner ? { owner: item.owner } : {}),
      ...(item.due ? { due: item.due } : {}),
    })),
    createdAt: new Date(latest.createdAt).toISOString(),
    id: latest.id,
    scheduledAt: iso(latest.scheduledAt),
    slug: latest.slug,
    summaryMd: latest.notes.summaryMd,
    title: latest.title,
    updatedAt: new Date(latest.notes.updatedAt).toISOString(),
  };
}

/* ------------------------------------------------------------ action items */

export function serializeActionItem(item: DemoActionItem): SerializedActionItem {
  return {
    createdAt: new Date(item.createdAt).toISOString(),
    done: item.done,
    due: item.due,
    id: item.id,
    meetingId: item.meetingId,
    normalizedText: item.text.replace(/\s+/g, " ").trim().toLowerCase(),
    owner: item.owner,
    source: item.source,
    text: item.text,
    updatedAt: new Date(item.updatedAt).toISOString(),
  };
}

export function serializeMeetingActionItem(item: DemoActionItem): SerializedMeetingActionItem | null {
  const meeting = listMeetings().find((entry) => entry.id === item.meetingId);
  if (!meeting) return null;
  return {
    ...serializeActionItem(item),
    meeting: {
      createdAt: new Date(meeting.createdAt).toISOString(),
      id: meeting.id,
      scheduledAt: iso(meeting.scheduledAt),
      slug: meeting.slug,
      title: meeting.title,
    },
  };
}

function byDoneThenUpdated(left: DemoActionItem, right: DemoActionItem) {
  return Number(left.done) - Number(right.done) || right.updatedAt - left.updatedAt;
}

export function visibleActionItems(): SerializedMeetingActionItem[] {
  const visibleIds = new Set(visibleMeetings().map((meeting) => meeting.id));
  return meetingsSlice()
    .actionItems.filter((item) => !item.dismissedAt && visibleIds.has(item.meetingId))
    .sort(byDoneThenUpdated)
    .map(serializeMeetingActionItem)
    .filter((item): item is SerializedMeetingActionItem => item !== null);
}

export function meetingActionItems(meetingId: string): SerializedActionItem[] {
  return meetingsSlice()
    .actionItems.filter((item) => !item.dismissedAt && item.meetingId === meetingId)
    .sort(byDoneThenUpdated)
    .map(serializeActionItem);
}

export function openActionItemCount() {
  return visibleActionItems().filter((item) => !item.done).length;
}

function belongsToViewer(owner: string | null) {
  if (!owner) return false;
  const normalized = owner.trim().toLowerCase();
  return normalized === viewer.email || normalized === viewer.name.toLowerCase();
}

/* ------------------------------------------------------------- home feed */

const DAY_MS = 24 * 60 * 60 * 1000;

function parseDueDate(value: string | null, now: Date) {
  if (!value) return null;
  const looksLikeDate =
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}\b|\b\d{1,2}\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|\d{4}-\d{2}-\d{2}|\b\d{1,2}\/\d{1,2}\b/i.test(value);
  if (!looksLikeDate) return null;
  const withYear = /\b\d{4}\b/.test(value) ? value : `${value} ${now.getUTCFullYear()}`;
  const date = new Date(withYear);
  return Number.isFinite(date.getTime()) ? date : null;
}

interface DemoNotification {
  body: string;
  createdAt: string;
  href: string;
  id: string;
  readAt: string | null;
  title: string;
  type: string;
}

/** Same rules as getHomeActionFeedForUser in lib/home-action-feed.ts. */
export function homeActionFeed(groups: MeetingSummaryGroups): HomeActionFeedCard[] {
  const now = new Date(groups.generatedAt);
  const cards: HomeActionFeedCard[] = [];

  // A scheduled meeting that is live is in both lists (isMeetingUpcoming keeps
  // it until it ends). lib/home-action-feed.ts then makes two cards with the
  // same id, which React warns about; the demo makes one.
  const seenMeetings = new Set<string>();
  for (const meeting of [...groups.liveMeetings, ...groups.upcomingMeetings]) {
    if (meeting.cancelledAt || meeting.endedAt || seenMeetings.has(meeting.id)) continue;
    seenMeetings.add(meeting.id);
    if (meeting.lastActiveAt) {
      cards.push({
        actions: [{ href: `/m/${meeting.slug}`, label: "Join" }],
        body: "This meeting is live now.",
        id: `meeting-live:${meeting.id}`,
        kind: "meeting",
        priority: 95,
        timestamp: meeting.lastActiveAt,
        title: `Join now: ${meeting.title}`,
      });
      continue;
    }
    if (!meeting.scheduledAt) continue;
    const startsIn = new Date(meeting.scheduledAt).getTime() - now.getTime();
    if (startsIn < 0 || startsIn > 90 * 60 * 1000) continue;
    cards.push({
      actions: [{ href: `/m/${meeting.slug}`, label: "Join" }],
      body: "This meeting starts within the next 90 minutes.",
      id: `meeting-soon:${meeting.id}`,
      kind: "meeting",
      priority: 90,
      timestamp: meeting.scheduledAt,
      title: `Starting soon: ${meeting.title}`,
    });
  }

  const pendingInvites = visibleMeetings()
    .filter((meeting) => !meeting.cancelledAt && !meeting.endedAt && meeting.scheduledAt && meeting.scheduledAt > now.getTime())
    .flatMap((meeting) =>
      meeting.invites
        .filter((invite) => invite.email === viewer.email && invite.rsvpStatus === null)
        .map((invite) => ({ invite, meeting })),
    )
    .sort((left, right) => (left.meeting.scheduledAt ?? 0) - (right.meeting.scheduledAt ?? 0))
    .slice(0, 8);
  for (const { invite, meeting } of pendingInvites) {
    const href = `/m/${meeting.slug}`;
    const existing = cards.find(
      (card) => card.id === `meeting-live:${meeting.id}` || card.id === `meeting-soon:${meeting.id}`,
    );
    if (existing) {
      existing.actions.push(
        { href, label: "Accept", rsvp: { meetingId: meeting.id, status: "accepted" } },
        { href, label: "Decline", rsvp: { meetingId: meeting.id, status: "declined" } },
      );
      existing.body = `${existing.body} Your response is still needed.`;
      continue;
    }
    cards.push({
      actions: [
        { href, label: "Accept", rsvp: { meetingId: meeting.id, status: "accepted" } },
        { href, label: "Tentative", rsvp: { meetingId: meeting.id, status: "tentative" } },
        { href, label: "Decline", rsvp: { meetingId: meeting.id, status: "declined" } },
      ],
      body: "Your response is needed before the meeting starts.",
      id: `invite:${invite.id}`,
      kind: "invite",
      priority: 85,
      timestamp: new Date(meeting.scheduledAt ?? 0).toISOString(),
      title: `RSVP: ${meeting.title}`,
    });
  }

  const latest = latestReadyNotes();
  if (latest) {
    cards.push({
      actions: [{ href: `/m/${latest.slug}/notes`, label: "Review notes" }],
      body:
        latest.actionItemCount > 0
          ? `${latest.actionItemCount} action item${latest.actionItemCount === 1 ? "" : "s"} surfaced.`
          : "AI notes are ready to review.",
      id: `notes:${latest.id}`,
      kind: "notes",
      priority: 68,
      timestamp: latest.updatedAt,
      title: `Notes ready: ${latest.title}`,
    });
  }

  for (const item of visibleActionItems()) {
    if (item.done || !belongsToViewer(item.owner)) continue;
    const dueDate = parseDueDate(item.due, now);
    const overdue = dueDate !== null && dueDate.getTime() + DAY_MS < now.getTime();
    const dueCopy = item.due ? (overdue ? `Due date has passed: ${item.due}.` : `Due ${item.due}.`) : null;
    cards.push({
      actions: [{ href: "/todos", label: "Open tasks" }],
      body: dueCopy ? `${dueCopy} From ${item.meeting.title}.` : `From ${item.meeting.title}.`,
      id: `action-item:${item.id}`,
      kind: "action-item",
      priority: overdue ? 80 : 58,
      timestamp: (dueDate ?? new Date(item.updatedAt)).toISOString(),
      title: overdue ? `Overdue: ${item.text}` : item.text,
    });
  }

  const visibleIds = new Set(visibleMeetings().map((meeting) => meeting.id));
  for (const recording of meetingsSlice().recordings) {
    if (recording.deletedAt || recording.status !== "uploaded" || !visibleIds.has(recording.meetingId)) continue;
    if (recording.createdAt < now.getTime() - 14 * DAY_MS) continue;
    const meeting = listMeetings().find((entry) => entry.id === recording.meetingId);
    if (!meeting) continue;
    cards.push({
      actions: [{ href: `/m/${meeting.slug}#recordings`, label: "Open recording" }],
      body: `The recording for ${meeting.title} is ready to watch.`,
      id: `recording:${recording.id}`,
      kind: "recording",
      priority: 62,
      timestamp: new Date(recording.createdAt).toISOString(),
      title: "Recording ready",
    });
  }

  const covered = new Set(cards.flatMap((card) => card.actions.map((action) => action.href.split("#")[0])));
  const seen = new Set<string>();
  const notifications = call<DemoNotification[]>("notifications.list", { limit: 8 }) ?? [];
  for (const notification of notifications) {
    if (notification.readAt || notification.type === "meeting_participant_joined") continue;
    const target = notification.href.split("#")[0];
    if (covered.has(target)) continue;
    const key = `${notification.type}:${target}`;
    if (seen.has(key)) continue;
    seen.add(key);
    cards.push({
      actions: [{ href: notification.href, label: "Open" }],
      body: notification.body,
      id: `notification:${notification.id}`,
      kind: "notification",
      priority: notification.type === "mention" ? 82 : 64,
      timestamp: notification.createdAt,
      title: notification.title,
    });
  }

  // Conflicts among meetings the viewer organizes or accepted.
  const accepted = listMeetings()
    .filter(
      (meeting) =>
        !meeting.cancelledAt &&
        !meeting.endedAt &&
        meeting.scheduledAt &&
        meeting.scheduledAt >= now.getTime() &&
        (meeting.organizerId === viewer.id ||
          meeting.invites.some((invite) => invite.email === viewer.email && invite.rsvpStatus === "accepted")),
    )
    .sort((left, right) => (left.scheduledAt ?? 0) - (right.scheduledAt ?? 0));
  for (let index = 0; index < accepted.length; index += 1) {
    const first = accepted[index];
    const firstEnd = (first.scheduledAt ?? 0) + first.durationMinutes * 60_000;
    for (let next = index + 1; next < accepted.length; next += 1) {
      const second = accepted[next];
      if ((second.scheduledAt ?? 0) >= firstEnd) break;
      cards.push({
        actions: [
          { href: `/m/${first.slug}`, label: "Open first" },
          { href: `/m/${second.slug}`, label: "Open second" },
        ],
        body: `${first.title} overlaps with ${second.title}.`,
        id: `conflict:${first.id}:${second.id}`,
        kind: "conflict",
        priority: 100,
        timestamp: new Date(second.scheduledAt ?? 0).toISOString(),
        title: "Resolve a scheduling conflict",
      });
    }
  }

  return cards
    .sort(
      (left, right) =>
        right.priority - left.priority ||
        new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime() ||
        left.id.localeCompare(right.id),
    )
    .slice(0, 40);
}

/* -------------------------------------------------------------- calendar */

function viewerCanSee(event: DemoCalendarEvent) {
  return (
    event.ownerId === viewer.id ||
    event.visibility !== "private" ||
    event.acl.some((entry) => entry.userId === viewer.id) ||
    event.attendees.some((attendee) => attendee.userId === viewer.id || attendee.email === viewer.email)
  );
}

function linkedMeeting(event: DemoCalendarEvent) {
  return event.meetingId ? listMeetings().find((meeting) => meeting.id === event.meetingId) ?? null : null;
}

function serializeOccurrence(
  event: DemoCalendarEvent,
  occurrence: { end: Date; event: { allDay: boolean; description: string | null; location: string | null; title: string }; instanceDate: Date; start: Date },
): CalendarFeedEvent {
  const isOwner = event.ownerId === viewer.id;
  const share = event.acl.find((entry) => entry.userId === viewer.id);
  const viewerAttendee = event.attendees.find(
    (attendee) => attendee.userId === viewer.id || attendee.email === viewer.email,
  );
  const fullDetails = isOwner || Boolean(share) || Boolean(viewerAttendee) || event.visibility === "org_details";
  const meeting = linkedMeeting(event);
  const isRecurring = Boolean(event.recurrenceFreq);
  const weekdays = normalizeRecurrenceWeekdays(event.recurrenceByWeekday);
  const viewerCanEdit = isOwner || share?.permission === "edit";
  const viewerCanEditSchedule = viewerCanEdit && (isOwner || !meeting);
  const owner = personById(event.ownerId);
  const ruleSource = {
    endsAt: new Date(event.endsAt),
    recurrenceByWeekday: event.recurrenceByWeekday,
    recurrenceCount: event.recurrenceCount,
    recurrenceFreq: event.recurrenceFreq,
    recurrenceInterval: event.recurrenceInterval,
    recurrenceUntil: event.recurrenceUntil ? new Date(event.recurrenceUntil) : null,
    startsAt: new Date(event.startsAt),
  };
  const summary = { accepted: 0, declined: 0, pending: 0, tentative: 0 };
  for (const attendee of event.attendees) {
    if (attendee.rsvpStatus) summary[attendee.rsvpStatus] += 1;
    else summary.pending += 1;
  }
  const canRsvpMeeting =
    !meeting ||
    Boolean(
      meeting.scheduledAt &&
        !meeting.cancelledAt &&
        !meeting.endedAt &&
        getMeetingLifecycleStatus(
          { ...toMeetingSummary(meeting), createdAt: new Date(meeting.createdAt) },
          new Date(),
        ) === "upcoming",
    );
  return {
    allDay: occurrence.event.allDay,
    durationEditable: viewerCanEditSchedule,
    editable: viewerCanEdit,
    end: occurrence.end.toISOString(),
    extendedProps: {
      attendeeStatusSummary: fullDetails && isOwner ? summary : null,
      attendees:
        fullDetails && isOwner
          ? event.attendees.map((attendee) => ({
              email: attendee.email,
              name: personById(attendee.email)?.name ?? null,
              optionality: attendee.optionality,
              respondedAt: iso(attendee.respondedAt),
              rsvpStatus: attendee.rsvpStatus,
            }))
          : [],
      description: fullDetails ? occurrence.event.description : null,
      detailsVisibility: fullDetails ? "full" : "busy",
      eventId: event.id,
      isOwner,
      isRecurring,
      kind: "calendar",
      location: fullDetails ? occurrence.event.location : null,
      meetingId: fullDetails ? (meeting?.id ?? null) : null,
      meetingPath: fullDetails && meeting ? `/m/${meeting.slug}` : null,
      meetingVersion: fullDetails && meeting ? meeting.editVersion : null,
      ownerEmail: fullDetails ? (owner?.email ?? null) : null,
      ownerId: event.ownerId,
      ownerName: fullDetails ? (owner?.name ?? null) : null,
      recurrenceByWeekday: fullDetails && weekdays.length ? weekdays : null,
      recurrenceCount: fullDetails ? event.recurrenceCount : null,
      recurrenceFreq: fullDetails ? event.recurrenceFreq : null,
      recurrenceInstanceDate: isRecurring ? occurrence.instanceDate.toISOString() : null,
      recurrenceInterval: fullDetails ? event.recurrenceInterval : 1,
      recurrenceRule: fullDetails ? formatRecurrenceRule(ruleSource) : null,
      recurrenceUntil: fullDetails ? iso(event.recurrenceUntil) : null,
      seriesEndsAt: new Date(event.endsAt).toISOString(),
      seriesStartsAt: new Date(event.startsAt).toISOString(),
      visibility: event.visibility,
      viewerCanDelete: viewerCanEdit && (isOwner || !meeting),
      viewerCanEdit,
      viewerCanEditSchedule,
      viewerCanRsvp: Boolean(viewerAttendee) && !isOwner && canRsvpMeeting,
      viewerRsvpStatus: viewerAttendee?.rsvpStatus ?? null,
    },
    id: isRecurring ? recurrenceInstanceKey(event.id, occurrence.instanceDate) : event.id,
    start: occurrence.start.toISOString(),
    startEditable: viewerCanEditSchedule,
    title: fullDetails ? occurrence.event.title : "Busy",
  };
}

function asRecurrenceEvent(event: DemoCalendarEvent) {
  return {
    allDay: event.allDay,
    cancelledAt: event.cancelledAt ? new Date(event.cancelledAt) : null,
    description: event.description,
    endsAt: new Date(event.endsAt),
    location: event.location,
    recurrenceByWeekday: event.recurrenceByWeekday,
    recurrenceCount: event.recurrenceCount,
    recurrenceFreq: event.recurrenceFreq,
    recurrenceInterval: event.recurrenceInterval,
    recurrenceUntil: event.recurrenceUntil ? new Date(event.recurrenceUntil) : null,
    startsAt: new Date(event.startsAt),
    title: event.title,
  };
}

export function calendarFeed(window: { end: Date; start: Date }): CalendarFeedEvent[] {
  const events: CalendarFeedEvent[] = [];
  for (const event of meetingsSlice().calendarEvents) {
    if (event.cancelledAt || !viewerCanSee(event)) continue;
    const meeting = linkedMeeting(event);
    if (meeting?.cancelledAt) continue;
    const exceptions = event.exceptions.map((exception) => ({
      allDay: exception.allDay,
      cancelledAt: exception.cancelledAt ? new Date(exception.cancelledAt) : null,
      description: exception.description,
      endsAt: new Date(exception.endsAt),
      location: exception.location,
      recurrenceInstanceDate: new Date(exception.recurrenceInstanceDate),
      startsAt: new Date(exception.startsAt),
      title: exception.title,
    }));
    const occurrences = expandCalendarEventOccurrences(asRecurrenceEvent(event), exceptions, window);
    for (const occurrence of occurrences) {
      events.push(serializeOccurrence(event, occurrence as never));
    }
  }
  return events.sort(
    (left, right) => new Date(left.start).getTime() - new Date(right.start).getTime() || left.id.localeCompare(right.id),
  );
}

/** Busy blocks per person, from every event they own or attend (details never leak). */
export function freeBusy(userIds: string[], window: { end: Date; start: Date }, excludeMeetingId?: string) {
  return userIds.map((userId) => {
    const person = personById(userId);
    const busy: { allDay: boolean; end: string; start: string }[] = [];
    for (const event of meetingsSlice().calendarEvents) {
      if (event.cancelledAt) continue;
      if (excludeMeetingId && event.meetingId === excludeMeetingId) continue;
      const involved =
        event.ownerId === userId ||
        event.attendees.some(
          (attendee) => (attendee.userId === userId || attendee.email === person?.email) && attendee.rsvpStatus !== "declined",
        );
      if (!involved) continue;
      const exceptions = event.exceptions.map((exception) => ({
        cancelledAt: exception.cancelledAt ? new Date(exception.cancelledAt) : null,
        endsAt: new Date(exception.endsAt),
        recurrenceInstanceDate: new Date(exception.recurrenceInstanceDate),
        startsAt: new Date(exception.startsAt),
      }));
      for (const occurrence of expandCalendarEventOccurrences(asRecurrenceEvent(event), exceptions, window)) {
        busy.push({ allDay: event.allDay, end: occurrence.end.toISOString(), start: occurrence.start.toISOString() });
      }
    }
    return { busy: busy.sort((left, right) => left.start.localeCompare(right.start)), userId };
  });
}

/* ---------------------------------------------------------------- search */

function snippet(text: string, query: string) {
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index < 0) return [{ highlighted: false, text: text.slice(0, 160) }];
  const start = Math.max(0, index - 60);
  const end = Math.min(text.length, index + query.length + 80);
  return [
    { highlighted: false, text: `${start > 0 ? "…" : ""}${text.slice(start, index)}` },
    { highlighted: true, text: text.slice(index, index + query.length) },
    { highlighted: false, text: `${text.slice(index + query.length, end)}${end < text.length ? "…" : ""}` },
  ];
}

export function searchMeetings(query: string): MeetingSearchResult[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const roughNotes = meetingsSlice().roughNotes;
  const results: MeetingSearchResult[] = [];
  for (const meeting of visibleMeetings()) {
    const fields: [MeetingSearchResult["field"], string, number][] = [
      ["title", meeting.title, 3],
      ["notes", [meeting.notes?.summaryMd, meeting.notes?.contentMd, roughNotes[meeting.id]?.contentMd].filter(Boolean).join("\n"), 2],
      ["transcript", meeting.transcript?.text ?? "", 1],
    ];
    const hit = fields.find(([, text]) => text.toLowerCase().includes(needle));
    if (!hit) continue;
    results.push({
      aiNotesStatus: meeting.notes?.status ?? null,
      createdAt: new Date(meeting.createdAt).toISOString(),
      date: new Date(meeting.scheduledAt ?? meeting.createdAt).toISOString(),
      durationMinutes: meeting.durationMinutes,
      field: hit[0],
      id: meeting.id,
      organizerName: personById(meeting.organizerId)?.name ?? null,
      recordingCount: recordingsOf(meeting.id).length,
      roughNoteCount: roughNotes[meeting.id]?.contentMd.trim() ? 1 : 0,
      scheduledAt: iso(meeting.scheduledAt),
      score: hit[2],
      slug: meeting.slug,
      snippet: snippet(hit[1].replace(/^#+\s*/gm, ""), needle),
      title: meeting.title,
      transcriptCreatedAt: iso(meeting.transcript?.createdAt),
    });
  }
  return results.sort((left, right) => right.score - left.score || right.date.localeCompare(left.date));
}
