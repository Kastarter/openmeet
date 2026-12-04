import { Stack } from "expo-router";
import { interFamilies, type as typeScale, useTheme } from "@/ui";

/** Each tab is its own native stack with an iOS large title. */
export function TabStack({ title }: { title: string }) {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerLargeTitle: true,
        headerLargeTitleShadowVisible: false,
        headerLargeTitleStyle: { color: colors.text, fontFamily: interFamilies.bold, fontSize: typeScale.largeTitle.fontSize },
        headerShadowVisible: false,
        headerTintColor: colors.accentText,
        headerTitleStyle: { color: colors.text, fontFamily: interFamilies.semibold, fontSize: typeScale.headline.fontSize },
      }}
    >
      <Stack.Screen name="index" options={{ title }} />
    </Stack>
  );
}
