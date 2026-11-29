import { memo } from "react";
import { StyleSheet, View } from "react-native";
import type { MeetingPreview } from "@/lib/api";
import type { CallInvite } from "@/lib/chat/message-content";
import { durationLabel, formatTime } from "@/lib/format";
import { useMeetingPreview } from "@/lib/queries/chat";
import { openJoin } from "@/lib/queries/meetings";
import { Button, hairline, Icon, radius, Skeleton, space, Text, useTheme, useToast } from "@/ui";
import { chatIcons } from "./chat-icons";

function detail(preview: MeetingPreview) {
  if (preview.state === "live") return "Live now";
  if (preview.state === "upcoming") return preview.startsAt ? `Starts ${formatTime(preview.startsAt)}` : "Upcoming";
  const parts = ["Ended"];
  if (preview.endedAt) parts.push(formatTime(preview.endedAt));
  const minutes = preview.startsAt && preview.endedAt ? (Date.parse(preview.endedAt) - Date.parse(preview.startsAt)) / 60_000 : 0;
  const text = parts.join(" ");
  return minutes >= 1 && minutes <= 24 * 60 ? `${text} · ${durationLabel(preview.startsAt!, preview.endedAt!)}` : text;
}

/**
 * A call started from chat (`[Join video call](/m/<slug>)`) as a card: title,
 * live/upcoming/ended state from `GET /api/meetings/preview`, and a Join button
 * that opens the app's own call screen. Ended calls have nothing to join.
 */
export const CallCard = memo(function CallCard({ invite }: { invite: CallInvite }) {
  const { colors } = useTheme();
  const toast = useToast();
  const preview = useMeetingPreview(invite.slug);
  const data = preview.data;
  const live = data?.state === "live";
  const ended = data?.state === "ended";
  const audio = invite.mode === "audio";

  const join = () => {
    if (!data?.id) {
      toast.show({ message: "Update the server to join calls from the app.", title: "Can't join from here", tone: "error" });
      return;
    }
    openJoin(data.id, data.slug, data.title);
  };

  const title = data?.title ?? (audio ? "Audio call" : "Video call");
  return (
    <View
      accessibilityLabel={data ? `${title}. ${detail(data)}` : title}
      style={[styles.card, { backgroundColor: colors.surfaceRaised, borderColor: live ? colors.accent : colors.border }]}
      testID="call-card"
    >
      <View style={[styles.icon, { backgroundColor: live ? colors.accent : colors.accentSoft }]}>
        <Icon color={live ? colors.onAccent : colors.accentText} name={audio ? chatIcons.phone : data?.state === "upcoming" ? chatIcons.calendar : chatIcons.video} size={18} />
      </View>
      <View style={styles.text}>
        <Text numberOfLines={2} variant="subheadStrong">
          {title}
        </Text>
        {preview.isPending ? (
          <Skeleton height={12} style={styles.skeleton} width={90} />
        ) : (
          <View style={styles.meta}>
            {live ? <View style={[styles.liveDot, { backgroundColor: colors.success }]} /> : null}
            <Text tone={live ? "success" : "secondary"} variant="caption">
              {data ? detail(data) : preview.isError ? "No longer available" : ""}
            </Text>
          </View>
        )}
      </View>
      {ended || preview.isError ? null : (
        <Button
          accessibilityLabel={`Join ${title}`}
          disabled={!data}
          label="Join"
          onPress={join}
          size="small"
          testID="call-card-join"
          variant="primary"
        />
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    alignSelf: "stretch",
    borderCurve: "continuous",
    borderRadius: radius.md,
    borderWidth: hairline * 2,
    flexDirection: "row",
    gap: space.md - 2,
    maxWidth: 360,
    padding: space.md - 2,
  },
  icon: { alignItems: "center", borderCurve: "continuous", borderRadius: radius.sm + 2, height: 38, justifyContent: "center", width: 38 },
  liveDot: { borderRadius: 3, height: 6, width: 6 },
  meta: { alignItems: "center", flexDirection: "row", gap: space.xs + 1 },
  skeleton: { marginTop: 4 },
  text: { flex: 1, gap: 2 },
});
