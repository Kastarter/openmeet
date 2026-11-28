import { openSpaceRequest, spaceError, spaceJson } from "@/lib/spaces/http";
import { restoreSnapshotVersion, SpaceReviewError } from "@/lib/spaces/review";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string; itemId: string; versionId: string }>;
}

/** Restores a version kept before a review (editors only); the current content is kept as a version first. */
export async function POST(request: Request, { params }: RouteContext) {
  const { id, itemId, versionId } = await params;
  const context = await openSpaceRequest(request, id, { edit: true });
  if (context instanceof Response) return context;
  if (context.user.guest) return spaceError("Guests can view and comment, but not edit.", 403);
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(versionId)) return spaceError("Version not found", 404);
  try {
    return spaceJson(
      await restoreSnapshotVersion({ itemId, spaceId: context.spaceId, user: { id: context.user.id, name: context.user.name }, versionId }),
    );
  } catch (error) {
    if (error instanceof SpaceReviewError) return spaceError(error.message, error.status);
    console.error("Space version restore failed", { error, itemId, versionId });
    return spaceError("Could not restore that version. Try again.", 502);
  }
}
