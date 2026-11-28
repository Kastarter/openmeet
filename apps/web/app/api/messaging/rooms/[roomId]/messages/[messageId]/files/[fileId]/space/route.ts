import { MessagingError } from "@/lib/messaging/errors";
import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { downloadMessagingFile } from "@/lib/messaging/service";
import { importChatFileToSpace } from "@/lib/spaces/chat-files";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ fileId: string; messageId: string; roomId: string }>;
}

/**
 * "Open in Space" on a file in a meeting's chat: copies the file into the
 * meeting's files (once) and puts it on the Space. Membership of the room is
 * rechecked by the download; the Space needs the edit role.
 */
export async function POST(_request: Request, context: RouteContext) {
  return handleMessagingApi(
    async (user) => {
      const { fileId, messageId, roomId } = await context.params;
      const result = await importChatFileToSpace(user, {
        download: () => downloadMessagingFile(user, roomId, messageId, fileId),
        fileId,
        roomId,
      });
      if (!result.ok) throw new MessagingError(result.message, result.status, "space_unavailable");
      return messagingJson({ data: { href: result.href }, ok: true });
    },
    { write: true },
  );
}
