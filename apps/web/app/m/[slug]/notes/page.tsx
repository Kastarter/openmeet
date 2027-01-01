import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { MeetingNotesPageShell } from "@/components/meeting-notes-page-shell";
import { getRocketChatConfigurationState } from "@/lib/messaging/rocketchat";
import { AppLayout } from "@/components/connect/app-layout";
import { PostMeetingFeedback } from "@/components/post-meeting-feedback";
import type { AiActionItem } from "@/components/ai-notes-types";
import { getCurrentUser, requireCurrentUser, type CurrentUser } from "@/lib/auth";
import {
  visibleMeetingBySlugWhere,
  visibleMeetingWhereForUser,
} from "@/lib/meeting-access";
import {
  serializeActionItem,
} from "@/lib/action-items";
import { ensurePersonalRoomMeeting } from "@/lib/personal-room";
import { prisma } from "@/lib/prisma";
import { recordingPlaybackPath } from "@/lib/recording-playback.mjs";
import {
  buildNotesTemplateOptions,
  resolveNotesTemplateFromOptions,
} from "@/lib/ai/templates";
import { resolveAiNotesLanguage } from "@/lib/ai/notes-language";
import { getNotesTemplateOptionsForUser } from "@/lib/ai/templates.server";
import { getAdminOrganizationForUser } from "@/lib/org-admin/access";

interface MeetingNotesPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    feedback?: string | string[];
  }>;
}

const getMeetingMetadata = cache((
  slug: string,
  user: Pick<CurrentUser, "email" | "id" | "organizationId">,
) =>
  prisma.meeting.findFirst({
    select: {
      title: true,
    },
    where: visibleMeetingBySlugWhere(user, slug),
  }),
);

export async function generateMetadata({
  params,
}: MeetingNotesPageProps): Promise<Metadata> {
  const { slug } = await params;
  const user = await getCurrentUser();

  if (!user) {
    return {
      title: "Meeting notes",
    };
  }

  const meeting = await getMeetingMetadata(slug, user);

  return {
    title: meeting ? `${meeting.title} notes` : "Meeting notes",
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
      const action = typeof record.item === "string" ? record.item.trim() : "";

      if (!action) {
        return null;
      }

      const owner = typeof record.owner === "string" ? record.owner.trim() : "";
      const due = typeof record.due === "string" ? record.due.trim() : "";

      return {
        item: action,
        ...(owner ? { owner } : {}),
        ...(due ? { due } : {}),
      };
    })
    .filter((item): item is AiActionItem => item !== null);
}

function serializeSegments(value: unknown) {
  if (!Array.isArray(value)) {
    return null;
  }

  return JSON.parse(JSON.stringify(value)) as unknown[];
}

