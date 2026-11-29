import { StyleSheet, View } from "react-native";
import { Pressable } from "./pressable";
import { Text } from "./text";
import { useTheme } from "./theme";
import { CHROME_MAX_SCALE, radius, shadow, space } from "./tokens";

export interface SegmentedControlProps<T extends string> {
  accessibilityLabel: string;
  onChange: (value: T) => void;
  options: { label: string; value: T }[];
  value: T;
}

/** Two to four mutually exclusive views or settings. Selection is shown by a raised thumb, not by weight. */
export function SegmentedControl<T extends string>({ accessibilityLabel, onChange, options, value }: SegmentedControlProps<T>) {
  const { colors, isDark } = useTheme();
  return (
    <View accessibilityLabel={accessibilityLabel} accessibilityRole="tablist" style={[styles.track, { backgroundColor: colors.surfaceRaised }]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            accessibilityLabel={option.label}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            feedback="opacity"
            haptic="selection"
            // 34 pt segments; the slop reaches past the track to a 44 pt target.
            hitSlop={SEGMENT_SLOP}
            key={option.value}
            onPress={() => {
              if (!selected) onChange(option.value);
            }}
            style={[
              styles.segment,
              selected && [styles.selected, shadow.raised, { backgroundColor: isDark ? colors.surfacePressed : colors.surface }],
            ]}
          >
            <Text adjustsFontSizeToFit maxFontSizeMultiplier={CHROME_MAX_SCALE} minimumFontScale={0.8} numberOfLines={1} tone={selected ? "primary" : "secondary"} variant="subheadStrong">
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const SEGMENT_SLOP = { bottom: 5, top: 5 };

const styles = StyleSheet.create({
  segment: { alignItems: "center", borderRadius: radius.sm, flex: 1, justifyContent: "center", minHeight: 34, paddingHorizontal: space.sm },
  selected: { borderCurve: "continuous" },
  track: { borderCurve: "continuous", borderRadius: radius.md - 2, flexDirection: "row", gap: 2, padding: 2 },
});
