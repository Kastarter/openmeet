import { ArrowRightLeft, UserRound } from "lucide-react";
import type { CurrentUser } from "@/lib/auth";
import { isMultiTenant } from "@/lib/identity-config";
import { prisma } from "@/lib/prisma";
import { guestFunnelQuery } from "./guest/guest-links";
import { JoinShell } from "./join-shell";
import { JoinStateCard } from "./join-state-card";
import { normalizeJoinReference } from "./meeting-lookup";
import { OtherTeamActions } from "./other-team-actions";

/**
 * Only after a normal scoped lookup misses. A valid public link can identify
 * the room, but the team name and id are returned only for active members.
 */
export async function otherTeamPrompt(
  user: CurrentUser | null,
  reference: string,
  invite?: string | null,
) {
  if (!isMultiTenant() || user?.sessionScope !== "full") return null;
  const normalized = normalizeJoinReference(reference);
  if (!normalized) return null;
  const room = await prisma.meeting.findFirst({
    select: {
      organization: {
        select: {
          memberships: {
            select: { organization: { select: { id: true, name: true } } },
            where: { deactivatedAt: null, userId: user.id, user: { deactivatedAt: null } },
          },
        },
      },
      slug: true,
    },
    where: {
      cancelledAt: null,
      organizationId: { not: user.organizationId },
      OR: [{ slug: normalized }, { shortLinkId: normalized }],
    },
  });
  if (!room) return null;
  const team = room.organization.memberships[0]?.organization;
  const query = guestFunnelQuery({ meeting: room.slug, invite });
  return (
    <JoinShell>
      <JoinStateCard
        actions={
          <OtherTeamActions
            activeId={user.organizationId}
            destination={team ? `/join${query}` : `/join/guest${query}`}
            teamId={team?.id}
          />
        }
        description={team
          ? `This meeting belongs to ${team.name}. Switching teams reloads your open tabs and leaves any current call.`
          : "Sign out of OpenMeet to join as a guest. To stay signed in, open the link in a private window."}
        icon={team
          ? <ArrowRightLeft aria-hidden="true" className="size-6" />
          : <UserRound aria-hidden="true" className="size-6" />}
        title={team ? "Switch teams to join" : "This meeting is outside your teams"}
        tone="primary"
      />
    </JoinShell>
  );
}
