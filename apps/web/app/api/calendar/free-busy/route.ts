import { NextResponse } from "next/server";
import { getFreeBusy } from "@/lib/calendar/free-busy";
import {
  CALENDAR_NO_STORE_HEADERS,
  calendarErrorResponse,
  requireCalendarApiUser,
} from "@/lib/calendar/http";
import { parseCalendarWindow } from "@/lib/calendar/validation";
import {
  enforceRateLimit,
  rateLimitResponseHeaders,
  RATE_LIMIT_POLICIES,
} from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const user = await requireCalendarApiUser();
    const rateLimit = await enforceRateLimit({
      ...RATE_LIMIT_POLICIES.freeBusy,
      headers: request.headers,
      userId: user.id,
    });
    const searchParams = new URL(request.url).searchParams;
    const window = parseCalendarWindow(
      searchParams.get("start"),
      searchParams.get("end"),
    );
    const userIds = [
      ...searchParams.getAll("userId"),
      ...(searchParams.get("userIds")?.split(",") ?? []),
    ];
    const users = await getFreeBusy(userIds, {
      ...window,
      excludeMeetingId: searchParams.get("excludeMeetingId") ?? undefined,
      organizationId: user.organizationId,
      viewerUserId: user.id,
    });

    return NextResponse.json(
      {
        end: window.end.toISOString(),
        start: window.start.toISOString(),
        users,
      },
      {
        headers: {
          ...CALENDAR_NO_STORE_HEADERS,
          ...rateLimitResponseHeaders(rateLimit),
        },
      },
    );
  } catch (error) {
    return calendarErrorResponse(error);
  }
}
