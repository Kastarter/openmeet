// Chat data for the demo: the "messaging" slice of the mock store, seeded
// from apps/web/scripts/seed-demo.mjs (channels, chat, directMessages), and
// the helpers other domains use to read and write it:
//
//   listMessages(roomId)                     messages as MessagingMessageDto
//   postMessage(roomId, { senderKey, text }) posts and pushes it to open streams
//   updateMessageText(roomId, id, text)      edits (streamed replies)
//   ensureMeetingRoom(meetingId, title, memberKeys, slug)
//   postCallCard(roomId, { senderKey, slug, mode })  the "Join video call" card
//   messageDto(stored)                        the DTO the client expects
//
// Messages are stored lean and mapped to DTOs on read, so "mineReacted",
// unread counts and mentions follow the viewer (Maya).

import type {
  MessagingMessageDto,
  MessagingMessageFileDto,
  MessagingRoomDto,
  MessagingRoomKind,
  MessagingNotificationLevel,
  MessagingSystemEventDto,
} from "@/lib/messaging/contracts";
import { db, newId } from "../db";
import { bus } from "../events";
import { people, PEOPLE_KEYS, viewer, type PersonKey } from "../people";
import { MEETINGS, MINUTE, ROOMS, meetingRoomId } from "../story";

/* ------------------------------------------------------------------ types */

/** A sender: a person key, the meeting agent ("agent"), the AI assistant ("openmeet-ai") or a bot. */
export type SenderKey = PersonKey | "agent" | "openmeet-ai" | "launch-assistant" | "system" | `bot:${string}`;

export interface StoredFile {
  id: string;
  name: string;
  size: number;
  type: string;
  /** Where the bytes are: a bundled sample ("files/chat/x.pdf" under the demo base) or a data URL. */
  source: string | null;
}

export interface StoredMessage {
  ai?: "complete" | "streaming";
  editedAt: string | null;
  files: StoredFile[];
  id: string;
  pinned: boolean;
  /** emoji name (no colons) -> usernames */
  reactions: Record<string, string[]>;
  roomId: string;
  sender: SenderKey;
  sentAt: string;
  showInChannel: boolean;
  starred: boolean;
  system: MessagingSystemEventDto | null;
  text: string;
  threadId: string | null;
}

export interface StoredRoom {
  aiConversation?: { archived: boolean; createdAt: string; id: string; title: string; titleSetByUser: boolean };
  createdAt: string;
  description: string;
  displayName: string;
  /** Hidden from the viewer's list (left or deleted). */
  hidden?: boolean;
  id: string;
  kind: MessagingRoomKind;
  /** The viewer read everything up to here. */
  lastReadAt: string;
  markedUnread: boolean;
  favorited: boolean;
  pinned: boolean;
  meetingId?: string;
  /** Usernames of members (people keys, plus "agent" once it joined a meeting chat). */
  members: string[];
  name: string;
  notificationLevel: MessagingNotificationLevel;
  topic: string;
}

export interface MessagingSlice {
  /** Conversation lists ("Lists" in the sidebar). */
  lists: { id: string; name: string; roomIds: string[] }[];
  messages: StoredMessage[];
  rooms: StoredRoom[];
  status: { status: "away" | "busy" | "offline" | "online"; statusText: string };
  /** Threads the viewer follows, and when they last read each. */
  threads: Record<string, { following: boolean; readAt: string }>;
  /** "roomId:fileId" -> the Space link of the card made from that chat file. */
  spaceCards?: Record<string, string>;
  /** Agent bots the visitor opened a DM with (from Agents & apps). */
  agentBots?: Record<string, { name: string; rcUserId: string; username: string }>;
}

/* ------------------------------------------------------------ senders */

