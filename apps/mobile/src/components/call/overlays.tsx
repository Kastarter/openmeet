import { useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { REACTION_TTL_MS, visibleCaptions, type CaptionLine, type FloatingReaction } from "@/lib/call/call-state";
import { Button, Icon, Text, useMotion } from "@/ui";
import { CALL } from "./theme";

/** The last caption lines over the video, with the translation under each when there is one. */
export function CaptionsOverlay({ captions, waiting }: { captions: CaptionLine[]; waiting: boolean }) {
  const lines = visibleCaptions(captions, 2);
  if (!lines.length && !waiting) return null;
  return (
    <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(160)} pointerEvents="none" style={styles.captions} testID="captions">
      {lines.length ? (
        lines.map((line) => (
          <View key={line.id} style={styles.captionLine}>
            <Text color={CALL.textSecondary} variant="captionStrong">
              {line.speakerName}
            </Text>
            <Text color={line.final ? CALL.text : "rgba(255,255,255,0.82)"} style={line.language === "ar" && styles.rtl} variant="callout">
              {line.text}
            </Text>
            {line.translation ? (
              <Text color={CALL.textSecondary} style={line.language === "en" && styles.rtl} variant="footnote">
                {line.translation}
              </Text>
            ) : null}
          </View>
        ))
      ) : (
        <Text color={CALL.textSecondary} variant="footnote">
          Captions are on. They appear when someone speaks.
        </Text>
      )}
    </Animated.View>
  );
}

/** Emoji reactions rising from the bottom, like the web's reaction overlay. */
export function ReactionsOverlay({ reactions }: { reactions: FloatingReaction[] }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {reactions.map((reaction) => (
        <RisingReaction key={reaction.key} reaction={reaction} />
      ))}
    </View>
  );
}

function RisingReaction({ reaction }: { reaction: FloatingReaction }) {
  const { height, width } = useWindowDimensions();
  const { reduced } = useMotion();
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(1, { duration: REACTION_TTL_MS - 200, easing: Easing.out(Easing.quad) });
  }, [progress]);
  const style = useAnimatedStyle(() => ({
    opacity: progress.value < 0.75 ? 1 : 1 - (progress.value - 0.75) / 0.25,
    transform: [{ translateY: reduced ? 0 : -progress.value * height * 0.45 }, { scale: reduced ? 1 : 0.8 + Math.min(progress.value * 4, 1) * 0.3 }],
  }));
  return (
    <Animated.View style={[styles.reaction, { left: 24 + reaction.lane * (width * 0.45) }, style]}>
      <Text style={styles.emoji}>{reaction.emoji}</Text>
      <View style={styles.reactionName}>
        <Text color={CALL.text} numberOfLines={1} variant="caption">
          {reaction.name}
        </Text>
      </View>
    </Animated.View>
  );
}

/** Host: someone is knocking. Admit or deny right here; "View" opens the queue. */
export function KnockBanner({
  count,
  name,
  onAdmit,
  onDeny,
  onView,
}: {
  count: number;
  name: string;
  onAdmit: () => void;
  onDeny: () => void;
  onView: () => void;
}) {
  return (
    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(160)} style={styles.knock} testID="knock-banner">
      <View style={styles.knockIcon}>
        <Icon color={CALL.text} name={{ android: "door_front", ios: "door.left.hand.open" }} size={16} />
      </View>
      <View style={styles.flex}>
        <Text color={CALL.text} numberOfLines={1} variant="subheadStrong">
          {count > 1 ? `${name} and ${count - 1} more want to join` : `${name} wants to join`}
        </Text>
        <Text color={CALL.textSecondary} variant="caption">
          Waiting room
        </Text>
      </View>
      {count > 1 ? (
        <Button label="View" onPress={onView} size="small" variant="secondary" />
      ) : (
        <>
          <Button accessibilityLabel={`Deny ${name}`} label="Deny" onPress={onDeny} size="small" testID="knock-deny" variant="secondary" />
          <Button accessibilityLabel={`Admit ${name}`} label="Admit" onPress={onAdmit} size="small" testID="knock-admit" />
        </>
      )}
    </Animated.View>
  );
}

/** A short notice pill at the top (reconnecting, recording, ask to unmute). */
export function NoticePill({ icon, text, tone = "neutral" }: { icon?: React.ComponentProps<typeof Icon>["name"]; text: string; tone?: "neutral" | "warning" | "danger" }) {
  const color = tone === "warning" ? CALL.warning : tone === "danger" ? CALL.accent : CALL.text;
  return (
    <Animated.View accessibilityLiveRegion="polite" entering={FadeIn.duration(160)} exiting={FadeOut.duration(160)} style={styles.pill}>
      {icon ? <Icon color={color} name={icon} size={13} /> : null}
      <Text color={CALL.text} variant="footnoteStrong">
        {text}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  captionLine: { gap: 1 },
  captions: {
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.66)",
    borderCurve: "continuous",
    borderRadius: 14,
    gap: 8,
    marginHorizontal: 16,
    maxWidth: 560,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  emoji: { fontSize: 40, lineHeight: 48 },
  flex: { flex: 1 },
  knock: {
    alignItems: "center",
    backgroundColor: CALL.chrome,
    borderColor: "rgba(255,255,255,0.08)",
    borderCurve: "continuous",
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: 10,
    marginHorizontal: 12,
    padding: 10,
  },
  knockIcon: { alignItems: "center", backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 16, height: 32, justifyContent: "center", width: 32 },
  pill: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: CALL.chrome,
    borderCurve: "continuous",
    borderRadius: 999,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  reaction: { alignItems: "center", bottom: 24, position: "absolute" },
  reactionName: { backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 8, maxWidth: 110, paddingHorizontal: 6, paddingVertical: 1 },
  rtl: { textAlign: "right", writingDirection: "rtl" },
});
