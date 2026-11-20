import { getCurrentUser } from "@/lib/auth";
import { decodeAvatarDataUri, findVisibleAvatarByUserId } from "@/lib/profile/avatar";

export const runtime = "nodejs";

type AvatarRouteContext = { params: Promise<{ userId: string }> };

export async function GET(_request: Request, { params }: AvatarRouteContext) {
  const viewer = await getCurrentUser();
  if (!viewer || viewer.sessionScope === "invite") return new Response(null, { status: 404 });
  const { userId } = await params;
  const target = await findVisibleAvatarByUserId(viewer.id, userId.trim());
  const avatar = decodeAvatarDataUri(target?.avatarDataUri);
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
