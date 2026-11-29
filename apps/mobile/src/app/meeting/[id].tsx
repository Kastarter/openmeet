import { useQueryClient } from "@tanstack/react-query";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Alert, RefreshControl, ScrollView, Share, StyleSheet, Switch, View } from "react-native";
import { useState } from "react";
import { describeError, meetingSlugFromPath, type CalendarEvent, type RsvpStatus } from "@/lib/api";
import type { MeetingDetail } from "@/lib/api/meeting-types";
import { eventPhase } from "@/lib/meetings/agenda";
import { durationLabel, formatLongDate, formatTimeRangeIn, relativeStart, zoneAbbreviation } from "@/lib/meetings/time";
import {
  findCachedEvent,
  findCachedEventByMeetingId,
  isJoinable,
  openJoin,
  useCancelMeeting,
  useMeetingDetail,
  useMeetingTimeZone,
  useRsvp,
  useSetLobby,
} from "@/lib/queries/meetings";
import { useSession, useSignedInUser } from "@/lib/session";
import {
  Avatar,
  Button,
  EmptyState,
  gutter,
  hairline,
  Icon,
  IconButton,
  icons,
  ListRow,
  ListRowIcon,
  ListSection,
  radius,
  SegmentedControl,
  Skeleton,
  SkeletonGroup,
  space,
  Tag,
  Text,
  useMenu,
  useTheme,
  useToast,
  type IconName,
} from "@/ui";

const RSVP_LABEL: Record<string, string> = { accepted: "Going", declined: "Declined", tentative: "Maybe" };
const RSVP_OPTIONS: { label: string; value: RsvpStatus }[] = [
  { label: "Going", value: "accepted" },
  { label: "Maybe", value: "tentative" },
  { label: "No", value: "declined" },
];

interface Person {
  email: string;
  name: string;
  role: string;
  you?: boolean;
}

/**
 * Meeting detail. Opens from the calendar cache at once (time, title,
 * permissions) and fills in invitees, the waiting room and recordings from
 * `GET /api/meetings/[id]/detail`. `id` is the calendar event id; a deep
 * link may pass `meetingId` instead.
 */
