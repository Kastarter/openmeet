import { memo, useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { MessageText } from "@/components/message-text";
import { plainText } from "@/lib/chat/markdown";
import type { CachedMessage } from "@/lib/chat/message-cache";
import { messageMedia, parseCallInvite, reactionChips, type ReactionChip } from "@/lib/chat/message-content";
import type { TimelineRow } from "@/lib/chat/timeline";
import { formatTime } from "@/lib/format";
import { Avatar, hairline, Icon, icons, Pressable, space, Text, useMotion, useTheme } from "@/ui";
import { MessageAttachments, PendingUpload } from "./attachments";
import { CallCard } from "./call-card";
import { ReactionBar } from "./reactions";

export interface MessageRowHandlers {
  onAddReaction: (message: CachedMessage) => void;
  onLongPress: (message: CachedMessage) => void;
  onOpenThread?: (message: CachedMessage) => void;
  onRetry: (message: CachedMessage) => void;
  onToggleReaction: (message: CachedMessage, chip: ReactionChip) => void;
}

export interface MessageRowProps extends MessageRowHandlers {
  highlighted?: boolean;
  row: TimelineRow;
  selfUsername?: string | null;
  serverUrl: string | null;
}

const AVATAR = 36;

export const MessageRow = memo(function MessageRow(props: MessageRowProps) {
  const { row } = props;
  if (row.kind === "day") return <DayRow label={row.label} />;
  if (row.kind === "unread") return <UnreadRow count={row.count} />;
  if (row.message.system) return <SystemRow message={row.message} repeat={row.repeat} />;
  return <ChatMessage {...props} compact={row.compact} message={row.message} />;
});

function DayRow({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="header" style={styles.dayRow}>
      <View style={[styles.dayLine, { backgroundColor: colors.separator }]} />
      <View style={[styles.dayPill, { borderColor: colors.separator }]}>
        <Text tone="secondary" variant="captionStrong">
          {label}
        </Text>
      </View>
      <View style={[styles.dayLine, { backgroundColor: colors.separator }]} />
    </View>
  );
}

function UnreadRow({ count }: { count: number }) {
  const { colors } = useTheme();
  return (
    <View accessibilityLabel={`${count} new ${count === 1 ? "message" : "messages"}`} style={styles.unreadRow} testID="unread-divider">
      <View style={[styles.dayLine, { backgroundColor: colors.accent }]} />
      <Text tone="accent" variant="captionStrong">
        New
      </Text>
    </View>
  );
}

function SystemRow({ message, repeat }: { message: CachedMessage; repeat?: number }) {
  return (
    <Text style={styles.system} tone="tertiary" variant="footnote">
      <Text tone="secondary" variant="footnoteStrong">
        {message.sender.name}
      </Text>{" "}
      {message.text}
      {repeat ? ` (${repeat}×)` : ""}
    </Text>
  );
}

function ChatMessage({
  compact,
  highlighted,
  message,
  onAddReaction,
  onLongPress,
  onOpenThread,
  onRetry,
  onToggleReaction,
  selfUsername,
  serverUrl,
}: MessageRowProps & { compact: boolean; message: CachedMessage }) {
  const { colors } = useTheme();
  const { reduced } = useMotion();
  const failed = message.local?.status === "failed";
  const sending = message.local?.status === "sending";
  const author = message.sender.name || message.sender.username;
  const invite = useMemo(() => parseCallInvite(message.text, serverUrl), [message.text, serverUrl]);
  const media = useMemo(() => messageMedia(message), [message]);
  const chips = useMemo(() => reactionChips(message, selfUsername), [message, selfUsername]);

  const text = invite ? null : message.text.trim() ? <MessageText selfUsername={selfUsername} text={message.text} /> : null;
  const extras = (
    <>
      {invite ? <CallCard invite={invite} /> : null}
      {message.local?.upload ? <PendingUpload message={message} /> : <MessageAttachments media={media} />}
      <ReactionBar
        chips={chips}
        onAdd={() => onAddReaction(message)}
        onToggle={(chip) => onToggleReaction(message, chip)}
        selfUsername={selfUsername}
      />
      {message.replyCount > 0 && onOpenThread ? (
        <Pressable
          accessibilityHint="Opens the thread"
          accessibilityLabel={`${message.replyCount} ${message.replyCount === 1 ? "reply" : "replies"}`}
          feedback="opacity"
          onPress={() => onOpenThread(message)}
          style={styles.thread}
          testID={`thread-${message.id}`}
        >
          <Text tone="accent" variant="subheadStrong">
            {message.replyCount} {message.replyCount === 1 ? "reply" : "replies"}
          </Text>
          <Icon color={colors.accentText} name={icons.chevronRight} size={12} weight="semibold" />
        </Pressable>
      ) : null}
      {failed ? (
        <View style={styles.failed}>
          <Icon color={colors.danger} name={icons.alert} size={12} />
          <Text tone="danger" variant="footnoteStrong">
            Not sent · Tap to retry
          </Text>
        </View>
      ) : null}
    </>
  );

  const label = [
    `${author}, ${formatTime(message.sentAt)}.`,
    invite ? "Call invitation." : plainText(message.text),
    media.length ? `${media.length} ${media.length === 1 ? "attachment" : "attachments"}.` : "",
    message.editedAt ? "Edited." : "",
    chips.length ? `Reactions: ${chips.map((chip) => `${chip.name.replace(/_/g, " ")} ${chip.count}`).join(", ")}.` : "",
    message.replyCount ? `${message.replyCount} ${message.replyCount === 1 ? "reply" : "replies"}.` : "",
    failed ? "Not sent." : sending ? "Sending." : "",
  ]
    .filter(Boolean)
    .join(" ");

  // One VoiceOver element for who/when/what (long press = actions); call
  // cards, files, reactions and the thread link stay separately reachable.
  const a11y = {
    accessibilityActions: [{ label: "Actions", name: "longpress" }],
    accessibilityHint: failed ? "Double tap to send again" : "Double tap and hold for actions",
    accessibilityLabel: label,
    accessible: true,
    onAccessibilityAction: (event: { nativeEvent: { actionName: string } }) => {
      if (event.nativeEvent.actionName === "longpress") onLongPress(message);
    },
    onAccessibilityTap: failed ? () => onRetry(message) : undefined,
  };

  return (
    <Animated.View entering={message.local && !reduced ? FadeIn.duration(140) : undefined}>
      <Pressable
        accessible={false}
        delayLongPress={280}
        feedback="highlight"
        onLongPress={() => onLongPress(message)}
        onPress={failed ? () => onRetry(message) : undefined}
        style={[
          compact ? styles.compactRow : styles.messageRow,
          highlighted && { backgroundColor: colors.mentionBackground },
          sending && !message.local?.upload && styles.sending,
        ]}
        testID={message.local ? "message-pending" : `message-${message.id}`}
      >
        {compact ? (
          <View style={styles.compactBody}>
            {/* A grouped row with only a photo, file or call card has no text: an
                empty element is dropped by VoiceOver, so stretch it under the row. */}
            <View {...a11y} style={text || message.editedAt ? undefined : StyleSheet.absoluteFill}>
              {text}
              {message.editedAt ? (
                <Text tone="tertiary" variant="caption">
                  (edited)
                </Text>
              ) : null}
            </View>
            {extras}
          </View>
        ) : (
          <View style={styles.message}>
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Avatar name={author} size={AVATAR} />
            </View>
            <View style={styles.messageBody}>
              <View {...a11y} style={styles.content}>
                <View style={styles.meta}>
                  <Text numberOfLines={1} style={styles.author} variant="headline">
                    {author}
                  </Text>
                  <Text tabular tone="tertiary" variant="caption">
                    {sending ? "Sending…" : formatTime(message.sentAt)}
                  </Text>
                  {message.editedAt ? (
                    <Text tone="tertiary" variant="caption">
                      (edited)
                    </Text>
                  ) : null}
                </View>
                {text}
              </View>
              {extras}
            </View>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  author: { flexShrink: 1 },
  compactBody: { gap: space.xs, paddingLeft: AVATAR + space.md },
  content: { gap: space.xs - 1 },
  compactRow: { paddingBottom: space.xxs, paddingHorizontal: space.lg, paddingTop: space.xxs },
  dayLine: { flex: 1, height: hairline },
  dayPill: { borderRadius: 999, borderWidth: hairline, paddingHorizontal: space.md - 2, paddingVertical: 3 },
  dayRow: { alignItems: "center", flexDirection: "row", gap: space.sm, paddingBottom: space.sm, paddingHorizontal: space.lg, paddingTop: space.lg },
  failed: { alignItems: "center", flexDirection: "row", gap: space.xs },
  message: { flexDirection: "row", gap: space.md },
  messageBody: { flex: 1, gap: space.xs - 1 },
  messageRow: { paddingBottom: space.xxs, paddingHorizontal: space.lg, paddingTop: space.sm + 2 },
  meta: { alignItems: "baseline", flexDirection: "row", gap: space.sm },
  sending: { opacity: 0.55 },
  system: { paddingHorizontal: space.xxl, paddingVertical: space.xs + 2, textAlign: "center" },
  thread: { alignItems: "center", alignSelf: "flex-start", flexDirection: "row", gap: space.xs, minHeight: 28 },
  unreadRow: { alignItems: "center", flexDirection: "row", gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.sm },
});
