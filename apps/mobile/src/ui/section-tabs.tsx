import { ScrollView, StyleSheet, View } from "react-native";
import { formatCount } from "./badge";
import { Pressable } from "./pressable";
import { Text } from "./text";
import { useTheme } from "./theme";
import { CHROME_MAX_SCALE, hairline, radius, space } from "./tokens";

export type SectionTabOption<T extends string> = { value: T; label: string; badge?: number };

export interface SectionTabsProps<T extends string> {
  accessibilityLabel: string;
  onChange: (value: T) => void;
  options: SectionTabOption<T>[];
  testID?: string;
  value: T;
}

/** Pill row under a tab's large title that switches between that tab's sections. */
export function SectionTabs<T extends string>({ accessibilityLabel, onChange, options, testID, value }: SectionTabsProps<T>) {
  const { colors } = useTheme();
  return (
    <ScrollView
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="tablist"
      contentContainerStyle={styles.row}
      horizontal
      showsHorizontalScrollIndicator={false}
      testID={testID}
    >
      {options.map((option) => {
        const selected = option.value === value;
        const count = option.badge === undefined ? null : formatCount(option.badge);
        return (
          <Pressable
            accessibilityLabel={count ? `${option.label}, ${count}` : option.label}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            feedback="opacity"
            haptic="selection"
            hitSlop={PILL_SLOP}
            key={option.value}
            onPress={() => {
              if (!selected) onChange(option.value);
            }}
            style={[styles.pill, { backgroundColor: selected ? colors.accentSoft : colors.surface, borderColor: selected ? colors.accent : colors.separator }]}
            testID={testID ? `${testID}-${option.value}` : undefined}
          >
            <Text color={selected ? colors.accentText : colors.text} maxFontSizeMultiplier={CHROME_MAX_SCALE} numberOfLines={1} style={styles.label} variant="subhead">
              {option.label}
            </Text>
            {count ? (
              <View style={[styles.badge, { backgroundColor: selected ? colors.accent : colors.surfaceRaised }]}>
                <Text color={selected ? colors.onAccent : colors.textSecondary} maxFontSizeMultiplier={CHROME_MAX_SCALE} tabular variant="micro">
                  {count}
                </Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const PILL_SLOP = { bottom: 5, top: 5 };

const styles = StyleSheet.create({
  badge: { alignItems: "center", borderRadius: radius.pill, justifyContent: "center", minWidth: 18, paddingHorizontal: 5, paddingVertical: 1 },
  label: { fontWeight: "500" },
  pill: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: radius.pill,
    borderWidth: hairline,
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    minHeight: 34,
    paddingHorizontal: 14,
  },
  row: { gap: space.sm, paddingBottom: space.md, paddingHorizontal: 16 },
});
