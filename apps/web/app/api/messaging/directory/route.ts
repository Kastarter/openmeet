import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { listMessagingDirectory } from "@/lib/messaging/service";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return handleMessagingApi(async (user) => {
    const query = new URL(request.url).searchParams.get("q")?.slice(0, 80) ?? "";
    const people = await listMessagingDirectory(user, query);
    return messagingJson({ data: { people }, ok: true });
  });
}
