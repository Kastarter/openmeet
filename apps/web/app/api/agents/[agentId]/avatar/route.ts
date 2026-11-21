import { getCurrentUser } from "@/lib/auth";
import { agentAvatar } from "@/lib/agents/service";
import { decodeAvatarDataUri } from "@/lib/profile/avatar";

export const runtime = "nodejs";

/** Agent avatar by agent id or bot Rocket.Chat user id. 204 when there is none. */
export async function GET(_request: Request, context: { params: Promise<{ agentId: string }> }) {
  const viewer = await getCurrentUser();
  if (!viewer || viewer.sessionScope === "invite") return new Response(null, { status: 404 });
  const { agentId } = await context.params;
  const avatar = decodeAvatarDataUri(await agentAvatar(viewer, agentId.trim().slice(0, 200)).catch(() => null));
  if (!avatar) return new Response(null, { status: 204 });
  return new Response(avatar.bytes, {
    headers: {
      "Cache-Control": "private, max-age=60",
      "Content-Length": String(avatar.bytes.length),
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Type": avatar.contentType,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
