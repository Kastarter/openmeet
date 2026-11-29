import type { ReactNode } from "react";
import { AppLayout } from "@/components/connect/app-layout";
import { requireCurrentUser } from "@/lib/auth";
import { TimeZoneSync } from "@/components/time-zone-sync";
import { getAdminOrganizationForUser } from "@/lib/org-admin/access";
import { getUserTimeZone } from "@/lib/user-time-zone";

export default async function AuthenticatedPortalLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const user = await requireCurrentUser();
  const [adminMembership, timeZone] = await Promise.all([
    getAdminOrganizationForUser(user.id),
    getUserTimeZone(user.id),
  ]);

  return (
    <AppLayout isAdmin={Boolean(adminMembership)} user={user}>
      <TimeZoneSync missing={!timeZone} />
      {children}
    </AppLayout>
  );
}
