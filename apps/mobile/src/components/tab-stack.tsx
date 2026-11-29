import { Stack } from "expo-router";
import { useTheme } from "@/lib/theme";

/** Each tab is its own native stack with an iOS large title. */
export function TabStack({ title }: { title: string }) {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerLargeTitle: true,
        headerLargeTitleShadowVisible: false,
        headerShadowVisible: false,
        headerLargeTitleStyle: { color: colors.text },
        headerTintColor: colors.accent,
        headerTitleStyle: { color: colors.text },
      }}
    >
      <Stack.Screen name="index" options={{ title }} />
    </Stack>
  );
}
