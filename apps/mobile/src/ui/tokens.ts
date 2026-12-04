import { Platform, StyleSheet, type TextStyle } from "react-native";

/**
 * OpenMeet design tokens for native screens. Every color, size and duration a
 * screen uses comes from here (through `useTheme()`), never a literal.
 *
 * Brand red follows docs/BRAND.md: #D92D33 carries white text in light mode,
 * #FF474C is the brand in dark mode. Neutrals, text, lines and status colors
 * mirror the web tokens in packages/ui/src/styles.css: pure neutral greys,
 * black/white text at 87/60/42/24% and lines at 8/10/14%. Dark `surface` is
 * the web card (white 3%) composited onto the #161616 background.
 */
const light = {
  // Brand
  accent: "#D92D33",
  accentPressed: "#B91F25",
  accentSoft: "#FDECEC",
  accentText: "#C3242A",
  onAccent: "#FFFFFF",
  /** A tile or chip sitting on an accent fill. */
  onAccentSubtle: "rgba(255, 255, 255, 0.2)",

  // Surfaces, back to front
  background: "#FFFFFF",
  groupedBackground: "#F5F5F5",
  surface: "#FFFFFF",
  surfaceRaised: "#F5F5F5",
  surfacePressed: "#EEEEEE",
  /** Bottom sheets, menus and toasts. */
  elevated: "#FFFFFF",
  backdrop: "rgba(0, 0, 0, 0.36)",
  /** Neutral banners and pills: dark on light, raised on dark. */
  inverseSurface: "#262626",
  inverseText: "#FFFFFF",

  // Lines
  separator: "rgba(0, 0, 0, 0.08)",
  border: "rgba(0, 0, 0, 0.10)",
  borderStrong: "rgba(0, 0, 0, 0.14)",

  // Text
  text: "rgba(0, 0, 0, 0.87)",
  textSecondary: "rgba(0, 0, 0, 0.60)",
  textTertiary: "rgba(0, 0, 0, 0.42)",
  textDisabled: "rgba(0, 0, 0, 0.24)",

  // Fields
  inputBackground: "#F5F5F5",
  inputBackgroundFocused: "#EEEEEE",
  placeholder: "rgba(0, 0, 0, 0.42)",

  // Status
  success: "#16A34A",
  successSoft: "rgba(22, 163, 74, 0.10)",
  warning: "#D97706",
  warningSoft: "rgba(217, 119, 6, 0.10)",
  danger: "#DC2626",
  dangerSoft: "rgba(220, 38, 38, 0.10)",
  info: "#0284C7",
  infoSoft: "rgba(2, 132, 199, 0.10)",
  presenceOnline: "#16A34A",
  presenceAway: "#D97706",
  presenceBusy: "#D92D33",
  presenceOffline: "#A3A3A3",

  // Content
  bubbleSelf: "#FDECEC",
  codeBackground: "rgba(0, 0, 0, 0.06)",
  mentionBackground: "rgba(217, 45, 51, 0.10)",
  skeleton: "#EEEEEE",
  skeletonHighlight: "#F5F5F5",

  // Calls stay dark in both schemes
  callBackground: "#0A0A0A",
  tile: "#1F1F1F",
};

export type Palette = typeof light;

const dark: Palette = {
  accent: "#FF474C",
  accentPressed: "#FF6B6F",
  accentSoft: "rgba(255, 71, 76, 0.15)",
  accentText: "#FF7276",
  /** docs/BRAND.md: dark mode puts a black foreground on #FF474C (6.3:1); white is only 3.4:1. Web: --primary-foreground. */
  onAccent: "#000000",
  onAccentSubtle: "rgba(0, 0, 0, 0.16)",

  background: "#161616",
  groupedBackground: "#161616",
  surface: "#1D1D1D",
  surfaceRaised: "#262626",
  surfacePressed: "#2E2E2E",
  elevated: "#1D1D1D",
  backdrop: "rgba(0, 0, 0, 0.56)",
  inverseSurface: "#262626",
  inverseText: "#F5F5F5",

  separator: "rgba(255, 255, 255, 0.08)",
  border: "rgba(255, 255, 255, 0.10)",
  borderStrong: "rgba(255, 255, 255, 0.14)",

  text: "rgba(255, 255, 255, 0.87)",
  textSecondary: "rgba(255, 255, 255, 0.60)",
  textTertiary: "rgba(255, 255, 255, 0.42)",
  textDisabled: "rgba(255, 255, 255, 0.24)",

  /** One step above `elevated`, so fields stay visible inside sheets. */
  inputBackground: "#262626",
  inputBackgroundFocused: "#2E2E2E",
  placeholder: "rgba(255, 255, 255, 0.42)",

  success: "#22C55E",
  successSoft: "rgba(34, 197, 94, 0.14)",
  warning: "#F59E0B",
  warningSoft: "rgba(245, 158, 11, 0.14)",
  danger: "#EF4444",
  dangerSoft: "rgba(239, 68, 68, 0.15)",
  info: "#0EA5E9",
  infoSoft: "rgba(14, 165, 233, 0.15)",
  presenceOnline: "#22C55E",
  presenceAway: "#F59E0B",
  presenceBusy: "#FF474C",
  presenceOffline: "#737373",

  bubbleSelf: "rgba(255, 71, 76, 0.14)",
  codeBackground: "rgba(255, 255, 255, 0.07)",
  mentionBackground: "rgba(255, 71, 76, 0.16)",
  skeleton: "#222222",
  skeletonHighlight: "#2C2C2C",

  callBackground: "#000000",
  tile: "#1F1F1F",
};