export const ASSISTANT_SENDER = { id: "openmeet-ai", name: "OpenMeet AI", username: "openmeet-ai" };
export const MEETING_AGENT_SENDER = { id: "rc-agent", name: "OpenMeet AI", username: "agent" };
export const LAUNCH_BOT_SENDER = { id: "rc-launch-assistant", name: "Launch assistant", username: "launch-assistant" };
const SYSTEM_SENDER = { id: "rc-openmeet", name: "OpenMeet", username: "openmeet" };

export function senderDto(sender: SenderKey) {
  if (sender === "openmeet-ai") return ASSISTANT_SENDER;
  if (sender === "agent") return MEETING_AGENT_SENDER;
  if (sender === "launch-assistant") return LAUNCH_BOT_SENDER;
  if (sender === "system") return SYSTEM_SENDER;
  if (sender.startsWith("bot:")) return botSender(sender.slice(4));
  const person = people[sender as PersonKey];
  return { id: person.chatId, name: person.name, username: person.username };
}

/** A workspace agent's bot user (Agents & apps), by username. */
export function botSender(username: string) {
  const bot = messaging().agentBots?.[username];
  return { id: bot?.rcUserId ?? `rc-${username}`, name: bot?.name ?? username, username };
}

export function senderKeyForChatId(chatId: string): SenderKey | null {
  if (chatId === ASSISTANT_SENDER.id) return "openmeet-ai";
  if (chatId === MEETING_AGENT_SENDER.id) return "agent";
  if (chatId === LAUNCH_BOT_SENDER.id) return "launch-assistant";
  return PEOPLE_KEYS.find((key) => people[key].chatId === chatId || people[key].id === chatId) ?? null;
}

/* ----------------------------------------------------------------- seed */

const EMOJI_ALIASES: Record<string, string> = { thumbsup: "+1" };

function iso(now: number, minutesAgo: number) {
  return new Date(now - minutesAgo * MINUTE).toISOString();
}

interface SeedLine {
  at: number;
  by: SenderKey;
  file?: StoredFile;
  pinned?: boolean;
  reactions?: Record<string, SenderKey[]>;
  reply?: number;
  text: string;
}

export const SAMPLE_FILES = {
  brief: { id: "file-launch-brief", name: "dispatch-2-launch-brief.pdf", size: 0, source: "files/chat/dispatch-2-launch-brief.pdf", type: "application/pdf" },
  helpCenter: { id: "file-help-center", name: "help-center-migration-guide.md", size: 0, source: "files/chat/help-center-migration-guide.md", type: "text/markdown" },
  onboarding: { id: "file-onboarding-flow", name: "onboarding-flow-v3.png", size: 0, source: "files/chat/onboarding-flow-v3.png", type: "image/png" },
} satisfies Record<string, StoredFile>;

/** Real byte sizes of the bundled samples (kept in sync by hand; shown on file cards). */
const SAMPLE_SIZES: Record<string, number> = {
  "file-help-center": 616,
  "file-launch-brief": 51_810,
  "file-onboarding-flow": 38_126,
};
for (const file of Object.values(SAMPLE_FILES)) file.size = SAMPLE_SIZES[file.id] ?? 10_000;

function goNoGoCallPath() {
  return `/m/${MEETINGS.goNoGo.slug}`;
}

