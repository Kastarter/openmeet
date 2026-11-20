import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { MessagingError } from "@/lib/messaging/errors";
import { listAiConversationCards } from "@/lib/messaging/service";

export const runtime = "nodejs";

/**
 * Proposal and draft cards for one thread. The chat surface fetches these
 * alongside history and anchors each card to its message, so cards survive a
 * reload instead of living in component state.
 */
export async function GET(request: Request) {
  return handleMessagingApi(async (user) => {
    const conversationId = new URL(request.url).searchParams
      .get("conversationId")
      ?.trim();
    if (!conversationId || conversationId.length > 200) {
      throw new MessagingError(
        "conversationId is required.",
        400,
        "invalid_arguments",
      );
    }
    return messagingJson({
      data: await listAiConversationCards(user, conversationId),
      ok: true,
    });
  });
}
