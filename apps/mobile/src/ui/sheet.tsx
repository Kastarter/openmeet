import { useEffect, useState, type ReactNode } from "react";
import { Modal, Pressable as NativePressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "./text";
import { useMotion, useTheme } from "./theme";
import { motion, radius, space } from "./tokens";

export interface SheetProps {
  children: ReactNode;
  /** Max height as a share of the screen (content-sized below it). Default 0.9. */
  maxHeight?: number;
  onClose: () => void;
  testID?: string;
  title?: string;
  visible: boolean;
}

/**
 * Bottom sheet for short tasks and pickers: drags down to dismiss (with the
 * finger's velocity), taps on the backdrop close it, and it pads the home
 * indicator. For a full screen flow use a route with `presentation: "formSheet"`
 * instead.
 */
export function Sheet({ children, maxHeight = 0.9, onClose, testID, title, visible }: SheetProps) {
  const { colors } = useTheme();
  const { reduced } = useMotion();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const [mounted, setMounted] = useState(visible);
  const translate = useSharedValue(screenHeight);
  const backdrop = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      translate.value = reduced ? withTiming(0, { duration: motion.duration.fast }) : withSpring(0, motion.spring.gentle);
      backdrop.value = withTiming(1, { duration: motion.duration.base });
    } else if (mounted) {
      backdrop.value = withTiming(0, { duration: motion.duration.fast });
      translate.value = withTiming(screenHeight, { duration: motion.duration.base }, (finished) => {
        if (finished) runOnJS(setMounted)(false);
      });
    }
  }, [backdrop, mounted, reduced, screenHeight, translate, visible]);

  const pan = Gesture.Pan()
    .onChange((event) => {
      translate.value = Math.max(0, translate.value + event.changeY);
    })
    .onEnd((event) => {
      if (translate.value > 120 || event.velocityY > 900) {
        runOnJS(onClose)();
      } else {
        translate.value = withSpring(0, { ...motion.spring.gentle, velocity: event.velocityY });
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translate.value }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: backdrop.value }));

  if (!mounted) return null;
  return (
    <Modal animationType="none" onRequestClose={onClose} statusBarTranslucent transparent visible>
      <GestureHandlerRootView style={styles.flex}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.backdrop }, backdropStyle]}>
          <NativePressable accessibilityLabel="Close" accessibilityRole="button" onPress={onClose} style={styles.flex} />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          // The backdrop's Close is outside the modal view, so VoiceOver reaches
          // dismissal through the escape gesture and the grabber instead.
          onAccessibilityEscape={onClose}
          style={[
            styles.sheet,
            { backgroundColor: colors.elevated, maxHeight: screenHeight * maxHeight, paddingBottom: Math.max(insets.bottom, space.lg) },
            sheetStyle,
          ]}
          testID={testID}
        >
          <GestureDetector gesture={pan}>
            <View style={styles.grabArea}>
              <View
                accessibilityHint="Closes this sheet"
                accessibilityLabel="Close"
                accessibilityRole="button"
                accessible
                onAccessibilityTap={onClose}
                style={styles.grabTarget}
              >
                <View style={[styles.grabber, { backgroundColor: colors.borderStrong }]} />
              </View>
              {title ? (
                <Text accessibilityRole="header" style={styles.title} variant="headline">
                  {title}
                </Text>
              ) : null}
            </View>
          </GestureDetector>
          {children}
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grabArea: { alignItems: "center", paddingBottom: space.xs },
  grabTarget: { alignItems: "center", height: 24, justifyContent: "center", width: 88 },
  grabber: { borderRadius: 3, height: 5, width: 36 },
  sheet: {
    borderCurve: "continuous",
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
  },
  title: { marginTop: space.md, textAlign: "center" },
});
