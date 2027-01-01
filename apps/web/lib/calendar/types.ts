export type CalendarEventPermission = "edit" | "view";
export type CalendarEventVisibility = "org_busy" | "org_details" | "private";
export type CalendarEventRsvpStatus = "accepted" | "declined" | "tentative";
export type CalendarMutationScope = "occurrence" | "series";
export type CalendarRecurrenceFrequency = "daily" | "monthly" | "weekly";
export type AttendeeOptionality = "optional" | "required";
export type MeetingType = "regular" | "webinar";

export interface CalendarDirectoryUser {
  email: string;
  id: string;
  name: string;
}

export interface CalendarShareInput {
  permission: CalendarEventPermission;
  userId: string;
}

export interface CreateCalendarEventInput {
  agenda: string | null;
  allDay: boolean;
  attendeeEmails: string[];
  coHostEmails: string[];
  description: string | null;
  endsAt: Date;
  location: string | null;
  makeMeeting: boolean;
  meetingType: MeetingType;
  optionalAttendeeEmails: string[];
  recurrenceByWeekday: number[] | null;
  recurrenceCount: number | null;
  recurrenceFreq: CalendarRecurrenceFrequency | null;
  recurrenceInterval: number;
  recurrenceRule: string | null;
  recurrenceUntil: Date | null;
  scheduledTimeZone: string | null;
  shares: CalendarShareInput[];
  startsAt: Date;
  title: string;
  visibility: CalendarEventVisibility;
}

export interface UpdateCalendarEventInput {
  allDay?: boolean;
  expectedMeetingVersion?: number;
  description?: string | null;
  endsAt?: Date;
  location?: string | null;
  recurrenceByWeekday?: number[] | null;
  recurrenceCount?: number | null;
  recurrenceFreq?: CalendarRecurrenceFrequency | null;
  recurrenceInterval?: number;
  recurrenceRule?: string | null;
  recurrenceUntil?: Date | null;
  scheduledTimeZone?: string | null;
  startsAt?: Date;
  title?: string;
  visibility?: CalendarEventVisibility;
}

export interface CalendarEventMutationInput extends UpdateCalendarEventInput {
  recurrenceInstanceDate: Date | null;
  scope: CalendarMutationScope;
}

export interface CalendarAttendeeRsvp {
  email: string;
  name: string | null;
  optionality: AttendeeOptionality;
  respondedAt: string | null;
  rsvpStatus: CalendarEventRsvpStatus | null;
}

export interface CalendarAttendeeStatusSummary {
  accepted: number;
  declined: number;
  pending: number;
  tentative: number;
}

export interface CalendarFeedEvent {
  allDay: boolean;
  display?: "auto" | "background";
  durationEditable?: boolean;
  editable: boolean;
  end: string;
  extendedProps: {
    attendeeStatusSummary: CalendarAttendeeStatusSummary | null;
    attendees: CalendarAttendeeRsvp[];
    description: string | null;
    detailsVisibility: "busy" | "full";
    eventId: string;
    isOwner: boolean;
    isRecurring: boolean;
    kind: "calendar" | "legacy-meeting" | "team-busy";
    location: string | null;
    meetingId: string | null;
    meetingPath: string | null;
    meetingVersion: number | null;
    ownerEmail: string | null;
    ownerId: string;
    ownerName: string | null;
    recurrenceByWeekday: number[] | null;
    recurrenceCount: number | null;
    recurrenceFreq: CalendarRecurrenceFrequency | null;
    recurrenceInstanceDate: string | null;
    recurrenceInterval: number;
    recurrenceRule: string | null;
    recurrenceUntil: string | null;
    seriesEndsAt: string;
    seriesStartsAt: string;
    visibility: CalendarEventVisibility | "legacy" | "private-busy";
    viewerCanDelete: boolean;
    viewerCanEdit: boolean;
    viewerCanEditSchedule: boolean;
    viewerCanRsvp: boolean;
    viewerRsvpStatus: CalendarEventRsvpStatus | null;
  };
  id: string;
  start: string;
  startEditable?: boolean;
  title: string;
}

export interface FreeBusyBlock {
  allDay: boolean;
  end: string;
  start: string;
}

export interface UserFreeBusy {
  busy: FreeBusyBlock[];
  userId: string;
}

export interface CommonSlotSuggestionInput {
  attendeeEmails: string[];
  durationMinutes: number;
  excludeMeetingId?: string;
  optionalAttendeeEmails: string[];
  scheduledTimeZone: string;
}

export interface CommonSlotSuggestion {
  durationMinutes: number;
  end: string;
  explanation: string;
  scheduledTimeZone: string;
  start: string;
}

export interface CommonSlotSuggestionResult {
  horizonEnd: string;
  suggestions: CommonSlotSuggestion[];
  unknownAttendeeEmails: string[];
}

export interface CalendarWindow {
  end: Date;
  start: Date;
}

export interface AuthorizedFreeBusyWindow extends CalendarWindow {
  excludeMeetingId?: string;
  organizationId: string;
  viewerUserId: string;
}
