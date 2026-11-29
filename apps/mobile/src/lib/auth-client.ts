import { expoClient } from "@better-auth/expo/client";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";

/** Must match BETTER_AUTH_COOKIE_PREFIX in apps/web/lib/identity-config.ts. */
export const COOKIE_PREFIX = "openmeet-identity";

/**
 * Better Auth client for one OpenMeet server. The Expo plugin keeps the
 * session cookie in the iOS Keychain / Android Keystore (expo-secure-store)
 * and sends it, plus `expo-origin: openmeet://`, on every auth request.
 */
export function createOpenMeetAuthClient(serverUrl: string) {
  return createAuthClient({
    baseURL: serverUrl,
    plugins: [
      expoClient({
        cookiePrefix: COOKIE_PREFIX,
        scheme: "openmeet",
        storage: SecureStore,
        storagePrefix: "openmeet",
      }),
    ],
  });
}

export type OpenMeetAuthClient = ReturnType<typeof createOpenMeetAuthClient>;
