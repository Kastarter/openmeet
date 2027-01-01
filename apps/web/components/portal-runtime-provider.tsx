"use client";

import type { ReactNode } from "react";
import { Toaster } from "@openmeet/ui";
import { CallSessionProvider, useCallSession } from "@/components/call-session-provider";
import { TeamSessionSync } from "@/components/connect/team-session";
import { ParticipantJoinedNotificationReporter } from "@/components/participant-joined-notification-reporter";

/**
 * In the call room toasts drop from the top, under the room header: at the
 * bottom they covered the live captions row above the control dock.
 */
const IN_CALL_TOAST_OFFSET = { top: "64px" } as const;

function PortalToaster() {
  const { hasJoined, viewMode } = useCallSession();
  const inCallRoom = hasJoined && viewMode === "room";

  return (
    <Toaster
      mobileOffset={
        inCallRoom
          ? IN_CALL_TOAST_OFFSET
          : { bottom: "max(176px, calc(env(safe-area-inset-bottom) + 152px))" }
      }
      offset={inCallRoom ? IN_CALL_TOAST_OFFSET : undefined}
      position={inCallRoom ? "top-center" : "bottom-center"}
      richColors={false}
      visibleToasts={3}
    />
  );
}

export function PortalRuntimeProvider({ children }: { children: ReactNode }) {
  return (
    <CallSessionProvider>
      <TeamSessionSync />
      {children}
      <ParticipantJoinedNotificationReporter />
      <PortalToaster />
    </CallSessionProvider>
  );
}
