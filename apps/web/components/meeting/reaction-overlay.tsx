"use client";

import { useEffect, useState } from "react";
import { cn } from "@openmeet/ui";

import type { FloatingReaction } from "@/components/meeting/use-meeting-control-surface";

// Fixed lane utilities keep the float animation on emitted Tailwind classes —
// the prebuilt Foundation CSS does not guarantee arbitrary-value utilities.
const REACTION_LANES = ["left-1/4", "left-1/3", "left-1/2", "left-2/3", "left-3/4"];

function FloatingReactionBubble({ reaction }: { reaction: FloatingReaction }) {
  const [lifted, setLifted] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setLifted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <span
      className={cn(
        "absolute bottom-6 flex -translate-x-1/2 flex-col items-center gap-1 motion-reduce:translate-y-0",
        REACTION_LANES[reaction.laneIndex % REACTION_LANES.length],
        lifted ? "-translate-y-48 opacity-0" : "translate-y-0 opacity-100",
      )}
      // Rise for the bubble's whole life (REACTION_LIFETIME_MS) and fade only
      // at the end; fading from the first frame made reactions hard to see.
      style={{
        transition:
          "transform 2200ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 500ms ease-in 1600ms",
      }}
    >
      <span aria-hidden="true" className="text-3xl drop-shadow-md">
        {reaction.emoji}
      </span>
      <span className="max-w-28 truncate rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">
        {reaction.name}
      </span>
    </span>
  );
}

/**
 * Floating reactions drawn over the call stage. The overlay is a sibling of the
 * stage target — it never wraps or re-parents the persistent call host.
 */
export function ReactionOverlay({ reactions }: { reactions: FloatingReaction[] }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      data-testid="meeting-reaction-overlay"
    >
      <span className="sr-only">
        {reactions.length > 0
          ? `${reactions[reactions.length - 1].name} reacted ${reactions[reactions.length - 1].emoji}`
          : ""}
      </span>
      {reactions.map((reaction) => (
        <FloatingReactionBubble key={reaction.id} reaction={reaction} />
      ))}
    </div>
  );
}
