import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  MeetingMessagingRoomNotFoundError,
  resolveMeetingMessagingRoom,
} from "@/lib/messaging/meeting-room";
import { MessagingError } from "@/lib/messaging/errors";

export const runtime = "nodejs";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

interface MeetingRoomRouteContext {
  params: Promise<{ id: string }>;
}

function messagingErrorResponse(error: MessagingError) {
  return NextResponse.json(
    { error: error.code, message: error.message, ok: false },
    { headers: NO_STORE_HEADERS, status: error.status },
  );
}

export async function POST(_request: Request, context: MeetingRoomRouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { headers: NO_STORE_HEADERS, status: 401 },
    );
  }

  // Meeting-scoped sessions (link guests, emailed-invite sessions) are checked
  // in resolveMeetingMessagingRoom: their own meeting only, while in the call.
  const { id } = await context.params;
  const meetingId = id.trim();
  if (!meetingId || meetingId.length > 200) {
    return NextResponse.json(
      { error: "Meeting not found." },
      { headers: NO_STORE_HEADERS, status: 404 },
    );
  }

  try {
    const { roomId, scoped, selfRcUserId } = await resolveMeetingMessagingRoom(user, meetingId);
    return NextResponse.json(
      { roomId, scoped: scoped === true, selfRcUserId },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    if (error instanceof MeetingMessagingRoomNotFoundError) {
      return NextResponse.json(
        { error: "Meeting not found." },
        { headers: NO_STORE_HEADERS, status: 404 },
      );
    }
    if (error instanceof MessagingError) {
      return messagingErrorResponse(error);
    }

    console.error("[meeting-messaging-room] room resolution failed", { meetingId, error });
    return NextResponse.json(
      {
        error: "messaging_server_error",
        message: "Meeting chat could not be opened right now.",
        ok: false,
      },
      { headers: NO_STORE_HEADERS, status: 500 },
    );
  }
}
