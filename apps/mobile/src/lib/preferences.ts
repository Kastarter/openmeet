import AsyncStorage from "@react-native-async-storage/async-storage";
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
    if (url.username || url.password || !url.hostname) return null;
    if (url.protocol !== "https:" && !(__DEV__ && url.protocol === "http:")) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export async function loadServerUrl() {
  const saved = await SecureStore.getItemAsync(SERVER_URL_KEY);
  return saved ? normalizeServerUrl(saved) : null;
}

export async function saveServerUrl(url: string) {
  await SecureStore.setItemAsync(SERVER_URL_KEY, url);
}

const USER_KEY = "openmeet_user";
const LAST_EMAIL_KEY = "openmeet_last_email";

export interface StoredUser {
  email: string;
  id: string;
  image?: string | null;
  name: string;
  workspaceId?: string;
}

const INSTALL_MARKER_KEY = "openmeet-install-marker";

/**
 * True on the first launch after an install. The Keychain (SecureStore)
 * survives uninstalling on iOS, AsyncStorage does not: without this check a
 * reinstalled app opened straight into the previous person's session.
 */
export async function claimFreshInstall(): Promise<boolean> {
  try {
    if (await AsyncStorage.getItem(INSTALL_MARKER_KEY)) return false;
    await AsyncStorage.setItem(INSTALL_MARKER_KEY, "1");
    return true;
  } catch {
    // Storage unreadable: keep the session rather than sign out on every launch.
    return false;
  }
}

/** The signed-in person, so a cold start (or an offline one) opens straight into the app. */
export async function loadStoredUser(): Promise<StoredUser | null> {
  const raw = await SecureStore.getItemAsync(USER_KEY).catch(() => null);
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<StoredUser>;
    const workspaceId = typeof value.workspaceId === "string" && value.workspaceId ? value.workspaceId : undefined;
    return typeof value.id === "string" && typeof value.email === "string" && typeof value.name === "string"
      ? { email: value.email, id: value.id, image: value.image ?? null, name: value.name, workspaceId }
      : null;
  } catch {
    return null;
  }
}

export async function saveStoredUser(user: StoredUser | null) {
  if (!user) {
    await SecureStore.deleteItemAsync(USER_KEY).catch(() => undefined);
    return;
  }
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify({ email: user.email, id: user.id, image: user.image ?? null, name: user.name, workspaceId: user.workspaceId }));
}

export async function loadLastEmail() {
  return (await SecureStore.getItemAsync(LAST_EMAIL_KEY).catch(() => null)) ?? "";
}

export async function saveLastEmail(email: string) {
  await SecureStore.setItemAsync(LAST_EMAIL_KEY, email).catch(() => undefined);
}

export async function loadThemePreference(): Promise<ThemePreference> {
  const value = await SecureStore.getItemAsync(THEME_KEY);
  return value === "light" || value === "dark" ? value : "system";
}

export async function saveThemePreference(value: ThemePreference) {
  await SecureStore.setItemAsync(THEME_KEY, value);
}
