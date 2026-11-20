import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { updateCalendarEventRsvp } from "@/lib/calendar/events";
import {
  CALENDAR_NO_STORE_HEADERS,
  calendarErrorResponse,
  readCalendarJson,
  requireCalendarApiUser,
} from "@/lib/calendar/http";
import { parseCalendarRsvpStatus } from "@/lib/calendar/validation";

export const runtime = "nodejs";

type CalendarEventRsvpRouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: Request,
  { params }: CalendarEventRsvpRouteContext,
) {
  try {
    const user = await requireCalendarApiUser();
    const { id } = await params;
    const rsvpStatus = parseCalendarRsvpStatus(await readCalendarJson(request));
    const result = await updateCalendarEventRsvp(
      { email: user.email, id: user.id },
      id,
      rsvpStatus,
    );

    revalidatePath("/");
    revalidatePath("/calendar");
    revalidatePath("/meetings");
    if (result.meetingSlug) {
      revalidatePath(`/m/${result.meetingSlug}`);
    }

    return NextResponse.json(
      { event: result },
      { headers: CALENDAR_NO_STORE_HEADERS },
    );
  } catch (error) {
    return calendarErrorResponse(error);
  }
}
