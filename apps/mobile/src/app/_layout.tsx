import { registerGlobals } from "@livekit/react-native";
import { DarkTheme, DefaultTheme, SplashScreen, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useDevAutomation } from "@/lib/dev-automation";
import { SessionProvider, useSession } from "@/lib/session";
import { useTheme } from "@/lib/theme";
import { ThemePreferenceProvider } from "@/lib/theme-preference";

// WebRTC globals for livekit-client; must run before any Room is created.
registerGlobals();
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemePreferenceProvider>
        <SessionProvider>
          <RootNavigator />
        </SessionProvider>
      </ThemePreferenceProvider>
    </SafeAreaProvider>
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
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: colors.accent,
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
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
