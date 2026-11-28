"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  isTrackReference,
  useAudioPlayback,
  useConnectionQualityIndicator,
  useConnectionState,
  useIsMuted,
  useIsSpeaking,
  useParticipantAttributes,
  useParticipantInfo,
  useSpeakingParticipants,
  useTracks,
  VideoTrack,
  type TrackReferenceOrPlaceholder,
} from "@livekit/components-react";
import {
  ConnectionQuality,
  ConnectionState,
  Track,
  type Participant,
} from "livekit-client";
import { Avatar, Button, cn } from "@openmeet/ui";
import { Hand, LoaderCircle, MicOff, MonitorUp, Volume2, WifiOff } from "lucide-react";

import {
  HAND_RAISED_ATTRIBUTE,
  isAgentParticipant,
  isVisibleAgent,
  readParticipantProfile,
  VOICE_AGENT_LABEL,
} from "@/components/meeting/livekit-room";

export type MeetingStageLayout = "grid" | "speaker";

const TILE_GAP_PX = 8;
const TILE_ASPECT = 16 / 9;
const MAX_GRID_TILES = 25;
/**
 * The minimized widget (about 360x196) shows only the main tile. Phones keep
 * the full layout, so the cut-off is the widget's short height, not width.
 */
const COMPACT_STAGE_HEIGHT = 280;
/** The phone call bar's thumbnail: no name label, a small avatar. */
const TINY_STAGE_HEIGHT = 100;

