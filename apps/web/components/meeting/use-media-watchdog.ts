"use client";

import { useEffect, useState } from "react";
import {
  ConnectionQuality,
  RoomEvent,
  Track,
  VideoQuality,
  type RemoteParticipant,
  type RemoteTrack,
  type Room,
} from "livekit-client";

import { isAgentParticipant } from "@/components/meeting/livekit-room";

/** No inbound bytes from live (unmuted, subscribed) tracks for this long = stalled. */
const STALL_MS = 3_000;
/** Inbound audio loss above this over the last few seconds counts as a starved downlink. */
const AUDIO_LOSS_DEGRADED = 0.05;
/** Stay on low video this long after the network looks fine again, so it does not flap. */
const RECOVER_MS = 10_000;
const LOSS_WINDOW = 4;
const STATS_TIMEOUT_MS = 1_500;

type Sample = { bytes: number; lost: number; received: number };

type PeerState = {
  bytes: number;
  lastProgressAt: number;
  history: Array<{ lost: number; received: number }>;
};

export type MediaWatchdogState = {
  /** Every live remote track has stopped delivering media: this client's network is down. */
  mediaStalled: boolean;
  /** Remote participants whose live tracks stopped delivering media while others still do. */
  stalledIdentities: ReadonlySet<string>;
  /** Remote video is held at the lowest layer so audio keeps the bandwidth. */
  videoLimited: boolean;
};

const EMPTY: ReadonlySet<string> = new Set();
const IDLE: MediaWatchdogState = { mediaStalled: false, stalledIdentities: EMPTY, videoLimited: false };

async function sampleParticipant(participant: RemoteParticipant): Promise<Sample | null> {
  let live = false;
  const sample: Sample = { bytes: 0, lost: 0, received: 0 };

  for (const publication of participant.trackPublications.values()) {
    const track = publication.track as RemoteTrack | undefined;
    if (!publication.isSubscribed || publication.isMuted || !track?.receiver) {
      continue;
    }
    const isAudio = publication.kind === Track.Kind.Audio;
    // Video the SFU paused (congestion) or adaptive stream turned off (tile
    // hidden) legitimately stops flowing; it says nothing about the network.
    if (
      !isAudio &&
      (!publication.isEnabled || track.streamState === Track.StreamState.Paused)
    ) {
      continue;
    }
    // A receiver torn down mid-call can leave getStats pending; never let one
    // stuck call freeze the whole watchdog.
    const stats = await Promise.race([
      track.receiver.getStats().catch(() => null),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), STATS_TIMEOUT_MS)),
    ]);
    if (!stats) continue;
    stats.forEach((entry: { type: string; bytesReceived?: number; packetsLost?: number; packetsReceived?: number }) => {
      if (entry.type !== "inbound-rtp") return;
      sample.bytes += entry.bytesReceived ?? 0;
      if (isAudio) {
        sample.lost += entry.packetsLost ?? 0;
        sample.received += entry.packetsReceived ?? 0;
      }
    });
    if (isAudio || publication.source === Track.Source.Camera) {
      live = true;
    }
  }

  return live ? sample : null;
}

function setRemoteVideoLimit(room: Room, limited: boolean) {
  for (const participant of room.remoteParticipants.values()) {
    for (const publication of participant.videoTrackPublications.values()) {
      // Screen shares carry content people read; leave them to the SFU.
      if (publication.source === Track.Source.Camera) {
        publication.setVideoQuality(limited ? VideoQuality.LOW : VideoQuality.HIGH);
      }
    }
  }
}

/**
 * Watches inbound media once a second.
 *
 * - The server's connection-quality updates arrive over signalling, so a
 *   media-only outage can look "connected" for a long time. A stall in every
 *   live track means this client is cut off; a stall in one participant's
 *   tracks means that person is.
 * - When the downlink is starved (local quality poor, or inbound audio loss
 *   above 5%) remote camera video is capped at the lowest simulcast layer so
 *   audio keeps priority; the SFU may also pause it (`allow_pause`).
 */
export function useMediaWatchdog(room: Room | null, active: boolean): MediaWatchdogState {
  const [state, setState] = useState<MediaWatchdogState>(IDLE);

  useEffect(() => {
    if (!room || !active) {
      return;
    }

    let cancelled = false;
    let running = false;
    let limited = false;
    let healthySince = 0;
    let localPoor = false;
    const peers = new Map<string, PeerState>();

    const onQuality = (quality: ConnectionQuality, participant: { isLocal: boolean }) => {
      if (participant.isLocal && quality !== ConnectionQuality.Unknown) {
        localPoor = quality === ConnectionQuality.Poor || quality === ConnectionQuality.Lost;
      }
    };
    const onSubscribed = () => {
      if (limited) setRemoteVideoLimit(room, true);
    };
    room.on(RoomEvent.ConnectionQualityChanged, onQuality);
    room.on(RoomEvent.TrackSubscribed, onSubscribed);

    const tick = async () => {
      if (running) return;
      running = true;
      try {
        const now = Date.now();
        const stalled = new Set<string>();
        let liveCount = 0;
        let lost = 0;
        let received = 0;

        for (const participant of room.remoteParticipants.values()) {
          if (isAgentParticipant(participant)) continue;
          const sample = await sampleParticipant(participant);
          if (cancelled) return;
          if (!sample) {
            peers.delete(participant.identity);
            continue;
          }
          liveCount += 1;
          const peer = peers.get(participant.identity) ?? {
            bytes: sample.bytes,
            history: [],
            lastProgressAt: now,
          };
          if (sample.bytes > peer.bytes) {
            peer.lastProgressAt = now;
          }
          peer.bytes = sample.bytes;
          peer.history.push({ lost: sample.lost, received: sample.received });
          if (peer.history.length > LOSS_WINDOW + 1) peer.history.shift();
          peers.set(participant.identity, peer);

          if (now - peer.lastProgressAt >= STALL_MS) {
            stalled.add(participant.identity);
          }
          const first = peer.history[0];
          lost += Math.max(0, sample.lost - first.lost);
          received += Math.max(0, sample.received - first.received);
        }

        for (const identity of peers.keys()) {
          if (!room.remoteParticipants.has(identity)) peers.delete(identity);
        }

        const mediaStalled = liveCount > 0 && stalled.size === liveCount;
        const lossRatio = lost + received > 0 ? lost / (lost + received) : 0;
        const degraded = localPoor || lossRatio > AUDIO_LOSS_DEGRADED;

        if (degraded) {
          healthySince = 0;
          if (!limited) {
            limited = true;
            setRemoteVideoLimit(room, true);
          }
        } else if (limited) {
          healthySince ||= now;
          if (now - healthySince >= RECOVER_MS) {
            limited = false;
            setRemoteVideoLimit(room, false);
          }
        }

        setState((current) => {
          const others: ReadonlySet<string> = mediaStalled || stalled.size === 0 ? EMPTY : stalled;
          const sameSet =
            current.stalledIdentities.size === others.size &&
            [...others].every((identity) => current.stalledIdentities.has(identity));
          return current.mediaStalled === mediaStalled && sameSet && current.videoLimited === limited
            ? current
            : { mediaStalled, stalledIdentities: others, videoLimited: limited };
        });
      } finally {
        running = false;
      }
    };

    const interval = window.setInterval(() => void tick(), 1000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      room.off(RoomEvent.ConnectionQualityChanged, onQuality);
      room.off(RoomEvent.TrackSubscribed, onSubscribed);
      setState(IDLE);
    };
  }, [active, room]);

  return active && room ? state : IDLE;
}
