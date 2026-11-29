import { Platform, useColorScheme } from "react-native";

/**
 * OpenMeet colors for native screens. Brand red follows docs/BRAND.md: #D92D33
 * carries white text in light mode, #FF474C is the brand in dark mode.
 */
const light = {
  accent: "#D92D33",
  accentPressed: "#B91F25",
  accentSoft: "#FFEDEE",
  accentText: "#C8242A",
  background: "#FFFFFF",
  groupedBackground: "#F2F2F7",
  surface: "#FFFFFF",
  surfaceRaised: "#F4F4F6",
  bubbleSelf: "#FFEDEE",
  separator: "rgba(60, 60, 67, 0.16)",
  text: "#0B0B0C",
  textSecondary: "rgba(60, 60, 67, 0.72)",
  textTertiary: "rgba(60, 60, 67, 0.45)",
  onAccent: "#FFFFFF",
  success: "#16A34A",
  danger: "#DC2626",
  dangerSoft: "#FEE2E2",
  inputBackground: "#F2F2F7",
  callBackground: "#0B0B0C",
  tile: "#1C1C1F",
  codeBackground: "rgba(118, 118, 128, 0.12)",
};

const dark: typeof light = {
  accent: "#FF474C",
  accentPressed: "#FF6B6F",
  accentSoft: "rgba(255, 71, 76, 0.16)",
  accentText: "#FF6B6F",
  background: "#000000",
  groupedBackground: "#000000",
  surface: "#1C1C1E",
  surfaceRaised: "#2C2C2E",
  bubbleSelf: "rgba(255, 71, 76, 0.16)",
  separator: "rgba(84, 84, 88, 0.6)",
  text: "#F5F5F7",
  textSecondary: "rgba(235, 235, 245, 0.64)",
  textTertiary: "rgba(235, 235, 245, 0.36)",
  onAccent: "#0B0B0C",
  success: "#22C55E",
  danger: "#F87171",
  dangerSoft: "rgba(248, 113, 113, 0.16)",
  inputBackground: "#1C1C1E",
  callBackground: "#000000",
  tile: "#1C1C1F",
  codeBackground: "rgba(118, 118, 128, 0.24)",
};

export type Palette = typeof light;

export function useTheme() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  return { colors: isDark ? dark : light, isDark };
}

export const fonts = {
  mono: Platform.select({ android: "monospace", default: "Menlo" }),
};

/** Stable avatar colors so a person keeps one color everywhere. */
const AVATAR_COLORS = ["#D92D33", "#2563EB", "#7C3AED", "#0891B2", "#EA580C", "#059669", "#DB2777", "#4F46E5"];

export function avatarColor(seed: string) {
  // FNV-1a, so similar names still spread across the palette.
  let hash = 0x811c9dc5;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return AVATAR_COLORS[(hash >>> 0) % AVATAR_COLORS.length] ?? AVATAR_COLORS[0]!;
}
