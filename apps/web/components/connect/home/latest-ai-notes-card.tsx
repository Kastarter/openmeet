"use client";

import { EN_DISPLAY_LOCALE } from "@/lib/display-locale";
import { Badge, Card } from "@openmeet/ui";
import { Check, ChevronRight, FileText, ListChecks, Sparkles } from "lucide-react";
import Link from "next/link";
import type { LatestReadyNotesSummary, NotesMeetingSummary } from "@/lib/meeting-summaries";

function plainTextFromMarkdown(value: string) {
  return value
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_~|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function bulletLinesFromMarkdown(value: string) {
  return value
    .split("\n")
    .map((line) => line.replace(/^\s*[-*]\s+/, "").replace(/^#+\s+/, "").trim())
    .filter(Boolean)
    .slice(0, 3);
}

function relativeDate(value: string, generatedAt: string) {
  const diff = new Date(value).getTime() - new Date(generatedAt).getTime();

  if (!Number.isFinite(diff)) {
    return "recently";
  }

  const minutes = Math.round(Math.abs(diff) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  return hours < 24 ? `${hours}h ago` : new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, { day: "numeric", month: "short" }).format(new Date(value));
}

function fallbackStatus(notes: NotesMeetingSummary) {
  if (notes.aiNotesStatus === "failed") {
    return { color: "destructive" as const, label: "Failed", text: "AI notes failed. Open the notes page to retry." };
  }

  if (notes.aiNotesStatus === "pending" || notes.aiNotesStatus === "running") {
    return notes.transcriptCreatedAt
      ? { color: "warning" as const, label: "Generating", text: "AI notes are being generated from the transcript." }
      : { color: "warning" as const, label: "Transcribing", text: "Notes are generating from the meeting audio." };
  }

  if (notes.recordingCount > 0) {
    return { color: "warning" as const, label: "Generating", text: "The recording is uploaded and ready for notes." };
  }

  return { color: "secondary" as const, label: "Rough notes", text: "Rough notes are saved for this meeting." };
}

export function LatestAiNotesCard({
  generatedAt,
  latestNotes,
  latestReadyNotes,
}: {
  generatedAt: string;
  latestNotes: NotesMeetingSummary | null;
  latestReadyNotes: LatestReadyNotesSummary | null;
}) {
  const ready = latestReadyNotes;
  const fallback = !ready && latestNotes && latestNotes.aiNotesStatus !== "done" ? latestNotes : null;

  if (!ready && !fallback) {
    return null;
  }

  const title = ready?.title ?? fallback!.title;
  const slug = ready?.slug ?? fallback!.slug;
  const updatedAt = ready?.updatedAt ?? fallback!.aiNotesUpdatedAt ?? fallback!.latestRoughNoteUpdatedAt ?? fallback!.createdAt;
  const fallbackMeta = fallback ? fallbackStatus(fallback) : null;
  const summary = ready ? plainTextFromMarkdown(ready.summaryMd) : fallback?.aiSummaryMd ? plainTextFromMarkdown(fallback.aiSummaryMd) : "";
  const decisions = ready ? bulletLinesFromMarkdown(ready.summaryMd) : fallback?.aiSummaryMd ? bulletLinesFromMarkdown(fallback.aiSummaryMd) : [];
  const actionCount = ready?.actionItemCount ?? fallback?.aiActionItemCount ?? 0;

  return (
    <section aria-labelledby="latest-notes-heading" className="mt-9">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-normal text-foreground" id="latest-notes-heading">Latest AI notes</h2>
          <Badge color={ready ? "success" : fallbackMeta!.color} size="sm" variant="soft">
            {ready ? "Ready" : fallbackMeta!.label}
          </Badge>
        </div>
        <Link className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline" href="/notes">
          View all notes
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      <Card className="gap-0 overflow-hidden rounded-xl border-border-subtle shadow-sm" padding="none">
        <Card.Content className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(16rem,.75fr)] lg:p-6" padding="none">
          <div className="min-w-0">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-success/10 text-success">
                <Sparkles aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-base font-semibold text-foreground" dir="auto">{title}</h3>
                <p className="mt-0.5 text-xs text-secondary-foreground">Updated {relativeDate(updatedAt, generatedAt)}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-secondary-foreground" dir="auto">
              {summary || fallbackMeta?.text || "AI notes are ready for this meeting."}
            </p>

            {decisions.length > 0 ? (
              <div className="mt-5">
                <p className="text-xs font-bold tracking-[0.08em] text-secondary-foreground">KEY POINTS</p>
                <ul className="mt-3 grid gap-2 text-sm text-foreground">
                  {decisions.map((decision) => (
                    <li className="flex gap-2" key={decision} dir="auto">
                      <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
                      <span>{decision}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface-1 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                <ListChecks aria-hidden="true" className="size-4 text-primary" />
                Action items
              </p>
              <Badge color={actionCount > 0 ? "warning" : "secondary"} size="sm" variant="soft">
                {actionCount} open
              </Badge>
            </div>
            {ready?.actionItems.length ? (
              <ul className="mt-3 grid gap-2">
                {ready.actionItems.map((item) => (
                  <li className="rounded-lg border border-border-subtle bg-card p-3 text-sm text-foreground" key={`${item.item}-${item.owner ?? ""}`} dir="auto">
                    <p>{item.item}</p>
                    {item.owner || item.due ? (
                      <p className="mt-1 text-xs text-secondary-foreground">
                        {[item.owner, item.due ? `due ${item.due}` : null].filter(Boolean).join(" · ")}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm leading-5 text-secondary-foreground">
                {actionCount > 0 ? `${actionCount} action item${actionCount === 1 ? "" : "s"} available in the notes.` : "No open action items were extracted."}
              </p>
            )}
            <Link
              className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-border-subtle bg-card px-3 text-sm font-semibold text-foreground hover:bg-surface-2"
              href={`/m/${slug}/notes`}
            >
              <FileText aria-hidden="true" className="size-4" />
              Open full notes
            </Link>
          </div>
        </Card.Content>
      </Card>
    </section>
  );
}
