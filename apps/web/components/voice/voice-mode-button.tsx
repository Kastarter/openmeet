"use client";

import { Tooltip } from "@openmeet/ui";
import { AudioLines } from "lucide-react";
import { useRef, useState } from "react";

import { useVoiceAvailability } from "@/components/voice/use-voice-availability";
import { VoiceSessionPanel } from "@/components/voice/voice-session-panel";

const COPY = {
  ar: { hint: "محادثة صوتية مباشرة", label: "تحدث مع OpenMeet AI" },
  en: { hint: "Have a spoken conversation", label: "Talk to OpenMeet AI" },
} as const;

/** Same look as `ChatToolbarButton`, for composers built from `ChatComposer`. */
export const COMPOSER_ICON_BUTTON_CLASS =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40";

/**
 * Starts a voice conversation with OpenMeet AI. Renders nothing until the
 * server confirms a voice provider is configured.
 *
 * With `onOpen` the host shows the session in its own side column (the chat
 * does). Without it the button opens the session in a right-side Sheet.
 *
 * `appearance="prompt"` fits the AIInput action bar (32px circle, 44px hit
 * area). `appearance="composer"` matches the chat composer's toolbar buttons.
 */
export function VoiceModeButton({
  appearance = "prompt",
  disabled = false,
  isArabic = false,
  onOpen,
}: {
  appearance?: "prompt" | "composer";
  disabled?: boolean;
  isArabic?: boolean;
  onOpen?: () => void;
}) {
  const available = useVoiceAvailability();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  if (!available) return null;

  const copy = COPY[isArabic ? "ar" : "en"];
  const className =
    appearance === "prompt"
      ? "relative flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 ease-out after:absolute after:-inset-1.5 hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
      : COMPOSER_ICON_BUTTON_CLASS;

  return (
    <>
      <Tooltip
        content={copy.label}
        subtitle={copy.hint}
        trigger={
          <button
            aria-label={copy.label}
            className={className}
            data-slot="voice-mode-button"
            disabled={disabled}
            onClick={() => (onOpen ? onOpen() : setOpen(true))}
            ref={buttonRef}
            type="button"
          >
            <AudioLines aria-hidden="true" size={18} />
          </button>
        }
      />
      {onOpen ? null : (
        <VoiceSessionPanel
          finalFocus={buttonRef}
          onClose={() => setOpen(false)}
          open={open}
          variant="sheet"
        />
      )}
    </>
  );
}
