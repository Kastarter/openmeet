import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SpaceShell } from "@/components/spaces/space-shell";
import { getCurrentUser, requireCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resolveSpaceAccess } from "@/lib/spaces/access";

interface SpacePageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ item?: string | string[]; thread?: string | string[] }>;
}

async function findMeeting(slug: string) {
  return prisma.meeting.findUnique({ select: { id: true, slug: true, title: true }, where: { slug } });
}

export async function generateMetadata({ params }: SpacePageProps): Promise<Metadata> {
  const { slug } = await params;
  const user = await getCurrentUser();
  if (!user) return { title: "Space" };
  const meeting = await findMeeting(slug);
  const access = meeting ? await resolveSpaceAccess(user, meeting.id, meeting.slug) : null;
  return { title: access ? `${access.meeting.title} · Space` : "Space" };
}

function first(value: string | string[] | undefined) {
  const text = Array.isArray(value) ? value[0] : value;
  return text && /^[A-Za-z0-9_-]{1,64}$/.test(text) ? text : null;
}

export default async function SpacePage({ params, searchParams }: SpacePageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const user = await requireCurrentUser({ allowInviteScopeForSlug: slug });
  const meeting = await findMeeting(slug);
  if (!meeting) notFound();
  const access = await resolveSpaceAccess(user, meeting.id, meeting.slug);
  if (!access) notFound();

  return (
    <SpaceShell
      initialItemId={first(query.item)}
      initialThreadId={first(query.thread)}
      meetingId={meeting.id}
      meetingTitle={meeting.title}
      slug={meeting.slug}
    />
  );
}
