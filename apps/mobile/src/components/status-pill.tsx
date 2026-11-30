import { StyleSheet, View } from "react-native";
import { radius, space, Text, useTheme } from "@/ui";

export type StatusPillTone = "accent" | "danger" | "neutral" | "success" | "warning";

/** Soft badge with the web's sentence-case label (the kit's Tag uppercases). */
export function StatusPill({ label, tone }: { label: string; tone: StatusPillTone }) {
  const { colors } = useTheme();
  const [background, foreground] = {
    accent: [colors.accentSoft, colors.accentText],
    danger: [colors.dangerSoft, colors.danger],
    neutral: [colors.surfaceRaised, colors.textSecondary],
    success: [colors.successSoft, colors.success],
    warning: [colors.warningSoft, colors.warning],
  }[tone];
  return (
    <View style={[styles.pill, { backgroundColor: background }]}>
      <Text color={foreground} variant="captionStrong">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { borderCurve: "continuous", borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 3 },
});
