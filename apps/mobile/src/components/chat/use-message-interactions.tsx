import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Alert } from "react-native";
import { describeError } from "@/lib/api";
import { plainText } from "@/lib/chat/markdown";
import type { CachedMessage } from "@/lib/chat/message-cache";
import { parseCallInvite, reactionChips, type ReactionChip } from "@/lib/chat/message-content";
import { formatTime } from "@/lib/format";
import { useChatSelf, useDeleteMessage, useEditMessage, useToggleReaction } from "@/lib/queries/chat";
import { useSession } from "@/lib/session";
import { haptics, icons, useToast } from "@/ui";
import { chatIcons } from "./chat-icons";
import { EmojiSheet } from "./emoji-sheet";
import { MessageActionsSheet, type MessageAction } from "./message-actions";

export function openThread(roomId: string, message: Pick<CachedMessage, "id">, title?: string) {
  router.push({ params: { roomId, threadId: message.id, title: title ?? "" }, pathname: "/thread/[threadId]" });
}

/**
 * Everything a long press, a reaction chip or the edit flow does, shared by
 * the room and thread screens. Returns row handlers, the edit state for the
 * composer and the sheets to render once.
 */
export function useMessageInteractions({ inThread, onRetry, roomId, roomTitle }: { inThread?: boolean; onRetry: (message: CachedMessage) => void; roomId: string; roomTitle?: string }) {
  const toast = useToast();
  const { serverUrl } = useSession();
  const self = useChatSelf();
  const react = useToggleReaction(roomId);
  const edit = useEditMessage(roomId);
  const remove = useDeleteMessage(roomId);
  const [target, setTarget] = useState<CachedMessage | null>(null);
  const [emojiFor, setEmojiFor] = useState<CachedMessage | null>(null);
  const [editing, setEditing] = useState<CachedMessage | null>(null);

  const mine = useCallback((message: CachedMessage) => Boolean(self && message.sender.id === self.rcUserId), [self]);

  const toggle = useCallback(
    (message: CachedMessage, name: string, on?: boolean) => {
      if (message.local) return;
      const chip = reactionChips(message, self?.rcUsername).find((item) => item.name === name);
      const next = on ?? !chip?.mine;
      haptics.selection();
      react.mutate(
        { emoji: name, messageId: message.id, react: next },
        { onError: (error) => toast.show({ message: describeError(error), title: "Couldn't update the reaction", tone: "error" }) },
      );
    },
    [react, self?.rcUsername, toast],
  );

  const onToggleReaction = useCallback((message: CachedMessage, chip: ReactionChip) => toggle(message, chip.name), [toggle]);
  const onAddReaction = useCallback((message: CachedMessage) => setEmojiFor(message), []);
  const onLongPress = useCallback((message: CachedMessage) => {
    haptics.impact();
    setTarget(message);
  }, []);
  const onOpenThread = useCallback((message: CachedMessage) => openThread(roomId, message, roomTitle), [roomId, roomTitle]);

  const confirmDelete = useCallback(
    (message: CachedMessage) => {
      Alert.alert("Delete message?", "It will be removed for everyone in the conversation.", [
        { style: "cancel", text: "Cancel" },
        {
          onPress: () => {
            haptics.warning();
            remove.mutate({ message }, { onError: (error) => toast.show({ message: describeError(error), title: "Couldn't delete the message", tone: "error" }) });
          },
          style: "destructive",
          text: "Delete",
        },
      ]);
    },
    [remove, toast],
  );

  const actions = useMemo<MessageAction[]>(() => {
    if (!target) return [];
    const own = mine(target);
    const sent = !target.local;
    const list: MessageAction[] = [];
    if (target.local?.status === "failed") list.push({ icon: icons.refresh, label: "Try Again", onPress: () => onRetry(target), testID: "action-retry" });
    if (sent && !inThread && !target.threadId) list.push({ icon: chatIcons.reply, label: "Reply in Thread", onPress: () => onOpenThread(target), testID: "action-thread" });
    if (target.text.trim()) {
      list.push({
        icon: chatIcons.copy,
        label: "Copy Text",
        onPress: () => void Clipboard.setStringAsync(target.text).then(() => toast.show({ title: "Copied", tone: "success" })),
        testID: "action-copy",
      });
    }
    if (sent && serverUrl) {
      list.push({
        icon: chatIcons.link,
        label: "Copy Link",
        onPress: () =>
          void Clipboard.setStringAsync(`${serverUrl}/chat?room=${encodeURIComponent(roomId)}&msg=${encodeURIComponent(target.id)}`).then(() =>
            toast.show({ title: "Link copied", tone: "success" }),
          ),
        testID: "action-copy-link",
      });
    }
    if (own && sent && target.text.trim() && !parseCallInvite(target.text, serverUrl)) {
      list.push({ icon: chatIcons.edit, label: "Edit Message", onPress: () => setEditing(target), testID: "action-edit" });
    }
    if (own) list.push({ destructive: true, icon: chatIcons.delete, label: "Delete Message", onPress: () => confirmDelete(target), testID: "action-delete" });
    return list;
  }, [confirmDelete, inThread, mine, onOpenThread, onRetry, roomId, serverUrl, target, toast]);

  const saveEdit = useCallback(
    (message: CachedMessage, text: string) => {
      setEditing(null);
      edit.mutate(
        { messageId: message.id, previous: message.text, text },
        { onError: (error) => toast.show({ message: describeError(error), title: "Couldn't save the edit", tone: "error" }) },
      );
    },
    [edit, toast],
  );

  const mineReactions = target ? reactionChips(target, self?.rcUsername).filter((chip) => chip.mine).map((chip) => chip.name) : [];
  const sheets = (
    <>
      <MessageActionsSheet
        actions={actions}
        mine={mineReactions}
        onClose={() => setTarget(null)}
        onMoreReactions={target && !target.local ? () => setEmojiFor(target) : undefined}
        onReact={target && !target.local ? (name) => toggle(target, name, !mineReactions.includes(name)) : undefined}
        preview={
          target
            ? { author: target.sender.name || target.sender.username, text: parseCallInvite(target.text, serverUrl) ? "Call invitation" : plainText(target.text), time: formatTime(target.sentAt) }
            : null
        }
        visible={Boolean(target)}
      />
      <EmojiSheet
        onClose={() => setEmojiFor(null)}
        onPick={(name) => {
          const message = emojiFor;
          setEmojiFor(null);
          if (message) toggle(message, name, true);
        }}
        visible={Boolean(emojiFor)}
      />
    </>
  );

  return {
    cancelEdit: () => setEditing(null),
    editing,
    handlers: { onAddReaction, onLongPress, onOpenThread: inThread ? undefined : onOpenThread, onRetry, onToggleReaction },
    saveEdit,
    self,
    sheets,
  };
}
