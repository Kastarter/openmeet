import type { Metadata } from "next";
import { NotesShell } from "@/components/notes-shell";
import { requireCurrentUser } from "@/lib/auth";
import { getNotesMeetingSummariesForUser } from "@/lib/meeting-summaries";

export const metadata: Metadata = {
  title: "Notes",
};

export default async function NotesPage() {
  const user = await requireCurrentUser();
  const meetings = await getNotesMeetingSummariesForUser(user.id);

  return <NotesShell meetings={meetings} />;
}
