"use client";

import type { ReactNode } from "react";
import { Toaster } from "@openmeet/ui";
import { CallSessionProvider } from "@/components/call-session-provider";
import { ParticipantJoinedNotificationReporter } from "@/components/participant-joined-notification-reporter";

export function PortalRuntimeProvider({ children }: { children: ReactNode }) {
  return (
    <CallSessionProvider>
      {children}
      <ParticipantJoinedNotificationReporter />
      <Toaster
        mobileOffset={{ bottom: "max(176px, calc(env(safe-area-inset-bottom) + 152px))" }}
        position="bottom-center"
        richColors={false}
        visibleToasts={3}
      />
    </CallSessionProvider>
  );
}
