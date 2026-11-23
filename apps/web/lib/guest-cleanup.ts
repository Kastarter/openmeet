import "server-only";

import { GUEST_EMAIL_SUFFIX } from "@/lib/guest-identity";
import { prisma } from "@/lib/prisma";

/**
 * Link guests are meeting-scoped and never members of an organization. Guest
 * sessions minted before that rule added a Membership row; this removes them.
 * Idempotent, and run at every server start (instrumentation.ts), so rows an
 * older build adds during a rolling deploy are removed on the next start.
 * Admin rows are left alone and logged: removing the only admin of an
 * organization would lock it, so an operator must look at those.
 */
export async function removeGuestMemberships() {
  const guestEmail = { endsWith: GUEST_EMAIL_SUFFIX, mode: "insensitive" as const };
  const removed = await prisma.membership.deleteMany({
    where: { role: { not: "admin" }, user: { email: guestEmail } },
  });
  const admins = await prisma.membership.count({
    where: { role: "admin", user: { email: guestEmail } },
  });
  if (removed.count) console.info(`Removed ${removed.count} guest organization memberships.`);
  if (admins) console.warn(`${admins} guest identities are organization admins; review them in Admin.`);
  return { adminsKept: admins, removed: removed.count };
}