function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState({ height: 0, width: 0 });

  useEffect(() => {
    const element = ref.current;

    if (!element || typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      const { height, width } = entry.contentRect;
      setSize((current) =>
        Math.abs(current.width - width) < 1 && Math.abs(current.height - height) < 1
          ? current
          : { height, width },
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, size] as const;
}

/** Picks the column count that gives the largest 16:9 tiles inside the box. */
export function bestGridColumns(count: number, width: number, height: number) {
  if (count <= 1 || width <= 0 || height <= 0) {
    return 1;
  }

  let bestColumns = 1;
  let bestArea = 0;

  for (let columns = 1; columns <= count; columns += 1) {
    const rows = Math.ceil(count / columns);
    const cellWidth = (width - TILE_GAP_PX * (columns - 1)) / columns;
    const cellHeight = (height - TILE_GAP_PX * (rows - 1)) / rows;
    const tileWidth = Math.min(cellWidth, cellHeight * TILE_ASPECT);
    const area = tileWidth * (tileWidth / TILE_ASPECT);

    if (area > bestArea) {
      bestArea = area;
      bestColumns = columns;
    }
  }

  return bestColumns;
}

function trackKey(trackRef: TrackReferenceOrPlaceholder) {
  return `${trackRef.participant.identity}:${trackRef.source}`;
}

function QualityBars({ participant, stalled }: { participant: Participant; stalled: boolean }) {
  const { quality } = useConnectionQualityIndicator({ participant });

  // Our own media watchdog outranks the server's score: the server can keep
  // reporting "good" through a media outage while signalling stays up.
  if (stalled || quality === ConnectionQuality.Lost) {
    return (
      <span
        aria-label="Connection lost"
        className="grid size-6 place-items-center rounded-md bg-black/55 text-red-300"
        role="img"
      >
        <WifiOff className="size-3.5" />
      </span>
    );
  }

  if (quality === ConnectionQuality.Unknown) {
    return null;
  }

  const level =
    quality === ConnectionQuality.Excellent ? 3 : quality === ConnectionQuality.Good ? 2 : 1;
  const tone =
    level === 3 ? "bg-emerald-400" : level === 2 ? "bg-amber-300" : "bg-red-400";

  return (
    <span
      aria-label={`Connection ${level === 3 ? "excellent" : level === 2 ? "good" : "poor"}`}
      className="flex h-6 items-end gap-[2px] rounded-md bg-black/55 px-1.5 pb-1.5 pt-1"
      data-quality={level}
      role="img"
    >
      {[1, 2, 3].map((bar) => (
        <span
          className={cn("w-[3px] rounded-full", bar <= level ? tone : "bg-white/30")}
          key={bar}
          style={{ height: `${bar * 3 + 2}px` }}
        />
      ))}
    </span>
  );
}

function ParticipantTile({
  className,
  compact = false,
  highlight,
  stalled = false,
  style,
  tiny = false,
  trackRef,
}: {
  className?: string;
  compact?: boolean;
  stalled?: boolean;
  tiny?: boolean;
  highlight: boolean;
  style?: CSSProperties;
  trackRef: TrackReferenceOrPlaceholder;
}) {
  const participant = trackRef.participant;
  const isScreenShare = trackRef.source === Track.Source.ScreenShare;
  const { name, identity } = useParticipantInfo({ participant });
  const { attributes } = useParticipantAttributes({ participant });
  const isSpeaking = useIsSpeaking(participant);
  const micMuted = useIsMuted({ participant, source: Track.Source.Microphone });
  const videoMuted = useIsMuted(trackRef);
  const hasVideo =
    isTrackReference(trackRef) &&
    !videoMuted &&
    (participant.isLocal || trackRef.publication.isSubscribed);
  const profile = readParticipantProfile(participant);
  const handRaised = Boolean(Number(attributes?.[HAND_RAISED_ATTRIBUTE] ?? 0));
  const displayName = isVisibleAgent(participant)
    ? VOICE_AGENT_LABEL
    : (name || identity || "Participant") + (participant.isLocal ? " (You)" : "");
  const avatarSize = tiny ? "sm" : compact ? "lg" : "2xl";

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-xl bg-[#16191d] ring-1 ring-inset ring-white/5",
        className,
      )}
      data-identity={identity}
      data-local={participant.isLocal ? "true" : "false"}
      data-mic={micMuted ? "off" : "on"}
      data-source={trackRef.source}
      data-speaking={isSpeaking ? "true" : "false"}
      data-stalled={stalled ? "true" : "false"}
      data-testid="call-tile"
      data-video={hasVideo ? "on" : "off"}
      style={style}
    >
      {hasVideo && isTrackReference(trackRef) ? (
        <VideoTrack
          className={cn(
            "absolute inset-0 size-full transition-opacity",
            stalled ? "opacity-40" : null,
            isScreenShare ? "object-contain" : "object-cover",
            participant.isLocal && !isScreenShare ? "-scale-x-100" : null,
          )}
          trackRef={trackRef}
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          {isScreenShare ? (
            <MonitorUp className="size-8 text-white/50" />
          ) : (
            <Avatar
              alt={isVisibleAgent(participant) ? VOICE_AGENT_LABEL : name || identity}
              className={cn(
                "shadow-lg",
                isSpeaking ? "ring-2 ring-primary ring-offset-2 ring-offset-[#16191d]" : null,
              )}
              fallback={isVisibleAgent(participant) ? "AI" : name || identity}
              shape="circle"
              size={avatarSize}
              softColor="slate"
              src={profile.avatarUrl ?? undefined}
            />
          )}
        </div>
      )}

      {/* An inset ring on the tile itself is painted under the video, so the
          active-speaker ring is its own layer above it. */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 z-[1] rounded-[inherit] ring-2 ring-inset ring-primary transition-opacity duration-150",
          highlight && isSpeaking && !isScreenShare ? "opacity-100" : "opacity-0",
        )}
        data-testid="call-tile-speaking-ring"
      />

      {!compact ? (
        <div className="pointer-events-none absolute end-2 top-2 flex items-center gap-1.5">
          {handRaised ? (
            <span
              aria-label="Hand raised"
              className="grid size-6 place-items-center rounded-md bg-amber-400 text-black"
              role="img"
            >
              <Hand className="size-3.5" />
            </span>
          ) : null}
          {!isScreenShare ? <QualityBars participant={participant} stalled={stalled} /> : null}
        </div>
      ) : null}

      {tiny ? null : (
      <div className="pointer-events-none absolute bottom-2 start-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-md bg-black/55 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm">
        {isScreenShare ? (
          <MonitorUp aria-hidden="true" className="size-3.5 shrink-0" />
        ) : micMuted ? (
          <MicOff aria-label="Microphone off" className="size-3.5 shrink-0 text-red-300" />
        ) : null}
        <span className="truncate">
          {isScreenShare ? `${name || identity} is presenting` : displayName}
        </span>
      </div>
      )}
    </div>
  );
}

/**
 * The live call stage. Rendered by `CallSessionProvider` inside the persistent
 * frame host, so it is never remounted by navigation; the provider only moves
 * the host over the room stage or the minimized widget.
 *
 * Layouts: adaptive grid, speaker (active speaker + filmstrip), and an
 * automatic screen-share focus layout whenever someone presents.
 */
