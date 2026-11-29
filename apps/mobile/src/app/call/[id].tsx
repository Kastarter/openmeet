import {
  AudioSession,
  isTrackReference,
  LiveKitRoom,
  useConnectionState,
  useIsMuted,
  useIsSpeaking,
  useLocalParticipant,
  useParticipantInfo,
  useRoomContext,
  useTracks,
  VideoTrack,
  type TrackReferenceOrPlaceholder,
} from "@livekit/react-native";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ConnectionState, Track, type Participant } from "livekit-client";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@/components/avatar";
import { Icon, type IconName } from "@/components/icon";
import type { LiveKitGrant } from "@/lib/api";
import { ApiError, useSession } from "@/lib/session";

const CALL = {
  background: "#0B0B0C",
  control: "rgba(255,255,255,0.14)",
  controlActive: "#FFFFFF",
  leave: "#E5383B",
  speaking: "#FF474C",
  text: "#FFFFFF",
  textSecondary: "rgba(255,255,255,0.64)",
  tile: "#1C1C1F",
};

const ERROR_COPY: Record<string, string> = {
  admission_required: "This meeting has a waiting room. Ask the host to let you in, then try again.",
  ended: "This meeting has ended.",
  forbidden: "You don't have access to this meeting.",
  not_found: "This meeting no longer exists.",
  video_unavailable: "Video calls aren't set up on this server.",
};

export default function CallScreen() {
  const { id, slug, title } = useLocalSearchParams<{ id: string; slug: string; title?: string }>();
  const { api } = useSession();
  const insets = useSafeAreaInsets();
  const [grant, setGrant] = useState<LiveKitGrant | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await AudioSession.startAudioSession();
        // Tokens come only from the server's access-checked route; the mobile
        // app authenticates with the Better Auth session cookie.
        const next = await api<LiveKitGrant>(`/api/meetings/${encodeURIComponent(id)}/livekit/token`, {
          body: { slug },
          method: "POST",
        });
        if (!cancelled) setGrant(next);
      } catch (caught) {
        if (cancelled) return;
        const code = caught instanceof ApiError ? caught.code : undefined;
        setError((code && ERROR_COPY[code]) || (caught instanceof Error ? caught.message : "Could not join the call."));
      }
    })();
    return () => {
      cancelled = true;
      void AudioSession.stopAudioSession();
    };
  }, [api, id, slug]);

  if (!grant) {
    return (
      <View style={[styles.screen, styles.centered, { paddingTop: insets.top }]}>
        <StatusBar style="light" />
        <Text style={styles.connectingTitle}>{title ?? "Meeting"}</Text>
        {error ? (
          <>
            <Text style={styles.connectingText}>{error}</Text>
            <Pressable onPress={() => router.back()} style={[styles.pill, { backgroundColor: CALL.control }]}>
              <Text style={styles.pillText}>Close</Text>
            </Pressable>
          </>
        ) : (
          <>
            <ActivityIndicator color={CALL.text} style={styles.spinner} />
            <Text style={styles.connectingText}>Joining…</Text>
          </>
        )}
      </View>
    );
  }

  return (
    <LiveKitRoom
      audio={false}
      connect
      onDisconnected={() => {
        if (router.canGoBack()) router.back();
      }}
      onError={(caught) => setError(caught.message)}
      options={{ adaptiveStream: { pixelDensity: "screen" }, dynacast: true }}
      serverUrl={grant.url}
      token={grant.token}
      video={false}
    >
      <CallStage title={title ?? "Meeting"} />
    </LiveKitRoom>
  );
}

function isAgent(participant: Participant) {
  return participant.isAgent || participant.attributes["openmeet.role"] === "agent";
}

