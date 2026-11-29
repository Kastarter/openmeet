import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppState, Platform } from "react-native";
import { palettes, useToast } from "@/ui";
import type { CalendarEvent } from "../api";
import { queryKeys } from "../query/keys";
import { useApi } from "../session";
import { registerSignOutTask } from "../sign-out-tasks";
import { hrefForPush, readPushData, type PushData } from "./deep-link";

/**
 * Push notifications (expo-notifications + the server's Expo push sender).
 *
 * - Permission is asked only when the person chooses to turn notifications on
 *   (the Activity prompt or Settings > Notifications), never at first launch.
 * - The Expo push token needs an EAS project id: `extra.eas.projectId` in
 *   app.json (written by `eas init`) or `EXPO_PUBLIC_EAS_PROJECT_ID`. Without
 *   one the app can still show local and simulator pushes and deep-link from
 *   them, but cannot register a token with the server.
 * - The token is registered for the signed-in session and removed before
 *   sign-out (the server also deletes it with the session).
 * - In the foreground a push is shown as an in-app toast, not a banner.
 */

export type PushPermission = "denied" | "granted" | "undetermined" | "unavailable";
export type PushRegistration = "idle" | "missingProjectId" | "registered" | "failed";

const TOKEN_KEY = "openmeet_push_token";

export function easProjectId(): string | null {
  const fromConfig = (Constants.expoConfig?.extra as { eas?: { projectId?: unknown } } | undefined)?.eas?.projectId;
  const configured = typeof fromConfig === "string" && fromConfig ? fromConfig : process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim();
  return configured || null;
}

Notifications.setNotificationHandler({
  // The app is open: the toast below replaces the system banner.
  handleNotification: async () => ({ shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: false, shouldShowList: true }),
});

interface PushContextValue {
  permission: PushPermission;
  projectId: string | null;
  registration: PushRegistration;
  /** Asks for permission (once the OS allows asking) and registers this phone. */
  enable: () => Promise<PushPermission>;
}

const PushContext = createContext<PushContextValue | null>(null);

function calendarEventIdForMeeting(queryClient: QueryClient, meetingId: string) {
  for (const [, events] of queryClient.getQueriesData<CalendarEvent[]>({ queryKey: queryKeys.calendar.all })) {
    const match = events?.find((event) => event.extendedProps.meetingId === meetingId);
    if (match) return match.id;
  }
  return null;
}

function permissionOf(status: Notifications.NotificationPermissionsStatus): PushPermission {
  if (status.granted || status.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) return "granted";
  if (status.status === "denied") return "denied";
  return status.canAskAgain === false ? "denied" : "undetermined";
}

export function PushProvider({ children }: { children: ReactNode }) {
  const api = useApi();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [permission, setPermission] = useState<PushPermission>("undetermined");
  const [registration, setRegistration] = useState<PushRegistration>("idle");
  const projectId = useMemo(easProjectId, []);
  const handledResponse = useRef<string | null>(null);

  const open = useCallback(
    (data: PushData) => {
      if (data.notificationId) {
        void api.post("/api/notifications/read", { ids: [data.notificationId] }).catch(() => undefined);
        void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
      }
      router.navigate(hrefForPush(data, { calendarEventIdForMeeting: (id) => calendarEventIdForMeeting(queryClient, id) }));
    },
    [api, queryClient],
  );

  const register = useCallback(async () => {
    if (!projectId) {
      setRegistration("missingProjectId");
      return;
    }
    try {
      const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
      await api.post("/api/mobile/push-devices", {
        appVersion: Constants.expoConfig?.version ?? null,
        platform: Platform.OS === "android" ? "android" : "ios",
        token,
      });
      await SecureStore.setItemAsync(TOKEN_KEY, token);
      setRegistration("registered");
    } catch (error) {
      if (__DEV__) console.warn("[push] registration failed", error);
      setRegistration("failed");
    }
  }, [api, projectId]);

  const refreshPermission = useCallback(async () => {
    const next = permissionOf(await Notifications.getPermissionsAsync());
    setPermission(next);
    return next;
  }, []);

  const enable = useCallback(async () => {
    let next = await refreshPermission();
    if (next === "undetermined") {
      next = permissionOf(
        await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: true, allowSound: true } }),
      );
      setPermission(next);
    }
    if (next === "granted") await register();
    return next;
  }, [refreshPermission, register]);

  // Android needs a channel before the first notification; calls and messages share one at high importance.
  useEffect(() => {
    if (Platform.OS !== "android") return;
    void Notifications.setNotificationChannelAsync("default", {
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: palettes.light.accent,
      name: "Messages, calls and meetings",
      vibrationPattern: [0, 200, 120, 200],
    });
  }, []);

  // Already allowed (an earlier session or Settings): register quietly. Recheck when the app returns,
  // since the person may have changed it in iOS Settings.
  useEffect(() => {
    void refreshPermission().then((next) => {
      if (next === "granted") void register();
    });
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void refreshPermission();
    });
    return () => subscription.remove();
  }, [refreshPermission, register]);

  // Unregister before sign-out ends the session.
  useEffect(
    () =>
      registerSignOutTask(async () => {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        if (!token) return;
        await api.request("/api/mobile/push-devices", { body: { token }, method: "DELETE", timeoutMs: 4_000 }).catch(() => undefined);
        await SecureStore.deleteItemAsync(TOKEN_KEY);
      }),
    [api],
  );

  // Foreground: a toast with Open, and fresh badges.
  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener((notification) => {
      const { body, title } = notification.request.content;
      const data = readPushData(notification.request.content.data);
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
      void queryClient.invalidateQueries({ exact: true, queryKey: queryKeys.rooms.list() });
      toast.show({
        action: { label: "Open", onPress: () => open(data) },
        icon: data.type === "call_invite" ? { android: "call", ios: "phone.fill" } : { android: "notifications", ios: "bell.fill" },
        message: body ?? undefined,
        title: title ?? "OpenMeet",
      });
    });
    return () => subscription.remove();
  }, [open, queryClient, toast]);

  // Taps, including the one that launched the app.
  useEffect(() => {
    const handle = (response: Notifications.NotificationResponse | null) => {
      if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
      const id = response.notification.request.identifier;
      if (handledResponse.current === id) return;
      handledResponse.current = id;
      open(readPushData(response.notification.request.content.data));
    };
    handle(Notifications.getLastNotificationResponse());
    const subscription = Notifications.addNotificationResponseReceivedListener(handle);
    return () => subscription.remove();
  }, [open]);

  const value = useMemo(() => ({ enable, permission, projectId, registration }), [enable, permission, projectId, registration]);
  return <PushContext.Provider value={value}>{children}</PushContext.Provider>;
}

export function usePush() {
  const value = useContext(PushContext);
  if (!value) throw new Error("usePush must be used inside PushProvider");
  return value;
}
