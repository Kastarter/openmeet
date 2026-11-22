"use client";

import { Dialog, Input, RecipientPicker, Switch, Textarea, type RecipientOption } from "@openmeet/ui";
import { useEffect, useMemo, useRef, useState, type FormEvent, type Ref } from "react";
import { ProfileAvatar } from "@/components/profile-avatar";
import type { MessagingDirectoryPersonDto, MessagingRoomDto } from "@/lib/messaging/contracts";

const DIRECTORY_DEBOUNCE_MS = 200;
const MAX_PEOPLE = 20;

interface ApiEnvelope<T> {
  data?: T;
  message?: string;
  ok: boolean;
}

async function apiJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers },
  });
  const payload = (await response.json()) as ApiEnvelope<T>;
  if (!response.ok || !payload.ok || payload.data === undefined) {
    throw new Error(payload.message ?? "The messaging request failed.");
  }
  return payload.data;
}

const COPY = {
  en: {
    add: "Add",
    addPeople: "Add people",
    addPeopleTo: "Add people to {name}",
    addPeopleHint: "Only people you add can see a private channel.",
    adding: "Adding",
    cancel: "Cancel",
    create: "Create",
    creating: "Creating",
    description: "Description",
    descriptionHint: "What is this channel about?",
    name: "Name",
    nameHint: "Lowercase letters, numbers, dots, dashes and underscores. At least 3 characters.",
    namePlaceholder: "project-falcon",
    newChannel: "Create a channel",
    noMatches: "No matches",
    optional: "Optional",
    private: "Make private",
    privateHint: "Only invited people can find and join it.",
    remove: "Remove",
    search: "Name or email",
    skip: "Skip for now",
    to: "Add:",
  },
  ar: {
    add: "إضافة",
    addPeople: "إضافة أشخاص",
    addPeopleTo: "إضافة أشخاص إلى {name}",
    addPeopleHint: "لا يرى القناة الخاصة إلا من تضيفهم.",
    adding: "جارٍ الإضافة",
    cancel: "إلغاء",
    create: "إنشاء",
    creating: "جارٍ الإنشاء",
    description: "الوصف",
    descriptionHint: "عمّ تدور هذه القناة؟",
    name: "الاسم",
    nameHint: "أحرف لاتينية صغيرة وأرقام ونقاط وشرطات. ثلاثة أحرف على الأقل.",
    namePlaceholder: "project-falcon",
    newChannel: "إنشاء قناة",
    noMatches: "لا توجد نتائج",
    optional: "اختياري",
    private: "قناة خاصة",
    privateHint: "لا يمكن العثور عليها أو الانضمام إليها إلا بدعوة.",
    remove: "إزالة",
    search: "الاسم أو البريد الإلكتروني",
    skip: "تخطي الآن",
    to: "إضافة:",
  },
} as const;

/** Same rules as the server's normalizeMessagingChannelName, for the live preview. */
export function channelSlug(name: string) {
  return name
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase("en")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 80);
}

function validSlug(slug: string) {
  return /^[a-z0-9][a-z0-9._-]{1,78}[a-z0-9]$/.test(slug);
}

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "The messaging request failed.";
}

