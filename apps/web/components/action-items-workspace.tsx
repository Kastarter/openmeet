"use client";

import {
  useMemo,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  EmptyState,
  Input,
  Select,
  SelectItem,
  Separator,
  Tabs,
} from "@openmeet/ui";
import {
  CalendarClock,
  Check,
  CircleCheckBig,
  ListChecks,
  ListTodo,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { PageChrome } from "@/components/connect/app-layout";
import {
  createActionItemAction,
  deleteActionItemAction,
  toggleActionItemAction,
  updateActionItemAction,
} from "@/app/action-items/actions";

type ActionItemSourceValue = "ai" | "manual";
type TodoFilter = "all" | "done" | "open";

export interface ActionItemView {
  createdAt: string;
  done: boolean;
  due: string | null;
  id: string;
  meeting?: MeetingOption;
  meetingId: string;
  normalizedText: string;
  owner: string | null;
  source: ActionItemSourceValue;
  text: string;
  updatedAt: string;
}

export interface MeetingOption {
  createdAt: string;
  id: string;
  scheduledAt: string | null;
  slug: string;
  title: string;
}

interface ActionItemsManagerProps {
  allowCreate?: boolean;
  defaultMeetingId?: string;
  emptyText: string;
  initialItems: ActionItemView[];
  meetings?: MeetingOption[];
  showMeeting?: boolean;
}

interface TodosShellProps {
  actionItems: ActionItemView[];
  meetings: MeetingOption[];
  openCount: number;
}

const FILTER_LABELS: Record<TodoFilter, string> = {
  all: "All",
  done: "Done",
  open: "Open",
};

/**
 * The manual-vs-AI distinction is load-bearing: AI rows are regenerated from
 * transcripts while manual rows are user-owned, so the badge keeps them
 * visually separable in every list.
 */
function sourceBadgeColor(source: ActionItemSourceValue) {
  return source === "ai" ? ("primary" as const) : ("secondary" as const);
}

function normalizeItem(item: ActionItemView) {
  return `${item.text} ${item.owner ?? ""} ${item.due ?? ""} ${item.meeting?.title ?? ""}`
    .toLowerCase()
    .trim();
}

function ActionItemRow({
  disabled,
  index,
  item,
  onDelete,
  onToggle,
  onUpdate,
  showMeeting,
}: {
  disabled: boolean;
  index: number;
  item: ActionItemView;
  onDelete: (item: ActionItemView) => void;
  onToggle: (item: ActionItemView) => void;
  onUpdate: (
    item: ActionItemView,
    input: { due: string | null; owner: string | null; text: string },
  ) => void;
  showMeeting: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(item.text);
  const [owner, setOwner] = useState(item.owner ?? "");
  const [due, setDue] = useState(item.due ?? "");

  function submitEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onUpdate(item, {
      due: due.trim() || null,
      owner: owner.trim() || null,
      text,
    });
    setEditing(false);
  }

  if (editing) {
    return (
      <form
        className="grid gap-3 bg-surface-1 px-4 py-4 sm:px-6"
        onSubmit={submitEdit}
      >
        <Input
          aria-label="Action item text"
          autoFocus
          dir="auto"
          onChange={(event) => setText(event.currentTarget.value)}
          required
          value={text}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            aria-label="Action item owner"
            dir="auto"
            onChange={(event) => setOwner(event.currentTarget.value)}
            placeholder="Owner"
            value={owner}
          />
          <Input
            aria-label="Action item due date"
            dir="auto"
            onChange={(event) => setDue(event.currentTarget.value)}
            placeholder="Due"
            value={due}
          />
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            appearance="outline"
            onClick={() => {
              setText(item.text);
              setOwner(item.owner ?? "");
              setDue(item.due ?? "");
              setEditing(false);
            }}
            size="sm"
            startIcon={<X className="size-4" />}
            type="button"
            variant="secondary"
          >
            Cancel
          </Button>
          <Button
            appearance="solid"
            disabled={disabled}
            size="sm"
            startIcon={<Check className="size-4" />}
            type="submit"
            variant="primary"
          >
            Save
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="portal-notes-action-item-row flex min-w-0 flex-wrap items-start gap-3 px-4 py-4 sm:flex-nowrap sm:gap-4 sm:px-6">
      <Checkbox
        aria-label={`Toggle action item ${index + 1}`}
        checked={item.done}
        className="mt-0.5 shrink-0"
        disabled={disabled}
        onCheckedChange={() => onToggle(item)}
        size="md"
        variant="primary"
      />

      <div className="min-w-0 flex-1">
        <p
          className={
            item.done
              ? "truncate text-sm font-medium text-secondary-foreground line-through"
              : "truncate text-sm font-medium text-foreground"
          }
          dir="auto"
          title={item.text}
        >
          {item.text}
        </p>
        <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-secondary-foreground">
          <span className="truncate" dir="auto">
            {item.owner ?? "Unassigned"}
          </span>
          {item.due ? (
            <span className="flex min-w-0 items-center gap-1.5">
              <CalendarClock aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="truncate" dir="auto">{`Due ${item.due}`}</span>
            </span>
          ) : null}
          <Badge color={sourceBadgeColor(item.source)} size="sm" variant="soft">
            {item.source === "ai" ? "AI" : "Manual"}
          </Badge>
          {showMeeting && item.meeting ? (
            <Link
              className="min-w-0 truncate font-medium text-primary hover:underline"
              dir="auto"
              href={`/m/${item.meeting.slug}/notes`}
            >
              {item.meeting.title}
            </Link>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button
          appearance="ghost"
          aria-label={`Edit action item ${index + 1}`}
          disabled={disabled}
          onClick={() => setEditing(true)}
          size="icon-sm"
          variant="secondary"
        >
          <Pencil aria-hidden="true" className="size-4" />
        </Button>
        <Button
          appearance="ghost"
          aria-label={`Delete action item ${index + 1}`}
          disabled={disabled}
          onClick={() => onDelete(item)}
          size="icon-sm"
          variant="destructive"
        >
          <Trash2 aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </div>
  );
}

function ActionItemsManager({
  allowCreate = false,
  defaultMeetingId,
  emptyText,
  initialItems,
  meetings = [],
  showMeeting = false,
}: ActionItemsManagerProps) {
  const [items, setItems] = useState(initialItems);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TodoFilter>("all");
  const [selectedMeetingId, setSelectedMeetingId] = useState(
    defaultMeetingId ?? meetings[0]?.id ?? "",
  );
  const [text, setText] = useState("");
  const [owner, setOwner] = useState("");
  const [due, setDue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const openCount = items.filter((item) => !item.done).length;
  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return items.filter((item) => {
      const matchesFilter =
        filter === "all" ? true : filter === "open" ? !item.done : item.done;
      const matchesQuery = normalizedQuery
        ? normalizeItem(item).includes(normalizedQuery)
        : true;

      return matchesFilter && matchesQuery;
    });
  }, [filter, items, query]);

  function upsertLocalItem(nextItem: ActionItemView) {
    setItems((current) => [
      nextItem,
      ...current.filter((item) => item.id !== nextItem.id),
    ]);
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedMeetingId) {
      setError("Choose a meeting first.");
      return;
    }

    startTransition(() => {
      void createActionItemAction({
        due: due.trim() || null,
        meetingId: selectedMeetingId,
        owner: owner.trim() || null,
        text,
      })
        .then((savedItem) => {
          const meeting = meetings.find(
            (candidate) => candidate.id === selectedMeetingId,
          );
          upsertLocalItem({
            ...savedItem,
            ...(meeting ? { meeting } : {}),
          });
          setText("");
          setOwner("");
          setDue("");
          setError(null);
        })
        .catch((cause) => {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not save action item.",
          );
        });
    });
  }

  function handleToggle(item: ActionItemView) {
    const nextDone = !item.done;
    setItems((current) =>
      current.map((candidate) =>
        candidate.id === item.id ? { ...candidate, done: nextDone } : candidate,
      ),
    );

    startTransition(() => {
      void toggleActionItemAction(item.id, nextDone)
        .then((savedItem) => {
          setItems((current) =>
            current.map((candidate) =>
              candidate.id === item.id
                ? { ...candidate, ...savedItem, meeting: candidate.meeting }
                : candidate,
            ),
          );
          setError(null);
        })
        .catch((cause) => {
          setItems((current) =>
            current.map((candidate) =>
              candidate.id === item.id
                ? { ...candidate, done: item.done }
                : candidate,
            ),
          );
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not update action item.",
          );
        });
    });
  }

  function handleUpdate(
    item: ActionItemView,
    input: { due: string | null; owner: string | null; text: string },
  ) {
    startTransition(() => {
      void updateActionItemAction(item.id, input)
        .then((savedItem) => {
          setItems((current) =>
            current.map((candidate) =>
              candidate.id === item.id
                ? { ...candidate, ...savedItem, meeting: candidate.meeting }
                : candidate,
            ),
          );
          setError(null);
        })
        .catch((cause) => {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not update action item.",
          );
        });
    });
  }

  function handleDelete(item: ActionItemView) {
    setItems((current) =>
      current.filter((candidate) => candidate.id !== item.id),
    );

    startTransition(() => {
      void deleteActionItemAction(item.id).catch((cause) => {
        setItems((current) => [item, ...current]);
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not delete action item.",
        );
      });
    });
  }

  const hasQuery = query.trim().length > 0;

  function renderList() {
    if (visibleItems.length === 0) {
      return (
        <EmptyState
          description={
            hasQuery
              ? "Try a different task, owner, or meeting name."
              : emptyText
          }
          headingLevel={3}
          illustrationVariant="documents"
          media="illustration"
          secondaryAction={
            hasQuery
              ? { label: "Clear search", onClick: () => setQuery("") }
              : undefined
          }
          size="sm"
          title={
            hasQuery ? "No action items match your search" : "Nothing here yet"
          }
        />
      );
    }

    return (
      <Card padding="none">
        <Card.Content padding="none">
          {visibleItems.map((item, index) => (
            <div key={item.id}>
              {index > 0 ? <Separator /> : null}
              <ActionItemRow
                disabled={isPending}
                index={index}
                item={item}
                onDelete={handleDelete}
                onToggle={handleToggle}
                onUpdate={handleUpdate}
                showMeeting={showMeeting}
              />
            </div>
          ))}
        </Card.Content>
      </Card>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {allowCreate ? (
        <div className="rounded-xl border border-border-subtle bg-surface-1 p-4">
          <form className="grid gap-3" onSubmit={handleCreate}>
            <div
              className={
                showMeeting ? "grid gap-3 sm:grid-cols-2" : "grid gap-3"
              }
            >
              {showMeeting ? (
                <Select
                  // Foundation derives the trigger's accessible name from
                  // `placeholder`; an `aria-label` prop would be dropped.
                  onValueChange={(value: string) => setSelectedMeetingId(value)}
                  placeholder="Meeting"
                  value={selectedMeetingId}
                >
                  {meetings.map((meeting) => (
                    <SelectItem key={meeting.id} value={meeting.id}>
                      {meeting.title}
                    </SelectItem>
                  ))}
                </Select>
              ) : null}
              <Input
                aria-label="New action item"
                dir="auto"
                onChange={(event) => setText(event.currentTarget.value)}
                placeholder="Add an action item"
                required
                value={text}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
              <Input
                aria-label="Owner"
                dir="auto"
                onChange={(event) => setOwner(event.currentTarget.value)}
                placeholder="Owner"
                value={owner}
              />
              <Input
                aria-label="Due date"
                dir="auto"
                onChange={(event) => setDue(event.currentTarget.value)}
                placeholder="Due"
                value={due}
              />
              <Button
                appearance="solid"
                disabled={isPending}
                startIcon={<Plus className="size-4" />}
                type="submit"
                variant="primary"
              >
                Add
              </Button>
            </div>
          </form>
        </div>
      ) : null}

      <Tabs
        onValueChange={(value: string) => setFilter(value as TodoFilter)}
        value={filter}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 max-w-full overflow-x-auto">
            <Tabs.List
              aria-label="Filter action items"
              className="w-max max-w-full"
              variant="boxed"
            >
              {(["all", "open", "done"] as TodoFilter[]).map((value) => (
                <Tabs.Trigger key={value} value={value}>
                  {FILTER_LABELS[value]}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
          </div>
          <div className="relative w-full max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              aria-label="Search action items"
              className="pl-9"
              dir="auto"
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Search action items"
              value={query}
            />
          </div>
        </div>

        {error ? (
          <div
            className="mt-4 rounded-xl border border-destructive/30 bg-card px-4 py-3 text-sm text-destructive"
            role="alert"
          >
            {error}
          </div>
        ) : null}

        {(["all", "open", "done"] as TodoFilter[]).map((value) => (
          <Tabs.Content className="mt-4" key={value} value={value}>
            {renderList()}
          </Tabs.Content>
        ))}
      </Tabs>

      <p className="text-xs text-secondary-foreground">
        {openCount} open / {items.length} total
      </p>
    </div>
  );
}

export function MeetingActionItemsPanel({
  initialItems,
  meetingId,
}: {
  initialItems: ActionItemView[];
  meetingId: string;
}) {
  return (
    <ActionItemsManager
      allowCreate
      defaultMeetingId={meetingId}
      emptyText="No action items yet."
      initialItems={initialItems}
    />
  );
}

function TodoStatCard({
  color,
  icon,
  label,
  value,
}: {
  color: "primary" | "secondary" | "success";
  icon: ReactNode;
  label: string;
  value: number;
}) {
  return (
    <Card size="sm">
      <Card.Content>
        <p className="text-xs font-semibold uppercase tracking-wide text-secondary-foreground">
          {label}
        </p>
        <div className="mt-2 flex items-center gap-3">
          <Badge color={color} iconOnly size="lg" variant="soft">
            {icon}
          </Badge>
          <span className="text-display-xs font-semibold tracking-tight text-foreground tabular-nums">
            {value}
          </span>
        </div>
      </Card.Content>
    </Card>
  );
}

export function TodosShell({
  actionItems,
  meetings,
  openCount,
}: TodosShellProps) {
  const doneCount = actionItems.length - openCount;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <PageChrome
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">
              Todos
            </h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              Action items from AI notes and manual follow-ups across meetings.
            </p>
          </div>
        }
        headerActions={
          <Badge
            color={openCount > 0 ? "warning" : "success"}
            size="md"
            variant="soft"
          >
            {openCount > 0 ? `${openCount} open` : "All clear"}
          </Badge>
        }
        pageTitle="Todos"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <TodoStatCard
          color="primary"
          icon={<ListTodo aria-hidden="true" className="size-4" />}
          label="Open"
          value={openCount}
        />
        <TodoStatCard
          color="success"
          icon={<CircleCheckBig aria-hidden="true" className="size-4" />}
          label="Done"
          value={doneCount}
        />
        <TodoStatCard
          color="secondary"
          icon={<ListChecks aria-hidden="true" className="size-4" />}
          label="Total"
          value={actionItems.length}
        />
      </div>

      <ActionItemsManager
        allowCreate={meetings.length > 0}
        emptyText="No action items match this view."
        initialItems={actionItems}
        meetings={meetings}
        showMeeting
      />
    </div>
  );
}
