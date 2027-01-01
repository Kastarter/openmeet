import "server-only";

import { resolveAgentOrigin } from "@/lib/agent-gateway/urls";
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
  // Webhook events tell the receiver where to send its client secret, so the
  // origin is BETTER_AUTH_URL unless the request came in on a trusted origin
  // (or loopback in development). A forged X-Forwarded-Host cannot change it.
  const apiOrigin = new URL(resolveAgentOrigin(request.headers)).origin;
  after(async () => {
    try {
      const { dispatchAgentTriggers } = await import("@/lib/agents/triggers");
      await dispatchAgentTriggers({
        apiOrigin,
        message,
        roomId,
        user: { email: user.email, id: user.id, name: user.name, organizationId: user.organizationId },
      });
    } catch (error) {
      console.error("Agent trigger failed", error);
    }
  });
}
