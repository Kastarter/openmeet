import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { listMessagingStarredMessages } from "@/lib/messaging/service";

export const runtime = "nodejs";

export async function GET() {
  return handleMessagingApi(async (user) => {
    const starred = await listMessagingStarredMessages(user);
    return messagingJson({ data: starred, ok: true });
  });
}
