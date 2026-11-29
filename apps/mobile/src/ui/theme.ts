import { createContext, createElement, useContext, type ReactNode } from "react";
import { useColorScheme, useWindowDimensions } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { INPUT_MAX_SCALE, LARGE_TEXT_SCALE, palettes, type Palette } from "./tokens";

const SchemeOverride = createContext<"dark" | "light" | null>(null);

/**
 * Forces one scheme for everything inside (sheets, menus, fields), whatever
 * the app's appearance. Calls use `scheme="dark"`.
 */
export function ForceScheme({ children, scheme }: { children: ReactNode; scheme: "dark" | "light" }) {
  return createElement(SchemeOverride.Provider, { value: scheme }, children);
}

/** Colors for the current scheme (the System / Light / Dark choice is applied app-wide). */
export function useTheme(): { colors: Palette; isDark: boolean } {
  const system = useColorScheme();
  const isDark = (useContext(SchemeOverride) ?? system) === "dark";
  return { colors: isDark ? palettes.dark : palettes.light, isDark };
}

/** `reduced` is true when Reduce Motion is on: skip movement, keep fades short. */
export function useMotion() {
  const reduced = useReducedMotion();
  return { reduced };
}

/**
 * True at the accessibility text sizes (AX1 and up). Rows stack their side
 * values under the title and side-by-side controls stack vertically, as iOS
 * does, instead of truncating.
 */
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale >= LARGE_TEXT_SCALE;
}

/**
 * Line height for a TextInput whose font scales up to `maxScale`. React
 * Native scales an input's font but not its lineHeight, so a fixed one clips
 * the text at large sizes.
 */
export function useInputLineHeight(lineHeight: number, maxScale = INPUT_MAX_SCALE) {
  const { fontScale } = useWindowDimensions();
  return Math.ceil(lineHeight * Math.min(Math.max(fontScale, 1), maxScale));
}
