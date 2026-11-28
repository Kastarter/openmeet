"use client";

import { AIInput, Button, toast } from "@openmeet/ui";
import { useRouter } from "next/navigation";
import { type ReactNode, type Ref, useState } from "react";

import { DictationButton } from "@/components/voice/dictation-button";
import { VoiceModeButton } from "@/components/voice/voice-mode-button";
import type { MessagingAiConversationDto } from "@/lib/messaging/contracts";

/**
 * The prompt box at the top of Home. Submitting opens an OpenMeet AI thread
 * in Chat seeded with the typed prompt.
 */

interface PromptSuggestion {
  label: string;
  prompt: string;
}

/**
 * Each suggestion maps onto a capability the in-chat assistant genuinely has
 * (meeting prep, cross-thread recall, drafting, availability). Suggesting
 * something it cannot do would be worse than suggesting nothing.
 */
const PROMPT_SUGGESTIONS: PromptSuggestion[] = [
  {
    label: "Brief my next meeting",
    prompt: "Brief me on my next meeting — agenda, attendees, and what we left open last time.",
  },
  {
    label: "What did I miss?",
    prompt: "Summarise what I missed across my conversations since yesterday.",
  },
  {
    label: "Draft a follow-up",
    prompt: "Draft a follow-up email from my most recent meeting's action items.",
  },
  {
    label: "Find a time",
    prompt: "Find a time this week when my team is free for 30 minutes.",
  },
];

const JSON_HEADERS = {
  Accept: "application/json",
  "Content-Type": "application/json",
} as const;

/**
 * A thread nobody has written in yet is indistinguishable from the one this
 * submit would create, so reuse it. Without this, every stray Home submit
 * mints another `AiConversation` row plus its own Rocket.Chat room, and the
 * chat list fills with empty threads the user never asked for.
 */
async function findEmptyConversation(): Promise<MessagingAiConversationDto | null> {
  const response = await fetch("/api/messaging/ai/conversations", {
    headers: { Accept: "application/json" },
    method: "GET",
  });
  if (!response.ok) return null;
  const payload = (await response.json().catch(() => null)) as
    | { data?: { conversations?: MessagingAiConversationDto[] } }
    | null;
  const conversations = payload?.data?.conversations;
  if (!Array.isArray(conversations)) return null;
  return (
    conversations
      .filter(
        (conversation) =>
          !conversation.archived &&
          !conversation.lastMessageAt &&
          typeof conversation.roomId === "string" &&
          conversation.roomId.length > 0,
      )
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))[0] ??
    null
  );
}

/**
 * The OpenMeet AI prompt box itself (round, dictation, optional voice mode),
 * shared by Home and the Space canvas. `leading` holds context chips.
 */
export function AiPromptBox({
  autoGrow = false,
  className,
  disabled,
  inputRef,
  leading,
  onChange,
  onStop,
  onSubmit,
  placeholder,
  streaming,
  value,
  voiceMode = false,
}: {
  className?: string;
  disabled?: boolean;
  /** Wraps the box; the field inside it is focused through this element. */
  inputRef?: Ref<HTMLDivElement>;
  leading?: ReactNode;
  /** Grow with the text (Space); Home keeps one line. */
  autoGrow?: boolean;
  onChange: (value: string | ((current: string) => string)) => void;
  onStop?: () => void;
  onSubmit: (message: string) => void;
  placeholder: string;
  streaming?: boolean;
  value: string;
  voiceMode?: boolean;
}) {
  return (
    <div className="w-full" ref={inputRef}>
      <AIInput
        autoGrow={autoGrow}
        className={className ?? "w-full rounded-full shadow-lg"}
        disabled={disabled}
        leadingActions={leading}
        onChange={(next) => onChange(next)}
        onStop={onStop}
        onSubmit={onSubmit}
        placeholder={placeholder}
        streaming={streaming}
        trailingActions={
          <>
            <DictationButton
              disabled={disabled}
              onTranscript={(text) => onChange((current) => (current.trim() ? `${current.trimEnd()} ${text}` : text))}
            />
            {voiceMode ? <VoiceModeButton disabled={disabled} /> : null}
          </>
        }
        value={value}
        variant="compact"
      />
    </div>
  );
}

export function AiPromptBar() {
  const router = useRouter();
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function startConversation(message: string) {
    const prompt = message.trim();
    if (!prompt || submitting) return;

    setSubmitting(true);

    try {
      // A failed lookup must not block the user; it only costs a new thread.
      const reusable = await findEmptyConversation().catch(() => null);

      if (reusable?.roomId) {
        // The thread names itself from its first exchange, so no title is
        // pinned here; a pinned title would count as user-set and block that.
        const reusedParams = new URLSearchParams({
          prompt,
          room: reusable.roomId,
        });
        router.push(`/chat?${reusedParams.toString()}`);
        return;
      }

      const response = await fetch("/api/messaging/ai/conversations", {
        body: JSON.stringify({}),
        headers: JSON_HEADERS,
        method: "POST",
      });

      const payload = (await response.json().catch(() => null)) as
        | { data?: { room?: { id?: string } }; error?: string }
        | null;

      if (!response.ok || typeof payload?.data?.room?.id !== "string") {
        throw new Error(
          typeof payload?.error === "string"
            ? payload.error
            : "OpenMeet AI could not start a new chat. Try again.",
        );
      }

      const params = new URLSearchParams({
        prompt,
        room: payload.data.room.id,
      });
      router.push(`/chat?${params.toString()}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "OpenMeet AI could not start a new chat. Try again.",
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-3">
      <AiPromptBox
        disabled={submitting}
        onChange={setDraft}
        onSubmit={(message) => void startConversation(message)}
        placeholder={
          submitting ? "Opening OpenMeet AI…" : "Ask OpenMeet AI anything…"
        }
        value={draft}
        voiceMode
      />
      <div className="flex flex-wrap justify-center gap-1.5">
        {PROMPT_SUGGESTIONS.map((suggestion) => (
          <Button
            appearance="outline"
            className="bg-card shadow-sm"
            key={suggestion.label}
            onClick={() => setDraft(suggestion.prompt)}
            shape="round"
            size="xs"
            variant="secondary"
          >
            {suggestion.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
