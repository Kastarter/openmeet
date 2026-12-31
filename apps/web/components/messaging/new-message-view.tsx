"use client";

import {
  AgentAvatar,
  Button,
  ChatComposer,
  ChatSendButton,
  RecipientPicker,
  type AgentAvatarColor,
  type RecipientOption,
} from "@openmeet/ui";
import {
  MarkdownComposerInput,
  type ComposerInputHandle,
} from "@/components/messaging/markdown-composer-input";
import { ArrowLeft, Hash, Lock, Terminal, Users } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ProfileAvatar } from "@/components/profile-avatar";
import { DictationButton } from "@/components/voice/dictation-button";
import type { MessagingDirectoryPersonDto, MessagingRoomDto } from "@/lib/messaging/contracts";

const DIRECTORY_DEBOUNCE_MS = 200;
const MAX_PEOPLE = 20;
const MAX_SUGGESTIONS = 8;

export interface NewMessageAgent {
  agentId: string;
  avatarColor: AgentAvatarColor;
  hasAvatar: boolean;
  name: string;
  rcUserId: string;
}

export interface NewMessageViewLabels {
  agentBadge: string;
  back: string;
  channel: string;
  emptyHint: string;
  noMatches: string;
  placeholder: string;
  removeRecipient: string;
  send: string;
  title: string;
  to: string;
  toPlaceholder: string;
}

export interface NewMessageViewProps {
  agents: NewMessageAgent[];
  isArabic: boolean;
  labels: NewMessageViewLabels;
  onBack: () => void;
  onConnectAgent?: () => void;
  onOpenAgent: (agentId: string) => void;
  onOpenRoom: (roomId: string) => void;
  /** Opens or creates the DM (one person) or group DM (several) and sends the text. */
  onSend: (personIds: string[], text: string) => Promise<boolean>;
  /** Conversations the viewer is in, offered as channel suggestions. */
  rooms: MessagingRoomDto[];
}

function matches(value: string, query: string) {
  return value.toLocaleLowerCase().includes(query);
}

/**
 * Slack-style "New message": a To: field that finds people, channels and
 * agents, with the normal composer below. Picking a channel or an agent goes
 * straight there; people collect as chips and the first message opens the DM.
 */
