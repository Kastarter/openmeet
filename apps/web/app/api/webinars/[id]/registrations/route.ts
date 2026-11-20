import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  enforceRateLimit,
  rateLimitResponseHeaders,
  RateLimitExceededError,
} from "@/lib/rate-limit";
import {
  isWebinarClosed,
  normalizedMeetingId,
  resolveWebinarAccess,
  serializeWebinarRegistration,
  WEBINAR_RATE_LIMIT_MESSAGES,
  WEBINAR_RATE_LIMIT_POLICIES,
  WEBINAR_REGISTRATION_PAGE_SIZE,
  webinarError,
  webinarJson,
} from "../../access";

export const runtime = "nodejs";

type WebinarRegistrationsRouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * The registrant roster is host-only: it is a list of real people's email
 * addresses, so an attendee may confirm their own registration but never read
 * everyone else's.
 */
export async function GET(
  _request: Request,
  { params }: WebinarRegistrationsRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return webinarError("Unauthorized", 401);
  }

  const meetingId = normalizedMeetingId((await params).id);
  if (!meetingId) {
    return webinarError("Webinar not found", 404);
  }

  const access = await resolveWebinarAccess(meetingId, user);
  if (!access) {
    return webinarError("Webinar not found", 404);
  }

  if (!access.isHost) {
    return webinarError(
      "Only the webinar host can view the registrant list.",
      403,
    );
  }

  const registrations = await prisma.webinarRegistration.findMany({
    orderBy: { registeredAt: "asc" },
    select: {
      attended: true,
      email: true,
      id: true,
      name: true,
      registeredAt: true,
    },
    take: WEBINAR_REGISTRATION_PAGE_SIZE,
    where: { meetingId: access.meeting.id },
  });

  return webinarJson({
    registrations: registrations.map(serializeWebinarRegistration),
  });
}

export async function POST(
  _request: Request,
  { params }: WebinarRegistrationsRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return webinarError("Unauthorized", 401);
  }

  const meetingId = normalizedMeetingId((await params).id);
  if (!meetingId) {
    return webinarError("Webinar not found", 404);
  }

  const access = await resolveWebinarAccess(meetingId, user);
  if (!access) {
    return webinarError("Webinar not found", 404);
  }

  if (isWebinarClosed(access)) {
    return webinarError("Registration for this webinar is closed.", 409);
  }

  try {
    await enforceRateLimit({
      ...WEBINAR_RATE_LIMIT_POLICIES.registrations,
      userId: user.id,
    });
  } catch (error) {
    if (error instanceof RateLimitExceededError) {
      return webinarError(
        WEBINAR_RATE_LIMIT_MESSAGES.registrations,
        429,
        rateLimitResponseHeaders(error.result),
      );
    }

    throw error;
  }

  // Identity is taken from the session, never from the request body: accepting a
  // client-supplied email would let anyone register (and later be marked as
  // attending) on behalf of a colleague.
  const email = user.email.trim().toLowerCase();
  const registration = await prisma.webinarRegistration.upsert({
    create: {
      email,
      meetingId: access.meeting.id,
      name: user.name,
    },
    select: {
      attended: true,
      email: true,
      id: true,
      name: true,
      registeredAt: true,
    },
    update: { name: user.name },
    where: {
      meetingId_email: { email, meetingId: access.meeting.id },
    },
  });

  return webinarJson(
    { registration: serializeWebinarRegistration(registration) },
    201,
  );
}
