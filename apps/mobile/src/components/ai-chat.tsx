import * as Clipboard from "expo-clipboard";
import { memo, useEffect, useState, type ReactNode } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Markdown } from "@/components/markdown";
import { gutter, hairline, haptics, Icon, icons, interFamilies, IconButton, Pressable, radius, space, INPUT_MAX_SCALE, Text, type as typeScale, useInputLineHeight, useMenu, useMotion, useTheme } from "@/ui";

/** Shared pieces of the OpenMeet AI and Meeting AI chats: bubbles, the thinking dots and the composer. */

export const AI_THINKING_PLACEHOLDER = "_Thinking…_";

export function ThinkingDots({ label = "Thinking" }: { label?: string }) {
  const { colors } = useTheme();
  const { reduced } = useMotion();
  return (
    <View accessibilityLabel={`${label}…`} accessible style={styles.thinking} testID="ai-thinking">
      {[0, 1, 2].map((index) => (
        <Dot color={colors.textTertiary} delay={index * 160} key={index} reduced={reduced} />
      ))}
      <Text tone="tertiary" variant="subhead">
        {label}
      </Text>
    </View>
  );
}

function Dot({ color, delay, reduced }: { color: string; delay: number; reduced: boolean }) {
  const opacity = useSharedValue(0.35);
  useEffect(() => {
    if (reduced) return;
    const timer = setTimeout(() => {
      opacity.value = withRepeat(withSequence(withTiming(1, { duration: 360 }), withTiming(0.35, { duration: 360 })), -1);
    }, delay);
    return () => clearTimeout(timer);
  }, [delay, opacity, reduced]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />;
}

export const AiBubble = memo(function AiBubble({
  footer,
  failed,
  onRetry,
  role,
  streaming,
  text,
}: {
  footer?: ReactNode;
  failed?: boolean;
  onRetry?: () => void;
  role: "assistant" | "user";
  streaming?: boolean;
  text: string;
}) {
  const { colors } = useTheme();
  const menu = useMenu();
  const copy = () =>
    menu.open({
      actions: [
        {
          icon: { android: "content_copy", ios: "doc.on.doc" },
          label: "Copy",
          onPress: () => {
            void Clipboard.setStringAsync(text);
            haptics.success();
          },
        },
        ...(failed && onRetry ? [{ icon: icons.refresh, label: "Try again", onPress: onRetry }] : []),
      ],
    });

  if (role === "user") {
    return (
      <Pressable accessibilityHint="Long press to copy" delayLongPress={300} feedback="none" onLongPress={copy} onPress={failed ? onRetry : undefined} style={styles.userRow}>
        <View style={[styles.userBubble, { backgroundColor: colors.bubbleSelf }]}>
          <Text selectable variant="body">
            {text}
          </Text>
        </View>
        {failed ? (
          <Text tone="danger" variant="footnote">
            Not sent. Tap to try again.
          </Text>
        ) : null}
      </Pressable>
    );
  }
  const thinking = !text.trim() || text.trim() === AI_THINKING_PLACEHOLDER;
  return (
    <Pressable accessibilityHint="Long press to copy" delayLongPress={300} feedback="none" onLongPress={thinking ? undefined : copy} style={styles.assistantRow}>
      <View style={[styles.avatar, { backgroundColor: colors.accentSoft }]}>
        <Icon color={colors.accentText} name={icons.sparkles} size={14} />
      </View>
      <View accessibilityLiveRegion={streaming ? "polite" : "none"} style={styles.assistantBody}>
        {thinking ? <ThinkingDots /> : <Markdown footer={footer}>{text}</Markdown>}
      </View>
    </Pressable>
  );
});

/** Message box with Send, which turns into Stop while a reply streams. */
export function AiComposer({
  disabled,
  onSend,
  onStop,
  placeholder = "Ask OpenMeet AI",
  streaming,
}: {
  disabled?: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  placeholder?: string;
  streaming: boolean;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const inputLineHeight = useInputLineHeight(typeScale.body.lineHeight);
  const [text, setText] = useState("");
  const canSend = text.trim().length > 0 && !disabled;
  return (
    <View style={[styles.composer, { backgroundColor: colors.background, borderTopColor: colors.separator, paddingBottom: Math.max(insets.bottom, space.sm) }]}>
      <View style={[styles.field, { backgroundColor: colors.inputBackground }]}>
        <TextInput
          accessibilityLabel={placeholder}
          maxFontSizeMultiplier={INPUT_MAX_SCALE}
          maxLength={5000}
          multiline
          onChangeText={setText}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          style={[styles.input, { color: colors.text, fontSize: typeScale.body.fontSize, lineHeight: inputLineHeight }]}
          testID="ai-input"
          value={text}
        />
        {streaming ? (
          <IconButton accessibilityLabel="Stop generating" icon={{ android: "stop", ios: "stop.fill" }} iconSize={14} onPress={() => { haptics.impact(); onStop(); }} size={32} testID="ai-stop" variant="filled" />
        ) : (
          <IconButton
            accessibilityLabel="Send"
            disabled={!canSend}
            icon={icons.send}
            iconSize={16}
            onPress={() => {
              const value = text.trim();
              if (!value) return;
              setText("");
              haptics.tap();
              onSend(value);
            }}
            size={32}
            testID="ai-send"
            variant="filled"
          />
        )}
      </View>
    </View>
  );
}

export function PromptSuggestions({ onPick, prompts }: { onPick: (prompt: string) => void; prompts: string[] }) {
  const { colors } = useTheme();
  return (
    <View style={styles.suggestions}>
      {prompts.map((prompt) => (
        <Pressable
          accessibilityRole="button"
          feedback="scale"
          haptic="tap"
          key={prompt}
          onPress={() => onPick(prompt)}
          style={[styles.suggestion, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}
        >
          <Text variant="subhead">{prompt}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  assistantBody: { flex: 1, minWidth: 0, paddingTop: 3 },
  assistantRow: { flexDirection: "row", gap: space.sm + 2, paddingHorizontal: gutter, paddingVertical: space.sm },
  avatar: { alignItems: "center", borderRadius: radius.pill, height: 26, justifyContent: "center", width: 26 },
  composer: { borderTopWidth: hairline, paddingHorizontal: space.sm + 2, paddingTop: space.sm },
  dot: { borderRadius: 3, height: 6, width: 6 },
  field: { alignItems: "flex-end", borderCurve: "continuous", borderRadius: radius.xl, flexDirection: "row", gap: space.xs, paddingLeft: space.md + 2, paddingRight: space.xs, paddingVertical: space.xs },
  input: { fontFamily: interFamilies.regular, flex: 1, maxHeight: 140, minHeight: 36, paddingBottom: 7, paddingTop: 7 },
  suggestion: { borderCurve: "continuous", borderRadius: radius.lg, borderWidth: hairline, paddingHorizontal: space.md + 2, paddingVertical: space.sm + 2 },
  suggestions: { gap: space.sm, paddingHorizontal: gutter },
  thinking: { alignItems: "center", flexDirection: "row", gap: 5, minHeight: 22 },
  userBubble: { borderCurve: "continuous", borderRadius: radius.lg, maxWidth: "85%", paddingHorizontal: space.md + 2, paddingVertical: space.sm + 2 },
  userRow: { alignItems: "flex-end", gap: space.xs, paddingHorizontal: gutter, paddingVertical: space.sm },
});
