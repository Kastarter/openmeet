import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { listMessagingMentionSuggestions } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface RoomRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function GET(request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const query = new URL(request.url).searchParams.get("q")?.slice(0, 80) ?? "";
    const data = await listMessagingMentionSuggestions(user, roomId, query);
    return messagingJson({ data, ok: true });
  });
}
