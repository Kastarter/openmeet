"use client";

import { useCallback, useState } from "react";
import { Button, EmptyState, toast } from "@openmeet/ui";
import { Play, RefreshCw, Scissors } from "lucide-react";

import { useNoteClips } from "@/components/meeting-notes/note-annotations";
import {
  formatClock,
  type TimelineSegment,
} from "@/components/meeting-notes/transcript-timeline";

interface ClipsTabProps {
  currentTime: number;
  hasRecording: boolean;
  meetingId: string;
  onOpenTranscript: (segmentIndex: number) => void;
  onSeek: (seconds: number) => void;
  segments: TimelineSegment[];
}

/**
 * Finds the transcript line that was being spoken at `seconds` so a captured clip
 * carries a real quote and speaker instead of a generic label.
 */
function segmentAt(segments: TimelineSegment[], seconds: number) {
  let match: TimelineSegment | null = null;

  for (const segment of segments) {
    if (segment.startSeconds === null) continue;
    if (segment.startSeconds <= seconds) {
      match = segment;
    } else {
      break;
    }
  }

  return match;
}

export function ClipsTab({
  currentTime,
  hasRecording,
  meetingId,
  onOpenTranscript,
  onSeek,
  segments,
}: ClipsTabProps) {
  const { clips, create, reload, status } = useNoteClips(meetingId);
  const [capturing, setCapturing] = useState(false);

  const capture = useCallback(async () => {
    if (capturing) return;
    const anchor = segmentAt(segments, currentTime);

    setCapturing(true);
    try {
      await create({
        caption: anchor?.text ?? "",
        speaker: anchor?.speaker ?? null,
        startSeconds: Math.max(0, currentTime),
        transcriptIndex: anchor?.index ?? null,
      });
      toast.success("Clip captured");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "That clip could not be saved.",
      );
    } finally {
      setCapturing(false);
    }
  }, [capturing, create, currentTime, segments]);

  return (
    <div className="flex flex-col gap-4">
      {status === "loading" ? (
        <p
          aria-live="polite"
          className="flex items-center gap-2 text-sm text-muted-foreground"
          role="status"
        >
          <RefreshCw aria-hidden="true" className="size-3.5 animate-spin" />
          Loading clips…
        </p>
      ) : null}

      {status === "error" ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-1 px-3 py-2.5">
          <p className="text-sm text-secondary-foreground">
            Clips could not be loaded.
          </p>
          <Button appearance="outline" onClick={reload} size="sm" variant="secondary">
            Retry
          </Button>
        </div>
      ) : null}

      {status === "unavailable" ? (
        <EmptyState
          className="py-8"
          description="Clip capture is not enabled on this environment yet, so no saved moments are shown."
          icon={<Scissors aria-hidden="true" className="size-5" />}
          media="featured-icon"
          size="sm"
          title="Clips are not available"
        />
      ) : null}

      {status === "ready" && clips.length === 0 ? (
        <EmptyState
          className="py-8"
          description="Play the recording, pause on the moment that matters, then capture it. The transcript line spoken at that second is saved with the clip."
          icon={<Scissors aria-hidden="true" className="size-5" />}
          media="featured-icon"
          size="sm"
          title="No clips captured yet"
        />
      ) : null}

      {clips.length > 0 ? (
        <ol className="flex flex-col gap-2">
          {clips.map((clip) => (
            <li key={clip.id}>
              <div className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-surface-1 px-3 py-2.5">
                <Button
                  appearance="ghost"
                  aria-label={`Play clip at ${formatClock(clip.startSeconds)}`}
                  className="mt-0.5 shrink-0"
                  disabled={!hasRecording}
                  onClick={() => {
                    onSeek(clip.startSeconds);
                    if (clip.transcriptIndex !== null) {
                      onOpenTranscript(clip.transcriptIndex);
                    }
                  }}
                  size="icon-xs"
                  variant="secondary"
                >
                  <Play aria-hidden="true" />
                </Button>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-baseline gap-x-2 text-xs text-muted-foreground">
                    {clip.speaker ? (
                      <span className="font-semibold text-foreground">
                        {clip.speaker}
                      </span>
                    ) : null}
                    <span className="tabular-nums">
                      {formatClock(clip.startSeconds)}
                    </span>
                    <span>· captured by {clip.capturedByName}</span>
                  </p>
                  {clip.caption ? (
                    <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-secondary-foreground">
                      {clip.caption}
                    </p>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : null}

      {status !== "unavailable" ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
          <span className="text-xs text-muted-foreground">
            {hasRecording
              ? `Playhead at ${formatClock(currentTime)}`
              : "Capture needs an uploaded recording."}
          </span>
          <Button
            disabled={!hasRecording || status === "loading"}
            loading={capturing}
            onClick={capture}
            size="sm"
            startIcon={<Scissors aria-hidden="true" />}
          >
            Capture this moment
          </Button>
        </div>
      ) : null}
    </div>
  );
}
