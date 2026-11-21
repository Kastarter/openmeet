"use client";

import { AudioLines } from "lucide-react";
import { useRef, useState } from "react";

import { useVoiceAvailability } from "@/components/voice/use-voice-availability";
import { VoiceSessionDialog } from "@/components/voice/voice-session-dialog";

const LABEL = "Talk to OpenMeet AI";
const LABEL_AR = "تحدث مع OpenMeet AI";

/**
 * Opens a voice conversation with OpenMeet AI. Renders nothing until the
 * server confirms a voice provider is configured.
 *
 * `appearance="prompt"` fits the AIInput action bar (32px circle, 44px hit
 * area). `appearance="composer"` is a bare button the chat composer's own CSS
 * styles like its siblings.
 */
export function VoiceModeButton({
  appearance = "prompt",
  disabled = false,
  isArabic = false,
}: {
  appearance?: "prompt" | "composer";
  disabled?: boolean;
  isArabic?: boolean;
}) {
  const available = useVoiceAvailability();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  if (!available) return null;

  const label = isArabic ? LABEL_AR : LABEL;
  const className =
    appearance === "prompt"
      ? "relative flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 ease-out after:absolute after:-inset-1.5 hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
      : "portal-messaging-attach-button";

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-label={label}
        className={className}
        data-slot="voice-mode-button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        ref={buttonRef}
        title={label}
        type="button"
      >
        <AudioLines aria-hidden="true" size={18} />
      </button>
      <VoiceSessionDialog finalFocus={buttonRef} onOpenChange={setOpen} open={open} />
    </>
  );
}
