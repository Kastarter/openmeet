"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Card, EmptyState, Input, Separator } from "@openmeet/ui";
import { ChevronRight, FileText, Search } from "lucide-react";
import { PageChrome } from "@/components/connect/app-layout";
import type { NotesMeetingSummary } from "@/lib/meeting-summaries";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";
import type { MeetingSearchResult } from "@/lib/meeting-search-types";

interface NotesShellProps {
  meetings: NotesMeetingSummary[];
}

type NotesFilter = "all" | "failed" | "generating" | "ready" | "rough";
type NormalizedFilter = Exclude<NotesFilter, "all"> | "rough";
type SearchStatus = "idle" | "loading" | "success" | "error";

interface NotesStatusSource {
  aiNotesStatus: string | null;
  recordingCount: number;
  roughNoteCount: number;
  transcriptCreatedAt: string | null;
}

interface NormalizedNotesStatus {
  badgeLabel: string;
  filter: NormalizedFilter;
  label: string;
}

function formatAbsoluteDate(value: string, timeZone: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone,
    timeStyle: "short",
  }).format(new Date(value));
}

function normalizeNotesStatus(meeting: NotesStatusSource): NormalizedNotesStatus {
  if (meeting.aiNotesStatus === "done") {
    return { badgeLabel: "Ready", filter: "ready", label: "AI notes ready" };
  }

  if (meeting.aiNotesStatus === "failed") {
    return { badgeLabel: "Failed", filter: "failed", label: "AI notes failed" };
  }

  if (meeting.aiNotesStatus === "pending" || meeting.aiNotesStatus === "running") {
    return meeting.transcriptCreatedAt
      ? { badgeLabel: "Generating", filter: "generating", label: "Generating notes" }
      : { badgeLabel: "Transcribing", filter: "generating", label: "Transcribing" };
  }

  if (meeting.recordingCount > 0) {
    return { badgeLabel: "Generating", filter: "generating", label: "Ready to generate" };
  }

  return { badgeLabel: "Rough only", filter: "rough", label: "Rough notes" };
}

function useDebouncedValue(value: string, delayMs: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedValue(value), delayMs);

    return () => window.clearTimeout(timeout);
  }, [delayMs, value]);

  return debouncedValue;
}

function PrototypeNoteRow({
  item,
  timeZone,
}: {
  item: MeetingSearchResult | NotesMeetingSummary;
  timeZone: string;
}) {
  const lifecycle = normalizeNotesStatus(item);
  const isReady = lifecycle.filter === "ready";
  const isGenerating = item.aiNotesStatus === "pending" || item.aiNotesStatus === "running";
  const isSearchResult = "field" in item;
  const date = isSearchResult ? item.date : item.scheduledAt ?? item.createdAt;
  const meta = [
    date ? formatAbsoluteDate(date, timeZone) : null,
    Number.isFinite(item.durationMinutes) ? `${item.durationMinutes} min` : null,
    item.organizerName ? `Hosted by ${item.organizerName}` : null,
  ].filter(Boolean).join(" · ");
  const statusLabel = isReady
    ? "Summary ready"
    : isGenerating
      ? "Generating"
      : item.recordingCount > 0
        ? "Not generated"
        : "Not recorded";

  return (
    // The whole row opens the notes, instead of an "Open summary" button on
    // every row that also squeezed the details on phones.
    <Link
      className="flex min-w-0 items-center gap-4 px-4 py-4 outline-none transition-colors hover:bg-accent/60 focus-visible:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-6"
      data-notes-status={lifecycle.filter}
      href={`/m/${item.slug}/notes`}
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-primary">
        <FileText aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{item.title}</p>
        {meta ? <p className="mt-1 text-sm text-secondary-foreground">{meta}</p> : null}
        <div className="mt-2">
          {isReady ? (
            <Badge color="success" size="sm" variant="soft">Summary ready</Badge>
          ) : (
            <p className="text-xs text-secondary-foreground">{statusLabel}</p>
          )}
        </div>
      </div>
      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}

export function NotesShell({ meetings }: NotesShellProps) {
  const timeZone = useBrowserTimeZone();
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<MeetingSearchResult[]>([]);
  const [searchStatus, setSearchStatus] = useState<SearchStatus>("idle");
  const debouncedQuery = useDebouncedValue(query, 260);
  const hasQuery = query.trim().length > 0;

  useEffect(() => {
    const normalizedQuery = debouncedQuery.trim();
    if (!normalizedQuery) return;
    const controller = new AbortController();
    workspaceFetch(`/api/search?q=${encodeURIComponent(normalizedQuery)}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Search failed with ${response.status}`);
        return (await response.json()) as { results?: MeetingSearchResult[] };
      })
      .then((payload) => {
        setSearchResults(Array.isArray(payload.results) ? payload.results : []);
        setSearchStatus("success");
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error(error);
          setSearchResults([]);
          setSearchStatus("error");
        }
      });
    return () => controller.abort();
  }, [debouncedQuery]);

  const rows = hasQuery ? searchResults : meetings;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* Title in the page header like Meetings and Settings, not a second
          heading under a small "Notes" bar. */}
      <PageChrome
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">Notes</h1>
            <p className="mt-1 text-sm text-secondary-foreground">Every meeting summary, in one place.</p>
          </div>
        }
      />

      <div>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search notes"
            className="pl-9"
            onChange={(event) => {
              const value = event.currentTarget.value;
              setQuery(value);
              if (!value.trim()) {
                setSearchResults([]);
                setSearchStatus("idle");
              } else {
                setSearchStatus("loading");
              }
            }}
            placeholder="Search notes"
            value={query}
          />
        </div>
      </div>

      {hasQuery && searchStatus === "loading" ? (
        <div className="rounded-2xl border border-border-subtle bg-card p-6 text-sm text-secondary-foreground">Searching meeting notes and transcripts…</div>
      ) : hasQuery && searchStatus === "error" ? (
        <div className="rounded-2xl border border-destructive/30 bg-card p-6 text-sm text-destructive">Search is temporarily unavailable. Try again in a moment.</div>
      ) : rows.length === 0 ? (
        <EmptyState
          description={hasQuery ? "Try a different title, note, or transcript phrase." : "Summaries from your meetings will appear here."}
          illustrationVariant="documents"
          media="illustration"
          secondaryAction={hasQuery ? { label: "Clear search", onClick: () => setQuery("") } : undefined}
          title={hasQuery ? "No notes match your search" : "No notes yet"}
        />
      ) : (
        <Card padding="none">
          <Card.Content padding="none">
            {rows.map((item, index) => (
              <div key={item.id}>
                {index > 0 ? <Separator /> : null}
                <PrototypeNoteRow item={item} timeZone={timeZone} />
              </div>
            ))}
          </Card.Content>
        </Card>
      )}
    </div>
  );
}
