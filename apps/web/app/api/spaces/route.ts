import { getCurrentUser } from "@/lib/auth";
import { visibleMeetingWhereForUser } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import { spaceError, spaceJson } from "@/lib/spaces/http";

export const runtime = "nodejs";

const LIST_LIMIT = 50;

/**
 * Spaces the signed-in person can open: those of meetings they organize or
 * were invited to (the same people who edit them), newest activity first,
 * with how many docs, sheets and files each holds. Spaces opened only through
 * a meeting link are not listed; the link still opens them.
 */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return spaceError("Unauthorized", 401);
  if (user.sessionScope !== "full" || user.guest) return spaceError("Full portal access is required.", 403);

  const spaces = await prisma.space.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      items: { orderBy: { updatedAt: "desc" }, select: { kind: true, updatedAt: true } },
      meeting: { select: { id: true, scheduledAt: true, slug: true, title: true } },
      updatedAt: true,
    },
    take: LIST_LIMIT,
    where: { meeting: visibleMeetingWhereForUser(user) },
  });

  return spaceJson({
    spaces: spaces
      .filter((space) => space.meeting)
      .map((space) => {
        const counts = { doc: 0, file: 0, sheet: 0 };
        for (const item of space.items) counts[item.kind] += 1;
        const lastItem = space.items[0]?.updatedAt;
        const updatedAt = lastItem && lastItem > space.updatedAt ? lastItem : space.updatedAt;
        return {
          counts,
          id: space.id,
          meeting: {
            id: space.meeting!.id,
            scheduledAt: space.meeting!.scheduledAt?.toISOString() ?? null,
            slug: space.meeting!.slug,
            title: space.meeting!.title,
          },
          updatedAt: updatedAt.toISOString(),
        };
      })
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt)),
  });
}
