import { revalidatePath } from "next/cache";

import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import {
  confirmAiProposalForActor,
  discardAiProposalForActor,
} from "@/lib/messaging/service";

export const runtime = "nodejs";
export const maxDuration = 60;

type AiProposalRouteContext = {
  params: Promise<{ id: string }>;
};

/** One tap to confirm. The stored payload executes; nothing else can. */
export async function POST(_request: Request, { params }: AiProposalRouteContext) {
  return handleMessagingApi(
    async (user) => {
      const { id } = await params;
      const result = await confirmAiProposalForActor(user, id);

      // A confirmed proposal can have created a meeting or a task, so the
      // surfaces that list them must not serve a stale cache.
      revalidatePath("/");
      revalidatePath("/calendar");
      revalidatePath("/meetings");
      revalidatePath("/todos");

      return messagingJson({ data: result, ok: true });
    },
    // Confirmations are outward-facing; budget them well below ordinary writes.
    { rateLimit: { limit: 20, scope: "messaging-ai-confirm", windowMs: 60_000 }, write: true },
  );
}

export async function DELETE(_request: Request, { params }: AiProposalRouteContext) {
  return handleMessagingApi(
    async (user) => {
      const { id } = await params;
      const proposal = await discardAiProposalForActor(user, id);
      return messagingJson({ data: { proposal }, ok: true });
    },
    { write: true },
  );
}
