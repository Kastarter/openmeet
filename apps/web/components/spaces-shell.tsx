"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, EmptyState, Separator } from "@openmeet/ui";
import { ChevronRight, Loader2, Shapes } from "lucide-react";
import { PageChrome } from "@/components/connect/app-layout";
import { spacePath } from "@/components/spaces/entry-points";

export interface SpaceListEntry {
  counts: { doc: number; file: number; sheet: number };
  id: string;
  meeting: { id: string; scheduledAt: string | null; slug: string; title: string };
  updatedAt: string;
}

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { spaces: SpaceListEntry[]; status: "ready" };

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function describeCounts(counts: SpaceListEntry["counts"]) {
  const parts = [
    counts.doc ? plural(counts.doc, "doc") : null,
    counts.sheet ? plural(counts.sheet, "sheet") : null,
    counts.file ? plural(counts.file, "file") : null,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : "Empty canvas";
}

const RELATIVE = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function formatUpdated(value: string) {
  const minutes = Math.round((new Date(value).getTime() - Date.now()) / 60_000);
  if (Math.abs(minutes) < 1) return "Updated just now";
  if (Math.abs(minutes) < 60) return `Updated ${RELATIVE.format(minutes, "minute")}`;
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return `Updated ${RELATIVE.format(hours, "hour")}`;
  return `Updated ${RELATIVE.format(Math.round(hours / 24), "day")}`;
}

/**
 * Every Space you can open: one per meeting, a shared canvas of docs, sheets
 * and files. Reads GET /api/spaces, the same list the mobile app shows.
 */
export function SpacesShell() {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    workspaceFetch("/api/spaces", { headers: { Accept: "application/json" }, signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Spaces failed with ${response.status}`);
        return (await response.json()) as { spaces?: SpaceListEntry[] };
      })
      .then((payload) => setState({ spaces: Array.isArray(payload.spaces) ? payload.spaces : [], status: "ready" }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setState({ status: "error" });
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <PageChrome
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">Spaces</h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              A shared canvas for each meeting: docs, sheets and files your team edits together.
            </p>
          </div>
        }
      />

      {state.status === "loading" ? (
        <div className="flex items-center gap-2 rounded-2xl border border-border-subtle bg-card p-6 text-sm text-secondary-foreground">
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          Loading Spaces…
        </div>
      ) : state.status === "error" ? (
        <div className="rounded-2xl border border-destructive/30 bg-card p-6 text-sm text-destructive">
          Spaces could not be loaded. Try again in a moment.
        </div>
      ) : state.spaces.length === 0 ? (
        <EmptyState
          description="Open a meeting and choose Space to start a shared canvas for it."
          illustrationVariant="documents"
          media="illustration"
          title="No Spaces yet"
        />
      ) : (
        <Card padding="none">
          <Card.Content padding="none">
            {state.spaces.map((space, index) => (
              <div key={space.id}>
                {index > 0 ? <Separator /> : null}
                <Link
                  className="flex min-w-0 items-center gap-4 px-4 py-4 outline-none transition-colors hover:bg-accent/60 focus-visible:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-6"
                  href={spacePath(space.meeting.slug)}
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-primary">
                    <Shapes aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{space.meeting.title}</p>
                    <p className="mt-1 text-sm text-secondary-foreground">{describeCounts(space.counts)}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatUpdated(space.updatedAt)}</p>
                  </div>
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              </div>
            ))}
          </Card.Content>
        </Card>
      )}
    </div>
  );
}
