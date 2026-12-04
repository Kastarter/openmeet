import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { queryKeys } from "../query/keys";
import { useApi } from "../session";

/** One meeting on the Notes tab (`GET /api/notes`), as the web's `NotesMeetingSummary`. */
export interface NotesMeetingSummary {
  id: string;
  slug: string;
  title: string;
  createdAt: string;
  scheduledAt: string | null;
  durationMinutes: number;
  organizerName: string | null;
  aiNotesStatus: string | null;
  aiNotesUpdatedAt: string | null;
  aiSummaryMd: string;
  aiActionItemCount: number;
  recordingCount: number;
  roughNoteCount: number;
  latestRoughNoteUpdatedAt: string | null;
  transcriptCreatedAt: string | null;
}

/** One hit from `GET /api/search?q=` (the web's `MeetingSearchResult`, fields the list needs). */
export interface NotesSearchResult {
  id: string;
  slug: string;
  title: string;
  createdAt: string;
  date: string;
  scheduledAt: string | null;
  durationMinutes: number;
  organizerName: string | null;
  aiNotesStatus: string | null;
  recordingCount: number;
  roughNoteCount: number;
  transcriptCreatedAt: string | null;
  field: string;
}

export type NotesRowItem = NotesMeetingSummary | NotesSearchResult;

/** Web search waits 260 ms after the last keystroke. */
export const NOTES_SEARCH_DEBOUNCE_MS = 260;

export function useNotesQuery() {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) => api.get<{ meetings: NotesMeetingSummary[] }>("/api/notes", { signal }).then((response) => response.meetings ?? []),
    queryKey: queryKeys.notes.list(),
    // Section lists refetch every time their section is shown (cached rows stay while it runs).
    refetchOnMount: "always",
  });
}

export function useNotesSearch(query: string) {
  const api = useApi();
  const normalized = query.trim();
  return useQuery<NotesSearchResult[]>({
    enabled: normalized.length > 0,
    meta: { persist: false },
    queryFn: ({ signal }) =>
      api
        .get<{ results?: NotesSearchResult[] }>(`/api/search?q=${encodeURIComponent(normalized)}`, { signal })
        .then((response) => (Array.isArray(response.results) ? response.results : [])),
    queryKey: queryKeys.notes.search(normalized),
    placeholderData: keepPreviousData,
    retry: false,
  });
}

export function useDebouncedValue<T>(value: T, delayMs: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timeout);
  }, [delayMs, value]);
  return debounced;
}

type NotesFilter = "failed" | "generating" | "ready" | "rough";

/** Same rules as the web's `normalizeNotesStatus` (components/notes-shell.tsx). */
export function normalizeNotesStatus(meeting: Pick<NotesRowItem, "aiNotesStatus" | "recordingCount" | "transcriptCreatedAt">): {
  badgeLabel: string;
  filter: NotesFilter;
  label: string;
} {
  if (meeting.aiNotesStatus === "done") return { badgeLabel: "Ready", filter: "ready", label: "AI notes ready" };
  if (meeting.aiNotesStatus === "failed") return { badgeLabel: "Failed", filter: "failed", label: "AI notes failed" };
  if (meeting.aiNotesStatus === "pending" || meeting.aiNotesStatus === "running") {
    return meeting.transcriptCreatedAt
      ? { badgeLabel: "Generating", filter: "generating", label: "Generating notes" }
      : { badgeLabel: "Transcribing", filter: "generating", label: "Transcribing" };
  }
  if (meeting.recordingCount > 0) return { badgeLabel: "Generating", filter: "generating", label: "Ready to generate" };
  return { badgeLabel: "Rough only", filter: "rough", label: "Rough notes" };
}

/** The status text on the right of a row, as the web row shows it. */
export function notesStatusLabel(item: NotesRowItem) {
  if (normalizeNotesStatus(item).filter === "ready") return "Summary ready";
  if (item.aiNotesStatus === "pending" || item.aiNotesStatus === "running") return "Generating";
  return item.recordingCount > 0 ? "Not generated" : "Not recorded";
}

/** "Nov 30, 2026, 3:00 PM · 30 min · Hosted by Sam", as the web row's meta line. */
export function notesMetaLine(item: NotesRowItem, timeZone: string) {
  const date = "field" in item ? item.date : (item.scheduledAt ?? item.createdAt);
  let formatted: string | null = null;
  if (date) {
    try {
      formatted = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone }).format(new Date(date));
    } catch {
      formatted = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(date));
    }
  }
  return [
    formatted,
    Number.isFinite(item.durationMinutes) ? `${item.durationMinutes} min` : null,
    item.organizerName ? `Hosted by ${item.organizerName}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}
