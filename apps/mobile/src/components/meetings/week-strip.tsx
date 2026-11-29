import { StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";
import { formatStripDay } from "@/lib/meetings/time";
import { CHROME_MAX_SCALE, haptics, Pressable, radius, space, Text, useTheme } from "@/ui";

/**
 * Seven days with the selected one filled and a dot under days that have
 * meetings. Swipe left or right for the next or previous week.
 */
export function WeekStrip({
  counts,
  days,
  onSelect,
  onShift,
  selected,
  timeZone,
  today,
}: {
  counts: Record<string, number>;
  days: string[];
  onSelect: (key: string) => void;
  onShift: (direction: 1 | -1) => void;
  selected: string;
  timeZone: string;
  today: string;
}) {
  const { colors } = useTheme();
  const fling = Gesture.Pan()
    .activeOffsetX([-24, 24])
    .failOffsetY([-12, 12])
    .onEnd((event) => {
      if (Math.abs(event.translationX) < 50 && Math.abs(event.velocityX) < 500) return;
      runOnJS(onShift)(event.translationX < 0 ? 1 : -1);
    });

  return (
    <GestureDetector gesture={fling}>
      <View accessibilityHint="Swipe for another week" style={styles.strip}>
        {days.map((key) => {
          const { day, weekday } = formatStripDay(key, timeZone);
          const isSelected = key === selected;
          const isToday = key === today;
          const count = counts[key] ?? 0;
          return (
            <Pressable
              accessibilityLabel={`${weekday} ${day}${isToday ? ", today" : ""}${count ? `, ${count} ${count === 1 ? "meeting" : "meetings"}` : ""}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              feedback="opacity"
              key={key}
              onPress={() => {
                haptics.selection();
                onSelect(key);
              }}
              style={styles.cell}
              testID={`day-${key}`}
            >
              <Text maxFontSizeMultiplier={CHROME_MAX_SCALE} style={styles.center} tone={isToday && !isSelected ? "accent" : "tertiary"} variant="captionStrong">
                {weekday.slice(0, 3).toUpperCase()}
              </Text>
              <View
                style={[
                  styles.circle,
                  isSelected && { backgroundColor: isToday ? colors.accent : colors.text },
                ]}
              >
                <Text
                  color={isSelected ? colors.background : isToday ? colors.accentText : colors.text}
                  maxFontSizeMultiplier={CHROME_MAX_SCALE}
                  style={styles.center}
                  tabular
                  variant={isSelected || isToday ? "headline" : "body"}
                >
                  {day}
                </Text>
              </View>
              <View style={[styles.dot, { backgroundColor: count ? (isSelected ? colors.textSecondary : colors.textTertiary) : "transparent" }]} />
            </Pressable>
          );
        })}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  cell: { alignItems: "center", flex: 1, gap: space.xs, paddingVertical: space.xs },
  center: { textAlign: "center" },
  circle: { alignItems: "center", borderCurve: "continuous", borderRadius: radius.pill, height: 38, justifyContent: "center", width: 38 },
  dot: { borderRadius: 2, height: 4, width: 4 },
  strip: { flexDirection: "row", paddingHorizontal: space.sm },
});
