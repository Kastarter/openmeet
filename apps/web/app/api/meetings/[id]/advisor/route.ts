import "server-only";

import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { getBrainProvider, type GroundingInput } from "@/lib/integrations";
import {
  asNonEmptyGrounding,
  BrainAdvisorInputError,
  createBrainAdvisorQuestion,
  createLiveCaptionGrounding,
  createPersistedTranscriptGrounding,
  readBrainAdvisorInput,
} from "@/lib/meeting-brain-advisor";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import {
  consumeRateLimit,
  rateLimitResponseHeaders,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
} from "@/lib/rate-limit";

export const runtime = "nodejs";

const ADVISOR_DEADLINE_MS = 15_000;
type AdvisorRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function advisorJson(data: unknown, init?: ResponseInit) {
  const headers = new Headers(init?.headers);
  headers.set("Cache-Control", "private, no-store");

  return NextResponse.json(data, {
    ...init,
    headers,
  });
}

async function meetingAccessResponse(meetingId: string) {
  const meeting = await prisma.meeting.findUnique({
    select: { id: true },
    where: { id: meetingId },
  });

  return advisorJson(
    { error: meeting ? "Forbidden" : "Meeting not found" },
    { status: meeting ? 403 : 404 },
  );
}

function deliveryStatus(reason: string) {
  switch (reason) {
    case "not-configured":
      return 503;
    case "provider-unavailable":
      return 502;
    case "deadline-exceeded":
      return 504;
    case "policy-blocked":
      return 409;
    case "cancelled":
    default:
      return 408;
  }
}

export async function POST(request: Request, context: AdvisorRouteContext) {
  const userPromise = getCurrentUser();
  const paramsPromise = context.params;
  const bodyPromise = request.json().then(
    (value) => ({ ok: true as const, value }),
    () => ({ ok: false as const }),
  );
  const [user, { id }, bodyResult] = await Promise.all([
    userPromise,
    paramsPromise,
    bodyPromise,
  ]);

  if (!user) {
    return advisorJson({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.sessionScope === "invite") {
    return advisorJson(
      { error: "A full portal session is required to use Brain." },
      { status: 403 },
    );
  }

  if (!bodyResult.ok) {
    return advisorJson({ error: "Invalid JSON body" }, { status: 400 });
  }

  let input;
  try {
    input = readBrainAdvisorInput(bodyResult.value);
  } catch (error) {
    if (error instanceof BrainAdvisorInputError) {
      return advisorJson(
        { code: error.code, error: error.message },
        { status: error.status },
      );
    }

    return advisorJson(
      { code: "invalid_advisor_request", error: "Advisor request is invalid." },
      { status: 400 },
    );
  }

  const meeting = await prisma.meeting.findFirst({
    select: {
      id: true,
      organizerId: true,
      transcript: {
        select: {
          digest: true,
          provider: true,
          revision: true,
          text: true,
          updatedAt: true,
        },
      },
    },
    where: visibleMeetingByIdWhere(user, id),
  });

  if (!meeting) {
    return meetingAccessResponse(id);
  }

  if (input.purpose === "invite" && meeting.organizerId !== user.id) {
    return advisorJson(
      { error: "Only the meeting organizer can request invitation advice." },
      { status: 403 },
    );
  }

  const membership = await prisma.membership.findFirst({
    orderBy: { createdAt: "asc" },
    select: { organizationId: true },
    where: { userId: user.id },
  });

  if (!membership) {
    return advisorJson(
      { error: "Meeting advisor access requires an organization membership." },
      { status: 403 },
    );
  }

  const rateLimit = await consumeRateLimit({
    ...RATE_LIMIT_POLICIES.advisor,
    headers: request.headers,
    userId: user.id,
  });
  if (!rateLimit.allowed) {
    return advisorJson(
      {
        code: "advisor_rate_limited",
        error: RATE_LIMIT_MESSAGES.advisor,
        resetAt: rateLimit.resetAt.toISOString(),
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
      {
        headers: rateLimitResponseHeaders(rateLimit),
        status: 429,
      },
    );
  }

  const observedAt = new Date();
  const grounding: GroundingInput[] = [
    ...createLiveCaptionGrounding(input.liveCaptionSegments, observedAt),
  ];
  const persistedTranscript = meeting.transcript
    ? createPersistedTranscriptGrounding(meeting.transcript, observedAt)
    : null;
  if (persistedTranscript) {
    grounding.unshift(persistedTranscript);
  }

  const nonEmptyGrounding = asNonEmptyGrounding(grounding);
  if (!nonEmptyGrounding) {
    return advisorJson(
      {
        reason: "policy-blocked",
        retryable: false,
        status: "not-delivered",
      },
      { status: 409 },
    );
  }

  const outcome = await getBrainProvider().advise({
    control: {
      abortSignal: request.signal,
      deadlineAt: new Date(Date.now() + ADVISOR_DEADLINE_MS),
    },
    grounding: nonEmptyGrounding,
    outputLanguage: user.preferredLanguage === "ar" ? "ar" : "en",
    questionOrTask: createBrainAdvisorQuestion(input),
    scope: {
      meetingId: meeting.id,
      organizationId: membership.organizationId,
    },
  });

  if (outcome.status === "delivered") {
    return advisorJson({
      advice: {
        groundingSourceCount: outcome.value.citations.length,
        text: outcome.value.text,
      },
      status: outcome.status,
    });
  }

  return advisorJson(
    {
      reason: outcome.reason,
      retryable: outcome.retryable,
      status: outcome.status,
    },
    { status: deliveryStatus(outcome.reason) },
  );
}
