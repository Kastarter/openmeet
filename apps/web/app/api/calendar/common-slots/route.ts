import { NextResponse } from "next/server";
import { suggestCommonSlots } from "@/lib/calendar/common-slots";
import {
  CALENDAR_NO_STORE_HEADERS,
  calendarErrorResponse,
  readCalendarJson,
  requireCalendarApiUser,
} from "@/lib/calendar/http";
import { parseCommonSlotSuggestionInput } from "@/lib/calendar/validation";
import {
  enforceRateLimit,
  rateLimitResponseHeaders,
  RATE_LIMIT_POLICIES,
} from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const user = await requireCalendarApiUser();
    const rateLimit = await enforceRateLimit({
      ...RATE_LIMIT_POLICIES.freeBusy,
      cost: 5,
      headers: request.headers,
      userId: user.id,
    });
    const input = parseCommonSlotSuggestionInput(
      await readCalendarJson(request),
    );
    const result = await suggestCommonSlots(user.id, user.organizationId, input);

    return NextResponse.json(result, {
      headers: {
        ...CALENDAR_NO_STORE_HEADERS,
        ...rateLimitResponseHeaders(rateLimit),
      },
    });
  } catch (error) {
    return calendarErrorResponse(error);
  }
}
