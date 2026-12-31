"use client";

import { PageChrome } from "@/components/connect/app-layout";
import { MessagingWorkspace } from "@/components/messaging-workspace";

interface MessagingShellProps {
  access: {
    available: boolean;
    reason:
      | "configuration_missing"
      | "full_session_required"
      | "identity_required"
      | "membership_required"
      | null;
  };
  initialMessageId: string | null;
  initialMindwireId: string | null;
  mindwireEnabled: boolean;
  initialPrompt: string | null;
  initialRoomId: string | null;
  isArabic: boolean;
  viewerId: string;
}

export function MessagingShell({
  access,
  initialMessageId,
  initialMindwireId,
  mindwireEnabled,
  initialPrompt,
  initialRoomId,
  isArabic,
  viewerId,
}: MessagingShellProps) {
  return (
    <div
      className="portal-screen-panel portal-messaging-panel portal-messaging-panel-flush"
      dir={isArabic ? "rtl" : "ltr"}
      lang={isArabic ? "ar" : "en"}
    >
      {/* Connect's chat surface is the panel itself — no page toolbar above it.
          The card body must be a flex column: the panel sizes with `flex: 1`,
          and without a flex context it overflows the clipped body, which leaves
          the room list and composer cut off with nothing to scroll. */}
      <PageChrome
        bodyClassName="flex min-h-0 flex-col overflow-hidden"
        bodyPadding="none"
        pageTitle={isArabic ? "الدردشة" : "Chat"}
        showToolbar={false}
      />
      <h1 className="sr-only">{isArabic ? "الدردشة" : "Chat"}</h1>
      <MessagingWorkspace
        access={access}
        initialMessageId={initialMessageId}
        initialMindwireId={initialMindwireId}
        mindwireEnabled={mindwireEnabled}
        initialPrompt={initialPrompt}
        initialRoomId={initialRoomId}
        isArabic={isArabic}
        viewerId={viewerId}
      />
    </div>
  );
}
