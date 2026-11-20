import {
  MeetingMessagingRoomNotFoundError,
  resolveMeetingMessagingRoom,
} from "@/lib/messaging/meeting-room";
import { MessagingError } from "@/lib/messaging/errors";
import { MESSAGING_UPLOAD_RATE_LIMIT } from "@/lib/messaging/files";
import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { uploadMessagingFile } from "@/lib/messaging/service";
import { readMessagingUploadRequest } from "@/lib/messaging/upload-request";

export const runtime = "nodejs";

interface MeetingUploadRouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: MeetingUploadRouteContext) {
  return handleMessagingApi(
    async (user) => {
      const { id } = await context.params;
      const meetingId = id.trim();
      if (!meetingId || meetingId.length > 200) {
        throw new MessagingError("Meeting not found.", 404, "meeting_not_found");
      }

      let roomId: string;
      try {
        ({ roomId } = await resolveMeetingMessagingRoom(user, meetingId));
      } catch (error) {
        if (error instanceof MeetingMessagingRoomNotFoundError) {
          throw new MessagingError("Meeting not found.", 404, "meeting_not_found", {
            cause: error,
          });
        }
        throw error;
      }

      const message = await uploadMessagingFile(
        user,
        roomId,
        () => readMessagingUploadRequest(request),
      );
      return messagingJson({ data: { message }, ok: true }, { status: 201 });
    },
    {
      rateLimit: {
        limit: MESSAGING_UPLOAD_RATE_LIMIT,
        scope: "meeting-messaging-upload",
      },
    },
  );
}
