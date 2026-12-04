import { router, Stack, useLocalSearchParams } from "expo-router";
import { CALL } from "@/components/call/theme";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { ActionItemsPanel } from "@/components/meetings/action-items-panel";
import { NotesMarkdown } from "@/components/meetings/notes-markdown";
import { describeError, isApiError } from "@/lib/api";
import type { MeetingRecording } from "@/lib/api/meeting-types";
import { callClock } from "@/lib/call/call-state";
import { formatLongDate, formatTimeIn } from "@/lib/meetings/time";
import { queryKeys } from "@/lib/query/keys";
import { useMeetingDetail, useMeetingNotes, useMeetingTimeZone, useSaveMeetingNotes, type MeetingNotesView } from "@/lib/queries/meetings";
import {
  Banner,
  Button,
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
  TextField,
  useTheme,
} from "@/ui";

type Tab = "summary" | "transcript" | "tasks" | "ask";

/**
 * After the call, as the web notes page: Summary (AI notes the organizer can edit, plus your own notes),
 * Transcript (speaker lines), Tasks (action items) and Ask AI, with the recordings above.
 */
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
  const meeting = detail.data?.meeting;
  const canEdit = data?.canEdit ?? meeting?.viewer.isOrganizer ?? false;
  const hasAnything = Boolean(ai?.summaryMd || ai?.contentMd || data?.actionItems.length || data?.transcript?.text || data?.roughNote?.contentMd);

  function openAskAi() {
    router.push({ params: { id: meetingId, title: data?.title ?? title ?? "" }, pathname: "/meeting-ai/[id]" });
  }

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
            { label: "Transcript", value: "transcript" },
            { label: "Tasks", value: "tasks" },
            { label: "Ask AI", value: "ask" },
          ]}
          value={tab}
        />
        {generating ? (
          <Banner icon={icons.sparkles} message="This page updates when they're ready." title="Writing notes from the call…" tone="info" />
        ) : ai?.status === "failed" ? (
          <Banner icon={icons.alert} message={ai.error ?? "Try again from the web app."} title="Notes couldn't be generated" tone="warning" />
        ) : null}

        {tab === "summary" ? <SummaryTab canEdit={canEdit} data={data!} generating={generating} meetingId={meetingId} onReload={refresh} /> : null}

        {tab === "transcript" ? <TranscriptTab transcript={data?.transcript ?? null} /> : null}

        {tab === "tasks" ? <ActionItemsPanel canEdit={canEdit} items={data!.actionItems} meetingId={meetingId} /> : null}

        {tab === "ask" ? (
          <Card>
            <View style={styles.ask}>
              <Text variant="headline">Ask about this meeting</Text>
              <Muted text="OpenMeet AI answers from the transcript and notes, with the lines it used." />
              <Button icon={icons.sparkles} label="Ask AI" onPress={openAskAi} testID="ask-ai-open" />
            </View>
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
              onPress={openAskAi}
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
          {meeting ? (
            <Text tone="secondary" variant="subhead">
              {[
                formatLongDate(meeting.startsAt, timeZone),
                formatTimeIn(meeting.startsAt, timeZone),
                meeting.durationMinutes ? `${meeting.durationMinutes} min` : null,
                meeting.organizer.name ? `Hosted by ${meeting.organizer.name}` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          ) : null}
          {meeting?.slug ? (
            <Button
              icon={{ android: "dashboard", ios: "square.grid.2x2" }}
              label="Space"
              onPress={() => router.push({ params: { meetingId, slug: meeting.slug, title: meeting.title }, pathname: "/spaces/[meetingId]" })}
              size="small"
              style={styles.spaceButton}
              testID="meeting-space-link"
              variant="secondary"
            />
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

function SummaryTab({
  canEdit,
  data,
  generating,
  meetingId,
  onReload,
}: {
  canEdit: boolean;
  data: MeetingNotesView;
  generating: boolean;
  meetingId: string;
  onReload: () => Promise<void>;
}) {
  const ai = data.aiNotes;
  const save = useSaveMeetingNotes(meetingId);
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<string | null>(null);
  // The notes as they were when editing started: Save always sends this
  // version, so a refetch after a conflict can't turn a stale draft into an
  // overwrite of someone else's edit.
  const [base, setBase] = useState<{ markdown: string; version: number } | null>(null);
  const [conflict, setConflict] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const markdown = ai?.contentMd || ai?.summaryMd || "";
  const editable = canEdit && Boolean(ai) && ai?.status === "done";

  function openEditor(notes: NonNullable<MeetingNotesView["aiNotes"]>) {
    const text = notes.contentMd || notes.summaryMd || "";
    setConflict(null);
    setError(null);
    setBase({ markdown: text, version: notes.version });
    setDraft(text);
  }

  function closeEditor() {
    setConflict(null);
    setDraft(null);
    setBase(null);
  }

  function startEdit() {
    if (ai) openEditor(ai);
  }

  function submit() {
    if (draft === null || !base || conflict) return;
    setConflict(null);
    setError(null);
    save.mutate(
      { contentMd: draft, expectedVersion: base.version },
      {
        onError: (failure) => {
          if (isApiError(failure) && failure.status === 409) setConflict(failure.message || "Someone else changed these notes. Reload to see their version.");
          else if (isApiError(failure) && failure.status === 403) setError("Only the meeting organizer can edit these notes.");
          else setError(describeError(failure));
        },
        onSuccess: closeEditor,
      },
    );
  }

  /** Discards the draft and edits again from the server's current notes. */
  async function reload() {
    closeEditor();
    await onReload();
    const fresh = queryClient.getQueryData<MeetingNotesView>(queryKeys.meetings.notes(meetingId));
    if (canEdit && fresh?.aiNotes?.status === "done") openEditor(fresh.aiNotes);
  }

  return (
    <>
      <View style={styles.sectionRow}>
        <Text style={styles.flexTitle} tone="secondary" uppercase variant="overline">
          AI summary
        </Text>
        {editable && draft === null ? <Button label="Edit" onPress={startEdit} size="small" testID="notes-edit" variant="ghost" /> : null}
      </View>
      {conflict ? (
        <Banner action={{ label: "Reload", onPress: () => void reload() }} icon={icons.alert} message={conflict} testID="notes-conflict" title="Notes changed" tone="warning" />
      ) : null}
      {error ? <Banner icon={icons.alert} message={error} testID="notes-save-error" title="Couldn't save" tone="warning" /> : null}
      {draft !== null ? (
        <>
          <TextField
            accessibilityLabel="AI notes"
            editable={!save.isPending}
            multiline
            onChangeText={setDraft}
            testID="notes-editor"
            value={draft}
          />
          <View style={styles.editActions}>
            <Button disabled={save.isPending} label="Cancel" onPress={closeEditor} size="small" testID="notes-cancel" variant="secondary" />
            <Button disabled={conflict !== null || draft === base?.markdown} label="Save" loading={save.isPending} onPress={submit} size="small" testID="notes-save" />
          </View>
        </>
      ) : (
        <Card>
          {markdown ? <NotesMarkdown markdown={markdown} /> : <Muted text={generating ? "The summary is on its way." : "No AI notes for this meeting."} />}
          {ai?.editedAt && ai.editedByName ? (
            <Text style={styles.gapTopSmall} tone="secondary" variant="footnote">
              Edited by {ai.editedByName}
            </Text>
          ) : null}
        </Card>
      )}
      <SectionTitle text="Your notes" />
      <Card>{data.roughNote?.contentMd?.trim() ? <NotesMarkdown markdown={data.roughNote.contentMd} /> : <Muted text="You didn't take notes in this meeting." />}</Card>
    </>
  );
}

function TranscriptTab({ transcript }: { transcript: MeetingNotesView["transcript"] }) {
  const { colors } = useTheme();
  const segments = transcript?.segments ?? [];
  if (segments.length) {
    return (
      <Card padded={false}>
        {segments.map((segment, index) => (
          <View
            key={segment.index}
            style={[styles.segment, index < segments.length - 1 && { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}
            testID="transcript-segment"
          >
            <Text variant="footnote" tone="secondary">
              {[segment.speaker, segment.timestamp].filter(Boolean).join(" · ")}
            </Text>
            <Text selectable variant="callout">
              {segment.text}
            </Text>
          </View>
        ))}
      </Card>
    );
  }
  const paragraphs = (transcript?.text ?? "").split(/\n+/).map((line) => line.trim()).filter(Boolean);
  return (
    <Card>
      {paragraphs.length ? (
        <View style={styles.paragraphs}>
          {paragraphs.map((line, index) => (
            <Text key={index} selectable variant="callout">
              {line}
            </Text>
          ))}
        </View>
      ) : (
        <Muted text="No transcript. Turn on live captions in the call to keep one." />
      )}
    </Card>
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
  ask: { alignItems: "flex-start", gap: space.sm },
  card: { borderCurve: "continuous", borderRadius: radius.lg, overflow: "hidden" },
  content: { gap: space.md, padding: gutter, paddingBottom: space.huge },
  editActions: { flexDirection: "row", gap: space.sm, justifyContent: "flex-end" },
  flex: { flex: 1, gap: 2 },
  flexTitle: { flex: 1 },
  gapTop: { marginTop: space.lg },
  gapTopSmall: { marginTop: space.sm },
  heading: { gap: space.xs, marginBottom: space.sm },
  padded: { padding: gutter },
  paragraphs: { gap: space.sm },
  play: { alignItems: "center", backgroundColor: CALL.subtle, borderRadius: 16, height: 32, justifyContent: "center", width: 32 },
  recording: { alignItems: "center", borderCurve: "continuous", borderRadius: radius.lg, flexDirection: "row", gap: space.md, padding: space.md },
  recordings: { gap: space.sm },
  sectionRow: { alignItems: "center", flexDirection: "row", marginTop: space.sm, minHeight: 44, paddingHorizontal: gutter },
  segment: { gap: 2, paddingHorizontal: gutter, paddingVertical: space.md },
  sectionTitle: { marginTop: space.sm, paddingHorizontal: gutter },
  spaceButton: { alignSelf: "flex-start", marginTop: space.xs },
  skeleton: { gap: space.sm, paddingTop: space.lg },
  thumb: { alignItems: "center", borderCurve: "continuous", borderRadius: radius.md, height: 52, justifyContent: "center", width: 80 },
});
