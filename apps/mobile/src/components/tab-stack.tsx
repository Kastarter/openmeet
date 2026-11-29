import { Stack } from "expo-router";
import { type as typeScale, useTheme } from "@/ui";

/** Each tab is its own native stack with an iOS large title. */
export function TabStack({ title }: { title: string }) {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerLargeTitle: true,
        headerLargeTitleShadowVisible: false,
        headerLargeTitleStyle: { color: colors.text, fontSize: typeScale.largeTitle.fontSize, fontWeight: "700" },
        headerShadowVisible: false,
        headerTintColor: colors.accentText,
        headerTitleStyle: { color: colors.text, fontSize: typeScale.headline.fontSize, fontWeight: "600" },
      }}
    >
      <Stack.Screen name="index" options={{ title }} />
    </Stack>
  );
}