const CHAT: Record<string, SeedLine[]> = {
  [ROOMS.general.id]: [
    { at: 4320, by: "lena", text: "Welcome to the new workspace. Channels for each team are in the sidebar, and #dispatch-launch is where launch updates go." },
    { at: 4310, by: "maya", reactions: { wave: ["omar", "priya", "sam"] }, text: "Thanks Lena. Please move launch threads over from email this week." },
    { at: 1460, by: "daniel", text: "Reminder: customer advisory board is next Thursday at 11. Six customers confirmed." },
  ],
  [ROOMS.launch.id]: [
    { at: 2900, by: "maya", file: SAMPLE_FILES.brief, pinned: true, text: "Launch plan v2 is attached. GA stays on **December 8**. Please read the timeline and risks before Friday's review." },
    { at: 2890, by: "priya", reactions: { eyes: ["omar", "sam"] }, text: "Read it. Onboarding v3 goes to beta on the 26th, that matches." },
    { at: 1500, by: "omar", text: "Calendar sync status for big accounts:\n- p95 is 4.2 s with more than 50 crews\n- the fix batches crew lookups\n- staging is at 900 ms" },
    { at: 1495, by: "maya", reply: 2, text: "Nice. Is it safe to merge before the freeze on the 24th?" },
    { at: 1480, by: "omar", reply: 2, text: "Yes. I want one more run against the 200 crew load test first." },
    { at: 1470, by: "alex", reply: 2, text: "The load test is in CI now. It runs on every merge to main." },
    { at: 1460, by: "omar", reply: 2, reactions: { white_check_mark: ["maya", "alex"] }, text: "Passed at 870 ms p95. Merging tomorrow morning." },
    { at: 300, by: "sam", file: SAMPLE_FILES.helpCenter, text: "Help center draft is ready for review: 6 articles, including the job board to schedule migration guide." },
    { at: 290, by: "lena", reactions: { tada: ["maya", "priya", "daniel"] }, text: "Release notes draft is in the same folder. I kept it to one page." },
    { at: 95, by: "daniel", text: "Harbor HVAC confirmed the January 10 weekend for their switch. The other large account answers Monday." },
    { at: 40, by: "maya", reactions: { rocket: ["omar", "priya", "sam", "lena"] }, text: `Notes from today's go or no-go prep are on the [meeting page](${goNoGoCallPath()}/notes). Short version: we launch on December 8, and the job board stays behind a setting until January 31.` },
    { at: 12, by: "sam", text: "@agent what did I sign up for in the go or no-go prep?" },
    { at: 11.8, by: "agent", text: "You own the help center articles and release notes, due December 1. You also asked for a staffing plan for the first week after launch.\n\n_Asked by Sam Rivera_" },
    { at: MEETINGS.checkIn.startOffsetMinutes * -1, by: "maya", text: `[Join video call](/m/${MEETINGS.checkIn.slug})` },
    { at: 3, by: "omar", text: "Joining now. @maya I have the sync numbers on screen." },
  ],
  [ROOMS.design.id]: [
    { at: 1700, by: "priya", file: SAMPLE_FILES.onboarding, text: "Onboarding v3 flow. Three screens instead of five; crew import moves to after the first booked job." },
    { at: 1690, by: "maya", text: "Much shorter. Can step 2 default the map to the address from step 1?" },
    { at: 1680, by: "priya", reactions: { thumbsup: ["maya"] }, text: "Already does, see the second note on the board." },
    { at: 600, by: "lena", text: "@maya can I use this board in the launch email? It explains the change better than words." },
  ],
  [ROOMS.support.id]: [
    { at: 2000, by: "sam", text: "Ticket volume this week: 142, down 9%. Most common topic is still recurring jobs." },
    { at: 800, by: "daniel", text: "Harbor HVAC asked whether crew colors carry over to the new schedule. They do, right?" },
    { at: 790, by: "omar", text: "They do. Colors, crew order and skills all carry over." },
  ],
  [ROOMS.random.id]: [
    { at: 3000, by: "jordan", text: "Coffee machine on the 3rd floor is fixed." },
    { at: 2990, by: "alex", reactions: { joy: ["maya", "priya", "jordan"] }, text: "Best news this week." },
  ],
  [ROOMS.dmOmar.id]: [
    { at: 180, by: "omar", text: "Do you have 10 minutes before the go or no-go prep? I want to show you the sync numbers." },
    { at: 175, by: "maya", text: "Sure, call me at 1:45." },
    { at: 8, by: "omar", text: "Staging held at 870 ms overnight. I'll walk everyone through it in the check-in." },
  ],
  [ROOMS.dmPriya.id]: [
    { at: 620, by: "priya", text: "I'll send the onboarding board to Lena for the launch email, if that's ok with you." },
    { at: 615, by: "maya", text: "Yes, go ahead." },
  ],
  [meetingRoomId(MEETINGS.goNoGo.id)]: [
    { at: 121, by: "maya", text: `[Join video call](${goNoGoCallPath()})` },
    { at: 118, by: "priya", text: "Sharing the onboarding v3 board in the Space, it is the second card." },
    { at: 96, by: "sam", text: "@agent what did I sign up for?" },
    { at: 95.8, by: "agent", text: "You own the help center articles and release notes, due December 1. You also asked for a staffing plan for the first week.\n\n_Asked by Sam Rivera_" },
    { at: 74, by: "daniel", text: "Thanks all. I'll confirm the January date with both accounts by Tuesday." },
  ],
  [meetingRoomId(MEETINGS.checkIn.id)]: [
    { at: MEETINGS.checkIn.startOffsetMinutes * -1, by: "maya", text: `[Join video call](/m/${MEETINGS.checkIn.slug})` },
    { at: 2, by: "lena", text: "Release notes link for today: it is the one-pager in #dispatch-launch." },
  ],
  [meetingRoomId(MEETINGS.productSync.id)]: [
    { at: -MEETINGS.productSync.startOffsetMinutes + 1, by: "maya", text: `[Join video call](/m/${MEETINGS.productSync.slug})` },
    { at: -MEETINGS.productSync.startOffsetMinutes - 20, by: "alex", text: "Load test PR is up, link in #dispatch-launch." },
  ],
  [meetingRoomId(MEETINGS.customerCall.id)]: [
    { at: -MEETINGS.customerCall.startOffsetMinutes + 1, by: "sam", text: `[Join video call](/m/${MEETINGS.customerCall.slug})` },
  ],
};

