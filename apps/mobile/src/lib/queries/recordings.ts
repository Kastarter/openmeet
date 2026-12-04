import { useQuery } from "@tanstack/react-query";
import type { ApiClient } from "../api";
import { queryKeys } from "../query/keys";
import { useApi } from "../session";

/** Unlocks a password-protected recording; the token plays it for 15 minutes (`?t=`). */
export function unlockRecording(api: ApiClient, recordingId: string, password: string) {
  return api
    .post<{ expiresInSeconds: number; token: string }>(`/api/recordings/${encodeURIComponent(recordingId)}/unlock`, { password })
    .then((response) => response.token);
}

export type RecordingStatus = "failed" | "processing" | "ready";

/** One row of `GET /api/recordings`, as the web's `RecordingSummary` (components/recordings-shell.tsx). */
export interface RecordingSummary {
  canManage: boolean;
  createdAt: string;
  durationSeconds: number | null;
  failureReason: string | null;
  hasTranscript: boolean;
  id: string;
  meetingId: string;
  meetingSlug: string;
  meetingTitle: string;
  passwordProtected: boolean;
  scheduledAt: string | null;
  sizeBytes: string;
  status: RecordingStatus;
}

export function useRecordingsQuery() {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) =>
      api.get<{ recordings?: RecordingSummary[] }>("/api/recordings", { signal }).then((response) => (Array.isArray(response.recordings) ? response.recordings : [])),
    queryKey: queryKeys.recordings.list(),
    // Section lists refetch every time their section is shown (cached rows stay while it runs).
    refetchOnMount: "always",
  });
}

/** The web's status badge labels and colors. */
export const RECORDING_STATUS_BADGE: Record<RecordingStatus, { label: string; tone: "danger" | "success" | "warning" }> = {
  failed: { label: "Failed", tone: "danger" },
  processing: { label: "Processing", tone: "warning" },
  ready: { label: "Ready", tone: "success" },
};

/** The web filters by meeting title only. */
export function filterRecordings(recordings: RecordingSummary[], query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return recordings;
  return recordings.filter((recording) => recording.meetingTitle.toLowerCase().includes(needle));
}

export function formatRecordingBytes(value: string) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes <= 0) return "size pending";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

export function formatRecordingDuration(seconds: number | null) {
  if (!seconds || seconds <= 0) return "Duration pending";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours} hr${hours === 1 ? "" : "s"}${minutes ? ` ${minutes} min` : ""}`;
  return `${Math.max(1, minutes)} min`;
}

/** "Nov 30, 2026 · 45 min · 120.5 MB", or the failure text for a failed recording (web row). */
export function recordingMetaLine(recording: RecordingSummary, timeZone?: string) {
  if (recording.status === "failed") {
    return recording.failureReason || "Couldn’t process this recording. It may have ended unexpectedly.";
  }
  const date = new Date(recording.scheduledAt ?? recording.createdAt);
  let formatted: string;
  try {
    formatted = new Intl.DateTimeFormat("en", { dateStyle: "medium", ...(timeZone ? { timeZone } : {}) }).format(date);
  } catch {
    formatted = new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
  }
  return `${formatted} · ${formatRecordingDuration(recording.durationSeconds)} · ${formatRecordingBytes(recording.sizeBytes)}`;
}
