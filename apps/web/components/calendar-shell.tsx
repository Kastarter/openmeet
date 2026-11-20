"use client";

import { CalendarWorkspace } from "@/components/calendar-workspace";
import { PageChrome } from "@/components/connect/app-layout";
import type { CurrentUser } from "@/lib/auth";
import type { CalendarDirectoryUser } from "@/lib/calendar/types";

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