export default function MeetingDetailScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const menu = useMenu();
  const queryClient = useQueryClient();
  const { serverUrl } = useSession();
  const me = useSignedInUser();
  const { device, timeZone } = useMeetingTimeZone();
  const params = useLocalSearchParams<{ id: string; meetingId?: string }>();
  const event = findCachedEvent(queryClient, params.id) ?? (params.meetingId ? findCachedEventByMeetingId(queryClient, params.meetingId) : null);
  const meetingId = event?.extendedProps.meetingId ?? params.meetingId ?? null;
  const detailQuery = useMeetingDetail(meetingId);
  const detail = detailQuery.data?.meeting;
  const recordings = detailQuery.data?.recordings ?? [];
  const cancel = useCancelMeeting();
  const rsvp = useRsvp();
  const lobby = useSetLobby(meetingId ?? "");
  const [refreshing, setRefreshing] = useState(false);

  if (!event && !detail) {
    if (meetingId && detailQuery.isPending) return <DetailSkeleton />;
    return (
      <EmptyState
        icon={{ android: "event_busy", ios: "calendar.badge.exclamationmark" }}
        message="It may have been moved or cancelled. Open it again from Meetings."
        title="Meeting not found"
      />
    );
  }

  const title = event?.title ?? detail!.title;
  const start = event?.start ?? detail!.startsAt;
  const end = event?.end ?? detail!.endsAt;
  const props = event?.extendedProps;
  const slug = detail?.slug ?? meetingSlugFromPath(props?.meetingPath);
  const now = Date.now();
  const phase = detail?.lifecycle === "cancelled" ? "cancelled" : event ? eventPhase(event, now) : detail!.lifecycle === "live" ? "live" : now > new Date(end).getTime() ? "ended" : "upcoming";
  const closed = detail ? ["cancelled", "ended", "expired"].includes(detail.lifecycle) && !detail.isPersonalRoom : phase === "ended";
  const joinable = event ? isJoinable(event, now) : detail?.lifecycle === "live";
  const isHost = detail?.viewer.isHost ?? props?.isOwner ?? false;
  const isOrganizer = detail?.viewer.isOrganizer ?? props?.isOwner ?? false;
  const canEdit = Boolean(meetingId && isOrganizer && !closed && phase !== "live" && (props?.viewerCanEditSchedule ?? true));
  const canDelete = Boolean(event && (props?.viewerCanDelete ?? props?.isOwner));
  const myRsvp = (props?.viewerRsvpStatus ?? detail?.viewer.rsvpStatus ?? null) as RsvpStatus | null;
  const canRsvp = Boolean(props?.viewerCanRsvp ?? (detail && !detail.viewer.isOrganizer && detail.lifecycle === "upcoming"));
  const startsIn = phase === "upcoming" ? relativeStart(start, end, now) : null;
  const people = peopleFor(detail, event, me);
  const zoneNote =
    timeZone !== device
      ? `Times in ${zoneAbbreviation(start, timeZone)} (your OpenMeet time zone)`
      : detail?.scheduledTimeZone && detail.scheduledTimeZone !== timeZone
        ? `Scheduled in ${detail.scheduledTimeZone.replace(/_/g, " ")}`
        : null;
  const link = serverUrl && slug ? `${serverUrl.replace(/\/+$/, "")}/m/${slug}` : null;

  function confirmCancel() {
    if (!event) return;
    const recurring = event.extendedProps.isRecurring;
    const verb = isOrganizer && meetingId && phase === "upcoming" ? "Cancel" : "Delete";
    const run = (scope: "occurrence" | "series") =>
      cancel.mutate(
        { event, scope },
        {
          onError: (error) => toast.show({ message: describeError(error), title: `Couldn't ${verb.toLowerCase()} the meeting`, tone: "error" }),
          onSuccess: () => toast.show({ title: verb === "Cancel" ? "Meeting cancelled" : "Meeting deleted", tone: "success" }),
        },
      );
    const message = verb === "Cancel" && people.length > 1 ? "Everyone invited gets a cancellation email." : undefined;
    if (recurring) {
      menu.open({
        actions: [
          { destructive: true, label: `${verb} this occurrence`, onPress: () => { run("occurrence"); router.back(); } },
          { destructive: true, label: `${verb} all occurrences`, onPress: () => { run("series"); router.back(); } },
        ],
        message,
        title: `${verb} “${title}”?`,
      });
      return;
    }
    Alert.alert(`${verb} “${title}”?`, message, [
      { style: "cancel", text: "Keep" },
      {
        onPress: () => {
          run("series");
          router.back();
        },
        style: "destructive",
        text: verb,
      },
    ]);
  }

  function openMenu() {
    menu.open({
      actions: [
        ...(canEdit ? [{ icon: { android: "edit", ios: "pencil" } as IconName, label: "Edit", onPress: () => router.push({ params: { eventId: event?.id ?? "", meetingId: meetingId! }, pathname: "/meeting/edit" }) }] : []),
        ...(link ? [{ label: "Share link", onPress: () => void Share.share({ message: link, url: link }) }] : []),
        ...(canDelete ? [{ destructive: true, label: isOrganizer && meetingId && phase === "upcoming" ? "Cancel meeting" : "Delete", onPress: confirmCancel }] : []),
      ],
      title,
    });
  }

  function setRsvp(status: RsvpStatus) {
    rsvp.mutate(
      { eventId: props?.eventId, meetingId, status },
      { onError: (error) => toast.show({ message: describeError(error), title: "Couldn't save your reply", tone: "error" }) },
    );
  }

  async function refresh() {
    setRefreshing(true);
    await Promise.all([detailQuery.refetch(), queryClient.invalidateQueries({ queryKey: ["calendar"] })]).finally(() => setRefreshing(false));
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (canEdit || canDelete || link ? <IconButton accessibilityLabel="More actions" icon={icons.more} onPress={openMenu} testID="meeting-menu" /> : null),
          title: "",
        }}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={meetingId ? <RefreshControl onRefresh={refresh} refreshing={refreshing} /> : undefined}
        style={{ backgroundColor: colors.groupedBackground }}
        testID="meeting-detail"
      >
        <View style={styles.tags}>
          {phase === "live" ? <Tag label="Happening now" tone="accent" /> : null}
          {phase === "cancelled" ? <Tag label="Cancelled" tone="danger" /> : null}
          {startsIn && phase === "upcoming" ? <Tag label={startsIn} tone="info" /> : null}
          {closed && phase !== "cancelled" ? <Tag label="Ended" tone="neutral" /> : null}
        </View>
        <Text accessibilityRole="header" style={styles.title} variant="title1">
          {title}
        </Text>

        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <InfoRow icon={icons.calendar} text={formatLongDate(start, timeZone)} />
          <InfoRow
            detail={durationLabel(start, end)}
            icon={{ android: "schedule", ios: "clock" }}
            note={zoneNote}
            text={event?.allDay ? "All day" : formatTimeRangeIn(start, end, timeZone)}
          />
          {props?.isRecurring ? <InfoRow icon={{ android: "repeat", ios: "repeat" }} text="Repeats" /> : null}
          {props?.location ? <InfoRow icon={{ android: "location_on", ios: "mappin.and.ellipse" }} text={props.location} /> : null}
          <InfoRow icon={icons.video} last text={meetingId ? "OpenMeet video call" : "No video call"} />
        </View>

        {meetingId && slug && !closed ? (
          <Button
            icon={{ android: "videocam", ios: "video.fill" }}
            label={joinable ? "Join call" : "Join early"}
            onPress={() => openJoin(meetingId, slug, title)}
            style={styles.join}
            testID="join-call"
          />
        ) : null}

        {canRsvp ? (
          <View style={styles.block}>
            <Text style={styles.sectionTitle} tone="secondary" uppercase variant="overline">
              Going?
            </Text>
            <SegmentedControl
              accessibilityLabel="Your reply"
              onChange={setRsvp}
              options={RSVP_OPTIONS}
              value={(myRsvp ?? "") as RsvpStatus}
            />
          </View>
        ) : null}

        {meetingId ? (
          <ListSection style={styles.block}>
            <ListRow
              chevron
              detail={closed ? "Summary, action items and transcript" : "Shared notes appear here after the call"}
              leading={<ListRowIcon color={colors.info} icon={icons.sparkles} />}
              onPress={() => router.push({ params: { meetingId, title }, pathname: "/meeting/notes" })}
              testID="open-notes"
              title="Notes and summary"
            />
            {recordings.length ? (
              <ListRow
                chevron
                detail={`${recordings.length} ${recordings.length === 1 ? "recording" : "recordings"}`}
                leading={<ListRowIcon color={colors.danger} icon={{ android: "play_circle", ios: "play.rectangle.fill" }} />}
                onPress={() => router.push({ params: { meetingId, title }, pathname: "/meeting/notes" })}
                testID="open-recordings"
                title="Recordings"
              />
            ) : null}
            {isHost && detail && !closed ? (
              <ListRow
                accessory={
                  <Switch
                    accessibilityLabel="Waiting room"
                    disabled={lobby.isPending}
                    ios_backgroundColor={colors.surfacePressed}
                    onValueChange={(value) =>
                      lobby.mutate(value, {
                        onError: (error) => toast.show({ message: describeError(error), title: "Couldn't change the waiting room", tone: "error" }),
                      })
                    }
                    testID="lobby-switch"
                    trackColor={{ false: colors.surfacePressed, true: colors.success }}
                    value={lobby.isPending ? Boolean(lobby.variables) : detail.lobbyEnabled}
                  />
                }
                detail={detail.lobbyEnabled ? "You let each person in" : "Anyone with the link joins directly"}
                leading={<ListRowIcon color={colors.warning} icon={{ android: "door_front", ios: "door.left.hand.open" }} />}
                title="Waiting room"
              />
            ) : null}
          </ListSection>
        ) : null}

        {props?.description || detail?.agenda ? (
          <>
            <Text style={styles.sectionTitle} tone="secondary" uppercase variant="overline">
              Agenda
            </Text>
            <View style={[styles.card, styles.padded, { backgroundColor: colors.surface }]}>
              <Text selectable variant="body">
                {detail?.agenda || props?.description}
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
              <Avatar name={person.name} seed={person.email || person.name} size={34} />
              <View style={[styles.personBody, index < people.length - 1 && { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}>
                <View style={styles.flex}>
                  <Text numberOfLines={1} variant="bodyStrong">
                    {person.name}
                    {person.you ? <Text tone="secondary" variant="body"> (you)</Text> : null}
                  </Text>
                  {person.email && person.email !== person.name ? (
                    <Text numberOfLines={1} tone="secondary" variant="footnote">
                      {person.email}
                    </Text>
                  ) : null}
                </View>
                <Text tone={person.role === "Declined" ? "tertiary" : "secondary"} variant="subhead">
                  {person.role}
                </Text>
              </View>
            </View>
          ))}
          {detailQuery.isPending && meetingId && people.length <= 1 ? (
            <SkeletonGroup style={styles.padded}>
              <Skeleton width="60%" />
            </SkeletonGroup>
          ) : null}
        </View>
      </ScrollView>
    </>
  );
}

