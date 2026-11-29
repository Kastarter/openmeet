import type { Metadata } from "next";
import type { ReactNode } from "react";

// The page is a client component and cannot export metadata; without this
// the tab read "Dashboard | OpenMeet".
export const metadata: Metadata = {
  title: "Activity",
};

export default function NotificationsLayout({ children }: { children: ReactNode }) {
  return children;
}