function CallStage({ title }: { title: string }) {
  const room = useRoomContext();
  const insets = useSafeAreaInsets();
  const state = useConnectionState();
  const { width } = useWindowDimensions();
  const { isCameraEnabled, isMicrophoneEnabled, localParticipant } = useLocalParticipant();
  const cameraTracks = useTracks([{ source: Track.Source.Camera, withPlaceholder: true }], { onlySubscribed: false });
  const tiles = useMemo(
    () =>
      cameraTracks
        .filter((trackRef) => !isAgent(trackRef.participant))
        // Remote people first, yourself last, like FaceTime and Meet.
        .sort((a, b) => Number(a.participant.isLocal) - Number(b.participant.isLocal)),
    [cameraTracks],
  );
  const [connectedAt, setConnectedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [cameraFront, setCameraFront] = useState(true);

  useEffect(() => {
    if (state === ConnectionState.Connected && connectedAt === null) setConnectedAt(Date.now());
  }, [connectedAt, state]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const elapsed = connectedAt ? Math.max(0, Math.floor((now - connectedAt) / 1000)) : 0;
  const clock = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`;
  const status =
    state === ConnectionState.Connected
      ? clock
      : state === ConnectionState.Reconnecting || state === ConnectionState.SignalReconnecting
        ? "Reconnecting…"
        : "Connecting…";

  const columns = tiles.length <= 2 ? 1 : 2;
  const gap = 8;
  const tileWidth = (width - 24 - gap * (columns - 1)) / columns;

  async function toggleMic() {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } catch {
      Alert.alert("Microphone unavailable", "Allow microphone access for OpenMeet in Settings.");
    }
  }

  async function toggleCamera() {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await localParticipant.setCameraEnabled(!isCameraEnabled, { facingMode: cameraFront ? "user" : "environment" });
    } catch {
      Alert.alert("Camera unavailable", "This device has no camera OpenMeet can use, or access is turned off in Settings.");
    }
  }

  async function flipCamera() {
    const track = localParticipant.getTrackPublication(Track.Source.Camera)?.videoTrack;
    if (!track) return;
    const next = !cameraFront;
    setCameraFront(next);
    await track.restartTrack({ facingMode: next ? "user" : "environment" }).catch(() => undefined);
  }

  async function leave() {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    await room.disconnect();
    if (router.canGoBack()) router.back();
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <View style={styles.flex}>
          <Text numberOfLines={1} style={styles.callTitle}>
            {title}
          </Text>
          <Text style={styles.callStatus}>
            {status} · {tiles.length} {tiles.length === 1 ? "person" : "people"}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.grid, { gap }]} style={styles.flex}>
        {tiles.length === 1 ? (
          <View style={styles.alone}>
            <Tile height={tileWidth * 1.25} trackRef={tiles[0]!} width={tileWidth} />
            <Text style={styles.aloneText}>Waiting for others to join</Text>
          </View>
        ) : (
          <View style={[styles.tiles, { gap }]}>
            {tiles.map((trackRef, index) => {
              // With an odd count in two columns, the last tile (you) spans the row.
              const wide = columns === 2 && tiles.length % 2 === 1 && index === tiles.length - 1;
              return (
                <Tile
                  height={columns === 1 ? tileWidth * 0.78 : wide ? tileWidth * 0.9 : tileWidth * 1.2}
                  key={`${trackRef.participant.identity}-${trackRef.source}`}
                  trackRef={trackRef}
                  width={wide ? width - 24 : tileWidth}
                />
              );
            })}
          </View>
        )}
      </ScrollView>

      <View style={[styles.controls, { paddingBottom: insets.bottom + 12 }]}>
        <ControlButton
          active={!isMicrophoneEnabled}
          icon={isMicrophoneEnabled ? { android: "mic", ios: "mic.fill" } : { android: "mic_off", ios: "mic.slash.fill" }}
          label={isMicrophoneEnabled ? "Mute" : "Unmute"}
          onPress={toggleMic}
        />
        <ControlButton
          active={!isCameraEnabled}
          icon={isCameraEnabled ? { android: "videocam", ios: "video.fill" } : { android: "videocam_off", ios: "video.slash.fill" }}
          label={isCameraEnabled ? "Stop video" : "Start video"}
          onPress={toggleCamera}
        />
        <ControlButton
          disabled={!isCameraEnabled}
          icon={{ android: "cameraswitch", ios: "arrow.triangle.2.circlepath.camera.fill" }}
          label="Flip"
          onPress={flipCamera}
        />
        <ControlButton danger icon={{ android: "call_end", ios: "phone.down.fill" }} label="Leave" onPress={leave} />
      </View>
    </View>
  );
}

function Tile({ height, trackRef, width }: { height: number; trackRef: TrackReferenceOrPlaceholder; width: number }) {
  const participant = trackRef.participant;
  const { name, identity } = useParticipantInfo({ participant });
  const speaking = useIsSpeaking(participant);
  const micMuted = useIsMuted({ participant, publication: undefined, source: Track.Source.Microphone });
  const cameraMuted = useIsMuted(trackRef);
  // Render the RTCView only once the track exists; an empty one logs warnings.
  const showVideo = isTrackReference(trackRef) && Boolean(trackRef.publication.track) && !cameraMuted;
  const label = `${name || identity || "Guest"}${participant.isLocal ? " (You)" : ""}`;

  return (
    <View
      accessibilityLabel={`${label}${speaking ? ", speaking" : ""}${micMuted ? ", muted" : ""}`}
      style={[styles.tile, { borderColor: speaking ? CALL.speaking : "transparent", height, width }]}
    >
      {showVideo ? (
        <VideoTrack mirror={participant.isLocal} objectFit="cover" style={StyleSheet.absoluteFill} trackRef={trackRef} />
      ) : (
        <View style={styles.tileAvatar}>
          <Avatar name={name || identity || "?"} size={Math.min(96, width * 0.36)} />
        </View>
      )}
      <View style={styles.nameTag}>
        {micMuted ? <Icon color={CALL.text} name={{ android: "mic_off", ios: "mic.slash.fill" }} size={12} /> : null}
        {speaking && !micMuted ? <Icon color={CALL.speaking} name={{ android: "graphic_eq", ios: "waveform" }} size={12} /> : null}
        <Text numberOfLines={1} style={styles.nameText}>
          {label}
        </Text>
      </View>
    </View>
  );
}

function ControlButton({
  active,
  danger,
  disabled,
  icon,
  label,
  onPress,
}: {
  active?: boolean;
  danger?: boolean;
  disabled?: boolean;
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  const background = danger ? CALL.leave : active ? CALL.controlActive : CALL.control;
  const foreground = active && !danger ? CALL.background : CALL.text;
  return (
    <View style={styles.control}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ disabled, selected: active }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.controlButton,
          { backgroundColor: background, opacity: disabled ? 0.35 : pressed ? 0.75 : 1 },
        ]}
      >
        <Icon color={foreground} name={icon} size={24} />
      </Pressable>
      <Text style={styles.controlLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  alone: { alignItems: "center", gap: 16 },
  aloneText: { color: CALL.textSecondary, fontSize: 15 },
  callStatus: { color: CALL.textSecondary, fontSize: 14, fontVariant: ["tabular-nums"], marginTop: 2 },
  callTitle: { color: CALL.text, fontSize: 18, fontWeight: "700" },
  centered: { alignItems: "center", gap: 12, justifyContent: "center", paddingHorizontal: 32 },
  connectingText: { color: CALL.textSecondary, fontSize: 16, lineHeight: 22, textAlign: "center" },
  connectingTitle: { color: CALL.text, fontSize: 24, fontWeight: "700", textAlign: "center" },
  control: { alignItems: "center", gap: 6, width: 72 },
  controlButton: { alignItems: "center", borderRadius: 32, height: 64, justifyContent: "center", width: 64 },
  controlLabel: { color: CALL.textSecondary, fontSize: 12, fontWeight: "500" },
  controls: { flexDirection: "row", justifyContent: "space-evenly", paddingHorizontal: 8, paddingTop: 14 },
  flex: { flex: 1 },
  grid: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 12, paddingVertical: 8 },
  nameTag: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 8,
    bottom: 8,
    flexDirection: "row",
    gap: 5,
    left: 8,
    maxWidth: "88%",
    paddingHorizontal: 8,
    paddingVertical: 4,
    position: "absolute",
  },
  nameText: { color: CALL.text, flexShrink: 1, fontSize: 13, fontWeight: "600" },
  pill: { borderRadius: 999, marginTop: 12, paddingHorizontal: 22, paddingVertical: 11 },
  pillText: { color: CALL.text, fontSize: 16, fontWeight: "600" },
  screen: { backgroundColor: CALL.background, flex: 1 },
  spinner: { marginTop: 12 },
  tile: {
    backgroundColor: CALL.tile,
    borderCurve: "continuous",
    borderRadius: 20,
    borderWidth: 3,
    overflow: "hidden",
  },
  tileAvatar: { alignItems: "center", flex: 1, justifyContent: "center" },
  tiles: { flexDirection: "row", flexWrap: "wrap" },
  topBar: { flexDirection: "row", paddingBottom: 10, paddingHorizontal: 20 },
});