function peopleFor(detail: MeetingDetail | undefined, event: CalendarEvent | null, me: { email: string; name: string } | null): Person[] {
  if (detail) {
    const organizer: Person = {
      email: detail.organizer.email,
      name: detail.organizer.name,
      role: "Organizer",
      you: detail.viewer.isOrganizer,
    };
    return [
      organizer,
      ...detail.invites.map((invite) => ({
        email: invite.email,
        name: invite.name ?? invite.email,
        you: Boolean(me && invite.email.toLowerCase() === me.email.toLowerCase()),
        role: invite.isCoHost ? "Co-host" : invite.rsvpStatus ? (RSVP_LABEL[invite.rsvpStatus] ?? "Invited") : invite.optionality === "optional" ? "Optional" : "Invited",
      })),
    ];
  }
  const props = event!.extendedProps;
  return [
    {
      email: props.isOwner ? (me?.email ?? "") : (props.ownerEmail ?? ""),
      name: props.isOwner ? (me?.name ?? "You") : (props.ownerName ?? "Organizer"),
      role: "Organizer",
      you: props.isOwner,
    },
    ...props.attendees.map((attendee) => ({
      email: attendee.email,
      name: attendee.name ?? attendee.email,
      role: attendee.rsvpStatus ? (RSVP_LABEL[attendee.rsvpStatus] ?? "Invited") : "Invited",
    })),
  ];
}

