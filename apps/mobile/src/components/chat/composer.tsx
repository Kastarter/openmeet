import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { Keyboard, Platform, StyleSheet, TextInput, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DraftStoreContext } from "@/lib/chat/drafts";
import { activeMentionQuery, applyMention, humanizeMentions, liveTokens, serializeMentions, type MentionToken } from "@/lib/chat/mentions";
import type { CachedMessage } from "@/lib/chat/message-cache";
import { useMentionCandidates, useTypingSignal } from "@/lib/queries/chat";
import { Avatar, hairline, haptics, Icon, IconButton, icons, Pressable, radius, space, INPUT_MAX_SCALE, Text, type as typeScale, useInputLineHeight, useMenu, useMotion, useTheme } from "@/ui";
import type { AttachmentSource } from "./attachment-picker";
import { chatIcons } from "./chat-icons";

export interface ComposerProps {
  /** Draft storage key (`draftKey.room(id)` / `draftKey.thread(...)`). */
  draftKey: string;
  /** Message being edited; the composer swaps to edit mode. */
  editing: CachedMessage | null;
  /** Text to start with when there is no saved draft (deep link `?draft=`). */
  initialText?: string;
  onAttach: (source: AttachmentSource) => void;
  onCancelEdit: () => void;
  onSaveEdit: (message: CachedMessage, text: string) => void;
  onSend: (text: string) => void;
  placeholder: string;
  roomId: string;
}

/**
 * The message box: attach (+), @mention autocomplete, per-room drafts that
 * survive restarts, typing signal, edit mode. Text leaves as Markdown with
 * mentions turned back into usernames.
 */