export function MeetingStage({
  compactGrid = false,
  soloSpeaker = false,
  layout,
  mediaStalled = false,
  stalledIdentities,
}: {
  /** Gallery in a small minimized call: keep the grid instead of the main tile. */
  compactGrid?: boolean;
  /** Speaker in a minimized call: only the main tile, no filmstrip. */
  soloSpeaker?: boolean;
  layout: MeetingStageLayout;
  /** This client receives no media at all (its own network is down). */
  mediaStalled?: boolean;
  /** Remote participants whose media stopped arriving. */
  stalledIdentities?: ReadonlySet<string>;
}) {
  const isStalled = (trackRef: TrackReferenceOrPlaceholder) =>
    !trackRef.participant.isLocal &&
    (mediaStalled || Boolean(stalledIdentities?.has(trackRef.participant.identity)));
  const [containerRef, size] = useElementSize<HTMLDivElement>();
  const connectionState = useConnectionState();
  const { canPlayAudio, startAudio } = useAudioPlayback();
  const allCameraTracks = useTracks(
    [{ source: Track.Source.Camera, withPlaceholder: true }],
    { onlySubscribed: false },
  );
  // Agent participants (the "OpenMeet AI" captions agent) never get a tile.
  const cameraTracks = useMemo(() => {
    const people = allCameraTracks.filter(
      (trackRef) => !isAgentParticipant(trackRef.participant) || isVisibleAgent(trackRef.participant),
    );
    // Webinar attendees cannot publish, so their tiles are empty placeholders
    // that crowd out the hosts. Show the hosts only, once one is here.
    const presenters = people.filter(
      (trackRef) => trackRef.participant.attributes?.["openmeet.role"] !== "attendee",
    );
    return presenters.length > 0 ? presenters : people;
  }, [allCameraTracks]);
  const screenShareTracks = useTracks([Track.Source.ScreenShare], {
    onlySubscribed: false,
  });
  const speakers = useSpeakingParticipants();
  const [lastSpeakerIdentity, setLastSpeakerIdentity] = useState<string | null>(null);

  // Remember the most recent remote speaker so speaker view does not flicker
  // back to the first tile in every silence (state adjusted during render).
  const remoteSpeaker = speakers.find(
    (participant) => !participant.isLocal && !isAgentParticipant(participant),
  );
  if (remoteSpeaker && remoteSpeaker.identity !== lastSpeakerIdentity) {
    setLastSpeakerIdentity(remoteSpeaker.identity);
  }

  const compact = size.height > 0 && size.height < COMPACT_STAGE_HEIGHT;
  const tiny = size.height > 0 && size.height < TINY_STAGE_HEIGHT;
  const orderedCameras = useMemo(() => {
    // Local first in the grid, like every other call app; remote order is join order.
    return [...cameraTracks].sort((a, b) => {
      if (a.participant.isLocal !== b.participant.isLocal) {
        return a.participant.isLocal ? -1 : 1;
      }

      return (a.participant.joinedAt?.getTime() ?? 0) - (b.participant.joinedAt?.getTime() ?? 0);
    });
  }, [cameraTracks]);

  const presenting = screenShareTracks.at(-1) ?? null;
  const speakerTrack = useMemo(() => {
    const remote = orderedCameras.filter((trackRef) => !trackRef.participant.isLocal);
    return (
      remote.find((trackRef) => trackRef.participant.identity === lastSpeakerIdentity) ??
      remote[0] ??
      orderedCameras[0] ??
      null
    );
  }, [lastSpeakerIdentity, orderedCameras]);

  const focusTrack =
    presenting ?? (layout === "speaker" || (compact && !compactGrid) ? speakerTrack : null);
  const showFilmstrip = Boolean(focusTrack) && !compact && !soloSpeaker;
  const filmstrip = focusTrack
    ? orderedCameras.filter((trackRef) => trackKey(trackRef) !== trackKey(focusTrack))
    : [];
  const gridTracks = orderedCameras.slice(0, MAX_GRID_TILES);
  const hiddenCount = Math.max(0, orderedCameras.length - gridTracks.length);
  const gridWidth = Math.max(0, size.width - 16);
  const gridHeight = Math.max(0, size.height - 16);
  const columns = bestGridColumns(gridTracks.length, gridWidth, gridHeight);
  const rows = Math.ceil(gridTracks.length / columns);
  // Tiles keep 16:9 and the grid centres in the leftover space; on a narrow
  // portrait stage that is a stacked column, on a wide one a row.
  const cellWidth = (gridWidth - TILE_GAP_PX * (columns - 1)) / columns;
  const cellHeight = (gridHeight - TILE_GAP_PX * (rows - 1)) / rows;
  const tileWidth = Math.max(0, Math.floor(Math.min(cellWidth, cellHeight * TILE_ASPECT)));
  const tileHeight = Math.max(0, Math.floor(tileWidth / TILE_ASPECT));
  const fixedTiles = gridTracks.length > 1 && tileWidth > 0;
  // A short last row (3 people in a 2x2 grid) sits centred, as in Teams.
  const lastRowStart = (rows - 1) * columns;
  const lastRowShiftPx = fixedTiles
    ? ((columns - (gridTracks.length - lastRowStart)) * (tileWidth + TILE_GAP_PX)) / 2
    : 0;
  const sideFilmstrip = size.width >= 900;

  return (
    <div
      className="relative flex size-full flex-col bg-[#0b0d10] text-white"
      data-layout={focusTrack ? (presenting ? "screen-share" : "speaker") : "grid"}
      data-testid="meeting-stage"
      ref={containerRef}
    >
      {focusTrack ? (
        <div
          className={cn(
            "flex min-h-0 flex-1 gap-2",
            compact ? "p-0" : "p-2",
            sideFilmstrip ? "flex-row" : "flex-col",
          )}
        >
          <ParticipantTile
            className={cn("min-h-0 min-w-0 flex-1", compact ? "rounded-none" : null)}
            compact={compact}
            highlight={!presenting}
            stalled={isStalled(focusTrack)}
            tiny={tiny}
            trackRef={focusTrack}
          />
          {showFilmstrip && filmstrip.length > 0 ? (
            <div
              className={cn(
                "flex shrink-0 gap-2 overflow-auto",
                sideFilmstrip ? "w-56 flex-col" : "h-28 flex-row",
              )}
              data-testid="meeting-filmstrip"
            >
              {filmstrip.map((trackRef) => (
                <ParticipantTile
                  className={cn("shrink-0", sideFilmstrip ? "aspect-video w-full" : "aspect-video h-full")}
                  compact
                  highlight
                  key={trackKey(trackRef)}
                  stalled={isStalled(trackRef)}
                  trackRef={trackRef}
                />
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <div
          className="grid size-full min-h-0 flex-1 content-center justify-center p-2"
          style={{
            gap: TILE_GAP_PX,
            gridTemplateColumns: fixedTiles
              ? `repeat(${columns}, ${tileWidth}px)`
              : `repeat(${columns}, minmax(0, 1fr))`,
            gridTemplateRows: fixedTiles
              ? `repeat(${rows}, ${tileHeight}px)`
              : `repeat(${rows}, minmax(0, 1fr))`,
          }}
        >
          {gridTracks.map((trackRef, index) => (
            <ParticipantTile
              className="min-h-0 min-w-0"
              highlight={gridTracks.length > 1}
              key={trackKey(trackRef)}
              stalled={isStalled(trackRef)}
              style={
                lastRowShiftPx > 0 && index >= lastRowStart
                  ? { translate: `${lastRowShiftPx}px 0` }
                  : undefined
              }
              trackRef={trackRef}
            />
          ))}
          {hiddenCount > 0 ? (
            <p className="absolute bottom-3 end-3 rounded-md bg-black/60 px-2 py-1 text-xs">
              +{hiddenCount} more
            </p>
          ) : null}
        </div>
      )}

      {mediaStalled ||
      connectionState === ConnectionState.Reconnecting ||
      connectionState === ConnectionState.SignalReconnecting ? (
        <div
          aria-live="polite"
          className="absolute inset-x-0 top-3 z-10 mx-auto flex w-max items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-xs font-medium text-white shadow-lg"
          data-testid="meeting-stage-reconnecting"
          role="status"
        >
          <LoaderCircle className="size-3.5 animate-spin" />
          Reconnecting…
        </div>
      ) : null}

      {!canPlayAudio && !compact ? (
        <div className="absolute inset-x-0 bottom-4 z-10 flex justify-center">
          <Button
            onClick={() => void startAudio()}
            size="sm"
            startIcon={<Volume2 className="size-4" />}
            variant="primary"
          >
            Turn on meeting audio
          </Button>
        </div>
      ) : null}
    </div>
  );
}
