"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { Button, PersonPanel } from "@openmeet/ui";
import { MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { MessagingPresence, MessagingUserProfileDto } from "@/lib/messaging/contracts";

interface ApiEnvelope<T> {
  data?: T;
  message?: string;
  ok: boolean;
}

export interface ProfilePanelLabels {
  call: string;
  close: string;
  contact: string;
  editProfile: string;
  email: string;
  heading: string;
  loadFailed: string;
  localTime: string;
  message: string;
}

export interface ProfilePanelProps {
  className?: string;
  /** Name and avatar to show while the profile loads. */
  fallbackName: string;
  isArabic: boolean;
  labels: ProfilePanelLabels;
  onCall: (profile: MessagingUserProfileDto) => void;
  onClose: () => void;
  onMessage: (profile: MessagingUserProfileDto) => void;
  pendingAction?: "call" | "message" | null;
  presenceLabel: (presence: MessagingPresence) => string;
  /** Rocket.Chat user id of a message sender, or a portal user id. */
  userId: string;
}

function useMinuteClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function localTimeText(now: Date, timeZone: string | null | undefined, locale: string) {
  if (!timeZone) return null;
  try {
    return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone }).format(now);
  } catch {
    return null;
  }
}

/** Slack-style profile in the right panel; opened from a name or avatar in chat. */
export function ProfilePanel({
  className,
  fallbackName,
  isArabic,
  labels,
  onCall,
  onClose,
  onMessage,
  pendingAction,
  presenceLabel,
  userId,
}: ProfilePanelProps) {
  const [state, setState] = useState<
    { status: "loading" } | { status: "error" } | { profile: MessagingUserProfileDto; status: "ready" }
  >({ status: "loading" });
  const now = useMinuteClock();

  useEffect(() => {
    // The panel is keyed by person, so a new person starts from "loading".
    const controller = new AbortController();
    workspaceFetch(`/api/messaging/users/${encodeURIComponent(userId)}/profile`, { signal: controller.signal })
      .then(async (response) => {
        const payload = (await response.json()) as ApiEnvelope<{ profile: MessagingUserProfileDto }>;
        if (!response.ok || !payload.ok || !payload.data) throw new Error(payload.message);
        setState({ profile: payload.data.profile, status: "ready" });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "error" });
      });
    return () => controller.abort();
  }, [userId]);

  const profile = state.status === "ready" ? state.profile : null;
  const time = localTimeText(now, profile?.timeZone, isArabic ? "ar" : "en");
  const title = [profile?.jobTitle, profile?.department].filter(Boolean).join(" · ");

  return (
    <PersonPanel
      actions={
        profile ? (
          profile.self ? (
            <Button
              appearance="outline"
              nativeButton={false}
              render={<Link href="/profile" />}
              size="sm"
              variant="secondary"
            >
              {labels.editProfile}
            </Button>
          ) : (
            <>
              <Button
                appearance="outline"
                loading={pendingAction === "message"}
                onClick={() => onMessage(profile)}
                size="sm"
                startIcon={<MessageCircle className="size-4" />}
                variant="secondary"
              >
                {labels.message}
              </Button>
              <Button
                appearance="outline"
                loading={pendingAction === "call"}
                onClick={() => onCall(profile)}
                size="sm"
                startIcon={<Phone className="size-4" />}
                variant="secondary"
              >
                {labels.call}
              </Button>
            </>
          )
        ) : null
      }
      className={className}
      closeLabel={labels.close}
      contactHeading={labels.contact}
      dir={isArabic ? "rtl" : "ltr"}
      email={profile?.email}
      emailLabel={labels.email}
      error={state.status === "error" ? labels.loadFailed : undefined}
      heading={labels.heading}
      loading={state.status === "loading"}
      localTime={time ? labels.localTime.replace("{time}", time) : undefined}
      name={profile?.name ?? fallbackName}
      onClose={onClose}
      photoSrc={`/api/profile/avatar/messaging/${encodeURIComponent(profile?.chatUserId ?? userId)}`}
      presence={profile?.presence}
      presenceLabel={profile ? presenceLabel(profile.presence) : undefined}
      statusText={profile?.statusText || undefined}
      title={title || undefined}
    />
  );
}
