"use client";

import { useRouter } from "next/navigation";

import {
  MeetingPrejoin,
  type MeetingPrejoinSettings,
} from "@/components/connect/meeting-prejoin";

export function JoinPrejoin({
  displayName,
  durationMinutes,
  isGuest,
  isHost,
  lobbyEnabled,
  meetingTitle,
  organizerName,
  preferredLanguage,
  scheduledAt,
  slug,
}: {
  displayName: string;
  durationMinutes: number;
  isGuest: boolean;
  isHost: boolean;
  lobbyEnabled: boolean;
  meetingTitle: string;
  organizerName: string;
  preferredLanguage: "ar" | "en";
  scheduledAt: string | null;
  slug: string;
}) {
  const router = useRouter();

  function handleJoin(settings: MeetingPrejoinSettings) {
    // A host is never held in their own waiting room; everyone else asks for
    // admission through the real admission model before the room connects the call.
    if (lobbyEnabled && !isHost) {
      router.push(`/join/waiting?meeting=${encodeURIComponent(slug)}`);
      return;
    }

    // `?audio=1` is the room's existing camera-muted intent flag.
    const query = settings.startWithVideoMuted ? "?audio=1" : "";
    router.push(`/m/${encodeURIComponent(slug)}${query}`);
  }

  return (
    <MeetingPrejoin
      displayName={displayName}
      durationMinutes={durationMinutes}
      handoffSlug={slug}
      initialAudioMuted={false}
      initialVideoMuted={false}
      isGuest={isGuest}
      joinLabel={lobbyEnabled && !isHost ? "Ask to join" : "Join now"}
      meetingTitle={meetingTitle}
      onCancel={() => router.push("/")}
      onJoin={handleJoin}
      organizerName={organizerName}
      preferredLanguage={preferredLanguage}
      scheduledAt={scheduledAt}
    />
  );
}
