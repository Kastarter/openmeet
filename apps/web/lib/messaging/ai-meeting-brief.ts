import "server-only";

import { getMeetingNotesForUser } from "@/lib/meeting-notes";
import { MessagingError } from "@/lib/messaging/errors";
import { searchMessagingMessages } from "@/lib/messaging/service";

/**
 * "Prepare me for the standup" in one tool call.
 *
 * Assembled server-side rather than left to the model to stitch together from
 * four separate calls: each round-trip costs latency against a 75s budget, and
 * a partial assembly is how a brief ends up confidently missing the one open
 * action item that mattered.
 *
 * Every source respects the caller's existing ACLs — `getMeetingNotesForUser`
 * returns only participant-visible content plus the caller's own rough note,
 * and message search is delegated to their Rocket.Chat session.
 */
const MAX_BRIEF_TRANSCRIPT_CHARS = 4_000;
const MAX_RELATED_MESSAGES = 8;

export type MeetingBriefActor = {
  organizationId: string;
  email: string;
  id: string;
  name: string;
};

function briefExcerpt(value: string | null | undefined, max: number) {
  if (!value) return null;
  const normalized = value.replace(/\r\n/gu, "\n").trim();
  if (!normalized) return null;
  return normalized.length > max ? `${normalized.slice(0, max)}…` : normalized;
}

/**
 * Related chatter is a best-effort signal. Rocket.Chat being slow or
 * unavailable must degrade the brief, not fail it.
 */
async function relatedMessages(actor: MeetingBriefActor, title: string) {
  const query = title.trim().slice(0, 120);
  if (!query) return { available: true as const, messages: [] };
  try {
    const results = await searchMessagingMessages(actor, query, MAX_RELATED_MESSAGES);
    return {
      available: true as const,
      messages: results.results.slice(0, MAX_RELATED_MESSAGES).map((entry) => ({
        room: entry.room.displayName,
        roomId: entry.room.id,
        sender: entry.message.sender.name || entry.message.sender.username,
        sentAt: entry.message.sentAt,
        text: briefExcerpt(entry.message.text, 500),
      })),
    };
  } catch {
    return { available: false as const, messages: [] };
  }
}

export async function buildMeetingBrief(actor: MeetingBriefActor, meetingId: string) {
  const bundle = await getMeetingNotesForUser(actor, meetingId);
  if (!bundle) {
    throw new MessagingError(
      "That meeting is unavailable to you.",
      404,
      "messaging_not_found",
    );
  }

  const { meeting } = bundle;
  const openActionItems = bundle.actionItems.filter((item) => !item.done);
  const related = await relatedMessages(actor, meeting.title);
  const aiNotesReady = bundle.aiNotes?.status === "done";

  return {
    actionItems: {
      completed: bundle.actionItems.length - openActionItems.length,
      open: openActionItems.map((item) => ({
        due: item.due,
        owner: item.owner,
        text: item.text,
      })),
    },
    meeting: {
      cancelledAt: meeting.cancelledAt,
      durationMinutes: meeting.durationMinutes,
      id: meeting.id,
      organizer: meeting.organizer?.name ?? null,
      participants: (meeting.invites ?? []).map((invite) => ({
        email: invite.email,
        name: invite.name,
        // Surfaced so a brief can distinguish who accepted from who was merely
        // invited, rather than implying everyone is attending.
        status: invite.status,
      })),
      path: `/m/${meeting.slug}`,
      scheduledAt: meeting.scheduledAt,
      scheduledTimeZone: meeting.scheduledTimeZone,
      title: meeting.title,
    },
    notes: {
      aiNotesReady,
      // Only surface AI notes once generation finished; a running or failed
      // generation still holds the PREVIOUS meeting's payload.
      aiSummary: aiNotesReady ? briefExcerpt(bundle.aiNotes?.summaryMd, 2_000) : null,
      aiNotesMd: aiNotesReady ? briefExcerpt(bundle.aiNotes?.contentMd, 4_000) : null,
      myRoughNote: briefExcerpt(bundle.roughNote?.contentMd, 2_000),
      transcriptExcerpt: briefExcerpt(bundle.transcript?.text, MAX_BRIEF_TRANSCRIPT_CHARS),
      transcriptProvider: bundle.transcript?.provider ?? null,
    },
    relatedMessages: related.messages,
    relatedMessagesAvailable: related.available,
  };
}
