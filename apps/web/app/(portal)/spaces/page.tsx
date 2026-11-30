import type { Metadata } from "next";
import { SpacesShell } from "@/components/spaces-shell";
import { requireCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Spaces",
};

export default async function SpacesPage() {
  await requireCurrentUser();
  return <SpacesShell />;
}
