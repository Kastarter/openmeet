import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  deleteCalendarEvent,
  updateCalendarEvent,
} from "@/lib/calendar/events";
import { calendarBadRequest } from "@/lib/calendar/errors";
import {
  CALENDAR_NO_STORE_HEADERS,
  calendarErrorResponse,
  readCalendarJson,
  requireCalendarApiUser,
} from "@/lib/calendar/http";
import {
  parseCalendarMutationTarget,
  parseUpdateCalendarEventInput,
} from "@/lib/calendar/validation";
import {
  MeetingUpdateCancelledError,
  MeetingUpdateConflictError,
} from "@/lib/meeting-update";

export const runtime = "nodejs";

type CalendarEventRouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: Request,
  { params }: CalendarEventRouteContext,
) {
  try {
    const user = await requireCalendarApiUser();
    const { id } = await params;
    const input = parseUpdateCalendarEventInput(await readCalendarJson(request));
    const result = await updateCalendarEvent(user.id, id, input, user.organizationId);

    revalidatePath("/");
    revalidatePath("/calendar");
    revalidatePath("/meetings");

    return NextResponse.json(
      { event: result },
      { headers: CALENDAR_NO_STORE_HEADERS },
    );
  } catch (error) {
    if (error instanceof MeetingUpdateConflictError) {
      return NextResponse.json(
        {
          currentVersion: error.currentVersion,
          error: "This meeting changed since you opened it. Refresh and try again.",
        },
        { headers: CALENDAR_NO_STORE_HEADERS, status: 409 },
      );
    }
    if (error instanceof MeetingUpdateCancelledError) {
      return NextResponse.json(
        { error: "Cancelled meetings cannot be edited." },
        { headers: CALENDAR_NO_STORE_HEADERS, status: 409 },
      );
    }
    return calendarErrorResponse(error);
  }
}

export async function DELETE(
  request: Request,
  { params }: CalendarEventRouteContext,
) {
  try {
    const user = await requireCalendarApiUser();
    const { id } = await params;
    const searchParams = new URL(request.url).searchParams;
    // Accept the target from query params or a JSON body (same shape as
    // PATCH). A body-supplied occurrence scope must never silently fall
    // back to deleting the entire series.
    let scopeValue: unknown = searchParams.get("scope");
    let instanceValue: unknown = searchParams.get("recurrenceInstanceDate");
    if (scopeValue == null && instanceValue == null) {
      const rawBody = await request.text();
      if (rawBody.trim()) {
        let parsedBody: unknown;
        try {
          parsedBody = JSON.parse(rawBody);
        } catch {
          throw calendarBadRequest("Request body must be valid JSON.");
        }
        if (parsedBody && typeof parsedBody === "object") {
          scopeValue = (parsedBody as { scope?: unknown }).scope ?? null;
          instanceValue =
            (parsedBody as { recurrenceInstanceDate?: unknown })
              .recurrenceInstanceDate ?? null;
        }
      }
    }
    const target = parseCalendarMutationTarget(scopeValue, instanceValue);
    const result = await deleteCalendarEvent(user.id, id, target, user.organizationId);

    revalidatePath("/");
    revalidatePath("/calendar");
    revalidatePath("/meetings");

    return NextResponse.json(
      { event: result },
      { headers: CALENDAR_NO_STORE_HEADERS },
    );
  } catch (error) {
    return calendarErrorResponse(error);
  }
}
