import type { ReactNode } from "react";
import { AppLayout } from "@/components/connect/app-layout";
import { requireCurrentUser } from "@/lib/auth";
import { TimeZoneSync } from "@/components/time-zone-sync";
import { getAdminOrganizationForUser } from "@/lib/org-admin/access";
import { prisma } from "@/lib/prisma";

export default async function AuthenticatedPortalLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const user = await requireCurrentUser();
  const [adminMembership, profile] = await Promise.all([
    getAdminOrganizationForUser(user.id),
    prisma.user.findUnique({ select: { timeZone: true }, where: { id: user.id } }),
  ]);

  return (
    <AppLayout isAdmin={Boolean(adminMembership)} user={user}>
      <TimeZoneSync missing={!profile?.timeZone} />
      {children}
    </AppLayout>
  );
}
