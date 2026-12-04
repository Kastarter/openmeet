import type { Metadata } from "next";
import { WebinarsShell } from "@/components/webinars-shell";
import { requireCurrentUser } from "@/lib/auth";
import { getWebinarSummariesForUser } from "@/lib/webinar-summaries";

export const metadata: Metadata = {
  title: "Webinars",
};

export default async function WebinarsPage() {
  const user = await requireCurrentUser();
  const webinars = await getWebinarSummariesForUser(user);

  return (
    <WebinarsShell
      generatedAt={new Date().toISOString()}
      webinars={webinars}
    />
  );
}
