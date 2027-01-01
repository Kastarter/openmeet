import { registerGlobals } from "@livekit/react-native";
import { DarkTheme, DefaultTheme, SplashScreen, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo } from "react";
import { LogBox } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ConnectionBanner } from "@/components/connection-banner";
import { clearChatDownloads } from "@/lib/chat/files";
import { useDevAutomation } from "@/lib/dev-automation";
import { perfMark, startStallMonitor } from "@/lib/perf";
import { PushProvider } from "@/lib/push/push-provider";
import { wireQueryToDevice } from "@/lib/query/client";
import { SessionCache } from "@/lib/query/session-cache";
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
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemePreferenceProvider>
          <SessionProvider>
            <SessionCache>
              <ToastProvider>
                <MenuProvider>
                  <RootNavigator />
                </MenuProvider>
              </ToastProvider>
            </SessionCache>
          </SessionProvider>
        </ThemePreferenceProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  const { state } = useSession();
  const { colors, isDark } = useTheme();
  useDevAutomation();
  useEffect(() => {
    clearChatDownloads();
  }, []);

  useEffect(() => {
    if (state.status !== "loading") void SplashScreen.hideAsync();
  }, [state.status]);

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

  if (state.status === "loading") return null;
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
          <Stack.Protected guard={state.status === "signedIn" && Boolean(state.user.workspaceId)}>
            <Stack.Screen name="teams" options={{ title: "Teams" }} />
          </Stack.Protected>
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
