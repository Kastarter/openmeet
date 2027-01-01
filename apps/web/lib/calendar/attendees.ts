import "server-only";

import type { Prisma } from "@/generated/prisma/client";

export interface ResolvedCalendarAttendee {
  email: string;
  name: string | null;
  userId: string | null;
}

export async function resolveCalendarAttendees(
  transaction: Prisma.TransactionClient,
  organizationId: string,
  emails: string[],
): Promise<ResolvedCalendarAttendee[]> {
  const normalizedEmails = Array.from(
    new Set(emails.map((email) => email.trim().toLowerCase()).filter(Boolean)),
  );
  const users = normalizedEmails.length > 0
    ? await transaction.user.findMany({
        select: { email: true, id: true, name: true },
        where: {
          email: { in: normalizedEmails },
          deactivatedAt: null,
          memberships: { some: { deactivatedAt: null, organizationId } },
        },
      })
    : [];
  const userByEmail = new Map(
    users.map((user) => [user.email.trim().toLowerCase(), user]),
  );

  return normalizedEmails.map((email) => {
    const user = userByEmail.get(email);

    return {
      email,
      name: user?.name ?? null,
      userId: user?.id ?? null,
    };
  });
}