const AI_THREAD_ID = "room-ai-catch-up";
const AI_SEED: SeedLine[] = [
  { at: 50, by: "maya", text: "What did I miss this morning?" },
  {
    at: 49.9,
    by: "openmeet-ai",
    text: [
      "Here is what happened since 9:00:",
      "",
      "- **#dispatch-launch**: Sam posted the help center draft (6 articles) and Lena the one-page release notes. Daniel says Harbor HVAC confirmed the January 10 weekend.",
      "- **Dispatch 2.0 go or no-go prep**: general availability stays on December 8. The job board stays behind a setting until January 31. Notes and 4 action items are ready.",
      "- **#design**: Lena asked you whether she can use the onboarding board in the launch email. That one is waiting on you.",
      "- **Omar** (direct message): staging held at 870 ms overnight for the calendar sync fix.",
      "",
      "Want me to draft a reply to Lena?",
    ].join("\n"),
  },
];

function seedRoom(now: number, input: Partial<StoredRoom> & Pick<StoredRoom, "id" | "kind" | "name" | "displayName" | "members">): StoredRoom {
  return {
    createdAt: iso(now, 6 * 24 * 60),
    description: "",
    favorited: false,
    lastReadAt: iso(now, 6 * 24 * 60),
    markedUnread: false,
    notificationLevel: "all",
    pinned: false,
    topic: "",
    ...input,
  };
}

function seedMessages(now: number, roomId: string, lines: SeedLine[], out: StoredMessage[]) {
  const ids: string[] = [];
  lines.forEach((line, index) => {
    const id = `${roomId}-m${index}`;
    ids.push(id);
    const threadId = line.reply !== undefined ? ids[line.reply] : null;
    const reactions: Record<string, string[]> = {};
    for (const [emoji, who] of Object.entries(line.reactions ?? {})) {
      reactions[EMOJI_ALIASES[emoji] ?? emoji] = who.map((key) => senderDto(key).username);
    }
    out.push({
      ai: line.by === "openmeet-ai" ? "complete" : undefined,
      editedAt: null,
      files: line.file ? [{ ...line.file }] : [],
      id,
      pinned: Boolean(line.pinned),
      reactions,
      roomId,
      sender: line.by,
      sentAt: iso(now, line.at),
      showInChannel: !threadId,
      starred: false,
      system: null,
      text: line.text,
      threadId,
    });
  });
}

