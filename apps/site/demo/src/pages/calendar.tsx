// app/(portal)/calendar/page.tsx. The workspace loads its events from
// /api/calendar/events (src/mock/domains/meetings.ts).

import { CalendarShell } from "@/components/calendar-shell";
import { currentUser } from "../mock/people";
import { directory } from "../mock/domains/meetings-shapes";

export default function CalendarPage() {
  return <CalendarShell directory={directory()} user={currentUser()} />;
}
