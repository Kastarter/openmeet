import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { MeetingEndedState } from "@/components/meeting-ended-state";
import { MeetingRoomShell } from "@/components/meeting-room-shell";
import type { AiActionItem, AiNotesPayload } from "@/components/ai-notes-section";
import { getCurrentUser, requireCurrentUser, type CurrentUser } from "@/lib/auth";
import { rsvpMeetingInviteWhereForUser } from "@/lib/invite-access";
import { getJitsiBaseUrl, mintJitsiToken } from "@/lib/jitsi";
import {
  getMeetingLifecycleStatus,
  MEETING_EXPIRY_GRACE_MINUTES,
} from "@/lib/meeting-lifecycle.mjs";
import { prisma } from "@/lib/prisma";
import { projectMeetingSearchDocumentBestEffort } from "@/lib/search/projection";
import { recordingPlaybackPath } from "@/lib/recording-playback.mjs";
import {
  buildNotesTemplateOptions,
  resolveNotesTemplateFromOptions,
} from "@/lib/ai/templates";
import { resolveAiNotesLanguage } from "@/lib/ai/notes-language";
import {
  getNotesTemplateOptionsForUser,
  resolveDefaultNotesTemplateIdentifier,
} from "@/lib/ai/templates.server";

interface MeetingPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    audio?: string | string[];
  }>;
}

function queryMeetingPageData(
  slug: string,
  user: Pick<
    CurrentUser,
    | "email"
    | "id"
    | "invitedMeetingInviteId"
    | "invitedMeetingSlug"
    | "sessionScope"
  >,
) {
  return prisma.meeting.findUnique({
    select: {
      agenda: true,
      attachments: {
        orderBy: { createdAt: "desc" },
        select: {
          contentType: true,
          createdAt: true,
          filename: true,
          id: true,
          sizeBytes: true,
          uploadedBy: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      calendarEvent: {
        select: { id: true },
      },
      cancelledAt: true,
      createdAt: true,
      durationMinutes: true,
      endedAt: true,
      id: true,
      lastActiveAt: true,
      lobbyEnabled: true,
      meetingType: true,
      admissionRequests: {
        orderBy: { requestedAt: "desc" },
        select: { status: true },
        take: 1,
        where: { requestedById: user.id },
      },
      enhancedNotes: {
        select: {
          actionItems: true,
          contentMd: true,
          editedAt: true,
          editedBy: {
            select: {
              name: true,
            },
          },
          error: true,
          language: true,
          provider: true,
          status: true,
          summaryMd: true,
          template: true,
          updatedAt: true,
          version: true,
        },
      },
      invites: {
        select: {
          id: true,
          isCoHost: true,
          respondedAt: true,
          rsvpStatus: true,
        },
        take: 1,
        where: rsvpMeetingInviteWhereForUser(user, { slug }),
      },
      organizer: {
        select: {
          name: true,
          personalRoomSlug: true,
          preferredLanguage: true,
        },
      },
      organizerId: true,
      recordings: {
        orderBy: { createdAt: "desc" },
        select: {
          createdAt: true,
          durationSeconds: true,
          id: true,
          sizeBytes: true,
          status: true,
        },
      },
      scheduledAt: true,
      slug: true,
      notesTemplate: true,
      title: true,
      transcript: {
        select: {
          createdAt: true,
          provider: true,
          text: true,
        },
      },
    },
    where: { slug },
  });
}

const getMeetingPageData = cache(queryMeetingPageData);
type MeetingPageData = NonNullable<
  Awaited<ReturnType<typeof queryMeetingPageData>>
>;

async function createPersonalRoomMeeting(user: CurrentUser, slug: string) {
  if (slug !== user.personalRoomSlug) {
    return null;
  }

  const notesTemplate = await resolveDefaultNotesTemplateIdentifier(
    user.defaultNotesTemplate,
    user.id,
  );

  await prisma.$transaction(async (transaction) => {
    const meeting = await transaction.meeting.upsert({
      create: {
        durationMinutes: 30,
        notesTemplate,
        organizerId: user.id,
        slug,
        title: `${user.name}'s personal room`,
      },
      update: {},
      where: { slug },
    });
    await projectMeetingSearchDocumentBestEffort(transaction, meeting.id);
  });

  return queryMeetingPageData(slug, user);
}

async function reviveExpiredPersonalRoomMeeting(
  meeting: MeetingPageData,
  user: Pick<CurrentUser, "email" | "id">,
) {
  if (
    meeting.slug !== meeting.organizer.personalRoomSlug
    || getMeetingLifecycleStatus(meeting) !== "expired"
  ) {
    return meeting;
  }

  const now = new Date();
  await prisma.$transaction(async (transaction) => {
    // Personal-room URLs are stable aliases for one reusable row. Revive only
    // derived idle expiry; explicit end/cancellation remains terminal, and the
    // stable meeting id preserves notes, recordings, invites, and transcripts.
    const revivedCount = await transaction.$executeRaw`
      UPDATE "Meeting" AS meeting
      SET
        "createdAt" = ${now},
        "lastActiveAt" = NULL
      FROM "User" AS organizer
      WHERE meeting."id" = ${meeting.id}
        AND organizer."id" = meeting."organizerId"
        AND organizer."personalRoomSlug" = meeting."slug"
        AND meeting."cancelledAt" IS NULL
        AND meeting."endedAt" IS NULL
        AND ${now} > GREATEST(
          COALESCE(meeting."scheduledAt", meeting."createdAt")
            + (meeting."durationMinutes" + ${MEETING_EXPIRY_GRACE_MINUTES})
              * INTERVAL '1 minute',
          COALESCE(
            meeting."lastActiveAt"
              + ${MEETING_EXPIRY_GRACE_MINUTES} * INTERVAL '1 minute',
            '-infinity'::timestamptz
          )
        )
    `;

    if (revivedCount > 0) {
      await projectMeetingSearchDocumentBestEffort(transaction, meeting.id);
    }
  });

  // Another request may have won the atomic revival, so always re-read the row.
  return queryMeetingPageData(meeting.slug, user);
}

export async function generateMetadata({
  params,
}: MeetingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const user = await getCurrentUser();

  if (!user) {
    return {
      title: "Meeting",
    };
  }

  const meeting = await getMeetingPageData(slug, user);

  return {
    title:
      meeting?.title ??
      (slug === user.personalRoomSlug ? `${user.name}'s personal room` : "Meeting"),
  };
}

function normalizeActionItems(value: unknown): AiActionItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const record = item as Record<string, unknown>;
      const action = typeof record.item === "string" ? record.item : "";

      if (!action) {
        return null;
      }

      const owner = typeof record.owner === "string" ? record.owner : "";
      const due = typeof record.due === "string" ? record.due : "";

      return {
        item: action,
        ...(owner ? { owner } : {}),
        ...(due ? { due } : {}),
      };
    })
    .filter((item): item is AiActionItem => item !== null);
}

