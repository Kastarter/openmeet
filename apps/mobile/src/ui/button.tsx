import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Icon, type IconName } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";
import { useTheme } from "./theme";
import { radius, size as sizes, space, type Palette } from "./tokens";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";
export type ButtonSize = "large" | "medium" | "small";

export interface ButtonProps {
  accessibilityHint?: string;
  accessibilityLabel?: string;
  disabled?: boolean;
  icon?: IconName;
  label: string;
  loading?: boolean;
  onPress: () => void;
  size?: ButtonSize;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /**
   * One `primary` per screen. `secondary` for the alternative, `ghost` for a
   * tertiary text action, `destructive` for delete or leave (never red-filled,
   * so it can't be mistaken for the primary).
   */
  variant?: ButtonVariant;
}

function colorsFor(variant: ButtonVariant, colors: Palette) {
  switch (variant) {
    case "primary":
      return { background: colors.accent, foreground: colors.onAccent };
    case "secondary":
      return { background: colors.surfaceRaised, foreground: colors.text };
    case "ghost":
      return { background: "transparent", foreground: colors.accentText };
    case "destructive":
      return { background: colors.dangerSoft, foreground: colors.danger };
  }
}

const HEIGHT: Record<ButtonSize, number> = {
  large: sizes.buttonLarge,
  medium: sizes.buttonMedium,
  small: sizes.buttonSmall,
};

export function Button({
  accessibilityHint,
  accessibilityLabel,
  disabled,
  icon,
  label,
  loading,
  onPress,
  size = "large",
  style,
  testID,
  variant = "primary",
}: ButtonProps) {
  const { colors } = useTheme();
  const inactive = Boolean(disabled || loading);
  const { background, foreground } = colorsFor(variant, colors);
  const muted = disabled && !loading;
  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ busy: Boolean(loading), disabled: inactive }}
      disabled={inactive}
      haptic={variant === "primary" ? "tap" : undefined}
      hitSlop={size === "small" ? 6 : size === "medium" ? 2 : undefined}
      onPress={onPress}
      style={[
        styles.base,
        {
          backgroundColor: muted && variant !== "ghost" ? colors.surfaceRaised : background,
          borderRadius: size === "small" ? radius.sm : radius.md,
          minHeight: HEIGHT[size],
          paddingHorizontal: size === "small" ? space.md : space.xl,
        },
        style,
      ]}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <View style={styles.content}>
          {icon ? <Icon color={muted ? colors.textDisabled : foreground} name={icon} size={size === "small" ? 14 : 17} weight="semibold" /> : null}
          <Text
            color={muted ? colors.textDisabled : foreground}
            numberOfLines={1}
            variant={size === "large" ? "headline" : size === "medium" ? "calloutStrong" : "subheadStrong"}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", borderCurve: "continuous", justifyContent: "center" },
  content: { alignItems: "center", flexDirection: "row", gap: space.sm },
});
