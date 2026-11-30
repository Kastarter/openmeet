// app/(portal)/todos/page.tsx.

import { TodosShell } from "@/components/action-items-workspace";
import { openActionItemCount, visibleActionItems, visibleMeetings } from "../mock/domains/meetings-shapes";

export default function TodosPage() {
  const meetings = [...visibleMeetings()]
    .sort((left, right) => (right.scheduledAt ?? 0) - (left.scheduledAt ?? 0) || right.createdAt - left.createdAt)
    .map((meeting) => ({
      createdAt: new Date(meeting.createdAt).toISOString(),
      id: meeting.id,
      scheduledAt: meeting.scheduledAt ? new Date(meeting.scheduledAt).toISOString() : null,
      slug: meeting.slug,
      title: meeting.title,
    }));

  return <TodosShell actionItems={visibleActionItems()} meetings={meetings} openCount={openActionItemCount()} />;
}
