import Link from "next/link";
import { ArrowLeft, FileText, MessageCircle, PhoneOff } from "lucide-react";
import type { CurrentUser } from "@/lib/auth";

interface MeetingEndedStateProps {
  canMessageHost: boolean;
  canViewNotes: boolean;
  meeting: {
    slug: string;
    title: string;
  };
  status: "cancelled" | "ended";
  user: CurrentUser;
}

export function MeetingEndedState({
  canMessageHost,
  canViewNotes,
  meeting,
  status,
}: MeetingEndedStateProps) {
  const cancelled = status === "cancelled";

  // The room route lives outside the (portal) group, so this screen has no app
  // shell. It previously drew the legacy PortalSidebar, which looked nothing
  // like the Connect rail — render the panel on its own instead.
  return (
    <div className="portal-screen-canvas portal-connect-ended-screen">
      <div className="portal-screen-panel">
        <header className="portal-screen-topbar portal-connect-ended-topbar">
          <span className="portal-connect-room-topbar-brand">Meeting room</span>
          <span className="portal-meeting-ended-badge">
            {cancelled ? "Cancelled" : "Ended"}
          </span>
        </header>

        <div className="portal-meeting-ended-viewport">
          <main
            aria-labelledby="meeting-ended-title"
            className="portal-meeting-ended-card portal-connect-ended-card"
            id="meeting-content"
          >
            <span className="portal-meeting-ended-icon" aria-hidden="true">
              <PhoneOff size={24} />
            </span>
            <p className="portal-meeting-ended-eyebrow">
              {cancelled ? "Meeting cancelled" : "Meeting complete"}
            </p>
            <h1 id="meeting-ended-title">
              {cancelled ? "Meeting cancelled" : "Meeting ended"}
            </h1>
            <p className="portal-meeting-ended-copy">
              {meeting.title} {cancelled ? "was cancelled" : "has ended"}. The
              room is closed and can no longer be joined.
            </p>

            <div className="portal-meeting-ended-actions">
              {canViewNotes ? (
                <Link
                  className="portal-meeting-ended-link"
                  data-variant="primary"
                  href={`/m/${meeting.slug}/notes`}
                >
                  <FileText size={16} />
                  View meeting notes
                </Link>
              ) : null}
              {canMessageHost ? (
                <Link
                  className="portal-meeting-ended-link"
                  data-variant="secondary"
                  href="/chat"
                >
                  <MessageCircle size={16} />
                  Message the host
                </Link>
              ) : null}
              <Link
                className="portal-meeting-ended-link"
                data-variant="secondary"
                href="/"
              >
                <ArrowLeft size={16} />
                Back to dashboard
              </Link>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