function emptyAiNotes(
  notesTemplate: AiNotesPayload["notesTemplate"],
  preferredLanguage: AiNotesPayload["preferredLanguage"],
): AiNotesPayload {
  return {
    actionItems: [],
    contentMd: "",
    editedAt: null,
    editedByName: null,
    error: null,
    generatedTemplate: null,
    notesTemplate,
    preferredLanguage,
    provider: null,
    status: null,
    summaryMd: "",
    transcriptCreatedAt: null,
    transcriptProvider: null,
    transcriptText: "",
    updatedAt: null,
    version: 0,
  };
}

export default async function MeetingPage({
  params,
  searchParams,
}: MeetingPageProps) {
  const { slug } = await params;
  const audio = (await searchParams).audio;
  const audioRequested =
    (Array.isArray(audio) ? audio[0] : audio) === "1";
  // An invite-scoped session may reach ONLY the exact room it was invited to.
  const user = await requireCurrentUser({ allowInviteScopeForSlug: slug });
  const initialMeeting = await getMeetingPageData(slug, user);
  const meeting =
    initialMeeting
      ? await reviveExpiredPersonalRoomMeeting(initialMeeting, user)
      : await createPersonalRoomMeeting(user, slug);

  if (!meeting) {
    notFound();
  }

  const viewerInvite = meeting.invites[0] ?? null;
  const isOrganizer = meeting.organizerId === user.id;
  const isCoHost =
    meeting.meetingType === "webinar" && viewerInvite?.isCoHost === true;
  const isHost = isOrganizer || isCoHost;
  const isWebinarAttendee = meeting.meetingType === "webinar" && !isHost;
  const startWithAudioMuted = isWebinarAttendee;
  const startWithVideoMuted = audioRequested || isWebinarAttendee;
  const canManageAiNotes = isOrganizer;
  const isParticipant = canManageAiNotes || viewerInvite !== null;
  const lifecycleStatus = getMeetingLifecycleStatus(meeting);
  const canRespond = Boolean(
    !isOrganizer
      && viewerInvite
      && meeting.scheduledAt
      && !meeting.cancelledAt
      && !meeting.endedAt
      && lifecycleStatus === "upcoming",
  );

  if (
    lifecycleStatus === "cancelled"
    || lifecycleStatus === "ended"
    || lifecycleStatus === "expired"
  ) {
    return (
      <MeetingEndedState
        canMessageHost={user.sessionScope !== "invite" && !isOrganizer}
        canViewNotes={isParticipant}
        meeting={{ slug: meeting.slug, title: meeting.title }}
        status={lifecycleStatus === "cancelled" ? "cancelled" : "ended"}
        user={user}
      />
    );
  }

  const visibleRecordingRows = isParticipant ? meeting.recordings : [];
  const uploadedRecordingRows = visibleRecordingRows.filter(
    (recording) => recording.status === "uploaded",
  );
  const recordingStatus = {
    ingestingCount: visibleRecordingRows.filter(
      (recording) => recording.status === "ingesting",
    ).length,
    totalCount: visibleRecordingRows.length,
    uploadedCount: uploadedRecordingRows.length,
  };

  const recordings = uploadedRecordingRows.map((recording) => ({
    createdAt: recording.createdAt.toISOString(),
    durationSeconds: recording.durationSeconds,
    id: recording.id,
    playbackUrl: recordingPlaybackPath(recording.id),
    sizeBytes: recording.sizeBytes.toString(),
    status: recording.status,
  }));
  const attachments = isParticipant
    ? meeting.attachments.map((attachment) => ({
        canDelete:
          isOrganizer || attachment.uploadedBy.id === user.id,
        contentType: attachment.contentType,
        createdAt: attachment.createdAt.toISOString(),
        filename: attachment.filename,
        id: attachment.id,
        sizeBytes: attachment.sizeBytes.toString(),
        uploadedByName: attachment.uploadedBy.name,
      }))
    : [];
  const [jwt, note, customTemplateOptions] = await Promise.all([
    mintJitsiToken({
      canPublishCaptions: isParticipant,
      canSubscribeCaptions: true,
      isModerator: isHost,
      lobbyEnabled: meeting.lobbyEnabled,
      room: meeting.slug,
      user,
    }),
    prisma.meetingNote.findUnique({
      select: {
        contentMd: true,
        updatedAt: true,
      },
      where: {
        meetingId_userId: {
          meetingId: meeting.id,
          userId: user.id,
        },
      },
    }),
    getNotesTemplateOptionsForUser(user.id, [
      meeting.notesTemplate,
      meeting.enhancedNotes?.template ?? "",
      user.defaultNotesTemplate,
    ]),
  ]);
  const templateOptions = buildNotesTemplateOptions(customTemplateOptions);

  const notesTemplate = resolveNotesTemplateFromOptions(
    isParticipant ? meeting.notesTemplate : user.defaultNotesTemplate,
    templateOptions,
  ).key;
  const generatedTemplate = isParticipant && meeting.enhancedNotes?.template
    ? resolveNotesTemplateFromOptions(
        meeting.enhancedNotes.template,
        templateOptions,
      ).key
    : null;
  const aiNotes: AiNotesPayload = isParticipant
    ? {
        actionItems: normalizeActionItems(meeting.enhancedNotes?.actionItems),
        contentMd: meeting.enhancedNotes?.contentMd ?? "",
        editedAt: meeting.enhancedNotes?.editedAt?.toISOString() ?? null,
        editedByName: meeting.enhancedNotes?.editedBy?.name ?? null,
        error: meeting.enhancedNotes?.error ?? null,
        generatedTemplate,
        notesTemplate,
        preferredLanguage: resolveAiNotesLanguage(
          meeting.enhancedNotes,
          meeting.organizer.preferredLanguage,
        ),
        provider: meeting.enhancedNotes?.provider ?? null,
        status: meeting.enhancedNotes?.status ?? null,
        summaryMd: meeting.enhancedNotes?.summaryMd ?? "",
        transcriptCreatedAt: meeting.transcript?.createdAt.toISOString() ?? null,
        transcriptProvider: meeting.transcript?.provider ?? null,
        transcriptText: meeting.transcript?.text ?? "",
        updatedAt: meeting.enhancedNotes?.updatedAt.toISOString() ?? null,
        version: meeting.enhancedNotes?.version ?? 0,
      }
    : emptyAiNotes(
        notesTemplate,
        user.preferredLanguage === "ar" ? "ar" : "en",
      );

  return (
    <MeetingRoomShell
      aiNotes={aiNotes}
      attachments={attachments}
      canManageAiNotes={canManageAiNotes}
      canPublishCaptions={isParticipant}
      isHost={isHost}
      isOrganizer={isOrganizer}
      jitsiBaseUrl={getJitsiBaseUrl()}
      jwt={jwt}
      meeting={{
        agenda: meeting.agenda,
        admissionStatus: meeting.admissionRequests[0]?.status ?? null,
        durationMinutes: meeting.durationMinutes,
        id: meeting.id,
        lobbyEnabled: meeting.lobbyEnabled,
        meetingType: meeting.meetingType,
        organizerName: meeting.organizer.name,
        scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
        slug: meeting.slug,
        title: meeting.title,
      }}
      note={{
        contentMd: note?.contentMd ?? "",
        updatedAt: note?.updatedAt.toISOString() ?? null,
      }}
      recordingStatus={recordingStatus}
      recordings={recordings}
      rsvp={
        canRespond && viewerInvite
          ? {
              respondedAt: viewerInvite.respondedAt?.toISOString() ?? null,
              status: viewerInvite.rsvpStatus,
            }
          : null
      }
      startWithAudioMuted={startWithAudioMuted}
      startWithVideoMuted={startWithVideoMuted}
      templateOptions={templateOptions}
      user={user}
    />
  );
}
