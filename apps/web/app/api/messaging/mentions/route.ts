import {
  handleMessagingApi,
  integerQuery,
  messagingJson,
} from "@/lib/messaging/http";
import { listMentionHistory } from "@/lib/messaging/service";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return handleMessagingApi(async (user) => {
    const url = new URL(request.url);
    const limit = integerQuery(url.searchParams.get("limit"), 50, 1, 100);
    const offset = integerQuery(url.searchParams.get("offset"), 0, 0, 10_000);
    const result = await listMentionHistory(user, { limit, offset });
    return messagingJson({ data: result, ok: true });
  });
}
