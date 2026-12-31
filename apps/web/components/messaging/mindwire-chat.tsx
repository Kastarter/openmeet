"use client";

import { MindwireChat } from "@mindwire-ai/react";
import "@mindwire-ai/react/ui.css";
import { useThemeOptional } from "@openmeet/ui";
import { useCallback } from "react";
import { agentNames, agentSettings, mindwireHeaders, type MindwireChatDto } from "@/lib/mindwire/contracts";

export default function AgentThread({
  chat,
  isArabic,
  onTurn,
}: {
  chat: MindwireChatDto;
  isArabic: boolean;
  onTurn: () => void;
}) {
  const theme = useThemeOptional()?.resolvedTheme;
  const baseUrl = `/api/messaging/mindwire/${chat.id}`;
  const transport = useCallback<typeof fetch>(async (input, init) => {
    const response = await fetch(input, init);
    // Refresh the title only once the daemon has accepted the prompt.
    if (response.ok && typeof input === "string" && input.startsWith(`${baseUrl}/turns`)) onTurn();
    return response;
  }, [baseUrl, onTurn]);

  return (
    <div className="min-h-0 flex-1 [--mw-background:var(--background)] [--mw-surface:var(--surface-1)] [--mw-raised:var(--dialog-raised)] [--mw-text:var(--foreground)] [--mw-text-muted:var(--muted-foreground)] [--mw-border:var(--border)] [--mw-accent:var(--primary)] [--mw-on-accent:var(--primary-foreground)]">
      <MindwireChat
        agent={chat.agent}
        baseUrl={baseUrl}
        chatId={chat.id}
        fetch={transport}
        headers={mindwireHeaders}
        markdown={{ confirmLinks: "always" }}
        placeholder={isArabic ? "اكتب رسالة للوكيل…" : `Message ${agentNames[chat.agent]}…`}
        settings={agentSettings[chat.agent]}
        theme={theme}
        welcome={{
          title: agentNames[chat.agent],
          description: isArabic
            ? "ابدأ بسؤال عن المشروع. راجع طلبات الأدوات قبل الموافقة عليها."
            : "Ask about your project. Review tool requests before approving them.",
        }}
      />
    </div>
  );
}
