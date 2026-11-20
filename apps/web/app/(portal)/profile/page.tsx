import type { Metadata } from "next";
import { ProfilePageShell } from "@/components/profile-page-shell";
import { requireCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Profile",
};

export default async function ProfilePage() {
  const user = await requireCurrentUser();
  const profile = await prisma.user.findUnique({
    select: {
      createdAt: true,
      department: true,
      email: true,
      image: true,
      jobTitle: true,
      managerName: true,
      name: true,
      timeZone: true,
    },
    where: { id: user.id },
  });

  return (
    <ProfilePageShell
      profile={{
        // `User.image` already holds the authenticated avatar route path.
        avatarUrl: profile?.image ?? user.image,
        createdAt: profile?.createdAt?.toISOString() ?? null,
        department: profile?.department ?? null,
        email: profile?.email ?? user.email,
        jobTitle: profile?.jobTitle ?? null,
        managerName: profile?.managerName ?? null,
        name: profile?.name ?? user.name,
        timeZone: profile?.timeZone ?? null,
      }}
    />
  );
}