export function NewMessageView({
  agents,
  isArabic,
  labels,
  onBack,
  onConnectAgent,
  onOpenAgent,
  onOpenRoom,
  onSend,
  rooms,
}: NewMessageViewProps) {
  const [query, setQuery] = useState("");
  const [people, setPeople] = useState<MessagingDirectoryPersonDto[]>([]);
  const [selected, setSelected] = useState<MessagingDirectoryPersonDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const composerRef = useRef<ComposerInputHandle>(null);
  const toRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      fetch(`/api/messaging/directory?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal })
        .then((response) => response.json())
        .then((payload: { data?: { people: MessagingDirectoryPersonDto[] }; ok: boolean }) => {
          if (payload.ok && payload.data) setPeople(payload.data.people);
        })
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

  const options = useMemo<RecipientOption[]>(() => {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) return [];
    const chosen = new Set(selected.map((person) => person.id));
    const personOptions: RecipientOption[] = people
      .filter((person) => !chosen.has(person.id) && (matches(person.name, needle) || matches(person.email, needle)))
      .map((person) => ({
        description: person.email,
        icon: (
          <ProfileAvatar
            name={person.name}
            size={20}
            src={`/api/profile/avatar/messaging/${encodeURIComponent(person.id)}`}
          />
        ),
        id: `person:${person.id}`,
        label: person.name,
      }));
    const roomOptions: RecipientOption[] =
      selected.length > 0
        ? []
        : rooms
            .filter((room) => (room.kind === "channel" || room.kind === "group") && matches(room.displayName, needle))
            .map((room) => ({
              description: labels.channel,
              icon: room.kind === "channel" ? <Hash aria-hidden="true" /> : <Lock aria-hidden="true" />,
              id: `room:${room.id}`,
              label: room.displayName,
            }));
    const agentOptions: RecipientOption[] =
      selected.length > 0
        ? []
        : agents
            .filter((agent) => matches(agent.name, needle))
            .map((agent) => ({
              badge: labels.agentBadge,
              icon: (
                <AgentAvatar
                  color={agent.avatarColor}
                  decorative
                  name={agent.name}
                  size="xs"
                  src={agent.hasAvatar ? `/api/profile/avatar/messaging/${encodeURIComponent(agent.rcUserId)}` : null}
                />
              ),
              id: `agent:${agent.agentId}`,
              label: agent.name,
            }));
    return [...personOptions, ...roomOptions, ...agentOptions].slice(0, MAX_SUGGESTIONS);
  }, [agents, labels.agentBadge, labels.channel, people, query, rooms, selected]);

  const choose = (option: RecipientOption) => {
    const [kind, id] = [option.id.slice(0, option.id.indexOf(":")), option.id.slice(option.id.indexOf(":") + 1)];
    if (kind === "room") return onOpenRoom(id);
    if (kind === "agent") return onOpenAgent(id);
    const person = people.find((candidate) => candidate.id === id);
    if (person && selected.length < MAX_PEOPLE) setSelected((current) => [...current, person]);
  };

  const send = async () => {
    const body = text.trim();
    if (!body || !selected.length || sending) return;
    setSending(true);
    const sent = await onSend(
      selected.map((person) => person.id),
      body,
    );
    setSending(false);
    if (sent) setText("");
  };

  const composerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // Same formatting shortcuts as the channel composer.
    const input = composerRef.current;
    const mod = (event.metaKey || event.ctrlKey) && !event.altKey;
    const key = event.key.toLowerCase();
    const marker = !mod
      ? null
      : !event.shiftKey && key === "b"
        ? "**"
        : !event.shiftKey && key === "i"
          ? "_"
          : event.shiftKey && key === "x"
            ? "~~"
            : event.shiftKey && key === "c"
              ? "`"
              : null;
    if (marker && input) {
      event.preventDefault();
      const { selectionEnd: end, selectionStart: start, value } = input;
      if (start === end && value.startsWith(marker, start)) {
        input.setSelectionRange(start + marker.length, start + marker.length);
        return;
      }
      input.value = value.slice(0, start) + marker + value.slice(start, end) + marker + value.slice(end);
      input.setSelectionRange(start + marker.length, end + marker.length);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send();
    }
  };

  const recipients = selected.map<RecipientOption>((person) => ({
    icon: (
      <ProfileAvatar
        name={person.name}
        size={20}
        src={`/api/profile/avatar/messaging/${encodeURIComponent(person.id)}`}
      />
    ),
    id: person.id,
    label: person.name,
  }));

  return (
    <div className="flex min-h-0 flex-1 flex-col" dir={isArabic ? "rtl" : "ltr"}>
      <header className="flex h-[52px] shrink-0 items-center gap-1 border-b border-border px-2 sm:px-4">
        <button
          aria-label={labels.back}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-secondary-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          onClick={onBack}
          type="button"
        >
          <ArrowLeft aria-hidden="true" className="size-5 rtl:-scale-x-100" />
        </button>
        <h2 className="truncate px-1.5 text-[16px] font-bold leading-6 text-foreground">{labels.title}</h2>
      </header>
      <div className="border-b border-border px-4 sm:px-5">
        <RecipientPicker
          activeHint="Enter"
          autoFocus
          emptyText={labels.noMatches}
          inputRef={toRef}
          label={labels.to}
          loading={loading && Boolean(query.trim())}
          onQueryChange={setQuery}
          onRemove={(id) => setSelected((current) => current.filter((person) => person.id !== id))}
          onSelect={choose}
          onSubmit={() => composerRef.current?.focus()}
          options={options}
          placeholder={labels.toPlaceholder}
          query={query}
          removeLabel={(option) => `${labels.removeRecipient}: ${option.label}`}
          selected={recipients}
        />
      </div>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-6 text-center text-[14px] text-muted-foreground">
        {selected.length > 1 ? <Users aria-hidden="true" className="size-5" /> : null}
        <p className="max-w-sm">{labels.emptyHint}</p>
        {onConnectAgent && !selected.length && !text && (
          <Button appearance="outline" className="mt-2 min-h-11" onClick={onConnectAgent} type="button" variant="secondary">
            <Terminal aria-hidden="true" className="size-4" />
            {isArabic ? "ربط وكيل سطر الأوامر" : "Connect a CLI agent"}
          </Button>
        )}
      </div>
      <div className="shrink-0 px-4 pb-3 sm:px-5">
        <ChatComposer
          toolbar={
            <>
              <span className="flex-1" />
              <DictationButton
                appearance="composer"
                disabled={sending}
                onTranscript={(spoken) => setText((current) => (current.trim() ? `${current.trimEnd()} ${spoken}` : spoken))}
              />
              <ChatSendButton
                disabled={!text.trim() || !selected.length || sending}
                label={labels.send}
                onClick={() => void send()}
              />
            </>
          }
        >
          <MarkdownComposerInput
            aria-label={labels.placeholder}
            className="block max-h-60 min-h-[44px] w-full overflow-y-auto bg-transparent px-4 pb-1 pt-3 text-[15px] leading-[1.45] text-foreground outline-none max-sm:text-[16px]"
            dir="auto"
            disabled={sending}
            maxLength={5_000}
            name="newMessage"
            onChange={(event) => setText(event.currentTarget.value)}
            onKeyDown={composerKeyDown}
            placeholder={labels.placeholder}
            ref={composerRef}
            value={text}
          />
        </ChatComposer>
      </div>
    </div>
  );
}
