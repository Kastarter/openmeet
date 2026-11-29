import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { Icon, type IconName } from "@/components/icon";
import { meetingSlugFromPath } from "@/lib/api";
import { durationLabel, formatDayHeading, formatTimeRange } from "@/lib/format";
import { cachedEvent, isJoinable } from "@/lib/meetings";
import { useSignedInUser } from "@/lib/session";
import { openCall } from "@/lib/start-meeting";
import { useTheme } from "@/lib/theme";

const RSVP_LABEL: Record<string, string> = {
  accepted: "Going",
  declined: "Not going",
  tentative: "Maybe",
};

export default function MeetingDetailScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const event = cachedEvent(id);
  const me = useSignedInUser();

  if (!event) {
    return (
      <EmptyState
        icon={{ android: "event_busy", ios: "calendar.badge.exclamationmark" }}
        message="Open it from the Meetings tab."
        title="Meeting not found"
      />
    );
  }

  const props = event.extendedProps;
  const slug = meetingSlugFromPath(props.meetingPath);
  const joinable = isJoinable(event);
  const ended = new Date(event.end).getTime() < Date.now();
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
        <Text style={[styles.title, { color: colors.text }]}>{event.title}</Text>

        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <InfoRow icon={{ android: "calendar_today", ios: "calendar" }} text={formatDayHeading(event.start)} />
          <InfoRow
            detail={durationLabel(event.start, event.end)}
            icon={{ android: "schedule", ios: "clock" }}
            text={formatTimeRange(event.start, event.end)}
          />
          {props.isRecurring ? <InfoRow icon={{ android: "repeat", ios: "repeat" }} text="Repeats" /> : null}
          {props.location ? <InfoRow icon={{ android: "location_on", ios: "mappin.and.ellipse" }} text={props.location} /> : null}
          <InfoRow
            icon={{ android: "videocam", ios: "video" }}
            last
            text={props.meetingId ? "OpenMeet video call" : "No video call"}
          />
        </View>

        {props.meetingId && slug ? (
          <Button
            disabled={ended}
            label={ended ? "This meeting has ended" : joinable ? "Join call" : "Join early"}
            onPress={() => openCall(props.meetingId!, slug, event.title)}
            style={styles.join}
          />
        ) : null}

        {props.description ? (
          <>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Agenda</Text>
            <View style={[styles.card, styles.padded, { backgroundColor: colors.surface }]}>
              <Text style={[styles.description, { color: colors.text }]}>{props.description}</Text>
            </View>
          </>
        ) : null}

        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{people.length === 1 ? "1 person" : `${people.length} people`}</Text>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          {people.map((person, index) => (
            <View
              key={`${person.email}-${index}`}
              style={[
                styles.person,
                index < people.length - 1 && { borderBottomColor: colors.separator, borderBottomWidth: StyleSheet.hairlineWidth },
              ]}
            >
              <Avatar name={person.name} size={34} />
              <View style={styles.flex}>
                <Text numberOfLines={1} style={[styles.personName, { color: colors.text }]}>
                  {person.name}
                </Text>
                {person.email ? (
                  <Text numberOfLines={1} style={[styles.personEmail, { color: colors.textSecondary }]}>
                    {person.email}
                  </Text>
                ) : null}
              </View>
              <Text style={[styles.rsvp, { color: colors.textSecondary }]}>
                {person.organizer ? "Organizer" : person.rsvp ? (RSVP_LABEL[person.rsvp] ?? person.rsvp) : "Invited"}
              </Text>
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
      <Icon color={colors.accentText} name={icon} size={18} />
      <View style={[styles.infoBody, !last && { borderBottomColor: colors.separator, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        <Text style={[styles.infoText, { color: colors.text }]}>{text}</Text>
        {detail ? <Text style={[styles.infoDetail, { color: colors.textSecondary }]}>{detail}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderCurve: "continuous", borderRadius: 14, overflow: "hidden" },
  content: { gap: 8, padding: 16, paddingBottom: 48 },
  description: { fontSize: 16, lineHeight: 22 },
  flex: { flex: 1 },
  infoBody: { alignItems: "center", flex: 1, flexDirection: "row", justifyContent: "space-between", paddingRight: 16, paddingVertical: 13 },
  infoDetail: { fontSize: 15 },
  infoRow: { alignItems: "center", flexDirection: "row", gap: 14, paddingLeft: 16 },
  infoText: { fontSize: 16 },
  join: { marginTop: 12 },
  padded: { padding: 16 },
  person: { alignItems: "center", flexDirection: "row", gap: 12, marginLeft: 16, paddingRight: 16, paddingVertical: 10 },
  personEmail: { fontSize: 13, marginTop: 1 },
  personName: { fontSize: 16, fontWeight: "500" },
  rsvp: { fontSize: 14 },
  sectionTitle: { fontSize: 13, fontWeight: "600", marginLeft: 16, marginTop: 20, textTransform: "uppercase" },
  title: { fontSize: 28, fontWeight: "700", letterSpacing: -0.3, marginBottom: 12, marginTop: 4 },
});
