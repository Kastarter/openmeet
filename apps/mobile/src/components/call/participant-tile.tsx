import { isTrackReference, useIsMuted, useIsSpeaking, useParticipantInfo, VideoTrack, type TrackReferenceOrPlaceholder } from "@livekit/react-native";
import { Track } from "livekit-client";
import { memo } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { handRaisedAt } from "@/lib/call/protocol";
import { useConnectionQuality, useParticipantAttributes } from "@/lib/call/use-participant";
import { Avatar, Icon, Pressable, Text } from "@/ui";
import { CALL } from "./theme";

export type TileVariant = "spotlight" | "grid" | "thumb";

/**
 * One person (camera) or one shared screen. Video when there is a live
 * track, else their avatar. A red ring while they speak, a hand badge while
 * their hand is up, the name tag with their mic state.
 */
export const ParticipantTile = memo(function ParticipantTile({
  onLongPress,
  onPress,
  pip,
  style,
  trackRef,
  variant,
}: {
  onLongPress?: () => void;
  onPress?: () => void;
  /** iOS picture in picture from this tile when the app goes to the background. */
  pip?: boolean;
  style?: StyleProp<ViewStyle>;
  trackRef: TrackReferenceOrPlaceholder;
  variant: TileVariant;
}) {
  const participant = trackRef.participant;
  const { identity, name } = useParticipantInfo({ participant });
  const speaking = useIsSpeaking(participant);
  const micMuted = useIsMuted({ participant, source: Track.Source.Microphone });
  const videoMuted = useIsMuted(trackRef);
  const attributes = useParticipantAttributes(participant);
  const quality = useConnectionQuality(participant);
  const screen = trackRef.source === Track.Source.ScreenShare;
  const showVideo = isTrackReference(trackRef) && Boolean(trackRef.publication.track) && !videoMuted;
  const displayName = name || identity || "Guest";
  const label = screen ? `${displayName}'s screen` : `${displayName}${participant.isLocal ? " (you)" : ""}`;
  const hand = handRaisedAt(attributes) !== null;
  const thumb = variant === "thumb";
  const poor = quality === "poor" || quality === "lost";

  const content = (
    <View
      accessibilityLabel={`${label}${speaking ? ", speaking" : ""}${micMuted && !screen ? ", muted" : ""}${hand ? ", hand raised" : ""}`}
      style={[styles.tile, thumb && styles.thumb, style]}
    >
      {showVideo ? (
        <VideoTrack
          iosPIP={pip ? { enabled: true, preferredSize: { height: 1280, width: 720 }, startAutomatically: true } : undefined}
          mirror={participant.isLocal && !screen}
          objectFit={screen ? "contain" : "cover"}
          style={StyleSheet.absoluteFill}
          trackRef={trackRef}
          zOrder={thumb ? 1 : 0}
        />
      ) : (
        <View style={styles.avatar}>
          <Avatar name={displayName} seed={identity} size={thumb ? 44 : variant === "spotlight" ? 112 : 72} />
          {variant === "spotlight" ? (
            <Text color={CALL.textSecondary} variant="callout">
              {participant.isLocal ? "Your camera is off" : `${displayName.split(" ")[0]}'s camera is off`}
            </Text>
          ) : null}
        </View>
      )}
      <View pointerEvents="none" style={[styles.ring, { borderColor: speaking && !screen ? CALL.speaking : CALL.tileBorder, borderWidth: speaking && !screen ? 2.5 : StyleSheet.hairlineWidth }]} />
      {hand ? (
        <View style={[styles.hand, thumb && styles.handThumb]}>
          <Text variant={thumb ? "caption" : "callout"}>✋</Text>
        </View>
      ) : null}
      {!thumb || !showVideo ? (
        <View style={[styles.nameTag, thumb && styles.nameTagThumb]}>
          {screen ? (
            <Icon color={CALL.text} name={{ android: "screen_share", ios: "rectangle.on.rectangle" }} size={11} />
          ) : micMuted ? (
            <Icon color={CALL.text} name={{ android: "mic_off", ios: "mic.slash.fill" }} size={11} />
          ) : speaking ? (
            <Icon color={CALL.speaking} name={{ android: "graphic_eq", ios: "waveform" }} size={11} />
          ) : null}
          <Text color={CALL.text} numberOfLines={1} style={styles.shrink} variant={thumb ? "caption" : "footnoteStrong"}>
            {thumb ? (participant.isLocal ? "You" : displayName.split(" ")[0]) : label}
          </Text>
          {poor && !thumb ? <Icon color={CALL.warning} name={{ android: "network_check", ios: "wifi.exclamationmark" }} size={11} /> : null}
        </View>
      ) : null}
    </View>
  );

  if (!onPress && !onLongPress) return content;
  return (
    <Pressable accessibilityHint={onPress ? "Shows this person large" : undefined} feedback="none" onLongPress={onLongPress} onPress={onPress} style={style}>
      {content}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  avatar: { alignItems: "center", flex: 1, gap: 12, justifyContent: "center" },
  hand: {
    alignItems: "center",
    backgroundColor: CALL.hand,
    borderRadius: 16,
    height: 32,
    justifyContent: "center",
    left: 10,
    position: "absolute",
    top: 10,
    width: 32,
  },
  handThumb: { borderRadius: 11, height: 22, left: 6, top: 6, width: 22 },
  nameTag: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    borderCurve: "continuous",
    borderRadius: 8,
    bottom: 10,
    flexDirection: "row",
    gap: 5,
    left: 10,
    maxWidth: "86%",
    paddingHorizontal: 8,
    paddingVertical: 4,
    position: "absolute",
  },
  nameTagThumb: { borderRadius: 6, bottom: 6, left: 6, paddingHorizontal: 6, paddingVertical: 2 },
  ring: { bottom: 0, left: 0, position: "absolute", right: 0, top: 0, borderCurve: "continuous", borderRadius: 18 },
  shrink: { flexShrink: 1 },
  thumb: { borderRadius: 14 },
  tile: { backgroundColor: CALL.tile, borderCurve: "continuous", borderRadius: 18, flex: 1, overflow: "hidden" },
});
