import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { Icon, type IconName } from "./icon";
import { Pressable } from "./pressable";
import { useTheme } from "./theme";
import { hitTarget, radius, size as sizes } from "./tokens";

export interface IconButtonProps {
  /** Required: icon-only controls must say what they do ("Send", not "arrow"). */
  accessibilityLabel: string;
  disabled?: boolean;
  icon: IconName;
  iconSize?: number;
  onPress: () => void;
  size?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** `plain`: bare icon (headers). `tinted`: soft round fill. `filled`: accent circle (send, start call). */
  variant?: "plain" | "tinted" | "filled";
}

/** Round icon control. The visible circle may be small; the hit area is always 44 pt. */
export function IconButton({
  accessibilityLabel,
  disabled,
  icon,
  iconSize,
  onPress,
  size = sizes.iconButton,
  style,
  testID,
  variant = "plain",
}: IconButtonProps) {
  const { colors } = useTheme();
  const background =
    variant === "filled" ? (disabled ? colors.surfaceRaised : colors.accent) : variant === "tinted" ? colors.surfaceRaised : "transparent";
  const foreground =
    variant === "filled" ? (disabled ? colors.textDisabled : colors.onAccent) : disabled ? colors.textDisabled : variant === "plain" ? colors.accentText : colors.text;
  const slop = Math.max(0, (hitTarget - size) / 2);
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      feedback={variant === "plain" ? "opacity" : "scale"}
      haptic={variant === "filled" ? "tap" : undefined}
      hitSlop={{ bottom: slop, left: slop, right: slop, top: slop }}
      onPress={onPress}
      style={[styles.base, { backgroundColor: background, borderRadius: radius.pill, height: size, width: size }, style]}
      testID={testID}
    >
      <Icon color={foreground} name={icon} size={iconSize ?? Math.round(size * 0.5)} weight="semibold" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center" },
});
