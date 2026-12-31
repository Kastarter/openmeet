import type { Metadata } from "next";
import { MessagingShell } from "@/components/messaging-shell";
import { requireCurrentUser } from "@/lib/auth";
import { canUseMindwire } from "@/lib/mindwire/config";
import { getMessagingAccessState } from "@/lib/messaging/service";

export const metadata: Metadata = {
  title: "Chat",
};

function firstQueryValue(value: string | string[] | undefined) {
  const candidate = Array.isArray(value) ? value[0] : value;
  const normalized = candidate?.trim();
  return normalized && normalized.length <= 200 ? normalized : null;
}

export default async function ChatPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [user, query] = await Promise.all([requireCurrentUser(), searchParams]);
  const access = await getMessagingAccessState(user);

  const mindwireEnabled = access.available && canUseMindwire(user);

  return (
    <MessagingShell
      access={access}
      initialMessageId={firstQueryValue(query.msg)}
      initialMindwireId={mindwireEnabled && !query.room ? firstQueryValue(query.mindwire) : null}
      mindwireEnabled={mindwireEnabled}
      initialPrompt={firstQueryValue(query.prompt)}
      initialRoomId={firstQueryValue(query.room)}
      isArabic={user.preferredLanguage === "ar"}
      viewerId={user.id}
    />
  );
}