/** Search-and-chip picker for adding people to a channel. */
function PeoplePicker({
  copy,
  disabled,
  excludeIds,
  inputRef,
  onChange,
  selected,
}: {
  copy: (typeof COPY)["en"] | (typeof COPY)["ar"];
  disabled?: boolean;
  excludeIds?: ReadonlySet<string>;
  inputRef?: Ref<HTMLInputElement>;
  onChange: (people: MessagingDirectoryPersonDto[]) => void;
  selected: MessagingDirectoryPersonDto[];
}) {
  const [query, setQuery] = useState("");
  const [people, setPeople] = useState<MessagingDirectoryPersonDto[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      apiJson<{ people: MessagingDirectoryPersonDto[] }>(
        `/api/messaging/directory?q=${encodeURIComponent(query.trim())}`,
        { signal: controller.signal },
      )
        .then((payload) => setPeople(payload.people))
        .catch(() => undefined)
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, query.trim() ? DIRECTORY_DEBOUNCE_MS : 0);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  const avatar = (person: MessagingDirectoryPersonDto) => (
    <ProfileAvatar name={person.name} size={20} src={`/api/profile/avatar/messaging/${encodeURIComponent(person.id)}`} />
  );
  const chosen = new Set(selected.map((person) => person.id));
  const needle = query.trim().toLocaleLowerCase();
  const options: RecipientOption[] = people
    .filter(
      (person) =>
        !chosen.has(person.id) &&
        !excludeIds?.has(person.id) &&
        (!needle ||
          person.name.toLocaleLowerCase().includes(needle) ||
          person.email.toLocaleLowerCase().includes(needle)),
    )
    .slice(0, 8)
    .map((person) => ({ description: person.email, icon: avatar(person), id: person.id, label: person.name }));

  return (
    <RecipientPicker
      activeHint="Enter"
      autoFocus
      disabled={disabled}
      emptyText={copy.noMatches}
      inputRef={inputRef}
      label={copy.to}
      loading={loading && Boolean(needle)}
      onQueryChange={setQuery}
      onRemove={(id) => onChange(selected.filter((person) => person.id !== id))}
      onSelect={(option) => {
        const person = people.find((candidate) => candidate.id === option.id);
        if (person && selected.length < MAX_PEOPLE) onChange([...selected, person]);
      }}
      options={options}
      placeholder={copy.search}
      query={query}
      removeLabel={(option) => `${copy.remove}: ${option.label}`}
      selected={selected.map((person) => ({ icon: avatar(person), id: person.id, label: person.name }))}
      suggestOnFocus
      variant="field"
    />
  );
}

export interface AddPeopleDialogProps {
  /** Portal user ids already in the room, left out of suggestions. */
  excludeIds?: ReadonlySet<string>;
  isArabic: boolean;
  onAdded?: () => void;
  onClose: () => void;
  open: boolean;
  room: Pick<MessagingRoomDto, "displayName" | "id" | "kind"> | null;
}

/** The add-people step: header, picker and footer, inside an open dialog. */
function AddPeopleForm({
  afterCreate = false,
  copy,
  excludeIds,
  inputRef,
  onAdded,
  onClose,
  room,
}: {
  afterCreate?: boolean;
  copy: (typeof COPY)["en"] | (typeof COPY)["ar"];
  excludeIds?: ReadonlySet<string>;
  inputRef?: Ref<HTMLInputElement>;
  onAdded?: () => void;
  onClose: () => void;
  room: Pick<MessagingRoomDto, "displayName" | "id" | "kind">;
}) {
  const [selected, setSelected] = useState<MessagingDirectoryPersonDto[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected.length || pending) return;
    setPending(true);
    setError(null);
    try {
      await apiJson(`/api/messaging/rooms/${encodeURIComponent(room.id)}/members`, {
        body: JSON.stringify({ userIds: selected.map((person) => person.id) }),
        method: "POST",
      });
      onAdded?.();
      onClose();
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setPending(false);
    }
  };

  const roomName = `${room.kind === "channel" ? "#" : ""}${room.displayName}`;
  return (
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={(event) => void submit(event)}>
      <Dialog.Header>
        <Dialog.HeaderContent>
          <Dialog.Title>{copy.addPeopleTo.replace("{name}", roomName)}</Dialog.Title>
          {room.kind !== "channel" ? <Dialog.Description>{copy.addPeopleHint}</Dialog.Description> : null}
        </Dialog.HeaderContent>
      </Dialog.Header>
      <Dialog.Body className="min-h-[220px] gap-2">
        <PeoplePicker
          copy={copy}
          disabled={pending}
          excludeIds={excludeIds}
          inputRef={inputRef}
          onChange={setSelected}
          selected={selected}
        />
        {error ? (
          <p className="text-[13px] text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </Dialog.Body>
      <Dialog.Footer layout="horizontal">
        <Dialog.Cancel appearance="ghost" className="max-sm:h-11" disabled={pending}>
          {afterCreate ? copy.skip : copy.cancel}
        </Dialog.Cancel>
        <Dialog.Action className="max-sm:h-11" disabled={!selected.length} loading={pending} type="submit">
          {pending ? copy.adding : selected.length ? `${copy.add} (${selected.length})` : copy.add}
        </Dialog.Action>
      </Dialog.Footer>
    </form>
  );
}

/** Add people to a channel: a compact search-and-chip picker. */
export function AddPeopleDialog({ excludeIds, isArabic, onAdded, onClose, open, room }: AddPeopleDialogProps) {
  const copy = COPY[isArabic ? "ar" : "en"];
  const pickerRef = useRef<HTMLInputElement>(null);
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Popup dir={isArabic ? "rtl" : "ltr"} initialFocus={pickerRef} layout="sectioned" size="md">
        {room ? (
          <AddPeopleForm
            copy={copy}
            excludeIds={excludeIds}
            inputRef={pickerRef}
            key={room.id}
            onAdded={onAdded}
            onClose={onClose}
            room={room}
          />
        ) : null}
      </Dialog.Popup>
    </Dialog>
  );
}

