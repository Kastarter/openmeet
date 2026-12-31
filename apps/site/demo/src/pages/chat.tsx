// Wrapper for app/(portal)/chat/page.tsx: the server page reads the user and
// the messaging access state, then renders MessagingShell. In the demo the
// viewer always has a working chat identity.

import { MessagingShell } from "@/components/messaging-shell";
import { currentUser } from "../mock/people";
import type { PageProps } from "../routes";

function firstQueryValue(value: string | null) {
  const normalized = value?.trim();
  return normalized && normalized.length <= 200 ? normalized : null;
}

export default function ChatPage({ searchParams }: PageProps) {
  const user = currentUser();
  return (
    <MessagingShell
      access={{ available: true, reason: null }}
      initialMessageId={firstQueryValue(searchParams.get("msg"))}
      initialMindwireId={null}
      mindwireEnabled={false}
      initialPrompt={firstQueryValue(searchParams.get("prompt"))}
      initialRoomId={firstQueryValue(searchParams.get("room"))}
      isArabic={user.preferredLanguage === "ar"}
      viewerId={user.id}
    />
  );
}