export const palettes = { dark, light } as const;

/**
 * Type scale. Sizes follow iOS text styles, tuned a step denser for a work
 * app (body is 16, not 17). Each style has its own tracking and a Dynamic Type
 * cap (`maxScale`): body text grows freely, dense chrome (badges, captions)
 * grows less so rows never break.
 */
export interface TypeStyle {
  fontSize: number;
  fontWeight: NonNullable<TextStyle["fontWeight"]>;
  letterSpacing: number;
  lineHeight: number;
  maxScale: number;
}

export const type = {
  largeTitle: { fontSize: 32, fontWeight: "700", letterSpacing: -0.6, lineHeight: 38, maxScale: 1.5 },
  title1: { fontSize: 26, fontWeight: "700", letterSpacing: -0.45, lineHeight: 32, maxScale: 1.6 },
  title2: { fontSize: 21, fontWeight: "700", letterSpacing: -0.3, lineHeight: 26, maxScale: 1.7 },
  title3: { fontSize: 18, fontWeight: "600", letterSpacing: -0.2, lineHeight: 23, maxScale: 1.8 },
  headline: { fontSize: 16, fontWeight: "600", letterSpacing: -0.15, lineHeight: 21, maxScale: 2 },
  body: { fontSize: 16, fontWeight: "400", letterSpacing: -0.15, lineHeight: 22, maxScale: 2.2 },
  bodyStrong: { fontSize: 16, fontWeight: "500", letterSpacing: -0.15, lineHeight: 22, maxScale: 2.2 },
  callout: { fontSize: 15, fontWeight: "400", letterSpacing: -0.1, lineHeight: 20, maxScale: 2 },
  calloutStrong: { fontSize: 15, fontWeight: "600", letterSpacing: -0.1, lineHeight: 20, maxScale: 2 },
  subhead: { fontSize: 14, fontWeight: "400", letterSpacing: -0.05, lineHeight: 19, maxScale: 1.9 },
  subheadStrong: { fontSize: 14, fontWeight: "600", letterSpacing: -0.05, lineHeight: 19, maxScale: 1.9 },
  footnote: { fontSize: 13, fontWeight: "400", letterSpacing: 0, lineHeight: 17, maxScale: 1.8 },
  footnoteStrong: { fontSize: 13, fontWeight: "600", letterSpacing: 0, lineHeight: 17, maxScale: 1.8 },
  caption: { fontSize: 12, fontWeight: "400", letterSpacing: 0.05, lineHeight: 16, maxScale: 1.6 },
  captionStrong: { fontSize: 12, fontWeight: "600", letterSpacing: 0.05, lineHeight: 16, maxScale: 1.6 },
  /** Uppercase section labels; tracking loosened for caps. */
  overline: { fontSize: 12, fontWeight: "600", letterSpacing: 0.6, lineHeight: 16, maxScale: 1.5 },
  /** Count badges. */
  micro: { fontSize: 11, fontWeight: "700", letterSpacing: 0.1, lineHeight: 13, maxScale: 1.3 },
} satisfies Record<string, TypeStyle>;

export type TypeVariant = keyof typeof type;

/**
 * Dynamic Type cap for text inside fixed chrome: header text buttons,
 * segmented controls, the week strip, inputs in bars. iOS caps its own bars
 * the same way; the content below keeps growing.
 */