export function Composer({ draftKey, editing, initialText, onAttach, onCancelEdit, onSaveEdit, onSend, placeholder, roomId }: ComposerProps) {
  const { colors } = useTheme();
  const drafts = useContext(DraftStoreContext);
  const inputLineHeight = useInputLineHeight(21);
  const { reduced } = useMotion();
  const insets = useSafeAreaInsets();
  const menu = useMenu();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const typing = useTypingSignal(roomId);

  const [text, setText] = useState(() => drafts.get(draftKey)?.text ?? initialText ?? "");
  const [tokens, setTokens] = useState<MentionToken[]>(() => drafts.get(draftKey)?.mentions ?? []);
  const [cursor, setCursor] = useState(text.length);
  // After a programmatic edit the caret goes where the edit ended. At the end
  // of the text iOS puts it there by itself; moving it (controlled `selection`
  // or `setSelection`) bumps the native event count and iOS can then drop the
  // text update as stale, so only move it for edits in the middle.
  const placeCaret = (position: number, length: number) => {
    setCursor(position);
    if (position < length) requestAnimationFrame(() => input.current?.setSelection?.(position, position));
  };
  const [focused, setFocused] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Drafts load from disk after the first render on a cold start.
  useEffect(() => {
    if (drafts.isLoaded()) return undefined;
    let active = true;
    void drafts.load().then(() => {
      const saved = drafts.get(draftKey);
      if (active && saved) {
        setText((current) => (current ? current : saved.text));
        setTokens((current) => (current.length ? current : saved.mentions));
      }
    });
    return () => {
      active = false;
    };
  }, [draftKey, drafts]);

  // Editing: stash the draft, show the message (mentions as names), restore after.
  const stash = useRef<{ text: string; tokens: MentionToken[] } | null>(null);
  const editingId = editing?.id;
  useEffect(() => {
    if (!editing) return;
    stash.current ??= { text, tokens };
    const human = humanizeMentions(editing.text);
    setText(human.text);
    setTokens(human.tokens);
    setCursor(human.text.length);
    setTimeout(() => input.current?.focus(), 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when a new edit starts
  }, [editingId]);

  const restoreDraft = useCallback(() => {
    const saved = stash.current;
    stash.current = null;
    setText(saved?.text ?? "");
    setTokens(saved?.tokens ?? []);
  }, []);

  // Persist the draft (never while editing a sent message).
  useEffect(() => {
    if (editing) return;
    drafts.set(draftKey, text, liveTokens(text, tokens));
  }, [draftKey, drafts, editing, text, tokens]);

  const mentionQuery = useMemo(() => (focused ? activeMentionQuery(text, cursor) : null), [cursor, focused, text]);
  const ranked = useMentionCandidates(roomId, mentionQuery ? mentionQuery.query : null);

  const change = (next: string) => {
    setText(next);
    if (next.trim()) typing.typed();
    else typing.stop();
  };

  const pickMention = (candidate: (typeof ranked)[number]) => {
    if (!mentionQuery) return;
    haptics.selection();
    const result = applyMention(text, mentionQuery, candidate);
    setText(result.text);
    setTokens((current) => [...current.filter((token) => token.label !== result.token.label), result.token]);
    placeCaret(result.cursor, result.text.length);
  };

  const insertAt = () => {
    const apply = () => {
      const before = text.slice(0, cursor);
      const needsSpace = before.length > 0 && !/\s$/.test(before);
      const next = `${before}${needsSpace ? " " : ""}@${text.slice(cursor)}`;
      const position = before.length + (needsSpace ? 2 : 1);
      setText(next);
      placeCaret(position, next.length);
    };
    // A text change sent in the same frame as a focus change is dropped by
    // iOS as stale, so focus first and edit once the field has settled.
    if (input.current?.isFocused?.()) {
      apply();
    } else {
      input.current?.focus();
      setTimeout(apply, 120);
    }
  };

  const submit = () => {
    const outgoing = serializeMentions(text, tokens).trim();
    if (!outgoing) return;
    typing.stop();
    if (editing) {
      if (outgoing !== editing.text) onSaveEdit(editing, outgoing);
      restoreDraft();
      return;
    }
    haptics.tap();
    setText("");
    setTokens([]);
    drafts.set(draftKey, "");
    onSend(outgoing);
  };

  const cancelEdit = () => {
    restoreDraft();
    onCancelEdit();
  };

  const attach = () => {
    Keyboard.dismiss();
    menu.open({
      actions: [
        { icon: chatIcons.photos, label: "Photo library", onPress: () => onAttach("library") },
        { icon: chatIcons.camera, label: "Take photo", onPress: () => onAttach("camera") },
        { icon: chatIcons.folder, label: "Choose file", onPress: () => onAttach("file") },
      ],
      title: "Add to message",
    });
  };

  // With the keyboard up the home indicator is covered, so drop its inset.
  const [keyboardUp, setKeyboardUp] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow", () => setKeyboardUp(true));
    const hide = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide", () => setKeyboardUp(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const canSend = text.trim().length > 0;
  return (
    <View style={[styles.wrap, { backgroundColor: colors.background, borderTopColor: colors.separator, paddingBottom: keyboardUp ? space.sm : Math.max(insets.bottom, space.sm) }]}>
      {ranked.length > 0 ? (
        <Animated.View
          entering={reduced ? undefined : FadeIn.duration(120)}
          exiting={reduced ? undefined : FadeOut.duration(100)}
          style={[styles.suggestions, { backgroundColor: colors.elevated, borderColor: colors.border }]}
          testID="mention-suggestions"
        >
          {ranked.map((candidate, index) => (
            <Pressable
              accessibilityLabel={`Mention ${candidate.name}`}
              feedback="highlight"
              key={candidate.id}
              onPress={() => pickMention(candidate)}
              style={[styles.suggestion, index > 0 && { borderTopColor: colors.separator, borderTopWidth: hairline }]}
              testID={`mention-${candidate.username}`}
            >
              {candidate.kind === "special" ? (
                <View style={[styles.specialIcon, { backgroundColor: colors.accentSoft }]}>
                  <Icon color={colors.accentText} name={chatIcons.at} size={14} />
                </View>
              ) : (
                <Avatar name={candidate.name} seed={candidate.username} size={28} />
              )}
              <Text numberOfLines={1} style={styles.flex} variant="bodyStrong">
                {candidate.kind === "special" ? `@${candidate.username}` : candidate.name}
              </Text>
              {candidate.kind === "special" ? (
                <Text tone="tertiary" variant="footnote">
                  {candidate.name}
                </Text>
              ) : null}
            </Pressable>
          ))}
        </Animated.View>
      ) : null}
      {editing ? (
        <View style={[styles.editBar, { backgroundColor: colors.accentSoft }]} testID="editing-banner">
          <Icon color={colors.accentText} name={chatIcons.edit} size={14} />
          <Text style={styles.flex} tone="accent" variant="footnoteStrong">
            Editing message
          </Text>
          <Pressable accessibilityLabel="Cancel editing" feedback="opacity" hitSlop={10} onPress={cancelEdit} testID="editing-cancel">
            <Text tone="accent" variant="footnoteStrong">
              Cancel
            </Text>
          </Pressable>
        </View>
      ) : null}
      <View style={styles.bar}>
        {editing ? null : (
          <IconButton accessibilityLabel="Add attachment" icon={chatIcons.attach} iconSize={18} onPress={attach} size={34} style={styles.side} testID="composer-attach" variant="tinted" />
        )}
        <View style={[styles.field, { backgroundColor: focused ? colors.inputBackgroundFocused : colors.inputBackground }]}>
          <TextInput
            accessibilityLabel={editing ? "Edit message" : "Message"}
            maxFontSizeMultiplier={INPUT_MAX_SCALE}
            multiline
            onBlur={() => {
              // Tapping a suggestion blurs the field first; keep the list
              // mounted long enough for that tap to land.
              blurTimer.current = setTimeout(() => setFocused(false), 250);
              typing.stop();
            }}
            onChangeText={change}
            onFocus={() => {
              if (blurTimer.current) clearTimeout(blurTimer.current);
              setFocused(true);
            }}
            onSelectionChange={(event) => setCursor(event.nativeEvent.selection.end)}
            placeholder={placeholder}
            placeholderTextColor={colors.placeholder}
            ref={input}
            selectionColor={colors.accent}
            style={[styles.input, { color: colors.text, lineHeight: inputLineHeight }]}
            testID="composer-input"
            value={text}
          />
          {editing ? null : (
            <Pressable accessibilityLabel="Mention someone" feedback="opacity" hitSlop={8} onPress={insertAt} style={styles.at} testID="composer-mention">
              <Icon color={colors.textSecondary} name={chatIcons.at} size={18} />
            </Pressable>
          )}
        </View>
        <IconButton
          accessibilityLabel={editing ? "Save edit" : "Send"}
          disabled={!canSend}
          icon={editing ? icons.check : icons.send}
          iconSize={16}
          onPress={submit}
          size={34}
          style={styles.side}
          testID={editing ? "composer-save" : "composer-send"}
          variant="filled"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  at: { alignItems: "center", alignSelf: "flex-end", height: 38, justifyContent: "center", paddingRight: space.md, paddingLeft: space.xs },
  bar: { alignItems: "flex-end", flexDirection: "row", gap: space.sm, paddingHorizontal: space.md },
  editBar: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: radius.sm,
    flexDirection: "row",
    gap: space.sm,
    marginBottom: space.sm,
    marginHorizontal: space.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  field: { borderCurve: "continuous", borderRadius: radius.xl - 2, flex: 1, flexDirection: "row", minHeight: 38 },
  flex: { flex: 1 },
  input: {
    flex: 1,
    fontSize: typeScale.body.fontSize,
    lineHeight: 21,
    maxHeight: 140,
    paddingBottom: Platform.OS === "ios" ? 9 : 6,
    paddingLeft: space.lg - 2,
    paddingRight: space.xs,
    paddingTop: Platform.OS === "ios" ? 9 : 6,
  },
  side: { marginBottom: 2 },
  specialIcon: { alignItems: "center", borderRadius: 14, height: 28, justifyContent: "center", width: 28 },
  suggestion: { alignItems: "center", flexDirection: "row", gap: space.md - 2, minHeight: 48, paddingHorizontal: space.md },
  suggestions: {
    borderCurve: "continuous",
    borderRadius: radius.lg,
    borderWidth: hairline,
    marginBottom: space.sm,
    marginHorizontal: space.md,
    overflow: "hidden",
  },
  wrap: { borderTopWidth: hairline, paddingTop: space.sm },
});
