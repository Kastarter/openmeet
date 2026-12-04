import { Text as NativeText, StyleSheet, type StyleProp, type TextProps as NativeTextProps, type TextStyle } from "react-native";
import { useTheme } from "./theme";
import { type as typeScale, withInter, type Palette, type TypeVariant } from "./tokens";

export type TextTone = "primary" | "secondary" | "tertiary" | "accent" | "danger" | "success" | "onAccent" | "disabled";

const TONE: Record<TextTone, keyof Palette> = {
  accent: "accentText",
  danger: "danger",
  disabled: "textDisabled",
  onAccent: "onAccent",
  primary: "text",
  secondary: "textSecondary",
  success: "success",
  tertiary: "textTertiary",
};

export interface TextProps extends NativeTextProps {
  /** Exact color; overrides `tone`. */
  color?: string;
  /** Digits of equal width, for times, counts and timers. */
  tabular?: boolean;
  tone?: TextTone;
  /** Uppercases the string (pair with `variant="overline"`). */
  uppercase?: boolean;
  variant?: TypeVariant;
}

/**
 * The only text component screens use. It applies a type-scale style, a theme
 * tone, and a per-style Dynamic Type cap so large accessibility sizes grow the
 * text without breaking dense rows.
 */
export function Text({ color, style, tabular, tone = "primary", uppercase, variant = "body", ...rest }: TextProps) {
  const { colors } = useTheme();
  const { maxScale, ...metrics } = typeScale[variant];
  const flat: TextStyle = StyleSheet.flatten([
    metrics,
    { color: color ?? colors[TONE[tone]] },
    tabular && { fontVariant: ["tabular-nums"] },
    uppercase && { textTransform: "uppercase" },
    style,
  ] as StyleProp<TextStyle>) ?? {};
  return <NativeText maxFontSizeMultiplier={maxScale} {...rest} style={withInter(flat)} />;
}
