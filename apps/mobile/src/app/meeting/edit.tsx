import DateTimePicker from "@react-native-community/datetimepicker";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable as NativePressable, ScrollView, StyleSheet, Switch, TextInput, useWindowDimensions, View } from "react-native";
import { PeoplePicker, type PickedPerson } from "@/components/meetings/people-picker";
import { describeError, isApiError } from "@/lib/api";
import { dayKey, formatLongDate, formatTimeIn, nextHalfHour, weekday, zonedParts, zonedTime, zoneAbbreviation } from "@/lib/meetings/time";
import { useMeetingDetail, useMeetingTimeZone, useSaveMeeting, type MeetingDraft, type Recurrence } from "@/lib/queries/meetings";
import {
  type as typeScale,
  Avatar,
  Button,
  gutter,
  hairline,
  HeaderTextButton,
  Icon,
  icons,
  ListRow,
  ListRowIcon,
  interFamilies,
  interFamily,
  ListSection,
  Pressable,
  radius,
  space,
  Text,
  useLargeText,
  useMenu,
  useTheme,
  useToast,
} from "@/ui";

const DURATIONS = [15, 30, 45, 60, 90];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Schedule a meeting, or edit one you organize (`eventId` + `meetingId`). */
export default function EditMeetingScreen() {
  const { colors, isDark } = useTheme();
  const largeText = useLargeText();
  // Five duration chips need about 380 pt beside their label; on a 4.7-inch phone they go under it.
  const { width } = useWindowDimensions();
  const stackDuration = largeText || width < 380;
  const toast = useToast();
  const menu = useMenu();
  const params = useLocalSearchParams<{ day?: string; eventId?: string; meetingId?: string }>();
  const editing = Boolean(params.meetingId);
  const detail = useMeetingDetail(params.meetingId ?? null);
  const { timeZone } = useMeetingTimeZone();
  const save = useSaveMeeting();

  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState(() => defaultStart(params.day, timeZone));
  const [duration, setDuration] = useState(30);
  const [agenda, setAgenda] = useState("");
  const [invitees, setInvitees] = useState<PickedPerson[]>([]);
  const [lobbyEnabled, setLobbyEnabled] = useState(false);
  const [recurrence, setRecurrence] = useState<Recurrence>("none");
  const [picker, setPicker] = useState(false);
  const [androidPicker, setAndroidPicker] = useState<"date" | "time" | null>(null);
  const [titleError, setTitleError] = useState<string | null>(null);
  const loaded = useRef(false);

  // Editing: fill the form once from the meeting.
  useEffect(() => {
    const meeting = detail.data?.meeting;
    if (!editing || !meeting || loaded.current) return;
    loaded.current = true;
    setTitle(meeting.title);
    setStartsAt(new Date(meeting.startsAt));
    setDuration(meeting.durationMinutes);
    setAgenda(meeting.agenda ?? "");
    setInvitees(meeting.invites.map((invite) => ({ email: invite.email, name: invite.name ?? invite.email })));
    setLobbyEnabled(meeting.lobbyEnabled);
  }, [detail.data, editing]);

  const endsAt = useMemo(() => new Date(startsAt.getTime() + duration * 60_000), [duration, startsAt]);
  const inPast = startsAt.getTime() <= Date.now();
  const startWeekday = weekday(dayKey(startsAt, timeZone));
  const recurrenceLabel: Record<Recurrence, string> = {
    daily: "Every day",
    monthly: "Every month",
    none: "Does not repeat",
    weekly: `Every ${WEEKDAYS[startWeekday]}`,
  };

  function submit() {
    if (!title.trim()) {
      setTitleError("Give the meeting a name.");
      return;
    }
    const draft: MeetingDraft = {
      agenda,
      durationMinutes: duration,
      invitees,
      lobbyEnabled,
      recurrence: editing ? "none" : recurrence,
      recurrenceWeekday: startWeekday,
      startsAt,
      timeZone,
      title,
    };
    const meeting = detail.data?.meeting;
    save.mutate(
      { draft, edit: editing && meeting ? { lobbyEnabled: meeting.lobbyEnabled, meetingId: meeting.id, version: meeting.version } : undefined },
      {
        onError: (error) => {
          const conflict = isApiError(error) && error.kind === "conflict";
          toast.show({
            message: conflict ? "Someone changed this meeting. Close and open it again." : describeError(error),
            title: editing ? "Couldn't save changes" : "Couldn't schedule the meeting",
            tone: "error",
          });
        },
        onSuccess: () => {
          toast.show({
            message: invitees.length ? `${invitees.length} ${invitees.length === 1 ? "person" : "people"} invited.` : undefined,
            title: editing ? "Meeting updated" : "Meeting scheduled",
            tone: "success",
          });
          router.back();
        },
      },
    );
  }

  function onPick(kind: "date" | "time") {
    return (_event: unknown, value: Date) => {
      setAndroidPicker(null);
      // Pickers run in the meeting's zone; merge the changed part into the current start.
      const current = zonedParts(startsAt, timeZone);
      const picked = zonedParts(value, timeZone);
      const key = kind === "date" ? dayKey(value, timeZone) : dayKey(startsAt, timeZone);
      const hour = kind === "time" ? picked.hour : current.hour;
      const minute = kind === "time" ? picked.minute : current.minute;
      setStartsAt(zonedTime(key, hour, minute, timeZone));
    };
  }

  function chooseRepeat() {
    menu.open({
      actions: (["none", "daily", "weekly", "monthly"] as Recurrence[]).map((value) => ({ label: recurrenceLabel[value], onPress: () => setRecurrence(value) })),
      title: "Repeat",
    });
  }

  const busy = save.isPending;

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <HeaderTextButton label="Cancel" onPress={() => router.back()} />
          ),
          title: editing ? "Edit meeting" : "New meeting",
        }}
      />
      <KeyboardAvoidingView behavior="padding" style={[styles.flex, { backgroundColor: colors.groupedBackground }]}>
        <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" testID="meeting-form">
          <View>
            <View style={[styles.card, styles.titleCard, { backgroundColor: colors.surface, borderColor: titleError ? colors.danger : "transparent" }]}>
              <TextInput
                accessibilityLabel="Title"
                autoFocus={!editing}
                maxFontSizeMultiplier={1.6}
                maxLength={200}
                onChangeText={(text) => {
                  setTitle(text);
                  if (titleError) setTitleError(null);
                }}
                placeholder="Meeting title"
                placeholderTextColor={colors.placeholder}
                returnKeyType="done"
                selectionColor={colors.accent}
                style={[styles.titleInput, { color: colors.text }]}
                testID="meeting-title"
                value={title}
              />
            </View>
            {titleError ? (
              <Text accessibilityRole="alert" style={styles.footnoteError} tone="danger" variant="footnote">
                {titleError}
              </Text>
            ) : null}
          </View>

          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <PickerRow label="Date">
              {Platform.OS === "ios" ? (
                <DateTimePicker
                  accentColor={colors.accent}
                  display="compact"
                  minimumDate={new Date()}
                  mode="date"
                  onValueChange={onPick("date")}
                  testID="meeting-date"
                  themeVariant={isDark ? "dark" : "light"}
                  timeZoneName={timeZone}
                  value={startsAt}
                />
              ) : (
                <ChipButton label={formatLongDate(startsAt, timeZone)} onPress={() => setAndroidPicker("date")} />
              )}
            </PickerRow>
            <PickerRow label="Starts">
              {Platform.OS === "ios" ? (
                <DateTimePicker
                  accentColor={colors.accent}
                  display="compact"
                  minuteInterval={5}
                  mode="time"
                  onValueChange={onPick("time")}
                  testID="meeting-time"
                  themeVariant={isDark ? "dark" : "light"}
                  timeZoneName={timeZone}
                  value={startsAt}
                />
              ) : (
                <ChipButton label={formatTimeIn(startsAt, timeZone)} onPress={() => setAndroidPicker("time")} />
              )}
            </PickerRow>
            <View style={[styles.durationRow, stackDuration && styles.rowStacked]}>
              <Text variant="body">Duration</Text>
              <View style={[styles.chips, stackDuration && styles.chipsStacked]}>
                {DURATIONS.map((minutes) => {
                  const selected = minutes === duration;
                  return (
                    <Pressable
                      accessibilityLabel={`${minutes} minutes`}
                      accessibilityState={{ selected }}
                      feedback="scale"
                      haptic="selection"
                      hitSlop={CHIP_SLOP}
                      key={minutes}
                      onPress={() => setDuration(minutes)}
                      style={[styles.chip, { backgroundColor: selected ? colors.accent : colors.surfaceRaised }]}
                      testID={`duration-${minutes}`}
                    >
                      <Text color={selected ? colors.onAccent : colors.text} tabular variant="subheadStrong">
                        {minutes < 60 ? `${minutes}m` : minutes === 60 ? "1h" : "1½h"}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
          <Text style={styles.footnote} tone={inPast ? "danger" : "tertiary"} variant="footnote">
            {inPast
              ? "Pick a time in the future."
              : `Ends ${formatTimeIn(endsAt, timeZone)} · ${zoneAbbreviation(startsAt, timeZone)} (${timeZone.replace(/_/g, " ")})`}
          </Text>

          <ListSection>
            {!editing ? (
              <ListRow
                chevron
                leading={<ListRowIcon tint="blue" icon={{ android: "repeat", ios: "repeat" }} />}
                onPress={chooseRepeat}
                testID="meeting-repeat"
                title="Repeat"
                value={recurrenceLabel[recurrence]}
              />
            ) : null}
            <ListRow
              accessory={
                <Switch
                  accessibilityLabel="Waiting room"
                  ios_backgroundColor={colors.surfacePressed}
                  onValueChange={setLobbyEnabled}
                  testID="meeting-lobby"
                  trackColor={{ false: colors.surfacePressed, true: colors.success }}
                  value={lobbyEnabled}
                />
              }
              detail={lobbyEnabled ? "You admit each person" : "People with the link join directly"}
              leading={<ListRowIcon tint="orange" icon={{ android: "door_front", ios: "door.left.hand.open" }} />}
              title="Waiting room"
            />
          </ListSection>

          <View>
            <Text style={styles.label} tone="secondary" uppercase variant="overline">
              {invitees.length ? `People · ${invitees.length}` : "People"}
            </Text>
            <View style={[styles.card, { backgroundColor: colors.surface }]}>
              {invitees.map((person) => (
                <View key={person.email} style={styles.person}>
                  <Avatar name={person.name} seed={person.email} size={32} />
                  <View style={[styles.personBody, { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}>
                    <View style={styles.flex}>
                      <Text numberOfLines={1} variant="bodyStrong">
                        {person.name}
                      </Text>
                      {person.name !== person.email ? (
                        <Text numberOfLines={1} tone="secondary" variant="footnote">
                          {person.email}
                        </Text>
                      ) : null}
                    </View>
                    <NativePressable
                      accessibilityLabel={`Remove ${person.name}`}
                      accessibilityRole="button"
                      hitSlop={12}
                      onPress={() => setInvitees((list) => list.filter((item) => item.email !== person.email))}
                    >
                      <Icon color={colors.textTertiary} name={{ android: "cancel", ios: "xmark.circle.fill" }} size={20} />
                    </NativePressable>
                  </View>
                </View>
              ))}
              <ListRow
                last
                leading={<View style={[styles.addIcon, { backgroundColor: colors.accentSoft }]}><Icon color={colors.accentText} name={icons.add} size={16} weight="bold" /></View>}
                onPress={() => setPicker(true)}
                testID="add-people"
                title={<Text tone="accent" variant="bodyStrong">Add people</Text>}
              />
            </View>
          </View>

          <View>
            <Text style={styles.label} tone="secondary" uppercase variant="overline">
              Agenda
            </Text>
            <View style={[styles.card, { backgroundColor: colors.surface }]}>
              <TextInput
                accessibilityLabel="Agenda"
                maxFontSizeMultiplier={2}
                maxLength={10_000}
                multiline
                onChangeText={setAgenda}
                placeholder="What should this meeting cover?"
                placeholderTextColor={colors.placeholder}
                selectionColor={colors.accent}
                style={[styles.agendaInput, { color: colors.text }]}
                testID="meeting-agenda"
                value={agenda}
              />
            </View>
          </View>

          <Button
            disabled={inPast || (editing && !detail.data)}
            label={editing ? "Save changes" : "Schedule"}
            loading={busy}
            onPress={submit}
            testID="meeting-save"
          />
        </ScrollView>
      </KeyboardAvoidingView>
      {androidPicker ? (
        <DateTimePicker
          minimumDate={androidPicker === "date" ? new Date() : undefined}
          mode={androidPicker}
          onDismiss={() => setAndroidPicker(null)}
          onValueChange={onPick(androidPicker)}
          timeZoneName={timeZone}
          value={startsAt}
        />
      ) : null}
      <PeoplePicker onChange={setInvitees} onClose={() => setPicker(false)} selected={invitees} visible={picker} />
    </>
  );
}

/** The next half hour today, or 9:00 on a chosen future day (in the meeting's zone). */
function defaultStart(day: string | undefined, timeZone: string) {
  const soon = nextHalfHour(Date.now());
  if (!day || day <= dayKey(soon, timeZone)) return soon;
  return zonedTime(day, 9, 0, timeZone);
}

function PickerRow({ children, label }: { children: React.ReactNode; label: string }) {
  const { colors } = useTheme();
  // At accessibility sizes the native picker pill is wider than the space
  // beside the label, so it moves under it.
  const largeText = useLargeText();
  return (
    <View style={[styles.pickerRow, largeText && styles.rowStacked, { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}>
      <Text style={largeText ? null : styles.flex} variant="body">
        {label}
      </Text>
      {children}
    </View>
  );
}

function ChipButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable feedback="scale" hitSlop={CHIP_SLOP} onPress={onPress} style={[styles.chip, { backgroundColor: colors.surfaceRaised }]}>
      <Text variant="subheadStrong">{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  agendaInput: { fontFamily: interFamilies.regular, fontSize: typeScale.body.fontSize, lineHeight: typeScale.body.lineHeight, minHeight: 110, paddingHorizontal: gutter, paddingVertical: space.md, textAlignVertical: "top" },
  footnoteError: { marginTop: space.xs, paddingHorizontal: gutter },
  titleCard: { borderWidth: 1.5 },
  titleInput: { fontFamily: interFamily(typeScale.title3.fontWeight), fontSize: typeScale.title3.fontSize, letterSpacing: typeScale.title3.letterSpacing, minHeight: 56, paddingHorizontal: gutter, paddingVertical: space.md },
  addIcon: { alignItems: "center", borderRadius: 16, height: 32, justifyContent: "center", width: 32 },
  card: { borderCurve: "continuous", borderRadius: radius.lg, overflow: "hidden" },
  chip: { borderCurve: "continuous", borderRadius: radius.sm, minWidth: 44, paddingHorizontal: space.sm + 2, paddingVertical: space.sm - 1 },
  chips: { flexDirection: "row", flexShrink: 1, flexWrap: "wrap", gap: space.xs + 2, justifyContent: "flex-end" },
  chipsStacked: { justifyContent: "flex-start" },
  content: { gap: space.lg, padding: gutter, paddingBottom: space.huge * 2 },
  durationRow: { alignItems: "center", flexDirection: "row", gap: space.md, justifyContent: "space-between", minHeight: 52, paddingHorizontal: gutter, paddingVertical: space.sm },
  flex: { flex: 1 },
  footnote: { marginTop: -space.sm, paddingHorizontal: gutter },
  label: { marginBottom: space.xs + 2, paddingHorizontal: gutter },
  person: { alignItems: "center", flexDirection: "row", gap: space.md, paddingLeft: gutter },
  personBody: { alignItems: "center", flex: 1, flexDirection: "row", gap: space.sm, paddingRight: gutter, paddingVertical: space.sm + 2 },
  pickerRow: { alignItems: "center", flexDirection: "row", minHeight: 52, paddingHorizontal: gutter, paddingVertical: space.xs },
  rowStacked: { alignItems: "flex-start", flexDirection: "column", gap: space.sm, paddingVertical: space.md },
});

/** Chips are 33 pt tall to sit in a 52 pt row; the slop makes their targets 44 pt. */
const CHIP_SLOP = { bottom: 6, left: 2, right: 2, top: 6 };
