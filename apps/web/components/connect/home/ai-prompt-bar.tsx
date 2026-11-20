"use client";

import { AIInput, Button, toast } from "@openmeet/ui";
import { useRouter } from "next/navigation";
import { useState } from "react";

import type { MessagingAiConversationDto } from "@/lib/messaging/contracts";

/**
 * Connect renders a sticky prompt pill at the bottom of Home. In the Connect
 * prototype it fed the "Plan with AI" planner; OpenMeet deliberately does
 * not ship that planner, so the same affordance is wired to the assistant we
 * actually have: submitting opens an OpenMeet AI thread in Chat seeded with the
 * typed prompt.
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

function threadTitle(prompt: string) {
  return prompt.length > 60 ? `${prompt.slice(0, 57)}…` : prompt;
}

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
        // Title the reused thread from the prompt so it reads the same in the
        // chat list as a freshly created one would. Best-effort: a rename
        // failure is cosmetic, and the assistant derives a title from the
        // first message anyway.
        await fetch(
          `/api/messaging/ai/conversations/${encodeURIComponent(reusable.id)}`,
          {
            body: JSON.stringify({ title: threadTitle(prompt) }),
            headers: JSON_HEADERS,
            method: "PATCH",
          },
        ).catch(() => null);

        const reusedParams = new URLSearchParams({
          prompt,
          room: reusable.roomId,
        });
        router.push(`/chat?${reusedParams.toString()}`);
        return;
      }

      // Title the thread from the prompt so it is recognisable in the chat
      // list before the assistant has replied.
      const response = await fetch("/api/messaging/ai/conversations", {
        body: JSON.stringify({ title: threadTitle(prompt) }),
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
    <div className="flex w-full max-w-xl flex-col items-center gap-2">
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
      <AIInput
        className="rounded-full shadow-lg"
        disabled={submitting}
        onChange={setDraft}
        onSubmit={(message) => void startConversation(message)}
        placeholder={
          submitting ? "Opening OpenMeet AI…" : "Ask OpenMeet AI anything…"
        }
        value={draft}
        variant="compact"
      />
    </div>
  );
}
