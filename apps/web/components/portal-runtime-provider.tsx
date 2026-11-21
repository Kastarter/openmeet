"use client";

import type { ReactNode } from "react";
import { Toaster } from "@openmeet/ui";
import { CallSessionProvider, useCallSession } from "@/components/call-session-provider";
import { ParticipantJoinedNotificationReporter } from "@/components/participant-joined-notification-reporter";

/** Desktop gap that keeps toasts above the in-call control dock. */
const IN_CALL_TOAST_OFFSET = { bottom: "112px" } as const;

function PortalToaster() {
  const { hasJoined, viewMode } = useCallSession();
  const inCallRoom = hasJoined && viewMode === "room";

  return (
    <Toaster
      mobileOffset={{ bottom: "max(176px, calc(env(safe-area-inset-bottom) + 152px))" }}
      offset={inCallRoom ? IN_CALL_TOAST_OFFSET : undefined}
      position="bottom-center"
      richColors={false}
      visibleToasts={3}
    />
  );
}

export function PortalRuntimeProvider({ children }: { children: ReactNode }) {
  return (
    <CallSessionProvider>
      {children}
      <ParticipantJoinedNotificationReporter />
      <PortalToaster />
    </CallSessionProvider>
  );
}
