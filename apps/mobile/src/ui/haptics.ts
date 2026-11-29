import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

/**
 * The app's haptic vocabulary. Use these names, not expo-haptics directly, so
 * the same moment always feels the same:
 * - `tap`: a primary button or a send.
 * - `selection`: a value changed (segmented control, toggle, picker).
 * - `impact`: something snapped into place (long-press menu, sheet detent).
 * - `success` / `warning` / `error`: the outcome of an action.
 */
const enabled = Platform.OS === "ios" || Platform.OS === "android";

function run(effect: () => Promise<void>) {
  if (!enabled) return;
  effect().catch(() => undefined);
}

export const haptics = {
  error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
  impact: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  selection: () => run(() => Haptics.selectionAsync()),
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  tap: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  warning: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};

export type HapticName = keyof typeof haptics;