function InfoRow({ detail, icon, last, note, text }: { detail?: string; icon: IconName; last?: boolean; note?: string | null; text: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.infoRow}>
      <Icon color={colors.textSecondary} name={icon} size={17} />
      <View style={[styles.infoBody, !last && { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}>
        <View style={styles.flex}>
          <Text variant="body">{text}</Text>
          {note ? (
            <Text tone="tertiary" variant="footnote">
              {note}
            </Text>
          ) : null}
        </View>
        {detail ? (
          <Text tone="secondary" variant="callout">
            {detail}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

function DetailSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={[styles.content, { backgroundColor: colors.groupedBackground, flex: 1 }]}>
      <SkeletonGroup style={styles.skeleton}>
        <Skeleton height={28} width="70%" />
        <Skeleton height={120} radius={radius.lg} />
        <Skeleton height={50} radius={radius.md} />
      </SkeletonGroup>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { marginTop: space.lg },
  card: { borderCurve: "continuous", borderRadius: radius.lg, overflow: "hidden" },
  content: { gap: space.sm, padding: gutter, paddingBottom: space.huge },
  flex: { flex: 1 },
  infoBody: { alignItems: "center", flex: 1, flexDirection: "row", gap: space.sm, minHeight: 48, paddingRight: gutter, paddingVertical: space.md },
  infoRow: { alignItems: "center", flexDirection: "row", gap: space.md + 2, paddingLeft: gutter },
  join: { marginTop: space.md },
  padded: { padding: gutter },
  person: { alignItems: "center", flexDirection: "row", gap: space.md, paddingLeft: gutter },
  personBody: { alignItems: "center", flex: 1, flexDirection: "row", gap: space.sm, paddingRight: gutter, paddingVertical: space.sm + 2 },
  sectionTitle: { marginBottom: space.xs, marginTop: space.xl, paddingHorizontal: gutter },
  skeleton: { gap: space.lg, paddingTop: space.huge * 2 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  title: { marginBottom: space.md, marginTop: space.xs },
});
