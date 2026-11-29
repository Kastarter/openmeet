import { router, Stack, useLocalSearchParams } from "expo-router";
import { CALL } from "@/components/call/theme";
import { useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { NotesMarkdown } from "@/components/meetings/notes-markdown";
import { describeError } from "@/lib/api";
import type { MeetingRecording } from "@/lib/api/meeting-types";
import { callClock } from "@/lib/call/call-state";
import { formatLongDate, formatTimeIn } from "@/lib/meetings/time";
import { useMeetingDetail, useMeetingNotes, useMeetingTimeZone } from "@/lib/queries/meetings";
import {
  Banner,
  EmptyState,
  ErrorState,
  gutter,
  hairline,
  Icon,
  IconButton,
  icons,
  Pressable,
  radius,
  SegmentedControl,
  Skeleton,
  SkeletonGroup,
  space,
  Text,
  useTheme,
} from "@/ui";

type Tab = "summary" | "notes" | "transcript";

/** After the call: AI summary and action items, full notes, your own notes, the transcript and recordings. */
export default function MeetingNotesScreen() {
  const { colors } = useTheme();
  const { meetingId, title } = useLocalSearchParams<{ meetingId: string; title?: string }>();
  const notes = useMeetingNotes(meetingId);
  const detail = useMeetingDetail(meetingId);
  const { timeZone } = useMeetingTimeZone();
  const [tab, setTab] = useState<Tab>("summary");
  const [refreshing, setRefreshing] = useState(false);
  const recordings = detail.data?.recordings ?? [];
  const data = notes.data;
  const ai = data?.aiNotes;
  const generating = ai ? ai.status === "pending" || ai.status === "running" : false;
  const hasAnything = Boolean(ai?.summaryMd || ai?.contentMd || data?.actionItems.length || data?.transcript?.text || data?.roughNote?.contentMd);

  async function refresh() {
    setRefreshing(true);
    await Promise.all([notes.refetch(), detail.refetch()]).finally(() => setRefreshing(false));
  }

  let body: React.ReactNode;
  if (notes.isPending) {
    body = (
      <SkeletonGroup style={styles.skeleton}>
        <Skeleton height={18} width="40%" />
        <Skeleton />
        <Skeleton />
        <Skeleton width="80%" />
        <Skeleton height={18} style={styles.gapTop} width="35%" />
        <Skeleton />
        <Skeleton width="70%" />
      </SkeletonGroup>
    );
  } else if (notes.isError && !data) {
    body = <ErrorState message={describeError(notes.error)} onRetry={() => void notes.refetch()} retrying={notes.isFetching} title="Couldn't load the notes" />;
  } else if (!hasAnything && !generating) {
    body = (
      <EmptyState
        icon={icons.sparkles}
        message="OpenMeet writes a summary, notes and action items after a call with live captions or a recording."
        title="No notes yet"
      />
    );
  } else {
    body = (
      <>
        <SegmentedControl
          accessibilityLabel="Notes section"
          onChange={setTab}
          options={[
            { label: "Summary", value: "summary" },
            { label: "Notes", value: "notes" },
            { label: "Transcript", value: "transcript" },
          ]}
          value={tab}
        />
        {generating ? (
          <Banner icon={icons.sparkles} message="This page updates when they're ready." title="Writing notes from the call…" tone="info" />
        ) : ai?.status === "failed" ? (
          <Banner icon={icons.alert} message={ai.error ?? "Try again from the web app."} title="Notes couldn't be generated" tone="warning" />
        ) : null}

        {tab === "summary" ? (
          <>
            <Card>
              {ai?.summaryMd ? <NotesMarkdown markdown={ai.summaryMd} /> : <Muted text={generating ? "The summary is on its way." : "No summary for this meeting."} />}
            </Card>
            <SectionTitle text={data!.actionItems.length ? `Action items · ${data!.actionItems.length}` : "Action items"} />
            <Card padded={false}>
              {data!.actionItems.length ? (
                data!.actionItems.map((item, index) => (
                  <View key={item.id} style={styles.action} testID="action-item">
                    <Icon
                      color={item.done ? colors.success : colors.textTertiary}
                      name={item.done ? { android: "check_circle", ios: "checkmark.circle.fill" } : { android: "radio_button_unchecked", ios: "circle" }}
                      size={20}
                      style={styles.actionIcon}
                    />
                    <View style={[styles.actionBody, index < data!.actionItems.length - 1 && { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}>
                      <Text style={item.done && styles.done} tone={item.done ? "secondary" : "primary"} variant="body">
                        {item.text}
                      </Text>
                      {item.owner || item.due ? (
                        <Text tone="secondary" variant="footnote">
                          {[item.owner, item.due ? `Due ${item.due}` : null].filter(Boolean).join(" · ")}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ))
              ) : (
                <View style={styles.padded}>
                  <Muted text="No action items." />
                </View>
              )}
            </Card>
          </>
        ) : null}

        {tab === "notes" ? (
          <>
            <Card>{ai?.contentMd ? <NotesMarkdown markdown={ai.contentMd} /> : <Muted text="No AI notes for this meeting." />}</Card>
            {data?.roughNote?.contentMd ? (
              <>
                <SectionTitle text="Your notes" />
                <Card>
                  <NotesMarkdown markdown={data.roughNote.contentMd} />
                </Card>
              </>
            ) : null}
          </>
        ) : null}

        {tab === "transcript" ? (
          <Card>
            {data?.transcript?.text ? (
              <Text selectable variant="callout">
                {data.transcript.text}
              </Text>
            ) : (
              <Muted text="No transcript. Turn on live captions in the call to keep one." />
            )}
          </Card>
        ) : null}
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <IconButton
              accessibilityLabel="Ask about this meeting"
              icon={icons.sparkles}
              onPress={() => router.push({ params: { id: meetingId, title: data?.title ?? title ?? "" }, pathname: "/meeting-ai/[id]" })}
              testID="ask-meeting-ai"
            />
          ),
          title: "Notes",
        }}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={<RefreshControl onRefresh={refresh} refreshing={refreshing} />}
        style={{ backgroundColor: colors.groupedBackground }}
        testID="meeting-notes"
      >
        <View style={styles.heading}>
          <Text accessibilityRole="header" variant="title2">
            {data?.title ?? detail.data?.meeting.title ?? title ?? "Meeting"}
          </Text>
          {detail.data ? (
            <Text tone="secondary" variant="subhead">
              {formatLongDate(detail.data.meeting.startsAt, timeZone)} · {formatTimeIn(detail.data.meeting.startsAt, timeZone)}
            </Text>
          ) : null}
        </View>

        {recordings.length ? (
          <>
            <SectionTitle text={recordings.length === 1 ? "Recording" : `Recordings · ${recordings.length}`} />
            <View style={styles.recordings}>
              {recordings.map((recording, index) => (
                <RecordingCard index={index} key={recording.id} meetingId={meetingId} recording={recording} timeZone={timeZone} />
              ))}
            </View>
          </>
        ) : null}

        {body}
      </ScrollView>
    </>
  );
}

function RecordingCard({ index, meetingId, recording, timeZone }: { index: number; meetingId: string; recording: MeetingRecording; timeZone: string }) {
  const { colors } = useTheme();
  const length = recording.durationSeconds ? callClock(recording.durationSeconds) : null;
  return (
    <Pressable
      accessibilityHint="Plays the recording"
      accessibilityLabel={`Recording ${index + 1}${length ? `, ${length} long` : ""}${recording.passwordProtected ? ", password protected" : ""}`}
      feedback="scale"
      onPress={() => router.push({ params: { meetingId, recordingId: recording.id }, pathname: "/meeting/recording" })}
      style={[styles.recording, { backgroundColor: colors.surface }]}
      testID={`recording-${index}`}
    >
      <View style={[styles.thumb, { backgroundColor: colors.callBackground }]}>
        <View style={styles.play}>
          <Icon color={CALL.text} name={{ android: "play_arrow", ios: "play.fill" }} size={16} />
        </View>
      </View>
      <View style={styles.flex}>
        <Text variant="headline">Recording {index + 1}</Text>
        <Text tone="secondary" variant="subhead">
          {[formatTimeIn(recording.createdAt, timeZone), length, recording.passwordProtected ? "Password" : null].filter(Boolean).join(" · ")}
        </Text>
      </View>
      {recording.passwordProtected ? <Icon color={colors.textTertiary} name={{ android: "lock", ios: "lock.fill" }} size={15} /> : null}
      <Icon color={colors.textTertiary} name={icons.chevronRight} size={13} weight="semibold" />
    </Pressable>
  );
}

function Card({ children, padded = true }: { children: React.ReactNode; padded?: boolean }) {
  const { colors } = useTheme();
  return <View style={[styles.card, padded && styles.padded, { backgroundColor: colors.surface }]}>{children}</View>;
}

function SectionTitle({ text }: { text: string }) {
  return (
    <Text style={styles.sectionTitle} tone="secondary" uppercase variant="overline">
      {text}
    </Text>
  );
}

function Muted({ text }: { text: string }) {
  return (
    <Text tone="secondary" variant="callout">
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  action: { alignItems: "flex-start", flexDirection: "row", gap: space.md, paddingLeft: gutter },
  actionBody: { flex: 1, gap: 2, paddingRight: gutter, paddingVertical: space.md },
  actionIcon: { marginTop: space.md },
  card: { borderCurve: "continuous", borderRadius: radius.lg, overflow: "hidden" },
  content: { gap: space.md, padding: gutter, paddingBottom: space.huge },
  done: { textDecorationLine: "line-through" },
  flex: { flex: 1, gap: 2 },
  gapTop: { marginTop: space.lg },
  heading: { gap: space.xs, marginBottom: space.sm },
  padded: { padding: gutter },
  play: { alignItems: "center", backgroundColor: CALL.subtle, borderRadius: 16, height: 32, justifyContent: "center", width: 32 },
  recording: { alignItems: "center", borderCurve: "continuous", borderRadius: radius.lg, flexDirection: "row", gap: space.md, padding: space.md },
  recordings: { gap: space.sm },
  sectionTitle: { marginTop: space.sm, paddingHorizontal: gutter },
  skeleton: { gap: space.sm, paddingTop: space.lg },
  thumb: { alignItems: "center", borderCurve: "continuous", borderRadius: radius.md, height: 52, justifyContent: "center", width: 80 },
});
