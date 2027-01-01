import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { rsvpMeetingInviteWhereForUser } from "@/lib/invite-access";
import { respondableMeetingByIdWhere } from "@/lib/meeting-access";
import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import { parseMeetingRsvpBody } from "@/lib/meeting-rsvp";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type MeetingRsvpRouteContext = {
  params: Promise<{ id: string }>;
};

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
} as const;

function jsonError(error: string, status: number) {
  return NextResponse.json(
    { error },
    { headers: NO_STORE_HEADERS, status },
  );
}

export async function PATCH(
  request: Request,
  { params }: MeetingRsvpRouteContext,
) {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return jsonError("A valid JSON RSVP body is required.", 400);
  }

  const rsvpStatus = parseMeetingRsvpBody(body);

  if (!rsvpStatus) {
    return jsonError(
      "rsvpStatus must be accepted, declined, or tentative.",
      400,
    );
  }

  try {
    const { id } = await params;
    const result = await prisma.$transaction(async (transaction) => {
      const meeting = await transaction.meeting.findFirst({
        select: {
          calendarEvent: {
            select: { id: true, organizationId: true },
          },
          cancelledAt: true,
          createdAt: true,
          durationMinutes: true,
          endedAt: true,
          id: true,
          lastActiveAt: true,
          organizerId: true,
          scheduledAt: true,
          slug: true,
        },
        where: respondableMeetingByIdWhere(user, id),
      });

      if (!meeting) {
        return { error: "Meeting not found.", ok: false, status: 404 } as const;
      }

      if (meeting.organizerId === user.id) {
        return {
          error: "Only invited attendees can respond.",
          ok: false,
          status: 403,
        } as const;
      }

      const invite = await transaction.meetingInvite.findFirst({
        select: { email: true, id: true, optionality: true },
        where: rsvpMeetingInviteWhereForUser(user, meeting),
      });

      if (!invite) {
        return {
          error: "Only invited attendees can respond.",
          ok: false,
          status: 403,
        } as const;
      }

      if (
        !meeting.scheduledAt
        || meeting.cancelledAt
        || meeting.endedAt
        || getMeetingLifecycleStatus(meeting) !== "upcoming"
      ) {
        return {
          error: "RSVP is closed for this meeting.",
          ok: false,
          status: 409,
        } as const;
      }

      const respondedAt = new Date();
      const updated = await transaction.meetingInvite.updateMany({
        data: {
          respondedAt,
          rsvpStatus,
        },
        where: {
          id: invite.id,
          status: "invited",
          meeting: {
            cancelledAt: null,
            endedAt: null,
            id: meeting.id,
            scheduledAt: {
              equals: meeting.scheduledAt,
              gt: respondedAt,
            },
          },
        },
      });

      if (updated.count === 0) {
        return {
          error: "RSVP is closed for this meeting.",
          ok: false,
          status: 409,
        } as const;
      }

      if (meeting.calendarEvent) {
        const sameOrganizationMembership = await transaction.membership.findFirst({
          select: { userId: true },
          where: {
            deactivatedAt: null,
            user: { deactivatedAt: null },
            organizationId: meeting.calendarEvent.organizationId,
            userId: user.id,
          },
        });
        const matchingByEmail = await transaction.calendarEventAttendee.findFirst({
          select: { id: true },
          where: {
            email: { equals: invite.email, mode: "insensitive" },
            eventId: meeting.calendarEvent.id,
          },
        });
        const matchingAttendee = matchingByEmail
          ?? (sameOrganizationMembership
            ? await transaction.calendarEventAttendee.findFirst({
                select: { id: true },
                where: {
                  eventId: meeting.calendarEvent.id,
                  userId: user.id,
                },
              })
            : null);
        const attendeeData = {
          respondedAt,
          rsvpStatus,
          ...(sameOrganizationMembership ? { userId: user.id } : {}),
        };

        if (matchingAttendee) {
          await transaction.calendarEventAttendee.update({
            data: attendeeData,
            where: { id: matchingAttendee.id },
          });
        } else {
          await transaction.calendarEventAttendee.upsert({
            create: {
              email: invite.email.trim().toLowerCase(),
              eventId: meeting.calendarEvent.id,
              optionality: invite.optionality,
              ...attendeeData,
            },
            update: attendeeData,
            where: {
              eventId_email: {
                email: invite.email.trim().toLowerCase(),
                eventId: meeting.calendarEvent.id,
              },
            },
          });
        }
      }

      return {
        ok: true,
        respondedAt: respondedAt.toISOString(),
        rsvpStatus,
        slug: meeting.slug,
      } as const;
    });

    if (!result.ok) {
      return jsonError(result.error, result.status);
    }

    revalidatePath("/");
    revalidatePath("/calendar");
    revalidatePath(`/m/${result.slug}`);
    revalidatePath("/meetings");

    return NextResponse.json(
      {
        respondedAt: result.respondedAt,
        rsvpStatus: result.rsvpStatus,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error("Meeting RSVP failed", error);
    return jsonError("Your response could not be saved.", 500);
  }
}
