import type { Metadata } from "next";
import { RecordingsShell } from "@/components/recordings-shell";
import { requireCurrentUser } from "@/lib/auth";
import { getRecordingsLibraryForUser } from "@/lib/recordings-library";

export const metadata: Metadata = {
  title: "Recordings",
};

export default async function RecordingsPage() {
  const user = await requireCurrentUser();
  const recordings = await getRecordingsLibraryForUser(user);

  return <RecordingsShell recordings={recordings} />;
}
