import { useState, type ComponentRef, type ReactNode, type Ref } from "react";
import {
  Pressable as NativePressable,
  type PressableProps as NativePressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { haptics, type HapticName } from "./haptics";
import { useMotion, useTheme } from "./theme";
import { motion } from "./tokens";

const AnimatedPressable = Animated.createAnimatedComponent(NativePressable);

export type PressFeedback = "scale" | "highlight" | "opacity" | "none";

export interface PressableProps extends Omit<NativePressableProps, "children" | "style"> {
  children?: ReactNode;
  /**
   * - `scale`: buttons and cards shrink to 0.97 while held.
   * - `highlight`: list rows tint their background while held (iOS table style).
   * - `opacity`: text links and header icons dim while held.
   */
  feedback?: PressFeedback;
  /** Played with `onPress` (on release), so sliding off cancels both. */
  haptic?: HapticName;
  /** Background while held, for `highlight`. Defaults to `surfacePressed`. */
  highlightColor?: string;
  ref?: Ref<ComponentRef<typeof NativePressable>>;
  style?: StyleProp<ViewStyle>;
}

/**
 * Base for every tappable surface. Feedback starts the moment a finger lands,
 * the action runs on release, and springs are skipped under Reduce Motion.
 */
export function Pressable({
  accessibilityState,
  disabled,
  feedback = "scale",
  haptic,
  highlightColor,
  onPress,
  onPressIn,
  onPressOut,
  ref,
  style,
  ...rest
}: PressableProps) {
  const { colors } = useTheme();
  const { reduced } = useMotion();
  const pressed = useSharedValue(0);
  const tint = highlightColor ?? colors.surfacePressed;
  const animated = feedback === "scale" || feedback === "opacity";
  const [held, setHeld] = useState(false);

  const animatedStyle = useAnimatedStyle(() => {
    if (feedback === "scale") return { transform: [{ scale: 1 - (1 - motion.pressScale) * pressed.value }] };
    if (feedback === "opacity") return { opacity: 1 - 0.45 * pressed.value };
    return {};
  });

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled), ...accessibilityState }}
      disabled={disabled}
      onPress={(event) => {
        if (haptic) haptics[haptic]();
        onPress?.(event);
      }}
      onPressIn={(event) => {
        if (animated) pressed.value = reduced ? withTiming(1, { duration: 0 }) : withSpring(1, motion.spring.press);
        else if (feedback === "highlight") setHeld(true);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        if (animated) pressed.value = reduced ? withTiming(0, { duration: 0 }) : withSpring(0, motion.spring.press);
        else if (feedback === "highlight") setHeld(false);
        onPressOut?.(event);
      }}
      ref={ref}
      style={[style, held ? { backgroundColor: tint } : null, animated ? animatedStyle : null]}
      {...rest}
    />
  );
}
