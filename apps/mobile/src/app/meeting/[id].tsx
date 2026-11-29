import { useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { meetingSlugFromPath } from "@/lib/api";
import { durationLabel, formatDayHeading, formatTimeRange } from "@/lib/format";
import { findCachedEvent, isJoinable, openCall } from "@/lib/queries/meetings";
import { useSignedInUser } from "@/lib/session";
import { Avatar, Button, EmptyState, gutter, hairline, Icon, type IconName, radius, space, Tag, Text, useTheme } from "@/ui";

const RSVP_LABEL: Record<string, string> = {
  accepted: "Going",
  declined: "Not going",
  tentative: "Maybe",
};

export default function MeetingDetailScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const event = findCachedEvent(useQueryClient(), id);
  const me = useSignedInUser();

  if (!event) {
    return (
      <EmptyState
        icon={{ android: "event_busy", ios: "calendar.badge.exclamationmark" }}
        message="It may have been moved or cancelled. Open it again from Meetings."
        title="Meeting not found"
      />
    );
  }

  const props = event.extendedProps;
  const slug = meetingSlugFromPath(props.meetingPath);
  const joinable = isJoinable(event);
  const now = Date.now();
  const ended = new Date(event.end).getTime() < now;
  const live = new Date(event.start).getTime() <= now && !ended;
  const people = [
    {
      email: props.isOwner ? (me?.email ?? "") : "",
      name: props.isOwner ? (me?.name ?? "You") : (props.ownerName ?? "Organizer"),
      organizer: true,
      rsvp: null as string | null,
    },
    ...props.attendees.map((attendee) => ({
      email: attendee.email,
      name: attendee.name ?? attendee.email,
      organizer: false,
      rsvp: attendee.rsvpStatus,
    })),
  ];

  return (
    <>
      <Stack.Screen options={{ title: "" }} />
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: colors.groupedBackground }}>
        {live ? <Tag label="Happening now" tone="accent" /> : null}
        <Text accessibilityRole="header" style={styles.title} variant="title1">
          {event.title}
        </Text>

        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <InfoRow icon={{ android: "calendar_today", ios: "calendar" }} text={formatDayHeading(event.start)} />
          <InfoRow detail={durationLabel(event.start, event.end)} icon={{ android: "schedule", ios: "clock" }} text={formatTimeRange(event.start, event.end)} />
          {props.isRecurring ? <InfoRow icon={{ android: "repeat", ios: "repeat" }} text="Repeats" /> : null}
          {props.location ? <InfoRow icon={{ android: "location_on", ios: "mappin.and.ellipse" }} text={props.location} /> : null}
          <InfoRow icon={{ android: "videocam", ios: "video" }} last text={props.meetingId ? "OpenMeet video call" : "No video call"} />
        </View>

        {props.meetingId && slug ? (
          <Button
            disabled={ended}
            icon={ended ? undefined : { android: "videocam", ios: "video.fill" }}
            label={ended ? "This meeting has ended" : joinable ? "Join call" : "Join early"}
            onPress={() => openCall(props.meetingId!, slug, event.title)}
            style={styles.join}
            testID="join-call"
          />
        ) : null}

        {props.description ? (
          <>
            <Text style={styles.sectionTitle} tone="secondary" uppercase variant="overline">
              Agenda
            </Text>
            <View style={[styles.card, styles.padded, { backgroundColor: colors.surface }]}>
              <Text selectable variant="body">
                {props.description}
              </Text>
            </View>
          </>
        ) : null}

        <Text style={styles.sectionTitle} tone="secondary" uppercase variant="overline">
          {people.length === 1 ? "1 person" : `${people.length} people`}
        </Text>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          {people.map((person, index) => (
            <View key={`${person.email}-${index}`} style={styles.person}>
              <Avatar name={person.name} size={34} />
              <View style={[styles.personBody, index < people.length - 1 && { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}>
                <View style={styles.flex}>
                  <Text numberOfLines={1} variant="bodyStrong">
                    {person.name}
                  </Text>
                  {person.email ? (
                    <Text numberOfLines={1} tone="secondary" variant="footnote">
                      {person.email}
                    </Text>
                  ) : null}
                </View>
                <Text tone="secondary" variant="subhead">
                  {person.organizer ? "Organizer" : person.rsvp ? (RSVP_LABEL[person.rsvp] ?? person.rsvp) : "Invited"}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </>
  );
}

function InfoRow({ detail, icon, last, text }: { detail?: string; icon: IconName; last?: boolean; text: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.infoRow}>
      <Icon color={colors.textSecondary} name={icon} size={17} />
      <View style={[styles.infoBody, !last && { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}>
        <Text style={styles.flex} variant="body">
          {text}
        </Text>
        {detail ? (
          <Text tone="secondary" variant="callout">
            {detail}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderCurve: "continuous", borderRadius: radius.lg, overflow: "hidden" },
  content: { gap: space.sm, padding: gutter, paddingBottom: space.huge },
  flex: { flex: 1 },
  infoBody: { alignItems: "center", flex: 1, flexDirection: "row", gap: space.sm, minHeight: 48, paddingRight: gutter, paddingVertical: space.md },
  infoRow: { alignItems: "center", flexDirection: "row", gap: space.md + 2, paddingLeft: gutter },
  join: { marginTop: space.md },
  padded: { padding: gutter },
  person: { alignItems: "center", flexDirection: "row", gap: space.md, paddingLeft: gutter },
  personBody: { alignItems: "center", flex: 1, flexDirection: "row", gap: space.sm, paddingRight: gutter, paddingVertical: space.sm + 2 },
  sectionTitle: { marginTop: space.xl, paddingHorizontal: gutter },
  title: { marginBottom: space.md, marginTop: space.xs },
});
