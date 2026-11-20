"use client";

import { Badge } from "@openmeet/ui";
import { Check, LoaderCircle, Plus, Search, X } from "lucide-react";
import { useEffect, useId, useState, type FormEvent } from "react";
import { ProfileAvatar } from "@/components/profile-avatar";
import type {
  MessagingDirectoryPersonDto,
  MessagingRoomDto,
} from "@/lib/messaging/contracts";

const DIRECTORY_DEBOUNCE_MS = 250;
const MAX_MEMBER_COUNT = 20;

interface ApiEnvelope<T> {
  data?: T;
  error?: string;
  message?: string;
  ok: boolean;
}

interface DirectoryPayload {
  people: MessagingDirectoryPersonDto[];
}

export type CreateConversationMode = "channel" | "direct" | "group";

export interface CreateConversationDialogLabels {
  cancel: string;
  channelName: string;
  createChannel: string;
  createGroup: string;
  createHint: string;
  groupName: string;
  newChannel: string;
  newGroup: string;
  noDirectory: string;
  removePerson: string;
  searchPeople: string;
  selectColleagues: string;
  selectedPeople: string;
  startConversation: string;
  startDirect: string;
}

export interface CreateConversationDialogProps {
  isArabic: boolean;
  labels: CreateConversationDialogLabels;
  mode: CreateConversationMode;
  onClose: () => void;
  onCreated: (room: MessagingRoomDto) => void;
  open: boolean;
}

function errorText(error: unknown) {
  if (error instanceof DOMException && error.name === "AbortError") return null;
  return error instanceof Error ? error.message : "The messaging request failed.";
}

async function apiJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  const payload = (await response.json()) as ApiEnvelope<T>;
  if (!response.ok || !payload.ok || payload.data === undefined) {
    throw new Error(payload.message ?? "The messaging request failed.");
  }
  return payload.data;
}

