import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, SlideInUp, SlideOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { haptics } from "./haptics";
import { Icon, icons, type IconName } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";
import { useMotion, useTheme } from "./theme";
import { motion, radius, shadow, space } from "./tokens";

export type ToastTone = "neutral" | "success" | "error";

export interface ToastOptions {
  action?: { label: string; onPress: () => void };
  icon?: IconName;
  message?: string;
  title: string;
  tone?: ToastTone;
}

interface ToastEntry extends ToastOptions {
  id: number;
}

/** Long enough to read: ~250 wpm plus a beat, between 2.5 and 7 seconds. */
export function toastDuration({ message, title }: Pick<ToastOptions, "message" | "title">) {
  const words = `${title} ${message ?? ""}`.trim().split(/\s+/).filter(Boolean).length;
  return Math.min(7000, Math.max(2500, 1500 + words * 240));
}

interface ToastContextValue {
  dismiss: () => void;
  show: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * One toast at a time, at the top under the status bar. Use for the outcome
 * of an action the person just took ("Link copied", "Message not sent").
 * Never for errors that block a screen (that's `ErrorState`) or for
 * connectivity (that's the connection banner).
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastEntry | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextId = useRef(1);

  const dismiss = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setToast(null);
  }, []);

  const show = useCallback(
    (options: ToastOptions) => {
      if (timer.current) clearTimeout(timer.current);
      const entry = { ...options, id: nextId.current++ };
      setToast(entry);
      if (options.tone === "error") haptics.error();
      else if (options.tone === "success") haptics.success();
      AccessibilityInfo.announceForAccessibility([options.title, options.message].filter(Boolean).join(". "));
      timer.current = setTimeout(dismiss, toastDuration(options) + (options.action ? 2000 : 0));
    },
    [dismiss],
  );

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const value = useMemo(() => ({ dismiss, show }), [dismiss, show]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? <ToastView key={toast.id} onDismiss={dismiss} toast={toast} /> : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error("useToast must be used inside ToastProvider");
  return value;
}

function ToastView({ onDismiss, toast }: { onDismiss: () => void; toast: ToastEntry }) {
  const { colors } = useTheme();
  const { reduced } = useMotion();
  const insets = useSafeAreaInsets();
  const tone = toast.tone ?? "neutral";
  const icon = toast.icon ?? (tone === "success" ? icons.check : tone === "error" ? icons.alert : null);
  const iconColor = tone === "success" ? colors.success : tone === "error" ? colors.danger : colors.textSecondary;
  return (
    <Animated.View
      entering={reduced ? FadeIn.duration(motion.duration.fast) : SlideInUp.springify().damping(motion.spring.gentle.damping).stiffness(motion.spring.gentle.stiffness)}
      exiting={reduced ? FadeOut.duration(motion.duration.fast) : SlideOutUp.duration(motion.duration.base)}
      pointerEvents="box-none"
      style={[styles.host, { top: insets.top + space.xs }]}
    >
      <Pressable
        accessibilityHint="Dismisses the message"
        accessibilityLabel={[toast.title, toast.message].filter(Boolean).join(". ")}
        feedback="scale"
        onPress={onDismiss}
        style={[styles.toast, shadow.floating, { backgroundColor: colors.elevated, borderColor: colors.border }]}
        testID="toast"
      >
        {icon ? <Icon color={iconColor} name={icon} size={17} weight="semibold" /> : null}
        <View style={styles.body}>
          <Text numberOfLines={2} variant="calloutStrong">
            {toast.title}
          </Text>
          {toast.message ? (
            <Text numberOfLines={3} tone="secondary" variant="subhead">
              {toast.message}
            </Text>
          ) : null}
        </View>
        {toast.action ? (
          <Pressable
            accessibilityLabel={toast.action.label}
            feedback="opacity"
            hitSlop={10}
            onPress={() => {
              toast.action?.onPress();
              onDismiss();
            }}
          >
            <Text tone="accent" variant="calloutStrong">
              {toast.action.label}
            </Text>
          </Pressable>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, gap: 1 },
  host: { left: space.md, position: "absolute", right: space.md },
  toast: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
});
