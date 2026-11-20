"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import {
  Button,
  Card,
  EmptyState,
  Select,
  SelectItem,
} from "@openmeet/ui";
import {
  Download,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Video,
} from "lucide-react";

import { formatClock } from "@/components/meeting-notes/transcript-timeline";

export interface RecordingSummary {
  createdAt: string;
  durationSeconds: number | null;
  id: string;
  playbackUrl: string;
  sizeBytes: string;
  status: string;
}

export interface SeekRequest {
  /** Bumped on every request so repeat seeks to the same second still fire. */
  nonce: number;
  seconds: number;
}

interface RecordingVideoPanelProps {
  onDurationChange?: (seconds: number) => void;
  onTimeUpdate?: (seconds: number) => void;
  recordings: RecordingSummary[];
  seekRequest: SeekRequest | null;
}

const SKIP_SECONDS = 10;

/**
 * Plays a real uploaded meeting recording through the same-origin Range proxy at
 * `/api/recordings/[recordingId]/playback`. Nothing here fabricates a duration or
 * a poster frame: with no uploaded recording the panel says so.
 */
export function RecordingVideoPanel({
  onDurationChange,
  onTimeUpdate,
  recordings,
  seekRequest,
}: RecordingVideoPanelProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeId, setActiveId] = useState(() => recordings[0]?.id ?? "");
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [metadataDuration, setMetadataDuration] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);

  const active = useMemo(
    () => recordings.find((item) => item.id === activeId) ?? recordings[0],
    [activeId, recordings],
  );

  // The stored `durationSeconds` lets the scrubber render its full span before a
  // single byte of the Range-proxied MP4 arrives; loadedmetadata then corrects it.
  const duration =
    metadataDuration ??
    (active?.durationSeconds && active.durationSeconds > 0
      ? active.durationSeconds
      : null);

  const selectRecording = useCallback((nextId: string) => {
    setActiveId(nextId);
    setPlaying(false);
    setCurrentTime(0);
    setMetadataDuration(null);
    setFailed(false);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !seekRequest) return;

    // `timeupdate`/`seeked` report the landed position back into React state, so
    // the effect only drives the media element.
    video.currentTime = Math.max(0, seekRequest.seconds);
    void video.play().catch(() => {
      // Autoplay can be refused by the browser. The playhead has still moved to
      // the requested position, so leave the player paused instead of erroring.
    });
  }, [seekRequest]);

  const togglePlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      if (video.ended) {
        video.currentTime = 0;
      }
      void video.play().catch(() => setFailed(true));
      return;
    }

    video.pause();
  }, []);

  const skip = useCallback(
    (deltaSeconds: number) => {
      const video = videoRef.current;
      if (!video) return;
      const next = Math.max(0, video.currentTime + deltaSeconds);
      video.currentTime = duration ? Math.min(next, duration) : next;
    },
    [duration],
  );

  const handleScrub = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    const next = Number(event.target.value);
    if (!video || !Number.isFinite(next)) return;
    video.currentTime = next;
    setCurrentTime(next);
  }, []);

  const requestFullscreen = useCallback(() => {
    void videoRef.current?.requestFullscreen?.().catch(() => {
      // Fullscreen is a progressive enhancement; inline playback continues.
    });
  }, []);

  if (recordings.length === 0 || !active) {
    return (
      <Card padding="none" className="overflow-hidden">
        <EmptyState
          className="px-5 py-8"
          description="Nothing was recorded for this meeting, or the recording has not finished uploading. The summary, transcript and tasks below come from the meeting transcript and do not need a recording."
          icon={<Video aria-hidden="true" className="size-5" />}
          media="featured-icon"
          size="sm"
          title="No recording to play"
        />
      </Card>
    );
  }

  const ended = duration !== null && currentTime > 0 && currentTime >= duration;
  const downloadHref = `${active.playbackUrl}${active.playbackUrl.includes("?") ? "&" : "?"}download=1`;

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="relative aspect-video w-full bg-black">
        <video
          className="size-full object-contain"
          onDurationChange={(event) => {
            const value = event.currentTarget.duration;
            if (Number.isFinite(value) && value > 0) {
              setMetadataDuration(value);
              onDurationChange?.(value);
            }
          }}
          onEnded={() => setPlaying(false)}
          onSeeked={(event) => setCurrentTime(event.currentTarget.currentTime)}
          onError={() => setFailed(true)}
          onPause={() => setPlaying(false)}
          onPlay={() => {
            setFailed(false);
            setPlaying(true);
          }}
          onTimeUpdate={(event) => {
            const value = event.currentTarget.currentTime;
            setCurrentTime(value);
            onTimeUpdate?.(value);
          }}
          playsInline
          preload="metadata"
          ref={videoRef}
          src={active.playbackUrl}
        />
        <Button
          appearance="ghost"
          aria-label="Play recording full screen"
          className="absolute end-3 top-3 text-white hover:bg-white/15 hover:text-white"
          onClick={requestFullscreen}
          size="icon-sm"
          variant="secondary"
        >
          <Maximize2 aria-hidden="true" />
        </Button>
      </div>

      <div className="flex flex-col gap-2 border-t border-border-subtle bg-card px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <Button
            aria-label={
              playing ? "Pause recording" : ended ? "Replay recording" : "Play recording"
            }
            onClick={togglePlayback}
            shape="round"
            size="icon-sm"
          >
            {playing ? (
              <Pause aria-hidden="true" />
            ) : ended ? (
              <RotateCcw aria-hidden="true" />
            ) : (
              <Play aria-hidden="true" />
            )}
          </Button>
          <Button
            appearance="ghost"
            aria-label={`Back ${SKIP_SECONDS} seconds`}
            onClick={() => skip(-SKIP_SECONDS)}
            size="icon-sm"
            variant="secondary"
          >
            <SkipBack aria-hidden="true" />
          </Button>
          <Button
            appearance="ghost"
            aria-label={`Forward ${SKIP_SECONDS} seconds`}
            onClick={() => skip(SKIP_SECONDS)}
            size="icon-sm"
            variant="secondary"
          >
            <SkipForward aria-hidden="true" />
          </Button>

          <span className="w-11 shrink-0 text-right text-xs tabular-nums text-secondary-foreground">
            {formatClock(currentTime)}
          </span>
          <input
            aria-label="Seek within the recording"
            aria-valuetext={formatClock(currentTime)}
            className="h-1.5 min-w-0 flex-1 cursor-pointer rounded-full bg-border accent-[var(--primary)]"
            max={duration ?? 0}
            min={0}
            onChange={handleScrub}
            step={0.5}
            type="range"
            value={Math.min(currentTime, duration ?? 0)}
          />
          <span className="w-11 shrink-0 text-xs tabular-nums text-secondary-foreground">
            {formatClock(duration)}
          </span>

          <a
            aria-label="Download recording"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-secondary-foreground hover:bg-muted hover:text-foreground"
            download
            href={downloadHref}
          >
            <Download aria-hidden="true" className="size-4" />
          </a>
        </div>

        {recordings.length > 1 ? (
          <Select
            aria-label="Choose recording"
            onValueChange={selectRecording}
            value={active.id}
          >
            {recordings.map((recording, index) => (
              <SelectItem key={recording.id} value={recording.id}>
                {`Recording ${index + 1}`}
                {recording.durationSeconds
                  ? ` · ${formatClock(recording.durationSeconds)}`
                  : ""}
              </SelectItem>
            ))}
          </Select>
        ) : null}

        {failed ? (
          <p
            aria-live="polite"
            className="text-xs leading-relaxed text-destructive"
            role="status"
          >
            This recording could not be played here. It may be password protected
            or still uploading.
          </p>
        ) : null}
      </div>
    </Card>
  );
}
