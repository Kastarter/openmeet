import { expoClient } from "@better-auth/expo/client";
import { emailOTPClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";

/** Must match BETTER_AUTH_COOKIE_PREFIX in apps/web/lib/identity-config.ts. */
export const COOKIE_PREFIX = "openmeet-identity";
const STORAGE_PREFIX = "openmeet";

/** Secure-store keys the Expo plugin writes (`<prefix>_cookie`, `<prefix>_session_data`). */
export const AUTH_STORAGE_KEYS = [`${STORAGE_PREFIX}_cookie`, `${STORAGE_PREFIX}_session_data`] as const;

/**
 * Better Auth client for one OpenMeet server. The Expo plugin keeps the
 * session cookie in the iOS Keychain / Android Keystore (expo-secure-store),
 * sends it plus `expo-origin: openmeet://` on every auth request, and runs
 * social sign-in in an auth browser session (expo-web-browser) that returns
 * to `openmeet://` with the cookie.
 */
export function createOpenMeetAuthClient(serverUrl: string) {
  return createAuthClient({
    baseURL: serverUrl,
    plugins: [
      emailOTPClient(),
      expoClient({
        cookiePrefix: COOKIE_PREFIX,
        scheme: "openmeet",
        storage: SecureStore,
        storagePrefix: STORAGE_PREFIX,
      }),
    ],
  });
}

export type OpenMeetAuthClient = ReturnType<typeof createOpenMeetAuthClient>;

/** Removes the session cookie and cached session from secure storage. */
export async function clearAuthStorage() {
  await Promise.all(AUTH_STORAGE_KEYS.map((key) => SecureStore.deleteItemAsync(key).catch(() => undefined)));
}
