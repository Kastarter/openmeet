import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { getMessagingPersonProfile } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface UserRouteContext {
  params: Promise<{ userId: string }>;
}

export async function GET(_request: Request, context: UserRouteContext) {
  return handleMessagingApi(async (user) => {
    const { userId } = await context.params;
    const profile = await getMessagingPersonProfile(user, userId);
    return messagingJson({ data: { profile }, ok: true });
  });
}
