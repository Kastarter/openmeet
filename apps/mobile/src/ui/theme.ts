import { createContext, createElement, useContext, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { palettes, type Palette } from "./tokens";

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
