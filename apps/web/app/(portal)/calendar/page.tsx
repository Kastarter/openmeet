import type { Metadata } from "next";
import { CalendarShell } from "@/components/calendar-shell";
import { requireCurrentUser } from "@/lib/auth";
import { getCalendarDirectory } from "@/lib/calendar/access";

export const metadata: Metadata = {
  title: "Calendar",
};

export default async function CalendarPage() {
  const user = await requireCurrentUser();
  const directory = await getCalendarDirectory(user.id, user.organizationId);

  return <CalendarShell directory={directory} user={user} />;
}
