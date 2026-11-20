import { getCurrentUser } from "@/lib/auth";
import {
  handleMessagingApi,
  integerQuery,
  messagingJson,
} from "@/lib/messaging/http";
import { MessagingError } from "@/lib/messaging/errors";
import { searchMessagingMessages } from "@/lib/messaging/service";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return messagingJson(
      {
        error: "authentication_required",
        message: "Sign in to use team messaging.",
        ok: false,
      },
      { status: 401 },
    );
  }
  if (user.sessionScope === "invite") {
    return messagingJson(
      {
        error: "full_portal_access_required",
        message: "Full portal access is required.",
        ok: false,
      },
      { status: 403 },
    );
  }

  return handleMessagingApi(async (user) => {
    const url = new URL(request.url);
    const query = url.searchParams.get("q")?.trim() ?? "";
    if (!query) throw new MessagingError("q is required.", 400, "invalid_arguments");
    const limit = integerQuery(url.searchParams.get("limit"), 20, 1, 50);
    const roomId = url.searchParams.has("roomId")
      ? (url.searchParams.get("roomId") ?? "")
      : undefined;
    const results = await searchMessagingMessages(user, query, limit, roomId);
    return messagingJson({ data: results, ok: true });
  });
}
