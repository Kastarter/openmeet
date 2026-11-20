import "server-only";

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { CalendarError } from "@/lib/calendar/errors";
import {
  rateLimitResponseHeaders,
  RateLimitExceededError,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
} from "@/lib/rate-limit";

export const CALENDAR_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
} as const;

export async function requireCalendarApiUser() {
  const user = await getCurrentUser();

  if (!user) {
    throw new CalendarError("Unauthorized", 401, "unauthorized");
  }

  if (user.sessionScope === "invite") {
    throw new CalendarError(
      "Full portal access is required.",
      403,
      "full_session_required",
    );
  }

  return user;
}

export function calendarErrorResponse(error: unknown) {
  if (error instanceof CalendarError) {
    return NextResponse.json(
      { code: error.code, error: error.message },
      { headers: CALENDAR_NO_STORE_HEADERS, status: error.status },
    );
  }

  if (error instanceof RateLimitExceededError) {
    let message: string = RATE_LIMIT_MESSAGES.meetingCreation;

    if (error.result.scope === RATE_LIMIT_POLICIES.invites.scope) {
      message = RATE_LIMIT_MESSAGES.invites;
    } else if (error.result.scope === RATE_LIMIT_POLICIES.freeBusy.scope) {
      message = RATE_LIMIT_MESSAGES.freeBusy;
    } else if (error.result.scope === RATE_LIMIT_POLICIES.meetingUpdates.scope) {
      message = RATE_LIMIT_MESSAGES.meetingUpdates;
    }

    return NextResponse.json(
      { code: "rate_limited", error: message },
      {
        headers: {
          ...CALENDAR_NO_STORE_HEADERS,
          ...rateLimitResponseHeaders(error.result),
        },
        status: 429,
      },
    );
  }

  console.error("Calendar request failed", error);
  return NextResponse.json(
    { code: "calendar_internal_error", error: "Calendar request failed." },
    { headers: CALENDAR_NO_STORE_HEADERS, status: 500 },
  );
}

export async function readCalendarJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new CalendarError("Request body must be valid JSON.", 400, "invalid_json");
  }
}
