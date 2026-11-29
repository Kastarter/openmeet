import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Icon, type IconName } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";
import { useTheme } from "./theme";
import { radius, space } from "./tokens";

export type BannerTone = "neutral" | "warning" | "danger" | "info";

export interface BannerProps {
  action?: { label: string; onPress: () => void };
  icon?: IconName;
  message?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  title: string;
  tone?: BannerTone;
  /** `pill`: compact floating capsule (connection state). `block`: full-width inline notice. */
  shape?: "pill" | "block";
}

/** A persistent notice about state (offline, read-only, waiting room). Not dismissed by time. */
export function Banner({ action, icon, message, shape = "block", style, testID, title, tone = "neutral" }: BannerProps) {
  const { colors, isDark } = useTheme();
  const palette = {
    danger: [colors.dangerSoft, colors.danger],
    info: [colors.infoSoft, colors.info],
    neutral: [isDark ? colors.surfaceRaised : "#1C1C21", isDark ? colors.text : "#FFFFFF"],
    warning: [colors.warningSoft, colors.warning],
  } as const;
  const [background, foreground] = palette[tone];
  const pill = shape === "pill";
  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[pill ? styles.pill : styles.block, { backgroundColor: background }, style]}
      testID={testID}
    >
      {icon ? <Icon color={foreground} name={icon} size={pill ? 13 : 16} weight="semibold" /> : null}
      <View style={pill ? styles.pillText : styles.blockText}>
        <Text color={foreground} numberOfLines={pill ? 1 : 2} variant={pill ? "footnoteStrong" : "subheadStrong"}>
          {title}
        </Text>
        {message && !pill ? (
          <Text color={foreground} style={styles.message} variant="footnote">
            {message}
          </Text>
        ) : null}
      </View>
      {action ? (
        <Pressable accessibilityLabel={action.label} feedback="opacity" hitSlop={10} onPress={action.onPress}>
          <Text color={foreground} style={styles.action} variant="footnoteStrong">
            {action.label}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  action: { textDecorationLine: "underline" },
  block: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: radius.md,
    flexDirection: "row",
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  blockText: { flex: 1 },
  message: { opacity: 0.85 },
  pill: {
    alignItems: "center",
    alignSelf: "center",
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: space.sm - 2,
    maxWidth: "92%",
    paddingHorizontal: space.md + 2,
    paddingVertical: space.sm - 1,
  },
  pillText: { flexShrink: 1 },
});
