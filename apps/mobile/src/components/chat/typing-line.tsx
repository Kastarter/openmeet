import { StyleSheet } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import type { TypingUser } from "@/lib/realtime/use-room-events";
import { space, Text, useMotion } from "@/ui";

/** "Omar is typing…" above the composer. */
export function TypingLine({ users }: { users: TypingUser[] }) {
  const { reduced } = useMotion();
  if (users.length === 0) return null;
  const names = users.map((user) => user.name.split(" ")[0] || user.name);
  const label =
    names.length === 1 ? `${names[0]} is typing…` : names.length === 2 ? `${names[0]} and ${names[1]} are typing…` : "Several people are typing…";
  return (
    <Animated.View entering={reduced ? undefined : FadeIn.duration(160)} exiting={reduced ? undefined : FadeOut.duration(160)} style={styles.typing}>
      <Text accessibilityLiveRegion="polite" tone="secondary" variant="footnote">
        {label}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  typing: { paddingBottom: space.xs, paddingHorizontal: space.lg },
});
