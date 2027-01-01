"use client";

import { Skeleton } from "@openmeet/ui";
import dynamic from "next/dynamic";
import { PageChrome } from "@/components/connect/app-layout";
import type { CurrentUser } from "@/lib/auth";
import type { CalendarDirectoryUser } from "@/lib/calendar/types";

// The calendar grid and title use the browser's local date. Rendering them
// in the server's time zone can select a different day (even a different year).
const CalendarWorkspace = dynamic(
  () => import("@/components/calendar-workspace").then((module) => module.CalendarWorkspace),
  {
    loading: () => (
      <div className="flex h-full flex-col gap-4 p-5" role="status">
        <span className="sr-only">Loading calendar…</span>
        <Skeleton className="h-7 w-52" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="flex-1" />
      </div>
    ),
    ssr: false,
  },
);

interface CalendarShellProps {
  directory: CalendarDirectoryUser[];
  user: CurrentUser;
}

export function CalendarShell({ directory, user }: CalendarShellProps) {
  return (
    <>
      <PageChrome
        bodyClassName="overflow-hidden"
        bodyPadding="none"
        pageTitle="Calendar"
        showToolbar={false}
      />
      {/* The sync strip lives inside the workspace so it can report the real
          load state of the range-scoped feed. */}
      <main
        aria-label="Calendar"
        className="flex h-full min-h-0 flex-col"
        id="calendar-content"
      >
        <CalendarWorkspace directory={directory} user={user} />
      </main>
    </>
  );
}
