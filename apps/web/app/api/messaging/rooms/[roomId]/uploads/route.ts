import {
  MESSAGING_UPLOAD_RATE_LIMIT,
} from "@/lib/messaging/files";
import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { readMessagingUploadRequest } from "@/lib/messaging/upload-request";
import { uploadMessagingFile } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface UploadRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function POST(request: Request, context: UploadRouteContext) {
  return handleMessagingApi(
    async (user) => {
      const { roomId } = await context.params;
      const message = await uploadMessagingFile(user, roomId, () => readMessagingUploadRequest(request));
      return messagingJson({ data: { message }, ok: true }, { status: 201 });
    },
    {
      rateLimit: {
        limit: MESSAGING_UPLOAD_RATE_LIMIT,
        scope: "messaging-upload",
      },
    },
  );
}
