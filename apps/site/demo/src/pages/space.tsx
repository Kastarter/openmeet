// Wrapper for app/m/[slug]/space/page.tsx: finds the meeting by slug (404
// when there is none), reads ?item= and ?thread=, and renders the real
// SpaceShell. The server page also sets the tab title.

import { useEffect } from "react";
import { notFound } from "next/navigation";
import { SpaceShell } from "@/components/spaces/space-shell";
import { findMeeting } from "../mock/spaces/state";
import type { PageProps } from "../routes";

function first(value: string | null) {
  return value && /^[A-Za-z0-9_-]{1,64}$/.test(value) ? value : null;
}

export default function SpacePage({ params, searchParams }: PageProps) {
  const meeting = findMeeting(params.slug);
  useEffect(() => {
    if (meeting) document.title = `${meeting.title} · Space | OpenMeet`;
  }, [meeting]);
  if (!meeting || meeting.slug !== params.slug) notFound();
  return (
    <SpaceShell
      initialItemId={first(searchParams.get("item"))}
      initialThreadId={first(searchParams.get("thread"))}
      meetingId={meeting.id}
      meetingTitle={meeting.title}
      slug={meeting.slug}
    />
  );
}
