"use client";

import { ChatSystemName } from "@openmeet/ui";
import {
  Archive,
  ArchiveRestore,
  Hash,
  ImageIcon,
  Lock,
  LogIn,
  LogOut,
  Megaphone,
  MessageSquareText,
  MicOff,
  Pin,
  Mic,
  ShieldCheck,
  ShieldMinus,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { Fragment, type ReactNode } from "react";

import type {
  MessagingMessageDto,
  MessagingSystemEventType,
} from "@/lib/messaging/contracts";

/**
 * Room events (added, removed, joined, left, renamed...) render as one quiet
 * line that names people: "Maya Chen added Alex Rivera and Jordan Lee".
 * Back-to-back events of the same kind collapse into one line, as in Slack.
 */

type Language = "ar" | "en";

/** A person in a system line. `id` is the Rocket.Chat user id when known. */
export interface SystemPerson {
  id: string | null;
  key: string;
  name: string;
  /** The viewer: rendered as "You"/"you". */
  self: boolean;
}

const RUN_WINDOW_MS = 5 * 60_000;
const MAX_NAMED = 3;

/** Events whose people are the senders (joined, left) rather than targets. */
const SENDER_EVENTS = new Set<MessagingSystemEventType>(["user-joined", "user-left"]);
const MERGEABLE_EVENTS = new Set<MessagingSystemEventType>([
  "user-added",
  "user-joined",
  "user-left",
  "user-removed",
]);

function mergesWith(previous: MessagingMessageDto, message: MessagingMessageDto) {
  const type = message.system?.type;
  if (!type || previous.system?.type !== type || !MERGEABLE_EVENTS.has(type)) return false;
  if (!SENDER_EVENTS.has(type) && previous.sender.id !== message.sender.id) return false;
  const gap = new Date(message.sentAt).getTime() - new Date(previous.sentAt).getTime();
  return gap >= 0 && gap < RUN_WINDOW_MS;
}

/**
 * For the message at `index`: null when it is not a system event, "merged"
 * when an earlier line already shows it, otherwise the run it starts.
 * `breaksBefore(i)` is true where a divider separates message i from i - 1.
 */
export function systemRunAt(
  messages: readonly MessagingMessageDto[],
  index: number,
  breaksBefore: (index: number) => boolean,
): MessagingMessageDto[] | "merged" | null {
  const message = messages[index];
  if (!message?.system) return null;
  if (index > 0 && !breaksBefore(index) && mergesWith(messages[index - 1], message)) return "merged";
  const run = [message];
  for (let next = index + 1; next < messages.length; next += 1) {
    if (breaksBefore(next) || !mergesWith(messages[next - 1], messages[next])) break;
    run.push(messages[next]);
  }
  return run;
}

const ICONS: Record<MessagingSystemEventType, typeof UserPlus> = {
  "announcement-changed": Megaphone,
  "avatar-changed": ImageIcon,
  "description-changed": MessageSquareText,
  "message-pinned": Pin,
  "privacy-changed": Lock,
  "read-only-removed": Mic,
  "read-only-set": MicOff,
  "role-added": ShieldCheck,
  "role-removed": ShieldMinus,
  "room-archived": Archive,
  "room-renamed": Hash,
  "room-unarchived": ArchiveRestore,
  "topic-changed": MessageSquareText,
  "user-added": UserPlus,
  "user-joined": LogIn,
  "user-left": LogOut,
  "user-muted": MicOff,
  "user-removed": UserMinus,
  "user-unmuted": Mic,
};

export function systemEventIcon(type: MessagingSystemEventType) {
  const Icon = ICONS[type];
  return <Icon />;
}

// {A} actor, {P} people (targets, or senders for joins), {V} value, {R} role.
// Arabic uses passive or verbal-noun forms so no verb is gendered by a name.
const TEMPLATES: Record<Language, Record<MessagingSystemEventType, [withValue: string, empty: string]>> = {
  ar: {
    "announcement-changed": ["تم تغيير الإعلان بواسطة {A}: {V}", "تمت إزالة الإعلان بواسطة {A}"],
    "avatar-changed": ["تم تغيير صورة القناة بواسطة {A}", "تم تغيير صورة القناة بواسطة {A}"],
    "description-changed": ["تم تغيير الوصف بواسطة {A}: {V}", "تمت إزالة الوصف بواسطة {A}"],
    "message-pinned": ["تم تثبيت رسالة بواسطة {A}", "تم تثبيت رسالة بواسطة {A}"],
    "privacy-changed": ["أصبحت القناة {V} بواسطة {A}", "تم تغيير خصوصية القناة بواسطة {A}"],
    "read-only-removed": ["أصبح بإمكان الجميع النشر بواسطة {A}", "أصبح بإمكان الجميع النشر بواسطة {A}"],
    "read-only-set": ["أصبحت القناة للقراءة فقط بواسطة {A}", "أصبحت القناة للقراءة فقط بواسطة {A}"],
    "role-added": ["تم تعيين {P} {R} بواسطة {A}", "تم تغيير دور {P} بواسطة {A}"],
    "role-removed": ["تمت إزالة دور {R} من {P} بواسطة {A}", "تم تغيير دور {P} بواسطة {A}"],
    "room-archived": ["تمت أرشفة القناة بواسطة {A}", "تمت أرشفة القناة بواسطة {A}"],
    "room-renamed": ["تمت إعادة تسمية القناة إلى {V} بواسطة {A}", "تمت إعادة تسمية القناة بواسطة {A}"],
    "room-unarchived": ["تم إلغاء أرشفة القناة بواسطة {A}", "تم إلغاء أرشفة القناة بواسطة {A}"],
    "topic-changed": ["تم تغيير الموضوع بواسطة {A}: {V}", "تمت إزالة الموضوع بواسطة {A}"],
    "user-added": ["تمت إضافة {P} بواسطة {A}", "تمت إضافة {P} بواسطة {A}"],
    "user-joined": ["انضمام {P} إلى القناة", "انضمام {P} إلى القناة"],
    "user-left": ["مغادرة {P} للقناة", "مغادرة {P} للقناة"],
    "user-muted": ["تم كتم {P} بواسطة {A}", "تم كتم {P} بواسطة {A}"],
    "user-removed": ["تمت إزالة {P} بواسطة {A}", "تمت إزالة {P} بواسطة {A}"],
    "user-unmuted": ["تم إلغاء كتم {P} بواسطة {A}", "تم إلغاء كتم {P} بواسطة {A}"],
  },
  en: {
    "announcement-changed": ["{A} changed the announcement: {V}", "{A} removed the announcement"],
    "avatar-changed": ["{A} changed the channel image", "{A} changed the channel image"],
    "description-changed": ["{A} changed the description: {V}", "{A} removed the description"],
    "message-pinned": ["{A} pinned a message", "{A} pinned a message"],
    "privacy-changed": ["{A} made the channel {V}", "{A} changed who can join the channel"],
    "read-only-removed": ["{A} let everyone post again", "{A} let everyone post again"],
    "read-only-set": ["{A} made the channel read-only", "{A} made the channel read-only"],
    "role-added": ["{A} made {P} {R}", "{A} changed {P}’s role"],
    "role-removed": ["{A} removed {P} as {R}", "{A} changed {P}’s role"],
    "room-archived": ["{A} archived the channel", "{A} archived the channel"],
    "room-renamed": ["{A} renamed the channel to {V}", "{A} renamed the channel"],
    "room-unarchived": ["{A} unarchived the channel", "{A} unarchived the channel"],
    "topic-changed": ["{A} set the topic: {V}", "{A} cleared the topic"],
    "user-added": ["{A} added {P}", "{A} added {P}"],
    "user-joined": ["{P} joined", "{P} joined"],
    "user-left": ["{P} left", "{P} left"],
    "user-muted": ["{A} muted {P}", "{A} muted {P}"],
    "user-removed": ["{A} removed {P}", "{A} removed {P}"],
    "user-unmuted": ["{A} unmuted {P}", "{A} unmuted {P}"],
  },
};

const ROLE_LABELS: Record<Language, { added: Record<string, string>; removed: Record<string, string> }> = {
  ar: {
    added: { leader: "قائدًا", moderator: "مشرفًا", owner: "مالكًا" },
    removed: { leader: "القائد", moderator: "المشرف", owner: "المالك" },
  },
  en: {
    added: { leader: "a leader", moderator: "a moderator", owner: "an owner" },
    removed: { leader: "leader", moderator: "moderator", owner: "owner" },
  },
};

const PRIVACY_LABELS: Record<Language, Record<string, string>> = {
  ar: { private: "خاصة", public: "عامة" },
  en: { private: "private", public: "public" },
};

const WORDS: Record<Language, { others: (count: number) => string; selfObject: string; selfSubject: string }> = {
  ar: { others: (count) => `${count} آخرين`, selfObject: "أنت", selfSubject: "أنت" },
  en: {
    others: (count) => (count === 1 ? "1 other" : `${count} others`),
    selfObject: "you",
    selfSubject: "You",
  },
};

export interface SystemMessageSentenceProps {
  actor: SystemPerson;
  /** People acted on, or who joined or left, across the merged run. */
  people: SystemPerson[];
  language: Language;
  onPersonClick?: (person: SystemPerson) => void;
  role: string | null;
  type: MessagingSystemEventType;
  value: string | null;
}

function personLabel(person: SystemPerson, language: Language, subject: boolean) {
  if (!person.self) return person.name;
  return subject ? WORDS[language].selfSubject : WORDS[language].selfObject;
}

function listParts(items: ReactNode[], language: Language): ReactNode[] {
  if (items.length <= 1) return items;
  const placeholders = items.map((_, index) => `\u0000${index}\u0000`);
  const parts = new Intl.ListFormat(language, { style: "long", type: "conjunction" }).formatToParts(placeholders);
  return parts.map((part, index) => {
    if (part.type === "literal") return <Fragment key={`l${index}`}>{part.value}</Fragment>;
    const itemIndex = Number(part.value.replaceAll("\u0000", ""));
    return <Fragment key={`i${index}`}>{items[itemIndex]}</Fragment>;
  });
}

export function SystemMessageSentence({
  actor,
  language,
  onPersonClick,
  people,
  role,
  type,
  value,
}: SystemMessageSentenceProps) {
  const roleKey = role?.toLocaleLowerCase("en") ?? "";
  const roleLabel =
    type === "role-added" || type === "role-removed"
      ? (ROLE_LABELS[language][type === "role-added" ? "added" : "removed"][roleKey] ?? role)
      : null;
  const shownValue =
    type === "privacy-changed" && value
      ? (PRIVACY_LABELS[language][value.toLocaleLowerCase("en").includes("private") ? "private" : "public"] ?? value)
      : value;
  const [withValue, empty] = TEMPLATES[language][type];
  const needsValue = /\{[VR]\}/.test(withValue);
  const template = needsValue && !(type.startsWith("role-") ? roleLabel : shownValue) ? empty : withValue;

  const name = (person: SystemPerson, subject: boolean) => (
    <ChatSystemName
      key={person.key}
      onClick={onPersonClick && person.id && !person.self ? () => onPersonClick(person) : undefined}
    >
      {personLabel(person, language, subject)}
    </ChatSystemName>
  );

  const peopleSubject = template.startsWith("{P}");
  const named = people.length > MAX_NAMED ? people.slice(0, MAX_NAMED - 1) : people;
  const rest = people.slice(named.length);
  const peopleItems: ReactNode[] = named.map((person) => name(person, peopleSubject));
  if (rest.length) {
    peopleItems.push(
      <span
        className="font-semibold text-foreground"
        key="others"
        title={rest.map((person) => personLabel(person, language, false)).join(", ")}
      >
        {WORDS[language].others(rest.length)}
      </span>,
    );
  }

  return (
    <>
      {template.split(/(\{[APVR]\})/).map((token, index) => {
        switch (token) {
          case "{A}":
            return <Fragment key={index}>{name(actor, index === 1)}</Fragment>;
          case "{P}":
            return <Fragment key={index}>{listParts(peopleItems, language)}</Fragment>;
          case "{R}":
            return <Fragment key={index}>{roleLabel}</Fragment>;
          case "{V}":
            return (
              <span className="font-medium text-foreground" dir="auto" key={index}>
                {shownValue}
              </span>
            );
          default:
            return <Fragment key={index}>{token}</Fragment>;
        }
      })}
    </>
  );
}
