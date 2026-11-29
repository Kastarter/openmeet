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
  /** Interim captions, dimmer than final lines. */
  interim: "rgba(255,255,255,0.82)",
  /** Labels over video (names, "Preview"). */
  label: "rgba(0,0,0,0.5)",
  leave: "#E5383B",
  /** "Muted" tag over the camera preview. */
  mutedTag: "rgba(229,56,59,0.9)",
  /** Text and icons on white controls and on the accent (docs/BRAND.md: black on #FF474C). */
  onLight: "#000000",
  /** Quiet ring and fill on dark chrome. */
  outline: "rgba(255,255,255,0.08)",
  pulse: "rgba(255,255,255,0.55)",
  scrim: "rgba(0,0,0,0.45)",
  scrimStrong: "rgba(0,0,0,0.66)",
  /** Empty signal bar, play buttons. */
  subtle: "rgba(255,255,255,0.2)",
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
