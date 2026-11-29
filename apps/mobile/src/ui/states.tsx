import { useEffect, type ReactNode } from "react";
import { StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { Button } from "./button";
import { Icon, icons, type IconName } from "./icon";
import { Text } from "./text";
import { useMotion, useTheme } from "./theme";
import { radius, space } from "./tokens";

export interface EmptyStateProps {
  /** One action that fills the list ("Start a meeting"). */
  action?: { label: string; onPress: () => void };
  icon: IconName;
  /** Why it's empty and what will appear here. */
  message: string;
  title: string;
}

/** First-run or nothing-matches state: what belongs here and how to add it. */
export function EmptyState({ action, icon, message, title }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <View style={[styles.iconWrap, { backgroundColor: colors.surfaceRaised }]}>
        <Icon color={colors.textSecondary} name={icon} size={24} />
      </View>
      <Text accessibilityRole="header" style={styles.center} variant="title3">
        {title}
      </Text>
      <Text style={[styles.center, styles.message]} tone="secondary" variant="callout">
        {message}
      </Text>
      {action ? <Button label={action.label} onPress={action.onPress} size="medium" style={styles.action} variant="secondary" /> : null}
    </View>
  );
}

export interface ErrorStateProps {
  /** Plain-language cause, ideally from `describeError()`. */
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
  title?: string;
}

/** A load failed and there is nothing cached to show. Always offers Try again when it can. */
export function ErrorState({ message, onRetry, retrying, title = "Couldn't load this" }: ErrorStateProps) {
  const { colors } = useTheme();
  return (
    <View accessibilityLiveRegion="polite" style={styles.wrap}>
      <View style={[styles.iconWrap, { backgroundColor: colors.dangerSoft }]}>
        <Icon color={colors.danger} name={icons.alert} size={22} />
      </View>
      <Text accessibilityRole="header" style={styles.center} variant="title3">
        {title}
      </Text>
      <Text style={[styles.center, styles.message]} tone="secondary" variant="callout">
        {message}
      </Text>
      {onRetry ? (
        <Button icon={icons.refresh} label="Try again" loading={retrying} onPress={onRetry} size="medium" style={styles.action} variant="secondary" />
      ) : null}
    </View>
  );
}

/**
 * Loading placeholder shaped like the content it stands in for. Pulses gently;
 * static under Reduce Motion. Group several in `SkeletonGroup` so they pulse
 * together and VoiceOver hears "Loading" once.
 */
export function Skeleton({ height = 14, radius: corner = radius.xs, style, width = "100%" }: { height?: number; radius?: number; style?: StyleProp<ViewStyle>; width?: DimensionValue }) {
  const { colors } = useTheme();
  return <View style={[{ backgroundColor: colors.skeleton, borderRadius: corner, height, width }, style]} />;
}

export function SkeletonGroup({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { reduced } = useMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (reduced) return undefined;
    opacity.value = withRepeat(withTiming(0.45, { duration: 800 }), -1, true);
    return () => cancelAnimation(opacity);
  }, [opacity, reduced]);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View accessibilityLabel="Loading" accessibilityRole="progressbar" accessible style={[animated, style]}>
      {children}
    </Animated.View>
  );
}

/** Skeleton for a list of avatar rows (rooms, people, activity). */
export function ListSkeleton({ avatar = 44, rows = 8, square }: { avatar?: number; rows?: number; square?: boolean }) {
  return (
    <SkeletonGroup style={styles.list}>
      {Array.from({ length: rows }, (_, index) => (
        <View key={index} style={styles.skeletonRow}>
          <Skeleton height={avatar} radius={square ? avatar * 0.28 : avatar / 2} width={avatar} />
          <View style={styles.skeletonText}>
            <Skeleton height={13} width={`${48 + ((index * 17) % 30)}%`} />
            <Skeleton height={11} width={`${62 + ((index * 23) % 30)}%`} />
          </View>
        </View>
      ))}
    </SkeletonGroup>
  );
}

const styles = StyleSheet.create({
  action: { marginTop: space.md },
  center: { textAlign: "center" },
  iconWrap: { alignItems: "center", borderRadius: radius.pill, height: 56, justifyContent: "center", marginBottom: space.xs, width: 56 },
  list: { paddingTop: space.sm },
  message: { maxWidth: 320 },
  skeletonRow: { alignItems: "center", flexDirection: "row", gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md - 2 },
  skeletonText: { flex: 1, gap: space.sm },
  wrap: { alignItems: "center", gap: space.sm, paddingHorizontal: space.xxxl, paddingVertical: space.huge + space.lg },
});