export interface CreateChannelDialogProps {
  isArabic: boolean;
  onClose: () => void;
  /** Called once the channel exists, before the optional add-people step. */
  onCreated: (room: MessagingRoomDto) => void;
  /** Called after people were added, so the room list can refresh. */
  onMembersAdded?: () => void;
  open: boolean;
}

/**
 * New channel: name (with a live #slug), optional description and a private
 * switch. Adding people is a second, optional step.
 */
export function CreateChannelDialog({ isArabic, onClose, onCreated, onMembersAdded, open }: CreateChannelDialogProps) {
  const copy = COPY[isArabic ? "ar" : "en"];
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [created, setCreated] = useState<MessagingRoomDto | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const slug = useMemo(() => channelSlug(name), [name]);
  const slugValid = validSlug(slug);

  useEffect(() => {
    if (!open) return;
    setName("");
    setDescription("");
    setIsPrivate(false);
    setError(null);
    setTouched(false);
    setCreated(null);
  }, [open]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (!slugValid || pending) return;
    setPending(true);
    setError(null);
    try {
      const { room } = await apiJson<{ room: MessagingRoomDto }>("/api/messaging/rooms", {
        body: JSON.stringify({ description: description.trim() || undefined, name: slug, private: isPrivate }),
        method: "POST",
      });
      onCreated(room);
      setCreated(room);
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setPending(false);
    }
  };

  const nameError = touched && !slugValid ? copy.nameHint : undefined;
  return (
    <Dialog open={open} onOpenChange={(next) => !next && !pending && onClose()}>
      <Dialog.Popup dir={isArabic ? "rtl" : "ltr"} initialFocus={nameRef} layout="sectioned" size="md">
        {created ? (
          // Same dialog, second step, so focus and the backdrop stay put.
          <AddPeopleForm afterCreate copy={copy} onAdded={onMembersAdded} onClose={onClose} room={created} />
        ) : (
          <form className="flex min-h-0 flex-1 flex-col" noValidate onSubmit={(event) => void submit(event)}>
            <Dialog.Header>
              <Dialog.HeaderContent>
                <Dialog.Title>{copy.newChannel}</Dialog.Title>
              </Dialog.HeaderContent>
            </Dialog.Header>
            <Dialog.Body className="gap-5">
              <Input
                autoComplete="off"
                description={nameError ? undefined : slug && name.trim() !== slug ? `#${slug}` : copy.nameHint}
                disabled={pending}
                error={nameError}
                label={copy.name}
                maxLength={80}
                name="channelName"
                onBlur={() => name && setTouched(true)}
                onChange={(event) => setName(event.target.value)}
                placeholder={copy.namePlaceholder}
                ref={nameRef}
                spellCheck={false}
                startIcon={<span className="text-[15px] font-medium text-muted-foreground">#</span>}
                value={name}
              />
              <Textarea
                disabled={pending}
                label={copy.description}
                maxLength={1_000}
                name="channelDescription"
                onChange={(event) => setDescription(event.target.value)}
                placeholder={copy.descriptionHint}
                rows={2}
                topRight={<span className="text-[12px] text-muted-foreground">{copy.optional}</span>}
                value={description}
              />
              <Switch
                checked={isPrivate}
                description={copy.privateHint}
                disabled={pending}
                fieldClassName="[&>label]:flex [&>label]:justify-between"
                label={copy.private}
                labelPosition="left"
                onCheckedChange={setIsPrivate}
              />
              {error ? (
                <p className="text-[13px] text-destructive" role="alert">
                  {error}
                </p>
              ) : null}
            </Dialog.Body>
            <Dialog.Footer layout="horizontal">
              <Dialog.Cancel appearance="ghost" className="max-sm:h-11" disabled={pending}>
                {copy.cancel}
              </Dialog.Cancel>
              <Dialog.Action className="max-sm:h-11" disabled={!name.trim()} loading={pending} type="submit">
                {pending ? copy.creating : copy.create}
              </Dialog.Action>
            </Dialog.Footer>
          </form>
        )}
      </Dialog.Popup>
    </Dialog>
  );
}
