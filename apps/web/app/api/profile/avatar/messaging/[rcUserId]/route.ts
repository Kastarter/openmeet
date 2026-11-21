import { getCurrentUser } from "@/lib/auth";
import { agentAvatar } from "@/lib/agents/service";
import {
  decodeAvatarDataUri,
  findVisibleAvatarByMessagingId,
} from "@/lib/profile/avatar";

export const runtime = "nodejs";

type AvatarRouteContext = { params: Promise<{ rcUserId: string }> };

export async function GET(_request: Request, { params }: AvatarRouteContext) {
  const viewer = await getCurrentUser();
  if (!viewer || viewer.sessionScope === "invite") return new Response(null, { status: 404 });
  const { rcUserId } = await params;
  const target = await findVisibleAvatarByMessagingId(viewer.id, rcUserId.trim());
  // Agent bot users have no portal account; their avatar lives on the agent.
  const avatar = decodeAvatarDataUri(
    target?.avatarDataUri ??
      (target ? null : await agentAvatar(viewer, rcUserId.trim().slice(0, 200)).catch(() => null)),
  );
  // 204, not 404: "this colleague has not uploaded an avatar" is a normal
  // state, not a failure. A 404 makes every avatar-less user log a console
  // error on each render while the UI is already correct (Avatar falls back to
  // initials either way). Unauthorized/unknown viewers still get 404 above.
  if (!avatar) return new Response(null, { status: 204 });

  return new Response(avatar.bytes, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Length": String(avatar.bytes.length),
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Type": avatar.contentType,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
