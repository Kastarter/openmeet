import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Appearance } from "react-native";
import { loadThemePreference, saveThemePreference, type ThemePreference } from "./preferences";

interface ThemePreferenceValue {
  preference: ThemePreference;
  setPreference: (value: ThemePreference) => void;
}

const ThemePreferenceContext = createContext<ThemePreferenceValue | null>(null);

function apply(value: ThemePreference) {
  Appearance.setColorScheme(value === "system" ? "unspecified" : value);
}

/** System, light or dark, remembered on the device and applied app-wide. */
export function ThemePreferenceProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>("system");

  useEffect(() => {
    void loadThemePreference().then((value) => {
      setPreferenceState(value);
      apply(value);
    });
  }, []);

  const setPreference = useCallback((value: ThemePreference) => {
    setPreferenceState(value);
    apply(value);
    void saveThemePreference(value);
  }, []);

  const value = useMemo(() => ({ preference, setPreference }), [preference, setPreference]);
  return <ThemePreferenceContext.Provider value={value}>{children}</ThemePreferenceContext.Provider>;
}

export function useThemePreference() {
  const value = useContext(ThemePreferenceContext);
  if (!value) throw new Error("useThemePreference must be used inside ThemePreferenceProvider");
  return value;
}
