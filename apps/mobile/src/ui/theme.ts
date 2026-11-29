import { useColorScheme } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { palettes, type Palette } from "./tokens";

/** Colors for the current scheme (the System / Light / Dark choice is applied app-wide). */
export function useTheme(): { colors: Palette; isDark: boolean } {
  const isDark = useColorScheme() === "dark";
  return { colors: isDark ? palettes.dark : palettes.light, isDark };
}

/** `reduced` is true when Reduce Motion is on: skip movement, keep fades short. */
export function useMotion() {
  const reduced = useReducedMotion();
  return { reduced };
}
