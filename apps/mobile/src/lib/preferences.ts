import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const SERVER_URL_KEY = "openmeet_server_url";
const THEME_KEY = "openmeet_theme";

export type ThemePreference = "system" | "light" | "dark";

function defaultServerUrl() {
  const configured = process.env.EXPO_PUBLIC_OPENMEET_SERVER_URL?.trim();
  const url = configured || "http://localhost:3001";
  // The Android emulator reaches the host machine at 10.0.2.2, not localhost.
  return Platform.OS === "android" ? url.replace("://localhost", "://10.0.2.2") : url;
}

export const DEFAULT_SERVER_URL = defaultServerUrl();

/** Accepts "openmeet.example.com" or a full URL; returns an origin or null. */
export function normalizeServerUrl(input: string): string | null {
  const trimmed = input.trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export async function loadServerUrl() {
  return (await SecureStore.getItemAsync(SERVER_URL_KEY)) ?? null;
}

export async function saveServerUrl(url: string) {
  await SecureStore.setItemAsync(SERVER_URL_KEY, url);
}

export async function loadThemePreference(): Promise<ThemePreference> {
  const value = await SecureStore.getItemAsync(THEME_KEY);
  return value === "light" || value === "dark" ? value : "system";
}

export async function saveThemePreference(value: ThemePreference) {
  await SecureStore.setItemAsync(THEME_KEY, value);
}
