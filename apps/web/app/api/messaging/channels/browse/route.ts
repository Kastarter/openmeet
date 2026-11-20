import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { listPublicChannels } from "@/lib/messaging/service";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return handleMessagingApi(async (user) => {
    const query = new URL(request.url).searchParams.get("query") ?? "";
    const channels = await listPublicChannels(user, query);
    return messagingJson({ data: channels, ok: true });
  });
}
