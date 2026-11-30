// app/(portal)/notes/page.tsx.

import { NotesShell } from "@/components/notes-shell";
import { notesMeetingSummaries } from "../mock/domains/meetings-shapes";

export default function NotesPage() {
  return <NotesShell meetings={notesMeetingSummaries()} />;
}
