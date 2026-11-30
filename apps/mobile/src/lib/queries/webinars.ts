import { useQuery } from "@tanstack/react-query";
import { useApi } from "../session";

export type WebinarStatus = "cancelled" | "ended" | "expired" | "live" | "upcoming";

/** One row of `GET /api/webinars`, as the web's `WebinarSummary` (components/webinars-shell.tsx). */
export interface WebinarSummary {
  agenda: string;
  answeredQuestionCount: number;
  attendedCount: number;
  canManage: boolean;
  coHostEmails: string[];
  durationMinutes: number;
  editVersion: number;
  id: string;
  inviteeEmails: string[];
  isHost: boolean;
  optionalInviteeEmails: string[];
  organizerName: string;
  questionCount: number;
  registeredCount: number;
  scheduledAt: string | null;
  scheduledTimeZone: string | null;
  slug: string;
  status: WebinarStatus;
  title: string;
}

export const webinarsKeys = {
  all: ["webinars"] as const,
  list: () => ["webinars", "list"] as const,
};

export function useWebinarsQuery() {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) =>
      api.get<{ webinars?: WebinarSummary[] }>("/api/webinars", { signal }).then((response) => (Array.isArray(response.webinars) ? response.webinars : [])),
    queryKey: webinarsKeys.list(),
  });
}

/** The web's live room path; mobile opens it in the in-app browser. */
export function webinarLivePath(slug: string) {
  return `/webinar/live?slug=${encodeURIComponent(slug)}`;
}

export function isUpcomingWebinar(webinar: Pick<WebinarSummary, "status">) {
  return webinar.status === "upcoming" || webinar.status === "live";
}

/** Same split as the web: title or host search, upcoming+live sorted soonest first, the rest as past. */
export function groupWebinars(webinars: WebinarSummary[], query: string) {
  const needle = query.trim().toLowerCase();
  const matches = webinars.filter(
    (webinar) => !needle || webinar.title.toLowerCase().includes(needle) || (webinar.organizerName ?? "").toLowerCase().includes(needle),
  );
  return {
    past: matches.filter((webinar) => !isUpcomingWebinar(webinar)),
    upcoming: matches
      .filter(isUpcomingWebinar)
      .sort((a, b) => new Date(a.scheduledAt ?? 0).getTime() - new Date(b.scheduledAt ?? 0).getTime()),
  };
}

/** The web's four headline metrics, computed over all webinars (not the search). */
export function webinarStats(webinars: WebinarSummary[]) {
  const upcomingAll = webinars.filter(isUpcomingWebinar);
  const pastAll = webinars.filter((webinar) => !isUpcomingWebinar(webinar));
  const pastRegistered = pastAll.reduce((total, webinar) => total + webinar.registeredCount, 0);
  const pastAttended = pastAll.reduce((total, webinar) => total + webinar.attendedCount, 0);
  return {
    answeredQuestions: pastAll.reduce((total, webinar) => total + webinar.answeredQuestionCount, 0),
    attendanceRate: pastRegistered > 0 ? `${Math.round((pastAttended / pastRegistered) * 100)}%` : "—",
    upcomingCount: upcomingAll.length,
    upcomingRegistrations: upcomingAll.reduce((total, webinar) => total + webinar.registeredCount, 0),
  };
}

/** "Dec 3, 4:00 PM EST", in the webinar's own time zone like the web. */
export function formatWebinarScheduledAt(webinar: Pick<WebinarSummary, "scheduledAt" | "scheduledTimeZone">) {
  if (!webinar.scheduledAt) return "Not scheduled";
  const base: Intl.DateTimeFormatOptions = { day: "numeric", hour: "numeric", minute: "2-digit", month: "short" };
  const date = new Date(webinar.scheduledAt);
  try {
    return new Intl.DateTimeFormat("en", webinar.scheduledTimeZone ? { ...base, timeZone: webinar.scheduledTimeZone, timeZoneName: "short" } : base).format(date);
  } catch {
    return new Intl.DateTimeFormat("en", base).format(date);
  }
}

export function upcomingWebinarMeta(webinar: WebinarSummary) {
  return `${formatWebinarScheduledAt(webinar)} · ${webinar.durationMinutes} min · Hosted by ${webinar.organizerName}`;
}

export function pastWebinarMeta(webinar: WebinarSummary) {
  return `${formatWebinarScheduledAt(webinar)} · Hosted by ${webinar.organizerName}`;
}
