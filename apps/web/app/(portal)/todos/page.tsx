import type { Metadata } from "next";
import { TodosShell } from "@/components/action-items-workspace";
import { requireCurrentUser } from "@/lib/auth";
import {
  getOpenActionItemCountForUser,
  getVisibleActionItemsForUser,
} from "@/lib/action-items";
import { visibleMeetingWhereForUser } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Todos",
};

export default async function TodosPage() {
  const user = await requireCurrentUser();
  const [actionItems, openCount, meetings] = await Promise.all([
    getVisibleActionItemsForUser(user),
    getOpenActionItemCountForUser(user),
    prisma.meeting.findMany({
      orderBy: [
        { scheduledAt: "desc" },
        { createdAt: "desc" },
      ],
      select: {
        createdAt: true,
        id: true,
        scheduledAt: true,
        slug: true,
        title: true,
      },
      where: visibleMeetingWhereForUser(user),
    }),
  ]);

  return (
    <TodosShell
      actionItems={actionItems}
      meetings={meetings.map((meeting) => ({
        createdAt: meeting.createdAt.toISOString(),
        id: meeting.id,
        scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
        slug: meeting.slug,
        title: meeting.title,
      }))}
      openCount={openCount}
    />
  );
}
