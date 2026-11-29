import { StyleSheet, View } from "react-native";
import { CHROME_MAX_SCALE, Icon, Pressable, Text, type IconName } from "@/ui";
import { CALL } from "./theme";

/**
 * Round call control. `active` inverts it (white with a dark glyph) for a
 * state you'd want to notice: muted, camera off, hand up.
 */
export function ControlButton({
  active,
  badge,
  danger,
  disabled,
  icon,
  label,
  onPress,
  showLabel = true,
  size = 56,
  testID,
}: {
  active?: boolean;
  badge?: number;
  danger?: boolean;
  disabled?: boolean;
  icon: IconName;
  label: string;
  onPress: () => void;
  showLabel?: boolean;
  size?: number;
  testID?: string;
}) {
  const background = danger ? CALL.leave : active ? CALL.controlActive : CALL.control;
  const foreground = active && !danger ? CALL.onLight : CALL.text;
  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ disabled, selected: active }}
        disabled={disabled}
        feedback="scale"
        haptic="tap"
        onPress={onPress}
        style={[styles.button, { backgroundColor: background, borderRadius: size / 2, height: size, opacity: disabled ? 0.35 : 1, width: size }]}
        testID={testID}
      >
        <Icon color={foreground} name={icon} size={Math.round(size * 0.4)} />
        {badge ? (
          <View style={styles.badge}>
            <Text color={CALL.onLight} tabular variant="micro">
              {badge > 9 ? "9+" : badge}
            </Text>
          </View>
        ) : null}
      </Pressable>
      {showLabel ? (
        <Text adjustsFontSizeToFit color={CALL.textSecondary} maxFontSizeMultiplier={CHROME_MAX_SCALE} minimumFontScale={0.75} numberOfLines={1} variant="caption">
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    backgroundColor: CALL.accent,
    borderColor: CALL.background,
    borderRadius: 10,
    borderWidth: 2,
    height: 20,
    justifyContent: "center",
    minWidth: 20,
    paddingHorizontal: 4,
    position: "absolute",
    right: -4,
    top: -4,
  },
  button: { alignItems: "center", justifyContent: "center" },
  wrap: { alignItems: "center", gap: 6, minWidth: 60 },
});
