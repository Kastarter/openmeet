import "server-only";

import { getPublicOrigin } from "mcp-handler";
import { after } from "next/server";
import type { MessagingIdentityUser } from "@/lib/messaging/identity";
import type { RocketChatMessage } from "@/lib/messaging/rocketchat";

/**
 * Schedules agent triggers after the response is sent, so a person's message
 * never waits on an agent. Failures are logged and never surface to the sender.
 */
export function scheduleAgentTriggers(
  request: Request,
  user: MessagingIdentityUser,
  roomId: string,
  message: RocketChatMessage,
) {
  const apiOrigin = getPublicOrigin(request);
  after(async () => {
    try {
      const { dispatchAgentTriggers } = await import("@/lib/agents/triggers");
      await dispatchAgentTriggers({
        apiOrigin,
        message,
        roomId,
        user: { email: user.email, id: user.id, name: user.name },
      });
    } catch (error) {
      console.error("Agent trigger failed", error);
    }
  });
}
