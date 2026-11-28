/**
 * What the shared meeting agent may read. Its answer is posted in the
 * meeting's chat, so it may only use what EVERY member of that chat can see:
 *
 * - always: the agenda, the chat itself, and this meeting's live transcript
 *   (everyone in the chat is an organizer, an invitee, or someone connected to
 *   the call who sees the live captions; call-only members are removed from
 *   the chat about 30 s after they leave);
 * - AI notes, action items, the invitee list and the meeting's files only when
 *   every member is the organizer or an invitee (those stay organizer/invitee
 *   only everywhere else in OpenMeet);
 * - an earlier meeting in the series only when every member is its organizer
 *   or an invitee;
 * - never: anyone's rough notes or private Meeting AI conversation.
 *
 * A member the server cannot map to a portal user counts as someone who can
 * see nothing restricted (fail closed). Pure, so it is unit tested.
 */

export type MeetingChatMember = {
  email: string | null;
  userId: string | null;
};

export type MeetingAudienceRecord = {
  id: string;
  inviteEmails: readonly string[];
  organizerId: string;
};

export type SharedMeetingContextAccess = {
  agenda: true;
  chat: true;
  earlierMeetingIds: string[];
  files: boolean;
  notes: boolean;
  participants: boolean;
  privateNotes: false;
  transcript: true;
};

function normalizedEmail(value: string | null | undefined) {
  return value?.trim().toLocaleLowerCase("en") || null;
}

export function memberCanSeeMeetingRecord(member: MeetingChatMember, meeting: MeetingAudienceRecord) {
  if (member.userId && member.userId === meeting.organizerId) return true;
  const email = normalizedEmail(member.email);
  if (!member.userId || !email) return false;
  return meeting.inviteEmails.some((invite) => normalizedEmail(invite) === email);
}

export function everyMemberCanSee(members: readonly MeetingChatMember[], meeting: MeetingAudienceRecord) {
  return members.length > 0 && members.every((member) => memberCanSeeMeetingRecord(member, meeting));
}

export function sharedMeetingContextAccess({
  earlierMeetings,
  meeting,
  members,
}: {
  earlierMeetings: readonly MeetingAudienceRecord[];
  meeting: MeetingAudienceRecord;
  /** People in the chat, without bots. */
  members: readonly MeetingChatMember[];
}): SharedMeetingContextAccess {
  const allParticipants = everyMemberCanSee(members, meeting);
  return {
    agenda: true,
    chat: true,
    earlierMeetingIds: earlierMeetings
      .filter((earlier) => earlier.id !== meeting.id && everyMemberCanSee(members, earlier))
      .map((earlier) => earlier.id),
    files: allParticipants,
    notes: allParticipants,
    participants: allParticipants,
    privateNotes: false,
    transcript: true,
  };
}
