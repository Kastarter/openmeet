import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Text } from "./text";
import { useTheme } from "./theme";
import { radius, space } from "./tokens";

/** 0 → null, 1–99 as is, then "99+". */
export function formatCount(count: number) {
  if (!Number.isFinite(count) || count <= 0) return null;
  return count > 99 ? "99+" : String(Math.floor(count));
}

/** Unread or mention count. Renders nothing for zero. */
export function CountBadge({ count, muted, style }: { count: number; muted?: boolean; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const label = formatCount(count);
  if (!label) return null;
  return (
    <View
      accessibilityLabel={`${label} unread`}
      style={[styles.count, { backgroundColor: muted ? colors.surfaceRaised : colors.accent }, style]}
    >
      <Text color={muted ? colors.textSecondary : colors.onAccent} tabular variant="micro">
        {label}
      </Text>
    </View>
  );
}

/** Small "something new" dot (bold channels with no mentions). */
export function Dot({ color, size = 8 }: { color?: string; size?: number }) {
  const { colors } = useTheme();
  return <View style={{ backgroundColor: color ?? colors.accent, borderRadius: size / 2, height: size, width: size }} />;
}

export type TagTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";

/** Category or state label ("Now", "Organizer", "Draft"). Not a count. */
export function Tag({ label, tone = "neutral" }: { label: string; tone?: TagTone }) {
  const { colors } = useTheme();
  const map = {
    accent: [colors.accentSoft, colors.accentText],
    danger: [colors.dangerSoft, colors.danger],
    info: [colors.infoSoft, colors.info],
    neutral: [colors.surfaceRaised, colors.textSecondary],
    success: [colors.successSoft, colors.success],
    warning: [colors.warningSoft, colors.warning],
  } as const;
  const [background, foreground] = map[tone];
  return (
    <View style={[styles.tag, { backgroundColor: background }]}>
      <Text color={foreground} uppercase variant="micro">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  count: {
    alignItems: "center",
    borderRadius: radius.pill,
    height: 20,
    justifyContent: "center",
    minWidth: 20,
    paddingHorizontal: 6,
  },
  tag: { alignSelf: "flex-start", borderRadius: radius.xs, paddingHorizontal: space.xs + 2, paddingVertical: 3 },
});