export const CHROME_MAX_SCALE = 1.35;

/**
 * Dynamic Type cap for message and prompt inputs that sit in a bar above the
 * keyboard: large enough to read, small enough to leave room for the thread.
 * Pair it with `useInputLineHeight()`; a fixed lineHeight clips scaled text.
 */
export const INPUT_MAX_SCALE = 1.6;

/** Font scale where the accessibility sizes start (AX1). See `useLargeText()`. */
export const LARGE_TEXT_SCALE = 1.5;

/** 4 pt grid. Use these names, not raw numbers, for padding, margins and gaps. */
export const space = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

/** Screen gutter: content and row insets line up with it everywhere. */
export const gutter = space.lg;

/** Corner radii; use `borderCurve: "continuous"` (see `radiusStyle`) on iOS. */
export const radius = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

/** Minimum touch target (Apple HIG / Material). */
export const hitTarget = 44;

/** Standard control heights. */
export const size = {
  buttonLarge: 50,
  buttonMedium: 40,
  buttonSmall: 32,
  field: 48,
  iconButton: 36,
  rowMin: 52,
  avatarRow: 44,
  avatarMessage: 36,
} as const;

/**
 * Motion. Springs are the default for anything that moves (they keep a
 * finger's velocity and never feel timed); timing curves are for fades.
 * Every animation checks reduced motion through `useMotion()`.
 */
export const motion = {
  duration: { instant: 100, fast: 160, base: 220, slow: 320 },
  spring: {
    /** Press feedback: quick, no overshoot. */
    press: { damping: 40, mass: 0.6, stiffness: 700 },
    /** Sheets, toasts, banners entering. */
    gentle: { damping: 28, mass: 1, stiffness: 260 },
    /** Small pops (badges, checkmarks). */
    snappy: { damping: 18, mass: 0.8, stiffness: 420 },
  },
  pressScale: 0.97,
} as const;

/** Shared elevation for floating surfaces (sheets, toasts, menus). */
export const shadow = {
  floating: Platform.select({
    android: { elevation: 8 },
    default: {
      shadowColor: "#000000",
      shadowOffset: { height: 8, width: 0 },
      shadowOpacity: 0.14,
      shadowRadius: 24,
    },
  }),
  raised: Platform.select({
    android: { elevation: 2 },
    default: {
      shadowColor: "#000000",
      shadowOffset: { height: 1, width: 0 },
      shadowOpacity: 0.06,
      shadowRadius: 3,
    },
  }),
};

export const hairline = StyleSheet.hairlineWidth;

export const fonts = {
  mono: Platform.select({ android: "monospace", default: "Menlo" }),
};

/**
 * Inter, the web app's typeface. Each weight is its own static family (loaded
 * in app/_layout.tsx), because iOS cannot synthesize weights from one family.
 * Keys match the names passed to `useFonts`.
 */
export const interFamilies = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
} as const;

/** Maps a fontWeight to the matching Inter family (100-400 regular, 800+ bold). */
export function interFamily(weight: TextStyle["fontWeight"]): string {
  const numeric =
    weight === "bold" ? 700 : weight === "normal" || weight == null ? 400 : typeof weight === "number" ? weight : Number.parseInt(weight, 10) || 400;
  if (numeric >= 700) return interFamilies.bold;
  if (numeric >= 600) return interFamilies.semibold;
  if (numeric >= 500) return interFamilies.medium;
  return interFamilies.regular;
}

/**
 * Swaps fontWeight for the Inter family of that weight. A style that already
 * names a fontFamily (mono code spans) is left alone.
 */
export function withInter<T extends TextStyle>(style: T): T {
  if (style.fontFamily) return style;
  const { fontWeight, ...rest } = style;
  return { ...rest, fontFamily: interFamily(fontWeight) } as T;
}

/**
 * Settings-style icon tiles (`ListRowIcon tint`): saturated fills that carry a
 * white glyph at 3:1 or better in both schemes, so they never take a pastel
 * status color (dark `warning` and `success` are too light for white).
 */
export const tileColors = {
  blue: "#1F6FEB",
  gray: "#737373",
  green: "#1E9447",
  indigo: "#5B4FD6",
  orange: "#DD6B0B",
  purple: "#9445C9",
  red: "#DC2F33",
} as const;

export type TileTint = keyof typeof tileColors;

/** The glyph on a tile is white in both schemes. */
export const tileGlyph = "#FFFFFF";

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
