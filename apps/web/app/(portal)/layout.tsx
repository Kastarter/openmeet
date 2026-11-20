import type { ReactNode } from "react";
import { AppLayout } from "@/components/connect/app-layout";
import { requireCurrentUser } from "@/lib/auth";
import { getAdminOrganizationForUser } from "@/lib/org-admin/access";

export default async function AuthenticatedPortalLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const user = await requireCurrentUser();
  const adminMembership = await getAdminOrganizationForUser(user.id);

  return (
    <AppLayout isAdmin={Boolean(adminMembership)} user={user}>
      {children}
    </AppLayout>
  );
}