export function seedMessaging({ now }: { now: number }): MessagingSlice {
  const everyone = PEOPLE_KEYS.map((key) => people[key].username);
  const rooms: StoredRoom[] = [
    seedRoom(now, { displayName: "general", id: ROOMS.general.id, kind: "channel", lastReadAt: iso(now, 0), members: everyone, name: "general", topic: ROOMS.general.topic }),
    seedRoom(now, {
      description: "Everything for the Dispatch 2.0 launch: plan, status, help center and release notes.",
      displayName: "dispatch-launch",
      id: ROOMS.launch.id,
      kind: "channel",
      lastReadAt: iso(now, 96),
      members: [...everyone, "agent"],
      name: "dispatch-launch",
      pinned: true,
      topic: ROOMS.launch.topic,
    }),
    seedRoom(now, { displayName: "design", id: ROOMS.design.id, kind: "channel", lastReadAt: iso(now, 1000), members: ["maya", "priya", "omar", "lena", "alex"], name: "design", topic: ROOMS.design.topic }),
    seedRoom(now, { displayName: "support", id: ROOMS.support.id, kind: "channel", lastReadAt: iso(now, 795), members: ["maya", "sam", "daniel", "omar"], name: "support", topic: ROOMS.support.topic }),
    seedRoom(now, { displayName: "random", id: ROOMS.random.id, kind: "channel", lastReadAt: iso(now, 0), members: everyone, name: "random", notificationLevel: "mentions", topic: ROOMS.random.topic }),
    seedRoom(now, { displayName: people.omar.name, id: ROOMS.dmOmar.id, kind: "direct", lastReadAt: iso(now, 170), members: ["maya", "omar"], name: "maya-omar" }),
    seedRoom(now, { displayName: people.priya.name, id: ROOMS.dmPriya.id, kind: "direct", lastReadAt: iso(now, 0), members: ["maya", "priya"], name: "maya-priya" }),
    seedRoom(now, {
      aiConversation: { archived: false, createdAt: iso(now, 51), id: "ai-conv-catch-up", title: "Catch up on this morning", titleSetByUser: false },
      displayName: "Catch up on this morning",
      id: AI_THREAD_ID,
      kind: "ai",
      lastReadAt: iso(now, 0),
      members: ["maya"],
      name: "openmeet-ai-catch-up",
    }),
  ];
  for (const meeting of [MEETINGS.goNoGo, MEETINGS.checkIn, MEETINGS.productSync, MEETINGS.customerCall]) {
    const members = [...new Set([meeting.owner, ...meeting.attendees, "maya"])].map((key) => people[key as PersonKey].username);
    rooms.push(
      seedRoom(now, {
        createdAt: iso(now, -meeting.startOffsetMinutes + 5),
        displayName: meeting.title,
        id: meetingRoomId(meeting.id),
        kind: "private",
        lastReadAt: "live" in meeting && meeting.live ? iso(now, 3) : iso(now, 0),
        meetingId: meeting.id,
        members: meeting.id === MEETINGS.goNoGo.id ? [...members, "agent"] : members,
        name: `meeting-${meeting.slug}`,
      }),
    );
  }

  const messages: StoredMessage[] = [];
  for (const [roomId, lines] of Object.entries(CHAT)) seedMessages(now, roomId, lines, messages);
  seedMessages(now, AI_THREAD_ID, AI_SEED, messages);

  return {
    lists: [],
    messages,
    rooms,
    status: { status: "online", statusText: "" },
    threads: { [`${ROOMS.launch.id}-m2`]: { following: true, readAt: iso(now, 1465) } },
  };
}

export const messaging = db.define("messaging", seedMessaging);

/* ------------------------------------------------------------- mapping */

