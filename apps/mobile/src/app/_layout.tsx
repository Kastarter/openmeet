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
import { createQueryClient, PERSIST_MAX_AGE_MS, queryPersister, shouldPersistQuery, wireQueryToDevice } from "@/lib/query/client";
import { SessionProvider, useSession } from "@/lib/session";
import { ThemePreferenceProvider } from "@/lib/theme-preference";
import { MenuProvider, ToastProvider, useTheme } from "@/ui";

// WebRTC globals for livekit-client; must run before any Room is created.
registerGlobals();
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

function RootNavigator() {
  const { state } = useSession();
  const { colors, isDark } = useTheme();
  useDevAutomation();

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

  return (
    <ThemeProvider value={navigationTheme}>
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
          <Stack.Screen name="meeting/[id]" options={{ title: "" }} />
          <Stack.Screen
            name="call/[id]"
            options={{
              animation: "slide_from_bottom",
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
      <ConnectionBanner />
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
