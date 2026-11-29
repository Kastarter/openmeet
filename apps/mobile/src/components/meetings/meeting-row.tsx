import { router } from "expo-router";
import { memo } from "react";
import { StyleSheet, View } from "react-native";
import { meetingSlugFromPath, type CalendarEvent } from "@/lib/api";
import { eventPhase } from "@/lib/meetings/agenda";
import { formatTimeIn, relativeStart } from "@/lib/meetings/time";
import { isJoinable, openJoin } from "@/lib/queries/meetings";
import { Button, gutter, hairline, Icon, icons, Pressable, space, Tag, Text, useLargeText, useTheme } from "@/ui";

const RSVP_TAG: Record<string, { label: string; tone: "success" | "warning" | "neutral" }> = {
  accepted: { label: "Going", tone: "success" },
  declined: { label: "Declined", tone: "neutral" },
  tentative: { label: "Maybe", tone: "warning" },
};

/** One agenda row: time column, a colored rail, title and who; Join when the call is open. */
export const MeetingRow = memo(function MeetingRow({
  event,
  last,
  now,
  timeZone,
}: {
  event: CalendarEvent;
  last: boolean;
  now: number;
  timeZone: string;
}) {
  const { colors } = useTheme();
  // At accessibility sizes the time moves above the title so the title keeps the width.
  const largeText = useLargeText();
  const props = event.extendedProps;
  const phase = eventPhase(event, now);
  const joinable = isJoinable(event, now);
  const slug = meetingSlugFromPath(props.meetingPath);
  const hasCall = Boolean(props.meetingId);
  const busy = props.detailsVisibility === "busy";
  const people = props.attendees.length;
  const soon = phase === "upcoming" ? relativeStart(event.start, event.end, now) : null;
  const subtitle = [
    soon && /min/.test(soon) ? soon : null,
    props.isOwner ? (people ? `${people + 1} people` : null) : props.ownerName,
    props.isRecurring ? "Repeats" : null,
    busy ? null : hasCall ? "OpenMeet call" : props.location,
  ]
    .filter(Boolean)
    .join(" · ");
  const rsvp = !props.isOwner && props.viewerRsvpStatus ? RSVP_TAG[props.viewerRsvpStatus] : null;
  const ended = phase === "ended";

  return (
    <Pressable
      accessibilityHint="Shows the meeting details"
      accessibilityLabel={`${event.title}, ${event.allDay ? "all day" : `${formatTimeIn(event.start, timeZone)} to ${formatTimeIn(event.end, timeZone)}`}${phase === "live" ? ", happening now" : ""}`}
      disabled={busy}
      feedback="highlight"
      onPress={() => router.push({ params: { id: event.id }, pathname: "/meeting/[id]" })}
      style={styles.row}
      testID={`meeting-${event.id}`}
    >
      {largeText ? null : (
        <View style={styles.timeColumn}>
          {event.allDay ? (
            <Text tone="secondary" variant="footnoteStrong">
              All day
            </Text>
          ) : (
            <>
              <Text tabular tone={ended ? "tertiary" : "primary"} variant="subheadStrong">
                {formatTimeIn(event.start, timeZone)}
              </Text>
              <Text tabular tone="tertiary" variant="footnote">
                {formatTimeIn(event.end, timeZone)}
              </Text>
            </>
          )}
        </View>
      )}
      <View
        style={[
          styles.rail,
          { backgroundColor: hasCall && !ended ? colors.accent : colors.separator, opacity: phase === "live" || !hasCall || ended ? 1 : 0.45 },
          phase === "live" && styles.railLive,
        ]}
      />
      <View style={[styles.body, !last && { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}>
        <View style={styles.flex}>
          {largeText ? (
            <Text tabular tone={ended ? "tertiary" : "secondary"} variant="subheadStrong">
              {event.allDay ? "All day" : `${formatTimeIn(event.start, timeZone)} – ${formatTimeIn(event.end, timeZone)}`}
            </Text>
          ) : null}
          <View style={styles.titleRow}>
            {phase === "live" ? <Tag label="Now" tone="accent" /> : null}
            <Text numberOfLines={largeText ? 3 : 1} style={styles.shrink} tone={ended || props.viewerRsvpStatus === "declined" ? "secondary" : "primary"} variant="headline">
              {event.title}
            </Text>
          </View>
          {subtitle || rsvp ? (
            <View style={styles.titleRow}>
              {rsvp ? <Tag label={rsvp.label} tone={rsvp.tone} /> : null}
              {subtitle ? (
                <Text numberOfLines={largeText ? 2 : 1} style={styles.shrink} tone="secondary" variant="subhead">
                  {subtitle}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
        {joinable && slug && props.meetingId ? (
          <Button
            accessibilityLabel={`Join ${event.title}`}
            label="Join"
            onPress={() => openJoin(props.meetingId!, slug, event.title)}
            size="small"
            testID={`join-${event.id}`}
            variant={phase === "live" ? "primary" : "secondary"}
          />
        ) : busy ? null : (
          <Icon color={colors.textTertiary} name={icons.chevronRight} size={13} weight="semibold" />
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  body: {
    alignItems: "center",
    alignSelf: "stretch",
    flex: 1,
    flexDirection: "row",
    gap: space.md,
    minHeight: 64,
    paddingRight: gutter,
    paddingVertical: space.md,
  },
  flex: { flex: 1, gap: 3 },
  rail: { alignSelf: "stretch", borderRadius: 2, marginVertical: space.md, width: 3 },
  railLive: { width: 4 },
  row: { alignItems: "center", flexDirection: "row", gap: space.md, paddingLeft: gutter },
  shrink: { flexShrink: 1 },
  timeColumn: { alignItems: "flex-end", minWidth: 64 },
  titleRow: { alignItems: "center", flexDirection: "row", gap: space.sm - 2 },
});
