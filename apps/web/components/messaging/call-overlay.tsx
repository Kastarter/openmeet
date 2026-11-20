"use client";

import { Button } from "@openmeet/ui";
import { Phone, PhoneOff, Video as VideoIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { ProfileAvatar } from "@/components/profile-avatar";

/**
 * Presentation only. openmeet has no peer-to-peer ring signalling: the audio
 * and video buttons create a REAL meeting and post a real link into the room,
 * and this overlay covers that transition instead of a bare spinner. The
 * incoming stage exists so an inbound-call surface can reuse it unchanged; the
 * messaging workspace never fabricates one.
 */
export type CallStage = "connected" | "ended" | "incoming-ringing" | "outgoing-ringing";

export interface ActiveCallState {
  /** Populated once the meeting exists; used to route into the call. */
  meetingHref: string | null;
  mode: "audio" | "video";
  /** Set when the stage is "ended" because something failed. */
  reason: string | null;
  peerAvatarUrl: string | null;
  peerName: string;
  roomId: string;
  stage: CallStage;
}

function formatDuration(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = String(Math.floor(safe / 60)).padStart(2, "0");
  const seconds = String(safe % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function CallOverlay({
  call,
  isArabic,
  onAccept,
  onClose,
  onDecline,
  onEnd,
}: {
  call: ActiveCallState;
  isArabic: boolean;
  onAccept?: () => void;
  onClose: () => void;
  onDecline?: () => void;
  onEnd: () => void;
}) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (call.stage !== "connected") return;
    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1_000));
    }, 1_000);
    return () => window.clearInterval(interval);
  }, [call.stage]);

  const isVideo = call.mode === "video";
  const copy = isArabic
    ? {
        accept: "قبول المكالمة",
        cancel: "إلغاء المكالمة",
        close: "إغلاق",
        connected: "تم الاتصال — جارٍ فتح الاجتماع…",
        decline: "رفض المكالمة",
        dialog: (name: string) =>
          `${isVideo ? "مكالمة فيديو" : "مكالمة صوتية"} مع ${name}`,
        end: "إنهاء المكالمة",
        ended: "انتهت المكالمة",
        incoming: isVideo ? "مكالمة فيديو واردة…" : "مكالمة صوتية واردة…",
        notConnected: "تعذّر بدء المكالمة.",
        outgoing: "جارٍ إنشاء الاجتماع…",
      }
    : {
        accept: "Accept call",
        cancel: "Cancel call",
        close: "Close",
        connected: "Connected — opening the meeting…",
        decline: "Decline call",
        dialog: (name: string) => `${isVideo ? "Video" : "Audio"} call with ${name}`,
        end: "End call",
        ended: "Call ended",
        incoming: isVideo ? "Incoming video call…" : "Incoming audio call…",
        notConnected: "The call could not be started.",
        outgoing: "Calling…",
      };

  // The overlay only ever mounts from a user action, so there is no server
  // render to reconcile; the guard just keeps `document` off the server path.
  if (typeof document === "undefined") return null;

  const statusLine =
    call.stage === "outgoing-ringing"
      ? copy.outgoing
      : call.stage === "incoming-ringing"
        ? copy.incoming
        : call.stage === "connected"
          ? `${copy.connected} ${formatDuration(elapsed)}`
          : (call.reason ?? copy.notConnected);

  return createPortal(
    <div
      aria-label={copy.dialog(call.peerName)}
      aria-modal="true"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-black px-6 text-center text-white"
      dir={isArabic ? "rtl" : "ltr"}
      role="dialog"
    >
      {call.stage === "ended" ? (
        <span className="flex size-16 items-center justify-center rounded-full bg-white/10">
          <PhoneOff aria-hidden="true" className="size-7" />
        </span>
      ) : (
        <span className="rounded-full ring-4 ring-white/15">
          <ProfileAvatar name={call.peerName} size={96} src={call.peerAvatarUrl} />
        </span>
      )}

      <div className="flex flex-col items-center gap-1">
        <p className="text-xl font-semibold" dir="auto">
          {call.stage === "ended" ? copy.ended : call.peerName}
        </p>
        <p aria-live="polite" className="text-sm text-white/70" dir="auto">
          {call.stage === "ended" ? (call.reason ?? `${call.peerName}`) : statusLine}
        </p>
      </div>

      {call.stage === "outgoing-ringing" ? (
        <div className="flex items-center gap-4">
          <Button
            appearance="soft"
            aria-label={copy.cancel}
            onClick={onEnd}
            shape="round"
            size="icon-xl"
            title={copy.cancel}
            variant="destructive"
          >
            <PhoneOff aria-hidden="true" className="size-5" />
          </Button>
        </div>
      ) : null}

      {call.stage === "incoming-ringing" ? (
        <div className="flex items-center gap-6">
          <Button
            appearance="soft"
            aria-label={copy.decline}
            onClick={onDecline ?? onEnd}
            shape="round"
            size="icon-xl"
            title={copy.decline}
            variant="destructive"
          >
            <PhoneOff aria-hidden="true" className="size-5" />
          </Button>
          <Button
            appearance="solid"
            aria-label={copy.accept}
            onClick={onAccept}
            shape="round"
            size="icon-xl"
            title={copy.accept}
            variant="primary"
          >
            {isVideo ? (
              <VideoIcon aria-hidden="true" className="size-5" />
            ) : (
              <Phone aria-hidden="true" className="size-5" />
            )}
          </Button>
        </div>
      ) : null}

      {call.stage === "connected" ? (
        <Button
          appearance="soft"
          aria-label={copy.end}
          onClick={onEnd}
          shape="round"
          size="icon-xl"
          title={copy.end}
          variant="destructive"
        >
          <PhoneOff aria-hidden="true" className="size-5" />
        </Button>
      ) : null}

      {call.stage === "ended" ? (
        <Button
          appearance="outline"
          className="border-white/30 bg-transparent text-white hover:bg-white/10"
          onClick={onClose}
          shape="rounded"
          size="lg"
          variant="secondary"
        >
          {copy.close}
        </Button>
      ) : null}
    </div>,
    document.body,
  );
}