export function CreateConversationDialog({
  isArabic,
  labels,
  mode,
  onClose,
  onCreated,
  open,
}: CreateConversationDialogProps) {
  const titleId = useId();
  const [directory, setDirectory] = useState<MessagingDirectoryPersonDto[]>([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedPeople, setSelectedPeople] = useState<MessagingDirectoryPersonDto[]>([]);

  const namedConversation = mode !== "direct";
  const trimmedName = name.trim();
  const groupReady = mode !== "group" || selectedPeople.length >= 2;
  const canSubmit =
    !pending &&
    selectedPeople.length > 0 &&
    groupReady &&
    (!namedConversation || Boolean(trimmedName));
  const title =
    mode === "channel"
      ? labels.newChannel
      : mode === "group"
        ? labels.newGroup
        : labels.startDirect;
  const submitLabel =
    mode === "channel"
      ? labels.createChannel
      : mode === "group"
        ? labels.createGroup
        : labels.startConversation;

  useEffect(() => {
    if (!open) return;
    setDirectory([]);
    setDirectoryLoading(false);
    setError(null);
    setName("");
    setQuery("");
    setSelectedPeople([]);
  }, [mode, open]);

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setDirectoryLoading(true);
      apiJson<DirectoryPayload>(
        `/api/messaging/directory?q=${encodeURIComponent(query.trim())}`,
        { signal: controller.signal },
      )
        .then((payload) => {
          if (!controller.signal.aborted) setDirectory(payload.people);
        })
        .catch((caught) => {
          const message = errorText(caught);
          if (message && !controller.signal.aborted) setError(message);
        })
        .finally(() => {
          if (!controller.signal.aborted) setDirectoryLoading(false);
        });
    }, DIRECTORY_DEBOUNCE_MS);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [open, query]);

  if (!open) return null;

  function closeDialog() {
    if (pending) return;
    onClose();
  }

  function removePerson(userId: string) {
    if (pending) return;
    setSelectedPeople((current) => current.filter((person) => person.id !== userId));
  }

  function togglePerson(person: MessagingDirectoryPersonDto) {
    if (pending) return;
    setError(null);
    setSelectedPeople((current) => {
      if (current.some((candidate) => candidate.id === person.id)) {
        return current.filter((candidate) => candidate.id !== person.id);
      }
      if (mode === "direct") return [person];
      return current.length < MAX_MEMBER_COUNT ? [...current, person] : current;
    });
  }

  async function createConversation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    const memberUserIds = selectedPeople.map((person) => person.id);
    setPending(true);
    setError(null);
    try {
      const payload =
        mode === "channel"
          ? await apiJson<{ room: MessagingRoomDto }>("/api/messaging/rooms", {
              body: JSON.stringify({ memberUserIds, name: trimmedName }),
              method: "POST",
            })
          : mode === "group"
            ? await apiJson<{ room: MessagingRoomDto }>("/api/messaging/groups", {
                body: JSON.stringify({ memberUserIds, name: trimmedName }),
                method: "POST",
              })
            : await apiJson<{ room: MessagingRoomDto }>("/api/messaging/dms", {
                body: JSON.stringify({ targetUserIds: memberUserIds }),
                method: "POST",
              });
      onCreated(payload.room);
      onClose();
    } catch (caught) {
      const message = errorText(caught);
      if (message) setError(message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className="portal-messaging-dialog-backdrop"
      dir={isArabic ? "rtl" : "ltr"}
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) closeDialog();
      }}
      role="presentation"
    >
      <form
        aria-labelledby={titleId}
        aria-modal="true"
        className="portal-messaging-dialog portal-messaging-directory-dialog portal-connect-chat-dialog rounded-xl border border-border bg-background shadow-xl"
        onSubmit={createConversation}
        role="dialog"
      >
        <div className="portal-messaging-dialog-header flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 id={titleId}>{title}</h2>
            <p className="mt-1 text-sm text-secondary-foreground">
              {mode === "group"
                ? isArabic
                  ? "اختر اسماً وشخصين على الأقل لبدء محادثة جماعية."
                  : "Pick a name and at least two people to start a group conversation."
                : mode === "channel"
                  ? labels.createHint
                  : labels.selectColleagues}
            </p>
          </div>
          <button
            aria-label={labels.cancel}
            disabled={pending}
            onClick={closeDialog}
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-col gap-4 px-5 py-4">

        {namedConversation ? (
          <>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-secondary-foreground">
                {mode === "channel" ? labels.channelName : labels.groupName}
              </span>
              <input
                disabled={pending}
                maxLength={80}
                name={mode === "channel" ? "channelName" : "groupName"}
                onChange={(event) => setName(event.target.value)}
                placeholder={mode === "channel" ? "project-falcon" : undefined}
                required
                value={name}
              />
            </label>
            {mode === "channel" ? (
              <p className="text-xs text-secondary-foreground">{labels.createHint}</p>
            ) : null}
          </>
        ) : null}

        {selectedPeople.length ? (
          <div
            aria-label={labels.selectedPeople}
            className="portal-connect-chat-selected-members my-3 flex flex-wrap gap-2"
          >
            {selectedPeople.map((person) => (
              <Badge
                aria-label={`${person.name}: ${labels.removePerson}`}
                color="primary"
                key={person.id}
                size="sm"
                trailingIcon={
                  <button
                    aria-label={`${labels.removePerson}: ${person.name}`}
                    disabled={pending}
                    onClick={() => removePerson(person.id)}
                    style={{
                      alignItems: "center",
                      background: "transparent",
                      border: 0,
                      color: "inherit",
                      cursor: pending ? "not-allowed" : "pointer",
                      display: "inline-flex",
                      padding: 0,
                    }}
                    type="button"
                  >
                    <X aria-hidden="true" size={13} />
                  </button>
                }
                variant="soft"
              >
                <span dir="auto">{person.name}</span>
              </Badge>
            ))}
          </div>
        ) : null}

        <label className="portal-messaging-search portal-messaging-directory-search relative rounded-full border border-border bg-secondary shadow-none">
          <Search aria-hidden="true" size={16} />
          <span className="sr-only">{labels.searchPeople}</span>
          <input
            autoComplete="off"
            disabled={pending}
            name="directorySearch"
            onChange={(event) => {
              setError(null);
              setQuery(event.target.value);
            }}
            placeholder={labels.searchPeople}
            type="search"
            value={query}
          />
          {directoryLoading ? <LoaderCircle className="portal-messaging-spin" size={15} /> : null}
        </label>

        <div className="portal-messaging-directory-list portal-messaging-member-list grid max-h-64 gap-1 overflow-y-auto rounded-lg border border-border p-1.5">
          {directory.length ? (
            directory.map((person) => {
              const selected = selectedPeople.some((candidate) => candidate.id === person.id);
              return (
                <button
                  aria-pressed={selected}
                  data-selected={String(selected)}
                  disabled={
                    pending ||
                    (!selected &&
                      (mode === "direct"
                        ? selectedPeople.length >= 1
                        : selectedPeople.length >= MAX_MEMBER_COUNT))
                  }
                  className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-accent"
                  key={person.id}
                  onClick={() => togglePerson(person)}
                  type="button"
                >
                  <span className="portal-messaging-room-avatar" aria-hidden="true">
                    <ProfileAvatar
                      name={person.name}
                      size={32}
                      src={`/api/profile/avatar/messaging/${encodeURIComponent(person.id)}`}
                    />
                    <span className="portal-messaging-presence" data-presence={person.presence} />
                  </span>
                  <span>
                    <strong dir="auto">{person.name}</strong>
                    <small dir="auto">{person.email}</small>
                  </span>
                  <span className="portal-messaging-member-check" aria-hidden="true">
                    {selected ? <Check size={16} /> : <Plus size={16} />}
                  </span>
                </button>
              );
            })
          ) : directoryLoading ? null : (
            <p>{labels.noDirectory}</p>
          )}
        </div>
        </div>

        <div className="portal-messaging-dialog-actions flex justify-end gap-2 border-t border-border px-5 py-4">
          <button
            className="rounded-md border border-border px-3 py-2 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-accent"
            disabled={pending}
            onClick={closeDialog}
            type="button"
          >
            {labels.cancel}
          </button>
          <button
            className="rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            disabled={!canSubmit}
            type="submit"
          >
            {pending ? <LoaderCircle className="portal-messaging-spin" size={16} /> : null}
            {submitLabel}
            {mode === "channel" ? "" : ` (${selectedPeople.length})`}
          </button>
        </div>
      </form>

      {error ? (
        <div className="portal-messaging-error" role="alert">
          <span>{error}</span>
          <button aria-label={labels.cancel} onClick={() => setError(null)} type="button">
            <X size={15} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
