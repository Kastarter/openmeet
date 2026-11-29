/**
 * Call screens are always dark, in both app appearances (AGENTS.md: the one
 * place colors are constants). Translucent layers sit over video.
 */
export const CALL = {
  accent: "#FF474C",
  background: "#000000",
  chrome: "rgba(22,22,26,0.82)",
  control: "rgba(255,255,255,0.12)",
  controlActive: "#FFFFFF",
  controlPressed: "rgba(255,255,255,0.22)",
  hand: "#F5B83D",
  leave: "#E5383B",
  scrim: "rgba(0,0,0,0.45)",
  speaking: "#FF474C",
  success: "#34C46E",
  surface: "#141417",
  text: "#FFFFFF",
  textSecondary: "rgba(255,255,255,0.66)",
  textTertiary: "rgba(255,255,255,0.42)",
  tile: "#1B1B1F",
  tileBorder: "rgba(255,255,255,0.06)",
  warning: "#F5B83D",
} as const;