const DEFAULT_NOTIFICATIONS = (level: MessagingNotificationLevel) => ({
  desktopNotifications: level,
  disableNotifications: level === "nothing",
  emailNotifications: "mentions" as MessagingNotificationLevel,
  level,
  mobilePushNotifications: level,
  muteGroupMentions: false,
});

/** Bundled sample files live under the demo's base URL. */
export function sampleFileUrl(source: string) {
  const base = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/demo/";
  return `${base}${source}`;
}

export function fileProxyUrl(roomId: string, messageId: string, file: StoredFile) {
  return `/api/messaging/rooms/${encodeURIComponent(roomId)}/messages/${encodeURIComponent(messageId)}/files/${encodeURIComponent(file.id)}?name=${encodeURIComponent(file.name)}`;
}

function fileDto(message: StoredMessage, file: StoredFile): MessagingMessageFileDto {
  return {
    id: file.id,
    metadata: {},
    name: file.name,
    size: file.size,
    type: file.type,
    url: fileProxyUrl(message.roomId, message.id, file),
  };
}

const MENTION_PATTERN = /(^|[\s(])@([a-z0-9._-]+)/gi;

export function mentionedUsernames(text: string) {
  const names = new Set<string>();
  for (const match of text.matchAll(MENTION_PATTERN)) names.add(match[2].toLowerCase());
  return [...names];
}

export function messageDto(message: StoredMessage, slice: MessagingSlice = messaging()): MessagingMessageDto {
  const replies = message.threadId ? [] : slice.messages.filter((entry) => entry.threadId === message.id);
  const reactions: MessagingMessageDto["reactions"] = {};
  for (const [emoji, usernames] of Object.entries(message.reactions)) {
    if (!usernames.length) continue;
    reactions[`:${emoji}:`] = { count: usernames.length, mineReacted: usernames.includes(viewer.username), usernames };
  }
  const files = message.files.map((file) => fileDto(message, file));
  const attachments = message.files
    .filter((file) => file.type.startsWith("image/"))
    .map((file) => ({
      authorName: null,
      color: null,
      description: null,
      fields: [],
      imageUrl: fileProxyUrl(message.roomId, message.id, file),
      link: fileProxyUrl(message.roomId, message.id, file),
      metadata: {},
      text: null,
      title: file.name,
      titleLink: fileProxyUrl(message.roomId, message.id, file),
      type: "file",
    }));
  return {
    ai: message.ai ? { assistantId: ASSISTANT_SENDER.id, status: message.ai } : null,
    attachments,
    editedAt: message.editedAt,
    files,
    id: message.id,
    md: [],
    mentions: mentionedUsernames(message.text),
    pinned: message.pinned,
    reactions,
    replyCount: replies.length,
    roomId: message.roomId,
    sender: senderDto(message.sender),
    sentAt: message.sentAt,
    showInChannel: message.showInChannel,
    starred: message.starred,
    system: message.system,
    text: message.text,
    threadId: message.threadId,
    urls: [],
  };
}

function isMention(message: StoredMessage) {
  const names = mentionedUsernames(message.text);
  return names.includes(viewer.username) || names.includes("all") || names.includes("here");
}

export function roomDto(room: StoredRoom, slice: MessagingSlice = messaging()): MessagingRoomDto {
  const inRoom = slice.messages.filter((message) => message.roomId === room.id);
  const visible = inRoom.filter((message) => !message.threadId || message.showInChannel);
  const last = visible.reduce<StoredMessage | null>((latest, message) => (!latest || message.sentAt > latest.sentAt ? message : latest), null);
  const unreadMessages = visible.filter((message) => message.sentAt > room.lastReadAt && message.sender !== "maya");
  const peers = room.kind === "direct" ? room.members.filter((name) => name !== viewer.username) : [];
  const peerPeople = peers.map((name) => people[name as PersonKey]).filter(Boolean);
  const peerBot = room.kind === "direct" ? (peers.map((name) => slice.agentBots?.[name]).find(Boolean) ?? null) : null;
  const unreadThreadIds = Object.entries(slice.threads)
    .filter(([threadId, state]) => {
      if (!state.following) return false;
      return inRoom.some((message) => message.threadId === threadId && message.sentAt > state.readAt && message.sender !== "maya");
    })
    .map(([threadId]) => threadId);
  return {
    actorRoles: room.kind === "channel" || room.kind === "group" || room.kind === "private" ? ["owner"] : [],
    aiAssistant: room.kind === "ai" ? { avatarUrl: "", id: ASSISTANT_SENDER.id, name: ASSISTANT_SENDER.name, username: ASSISTANT_SENDER.username } : null,
    aiConversation:
      room.kind === "ai" && room.aiConversation
        ? { ...room.aiConversation, lastMessageAt: last?.sentAt ?? null, roomId: room.id }
        : null,
    description: room.description,
    displayName: room.kind === "ai" && room.aiConversation ? room.aiConversation.title : room.displayName,
    groupName: room.kind === "group" ? room.displayName : "",
    id: room.id,
    kind: room.kind,
    lastMessageAt: last?.sentAt ?? null,
    lastMessageText: last ? last.text : null,
    mentions: unreadMessages.filter(isMention).length,
    name: room.name,
    notificationPreference: DEFAULT_NOTIFICATIONS(room.notificationLevel),
    peerHasAvatar: false,
    peerUserIds: peerBot ? [peerBot.rcUserId] : peerPeople.map((person) => person.chatId),
    peerUsernames: peerBot ? [peerBot.username] : peerPeople.map((person) => person.username),
    presence: peerBot ? "online" : room.kind === "direct" && peerPeople[0] ? presenceOf(peerPeople[0].key) : null,
    priority: { favorited: room.favorited, markedUnread: room.markedUnread, pinned: room.pinned },
    topic: room.topic,
    unread: room.markedUnread ? Math.max(1, unreadMessages.length) : unreadMessages.length,
    unreadThreadIds,
  };
}

/** Who looks online. Fixed per person so the sidebar does not flicker. */
export function presenceOf(key: PersonKey) {
  if (key === "maya") return messaging().status.status;
  const away: PersonKey[] = ["daniel", "jordan"];
  const busy: PersonKey[] = ["lena"];
  return away.includes(key) ? "away" : busy.includes(key) ? "busy" : "online";
}

/* ------------------------------------------------------------- queries */

export function findRoom(roomId: string) {
  return messaging().rooms.find((room) => room.id === roomId) ?? null;
}

export function findMessage(messageId: string) {
  return messaging().messages.find((message) => message.id === messageId) ?? null;
}

export function listMessages(roomId: string): MessagingMessageDto[] {
  const slice = messaging();
  return slice.messages
    .filter((message) => message.roomId === roomId)
    .sort((left, right) => left.sentAt.localeCompare(right.sentAt))
    .map((message) => messageDto(message, slice));
}

/* -------------------------------------------------------------- writes */

/** Sends an SSE "message" event to everyone watching the room. */
export function emitRoomEvent(roomId: string, event: unknown) {
  bus.emit(`room:${roomId}`, event);
}

export function emitTyping(roomId: string, sender: SenderKey, typing: boolean) {
  const dto = senderDto(sender);
  emitRoomEvent(roomId, { roomId, type: typing ? "typing.started" : "typing.stopped", user: { name: dto.name, username: dto.username } });
}

export function postMessage(
  roomId: string,
  input: {
    ai?: StoredMessage["ai"];
    files?: StoredFile[];
    senderKey: SenderKey;
    showInChannel?: boolean;
    system?: MessagingSystemEventDto | null;
    text: string;
    threadId?: string | null;
  },
): MessagingMessageDto {
  const slice = messaging();
  const message: StoredMessage = {
    ai: input.ai,
    editedAt: null,
    files: input.files ?? [],
    id: newId("msg"),
    pinned: false,
    reactions: {},
    roomId,
    sender: input.senderKey,
    sentAt: new Date().toISOString(),
    showInChannel: input.threadId ? Boolean(input.showInChannel) : true,
    starred: false,
    system: input.system ?? null,
    text: input.text,
    threadId: input.threadId ?? null,
  };
  slice.messages.push(message);
  const room = findRoom(roomId);
  if (room && input.senderKey === "maya") room.lastReadAt = message.sentAt;
  if (room?.hidden && input.senderKey !== "maya") room.hidden = false;
  if (message.threadId && input.senderKey === "maya") {
    slice.threads[message.threadId] = { following: true, readAt: message.sentAt };
  }
  db.commit();
  const dto = messageDto(message, slice);
  emitRoomEvent(roomId, { message: dto, type: "message.created" });
  // A new reply changes the parent's reply count.
  if (message.threadId) {
    const parent = findMessage(message.threadId);
    if (parent) emitRoomEvent(roomId, { message: messageDto(parent, slice), type: "message.updated" });
  }
  bus.emit("messaging:changed");
  return dto;
}

export function updateMessageText(roomId: string, messageId: string, text: string, options: { ai?: StoredMessage["ai"]; edited?: boolean } = {}) {
  const message = findMessage(messageId);
  if (!message || message.roomId !== roomId) return null;
  message.text = text;
  if (options.ai !== undefined) message.ai = options.ai;
  if (options.edited) message.editedAt = new Date().toISOString();
  db.commit();
  const dto = messageDto(message);
  emitRoomEvent(roomId, { message: dto, type: "message.updated" });
  return dto;
}

/** Re-sends the current state of a message (after a reaction, pin or star). */
export function touchMessage(message: StoredMessage) {
  db.commit();
  const dto = messageDto(message);
  emitRoomEvent(message.roomId, { message: dto, type: "message.updated" });
  return dto;
}

export function deleteMessage(roomId: string, messageId: string) {
  const slice = messaging();
  const index = slice.messages.findIndex((message) => message.id === messageId && message.roomId === roomId);
  if (index < 0) return false;
  const [removed] = slice.messages.splice(index, 1);
  // Replies of a deleted parent go with it, like Rocket.Chat.
  slice.messages = slice.messages.filter((message) => message.threadId !== removed.id);
  db.commit();
  emitRoomEvent(roomId, { deletedAt: new Date().toISOString(), messageId, roomId, type: "message.deleted" });
  return true;
}

/** The chat group of a meeting (the in-call chat and the meeting's channel in Chat are the same room). */
export function ensureMeetingRoom(meetingId: string, title: string, memberKeys: PersonKey[], slug = meetingId) {
  const slice = messaging();
  const id = meetingRoomId(meetingId);
  let room = slice.rooms.find((entry) => entry.id === id);
  if (!room) {
    const now = new Date().toISOString();
    room = {
      createdAt: now,
      description: "",
      displayName: title,
      favorited: false,
      id,
      kind: "private",
      lastReadAt: now,
      markedUnread: false,
      meetingId,
      members: [...new Set(["maya", ...memberKeys])].map((key) => people[key as PersonKey]?.username ?? key),
      name: `meeting-${slug}`,
      notificationLevel: "all",
      pinned: false,
      topic: "",
    };
    slice.rooms.push(room);
    db.commit();
  }
  return room;
}

/** Posts the call card: a "Join video call" link that the chat renders as a live or ended call. */
export function postCallCard(roomId: string, { mode = "video", senderKey = "maya", slug }: { mode?: "audio" | "video"; senderKey?: SenderKey; slug: string }) {
  return postMessage(roomId, { senderKey, text: `[Join ${mode} call](/m/${slug}${mode === "audio" ? "?audio=1" : ""})` });
}

/** Kept for the name in the brief: a call card is the only "system card" chat has. */
export const postSystemCard = postCallCard;
