import { useCallback, useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { describeError } from "@/lib/api";
import type { ActionItem } from "@/lib/api/meeting-types";
import {
  isTrackedActionItem,
  useCreateActionItem,
  useDeleteActionItem,
  useToggleActionItem,
  useUpdateActionItem,
  type ActionItemInput,
  type ActionItemMeeting,
} from "@/lib/queries/action-items";
import { Button, gutter, hairline, haptics, Icon, icons, Pressable, radius, Sheet, space, Text, TextField, useTheme } from "@/ui";

/** A row's item: the notes payload's shape, plus what `GET /api/action-items` adds. */
export type ActionItemRowItem = ActionItem & { source?: "ai" | "manual" };

const CHECKED = { android: "check_circle", ios: "checkmark.circle.fill" } as const;
const UNCHECKED = { android: "radio_button_unchecked", ios: "circle" } as const;

/** Web confirm copy; long press on a row asks before deleting. */
export function confirmDeleteActionItem(item: Pick<ActionItem, "text">, onConfirm: () => void) {
  Alert.alert("Delete action item?", item.text, [
    { style: "cancel", text: "Cancel" },
    { onPress: onConfirm, style: "destructive", text: "Delete" },
  ]);
}

export function ActionItemRow({
  disabled,
  editable,
  item,
  last,
  onDelete,
  onEdit,
  onToggle,
}: {
  disabled?: boolean;
  /** False for untracked AI items (ids like `notes-0`): shown, never written. */
  editable: boolean;
  item: ActionItemRowItem;
  last: boolean;
  onDelete: (item: ActionItemRowItem) => void;
  onEdit: (item: ActionItemRowItem) => void;
  onToggle: (item: ActionItemRowItem) => void;
}) {
  const { colors } = useTheme();
  const meta = [item.owner ?? "Unassigned", item.due ? `Due ${item.due}` : null].filter(Boolean).join(" · ");
  const askDelete = () => confirmDeleteActionItem(item, () => onDelete(item));

  return (
    <View style={styles.row} testID={`action-item-${item.id}`}>
      <Pressable
        accessibilityLabel={item.text}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.done, disabled: !editable || disabled }}
        disabled={!editable || disabled}
        feedback="opacity"
        hitSlop={12}
        onPress={() => {
          haptics.selection();
          onToggle(item);
        }}
        style={styles.check}
        testID={`action-item-toggle-${item.id}`}
      >
        <Icon color={item.done ? colors.success : colors.textTertiary} name={item.done ? CHECKED : UNCHECKED} size={22} />
      </Pressable>
      <Pressable
        accessibilityActions={editable ? [{ label: "Edit", name: "activate" }, { label: "Delete", name: "delete" }] : undefined}
        accessibilityHint={editable ? "Edits the action item. Long press to delete." : undefined}
        accessibilityLabel={[item.text, meta, item.done ? "Done" : "Open"].join(". ")}
        accessibilityRole={editable ? "button" : "text"}
        disabled={!editable || disabled}
        feedback="highlight"
        onAccessibilityAction={(event) => (event.nativeEvent.actionName === "delete" ? askDelete() : onEdit(item))}
        onLongPress={editable ? askDelete : undefined}
        onPress={editable ? () => onEdit(item) : undefined}
        style={[styles.body, !last && { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}
        testID={`action-item-edit-${item.id}`}
      >
        <Text style={item.done && styles.done} tone={item.done ? "secondary" : "primary"} variant="body">
          {item.text}
        </Text>
        <View style={styles.meta}>
          <Text tone="secondary" variant="footnote">
            {meta}
          </Text>
          {item.source ? (
            <View style={[styles.badge, { backgroundColor: item.source === "ai" ? colors.accentSoft : colors.surfaceRaised }]}>
              <Text color={item.source === "ai" ? colors.accentText : colors.textSecondary} variant="captionStrong">
                {item.source === "ai" ? "AI" : "Manual"}
              </Text>
            </View>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}

/** "Add task" row at the foot of a card of action items. */
export function AddTaskRow({ onPress, testID = "action-item-add" }: { onPress: () => void; testID?: string }) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityLabel="Add task" accessibilityRole="button" feedback="highlight" onPress={onPress} style={styles.addRow} testID={testID}>
      <View style={styles.check}>
        <Icon color={colors.accentText} name={icons.add} size={20} />
      </View>
      <Text color={colors.accentText} variant="bodyStrong">
        Add task
      </Text>
    </Pressable>
  );
}

export interface ActionItemEditorValue extends ActionItemInput {
  meetingId: string;
}

/**
 * Add or edit one action item: text, owner, due (free text, as on the web),
 * plus a meeting picker when adding from To-dos. Server errors (409 duplicate)
 * stay in the sheet so the person can fix the text.
 */
export function ActionItemEditorSheet({
  initial,
  meetingId,
  meetings,
  onClose,
  onSubmit,
  visible,
}: {
  initial: ActionItemRowItem | null;
  meetingId?: string;
  /** Shown as a picker when adding (To-dos); omitted inside one meeting. */
  meetings?: ActionItemMeeting[];
  onClose: () => void;
  onSubmit: (value: ActionItemEditorValue) => Promise<unknown>;
  visible: boolean;
}) {
  const { colors } = useTheme();
  const [text, setText] = useState("");
  const [owner, setOwner] = useState("");
  const [due, setDue] = useState("");
  // The meeting the user picked; until they pick, the given meeting or the first in the list
  // (which may arrive after the sheet opens).
  const [pickedMeetingId, setSelectedMeetingId] = useState("");
  const selectedMeetingId = pickedMeetingId || meetingId || meetings?.[0]?.id || "";
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Reset the form each time the sheet opens, during render rather than in an effect. Keyed on
  // the item id so a refetch of `initial` or `meetings` while open keeps what the user typed.
  const openKey = visible ? `open:${initial?.id ?? "new"}` : "closed";
  const [shownKey, setShownKey] = useState("closed");
  if (openKey !== shownKey) {
    setShownKey(openKey);
    if (visible) {
      setText(initial?.text ?? "");
      setOwner(initial?.owner ?? "");
      setDue(initial?.due ?? "");
      setSelectedMeetingId("");
      setError(null);
      setSaving(false);
    }
  }

  const submit = async () => {
    if (!text.trim()) return setError("Enter the action item.");
    if (!selectedMeetingId) return setError("Choose a meeting first.");
    setSaving(true);
    try {
      await onSubmit({ due: due.trim() || null, meetingId: selectedMeetingId, owner: owner.trim() || null, text: text.trim() });
      onClose();
    } catch (cause) {
      setError(describeError(cause));
    } finally {
      setSaving(false);
    }
  };

  const showPicker = !initial && meetings && meetings.length > 0;

  return (
    <Sheet onClose={onClose} testID="action-item-sheet" title={initial ? "Edit action item" : "Add task"} visible={visible}>
      <View style={styles.form}>
        {showPicker ? (
          <View style={styles.picker}>
            <Text tone="secondary" variant="footnoteStrong">
              Meeting
            </Text>
            <ScrollView style={[styles.pickerList, { backgroundColor: colors.inputBackground }]}>
              {meetings.map((meeting) => {
                const selected = meeting.id === selectedMeetingId;
                return (
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    feedback="highlight"
                    key={meeting.id}
                    onPress={() => setSelectedMeetingId(meeting.id)}
                    style={styles.pickerRow}
                    testID={`action-item-meeting-${meeting.id}`}
                  >
                    <Text numberOfLines={1} style={styles.flex} variant="body">
                      {meeting.title}
                    </Text>
                    {selected ? <Icon color={colors.accentText} name={icons.check} size={16} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}
        <TextField autoFocus label="Action item" onChangeText={setText} placeholder="Add an action item" testID="action-item-text" value={text} />
        <TextField label="Owner" onChangeText={setOwner} placeholder="Owner" testID="action-item-owner" value={owner} />
        <TextField label="Due" onChangeText={setDue} placeholder="Due" testID="action-item-due" value={due} />
        {error ? (
          <Text accessibilityRole="alert" tone="danger" variant="footnote">
            {error}
          </Text>
        ) : null}
        <View style={styles.actions}>
          <Button label="Cancel" onPress={onClose} style={styles.flex} variant="secondary" />
          <Button disabled={!text.trim()} label={initial ? "Save" : "Add"} loading={saving} onPress={() => void submit()} style={styles.flex} testID="action-item-save" variant="primary" />
        </View>
      </View>
    </Sheet>
  );
}

/**
 * Shared toggle/edit/delete/add wiring for a list of action items, used by
 * the meeting panel and the To-dos screen. Toggle and delete are optimistic
 * in the query caches; their errors show in `error`.
 */
export function useActionItemEditing() {
  const create = useCreateActionItem();
  const update = useUpdateActionItem();
  const toggle = useToggleActionItem();
  const remove = useDeleteActionItem();
  const [error, setError] = useState<string | null>(null);
  const [editor, setEditor] = useState<{ item: ActionItemRowItem | null; meetingId?: string } | null>(null);

  const onToggle = useCallback(
    (item: ActionItemRowItem, meetingId: string) => {
      setError(null);
      toggle.mutate({ done: !item.done, id: item.id, meetingId }, { onError: (cause) => setError(describeError(cause)) });
    },
    [toggle],
  );
  const onDelete = useCallback(
    (item: ActionItemRowItem, meetingId: string) => {
      setError(null);
      remove.mutate({ id: item.id, meetingId }, { onError: (cause) => setError(describeError(cause)) });
    },
    [remove],
  );
  const submit = useCallback(
    (value: ActionItemEditorValue) => {
      const { meetingId, ...input } = value;
      const item = editor?.item;
      return item ? update.mutateAsync({ id: item.id, input, meetingId }) : create.mutateAsync(value);
    },
    [create, editor, update],
  );

  return { editor, error, onDelete, onToggle, setEditor, setError, submit };
}

export function ActionItemsPanel({ canEdit, items, meetingId }: { canEdit: boolean; items: ActionItem[]; meetingId: string }) {
  const { colors } = useTheme();
  const editing = useActionItemEditing();

  return (
    <View style={styles.panel} testID="action-items-panel">
      {editing.error ? (
        <View accessibilityRole="alert" style={[styles.error, { backgroundColor: colors.dangerSoft }]}>
          <Text tone="danger" variant="footnote">
            {editing.error}
          </Text>
        </View>
      ) : null}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        {items.length === 0 ? (
          <View style={[styles.empty, canEdit && { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}>
            <Text tone="secondary" variant="subhead">
              No action items yet.
            </Text>
          </View>
        ) : (
          items.map((item, index) => (
            <ActionItemRow
              editable={canEdit && isTrackedActionItem(item)}
              item={item}
              key={item.id}
              last={!canEdit && index === items.length - 1}
              onDelete={(row) => editing.onDelete(row, meetingId)}
              onEdit={(row) => editing.setEditor({ item: row, meetingId })}
              onToggle={(row) => editing.onToggle(row, meetingId)}
            />
          ))
        )}
        {canEdit ? <AddTaskRow onPress={() => editing.setEditor({ item: null, meetingId })} /> : null}
      </View>
      {items.length ? (
        <Text tone="tertiary" variant="footnote">
          {items.filter((item) => !item.done).length} open / {items.length} total
        </Text>
      ) : null}
      <ActionItemEditorSheet
        initial={editing.editor?.item ?? null}
        meetingId={meetingId}
        onClose={() => editing.setEditor(null)}
        onSubmit={editing.submit}
        visible={Boolean(editing.editor)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", gap: space.md, paddingTop: space.xs },
  addRow: { alignItems: "center", flexDirection: "row", minHeight: 48, paddingRight: gutter },
  badge: { borderCurve: "continuous", borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 1 },
  body: { flex: 1, gap: 3, paddingRight: gutter, paddingVertical: space.md },
  card: { borderCurve: "continuous", borderRadius: radius.lg, overflow: "hidden" },
  check: { alignItems: "center", justifyContent: "center", minHeight: 44, paddingTop: space.md - 1, width: 48 },
  done: { textDecorationLine: "line-through" },
  empty: { paddingHorizontal: gutter, paddingVertical: space.lg },
  error: { borderCurve: "continuous", borderRadius: radius.md, padding: space.md },
  flex: { flex: 1 },
  form: { gap: space.md, paddingBottom: space.md, paddingHorizontal: gutter },
  meta: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  panel: { gap: space.sm },
  picker: { gap: space.xs + 2 },
  pickerList: { borderCurve: "continuous", borderRadius: radius.sm, maxHeight: 176 },
  pickerRow: { alignItems: "center", flexDirection: "row", gap: space.sm, minHeight: 44, paddingHorizontal: space.md },
  row: { alignItems: "flex-start", flexDirection: "row" },
});
