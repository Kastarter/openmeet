import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  createCalendarEvent,
  listCalendarEvents,
} from "@/lib/calendar/events";
import {
  CALENDAR_NO_STORE_HEADERS,
  calendarErrorResponse,
  readCalendarJson,
  requireCalendarApiUser,
} from "@/lib/calendar/http";
import {
  parseCalendarWindow,
  parseCreateCalendarEventInput,
} from "@/lib/calendar/validation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const user = await requireCalendarApiUser();
    const searchParams = new URL(request.url).searchParams;
    const window = parseCalendarWindow(
      searchParams.get("start"),
      searchParams.get("end"),
    );
    const events = await listCalendarEvents(
      { email: user.email.toLowerCase(), id: user.id, organizationId: user.organizationId },
      window,
    );

    return NextResponse.json(
      { events },
      { headers: CALENDAR_NO_STORE_HEADERS },
    );
  } catch (error) {
    return calendarErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireCalendarApiUser();
    const input = parseCreateCalendarEventInput(await readCalendarJson(request));
    const result = await createCalendarEvent(
      {
        defaultNotesTemplate: user.defaultNotesTemplate,
        email: user.email.toLowerCase(),
        id: user.id,
        organizationId: user.organizationId,
      },
      input,
    );

    revalidatePath("/");
    revalidatePath("/calendar");
    revalidatePath("/meetings");

    return NextResponse.json(
      { event: result },
      { headers: CALENDAR_NO_STORE_HEADERS, status: 201 },
    );
  } catch (error) {
    return calendarErrorResponse(error);
  }
}
