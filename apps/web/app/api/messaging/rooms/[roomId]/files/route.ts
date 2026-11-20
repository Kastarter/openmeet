import { getCurrentUser } from "@/lib/auth";
import type { MessagingRoomFileType } from "@/lib/messaging/contracts";
import { MessagingError } from "@/lib/messaging/errors";
import {
  handleMessagingApi,
  integerQuery,
  messagingJson,
} from "@/lib/messaging/http";
import { listMessagingRoomFiles } from "@/lib/messaging/service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ roomId: string }>;
};

const ROOM_FILE_TYPES = new Set<MessagingRoomFileType>([
  "all",
  "audio",
  "document",
  "image",
  "video",
]);

function roomFileType(value: string | null): MessagingRoomFileType {
  const type = value ?? "all";
  if (!ROOM_FILE_TYPES.has(type as MessagingRoomFileType)) {
    throw new MessagingError(
      "type must be one of all, document, image, video, or audio.",
      400,
      "invalid_arguments",
    );
  }
  return type as MessagingRoomFileType;
}

export async function GET(request: Request, context: RouteContext) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return messagingJson(
      {
        error: "authentication_required",
        message: "Sign in to use team messaging.",
        ok: false,
      },
      { status: 401 },
    );
  }
  if (currentUser.sessionScope === "invite") {
    return messagingJson(
      {
        error: "full_session_required",
        message: "Full portal access is required.",
        ok: false,
      },
      { status: 403 },
    );
  }

  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const url = new URL(request.url);
    const count = integerQuery(url.searchParams.get("count"), 50, 1, 50);
    const offset = integerQuery(url.searchParams.get("offset"), 0, 0, 10_000);
    const type = roomFileType(url.searchParams.get("type"));
    const page = await listMessagingRoomFiles(user, roomId, { count, offset, type });
    return messagingJson({ data: page, ok: true });
  });
}
