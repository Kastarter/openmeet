import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from "@expo-google-fonts/inter";
import { registerGlobals } from "@livekit/react-native";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import Constants from "expo-constants";
import { DarkTheme, DefaultTheme, SplashScreen, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import { LogBox } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ConnectionBanner } from "@/components/connection-banner";
import { useDevAutomation } from "@/lib/dev-automation";
import { perfMark, startStallMonitor } from "@/lib/perf";
import { PushProvider } from "@/lib/push/push-provider";
import { createQueryClient, PERSIST_MAX_AGE_MS, queryPersister, shouldPersistQuery, wireQueryToDevice } from "@/lib/query/client";
import { SessionProvider, useSession } from "@/lib/session";
import { ThemePreferenceProvider } from "@/lib/theme-preference";
import { MenuProvider, ToastProvider, useTheme } from "@/ui";

// WebRTC globals for livekit-client; must run before any Room is created.
registerGlobals();
perfMark("js-start");
startStallMonitor();
void SplashScreen.preventAutoHideAsync();
wireQueryToDevice();
// React Native's own animated driver logs this when a RefreshControl or native
// header animates with no JS listener; it is noise, not an app problem.
LogBox.ignoreLogs(["Sending `onAnimatedValueUpdate` with no listeners registered"]);

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemePreferenceProvider>
          <PersistQueryClientProvider
            client={queryClient}
            persistOptions={{
              buster: Constants.expoConfig?.version ?? "0",
              dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
              maxAge: PERSIST_MAX_AGE_MS,
              persister: queryPersister,
            }}
          >
            <SessionProvider>
              <ToastProvider>
                <MenuProvider>
                  <RootNavigator />
                </MenuProvider>
              </ToastProvider>
            </SessionProvider>
          </PersistQueryClientProvider>
        </ThemePreferenceProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** Longest the splash waits on Inter before falling back to the system font. */
const FONT_TIMEOUT_MS = 3000;

/**
 * Loads Inter (the web app's typeface). Ready once the fonts load, fail, or
 * the timeout passes, so a font problem never holds the splash forever.
 */
function useInterFonts() {
  const [loaded, error] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), FONT_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, []);
  return loaded || Boolean(error) || timedOut;
}

function RootNavigator() {
  const { state } = useSession();
  const { colors, isDark } = useTheme();
  useDevAutomation();

  const fontsReady = useInterFonts();

  useEffect(() => {
    if (state.status !== "loading" && fontsReady) void SplashScreen.hideAsync();
  }, [state.status, fontsReady]);

  const navigationTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.background,
        border: colors.separator,
        card: colors.background,
        primary: colors.accent,
        text: colors.text,
      },
    };
  }, [colors, isDark]);

  if (state.status === "loading" || !fontsReady) return null;
  const signedIn = state.status === "signedIn";

  const stack = (
    <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: colors.accentText,
          headerTitleStyle: { color: colors.text },
        }}
      >
        <Stack.Screen name="index" options={{ animation: "none", headerShown: false }} />
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="room/[roomId]" options={{ title: "" }} />
          <Stack.Screen name="thread/[threadId]" options={{ title: "Thread" }} />
          <Stack.Screen name="chat-search" options={{ title: "Search" }} />
          <Stack.Screen name="browse-channels" options={{ title: "Browse channels" }} />
          <Stack.Screen name="new-message" options={{ presentation: "modal", title: "New message" }} />
          <Stack.Screen name="new-channel" options={{ presentation: "modal", title: "New channel" }} />
          <Stack.Screen name="viewer" options={{ animation: "fade", headerShown: false, presentation: "fullScreenModal", statusBarStyle: "light" }} />
          <Stack.Screen name="meeting/[id]" options={{ title: "" }} />
          <Stack.Screen name="ai/index" options={{ headerLargeTitle: true, headerLargeTitleShadowVisible: false, headerShadowVisible: false, title: "OpenMeet AI" }} />
          <Stack.Screen name="ai/[id]" options={{ title: "" }} />
          <Stack.Screen name="meeting-ai/[id]" options={{ title: "Ask about this meeting" }} />
          <Stack.Screen name="spaces/index" options={{ headerLargeTitle: true, headerLargeTitleShadowVisible: false, headerShadowVisible: false, title: "Spaces" }} />
          <Stack.Screen name="spaces/[meetingId]" options={{ title: "" }} />
          <Stack.Screen name="spaces/item" options={{ title: "" }} />
          <Stack.Screen name="updates" options={{ headerLargeTitle: true, headerLargeTitleShadowVisible: false, headerShadowVisible: false, title: "Updates" }} />
          <Stack.Screen name="contacts" options={{ headerLargeTitle: true, headerLargeTitleShadowVisible: false, headerShadowVisible: false, title: "Contacts" }} />
          <Stack.Screen name="recordings" options={{ headerLargeTitle: true, headerLargeTitleShadowVisible: false, headerShadowVisible: false, title: "Recordings" }} />
          <Stack.Screen name="webinars" options={{ headerLargeTitle: true, headerLargeTitleShadowVisible: false, headerShadowVisible: false, title: "Webinars" }} />
          <Stack.Screen name="todos" options={{ headerLargeTitle: true, headerLargeTitleShadowVisible: false, headerShadowVisible: false, title: "To-dos" }} />
          <Stack.Screen name="settings/profile" options={{ presentation: "modal", title: "Edit profile" }} />
          <Stack.Screen name="settings/time-zone" options={{ title: "Time zone" }} />
          <Stack.Screen name="settings/notifications" options={{ title: "Notifications" }} />
          <Stack.Screen name="settings/about" options={{ title: "About" }} />
          <Stack.Screen name="meeting/edit" options={{ presentation: "modal", title: "New meeting" }} />
          <Stack.Screen name="meeting/notes" options={{ title: "Notes" }} />
          <Stack.Screen name="meeting/recording" options={{ animation: "fade", headerShown: false, presentation: "fullScreenModal" }} />
          <Stack.Screen
            name="join/[id]"
            options={{ animation: "slide_from_bottom", gestureEnabled: false, headerShown: false, presentation: "fullScreenModal", statusBarStyle: "light" }}
          />
          <Stack.Screen
            name="call/[id]"
            options={{
              animation: "fade",
              gestureEnabled: false,
              headerShown: false,
              presentation: "fullScreenModal",
              statusBarStyle: "light",
            }}
          />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="connect" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
  );

  return (
    <ThemeProvider value={navigationTheme}>
      {/* Push needs the signed-in API client; it registers, deep-links taps and toasts foreground pushes. */}
      {signedIn ? <PushProvider>{stack}</PushProvider> : stack}
      <ConnectionBanner />
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