export default async function MeetingNotesPage({
  params,
  searchParams,
}: MeetingNotesPageProps) {
  const { slug } = await params;
  const feedbackParam = (await searchParams).feedback;
  const feedbackRequested =
    (Array.isArray(feedbackParam) ? feedbackParam[0] : feedbackParam) === "1";
  const user = await requireCurrentUser();
  const findMeeting = () =>
    prisma.meeting.findFirst({
      select: {
        createdAt: true,
        actionItems: {
          orderBy: [
            { done: "asc" },
            { updatedAt: "desc" },
            { id: "asc" },
          ],
        },
        durationMinutes: true,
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
            sourceRevision: true,
            status: true,
            summaryMd: true,
            template: true,
            updatedAt: true,
            version: true,
          },
        },
        id: true,
        notes: {
          select: {
            contentMd: true,
          },
          take: 1,
          where: {
            userId: user.id,
          },
        },
        notesTemplate: true,
        organizerId: true,
        organizer: {
          select: {
            name: true,
            preferredLanguage: true,
          },
        },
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
        title: true,
        transcript: {
          select: {
            createdAt: true,
            provider: true,
            revision: true,
            segments: true,
            text: true,
            updatedAt: true,
          },
        },
      },
      where: {
        AND: [{ slug }, visibleMeetingWhereForUser(user)],
      },
    });
  const [foundMeeting, adminMembership] = await Promise.all([
    findMeeting(),
    getAdminOrganizationForUser(user.id, user.organizationId),
  ]);
  // A personal room's row is created on first open; its notes link works
  // before the owner has ever joined (an empty notes page, not a 404).
  const meeting =
    foundMeeting
    ?? ((await ensurePersonalRoomMeeting(user, slug)) ? await findMeeting() : null);

  if (!meeting) {
    notFound();
  }

  const existingFeedback = feedbackRequested
    ? await prisma.meetingFeedback.findUnique({
        select: { id: true },
        where: {
          meetingId_userId: {
            meetingId: meeting.id,
            userId: user.id,
          },
        },
      })
    : null;

  const uploadedRecordings = meeting.recordings.filter(
    (recording) => recording.status === "uploaded",
  );
  const recordings = uploadedRecordings.map((recording) => ({
    createdAt: recording.createdAt.toISOString(),
    durationSeconds: recording.durationSeconds,
    id: recording.id,
    playbackUrl: recordingPlaybackPath(recording.id),
    sizeBytes: recording.sizeBytes.toString(),
    status: recording.status,
  }));
  const customTemplateOptions = await getNotesTemplateOptionsForUser(user.id, [
    meeting.notesTemplate,
    meeting.enhancedNotes?.template ?? "",
  ]);
  const templateOptions = buildNotesTemplateOptions(customTemplateOptions);
  const notesTemplate = resolveNotesTemplateFromOptions(
    meeting.notesTemplate,
    templateOptions,
  ).key;
  const generatedTemplate = meeting.enhancedNotes?.template
    ? resolveNotesTemplateFromOptions(
        meeting.enhancedNotes.template,
        templateOptions,
      ).key
    : null;

  return (
    <>
      {feedbackRequested && !existingFeedback ? (
        <PostMeetingFeedback
          meetingId={meeting.id}
          meetingSlug={meeting.slug}
          meetingTitle={meeting.title}
        />
      ) : null}
      {/* Key the layout, outside the card's child normalization. A streamed
          child can otherwise change keys on refresh and lose an open edit. */}
      <AppLayout
        key={`${user.id}:${meeting.id}`}
        isAdmin={Boolean(adminMembership)}
        messagingEnabled={getRocketChatConfigurationState().available}
        user={user}
      >
        <MeetingNotesPageShell
          actionItems={meeting.actionItems.map(serializeActionItem)}
          aiNotes={{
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
          }}
          canManageAiNotes={meeting.organizerId === user.id}
          freshness={{
            notes: meeting.enhancedNotes
              ? {
                  sourceRevision: meeting.enhancedNotes.sourceRevision,
                  status: meeting.enhancedNotes.status,
                  updatedAt: meeting.enhancedNotes.updatedAt.toISOString(),
                  version: meeting.enhancedNotes.version,
                }
              : null,
            transcript: meeting.transcript
              ? {
                  revision: meeting.transcript.revision,
                  updatedAt: meeting.transcript.updatedAt.toISOString(),
                }
              : null,
          }}
          hasRoughNotes={Boolean(meeting.notes[0]?.contentMd.trim())}
          roughNotes={meeting.notes[0]?.contentMd ?? ""}
          meeting={{
            createdAt: meeting.createdAt.toISOString(),
            durationMinutes: meeting.durationMinutes,
            id: meeting.id,
            organizerName: meeting.organizer.name,
            scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
            slug: meeting.slug,
            title: meeting.title,
          }}
          recordings={recordings}
          transcript={{
            createdAt: meeting.transcript?.createdAt.toISOString() ?? null,
            provider: meeting.transcript?.provider ?? null,
            segments: serializeSegments(meeting.transcript?.segments),
            text: meeting.transcript?.text ?? "",
          }}
          templateOptions={templateOptions}
        />
      </AppLayout>
    </>
  );
}
