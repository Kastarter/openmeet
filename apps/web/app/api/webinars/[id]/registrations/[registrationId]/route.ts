import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  normalizedMeetingId,
  normalizedRecordId,
  resolveWebinarAccess,
  serializeWebinarRegistration,
  webinarError,
  webinarJson,
} from "../../../access";

export const runtime = "nodejs";

type WebinarRegistrationRouteContext = {
  params: Promise<{ id: string; registrationId: string }>;
};

/**
 * Attendance marking has two legitimate callers, so it has two rules:
 *
 * - a host may set attendance for any registrant in their webinar;
 * - a registrant may confirm their OWN attendance (and only to `true`), which is
 *   what the live console does when an attendee actually reaches the live stage.
 *
 * Nobody may mark somebody else attended, and nobody may un-attend somebody else.
 */
export async function PATCH(
  request: Request,
  context: WebinarRegistrationRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return webinarError("Unauthorized", 401);
  }

  const { id, registrationId: rawRegistrationId } = await context.params;
  const meetingId = normalizedMeetingId(id);
  const registrationId = normalizedRecordId(rawRegistrationId);

  if (!meetingId || !registrationId) {
    return webinarError("Registration not found", 404);
  }

  const access = await resolveWebinarAccess(meetingId, user);
  if (!access) {
    return webinarError("Webinar not found", 404);
  }

  const body = (await request.json().catch(() => null)) as
    | { attended?: unknown }
    | null;

  if (typeof body?.attended !== "boolean") {
    return webinarError("attended must be a boolean.", 400);
  }

  const registration = await prisma.webinarRegistration.findFirst({
    select: { email: true, id: true },
    where: { id: registrationId, meetingId: access.meeting.id },
  });

  if (!registration) {
    return webinarError("Registration not found", 404);
  }

  if (!access.isHost) {
    const isOwnRegistration =
      registration.email.trim().toLowerCase() === user.email.trim().toLowerCase();

    if (!isOwnRegistration || body.attended !== true) {
      return webinarError(
        "Only the webinar host can change attendance for other registrants.",
        403,
      );
    }
  }

  const updated = await prisma.webinarRegistration.update({
    data: { attended: body.attended },
    select: {
      attended: true,
      email: true,
      id: true,
      name: true,
      registeredAt: true,
    },
    where: { id: registration.id },
  });

  return webinarJson({
    registration: serializeWebinarRegistration(updated),
  });
}
