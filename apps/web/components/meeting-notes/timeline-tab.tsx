"use client";

import { Badge, Button, EmptyState } from "@openmeet/ui";
import { ListTree, Play, Quote } from "lucide-react";

import {
  formatClock,
  speakerIdentityKeys,
  type SpeakerStat,
  type TimelineChapter,
  type TimelineSegment,
} from "@/components/meeting-notes/transcript-timeline";

interface TimelineTabProps {
  chapters: TimelineChapter[];
  currentTime: number;
  hasRecording: boolean;
  onOpenTranscript: (segmentIndex: number) => void;
  onSeek: (seconds: number) => void;
  segments: TimelineSegment[];
  speakerStats: SpeakerStat[];
}

/**
 * Chapters are derived from the stored transcript segments (speaker turns plus
 * silence gaps), so every row points at a real utterance. Clicking a row seeks
 * the recording when there is one, and always jumps the transcript column.
 */
export function TimelineTab({
  chapters,
  currentTime,
  hasRecording,
  onOpenTranscript,
  onSeek,
  segments,
  speakerStats,
}: TimelineTabProps) {
  if (segments.length === 0) {
    return (
      <EmptyState
        className="py-8"
        description="Chapters are built from the diarized transcript. They appear once transcription finishes for this meeting."
        icon={<ListTree aria-hidden="true" className="size-5" />}
        media="featured-icon"
        size="sm"
        title="No timeline yet"
      />
    );
  }

  const starts = segments
    .map((segment) => segment.startSeconds)
    .filter((value): value is number => value !== null);
  const spanStart = starts.length > 0 ? Math.min(...starts) : null;
  const spanEnd = starts.length > 0 ? Math.max(...starts) : null;
  const span =
    spanStart !== null && spanEnd !== null ? Math.max(1, spanEnd - spanStart) : null;
  // Same identity rule as the stats, so each mark lands on its speaker's row.
  const speakerKeys = speakerIdentityKeys(segments);

  const activeChapterId = chapters.find((chapter, position) => {
    if (chapter.startSeconds === null) return false;
    const next = chapters.slice(position + 1).find((item) => item.startSeconds !== null);
    const upperBound = next?.startSeconds ?? Number.POSITIVE_INFINITY;
    return currentTime >= chapter.startSeconds && currentTime < upperBound;
  })?.id;

  return (
    <div className="flex flex-col gap-5">
      {span !== null && speakerStats.length > 0 ? (
        <section aria-label="When each person spoke" className="flex flex-col gap-3">
          {speakerStats.map((stat) => {
            const marks = segments
              .filter(
                (segment) =>
                  segment.startSeconds !== null &&
                  speakerKeys.get(segment.index) === stat.key,
              )
              .map((segment) => ({
                index: segment.index,
                position: ((segment.startSeconds! - spanStart!) / span) * 100,
              }));

            return (
              <div key={stat.key}>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
                    <span
                      aria-hidden="true"
                      className={`size-2 shrink-0 rounded-full ${stat.colorClass}`}
                    />
                    <span className="truncate">{stat.speaker}</span>
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                    {stat.share}%
                  </span>
                </div>
                <div className="relative mt-1.5 h-2 w-full overflow-hidden rounded-full bg-border">
                  {marks.map((mark) => (
                    <span
                      className={`absolute top-0 h-full w-[5%] rounded-full ${stat.colorClass}`}
                      key={mark.index}
                      style={{
                        insetInlineStart: `${Math.min(95, Math.max(0, mark.position))}%`,
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      ) : null}

      <ol aria-label="Meeting chapters" className="flex flex-col gap-1">
        {chapters.map((chapter) => {
          const seekable = hasRecording && chapter.startSeconds !== null;

          return (
            <li key={chapter.id}>
              <div
                className={`rounded-lg border px-3 py-2.5 ${
                  activeChapterId === chapter.id
                    ? "border-primary bg-surface-1"
                    : "border-transparent"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <Button
                    appearance="ghost"
                    aria-label={
                      seekable
                        ? `Play from ${formatClock(chapter.startSeconds)}`
                        : `Open transcript at ${chapter.title}`
                    }
                    className="mt-0.5 shrink-0"
                    onClick={() => {
                      if (seekable) {
                        onSeek(chapter.startSeconds!);
                      }
                      onOpenTranscript(chapter.segmentIndexes[0]);
                    }}
                    size="icon-xs"
                    variant="secondary"
                  >
                    {seekable ? (
                      <Play aria-hidden="true" />
                    ) : (
                      <Quote aria-hidden="true" />
                    )}
                  </Button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="min-w-0 text-sm font-semibold">{chapter.title}</p>
                      {chapter.startSeconds !== null ? (
                        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                          {formatClock(chapter.startSeconds)}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {chapter.speakers.slice(0, 3).map((speaker) => (
                        <Badge color="secondary" key={speaker} size="sm" variant="soft">
                          {speaker}
                        </Badge>
                      ))}
                      {chapter.speakers.length > 3 ? (
                        <span className="text-xs text-muted-foreground">
                          +{chapter.speakers.length - 3}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
