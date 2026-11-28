"use client";

import { ChatSpaceScope } from "@/components/spaces/entry-points";
import {
  AgentAvatar,
  AppBadge,
  Avatar,
  BrandIcon,
  Button,
  ChatComposer,
  ChatDivider,
  ChatSendButton,
  ChatMessageRow,
  ChatNavAvatar,
  AppShellMenuButton,
  ChatNavEmpty,
  ChatNavIconButton,
  ChatNavItem,
  ChatReactionPill,
  ChatSystemRow,
  ChatToolbar,
  ChatToolbarButton,
  ChatUploadChip,
  DropdownMenu,
  FileTypeIcon,
  cn,
  toast,
} from "@openmeet/ui";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArrowLeft,
  LayoutGrid,
  AtSign,
  Bold,
  ChevronDown,
  Code,
  History,
  Italic,
  Link2,
  Lock,
  Mic,
  Paperclip,
  Type,
  MessageSquareText,
  MoreVertical,
  PanelRight,
  Smile,
  SmilePlus,
  SquarePen,
  Strikethrough,
  Bell,
  BellOff,
  Bookmark,
  Check,
  Compass,
  Ellipsis,
  ExternalLink,
  Forward,
  Files,
  Hash,
  List,
  LoaderCircle,
  LogOut,
  MessageCircle,
  Pencil,
  Phone,
  Pin,
  Sparkles,
  Plus,
  Search,
  Settings,
  Trash2,
  UserPlus,
  Users,
  Video,
  X,
} from "lucide-react";

import {
  AI_THREADS_COPY_AR,
  AI_THREADS_COPY_EN,
  AiThreadsDialog,
} from "@/components/messaging/ai-threads-dialog";
import {
  CHAT_SIDEBAR_COPY_AR,
  CHAT_SIDEBAR_COPY_EN,
  ChatSidebar,
  aiThreadActivity,
} from "@/components/messaging/chat-sidebar";
import { EMOJI_PICKER_EMOJIS, EmojiPicker } from "@/components/messaging/emoji-picker";
import {
  FilePreviewProvider,
  type FilePreviewSource,
  type PreviewFile,
} from "@/components/messaging/file-preview/file-preview-provider";
import { AiLanding } from "@/components/messaging/ai-landing";
import {
  AiDraftCard,
  AiProposalCard,
  type AiDraftCardDto,
  type AiProposalCardDto,
  type AiTurnCardsCopy,
} from "@/components/messaging/ai-turn-cards";

import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  ChatAiActions,
  type ChatAiActionLabels,
} from "@/components/messaging/chat-ai-actions";
import {
  CallOverlay,
  type ActiveCallState,
} from "@/components/messaging/call-overlay";
import { ConversationInfoPanel } from "@/components/messaging/conversation-info-panel";
import {
  AddPeopleDialog,
  CreateChannelDialog,
} from "@/components/messaging/create-conversation-dialog";
import { InRoomSearch } from "@/components/messaging/in-room-search";
import { MediaGalleryDialog } from "@/components/messaging/media-gallery-dialog";
import { MessageActionsMenu } from "@/components/messaging/message-actions-menu";
import {
  RoomPriorityControls,
} from "@/components/messaging/room-priority-controls";
import {
  splitVoiceMessage,
  VoiceMessagePlayer,
  VoiceRecorder,
} from "@/components/messaging/voice-message";
import { DictationButton } from "@/components/voice/dictation-button";
import { VoiceModeButton } from "@/components/voice/voice-mode-button";
import { VoiceSessionPanel } from "@/components/voice/voice-session-panel";
import {
  MessagingMessageContent,
  messagePreviewFiles,
} from "@/components/messaging-message-content";
import { ProfileAvatar } from "@/components/profile-avatar";
import { useAgentBots } from "@/components/agents/use-agent-bots";
import { acquireRoomStream, messagingClientCache } from "@/components/messaging/workspace-cache";
import type {
  MessagingConversationListCollectionDto,
  MessagingConversationListDto,
  MessagingDirectoryPersonDto,
  MessagingMentionHistoryEntryDto,
  MessagingMentionHistoryListDto,
  MessagingMentionListDto,
  MessagingMentionSuggestionDto,
  MessagingNotificationLevel,
  MessagingMessageDto,
  MessagingMessagePageDto,
  MessagingMessageWindowDto,
  MessagingPublicChannelDto,
  MessagingPublicChannelListDto,
  MessagingRoomDto,
  MessagingRoomEventDto,
  MessagingRoomListDto,
  MessagingRoomMemberDto,
  MessagingRoomPriorityDto,
  MessagingSearchResultDto,
  MessagingThreadPageDto,
  MessagingUserProfileDto,
} from "@/lib/messaging/contracts";
import { ProfilePanel, type ProfilePanelLabels } from "@/components/messaging/profile-panel";
import {
  SystemMessageSentence,
  systemEventIcon,
  systemRunAt,
  type SystemPerson,
} from "@/components/messaging/system-message";
import { ProfileSheet } from "@/components/profile/profile-sheet";
import { useConfirmDialog } from "@/components/confirm-dialog";
import {
  MarkdownComposerInput,
  type ComposerChangeEvent,
  type ComposerInputHandle,
} from "@/components/messaging/markdown-composer-input";
import { NewMessageView, type NewMessageViewLabels } from "@/components/messaging/new-message-view";
import { agentsApi } from "@/components/agents/agents-api";
import { absolutePortalUrl, copyText } from "@/lib/clipboard";
import {
  formatMessagingFileSize,
  MESSAGING_MAX_UPLOAD_BYTES,
  MESSAGING_UPLOAD_ACCEPT,
} from "@/lib/messaging/files";
import {
  activeMessagingMention,
  displayMessagingMentions,
  insertMessagingMention,
  serializeMessagingMentions,
  type ActiveMessagingMention,
} from "@/lib/messaging/mentions";
import {
  MeetingAgentStopButton,
  MeetingAgentSuggestionMenu,
  meetingAgentNotice,
  useMeetingAgentRuns,
} from "@/components/meeting-agent/meeting-agent-ui";
import type { MeetingAgentAskResult } from "@/lib/meeting-agent/contracts";
import {
  MEETING_AGENT_DISPLAY_NAME,
  MEETING_AGENT_USERNAME,
  meetingAgentSuggestionAt,
} from "@/lib/meeting-agent/trigger";
import { messagePermalinkPath, messagingPath } from "@/lib/messaging/permalink";
import { displayLocale } from "@/lib/display-locale";

// Other rooms have no realtime stream, so unread counts come from this poll.
const ROOM_REFRESH_INTERVAL_MS = 15_000;
/** "Summarize chat" is offered only when the room was opened with this many unread. */
const SUMMARY_BACKLOG_MESSAGES = 15;
const TYPING_REFRESH_MS = 2_500;
const TYPING_IDLE_MS = 3_000;
const TYPING_REMOTE_EXPIRY_MS = 5_000;
const COMMON_REACTIONS = [
  { emoji: "👍", name: "thumbsup" },
  { emoji: "❤️", name: "heart" },
  { emoji: "😂", name: "joy" },
  { emoji: "🎉", name: "tada" },
  { emoji: "👀", name: "eyes" },
  { emoji: "🤔", name: "thinking" },
] as const;

/**
 * Rocket.Chat's room notification preference has no expiry field, so a timed
 * mute is the real `level: "nothing"` write plus a locally remembered deadline.
 * The deadline is persisted so a reload re-arms it instead of leaving the room
 * silently muted forever, and"until I turn it back on" simply stores nothing.
 */
const GROUP_WINDOW_MS = 5 * 60_000;
const QUICK_REACTIONS = [
  { character: "👍", shortname: "thumbsup" },
  { character: "❤️", shortname: "heart" },
  { character: "😂", shortname: "joy" },
] as const;
const MAX_PENDING_UPLOADS = 10;
// Some systems report no type for text files, so the picker also filters by extension.
const MESSAGING_UPLOAD_ACCEPT_WITH_EXTENSIONS = `${MESSAGING_UPLOAD_ACCEPT},.md,.markdown,.json,.csv,.txt,.log,.wav`;

type ComposerFormat = "bold" | "code" | "italic" | "link" | "list" | "strike";

interface PendingUpload {
  error?: string;
  file: File;
  id: string;
  /** Object URL for an image thumbnail in the upload chip. */
  previewUrl: string | null;
  surface: "thread" | "timeline";
}

/** Labels added with the Slack-style layout. */
const UI_EN = {
  addReaction: "Add reaction",
  aiBadge: "AI",
  aiTopic: "Your assistant across OpenMeet",
  appBadge: "App",
  agentTopic: "Agent",
  browseAgents: "Browse agents",
  askAi: "Ask OpenMeet AI anything",
  bold: "Bold",
  chatTitle: "Chat",
  code: "Code",
  emoji: "Emoji",
  favoritesOnly: "Favorites only",
  italic: "Italic",
  link: "Link",
  linkText: "link text",
  list: "Bulleted list",
  members: "members",
  mention: "Mention someone",
  messages: "Messages",
  newMessages: "New",
  removeFile: "Remove file",
  replyInThread: "Reply in thread",
  searchPlaceholder: "Search",
  chatListOptions: "Chat options",
  someone: "Someone",
  strike: "Strikethrough",
  unreadOnly: "Unread only",
  viewThread: "View thread",
};

const UI_AR: typeof UI_EN = {
  addReaction: "إضافة تفاعل",
  aiBadge: "AI",
  aiTopic: "مساعدك في OpenMeet",
  appBadge: "تطبيق",
  agentTopic: "وكيل",
  browseAgents: "تصفح الوكلاء",
  askAi: "اسأل OpenMeet AI عن أي شيء",
  bold: "غامق",
  chatTitle: "الدردشة",
  code: "رمز برمجي",
  emoji: "رموز تعبيرية",
  favoritesOnly: "المفضلة فقط",
  italic: "مائل",
  link: "رابط",
  linkText: "نص الرابط",
  list: "قائمة نقطية",
  members: "أعضاء",
  mention: "الإشارة إلى شخص",
  messages: "الرسائل",
  newMessages: "جديد",
  removeFile: "إزالة الملف",
  replyInThread: "الرد في سلسلة",
  searchPlaceholder: "بحث",
  chatListOptions: "خيارات الدردشة",
  someone: "شخص ما",
  strike: "يتوسطه خط",
  unreadOnly: "غير المقروءة فقط",
  viewThread: "عرض السلسلة",
};

const MUTE_DEADLINE_STORAGE_KEY = "openmeet.messaging.mute-until";
const MUTE_SWEEP_INTERVAL_MS = 30_000;
const MUTE_DURATIONS = [
  { hours: 1, id: "1h" },
  { hours: 8, id: "8h" },
  { hours: 24 * 7, id: "1w" },
  { hours: null, id: "indefinite" },
] as const;

function readMuteDeadlines(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(MUTE_DEADLINE_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const entries = Object.entries(parsed as Record<string, unknown>).filter(
      (entry): entry is [string, number] =>
        typeof entry[1] === "number" && Number.isFinite(entry[1]),
    );
    return Object.fromEntries(entries);
  } catch {
    return {};
  }
}

function writeMuteDeadlines(value: Record<string, number>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MUTE_DEADLINE_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode, quota). The mute itself is
    // already persisted server-side; only the auto-unmute is lost.
  }
}

function clearMuteDeadline(roomId: string) {
  const deadlines = readMuteDeadlines();
  delete deadlines[roomId];
  writeMuteDeadlines(deadlines);
}

/** `hours === null` records no deadline: muted until turned back on. */
function storeMuteDeadline(roomId: string, hours: number | null) {
  if (hours === null) {
    clearMuteDeadline(roomId);
    return;
  }
  const deadlines = readMuteDeadlines();
  deadlines[roomId] = Date.now() + hours * 3_600_000;
  writeMuteDeadlines(deadlines);
}

const PROFILE_LABELS: Record<"ar" | "en", ProfilePanelLabels & { viewProfile: string }> = {
  ar: {
    call: "اتصال",
    close: "إغلاق الملف الشخصي",
    contact: "معلومات التواصل",
    editProfile: "تعديل الملف الشخصي",
    email: "البريد الإلكتروني",
    heading: "الملف الشخصي",
    loadFailed: "تعذر تحميل الملف الشخصي.",
    localTime: "{time} بالتوقيت المحلي",
    message: "رسالة",
    viewProfile: "عرض الملف الشخصي",
  },
  en: {
    call: "Call",
    close: "Close profile",
    contact: "Contact information",
    editProfile: "Edit profile",
    email: "Email address",
    heading: "Profile",
    loadFailed: "Could not load this profile.",
    localTime: "{time} local time",
    message: "Message",
    viewProfile: "View profile",
  },
};

const NEW_MESSAGE_LABELS: Record<"ar" | "en", NewMessageViewLabels> = {
  ar: {
    agentBadge: "تطبيق",
    back: "العودة إلى المحادثات",
    channel: "قناة",
    emptyHint: "اختر أشخاصًا أو قناة أو وكيلًا. رسالتك الأولى تبدأ المحادثة.",
    noMatches: "لا توجد نتائج",
    placeholder: "ابدأ رسالة جديدة",
    removeRecipient: "إزالة",
    send: "إرسال",
    title: "رسالة جديدة",
    to: "إلى:",
    toPlaceholder: "اسم، أو #قناة، أو وكيل",
  },
  en: {
    agentBadge: "App",
    back: "Back to conversations",
    channel: "Channel",
    emptyHint: "Pick people, a channel or an agent. Your first message starts the conversation.",
    noMatches: "No matches",
    placeholder: "Start a new message",
    removeRecipient: "Remove",
    send: "Send",
    title: "New message",
    to: "To:",
    toPlaceholder: "Name, #channel or agent",
  },
};

const PRESENCE_BADGE = {
  away: { color: "warning", en: "Away", ar: "بالخارج" },
  busy: { color: "destructive", en: "In a meeting", ar: "في اجتماع" },
  offline: { color: "secondary", en: "Offline", ar: "غير متصل" },
  online: { color: "success", en: "Active now", ar: "متصل الآن" },
} as const;

type MuteDurationLabels = Record<
  (typeof MUTE_DURATIONS)[number]["id"] | "menu",
  string
>;

type ConversationFilter = "all" | "unread" | "favorites";

interface MessagingWorkspaceProps {
  access: {
    available: boolean;
    reason: "configuration_missing" | "full_session_required" | "identity_required" | "membership_required" | null;
  };
  initialMessageId: string | null;
  /**
   * Text to seed the composer with, carried from Home's OpenMeet AI prompt bar
   * alongside the `room` it just created.
   */
  initialPrompt?: string | null;
  initialRoomId: string | null;
  isArabic: boolean;
  /** Signed-in user; keys the in-memory cache that makes coming back to Chat instant. */
  viewerId: string;
}

interface ApiEnvelope<T> {
  data?: T;
  error?: string;
  message?: string;
  ok: boolean;
}

interface EditingMessageState {
  id: string;
  surface: "thread" | "timeline";
}

interface UploadState {
  fileName: string;
  percent: number;
  surface: "thread" | "timeline";
}

interface ComposerMentionState extends ActiveMessagingMention {
  activeIndex: number;
  loading: boolean;
  suggestions: MessagingMentionSuggestionDto[];
  surface: UploadState["surface"];
}

interface TypingUserState {
  name: string;
  username: string;
}

interface ConversationActionConfirmation {
  action: "clear" | "remove";
  room: MessagingRoomDto;
}

class MessagingUploadRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "MessagingUploadRequestError";
    this.status = status;
  }
}

const EN = {
  addMembers: "Add members",
  addToFavorites: "Add to favorites",
  addToList: "Add to list",
  addSelected: "Add selected",
  aiChat: "OpenMeet AI",
  aiNewChat: "New OpenMeet AI chat",
  aiCardConfirm: "Confirm",
  aiCardDiscard: "Discard",
  aiCardDraftLabel: "Draft",
  aiCardDraftSuperseded: "This draft has since been revised (now version {version}).",
  aiCardEmailSendsAs: "Sends from OpenMeet with your address as Reply-To.",
  aiCardExpired: "This expired. Ask OpenMeet AI to prepare it again.",
  aiCardFailed: "Could not be completed",
  aiCardNothingSentYet: "Nothing has happened yet. Confirm to go ahead.",
  aiCardDiscarded: "Discarded.",
  aiCardExecuted: "Done.",
  aiCardRecipients: "To",
  aiCardWhen: "When",
  aiCardWorking: "Working…",
  aiRenameChat: "Rename chat",
  aiRenameChatPrompt: "Name this chat",
  aiArchiveChat: "Archive chat",
  aiArchiveChatConfirm: "Archive this chat? Its history stays searchable by OpenMeet AI.",
  aiLastChat: "Keep at least one OpenMeet AI chat.",
  aiHistory: "Chat history",
  aiHistoryEmpty: "No chats yet",
  aiHistoryNoMessages: "No messages yet",
  aiLandingHeading: "What can I help with?",
  aiLandingSubline:
    "Type anything to manage your meetings, notes and schedule",
  aiLandingToday: "What's on today?",
  aiLandingPrep: "Prep for my next meeting",
  aiLandingFollowUp: "Draft a follow-up",
  aiLandingFindTime: "Find a time this week",
  aiLandingMissed: "What did I miss?",
  allConversations: "All conversations",
  allMessages: "All messages",
  chatsSection: "Chats",
  attachFile: "Attach a file",
  alsoSendToChannel: "Also send to channel",
  alsoSendToConversation: "Also send to conversation",
  agentRemoved: "This agent was removed. It no longer reads or answers messages.",
  agentTurnedOff: "This agent is turned off. It does not answer until its creator turns it back on.",
  accessConfiguration: "Team messaging is not configured in this environment yet.",
  accessIdentity: "Sign in with a verified account to use team messaging.",
  accessMembership: "An active organization membership is required for team messaging.",
  accessTitle: "Chat is unavailable",
  cancel: "Cancel",
  cancelReply: "Cancel reply",
  browseChannels: "Browse channels",
  busy: "Busy",
  channelName: "Channel name",
  channels: "Channels",
  clearConversation: "Clear conversation",
  clearConversationConfirm: "Clear every message in this conversation? This permanently removes the messages for everyone in the conversation.",
  cantOpenMessageDetail: "It may have been deleted, or you may no longer have access to this conversation.",
  cantOpenMessageTitle: "Can’t open this message",
  cantOpenThread: "This thread may have been deleted, or you may no longer have access to it.",
  copyLink: "Copy link",
  copyLinkFailed: "Couldn’t copy the message link.",
  commentOptional: "Comment (optional)",
  closeThread: "Close thread",
  conversationActions: "Conversation actions",
  conversationDetails: "Conversation details",
  conversationLists: "Conversation lists",
  create: "Create channel",
  createChannel: "Create channel",
  createGroup: "Create group",
  createHint: "Use letters, numbers, dots, dashes, or underscores.",
  copyText: "Copy text",
  copyTextFailed: "Couldn’t copy the message text.",
  copyTextSuccess: "Message text copied",
  createList: "Create list",
  deleteChat: "Delete chat",
  deleteChatConfirm: "Delete this chat from your list? This only removes it from your list. The other participant’s copy and messages remain.",
  deleteMessage: "Delete message",
  deleteMessageConfirm: "This can’t be undone.",
  deleteMessageTitle: "Delete this message?",
  directMessages: "Direct messages",
  description: "Description",
  dropFile: "Drop to upload",
  editMessage: "Edit message",
  editMessageLabel: "Edit message text",
  edited: "edited",
  emptyConversation: "No messages yet. Start the conversation.",
  introBeginning: "This is the very beginning of {name}.",
  introDirect: "This is the very beginning of your conversation with {name}.",
  introAddPeople: "Add people",
  introEditDescription: "Edit description",
  introAddDescription: "Add a description",
  followThread: "Follow thread",
  followingThread: "Following",
  forward: "Forward",
  sharedFiles: "Shared files",
  forwarded: "Message forwarded",
  forwardMessage: "Forward message",
  forwardTo: "Forward to",
  forwarding: "Forwarding…",
  join: "Join",
  joining: "Joining…",
  leaveChannel: "Leave channel",
  leaveChannelConfirm: "Leave this channel? You can rejoin public channels later.",
  leaveGroup: "Leave group",
  leaveGroupConfirm: "Leave this group? You may need an invitation to join it again.",
  leaveRoom: "Leave channel",
  leaveRoomConfirm: "Leave this channel? You can rejoin public channels later.",
  leaving: "Leaving…",
  loadEarlier: "Load earlier messages",
  loadMoreReplies: "Load more replies",
  loading: "Loading messages…",
  messagesSlow: "Messages are taking too long to load. Open the conversation again to retry.",
  listName: "List name",
  manuallyMarkedUnread: "Manually marked unread",
  markRead: "Mark as read",
  markUnread: "Mark as unread",
  groupDirect: "Group direct message",
  groupName: "Group name",
  mention: "Mentioned you",
  mentions: "Mentions",
  messageActions: "Message actions",
  messageLinkCopied: "Message link copied",
  members: "members",
  memberList: "Members",
  mentionsOnly: "Mentions only",
  moderator: "Moderator",
  moreReactions: "More reactions",
  muted: "Muted",
  muteRoom: "Mute room",
  newChannel: "New channel",
  newGroup: "New group",
  newMessage: "New message",
  newReplies: "new replies",
  noDirectory: "No colleagues matched your search.",
  noConversationLists: "No conversation lists yet. Create one from the conversation lists menu.",
  noListConversations: "No conversations are in this list yet.",
  noMembers: "No members are available.",
  noMentions: "No mentions yet.",
  noPublicChannels: "No public channels matched your search.",
  noPinnedMessages: "No pinned messages in this conversation.",
  noRooms: "No channels or direct messages yet.",
  noSavedMessages: "No saved messages yet.",
  noSearchResults: "No accessible messages matched your search.",
  noThreadReplies: "No replies yet. Start the thread.",
  notifications: "Notifications",
  owner: "Owner",
  parentMessage: "Parent message",
  people: "People",
  presenceStatus: "Presence status",
  pin: "Pin",
  pinConversation: "Pin conversation",
  pinned: "Pinned",
  pinnedMessages: "Pinned messages",
  quote: "Quote",
  react: "React",
  reactedBy: "Reacted by",
  removeReaction: "Remove reaction",
  removeFromFavorites: "Remove from favorites",
  removeFromList: "Remove from list",
  removePerson: "Remove person",
  renameList: "Rename list",
  roomSettings: "Room settings",
  roomSettingsUpdated: "Room settings updated",
  reply: "Reply in thread",
  replyingTo: "Replying to",
  refineDraft: "Refine draft",
  refining: "Refining…",
  generatedRefinement: "Generated refinement",
  acceptRefinement: "Accept refinement",
  undoRefinement: "Undo refinement",
  draftChangedRefineAgain: "The draft changed. Refine the newer version again.",
  summarizeChat: "Summarize chat",
  summarizing: "Summarizing…",
  summaryRange: "Summary of {count} messages from {first} to {last}.",
  translate: "Translate",
  translating: "Translating…",
  translation: "Translation",
  dismissAiResult: "Dismiss AI result",
  aiUnavailableRetry: "The AI action is unavailable right now. Try again.",
  aiThinking: "OpenMeet AI is thinking…",
  searchMessages: "Search messages",
  searchChannels: "Search public channels",
  searchPeople: "Search colleagues",
  selectColleagues: "Select up to 20 colleagues",
  selectedPeople: "Selected people",
  saveEdit: "Save edit",
  saveSettings: "Save settings",
  saveMessage: "Save",
  saveStatus: "Save status",
  saved: "Saved",
  savedMessages: "Saved messages",
  selectRoom: "Choose a conversation",
  settingsPermission: "Only room owners and moderators can edit channel details.",
  showingList: "Showing: {name}",
  send: "Send message",
  sendReply: "Send reply",
  startDirect: "Start direct message",
  startAudioCall: "Start audio call",
  startConversation: "Start conversation",
  startVideoCall: "Start video call",
  statusAway: "Away",
  statusOffline: "Offline",
  statusOnline: "Online",
  statusText: "Status message (optional)",
  statusUpdated: "Status updated",
  threadReplies: "thread replies",
  threadReply: "thread reply",
  threadTitle: "Thread",
  topic: "Topic",
  threadLoading: "Loading thread…",
  typeMessage: "Write a message",
  typingMany: "{names} are typing…",
  typingOne: "{name} is typing…",
  typingTwo: "{first} and {second} are typing…",
  unread: "unread",
  you: "You",
  unfollowThread: "Unfollow thread",
  unpin: "Unpin",
  unpinConversation: "Unpin conversation",
  unmuteRoom: "Unmute room",
  unsave: "Unsave",
  uploadFailed: "The file could not be uploaded. Try again.",
  aiThreadArchived: "Archived “{title}”",
  uploading: "Uploading",
  uploadRateLimited: "Too many uploads. Wait a moment and try again.",
  uploadTooLarge: "Files must be 25 MB or smaller.",
  uploadUnsupported: "That file type is not supported.",
  viewMessage: "View message",
  writeReply: "Write a reply",
} as const;

const AR: Record<keyof typeof EN, string> = {
  addMembers: "إضافة أعضاء",
  addToFavorites: "إضافة إلى المفضلة",
  addToList: "إضافة إلى قائمة",
  addSelected: "إضافة المحددين",
  aiChat: "ذكاء OpenMeet الاصطناعي",
  aiNewChat: "محادثة جديدة مع ذكاء OpenMeet",
  aiCardConfirm: "تأكيد",
  aiCardDiscard: "تجاهل",
  aiCardDraftLabel: "مسودة",
  aiCardDraftSuperseded: "تم تعديل هذه المسودة لاحقاً (الإصدار {version} الآن).",
  aiCardEmailSendsAs: "يُرسل من OpenMeet مع عنوانك للرد.",
  aiCardExpired: "انتهت صلاحية هذا. اطلب من ذكاء OpenMeet إعداده مجدداً.",
  aiCardFailed: "تعذّر الإكمال",
  aiCardNothingSentYet: "لم يحدث شيء بعد. أكّد للمتابعة.",
  aiCardDiscarded: "تم التجاهل.",
  aiCardExecuted: "تم.",
  aiCardRecipients: "إلى",
  aiCardWhen: "الموعد",
  aiCardWorking: "جارٍ التنفيذ…",
  aiRenameChat: "إعادة تسمية المحادثة",
  aiRenameChatPrompt: "اسم هذه المحادثة",
  aiArchiveChat: "أرشفة المحادثة",
  aiArchiveChatConfirm: "أرشفة هذه المحادثة؟ سيبقى سجلها متاحاً لذكاء OpenMeet.",
  aiLastChat: "احتفظ بمحادثة واحدة على الأقل مع ذكاء OpenMeet.",
  aiHistory: "سجل المحادثات",
  aiHistoryEmpty: "لا توجد محادثات بعد",
  aiHistoryNoMessages: "لا توجد رسائل بعد",
  aiLandingHeading: "كيف يمكنني مساعدتك؟",
  aiLandingSubline: "اكتب أي شيء لإدارة اجتماعاتك وملاحظاتك وجدولك",
  aiLandingToday: "ما جدول اليوم؟",
  aiLandingPrep: "جهّزني لاجتماعي القادم",
  aiLandingFollowUp: "اكتب مسودة متابعة",
  aiLandingFindTime: "ابحث عن وقت مناسب هذا الأسبوع",
  aiLandingMissed: "ماذا فاتني؟",
  allConversations: "كل المحادثات",
  allMessages: "كل الرسائل",
  chatsSection: "المحادثات",
  attachFile: "إرفاق ملف",
  alsoSendToChannel: "إرسال إلى القناة أيضاً",
  alsoSendToConversation: "إرسال إلى المحادثة أيضاً",
  agentRemoved: "تمت إزالة هذا الوكيل. لم يعد يقرأ الرسائل أو يرد عليها.",
  agentTurnedOff: "هذا الوكيل متوقف. لن يرد حتى يعيد منشئه تشغيله.",
  accessConfiguration: "لم يتم إعداد رسائل الفريق في هذه البيئة بعد.",
  accessIdentity: "سجّل الدخول بحساب موثق لاستخدام رسائل الفريق.",
  accessMembership: "تتطلب رسائل الفريق عضوية فعّالة في المؤسسة.",
  accessTitle: "الدردشة غير متاحة",
  cancel: "إلغاء",
  cancelReply: "إلغاء الرد",
  browseChannels: "استعراض القنوات",
  busy: "مشغول",
  channelName: "اسم القناة",
  channels: "القنوات",
  clearConversation: "مسح المحادثة",
  clearConversationConfirm: "هل تريد مسح كل رسائل هذه المحادثة؟ سيؤدي ذلك إلى إزالة الرسائل نهائياً لدى جميع المشاركين في المحادثة.",
  cantOpenMessageDetail: "ربما حُذفت الرسالة، أو لم يعد لديك حق الوصول إلى هذه المحادثة.",
  cantOpenMessageTitle: "تعذّر فتح هذه الرسالة",
  cantOpenThread: "ربما حُذفت السلسلة، أو لم يعد لديك حق الوصول إليها.",
  copyLink: "نسخ الرابط",
  copyLinkFailed: "تعذّر نسخ رابط الرسالة.",
  commentOptional: "تعليق (اختياري)",
  closeThread: "إغلاق السلسلة",
  conversationActions: "إجراءات المحادثة",
  conversationDetails: "تفاصيل المحادثة",
  conversationLists: "قوائم المحادثات",
  create: "إنشاء قناة",
  createChannel: "إنشاء قناة",
  createGroup: "إنشاء مجموعة",
  createHint: "استخدم الحروف أو الأرقام أو النقاط أو الشرطات أو الشرطات السفلية.",
  copyText: "نسخ النص",
  copyTextFailed: "تعذّر نسخ نص الرسالة.",
  copyTextSuccess: "تم نسخ نص الرسالة",
  createList: "إنشاء قائمة",
  deleteChat: "حذف الدردشة",
  deleteChatConfirm: "هل تريد حذف هذه الدردشة من قائمتك؟ سيؤدي ذلك إلى إزالتها من قائمتك فقط، وستبقى الرسائل ونسخة الطرف الآخر كما هي.",
  deleteMessage: "حذف الرسالة",
  deleteMessageConfirm: "لا يمكن التراجع عن ذلك.",
  deleteMessageTitle: "هل تريد حذف هذه الرسالة؟",
  directMessages: "الرسائل المباشرة",
  description: "الوصف",
  dropFile: "أفلت الملف للرفع",
  editMessage: "تعديل الرسالة",
  editMessageLabel: "تعديل نص الرسالة",
  edited: "معدّلة",
  emptyConversation: "لا توجد رسائل بعد. ابدأ المحادثة.",
  introBeginning: "هذه بداية {name}.",
  introDirect: "هذه بداية محادثتك مع {name}.",
  introAddPeople: "إضافة أشخاص",
  introEditDescription: "تعديل الوصف",
  introAddDescription: "إضافة وصف",
  followThread: "متابعة السلسلة",
  followingThread: "تتم المتابعة",
  forward: "إعادة توجيه",
  sharedFiles: "الملفات المشتركة",
  forwarded: "تمت إعادة توجيه الرسالة",
  forwardMessage: "إعادة توجيه الرسالة",
  forwardTo: "إعادة التوجيه إلى",
  forwarding: "جارٍ إعادة التوجيه…",
  join: "انضمام",
  joining: "جارٍ الانضمام…",
  leaveChannel: "مغادرة القناة",
  leaveChannelConfirm: "هل تريد مغادرة هذه القناة؟ يمكنك الانضمام مجدداً إلى القنوات العامة لاحقاً.",
  leaveGroup: "مغادرة المجموعة",
  leaveGroupConfirm: "هل تريد مغادرة هذه المجموعة؟ قد تحتاج إلى دعوة للانضمام إليها مجدداً.",
  leaveRoom: "مغادرة القناة",
  leaveRoomConfirm: "هل تريد مغادرة هذه القناة؟ يمكنك الانضمام مجدداً إلى القنوات العامة لاحقاً.",
  leaving: "جارٍ المغادرة…",
  loadEarlier: "تحميل رسائل أقدم",
  loadMoreReplies: "تحميل المزيد من الردود",
  loading: "جارٍ تحميل الرسائل…",
  messagesSlow: "يستغرق تحميل الرسائل وقتًا طويلًا. افتح المحادثة مرة أخرى لإعادة المحاولة.",
  listName: "اسم القائمة",
  manuallyMarkedUnread: "تم وضع علامة غير مقروءة",
  markRead: "وضع علامة مقروءة",
  markUnread: "وضع علامة غير مقروءة",
  groupDirect: "رسالة جماعية مباشرة",
  groupName: "اسم المجموعة",
  mention: "تمت الإشارة إليك",
  mentions: "الإشارات",
  messageActions: "إجراءات الرسالة",
  messageLinkCopied: "تم نسخ رابط الرسالة",
  members: "أعضاء",
  memberList: "الأعضاء",
  mentionsOnly: "الإشارات فقط",
  moderator: "مشرف",
  moreReactions: "المزيد من التفاعلات",
  muted: "مكتومة",
  muteRoom: "كتم الغرفة",
  newChannel: "قناة جديدة",
  newGroup: "مجموعة جديدة",
  newMessage: "رسالة جديدة",
  newReplies: "ردود جديدة",
  noDirectory: "لم يتم العثور على زملاء مطابقين.",
  noConversationLists: "لا توجد قوائم محادثات بعد. أنشئ واحدة من قائمة قوائم المحادثات.",
  noListConversations: "لا توجد محادثات في هذه القائمة بعد.",
  noMembers: "لا يوجد أعضاء متاحون.",
  noMentions: "لا توجد إشارات بعد.",
  noPublicChannels: "لم يتم العثور على قنوات عامة مطابقة.",
  noPinnedMessages: "لا توجد رسائل مثبّتة في هذه المحادثة.",
  noRooms: "لا توجد قنوات أو رسائل مباشرة بعد.",
  noSavedMessages: "لا توجد رسائل محفوظة بعد.",
  noSearchResults: "لا توجد رسائل متاحة تطابق بحثك.",
  noThreadReplies: "لا توجد ردود بعد. ابدأ السلسلة.",
  notifications: "الإشعارات",
  owner: "المالك",
  parentMessage: "الرسالة الأصلية",
  people: "الأشخاص",
  presenceStatus: "حالة التواجد",
  pin: "تثبيت",
  pinConversation: "تثبيت المحادثة",
  pinned: "مثبّتة",
  pinnedMessages: "الرسائل المثبّتة",
  quote: "اقتباس",
  react: "تفاعل",
  reactedBy: "تفاعل بواسطة",
  removeReaction: "إزالة التفاعل",
  removeFromFavorites: "إزالة من المفضلة",
  removeFromList: "إزالة من القائمة",
  removePerson: "إزالة شخص",
  renameList: "إعادة تسمية القائمة",
  roomSettings: "إعدادات الغرفة",
  roomSettingsUpdated: "تم تحديث إعدادات الغرفة",
  reply: "رد في سلسلة",
  replyingTo: "الرد على",
  refineDraft: "تحسين المسودة",
  refining: "جارٍ التحسين…",
  generatedRefinement: "صياغة مقترحة",
  acceptRefinement: "اعتماد الصياغة",
  undoRefinement: "تراجع عن الصياغة",
  draftChangedRefineAgain: "تم تعديل المسودة. حسّن النسخة الجديدة مرة أخرى.",
  summarizeChat: "تلخيص المحادثة",
  summarizing: "جارٍ التلخيص…",
  summaryRange: "ملخص {count} رسالة من {first} إلى {last}.",
  translate: "ترجمة",
  translating: "جارٍ الترجمة…",
  translation: "الترجمة",
  dismissAiResult: "إغلاق نتيجة الذكاء الاصطناعي",
  aiUnavailableRetry: "تعذّر تنفيذ إجراء الذكاء الاصطناعي. حاول مرة أخرى.",
  aiThinking: "ذكاء OpenMeet الاصطناعي يفكّر…",
  searchMessages: "البحث في الرسائل",
  searchChannels: "البحث في القنوات العامة",
  searchPeople: "البحث عن زميل",
  selectColleagues: "اختر حتى 20 زميلاً",
  selectedPeople: "الأشخاص المحددون",
  saveEdit: "حفظ التعديل",
  saveSettings: "حفظ الإعدادات",
  saveMessage: "حفظ",
  saveStatus: "حفظ الحالة",
  saved: "محفوظة",
  savedMessages: "الرسائل المحفوظة",
  selectRoom: "اختر محادثة",
  settingsPermission: "يمكن لمالك الغرفة أو المشرف فقط تعديل تفاصيل القناة.",
  showingList: "المعروض: {name}",
  send: "إرسال الرسالة",
  sendReply: "إرسال الرد",
  startDirect: "بدء رسالة مباشرة",
  startAudioCall: "بدء مكالمة صوتية",
  startConversation: "بدء المحادثة",
  startVideoCall: "بدء مكالمة فيديو",
  statusAway: "بعيد",
  statusOffline: "غير متصل",
  statusOnline: "متصل",
  statusText: "رسالة الحالة (اختيارية)",
  statusUpdated: "تم تحديث الحالة",
  threadReplies: "ردود في السلسلة",
  threadReply: "رد في السلسلة",
  threadTitle: "السلسلة",
  topic: "الموضوع",
  threadLoading: "جارٍ تحميل السلسلة…",
  typeMessage: "اكتب رسالة",
  typingMany: "{names} يكتبون الآن…",
  typingOne: "{name} يكتب الآن…",
  typingTwo: "{first} و{second} يكتبان الآن…",
  unread: "غير مقروءة",
  you: "أنت",
  unfollowThread: "إلغاء متابعة السلسلة",
  unpin: "إلغاء التثبيت",
  unpinConversation: "إلغاء تثبيت المحادثة",
  unmuteRoom: "إلغاء كتم الغرفة",
  unsave: "إلغاء الحفظ",
  uploadFailed: "تعذّر رفع الملف. حاول مرة أخرى.",
  aiThreadArchived: "تمت أرشفة “{title}”",
  uploading: "جارٍ الرفع",
  uploadRateLimited: "تم إجراء عمليات رفع كثيرة. انتظر قليلاً ثم حاول مجدداً.",
  uploadTooLarge: "يجب ألا يتجاوز حجم الملف 25 ميغابايت.",
  uploadUnsupported: "نوع الملف هذا غير مدعوم.",
  viewMessage: "عرض الرسالة",
  writeReply: "اكتب رداً",
};

function initials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase())
    .join("") || "OM";
}

function canManageRoomSettings(room: MessagingRoomDto) {
  return room.actorRoles.some((role) => role === "owner" || role === "moderator");
}

/**
 * Rocket.Chat room name every OpenMeet AI thread carries, legacy and current
 * alike. Mirrors `LEGACY_AI_ROOM_NAME_PREFIX` in `lib/messaging/ai-conversations`,
 * which is server-only and therefore cannot be imported into this client file.
 */
const AI_ROOM_NAME_PREFIX = "openmeet-ai-";

/**
 * Sidebar grouping predicate. Kind "ai" is the server's answer, but it is only
 * produced when the room resolves to a live `AiConversation` row — a legacy
 * `openmeet-ai-<userId>` group that no longer indexes (archived thread, adopted
 * room) falls back to an ordinary private group and would otherwise surface in
 * CHATS under its internal room name. The name prefix catches those, so an AI
 * thread is grouped as one either way and never appears in both sections.
 */
function isOpenMeetAiRoom(room: MessagingRoomDto) {
  return room.kind === "ai" || room.name.startsWith(AI_ROOM_NAME_PREFIX);
}

function compareMessagingRoomsByPriority(left: MessagingRoomDto, right: MessagingRoomDto) {
  if (left.priority.pinned !== right.priority.pinned) {
    return Number(right.priority.pinned) - Number(left.priority.pinned);
  }
  if (left.priority.favorited !== right.priority.favorited) {
    return Number(right.priority.favorited) - Number(left.priority.favorited);
  }
  return (
    (right.lastMessageAt ?? "").localeCompare(left.lastMessageAt ?? "") ||
    left.displayName.localeCompare(right.displayName)
  );
}

function typingLabel(
  users: readonly TypingUserState[],
  copy: { typingMany: string; typingOne: string; typingTwo: string },
) {
  if (users.length === 1) return copy.typingOne.replace("{name}", users[0].name);
  if (users.length === 2) {
    return copy.typingTwo
      .replace("{first}", users[0].name)
      .replace("{second}", users[1].name);
  }
  return copy.typingMany.replace("{names}",
    users
      .slice(0, 3)
      .map((user) => user.name)
      .join(", "),
  );
}

function MentionAutocomplete({
  label,
  onChoose,
  state,
}: {
  label: string;
  onChoose: (suggestion: MessagingMentionSuggestionDto) => void;
  state: ComposerMentionState | null;
}) {
  if (!state) return null;
  const listId = `portal-messaging-${state.surface}-mentions`;
  return (
    <div
      aria-label={label}
      className="portal-messaging-mention-popover"
      id={listId}
      role="listbox"
    >
      {state.loading && !state.suggestions.length ? (
        <span className="portal-messaging-mention-loading">
          <LoaderCircle className="portal-messaging-spin" size={15} />
        </span>
      ) : null}
      {state.suggestions.map((suggestion, index) => (
        <button
          aria-selected={index === state.activeIndex}
          data-active={index === state.activeIndex ? "true" : undefined}
          id={`${listId}-${index}`}
          key={suggestion.id}
          onClick={() => onChoose(suggestion)}
          onMouseDown={(event) => event.preventDefault()}
          role="option"
          tabIndex={-1}
          type="button"
        >
          <span className="portal-messaging-mention-avatar" aria-hidden="true">
            {suggestion.kind === "special" ? <AtSign size={15} /> : initials(suggestion.name)}
          </span>
          <span>
            <strong dir="auto">{suggestion.name}</strong>
            {/* Generated om_* usernames are internal identifiers; show the token
                that will actually be inserted instead. */}
            <small dir="auto">
              @{suggestion.kind === "person" ? suggestion.name : suggestion.username}
            </small>
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * Cards for one OpenMeet AI thread. Proposals are kept separate from the
 * attachments that anchor them because a proposal's status changes
 * independently of the message it was announced in.
 */
type AiConversationCards = {
  attachments: Array<{
    draft: AiDraftCardDto | null;
    id: string;
    kind: "draft" | "proposal";
    proposalId: string | null;
    rcMessageId: string;
  }>;
  conversationId: string | null;
  proposals: AiProposalCardDto[];
};

const EMPTY_AI_CARDS: AiConversationCards = {
  attachments: [],
  conversationId: null,
  proposals: [],
};

const MESSAGES_LOAD_TIMEOUT_MS = 20_000;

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
      ...(init.body ? {"Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  const payload = (await response.json()) as ApiEnvelope<T>;
  if (!response.ok || !payload.ok || payload.data === undefined) {
    throw new Error(payload.message ?? "The messaging request failed.");
  }
  return payload.data;
}

function uploadMessagingFileRequest(
  path: string,
  body: FormData,
  onProgress: (percent: number) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", path);
    request.responseType = "json";
    request.timeout = 120_000;
    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
      }
    });
    request.addEventListener("load", () => {
      const payload = request.response as ApiEnvelope<unknown> | null;
      if (request.status >= 200 && request.status < 300 && payload?.ok) {
        onProgress(100);
        resolve();
        return;
      }
      reject(
        new MessagingUploadRequestError(
          payload?.message ?? "The file could not be uploaded.",
          request.status,
        ),
      );
    });
    request.addEventListener("error", () => {
      reject(new MessagingUploadRequestError("The file could not be uploaded.", 0));
    });
    request.addEventListener("timeout", () => {
      reject(new MessagingUploadRequestError("The upload timed out.", 0));
    });
    request.send(body);
  });
}

function mergeMessages(
  left: readonly MessagingMessageDto[],
  right: readonly MessagingMessageDto[],
) {
  const messages = new Map<string, MessagingMessageDto>();
  for (const message of [...left, ...right]) messages.set(message.id, message);
  return [...messages.values()].sort((a, b) => a.sentAt.localeCompare(b.sentAt));
}

function reactionName(reaction: string) {
  return reaction.replace(/^:+|:+$/g, "");
}

function reactionKey(name: string) {
  return `:${reactionName(name).toLocaleLowerCase("en")}:`;
}

const EMOJI_BY_SHORTNAME = new Map<string, string>([
  ...EMOJI_PICKER_EMOJIS.map((item) => [item.shortname, item.character] as const),
  ["+1", "👍"],
  ["-1", "👎"],
]);

function reactionDisplay(reaction: string) {
  const name = reactionName(reaction);
  return (
    COMMON_REACTIONS.find((item) => item.name === name)?.emoji ??
    EMOJI_BY_SHORTNAME.get(name.toLocaleLowerCase("en")) ??
    `:${name}:`
  );
}

function reactionOperationKey(messageId: string, emoji: string) {
  return `${messageId}\u0000${reactionName(emoji)}`;
}

function updateMessageReaction(
  message: MessagingMessageDto,
  emoji: string,
  username: string,
  react: boolean,
) {
  const key = reactionKey(emoji);
  const current = message.reactions[key] ?? {
    count: 0,
    mineReacted: false,
    usernames: [],
  };
  const viewer = username.toLocaleLowerCase("en");
  const withoutViewer = current.usernames.filter(
    (name) => name.toLocaleLowerCase("en") !== viewer,
  );
  const usernames = react ? [...withoutViewer, username] : withoutViewer;
  const reactions = { ...message.reactions };
  if (usernames.length) {
    reactions[key] = { count: usernames.length, mineReacted: react, usernames };
  } else {
    delete reactions[key];
  }
  return { ...message, reactions };
}

function newestMessages(messages: readonly MessagingMessageDto[]) {
  return [...messages].sort(
    (left, right) =>
      right.sentAt.localeCompare(left.sentAt) || right.id.localeCompare(left.id),
  );
}

function updatePinnedCollection(
  messages: readonly MessagingMessageDto[],
  message: MessagingMessageDto,
) {
  const withoutMessage = messages.filter((item) => item.id !== message.id);
  return message.pinned
    ? newestMessages([...withoutMessage, message])
    : withoutMessage;
}

function escapeMarkdownLabel(value: string) {
  return value.replace(/[\\[\]*_`]/g, "\\$& ");
}

function messageQuote(message: MessagingMessageDto) {
  const body = (message.text.trim() || "(No message text)")
    .split(/\r?\n/)
    .map((line) => `> ${line}`)
    .join("\n");
  return `${body}\n>\n> — **${escapeMarkdownLabel(message.sender.name)}** · [View original](${messagePermalinkPath(message.roomId, message.id)})`;
}

function isSameDay(left: string, right: string) {
  const first = new Date(left);
  const second = new Date(right);
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

/**
 * The room list already provisions and returns every OpenMeet AI thread with its
 * title, so the separate single-room fetch it used to merge in is gone: two
 * sources for the same rooms could disagree, and there is only one now.
 */
async function fetchMessagingRooms(signal?: AbortSignal) {
  return apiJson<MessagingRoomListDto>("/api/messaging/rooms", { signal });
}

function fetchMessagingConversationLists(signal?: AbortSignal) {
  return apiJson<MessagingConversationListCollectionDto>("/api/messaging/lists", {
    signal,
  });
}

function fetchMessagingMessages(
  roomId: string,
  offset: number,
  signal?: AbortSignal,
) {
  const query = new URLSearchParams({ count: "50", offset: String(offset) });
  return apiJson<MessagingMessagePageDto>(
    `/api/messaging/rooms/${encodeURIComponent(roomId)}/messages?${query}`,
    { signal },
  );
}

function fetchMessagingMessageWindow(
  roomId: string,
  messageId: string,
  signal?: AbortSignal,
) {
  const query = new URLSearchParams({ around: messageId, count: "51" });
  return apiJson<MessagingMessageWindowDto>(
    `/api/messaging/rooms/${encodeURIComponent(roomId)}/messages?${query}`,
    { signal },
  );
}

function fetchMessagingSearch(
  query: string,
  roomId: string | undefined,
  signal: AbortSignal,
) {
  const parameters = new URLSearchParams({ limit: "30", q: query });
  if (roomId !== undefined) parameters.set("roomId", roomId);
  return apiJson<{ query: string; results: MessagingSearchResultDto[] }>(
    `/api/messaging/search?${parameters}`,
    { signal },
  );
}

function fetchMessagingThread(
  roomId: string,
  threadId: string,
  offset = 0,
  signal?: AbortSignal,
) {
  const query = new URLSearchParams({ count: "50", offset: String(offset) });
  return apiJson<MessagingThreadPageDto>(
    `/api/messaging/rooms/${encodeURIComponent(roomId)}/threads/${encodeURIComponent(threadId)}?${query}`,
    { signal },
  );
}

/** The message behind a previewed file and its replies, for the viewer's side panel. */
function EditMessageInput({
  editLabel,
  onCancel,
  onChange,
  onSave,
  pending,
  text,
}: {
  editLabel: string;
  onCancel: () => void;
  onChange: (value: string) => void;
  onSave: () => void;
  pending: boolean;
  text: string;
}) {
  const inputRef = useRef<ComposerInputHandle>(null);
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }, []);
  return (
    <MarkdownComposerInput
      aria-label={editLabel}
      className="portal-messaging-edit-input"
      dir="auto"
      disabled={pending}
      maxLength={5_000}
      onChange={(event) => onChange(event.currentTarget.value)}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onCancel();
        } else if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          onSave();
        }
      }}
      ref={inputRef}
      value={text}
    />
  );
}

function MessageEditForm({
  cancelLabel,
  editLabel,
  onCancel,
  onChange,
  onSave,
  pending,
  saveLabel,
  text,
}: {
  cancelLabel: string;
  editLabel: string;
  onCancel: () => void;
  onChange: (value: string) => void;
  onSave: () => void;
  pending: boolean;
  saveLabel: string;
  text: string;
}) {
  return (
    <form
      className="portal-messaging-edit-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      {/* Same live formatting as the composer; the caret starts at the end. */}
      <EditMessageInput
        editLabel={editLabel}
        onCancel={onCancel}
        onChange={onChange}
        onSave={onSave}
        pending={pending}
        text={text}
      />
      <div className="portal-messaging-edit-actions">
        <button disabled={pending} onClick={onCancel} type="button">
          <X aria-hidden="true" size={14} />
          <span>{cancelLabel}</span>
        </button>
        <button disabled={pending || !text.trim()} type="submit">
          {pending ? (
            <LoaderCircle className="portal-messaging-spin" size={14} />
          ) : (
            <Check aria-hidden="true" size={14} />
          )}
          <span>{saveLabel}</span>
        </button>
      </div>
    </form>
  );
}

function roomHasMultiplePeers(room: MessagingRoomDto) {
  return room.peerUserIds.length > 1 || room.peerUsernames.length > 1;
}

function roomPriorityKind(room: MessagingRoomDto): "channel" | "direct" | "private" {
  if (room.kind === "group" || (room.kind === "direct" && roomHasMultiplePeers(room))) {
 return "private";
  }
  if (room.kind === "private") return "private";
  if (room.kind === "channel") return "channel";
 return "direct";
}

function scrollParentOf(node: HTMLElement | null) {
  for (let current = node?.parentElement ?? null; current; current = current.parentElement) {
    const overflow = window.getComputedStyle(current).overflowY;
    if (overflow === "auto" || overflow === "scroll") return current;
  }
  return null;
}

function isScrolledToBottom(scroller: HTMLElement) {
  return scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 48;
}

export function MessagingWorkspace({
  access,
  initialMessageId,
  initialPrompt,
  initialRoomId,
  isArabic,
  viewerId,
}: MessagingWorkspaceProps) {
  const router = useRouter();
  const cache = messagingClientCache(viewerId);
  const copy = isArabic ? AR : EN;
  const locale = displayLocale(isArabic);
  const outputLanguage = isArabic ? "ar" : "en";
  const chatAiLabels = useMemo<ChatAiActionLabels>(
    () => ({
      acceptRefinement: copy.acceptRefinement,
      aiUnavailableRetry: copy.aiUnavailableRetry,
      dismissAiResult: copy.dismissAiResult,
      draftChangedRefineAgain: copy.draftChangedRefineAgain,
      generatedRefinement: copy.generatedRefinement,
      refineDraft: copy.refineDraft,
      refining: copy.refining,
      summarizeChat: copy.summarizeChat,
      summarizing: copy.summarizing,
      summaryRange: copy.summaryRange,
      translate: copy.translate,
      translating: copy.translating,
      translation: copy.translation,
      undoRefinement: copy.undoRefinement,
    }),
    [copy],
  );
  const muteDurationLabels = useMemo<MuteDurationLabels>(
    () =>
      isArabic
        ? {"1h": "لمدة ساعة", "1w": "لمدة أسبوع", "8h": "لمدة 8 ساعات",
            indefinite: "حتى أعيد تفعيلها",
            menu: "كتم الإشعارات",
          }
        : {"1h": "For 1 hour", "1w": "For 1 week", "8h": "For 8 hours",
            indefinite: "Until I turn it back on",
            menu: "Mute notifications",
          },
    [isArabic],
  );
  const [rooms, setRooms] = useState<MessagingRoomDto[]>([]);
  // Read by the timed-mute sweep so it never restarts on room-list churn.
  const muteSweepRoomsRef = useRef<MessagingRoomDto[]>([]);
  useEffect(() => {
    muteSweepRoomsRef.current = rooms;
  }, [rooms]);
  const [conversationLists, setConversationLists] = useState<
    MessagingConversationListDto[]
  >(() => cache.lists?.lists ?? []);
  const [selectedConversationListId, setSelectedConversationListId] = useState<
    string | null
  >(null);
  const [conversationListsDialog, setConversationListsDialog] = useState(false);
  const [conversationListName, setConversationListName] = useState("");
  const [editingConversationListId, setEditingConversationListId] = useState<
    string | null
  >(null);
  const [editingConversationListName, setEditingConversationListName] = useState("");
  const [conversationListSaving, setConversationListSaving] = useState<"create" | "rename" | null
  >(null);
  const [conversationListMembershipPendingRoomIds, setConversationListMembershipPendingRoomIds] =
    useState<ReadonlySet<string>>(() => new Set());
  const [conversationActionConfirmation, setConversationActionConfirmation] =
    useState<ConversationActionConfirmation | null>(null);
  const [conversationActionPending, setConversationActionPending] = useState<"clear" | "remove" | null
  >(null);
  const [self, setSelf] = useState<MessagingRoomListDto["self"] | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(initialRoomId);
  const [messages, setMessages] = useState<MessagingMessageDto[]>([]);
  const [messagePage, setMessagePage] = useState<MessagingMessagePageDto | null>(null);
  const [messagesRequest, setMessagesRequest] = useState(0);
  const [loadingMessages, setLoadingMessages] = useState(
    access.available && Boolean(initialRoomId),
  );
  const [messageTarget, setMessageTarget] = useState<{
    messageId: string;
    roomId: string;
  } | null>(() =>
    initialRoomId && initialMessageId
      ? { messageId: initialMessageId, roomId: initialRoomId }
      : null,
  );
  const [messageOpenError, setMessageOpenError] = useState(
    Boolean(initialMessageId && !initialRoomId),
  );
  const [pendingJumpMessageId, setPendingJumpMessageId] = useState<string | null>(null);
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);
  const [roomsLoading, setRoomsLoading] = useState(access.available && !cache.rooms);
  const [loadingEarlier, setLoadingEarlier] = useState(false);
  const [sending, setSending] = useState(false);
  const [aiChatPending, setAiChatPending] = useState(false);
  const [aiCards, setAiCards] = useState<AiConversationCards>(EMPTY_AI_CARDS);
  const [aiProposalPendingId, setAiProposalPendingId] = useState<string | null>(null);
  const [startingCall, setStartingCall] = useState<"audio" | "video" | null>(
    null,
  );
  const startingCallRef = useRef(false);
  const [activeCall, setActiveCall] = useState<ActiveCallState | null>(null);
  const callAbortRef = useRef<AbortController | null>(null);
  const [pendingReactions, setPendingReactions] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [pendingPinIds, setPendingPinIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [pendingStarIds, setPendingStarIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [editingMessage, setEditingMessage] = useState<EditingMessageState | null>(
    null,
  );
  const [editText, setEditText] = useState("");
  const [editPending, setEditPending] = useState(false);
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(null);
  const [translationTarget, setTranslationTarget] = useState<{
    messageId: string;
    outputLanguage: "ar" | "en";
    roomId: string;
  } | null>(null);
  // Seeded in the state initialiser rather than an effect: `set-state-in-effect`
  // is an error in this repo, and seeding on mount also means a later manual
  // edit is never clobbered by a re-run.
  const [composerText, setComposerText] = useState(initialPrompt ?? "");
  const [recordingVoice, setRecordingVoice] = useState(false);
  const [composerMention, setComposerMention] =
    useState<ComposerMentionState | null>(null);
  // The shared meeting agent: Stop on answers this viewer asked for, and the
  // `/agent` command in a meeting's channel.
  const meetingAgentRuns = useMeetingAgentRuns();
  const [agentCommandDismissedFor, setAgentCommandDismissedFor] = useState<string | null>(null);
  const [typingUsers, setTypingUsers] = useState<Record<string, TypingUserState>>({});
  const [pinnedPanel, setPinnedPanel] = useState(false);
  const [roomDocumentsPanel, setRoomDocumentsPanel] = useState(false);
  const [conversationInfoPanel, setConversationInfoPanelState] = useState(false);
  const [profilePerson, setProfilePerson] = useState<{ id: string; name: string } | null>(null);
  // While the file viewer shows a file's thread, the thread lives in the
  // viewer's Thread tab and the side panel stays unmounted (they share refs).
  // On close the thread that was open before (or none) comes back.
  const [viewerThread, setViewerThread] = useState<{
    changed: boolean;
    restoreParent: MessagingMessageDto | null;
  } | null>(null);
  const viewerThreadRef = useRef<typeof viewerThread>(null);
  const [voicePanelOpen, setVoicePanelOpen] = useState(false);
  const [formattingOpen, setFormattingOpen] = useState(false);
  // Your own name opens the same quick profile as Account menu > Profile.
  const [ownProfileOpen, setOwnProfileOpen] = useState(false);
  const [profileAction, setProfileAction] = useState<"call" | "message" | null>(null);
  // The conversation details and a profile share the right side; one at a time.
  const setConversationInfoPanel = useCallback((next: boolean | ((current: boolean) => boolean)) => {
    setConversationInfoPanelState((current) => {
      const value = typeof next === "function" ? next(current) : next;
      if (value) setProfilePerson(null);
      return value;
    });
  }, []);
  const [pinnedMessages, setPinnedMessages] = useState<MessagingMessageDto[]>([]);
  const [pinnedLoading, setPinnedLoading] = useState(false);
  const [mentionsPanel, setMentionsPanel] = useState(false);
  const [mentionHistory, setMentionHistory] = useState<MessagingMentionHistoryEntryDto[]>([]);
  const [mentionsLoading, setMentionsLoading] = useState(false);
  const [savedPanel, setSavedPanel] = useState(false);
  const [savedMessages, setSavedMessages] = useState<MessagingSearchResultDto[]>([]);
  const [savedLoading, setSavedLoading] = useState(false);
  const [forwardingMessage, setForwardingMessage] =
    useState<MessagingMessageDto | null>(null);
  const [forwardRoomId, setForwardRoomId] = useState("");
  const [forwardComment, setForwardComment] = useState("");
  const [forwardPending, setForwardPending] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [threadParent, setThreadParent] = useState<MessagingMessageDto | null>(null);
  const [threadReplies, setThreadReplies] = useState<MessagingMessageDto[]>([]);
  const [threadPage, setThreadPage] = useState<MessagingThreadPageDto | null>(null);
  const [threadLoadError, setThreadLoadError] = useState<string | null>(null);
  const [threadLoading, setThreadLoading] = useState(false);
  const [threadLoadingMore, setThreadLoadingMore] = useState(false);
  const [threadFollowing, setThreadFollowing] = useState(false);
  const [threadFollowPending, setThreadFollowPending] = useState(false);
  const [threadComposerText, setThreadComposerText] = useState("");
  const [threadBroadcast, setThreadBroadcast] = useState(false);
  const [threadSending, setThreadSending] = useState(false);
  const [uploadState, setUploadState] = useState<UploadState | null>(null);
  const [dragSurface, setDragSurface] = useState<UploadState["surface"] | null>(
    null,
  );
  const [threadUnreadCounts, setThreadUnreadCounts] = useState<Record<string, number>>(
    {},
  );
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<MessagingSearchResultDto[]>([]);
  const [createChannelOpen, setCreateChannelOpen] = useState(false);
  const [newMessageOpen, setNewMessageOpen] = useState(false);
  const [startingDirectId, setStartingDirectId] = useState<string | null>(null);
  /**
   * Connect's reply-to strip above the composer. Meet's quote action inserts a
   * real Markdown quote into the draft, so dismissing the strip removes exactly
   * that inserted text instead of only hiding a decoration.
   */
  const [composerQuote, setComposerQuote] = useState<{
    label: string;
    preview: string;
    text: string;
  } | null>(null);
  const [addMembersDialog, setAddMembersDialog] = useState(false);
  const [mentionDirectory, setMentionDirectory] = useState<MessagingDirectoryPersonDto[]>([]);
  const [browseDialog, setBrowseDialog] = useState(false);
  const [browseQuery, setBrowseQuery] = useState("");
  const [conversationFilter, setConversationFilter] =
    useState<ConversationFilter>("all");
  const [publicChannels, setPublicChannels] = useState<MessagingPublicChannelDto[]>([]);
  const [browseLoading, setBrowseLoading] = useState(false);
  const [joiningChannelId, setJoiningChannelId] = useState<string | null>(null);
  const [settingsRoomId, setSettingsRoomId] = useState<string | null>(null);
  const [settingsName, setSettingsName] = useState("");
  const [settingsTopic, setSettingsTopic] = useState("");
  const [settingsDescription, setSettingsDescription] = useState("");
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [roomMembers, setRoomMembers] = useState<MessagingRoomMemberDto[]>([]);
  const [roomMembersLoading, setRoomMembersLoading] = useState(false);
  const [notificationPendingRoomIds, setNotificationPendingRoomIds] = useState<
    ReadonlySet<string>
  >(() => new Set());
  const [priorityPendingRoomIds, setPriorityPendingRoomIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [aiThreadsOpen, setAiThreadsOpen] = useState(false);
  const [newMarker, setNewMarker] = useState<{ count: number; roomId: string } | null>(null);
  // Bumped by "Summarize chat" in the conversation menu.
  const [summarizeRequest, setSummarizeRequest] = useState(0);
  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([]);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [membersVersion, setMembersVersion] = useState(0);
  const [confirmAction, confirmDialog] = useConfirmDialog();
  const [headerMembers, setHeaderMembers] = useState<{
    members: MessagingRoomMemberDto[];
    roomId: string;
  } | null>(null);
  const ui = isArabic ? UI_AR : UI_EN;
  const sidebarCopy = isArabic ? CHAT_SIDEBAR_COPY_AR : CHAT_SIDEBAR_COPY_EN;
  const timelineScrollRef = useRef<HTMLDivElement>(null);
  const autoSentPromptRef = useRef(false);
  const messageEndRef = useRef<HTMLDivElement>(null);
  const restoredRoomRef = useRef<string | null>(null);
  const pendingScrollRef = useRef<{ atBottom: boolean; top: number } | null>(null);
  const draftRoomRef = useRef<string | null>(null);
  const composerTextRef = useRef(initialPrompt ?? "");
  const composerRef = useRef<ComposerInputHandle>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const messageNodesRef = useRef(new Map<string, HTMLElement>());
  const initialRoomsLoadedRef = useRef(false);
  const pendingReactionKeysRef = useRef(new Set<string>());
  const pendingPinIdsRef = useRef(new Set<string>());
  const pendingStarIdsRef = useRef(new Set<string>());
  const readReceiptTimerRef = useRef<number | null>(null);
  const selectedRoomIdRef = useRef<string | null>(initialRoomId);
  const messageTargetRef = useRef(messageTarget);
  const mentionRequestRef = useRef(0);
  const chosenMentionsRef = useRef(new Map<string, string>());
  const ownTypingActiveRef = useRef(false);
  const ownTypingLastSentAtRef = useRef(0);
  const ownTypingRoomIdRef = useRef<string | null>(null);
  const ownTypingStopTimerRef = useRef<number | null>(null);
  const typingExpiryTimersRef = useRef(new Map<string, number>());
  const shouldScrollRef = useRef(false);
  const activeThreadIdRef = useRef<string | null>(null);
  const threadCloseButtonRef = useRef<HTMLButtonElement>(null);
  const threadComposerRef = useRef<ComposerInputHandle>(null);
  const threadUploadInputRef = useRef<HTMLInputElement>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);
  const threadFocusComposerRef = useRef(false);
  const threadReturnFocusRef = useRef<HTMLElement | null>(null);
  const threadShouldScrollRef = useRef(false);
  const knownThreadReplyIdsRef = useRef(new Set<string>());
  const threadCountBaselinesRef = useRef(new Map<string, number>());
  const newThreadReplyIdsRef = useRef(new Map<string, Set<string>>());
  const readThreadIdsRef = useRef(new Set<string>());
  const threadFollowOperationRef = useRef(0);
  const threadPageOperationRef = useRef(0);
  const threadSendOperationRef = useRef(0);
  const messageMutationOperationRef = useRef(0);
  const roomMembersOperationRef = useRef(0);
  const pendingNotificationRoomIdsRef = useRef(new Set<string>());
  const pendingPriorityRoomIdsRef = useRef(new Set<string>());
  const pendingConversationListMembershipKeysRef = useRef(new Set<string>());
  const aiRoomIdsRef = useRef(new Set<string>());
  const aiConversationIdsRef = useRef(new Map<string, string>());
  const aiCardCopy = useMemo<AiTurnCardsCopy>(
    () => ({
      confirm: copy.aiCardConfirm,
      discard: copy.aiCardDiscard,
      draftLabel: copy.aiCardDraftLabel,
      draftSupersededLabel: copy.aiCardDraftSuperseded,
      emailSendsAs: copy.aiCardEmailSendsAs,
      expiredLabel: copy.aiCardExpired,
      failedLabel: copy.aiCardFailed,
      nothingSentYet: copy.aiCardNothingSentYet,
      proposalDiscarded: copy.aiCardDiscarded,
      proposalExecuted: copy.aiCardExecuted,
      recipientsLabel: copy.aiCardRecipients,
      whenLabel: copy.aiCardWhen,
      workingLabel: copy.aiCardWorking,
    }),
    [copy],
  );

  const selectedRoom = useMemo(
    () => rooms.find((room) => room.id === selectedRoomId) ?? null,
    [rooms, selectedRoomId],
  );
  // Meeting chats are the private groups named `meeting-<slug>`; the server
  // decides for real, this only offers `/agent` there.
  const agentCommandSuggestion = useMemo(() => {
    if (agentCommandDismissedFor === composerText || selectedRoom?.kind !== "private" || !selectedRoom.name.startsWith("meeting-")) {
      return null;
    }
    const suggestion = meetingAgentSuggestionAt(composerText, composerText.length);
    return suggestion?.kind === "command" ? suggestion : null;
  }, [agentCommandDismissedFor, composerText, selectedRoom]);
  // Lowercased Rocket.Chat username -> portal display name, so rendered mentions read
  //"@Alex" instead of "@om_alex_1useralex". Room members win over the directory.
  const agentBots = useAgentBots(access.available);
  const mentionNames = useMemo(() => {
    const names: Record<string, string> = {};
    for (const person of mentionDirectory) {
      if (person.username && person.name) {
        names[person.username.toLocaleLowerCase("en")] = person.name;
      }
    }
    for (const member of [...(headerMembers?.members ?? []), ...roomMembers]) {
      if (member.username && member.name) {
        names[member.username.toLocaleLowerCase("en")] = member.name;
      }
    }
    for (const bot of agentBots.bots) {
      names[bot.username.toLocaleLowerCase("en")] = bot.name;
    }
    names[MEETING_AGENT_USERNAME] = MEETING_AGENT_DISPLAY_NAME;
    return names;
  }, [agentBots, headerMembers, mentionDirectory, roomMembers]);
  // Reverse map for serializing composer drafts: lowercased display name ->
  // Rocket.Chat username. Explicit picker selections (chosenMentionsRef) win over
  // this map so a name collision resolves to the person the user actually chose.
  const mentionUsernames = useMemo(() => {
    const usernames = new Map<string, string>();
    for (const person of [...mentionDirectory, ...roomMembers]) {
      if (person.username && person.name) {
        usernames.set(person.name.toLocaleLowerCase("en"), person.username);
      }
    }
    return usernames;
  }, [mentionDirectory, roomMembers]);
  const settingsRoom = useMemo(
    () => rooms.find((room) => room.id === settingsRoomId) ?? null,
    [rooms, settingsRoomId],
  );
  const settingsDirty = Boolean(
    settingsRoom &&
      (settingsName.normalize("NFKC").trim().toLocaleLowerCase("en").replace(/\s+/g, "-") !==
        settingsRoom.name ||
        settingsTopic.normalize("NFKC").trim() !== settingsRoom.topic ||
        settingsDescription.normalize("NFKC").trim() !==
          settingsRoom.description),
  );
  const selectedConversationList = useMemo(
    () =>
      conversationLists.find((list) => list.id === selectedConversationListId) ??
      null,
    [conversationLists, selectedConversationListId],
  );
  const visibleRooms = useMemo(() => {
    if (!selectedConversationList) return rooms;
    const roomIds = new Set(selectedConversationList.roomIds);
    return rooms.filter((room) => isOpenMeetAiRoom(room) || roomIds.has(room.id));
  }, [rooms, selectedConversationList]);
  const filteredVisibleRooms = useMemo(
    () =>
      visibleRooms.filter((room) =>
        conversationFilter === "all"
          ? true
          : conversationFilter === "unread"
            ? room.unread > 0 || room.mentions > 0 || room.priority.markedUnread
            : room.priority.favorited,
      ),
    [conversationFilter, visibleRooms],
  );
  /**
   * Connect renders ONE flat conversation list sorted pinned-first, and this is
   * it: channels, private groups and direct messages together. OpenMeet AI
   * threads are deliberately excluded — they get their own section above, so
   * assistant chats never interleave with people and channels.
   */
  const conversationRooms = useMemo(
    () =>
      filteredVisibleRooms
        .filter((room) => !isOpenMeetAiRoom(room))
        .sort(compareMessagingRoomsByPriority),
    [filteredVisibleRooms],
  );
  // Every AI thread, newest activity first. History ignores sidebar filters.
  const aiThreadRooms = useMemo(
    () =>
      rooms
        .filter((room) => room.kind === "ai")
        .sort((left, right) => aiThreadActivity(right).localeCompare(aiThreadActivity(left))),
    [rooms],
  );
  const channelRooms = useMemo(
    () =>
      conversationRooms
        .filter((room) => room.kind !== "direct")
        .sort(
          (left, right) =>
            Number(right.priority.pinned) - Number(left.priority.pinned) ||
            Number(right.priority.favorited) - Number(left.priority.favorited) ||
            left.displayName.localeCompare(right.displayName, locale),
        ),
    [conversationRooms, locale],
  );
  const agentBotForRoom = useCallback(
    (room: MessagingRoomDto) =>
      room.kind === "direct" && room.peerUserIds.length === 1
        ? (agentBots.byUserId.get(room.peerUserIds[0]) ?? null)
        : null,
    [agentBots],
  );
  // Direct messages with an agent live under "Agents & apps", not Direct messages.
  const directRooms = useMemo(
    () => conversationRooms.filter((room) => room.kind === "direct" && !agentBotForRoom(room)),
    [agentBotForRoom, conversationRooms],
  );
  // A removed agent's DM leaves the sidebar; its old messages keep their badge.
  const agentRooms = useMemo(
    () => conversationRooms.filter((room) => {
      const bot = agentBotForRoom(room);
      return Boolean(bot) && !bot!.archived;
    }),
    [agentBotForRoom, conversationRooms],
  );
  const selectedAgentBot = selectedRoom ? agentBotForRoom(selectedRoom) : null;
  const inactiveAgentNotice =
    selectedAgentBot && !selectedAgentBot.active
      ? selectedAgentBot.archived
        ? copy.agentRemoved
        : copy.agentTurnedOff
      : null;
  const timelineGallery = useMemo(
    () =>
      messages.flatMap((message) =>
        messagePreviewFiles(splitVoiceMessage(message).rest).map((file) => ({ ...file, messageId: message.id })),
      ),
    [messages],
  );
  const timelineUploads = pendingUploads.filter((entry) => entry.surface === "timeline");
  const threadUploads = pendingUploads.filter((entry) => entry.surface === "thread");
  const headerMemberCount =
    headerMembers && headerMembers.roomId === selectedRoomId ? headerMembers.members.length : null;
  const newMessagesIndex = useMemo(() => {
    if (!newMarker || newMarker.roomId !== selectedRoomId || newMarker.count <= 0) return -1;
    const index = messages.length - newMarker.count;
    if (index <= 0 || index >= messages.length) return -1;
    return messages[index].sender.id === self?.rcUserId ? -1 : index;
  }, [messages, newMarker, selectedRoomId, self?.rcUserId]);

  /**
   * Connect's inline"People" results. The org directory is already loaded once
   * on mount for mention rendering, so matching against it costs no extra
   * request and never offers someone the user already has a one-to-one with.
   */
  const directoryMatches = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase(locale);
    if (!query) return [];
    const existingPeerIds = new Set(
      rooms.flatMap((room) =>
        room.kind === "direct" && room.peerUserIds.length === 1
          ? room.peerUserIds
          : [],
      ),
    );
    return mentionDirectory
      .filter(
        (person) =>
          !existingPeerIds.has(person.id) &&
          (person.name.toLocaleLowerCase(locale).includes(query) ||
            person.email.toLocaleLowerCase("en").includes(query)),
      )
      .slice(0, 6);
  }, [locale, mentionDirectory, rooms, searchQuery]);
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "medium" }),
    [locale],
  );
  const timeFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }),
    [locale],
  );
  const fullDateFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "short" }),
    [locale],
  );
  const messagesLoading = Boolean(selectedRoomId && loadingMessages);
  const activeTypingUsers = useMemo(
    () =>
      Object.values(typingUsers).sort(
        (left, right) =>
          left.name.localeCompare(right.name, locale) ||
          left.username.localeCompare(right.username, "en"),
      ),
    [locale, typingUsers],
  );
  const typingStatus = activeTypingUsers.length
    ? typingLabel(activeTypingUsers, copy)
    : null;

  const postTypingActivity = useCallback((roomId: string, typing: boolean) => {
    void apiJson<{ roomId: string; typing: boolean }>(
      `/api/messaging/rooms/${encodeURIComponent(roomId)}/typing`,
      { body: JSON.stringify({ typing }), method: "POST" },
    ).catch(() => undefined);
  }, []);

  const stopOwnTyping = useCallback(() => {
    if (ownTypingStopTimerRef.current) {
      window.clearTimeout(ownTypingStopTimerRef.current);
      ownTypingStopTimerRef.current = null;
    }
    const roomId = ownTypingRoomIdRef.current;
    const wasActive = ownTypingActiveRef.current;
    ownTypingActiveRef.current = false;
    ownTypingLastSentAtRef.current = 0;
    ownTypingRoomIdRef.current = null;
    if (wasActive && roomId) postTypingActivity(roomId, false);
  }, [postTypingActivity]);

  const signalOwnTyping = useCallback(
    (roomId: string) => {
      if (
        ownTypingRoomIdRef.current &&
        ownTypingRoomIdRef.current !== roomId
      ) {
        stopOwnTyping();
      }
      const now = Date.now();
      if (
        !ownTypingActiveRef.current ||
        now - ownTypingLastSentAtRef.current >= TYPING_REFRESH_MS
      ) {
        postTypingActivity(roomId, true);
        ownTypingActiveRef.current = true;
        ownTypingLastSentAtRef.current = now;
        ownTypingRoomIdRef.current = roomId;
      }
      if (ownTypingStopTimerRef.current) {
        window.clearTimeout(ownTypingStopTimerRef.current);
      }
      ownTypingStopTimerRef.current = window.setTimeout(
        stopOwnTyping,
        TYPING_IDLE_MS,
      );
    },
    [postTypingActivity, stopOwnTyping],
  );

  const clearRemoteTyping = useCallback(() => {
    for (const timeout of typingExpiryTimersRef.current.values()) {
      window.clearTimeout(timeout);
    }
    typingExpiryTimersRef.current.clear();
    setTypingUsers({});
  }, []);

  const applyTypingEvent = useCallback(
    (event: Extract<MessagingRoomEventDto, { type: "typing.started" | "typing.stopped" }>) => {
      if (
        event.roomId !== selectedRoomIdRef.current ||
        event.user.username.toLocaleLowerCase("en") ===
          self?.rcUsername.toLocaleLowerCase("en")
      ) {
        return;
      }
      const key = event.user.username.toLocaleLowerCase("en");
      const existingTimeout = typingExpiryTimersRef.current.get(key);
      if (existingTimeout) window.clearTimeout(existingTimeout);
      typingExpiryTimersRef.current.delete(key);
      if (event.type === "typing.stopped") {
        setTypingUsers((current) => {
          if (!(key in current)) return current;
          const next = { ...current };
          delete next[key];
          return next;
        });
        return;
      }
      setTypingUsers((current) => ({ ...current, [key]: event.user }));
      typingExpiryTimersRef.current.set(
        key,
        window.setTimeout(() => {
          typingExpiryTimersRef.current.delete(key);
          setTypingUsers((current) => {
            if (!(key in current)) return current;
            const next = { ...current };
            delete next[key];
            return next;
          });
        }, TYPING_REMOTE_EXPIRY_MS),
      );
    },
    [self?.rcUsername],
  );

  useEffect(
    () => () => {
      stopOwnTyping();
      clearRemoteTyping();
    },
    [clearRemoteTyping, stopOwnTyping],
  );

  const recordThreadState = useCallback(
    (items: readonly MessagingMessageDto[], resetParentCounts = false) => {
      for (const message of items) {
        if (message.threadId) {
          knownThreadReplyIdsRef.current.add(message.id);
          continue;
        }
        if (resetParentCounts || !threadCountBaselinesRef.current.has(message.id)) {
          threadCountBaselinesRef.current.set(message.id, message.replyCount);
          newThreadReplyIdsRef.current.delete(message.id);
        }
      }
    },
    [],
  );

  const replyCountForParent = useCallback((threadId: string, serverCount: number) => {
    const baseline = threadCountBaselinesRef.current.get(threadId) ?? serverCount;
    if (!threadCountBaselinesRef.current.has(threadId)) {
      threadCountBaselinesRef.current.set(threadId, baseline);
    }
    const newReplyCount = newThreadReplyIdsRef.current.get(threadId)?.size ?? 0;
    return Math.max(serverCount, baseline + newReplyCount);
  }, []);

  const registerThreadReply = useCallback(
    (message: MessagingMessageDto) => {
      const threadId = message.threadId;
      if (!threadId || knownThreadReplyIdsRef.current.has(message.id)) return false;
      knownThreadReplyIdsRef.current.add(message.id);
      const replyIds =
        newThreadReplyIdsRef.current.get(threadId) ?? new Set<string>();
      replyIds.add(message.id);
      newThreadReplyIdsRef.current.set(threadId, replyIds);
      setMessages((current) =>
        current.map((item) =>
          item.id === threadId
            ? {
                ...item,
                replyCount: replyCountForParent(threadId, item.replyCount),
              }
            : item,
        ),
      );
      setThreadParent((current) =>
        current?.id === threadId
          ? {
              ...current,
              replyCount: replyCountForParent(threadId, current.replyCount),
            }
          : current,
      );
      return true;
    },
    [replyCountForParent],
  );

  const closeThread = useCallback((restoreFocus = true) => {
    threadFollowOperationRef.current += 1;
    threadPageOperationRef.current += 1;
    threadSendOperationRef.current += 1;
    activeThreadIdRef.current = null;
    setActiveThreadId(null);
    setThreadParent(null);
    setThreadReplies([]);
    setThreadPage(null);
    setThreadLoadError(null);
    setThreadComposerText("");
    setComposerMention((current) =>
      current?.surface === "thread" ? null : current,
    );
    stopOwnTyping();
    setThreadBroadcast(false);
    setThreadLoading(false);
    setThreadLoadingMore(false);
    setThreadFollowing(false);
    setThreadFollowPending(false);
    setThreadSending(false);
    messageMutationOperationRef.current += 1;
    setEditingMessage(null);
    setEditText("");
    setEditPending(false);
    if (restoreFocus) {
      const returnTarget = threadReturnFocusRef.current;
      window.requestAnimationFrame(() => returnTarget?.focus());
    }
    threadReturnFocusRef.current = null;
  }, [stopOwnTyping]);

  const transformMessageEverywhere = useCallback(
    (
      messageId: string,
      transform: (message: MessagingMessageDto) => MessagingMessageDto,
    ) => {
      setMessages((current) =>
        current.map((message) =>
          message.id === messageId ? transform(message) : message,
        ),
      );
      setThreadReplies((current) =>
        current.map((message) =>
          message.id === messageId ? transform(message) : message,
        ),
      );
      setThreadParent((current) =>
        current?.id === messageId ? transform(current) : current,
      );
      setThreadPage((current) =>
        current
          ? {
              ...current,
              messages: current.messages.map((message) =>
                message.id === messageId ? transform(message) : message,
              ),
              parent:
                current.parent.id === messageId
                  ? transform(current.parent)
                  : current.parent,
            }
          : current,
      );
    },
    [],
  );

  const applyEditedMessage = useCallback(
    (message: MessagingMessageDto) => {
      transformMessageEverywhere(message.id, (current) => ({
        ...message,
        replyCount: Math.max(current.replyCount, message.replyCount),
      }));
      setRooms((current) =>
        current.map((room) =>
          room.id === message.roomId && room.lastMessageAt === message.sentAt
            ? { ...room, lastMessageText: message.text }
            : room,
        ),
      );
    },
    [transformMessageEverywhere],
  );

  const removeMessageEverywhere = useCallback(
    (messageId: string) => {
      setMessages((current) =>
        current.filter((message) => message.id !== messageId),
      );
      setThreadReplies((current) =>
        current.filter((message) => message.id !== messageId),
      );
      setThreadPage((current) =>
        current && current.parent.id !== messageId
          ? {
              ...current,
              messages: current.messages.filter(
                (message) => message.id !== messageId,
              ),
            }
          : null,
      );
      setPinnedMessages((current) =>
        current.filter((message) => message.id !== messageId),
      );
      setSavedMessages((current) =>
        current.filter((result) => result.message.id !== messageId),
      );
      setForwardingMessage((current) =>
        current?.id === messageId ? null : current,
      );
      knownThreadReplyIdsRef.current.delete(messageId);
      setEditingMessage((current) => (current?.id === messageId ? null : current));
      setDeletingMessageId((current) => (current === messageId ? null : current));
      setTranslationTarget((current) =>
        current?.messageId === messageId ? null : current,
      );
      if (activeThreadIdRef.current === messageId) closeThread(false);
    },
    [closeThread],
  );

  const openThread = useCallback(
    (message: MessagingMessageDto, focusComposer: boolean) => {
      threadFollowOperationRef.current += 1;
      threadPageOperationRef.current += 1;
      threadSendOperationRef.current += 1;
      const threadId = message.threadId ?? message.id;
      const activeElement =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      threadReturnFocusRef.current =
        activeElement?.closest(".portal-messaging-message-actions")
          ?.querySelector<HTMLElement>(".portal-messaging-message-actions-trigger") ??
        activeElement;
      threadFocusComposerRef.current = focusComposer;
      setProfilePerson(null);
      activeThreadIdRef.current = threadId;
      readThreadIdsRef.current.add(threadId);
      setActiveThreadId(threadId);
      setThreadParent(
        message.id === threadId
          ? message
          : messages.find((item) => item.id === threadId) ?? null,
      );
      setThreadReplies([]);
      setThreadPage(null);
      setThreadLoadError(null);
      setThreadComposerText("");
      setThreadBroadcast(false);
      setThreadLoading(true);
      setThreadLoadingMore(false);
      setThreadFollowing(false);
      setThreadFollowPending(false);
      setThreadSending(false);
      setThreadUnreadCounts((current) => {
        if (!(threadId in current)) return current;
        const next = { ...current };
        delete next[threadId];
        return next;
      });
    },
    [messages],
  );

  const selectRoom = useCallback(
    (roomId: string | null, messageId: string | null = null, updateUrl = true) => {
      const target = roomId && messageId ? { messageId, roomId } : null;
      setNewMessageOpen(false);
      // Reselecting the open room does not refetch, so it must not show the loader.
      const reloads = roomId !== selectedRoomIdRef.current || target !== null;
      stopOwnTyping();
      clearRemoteTyping();
      setComposerMention(null);
      setComposerQuote(null);
      closeThread(false);
      knownThreadReplyIdsRef.current.clear();
      threadCountBaselinesRef.current.clear();
      newThreadReplyIdsRef.current.clear();
      readThreadIdsRef.current.clear();
      setThreadUnreadCounts(
        Object.fromEntries(
          (rooms.find((room) => room.id === roomId)?.unreadThreadIds ?? []).map(
            (threadId) => [threadId, 1],
          ),
        ),
      );
      const nextRoom = rooms.find((room) => room.id === roomId);
      setNewMarker(roomId && nextRoom ? { count: nextRoom.unread, roomId } : null);
      // A summary asked for in one room must never run again in the next one.
      setSummarizeRequest(0);
      selectedRoomIdRef.current = roomId;
      messageTargetRef.current = target;
      setSelectedRoomId(roomId);
      setMessageTarget(target);
      setMessageOpenError(Boolean(messageId && !roomId));
      setPendingJumpMessageId(null);
      setHighlightedMessageId(null);
      setDeletingMessageId(null);
      setTranslationTarget(null);
      setPinnedPanel(false);
      setRoomDocumentsPanel(false);
      setRecordingVoice(false);
      setConversationInfoPanel(false);
      setPinnedMessages([]);
      setForwardingMessage(null);
      setForwardRoomId("");
      setForwardComment("");
      shouldScrollRef.current = false;
      if (reloads) {
        setLoadingMessages(Boolean(roomId));
        // Re-runs the load even when a quick A -> B -> A lands back on the
        // committed room id, which left the loader up with nothing fetching.
        setMessagesRequest((current) => current + 1);
      }

      if (updateUrl) {
        const nextPath = messagingPath(roomId, messageId);
        const currentPath = `${window.location.pathname}${window.location.search}`;
        if (currentPath !== nextPath) window.history.pushState(null, "", nextPath);
      }
    },
    [clearRemoteTyping, closeThread, rooms, setConversationInfoPanel, stopOwnTyping],
  );

  function changeSearchQuery(value: string) {
    setSearchQuery(value);
    setSearchResults([]);
    setSearching(Boolean(value.trim()));
  }

  const applyRooms = useCallback(
    (payload: MessagingRoomListDto) => {
      setSelf(payload.self);
      aiRoomIdsRef.current = new Set(
        payload.rooms
          .filter((room) => room.kind === "ai")
          .map((room) => room.id),
      );
      // A user can hold several OpenMeet AI chats, so every request has to name
      // the one it belongs to rather than relying on a single implicit room.
      aiConversationIdsRef.current = new Map(
        payload.rooms
          .filter((room) => room.kind === "ai" && room.aiConversation)
          .map((room) => [room.id, room.aiConversation!.id]),
      );
      const current = selectedRoomIdRef.current;
      const currentIsAccessible = Boolean(
        current && payload.rooms.some((room) => room.id === current),
      );
      let next = currentIsAccessible ? current : null;

      if (!initialRoomsLoadedRef.current) {
        initialRoomsLoadedRef.current = true;
        if (initialRoomId) {
          next = payload.rooms.some((room) => room.id === initialRoomId)
            ? initialRoomId
            : null;
          if (!next) {
            messageTargetRef.current = null;
            setMessageTarget(null);
            setMessageOpenError(Boolean(initialMessageId));
          }
        } else if (initialMessageId) {
          setMessageOpenError(true);
        } else {
          // Reopen the room the person was last in, like coming back to a Slack channel.
          const last = cache.lastRoomId;
          next = window.matchMedia("(max-width: 768px)").matches
            ? null
            : last && payload.rooms.some((room) => room.id === last)
              ? last
              : payload.rooms[0]?.id ?? null;
        }
        setLoadingMessages(Boolean(next));
        // Load (again) even if messages for this room already finished loading.
        if (next) setMessagesRequest((current) => current + 1);
      } else if (current && !currentIsAccessible) {
        closeThread(false);
        clearRemoteTyping();
        setComposerMention(null);
        const targetWasInRoom = messageTargetRef.current?.roomId === current;
        messageTargetRef.current = null;
        setMessageTarget(null);
        setMessageOpenError(targetWasInRoom);
        setLoadingMessages(false);
        setTranslationTarget((target) =>
          target?.roomId === current ? null : target,
        );
      }

      setRooms(
        payload.rooms.map((room) =>
          room.id === next ? { ...room, mentions: 0, unread: 0 } : room,
        ),
      );
      const nextRoom = payload.rooms.find((room) => room.id === next);
      setThreadUnreadCounts((current) => {
        if (!nextRoom) return {};
        const merged = { ...current };
        for (const threadId of nextRoom.unreadThreadIds) {
          if (!readThreadIdsRef.current.has(threadId) && !(threadId in merged)) {
            merged[threadId] = 1;
          }
        }
        return merged;
      });
      selectedRoomIdRef.current = next;
      setSelectedRoomId(next);
    },
    [cache, clearRemoteTyping, closeThread, initialMessageId, initialRoomId],
  );

  // Paint the last known room list before the first frame; the fetch below
  // then refreshes it in place.
  useLayoutEffect(() => {
    if (access.available && cache.rooms && !initialRoomsLoadedRef.current) applyRooms(cache.rooms);
    // Only on mount: later room lists come from the fetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!access.available) return;
    const controller = new AbortController();
    fetchMessagingRooms(controller.signal)
      .then((payload) => {
        cache.rooms = payload;
        applyRooms(payload);
      })
      .catch((caught) => {
        const message = errorText(caught);
        if (message) setError(message);
      })
      .finally(() => {
        // An aborted load (remount, React dev double effects) must not mark
        // rooms loaded: the room's messages would load, then the real room
        // list would arrive and switch the loader back on for good.
        if (!controller.signal.aborted) setRoomsLoading(false);
      });
    return () => controller.abort();
  }, [access.available, applyRooms, cache]);

  useEffect(() => {
    if (!access.available) return;
    const controller = new AbortController();
    fetchMessagingConversationLists(controller.signal)
      .then((payload) => {
        cache.lists = payload;
        setConversationLists(payload.lists);
        setSelectedConversationListId((current) =>
          current && !payload.lists.some((list) => list.id === current)
            ? null
            : current,
        );
      })
      .catch((caught) => {
        const message = errorText(caught);
        if (message) setError(message);
      });
    return () => controller.abort();
  }, [access.available]);

  useEffect(() => {
    if (!access.available) return;
    const refresh = () => {
      if (document.visibilityState === "visible") {
        void fetchMessagingRooms().then(applyRooms).catch(() => undefined);
      }
    };
    const interval = window.setInterval(refresh, ROOM_REFRESH_INTERVAL_MS);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, [access.available, applyRooms]);

  const markRoomRead = useCallback((roomId: string) => {
    void apiJson<{ roomId: string }>(
      `/api/messaging/rooms/${encodeURIComponent(roomId)}/read`,
      { method: "POST" },
    )
      .then((payload) => {
        setRooms((current) =>
          current.map((room) =>
            room.id === payload.roomId
              ? {
                  ...room,
                  priority: { ...room.priority, markedUnread: false },
                }
              : room,
          ),
        );
      })
      .catch(() => undefined);
    setRooms((current) =>
      current.map((room) =>
        room.id === roomId ? { ...room, mentions: 0, unread: 0 } : room,
      ),
    );
  }, []);

  const applyMessagePage = useCallback(
    (roomId: string, offset: number, page: MessagingMessagePageDto) => {
      recordThreadState(page.messages, offset === 0);
      setMessages((current) =>
        offset === 0 ? page.messages : mergeMessages(page.messages, current),
      );
      setMessagePage(page);
      if (offset === 0) {
        // Refreshing a room painted from cache keeps the reader's place unless
        // they were at the bottom, where new messages should stay in view.
        const restored = restoredRoomRef.current === roomId;
        restoredRoomRef.current = null;
        const scroller = scrollParentOf(messageEndRef.current);
        shouldScrollRef.current = !restored || !scroller || isScrolledToBottom(scroller);
        markRoomRead(roomId);
      }
    },
    [markRoomRead, recordThreadState],
  );

  useEffect(() => {
    if (!selectedRoomId || !access.available || roomsLoading) return;
    const controller = new AbortController();
    const activeTarget =
      messageTarget?.roomId === selectedRoomId ? messageTarget.messageId : null;
    let active = true;
    // A stalled upstream used to leave "Loading messages…" up for good.
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(MESSAGES_LOAD_TIMEOUT_MS)]);

    const request = activeTarget
      ? fetchMessagingMessageWindow(selectedRoomId, activeTarget, signal)
      : fetchMessagingMessages(selectedRoomId, 0, signal);

    request
      .then((payload) => {
        if (!active) return;
        if (activeTarget) {
          const window = payload as MessagingMessageWindowDto;
          if (
            window.targetMessageId !== activeTarget ||
            !window.messages.some((message) => message.id === activeTarget)
          ) {
            throw new Error(copy.cantOpenMessageDetail);
          }
          shouldScrollRef.current = false;
          recordThreadState(window.messages, true);
          setMessages(window.messages);
          setMessagePage(null);
          setPendingJumpMessageId(activeTarget);
          markRoomRead(selectedRoomId);
          return;
        }
        applyMessagePage(selectedRoomId, 0, payload as MessagingMessagePageDto);
      })
      .catch((caught) => {
        if (!active) return;
        const timedOut = caught instanceof DOMException && caught.name === "TimeoutError";
        const message = timedOut ? copy.messagesSlow : errorText(caught);
        if (message) {
          // A room painted from cache keeps those messages on screen.
          if (restoredRoomRef.current !== selectedRoomId) {
            setMessages([]);
            setMessagePage(null);
          }
          if (activeTarget) {
            setPendingJumpMessageId(null);
            setMessageOpenError(true);
          } else {
            setError(message);
          }
        }
      })
      .finally(() => {
        if (active) setLoadingMessages(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [
    access.available,
    applyMessagePage,
    copy.cantOpenMessageDetail,
    copy.messagesSlow,
    markRoomRead,
    messageTarget,
    messagesRequest,
    roomsLoading,
    recordThreadState,
    selectedRoomId,
  ]);

  useEffect(() => {
    if (!activeThreadId || !selectedRoomId || !access.available) return;
    const controller = new AbortController();
    let active = true;
    fetchMessagingThread(selectedRoomId, activeThreadId, 0, controller.signal)
      .then((thread) => {
        if (!active || activeThreadIdRef.current !== activeThreadId) return;
        recordThreadState([thread.parent]);
        recordThreadState(thread.messages);
        const parent = {
          ...thread.parent,
          replyCount: replyCountForParent(
            thread.parent.id,
            thread.parent.replyCount,
          ),
        };
        setThreadParent(parent);
        setThreadReplies((current) => mergeMessages(thread.messages, current));
        setThreadPage({
          ...thread,
          parent,
          total: Math.max(thread.total, parent.replyCount),
        });
        setThreadFollowing(thread.following);
        setThreadLoadError(null);
        setMessages((current) =>
          current.map((message) =>
            message.id === thread.parent.id
              ? {
                  ...thread.parent,
                  replyCount: replyCountForParent(
                    thread.parent.id,
                    thread.parent.replyCount,
                  ),
                }
              : message,
          ),
        );
        setThreadUnreadCounts((current) => {
          if (!(activeThreadId in current)) return current;
          const next = { ...current };
          delete next[activeThreadId];
          return next;
        });
        threadShouldScrollRef.current = true;
      })
      .catch((caught) => {
        if (!active) return;
        const message = errorText(caught);
        setThreadParent(null);
        setThreadReplies([]);
        setThreadPage(null);
        setThreadLoadError(message ?? copy.cantOpenThread);
      })
      .finally(() => {
        if (active) setThreadLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [
    access.available,
    activeThreadId,
    copy.cantOpenThread,
    recordThreadState,
    replyCountForParent,
    selectedRoomId,
  ]);

  useEffect(() => {
    if (!activeThreadId) return;
    const frame = window.requestAnimationFrame(() => {
      if (threadFocusComposerRef.current && threadLoading) return;
      const target = threadFocusComposerRef.current
        ? threadComposerRef.current
        : threadCloseButtonRef.current;
      target?.focus();
      threadFocusComposerRef.current = false;
    });
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !document.querySelector('[role="dialog"][aria-modal="true"]') &&
        !document.querySelector('[role="menu"]')
      ) {
        closeThread();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeThreadId, closeThread, threadLoading]);

  useEffect(() => {
    if (!threadShouldScrollRef.current) return;
    threadShouldScrollRef.current = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    threadEndRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "end",
    });
  }, [threadReplies]);

  useEffect(() => {
    if (!initialRoomsLoadedRef.current) return;
    const openLocation = () => {
      const params = new URLSearchParams(window.location.search);
      const roomId = params.get("room")?.trim().slice(0, 200) || null;
      const messageId = params.get("msg")?.trim().slice(0, 200) || null;
      if (messageId && (!roomId || !rooms.some((room) => room.id === roomId))) {
        selectRoom(null, null, false);
        setMessageOpenError(true);
        return;
      }
      if (roomId && !rooms.some((room) => room.id === roomId)) {
        selectRoom(null, null, false);
        return;
      }
      selectRoom(roomId, messageId, false);
    };
    window.addEventListener("popstate", openLocation);
    return () => window.removeEventListener("popstate", openLocation);
  }, [rooms, selectRoom]);

  useEffect(() => {
    if (!selectedRoomId || !access.available) return;
    // OpenMeet AI threads subscribe too: the reply streams in as edits.
    const aiRoom = aiRoomIdsRef.current.has(selectedRoomId);
    // Pooled: leaving the room or Chat keeps the stream open briefly, so
    // coming straight back does not reconnect.
    const stream = acquireRoomStream(
      `/api/messaging/rooms/${encodeURIComponent(selectedRoomId)}/events`,
    );
    const source = stream.source;
    const onRoomEvent = (event: Event) => {
      try {
        const roomEvent = JSON.parse(
          (event as MessageEvent<string>).data,
        ) as MessagingRoomEventDto;
        if (
          roomEvent.type === "typing.started" ||
          roomEvent.type === "typing.stopped"
        ) {
          applyTypingEvent(roomEvent);
          return;
        }
        if (roomEvent.type === "message.deleted") {
          removeMessageEverywhere(roomEvent.messageId);
          return;
        }

        const { message } = roomEvent;
        // In an AI thread the send request returns the person's own message
        // (replacing the optimistic one); taking it here too would show it twice.
        if (aiRoom && message.sender.id === self?.rcUserId) return;
        // Joins, leaves, adds and removes change the header member count.
        if (
          roomEvent.type === "message.created" &&
          message.system &&
          ["user-added", "user-joined", "user-left", "user-removed"].includes(message.system.type)
        ) {
          setMembersVersion((current) => current + 1);
        }
        setPinnedMessages((current) => updatePinnedCollection(current, message));
        setSavedMessages((current) =>
          current.flatMap((result) => {
            if (result.message.id !== message.id) return [result];
            return message.starred ? [{ ...result, message }] : [];
          }),
        );
        const isThreadReply = Boolean(message.threadId);
        const newlyObservedReply = isThreadReply ? registerThreadReply(message) : false;
        const created = isThreadReply
          ? newlyObservedReply
          : roomEvent.type === "message.created";
        const visibleInChannel = !isThreadReply || message.showInChannel;

        if (message.threadId) {
          if (activeThreadIdRef.current === message.threadId) {
            setThreadReplies((current) => mergeMessages(current, [message]));
            setThreadUnreadCounts((current) => {
              if (!(message.threadId! in current)) return current;
              const next = { ...current };
              delete next[message.threadId!];
              return next;
            });
            if (newlyObservedReply) threadShouldScrollRef.current = true;
          } else if (newlyObservedReply && message.sender.id !== self?.rcUserId) {
            readThreadIdsRef.current.delete(message.threadId);
            setThreadUnreadCounts((current) => ({
              ...current,
              [message.threadId!]: (current[message.threadId!] ?? 0) + 1,
            }));
          }
        } else {
          const normalizedParent = {
            ...message,
            replyCount: replyCountForParent(message.id, message.replyCount),
          };
          setMessages((current) => mergeMessages(current, [normalizedParent]));
          setThreadParent((current) =>
            current?.id === message.id ? normalizedParent : current,
          );
        }

        if (visibleInChannel && isThreadReply) {
          setMessages((current) => mergeMessages(current, [message]));
        }
        if (created && visibleInChannel && !messageTargetRef.current) {
          shouldScrollRef.current = true;
        }
        setRooms((current) =>
          current.map((room) => {
            const isLatest =
              room.lastMessageAt === message.sentAt ||
              (created && (!room.lastMessageAt || room.lastMessageAt < message.sentAt));
            if (!visibleInChannel || room.id !== message.roomId || !isLatest) return room;
            return {
              ...room,
              lastMessageAt: message.sentAt,
              lastMessageText: message.text,
              ...(created ? { mentions: 0, unread: 0 } : {}),
            };
          }),
        );
        if (created && visibleInChannel && document.visibilityState === "visible") {
          if (readReceiptTimerRef.current) {
            window.clearTimeout(readReceiptTimerRef.current);
          }
          readReceiptTimerRef.current = window.setTimeout(() => {
            void fetch(
              `/api/messaging/rooms/${encodeURIComponent(message.roomId)}/read`,
              { method: "POST" },
            ).catch(() => undefined);
            readReceiptTimerRef.current = null;
          }, 2_000);
        }
      } catch {
        // EventSource reconnects automatically; a malformed event is non-fatal.
      }
    };
    const onUpstreamError = (event: Event) => {
      try {
        const payload = JSON.parse((event as MessageEvent<string>).data) as { message?: string };
        if (payload.message) setError(payload.message);
      } catch {
        // EventSource reconnects automatically; a malformed advisory is non-fatal.
      }
    };
    source.addEventListener("message", onRoomEvent);
    source.addEventListener("upstream-error", onUpstreamError);
    return () => {
      source.removeEventListener("message", onRoomEvent);
      source.removeEventListener("upstream-error", onUpstreamError);
      stream.release();
      if (readReceiptTimerRef.current) {
        window.clearTimeout(readReceiptTimerRef.current);
        readReceiptTimerRef.current = null;
        void fetch(
          `/api/messaging/rooms/${encodeURIComponent(selectedRoomId)}/read`,
          { method: "POST" },
        ).catch(() => undefined);
      }
    };
  }, [
    access.available,
    applyTypingEvent,
    registerThreadReply,
    removeMessageEverywhere,
    replyCountForParent,
    selectedRoomId,
    self?.rcUserId,
  ]);

  // Before paint, so a room never flashes at the wrong scroll position.
  useLayoutEffect(() => {
    if (!shouldScrollRef.current) return;
    shouldScrollRef.current = false;
    const saved = pendingScrollRef.current;
    pendingScrollRef.current = null;
    const scroller = scrollParentOf(messageEndRef.current);
    if (saved && !saved.atBottom && scroller) {
      scroller.scrollTop = saved.top;
      return;
    }
    messageEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  // Paint the room's last known messages at once; the fetch above refreshes them.
  useLayoutEffect(() => {
    if (!selectedRoomId || messageTargetRef.current?.roomId === selectedRoomId) {
      restoredRoomRef.current = null;
      return;
    }
    const snapshot = cache.roomSnapshot(selectedRoomId);
    if (!snapshot) {
      restoredRoomRef.current = null;
      return;
    }
    restoredRoomRef.current = selectedRoomId;
    pendingScrollRef.current = cache.scroll.get(selectedRoomId) ?? null;
    shouldScrollRef.current = true;
    setMessages(snapshot.messages);
    setMessagePage(snapshot.page);
    setLoadingMessages(false);
  }, [cache, selectedRoomId]);

  // Keep the open room's snapshot current (live events included).
  useEffect(() => {
    if (!selectedRoomId || loadingMessages || messageTarget) return;
    cache.saveRoomSnapshot(selectedRoomId, messages, messagePage);
  }, [cache, loadingMessages, messagePage, messageTarget, messages, selectedRoomId]);

  // Remember where the reader was in each room.
  useEffect(() => {
    const scroller = scrollParentOf(messageEndRef.current);
    if (!scroller || !selectedRoomId) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const roomId = selectedRoomIdRef.current;
        if (roomId) cache.scroll.set(roomId, { atBottom: isScrolledToBottom(scroller), top: scroller.scrollTop });
      });
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [cache, selectedRoomId, loadingMessages]);

  // One draft per room: switching rooms (or leaving Chat) keeps what was typed.
  useLayoutEffect(() => {
    const previous = draftRoomRef.current;
    if (previous === selectedRoomId) return;
    if (previous) {
      const text = composerTextRef.current;
      if (text.trim()) cache.drafts.set(previous, text);
      else cache.drafts.delete(previous);
    }
    draftRoomRef.current = selectedRoomId;
    if (!selectedRoomId) return;
    cache.lastRoomId = selectedRoomId;
    // A prompt carried in from Home seeds the first room; do not replace it.
    if (previous === null && composerTextRef.current) return;
    setComposerText(cache.drafts.get(selectedRoomId) ?? "");
  }, [cache, selectedRoomId]);

  useEffect(() => {
    composerTextRef.current = composerText;
  }, [composerText]);

  useEffect(
    () => () => {
      const roomId = draftRoomRef.current;
      if (!roomId) return;
      const text = composerTextRef.current;
      if (text.trim()) cache.drafts.set(roomId, text);
      else cache.drafts.delete(roomId);
    },
    [cache],
  );

  const registerMessageNode = useCallback(
    (messageId: string, node: HTMLElement | null) => {
      if (node) messageNodesRef.current.set(messageId, node);
      else messageNodesRef.current.delete(messageId);
    },
    [],
  );

  useEffect(() => {
    if (!pendingJumpMessageId) return;
    const node = messageNodesRef.current.get(pendingJumpMessageId);
    if (!node) {
      setPendingJumpMessageId(null);
      setMessageOpenError(true);
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      node.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "center",
      });
      setHighlightedMessageId(pendingJumpMessageId);
      setPendingJumpMessageId(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [messages, pendingJumpMessageId]);

  useEffect(() => {
    if (!highlightedMessageId) return;
    const timer = window.setTimeout(() => setHighlightedMessageId(null), 2_200);
    return () => window.clearTimeout(timer);
  }, [highlightedMessageId]);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!query) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setSearching(true);
      fetchMessagingSearch(query, undefined, controller.signal)
        .then((payload) => setSearchResults(payload.results))
        .catch((caught) => {
          const message = errorText(caught);
          if (message) setError(message);
        })
        .finally(() => setSearching(false));
    }, 300);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  // Rendered mentions need a username -> display name map for every colleague, not just
  // the ones whose picker or member list happens to be open. The org directory is small
  // for the pilot, so load it once on mount purely for rendering.
  useEffect(() => {
    const controller = new AbortController();
    apiJson<{ people: MessagingDirectoryPersonDto[] }>("/api/messaging/directory?q=", {
      signal: controller.signal,
    })
      .then((payload) => setMentionDirectory(payload.people))
      .catch(() => {
        // Non-fatal: mentions fall back to rendering the raw @username.
      });
    return () => controller.abort();
  }, []);

  const activeMentionQuery = composerMention?.query ?? null;
  const activeMentionSurface = composerMention?.surface ?? null;

  useEffect(() => {
    if (!selectedRoomId || activeMentionQuery === null || !activeMentionSurface) return;
    const query = activeMentionQuery;
    const surface = activeMentionSurface;
    const controller = new AbortController();
    const requestId = ++mentionRequestRef.current;
    const timer = window.setTimeout(() => {
      apiJson<MessagingMentionListDto>(
        `/api/messaging/rooms/${encodeURIComponent(selectedRoomId)}/mentions?q=${encodeURIComponent(query)}`,
        { signal: controller.signal },
      )
        .then((payload) => {
          if (mentionRequestRef.current !== requestId) return;
          setComposerMention((current) =>
            current?.query === query && current.surface === surface
              ? {
                  ...current,
                  activeIndex: Math.min(
                    current.activeIndex,
                    Math.max(0, payload.suggestions.length - 1),
                  ),
                  loading: false,
                  suggestions: payload.suggestions,
                }
              : current,
          );
        })
        .catch((caught) => {
          if (
            mentionRequestRef.current !== requestId ||
            (caught instanceof DOMException && caught.name === "AbortError")
          ) {
            return;
          }
          setComposerMention((current) =>
            current?.query === query && current.surface === surface
              ? { ...current, loading: false, suggestions: [] }
              : current,
          );
        });
    }, 180);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [activeMentionQuery, activeMentionSurface, selectedRoomId]);

  useEffect(() => {
    if (!browseDialog) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setBrowseLoading(true);
      apiJson<MessagingPublicChannelListDto>(
        `/api/messaging/channels/browse?query=${encodeURIComponent(browseQuery.trim())}`,
        { signal: controller.signal },
      )
        .then((payload) => setPublicChannels(payload.channels))
        .catch((caught) => {
          const message = errorText(caught);
          if (message) setError(message);
        })
        .finally(() => setBrowseLoading(false));
    }, 250);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [browseDialog, browseQuery]);

  useEffect(() => {
    if (
      !addMembersDialog &&
      !browseDialog &&
      !conversationInfoPanel &&
      !pinnedPanel &&
      !roomDocumentsPanel &&
      !mentionsPanel &&
      !savedPanel &&
      !forwardingMessage &&
      !settingsRoomId &&
      !conversationListsDialog &&
      !conversationActionConfirmation
    ) {
      return;
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        if (
          joiningChannelId ||
          forwardPending ||
          settingsSaving ||
          conversationListSaving ||
          conversationActionPending
        ) {
          return;
        }
        setAddMembersDialog(false);
        setBrowseDialog(false);
        setConversationInfoPanel(false);
        setMentionsPanel(false);
        setPinnedPanel(false);
        setRoomDocumentsPanel(false);
        setSavedPanel(false);
        setForwardingMessage(null);
        setForwardRoomId("");
        setForwardComment("");
        setConversationListsDialog(false);
        setEditingConversationListId(null);
        setEditingConversationListName("");
        setConversationActionConfirmation(null);
        roomMembersOperationRef.current += 1;
        setSettingsRoomId(null);
        setRoomMembers([]);
        setRoomMembersLoading(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    addMembersDialog,
    browseDialog,
    conversationInfoPanel,
    conversationActionConfirmation,
    conversationActionPending,
    conversationListSaving,
    conversationListsDialog,
    forwardingMessage,
    forwardPending,
    joiningChannelId,
    mentionsPanel,
    pinnedPanel,
    roomDocumentsPanel,
    savedPanel,
    setConversationInfoPanel,
    settingsRoomId,
    settingsSaving,
  ]);

  function uploadErrorMessage(caught: unknown) {
    if (caught instanceof MessagingUploadRequestError) {
      if (caught.status === 413) return copy.uploadTooLarge;
      if (caught.status === 415) return copy.uploadUnsupported;
      if (caught.status === 429) return copy.uploadRateLimited;
      return caught.message || copy.uploadFailed;
    }
    return errorText(caught) ?? copy.uploadFailed;
  }

  /**
   * Uploads one file. With `caption` undefined the composer text goes along
   * as the caption and is cleared on success; pass "" to send the file alone.
   * Returns whether the upload succeeded.
   */
  async function uploadFile(
    file: File,
    surface: UploadState["surface"],
    caption?: string,
  ): Promise<boolean> {
    if (!selectedRoomId || aiRoomIdsRef.current.has(selectedRoomId)) return false;
    if (file.size > MESSAGING_MAX_UPLOAD_BYTES) {
      setError(copy.uploadTooLarge);
      return false;
    }
    const roomId = selectedRoomId;
    const threadId = surface === "thread" ? activeThreadId : null;
    if (surface === "thread" && (!threadId || !threadParent)) return false;
    const composerValue = surface === "thread" ? threadComposerText : composerText;
    const text = caption === undefined ? composerValue : caption;
    const body = new FormData();
    body.set("file", file, file.name || "pasted-image.png");
    if (text.trim()) body.set("text", outgoingMessageText(text.trim()));
    if (threadId) {
      body.set("threadId", threadId);
      body.set("broadcast", String(threadBroadcast));
    }
    setError(null);
    stopOwnTyping();
    setComposerMention(null);
    setUploadState({ fileName: file.name || "image", percent: 0, surface });
    try {
      await uploadMessagingFileRequest(
        `/api/messaging/rooms/${encodeURIComponent(roomId)}/uploads`,
        body,
        (percent) =>
          setUploadState((current) =>
            current?.surface === surface ? { ...current, percent } : current,
          ),
      );
      // File messages enter both the timeline and an open thread through the
      // existing Rocket.Chat SSE merge. Avoid a second optimistic copy here.
      if (surface === "thread") {
        threadShouldScrollRef.current = true;
        if (caption === undefined) {
          setThreadComposerText((current) => (current === composerValue ? "" : current));
        }
      } else {
        shouldScrollRef.current = true;
        if (caption === undefined) {
          setComposerText((current) => (current === composerValue ? "" : current));
        }
      }
      return true;
    } catch (caught) {
      setError(uploadErrorMessage(caught));
      return false;
    } finally {
      setUploadState(null);
      window.requestAnimationFrame(() => {
        if (surface === "thread") threadComposerRef.current?.focus();
        else composerRef.current?.focus();
      });
    }
  }

  /** Files dropped, pasted or picked wait as chips until the message is sent. */
  function queueUploads(files: readonly File[], surface: UploadState["surface"]) {
    if (!files.length || !selectedRoomId || aiRoomIdsRef.current.has(selectedRoomId)) return;
    const accepted: PendingUpload[] = [];
    for (const file of files) {
      if (file.size > MESSAGING_MAX_UPLOAD_BYTES) {
        setError(copy.uploadTooLarge);
        continue;
      }
      accepted.push({
        file,
        id: crypto.randomUUID(),
        previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
        surface,
      });
    }
    if (!accepted.length) return;
    setPendingUploads((current) => {
      const next = [...current, ...accepted];
      for (const dropped of next.slice(MAX_PENDING_UPLOADS)) {
        if (dropped.previewUrl) URL.revokeObjectURL(dropped.previewUrl);
      }
      return next.slice(0, MAX_PENDING_UPLOADS);
    });
    window.requestAnimationFrame(() => {
      if (surface === "thread") threadComposerRef.current?.focus();
      else composerRef.current?.focus();
    });
  }

  function removePendingUpload(id: string) {
    setPendingUploads((current) => {
      const removed = current.find((entry) => entry.id === id);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      return current.filter((entry) => entry.id !== id);
    });
  }

  /** Sends queued files in order; the first carries the composer text. */
  async function sendPendingUploads(surface: UploadState["surface"]) {
    const queued = pendingUploads.filter((entry) => entry.surface === surface);
    let first = true;
    for (const entry of queued) {
      setUploadingId(entry.id);
      const sent = await uploadFile(entry.file, surface, first ? undefined : "");
      if (!sent) {
        setPendingUploads((current) =>
          current.map((candidate) =>
            candidate.id === entry.id ? { ...candidate, error: copy.uploadFailed } : candidate,
          ),
        );
        break;
      }
      first = false;
      removePendingUpload(entry.id);
    }
    setUploadingId(null);
  }

  function chooseUpload(event: ChangeEvent<HTMLInputElement>, surface: UploadState["surface"]) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    queueUploads(files, surface);
  }

  function pasteUpload(
    event: ClipboardEvent<HTMLElement>,
    surface: UploadState["surface"],
  ) {
    const files = Array.from(event.clipboardData.files);
    if (!files.length) return;
    event.preventDefault();
    queueUploads(files, surface);
  }

  function dragUpload(
    event: DragEvent<HTMLDivElement>,
    surface: UploadState["surface"],
  ) {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setDragSurface(surface);
  }

  function leaveUpload(event: DragEvent<HTMLDivElement>) {
    const destination = event.relatedTarget;
    if (destination instanceof Node && event.currentTarget.contains(destination)) return;
    setDragSurface(null);
  }

  function dropUpload(
    event: DragEvent<HTMLDivElement>,
    surface: UploadState["surface"],
  ) {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    setDragSurface(null);
    queueUploads(Array.from(event.dataTransfer.files), surface);
  }

  // Restore raw Rocket.Chat usernames in "@Display Name" tokens so Rocket.Chat
  // still registers the mentions. Explicit picker choices take precedence over
  // the directory-derived map on display-name collisions.
  function outgoingMessageText(text: string) {
    const merged = new Map([...mentionUsernames, ...chosenMentionsRef.current]);
    return serializeMessagingMentions(text, merged);
  }

  function aiConversationIdForRoom(roomId: string) {
    return aiConversationIdsRef.current.get(roomId);
  }

  /**
   * Cards hang under the message that produced them. Joining proposals by id at
   * render time means a status change (confirmed, failed, expired) updates the
   * card without touching the message it is anchored to.
   */
  function aiCardsForMessage(messageId: string) {
    return aiCards.attachments
      .filter((attachment) => attachment.rcMessageId === messageId)
      .map((attachment) => ({
        draft: attachment.draft,
        id: attachment.id,
        kind: attachment.kind,
        proposal:
          aiCards.proposals.find((proposal) => proposal.id === attachment.proposalId) ??
          null,
      }));
  }

  const loadAiCards = useCallback(async (conversationId: string | undefined) => {
    if (!conversationId) {
      setAiCards(EMPTY_AI_CARDS);
      return;
    }
    try {
      const payload = await apiJson<AiConversationCards>(
        `/api/messaging/ai/cards?conversationId=${encodeURIComponent(conversationId)}`,
      );
      setAiCards(payload);
    } catch {
      // Cards are supplementary. Losing them must not blank the conversation
      // the employee is reading.
      setAiCards(EMPTY_AI_CARDS);
    }
  }, []);

  // Cards are keyed to the thread, so they reload whenever the selected AI room
  // changes, and are cleared entirely for non-AI rooms. Keying on message count
  // also picks up cards created by the turn that just completed.
  useEffect(() => {
    if (!selectedRoomId || !aiRoomIdsRef.current.has(selectedRoomId)) {
      setAiCards(EMPTY_AI_CARDS);
      return;
    }
    void loadAiCards(aiConversationIdsRef.current.get(selectedRoomId));
  }, [loadAiCards, messages.length, selectedRoomId]);

  async function confirmAiProposal(proposalId: string) {
    if (aiProposalPendingId) return;
    setAiProposalPendingId(proposalId);
    setError(null);
    try {
      await apiJson(`/api/messaging/ai/proposals/${encodeURIComponent(proposalId)}`, {
        method: "POST",
      });
    } catch (cause) {
      const message = errorText(cause);
      if (message) setError(message);
    } finally {
      setAiProposalPendingId(null);
      // Re-read rather than patching optimistically: confirmation can end in
      // executed OR failed, and the card must show which.
      await loadAiCards(
        selectedRoomIdRef.current
          ? aiConversationIdForRoom(selectedRoomIdRef.current)
          : undefined,
      );
    }
  }

  async function discardAiProposal(proposalId: string) {
    if (aiProposalPendingId) return;
    setAiProposalPendingId(proposalId);
    setError(null);
    try {
      await apiJson(`/api/messaging/ai/proposals/${encodeURIComponent(proposalId)}`, {
        method: "DELETE",
      });
    } catch (cause) {
      const message = errorText(cause);
      if (message) setError(message);
    } finally {
      setAiProposalPendingId(null);
      await loadAiCards(
        selectedRoomIdRef.current
          ? aiConversationIdForRoom(selectedRoomIdRef.current)
          : undefined,
      );
    }
  }

  async function createAiChat() {
    if (aiChatPending) return;
    setAiChatPending(true);
    setError(null);
    try {
      const payload = await apiJson<{ room: MessagingRoomDto }>("/api/messaging/ai/conversations",
        { body: JSON.stringify({}), method: "POST" },
      );
      // Merge the new thread in rather than refetching the whole list, so the
      // sidebar does not flash while the user is mid-thought.
      setRooms((current) => [
        payload.room,
        ...current.filter((room) => room.id !== payload.room.id),
      ]);
      aiRoomIdsRef.current = new Set([...aiRoomIdsRef.current, payload.room.id]);
      if (payload.room.aiConversation) {
        aiConversationIdsRef.current.set(
          payload.room.id,
          payload.room.aiConversation.id,
        );
      }
      selectRoom(payload.room.id);
    } catch (cause) {
      const message = errorText(cause);
      if (message) setError(message);
    } finally {
      setAiChatPending(false);
    }
  }

  async function renameAiChat(room: MessagingRoomDto, nextTitle: string) {
    const conversationId = room.aiConversation?.id;
    const title = nextTitle.trim();
    if (!conversationId || !title || title === room.displayName) return;
    setError(null);
    const previous = room.displayName;
    const applyTitle = (value: string, setByUser: boolean) =>
      setRooms((current) =>
        current.map((entry) =>
          entry.id === room.id
            ? {
                ...entry,
                aiConversation: entry.aiConversation
                  ? { ...entry.aiConversation, title: value, titleSetByUser: setByUser }
                  : entry.aiConversation,
                displayName: value,
              }
            : entry,
        ),
      );
    // Optimistic: the row reads the new name at once and reverts on failure.
    applyTitle(title, true);
    try {
      await apiJson(
        `/api/messaging/ai/conversations/${encodeURIComponent(conversationId)}`,
        { body: JSON.stringify({ title }), method: "PATCH" },
      );
    } catch (cause) {
      applyTitle(previous, Boolean(room.aiConversation?.titleSetByUser));
      const message = errorText(cause);
      if (message) setError(message);
    }
  }

  async function archiveAiChat(room: MessagingRoomDto) {
    const conversationId = room.aiConversation?.id;
    if (!conversationId || aiChatPending) return;
    setAiChatPending(true);
    setError(null);
    try {
      await apiJson(
        `/api/messaging/ai/conversations/${encodeURIComponent(conversationId)}`,
        { method: "DELETE" },
      );
      const remaining = rooms.filter((entry) => entry.id !== room.id);
      setRooms(remaining);
      aiRoomIdsRef.current.delete(room.id);
      aiConversationIdsRef.current.delete(room.id);
      toast.success(copy.aiThreadArchived.replace("{title}", room.displayName));
      if (selectedRoomIdRef.current === room.id) {
        // null is the"nothing selected" state; an empty string would be
        // treated as a real room id and select a conversation that cannot load.
        const nextAiRoom = remaining
          .filter((entry) => entry.kind === "ai")
          .sort((left, right) => aiThreadActivity(right).localeCompare(aiThreadActivity(left)))[0];
        selectRoom(nextAiRoom?.id ?? remaining[0]?.id ?? null);
      }
    } catch (cause) {
      const message = errorText(cause);
      if (message) setError(message);
    } finally {
      setAiChatPending(false);
    }
  }

  async function sendMessage() {
    if (pendingUploads.some((entry) => entry.surface === "timeline")) {
      if (!uploadState) await sendPendingUploads("timeline");
      return;
    }
    const text = composerText.trim();
    if (!selectedRoomId || !text || sending || uploadState) return;
    const roomId = selectedRoomId;
    stopOwnTyping();
    setComposerMention(null);
    setSending(true);
    setError(null);
    let optimisticMessageId: string | null = null;
    try {
      if (aiRoomIdsRef.current.has(roomId)) {
        optimisticMessageId = `local-ai-${crypto.randomUUID()}`;
        const optimisticMessage: MessagingMessageDto = {
          ai: null,
          attachments: [],
          editedAt: null,
          files: [],
          id: optimisticMessageId,
          md: [],
          mentions: [],
          pinned: false,
          reactions: {},
          replyCount: 0,
          roomId,
          sender: {
            id: self?.rcUserId ?? "local-current-user",
            name: self?.name ?? "",
            username: self?.rcUsername ?? "",
          },
          sentAt: new Date().toISOString(),
          showInChannel: false,
          system: null,
          starred: false,
          text,
          threadId: null,
          urls: [],
        };
        shouldScrollRef.current = true;
        setMessages((current) => mergeMessages(current, [optimisticMessage]));
        const firstExchange = !rooms.find((room) => room.id === roomId)?.lastMessageAt;
        const payload = await apiJson<{
          assistantMessage: MessagingMessageDto;
          room?: MessagingRoomDto;
          userMessage: MessagingMessageDto;
        }>("/api/messaging/ai/room", {
          // Name the thread explicitly. Without it the server falls back to the
          // most recently active chat, so a message typed here could land in a
          // different one.
          body: JSON.stringify({
            conversationId: aiConversationIdForRoom(roomId),
            text,
          }),
          method: "POST",
        });
        if (selectedRoomIdRef.current === roomId) {
          shouldScrollRef.current = true;
          setMessages((current) =>
            mergeMessages(
              current.filter((message) => message.id !== optimisticMessageId),
              [payload.userMessage, payload.assistantMessage],
            ),
          );
          setComposerText("");
          setComposerQuote(null);
        }
        setRooms((current) =>
          current.map((room) =>
            room.id === roomId
              ? {
                  ...room,
                  // The server names a thread from its first exchange.
                  aiConversation: payload.room?.aiConversation ?? room.aiConversation,
                  displayName: payload.room?.displayName || room.displayName,
                  lastMessageAt: payload.assistantMessage.sentAt,
                  lastMessageText: payload.assistantMessage.text,
                }
              : room,
          ),
        );
        // The server names a new thread after it answers; pick the name up
        // sooner than the room list poll would.
        const conversationId = payload.room?.aiConversation?.id;
        if (firstExchange && conversationId && !payload.room?.aiConversation?.titleSetByUser) {
          for (const delay of [4_000, 9_000]) {
            window.setTimeout(() => {
              void apiJson<{ room: MessagingRoomDto }>(
                `/api/messaging/ai/room?conversationId=${encodeURIComponent(conversationId)}`,
              )
                .then(({ room: named }) =>
                  setRooms((current) =>
                    current.map((room) =>
                      room.id === roomId && named.displayName
                        ? { ...room, aiConversation: named.aiConversation ?? room.aiConversation, displayName: named.displayName }
                        : room,
                    ),
                  ),
                )
                .catch(() => undefined);
            }, delay);
          }
        }
        return;
      }
      const payload = await apiJson<{ agent?: MeetingAgentAskResult; message: MessagingMessageDto }>(
        `/api/messaging/rooms/${encodeURIComponent(roomId)}/messages`,
        {
          body: JSON.stringify({ text: outgoingMessageText(text) }),
          method: "POST",
        },
      );
      meetingAgentRuns.track(payload.agent);
      if (selectedRoomIdRef.current === roomId) {
        shouldScrollRef.current = true;
        setMessages((current) => mergeMessages(current, [payload.message]));
        setComposerText("");
        setComposerQuote(null);
        const agentNotice = meetingAgentNotice(payload.agent);
        if (agentNotice) setError(agentNotice);
      }
      setRooms((current) =>
        current.map((room) =>
          room.id === roomId
            ? {
                ...room,
                lastMessageAt: payload.message.sentAt,
                lastMessageText: payload.message.text,
              }
            : room,
        ),
      );
    } catch (caught) {
      if (optimisticMessageId && selectedRoomIdRef.current === roomId) {
        setMessages((current) =>
          current.filter((message) => message.id !== optimisticMessageId),
        );
      }
      if (selectedRoomIdRef.current === roomId) {
        setError(errorText(caught));
      }
    } finally {
      setSending(false);
    }
  }

  async function startRoomCall(mode: "audio" | "video", target?: MessagingRoomDto) {
    const roomId = target?.id ?? selectedRoomId;
    if (!roomId || startingCallRef.current) return;
    const room = target ?? rooms.find((candidate) => candidate.id === roomId);
    const controller = new AbortController();
    callAbortRef.current = controller;
    startingCallRef.current = true;
    setStartingCall(mode);
    setError(null);
    // The call is real: this creates a meeting and posts its link into the
    // room. The overlay covers that round trip instead of a bare spinner and
    // hands off to the meeting as soon as the link exists.
    setActiveCall({
      meetingHref: null,
      mode,
      peerAvatarUrl: room?.peerUserIds[0]
        ? `/api/profile/avatar/messaging/${encodeURIComponent(room.peerUserIds[0])}`
        : null,
      peerName: room?.displayName ?? "",
      reason: null,
      roomId,
      stage: "outgoing-ringing",
    });
    try {
      const payload = await apiJson<{
        meeting: {
          href: string;
          id: string;
          mode: "audio" | "video";
          slug: string;
          title: string;
        };
        message: MessagingMessageDto | null;
      }>(
        `/api/messaging/rooms/${encodeURIComponent(roomId)}/calls`,
        {
          body: JSON.stringify({ mode }),
          method: "POST",
          signal: controller.signal,
        },
      );
      const sentMessage = payload.message;
      if (sentMessage && selectedRoomIdRef.current === roomId) {
        shouldScrollRef.current = true;
        setMessages((current) =>
          mergeMessages(current, [sentMessage]),
        );
        setRooms((current) =>
          current.map((room) =>
            room.id === roomId
              ? {
                  ...room,
                  lastMessageAt: sentMessage.sentAt,
                  lastMessageText: sentMessage.text,
                }
              : room,
          ),
        );
      }
      setActiveCall((current) =>
        current && current.roomId === roomId
          ? { ...current, meetingHref: payload.meeting.href, stage: "connected" }
          : current,
      );
      router.push(payload.meeting.href);
    } catch (caught) {
      const message = errorText(caught);
      // A cancelled call aborts the request; the overlay is already dismissed.
      if (message) {
        setError(message);
        setActiveCall((current) =>
          current && current.roomId === roomId
            ? { ...current, reason: message, stage: "ended" }
            : current,
        );
      }
    } finally {
      if (callAbortRef.current === controller) callAbortRef.current = null;
      startingCallRef.current = false;
      setStartingCall(null);
    }
  }

  function dismissActiveCall() {
    callAbortRef.current?.abort();
    callAbortRef.current = null;
    setActiveCall(null);
  }

  async function sendThreadMessage() {
    if (pendingUploads.some((entry) => entry.surface === "thread")) {
      if (!uploadState) await sendPendingUploads("thread");
      return;
    }
    const text = threadComposerText.trim();
    if (
      !selectedRoomId ||
      !activeThreadId ||
      !text ||
      threadSending ||
      uploadState
    ) {
      return;
    }
    const operationId = ++threadSendOperationRef.current;
    const roomId = selectedRoomId;
    const threadId = activeThreadId;
    stopOwnTyping();
    setComposerMention(null);
    setThreadSending(true);
    setError(null);
    try {
      const payload = await apiJson<{ message: MessagingMessageDto }>(
        `/api/messaging/rooms/${encodeURIComponent(roomId)}/threads/${encodeURIComponent(threadId)}`,
        {
          body: JSON.stringify({ broadcast: threadBroadcast, text: outgoingMessageText(text) }),
          method: "POST",
        },
      );
      if (
        threadSendOperationRef.current !== operationId ||
        selectedRoomIdRef.current !== roomId ||
        activeThreadIdRef.current !== threadId
      ) {
        return;
      }
      const newlyObserved = registerThreadReply(payload.message);
      threadShouldScrollRef.current = true;
      setThreadReplies((current) => mergeMessages(current, [payload.message]));
      // Rocket.Chat automatically follows a thread once the viewer participates.
      // Reflect that immediately instead of leaving the follow control stale until
      // the next thread fetch.
      setThreadFollowing(true);
      setThreadPage((current) =>
        current
          ? {
              ...current,
              following: true,
              ...(newlyObserved
                ? { total: Math.max(current.total + 1, current.messages.length + 1) }
                : {}),
            }
          : current,
      );
      if (payload.message.showInChannel) {
        shouldScrollRef.current = true;
        setMessages((current) => mergeMessages(current, [payload.message]));
        setRooms((current) =>
          current.map((room) =>
            room.id === roomId
              ? {
                  ...room,
                  lastMessageAt: payload.message.sentAt,
                  lastMessageText: payload.message.text,
                }
              : room,
          ),
        );
      }
      setThreadComposerText("");
    } catch (caught) {
      if (threadSendOperationRef.current === operationId) {
        setError(errorText(caught));
      }
    } finally {
      if (threadSendOperationRef.current === operationId) {
        setThreadSending(false);
        if (
          selectedRoomIdRef.current === roomId &&
          activeThreadIdRef.current === threadId
        ) {
          window.requestAnimationFrame(() => threadComposerRef.current?.focus());
        }
      }
    }
  }

  async function toggleThreadFollowing() {
    if (
      !selectedRoomId ||
      !activeThreadId ||
      !threadParent ||
      threadFollowPending
    ) {
      return;
    }
    const operationId = ++threadFollowOperationRef.current;
    const roomId = selectedRoomId;
    const threadId = activeThreadId;
    const follow = !threadFollowing;
    setThreadFollowPending(true);
    setError(null);
    try {
      const payload = await apiJson<{
        following: boolean;
        roomId: string;
        threadId: string;
      }>(
        `/api/messaging/rooms/${encodeURIComponent(roomId)}/threads/${encodeURIComponent(threadId)}`,
        {
          body: JSON.stringify({ follow }),
          method: "PATCH",
        },
      );
      if (
        threadFollowOperationRef.current !== operationId ||
        selectedRoomIdRef.current !== roomId ||
        activeThreadIdRef.current !== payload.threadId
      ) {
        return;
      }
      setThreadFollowing(payload.following);
      setThreadPage((current) =>
        current ? { ...current, following: payload.following } : current,
      );
    } catch (caught) {
      if (threadFollowOperationRef.current === operationId) {
        setError(errorText(caught));
      }
    } finally {
      if (threadFollowOperationRef.current === operationId) {
        setThreadFollowPending(false);
      }
    }
  }

  async function loadMoreThreadReplies() {
    if (
      !selectedRoomId ||
      !activeThreadId ||
      !threadPage?.hasMore ||
      threadLoadingMore
    ) {
      return;
    }
    const operationId = ++threadPageOperationRef.current;
    const roomId = selectedRoomId;
    const threadId = activeThreadId;
    setThreadLoadingMore(true);
    try {
      const nextOffset = threadPage.offset + threadPage.count;
      const page = await fetchMessagingThread(roomId, threadId, nextOffset);
      if (
        threadPageOperationRef.current !== operationId ||
        selectedRoomIdRef.current !== roomId ||
        activeThreadIdRef.current !== threadId
      ) {
        return;
      }
      recordThreadState(page.messages);
      const parent = {
        ...page.parent,
        replyCount: replyCountForParent(page.parent.id, page.parent.replyCount),
      };
      setThreadParent(parent);
      setThreadReplies((current) => mergeMessages(current, page.messages));
      setThreadPage(page);
      setThreadFollowing(page.following);
    } catch (caught) {
      if (threadPageOperationRef.current === operationId) {
        setError(errorText(caught));
      }
    } finally {
      if (threadPageOperationRef.current === operationId) {
        setThreadLoadingMore(false);
      }
    }
  }

  function startEditingMessage(
    message: MessagingMessageDto,
    surface: EditingMessageState["surface"],
  ) {
    if (editPending || deletingMessageId) return;
    messageMutationOperationRef.current += 1;
    setEditingMessage({ id: message.id, surface });
    setEditText(displayMessagingMentions(message.text, mentionNames));
    setError(null);
  }

  function cancelMessageEdit() {
    if (editPending) return;
    messageMutationOperationRef.current += 1;
    setEditingMessage(null);
    setEditText("");
  }

  async function saveMessageEdit() {
    const text = editText.trim();
    if (!selectedRoomId || !editingMessage || !text || editPending) return;
    const operationId = ++messageMutationOperationRef.current;
    const roomId = selectedRoomId;
    const messageId = editingMessage.id;
    setEditPending(true);
    setError(null);
    try {
      const payload = await apiJson<{ message: MessagingMessageDto }>(
        `/api/messaging/rooms/${encodeURIComponent(roomId)}/messages/${encodeURIComponent(messageId)}`,
        {
          body: JSON.stringify({ text: outgoingMessageText(text) }),
          method: "PATCH",
        },
      );
      if (
        messageMutationOperationRef.current !== operationId ||
        selectedRoomIdRef.current !== roomId
      ) {
        return;
      }
      applyEditedMessage(payload.message);
      setEditingMessage(null);
      setEditText("");
    } catch (caught) {
      if (messageMutationOperationRef.current === operationId) {
        setError(errorText(caught));
      }
    } finally {
      if (messageMutationOperationRef.current === operationId) {
        setEditPending(false);
      }
    }
  }

  async function deleteMessage(message: MessagingMessageDto) {
    if (editPending || deletingMessageId) return;
    if (
      !(await confirmAction({
        cancelLabel: copy.cancel,
        confirmLabel: copy.deleteMessage,
        description: copy.deleteMessageConfirm,
        destructive: true,
        title: copy.deleteMessageTitle,
      }))
    ) {
      return;
    }
    const operationId = ++messageMutationOperationRef.current;
    const roomId = message.roomId;
    setDeletingMessageId(message.id);
    setError(null);
    try {
      await apiJson<{ messageId: string; roomId: string }>(
        `/api/messaging/rooms/${encodeURIComponent(roomId)}/messages/${encodeURIComponent(message.id)}`,
        { method: "DELETE" },
      );
      if (
        messageMutationOperationRef.current !== operationId ||
        selectedRoomIdRef.current !== roomId
      ) {
        return;
      }
      removeMessageEverywhere(message.id);
    } catch (caught) {
      if (messageMutationOperationRef.current === operationId) {
        setError(errorText(caught));
      }
    } finally {
      if (messageMutationOperationRef.current === operationId) {
        setDeletingMessageId(null);
      }
    }
  }

  async function toggleReaction(message: MessagingMessageDto, emoji: string) {
    const username = self?.rcUsername;
    if (!username) return;
    const key = reactionKey(emoji);
    const operationKey = reactionOperationKey(message.id, emoji);
    if (pendingReactionKeysRef.current.has(operationKey)) return;
    const react = !(message.reactions[key]?.mineReacted ?? false);

    pendingReactionKeysRef.current.add(operationKey);
    setPendingReactions(new Set(pendingReactionKeysRef.current));
    setError(null);
    transformMessageEverywhere(
      message.id,
      (item) => updateMessageReaction(item, emoji, username, react),
    );
    try {
      await apiJson<{
        emoji: string;
        messageId: string;
        react: boolean;
        roomId: string;
      }>(
        `/api/messaging/rooms/${encodeURIComponent(message.roomId)}/messages/${encodeURIComponent(message.id)}/reactions`,
        {
          body: JSON.stringify({ emoji: reactionName(emoji), react }),
          method: "POST",
        },
      );
    } catch (caught) {
      transformMessageEverywhere(
        message.id,
        (item) => updateMessageReaction(item, emoji, username, !react),
      );
      setError(errorText(caught));
    } finally {
      pendingReactionKeysRef.current.delete(operationKey);
      setPendingReactions(new Set(pendingReactionKeysRef.current));
    }
  }

  async function togglePinned(message: MessagingMessageDto) {
    if (pendingPinIdsRef.current.has(message.id)) return;
    const pinned = !message.pinned;
    pendingPinIdsRef.current.add(message.id);
    setPendingPinIds(new Set(pendingPinIdsRef.current));
    setError(null);
    const optimistic = { ...message, pinned };
    transformMessageEverywhere(message.id, (item) => ({ ...item, pinned }));
    setPinnedMessages((current) => updatePinnedCollection(current, optimistic));
    try {
      const payload = await apiJson<{ message: MessagingMessageDto }>(
        `/api/messaging/rooms/${encodeURIComponent(message.roomId)}/messages/${encodeURIComponent(message.id)}/pin`,
        { method: pinned ? "POST" : "DELETE" },
      );
      applyEditedMessage(payload.message);
      setPinnedMessages((current) =>
        updatePinnedCollection(current, payload.message),
      );
    } catch (caught) {
      transformMessageEverywhere(message.id, (item) => ({
        ...item,
        pinned: message.pinned,
      }));
      setPinnedMessages((current) => updatePinnedCollection(current, message));
      setError(errorText(caught));
    } finally {
      pendingPinIdsRef.current.delete(message.id);
      setPendingPinIds(new Set(pendingPinIdsRef.current));
    }
  }

  async function toggleStarred(message: MessagingMessageDto) {
    if (pendingStarIdsRef.current.has(message.id)) return;
    const room = rooms.find((item) => item.id === message.roomId);
    const starred = !message.starred;
    const syncSaved = (nextMessage: MessagingMessageDto) => {
      setSavedMessages((current) => {
        const withoutMessage = current.filter(
          (result) => result.message.id !== nextMessage.id,
        );
        if (!nextMessage.starred || !room) return withoutMessage;
        return [
          {
            message: nextMessage,
            room: {
              displayName: room.displayName,
              id: room.id,
              kind: room.kind,
            },
          },
          ...withoutMessage,
        ].sort(
          (left, right) =>
            right.message.sentAt.localeCompare(left.message.sentAt) ||
            right.message.id.localeCompare(left.message.id),
        );
      });
    };

    pendingStarIdsRef.current.add(message.id);
    setPendingStarIds(new Set(pendingStarIdsRef.current));
    setError(null);
    const optimistic = { ...message, starred };
    transformMessageEverywhere(message.id, (item) => ({ ...item, starred }));
    syncSaved(optimistic);
    try {
      const payload = await apiJson<{ message: MessagingMessageDto }>(
        `/api/messaging/rooms/${encodeURIComponent(message.roomId)}/messages/${encodeURIComponent(message.id)}/star`,
        { method: starred ? "POST" : "DELETE" },
      );
      applyEditedMessage(payload.message);
      syncSaved(payload.message);
    } catch (caught) {
      transformMessageEverywhere(message.id, (item) => ({
        ...item,
        starred: message.starred,
      }));
      syncSaved(message);
      setError(errorText(caught));
    } finally {
      pendingStarIdsRef.current.delete(message.id);
      setPendingStarIds(new Set(pendingStarIdsRef.current));
    }
  }

  function quoteMessageIntoComposer(
    message: MessagingMessageDto,
    surface: EditingMessageState["surface"],
  ) {
    const quote = messageQuote({
      ...message,
      text: displayMessagingMentions(message.text, mentionNames),
    });
    const current = surface === "thread" ? threadComposerText : composerText;
    const next = current.trimEnd() ? `${current.trimEnd()}\n\n${quote}\n\n` : `${quote}\n\n`;
    if (next.length > 5_000) {
      setError("The quote and current draft exceed the 5,000-character limit.");
      return;
    }
    setError(null);
    if (surface === "thread") {
      setThreadComposerText(next);
      window.requestAnimationFrame(() => threadComposerRef.current?.focus());
    } else {
      setComposerText(next);
      setComposerQuote({
        label: message.sender.id === self?.rcUserId ? copy.you : message.sender.name,
        preview: displayMessagingMentions(message.text, mentionNames),
        text: `${quote}\n\n`,
      });
      window.requestAnimationFrame(() => composerRef.current?.focus());
    }
  }

  /** Drops the inserted quote back out of the draft, then clears the strip. */
  function cancelComposerQuote() {
    const pending = composerQuote;
    setComposerQuote(null);
    if (!pending) return;
    setComposerText((current) =>
      current.includes(pending.text) ? current.replace(pending.text, "") : current,
    );
    window.requestAnimationFrame(() => composerRef.current?.focus());
  }

  /**
   * Connect offers a colleague straight from the search box. Meet reuses the
   * existing delegated `POST /api/messaging/dms` seam rather than inventing one.
   */
  async function startDirectConversation(
    person: Pick<MessagingDirectoryPersonDto, "id">,
  ): Promise<MessagingRoomDto | null> {
    if (startingDirectId) return null;
    setStartingDirectId(person.id);
    setError(null);
    try {
      const payload = await apiJson<{ room: MessagingRoomDto }>("/api/messaging/dms",
        {
          body: JSON.stringify({ targetUserIds: [person.id] }),
          method: "POST",
        },
      );
      changeSearchQuery("");
      setConversationFilter("all");
      onConversationCreated(payload.room);
      return payload.room;
    } catch (caught) {
      const message = errorText(caught);
      if (message) setError(message);
      return null;
    } finally {
      setStartingDirectId(null);
    }
  }

  function openProfile(message: MessagingMessageDto) {
    openPersonProfile(message.sender.id, senderDisplayName(message));
  }

  function openPersonProfile(id: string, name: string) {
    if (self && id === self.rcUserId) {
      setOwnProfileOpen(true);
      return;
    }
    closeThread(false);
    setConversationInfoPanelState(false);
    setProfilePerson({ id, name });
  }

  /** The person who acted in a system event (or who joined or left). */
  function systemActor(message: MessagingMessageDto): SystemPerson {
    return {
      id: hasProfile(message) ? message.sender.id : null,
      key: `s:${message.sender.id}`,
      name: senderDisplayName(message),
      self: message.sender.id === self?.rcUserId,
    };
  }

  /** People named by a run of merged system events, without repeats. */
  function systemPeople(run: MessagingMessageDto[]): SystemPerson[] {
    const people = new Map<string, SystemPerson>();
    for (const message of run) {
      const type = message.system?.type;
      if (type === "user-joined" || type === "user-left") {
        const person = systemActor(message);
        people.set(person.key, person);
        continue;
      }
      const target = message.system?.target;
      if (!target) continue;
      const username = target.username.toLocaleLowerCase("en");
      const isSelf = Boolean(
        self &&
          ((target.id && target.id === self.rcUserId) ||
            username === self.rcUsername.toLocaleLowerCase("en")),
      );
      const name =
        (isSelf && self?.name) ||
        mentionNames[username] ||
        target.name ||
        (username.startsWith("om_") ? ui.someone : target.username);
      const isAgent = Boolean(target.id && agentBots.byUserId.has(target.id));
      people.set(`t:${username}`, {
        id: isAgent ? null : target.id,
        key: `t:${username}`,
        name,
        self: isSelf,
      });
    }
    return [...people.values()];
  }

  /** Whether a sender is a person with a profile (not an agent, OpenMeet AI or the system). */
  function hasProfile(message: MessagingMessageDto) {
    return (
      !agentBots.byUserId.has(message.sender.id) &&
      !message.ai &&
      message.sender.username !== "openmeet" &&
      !(selectedRoom?.kind === "ai" && message.sender.id !== self?.rcUserId)
    );
  }

  async function runProfileAction(kind: "call" | "message", profile: MessagingUserProfileDto) {
    if (profileAction) return;
    setProfileAction(kind);
    try {
      const room = await startDirectConversation({ id: profile.id });
      if (room && kind === "call") void startRoomCall("audio", room);
    } finally {
      setProfileAction(null);
    }
  }

  async function openAgentConversation(agentId: string) {
    setError(null);
    try {
      const { roomId } = await agentsApi.openConversation(agentId);
      const payload = await fetchMessagingRooms();
      applyRooms(payload);
      selectRoom(roomId);
    } catch (caught) {
      const message = errorText(caught);
      if (message) setError(message);
    }
  }

  /** New message view: open or create the DM (one person) or group DM, then send. */
  async function sendNewMessage(personIds: string[], text: string) {
    setError(null);
    try {
      const { room } = await apiJson<{ room: MessagingRoomDto }>("/api/messaging/dms", {
        body: JSON.stringify({ targetUserIds: personIds }),
        method: "POST",
      });
      await apiJson<{ message: MessagingMessageDto }>(
        `/api/messaging/rooms/${encodeURIComponent(room.id)}/messages`,
        { body: JSON.stringify({ text }), method: "POST" },
      );
      onConversationCreated(room);
      return true;
    } catch (caught) {
      const message = errorText(caught);
      if (message) setError(message);
      return false;
    }
  }

  function openForwardMessage(message: MessagingMessageDto) {
    const target = rooms.find((room) => room.id !== message.roomId) ?? rooms[0];
    setForwardRoomId(target?.id ?? "");
    setForwardComment("");
    setForwardingMessage(message);
    setError(null);
  }

  async function submitForward(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!forwardingMessage || !forwardRoomId || forwardPending) return;
    setForwardPending(true);
    setError(null);
    try {
      const payload = await apiJson<{
        message: MessagingMessageDto;
        sourceMessageId: string;
        toRoomId: string;
      }>(
        `/api/messaging/rooms/${encodeURIComponent(forwardingMessage.roomId)}/messages/${encodeURIComponent(forwardingMessage.id)}/forward`,
        {
          body: JSON.stringify({
            comment: forwardComment.trim() || undefined,
            toRoomId: forwardRoomId,
          }),
          method: "POST",
        },
      );
      if (selectedRoomIdRef.current === payload.toRoomId) {
        shouldScrollRef.current = true;
        setMessages((current) => mergeMessages(current, [payload.message]));
      }
      setRooms((current) =>
        current.map((room) =>
          room.id === payload.toRoomId
            ? {
                ...room,
                lastMessageAt: payload.message.sentAt,
                lastMessageText: payload.message.text,
              }
            : room,
        ),
      );
      setForwardingMessage(null);
      setForwardRoomId("");
      setForwardComment("");
      toast.success(copy.forwarded, { duration: 1600 });
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setForwardPending(false);
    }
  }

  async function openPinnedMessages() {
    if (!selectedRoomId) return;
    const roomId = selectedRoomId;
    setPinnedPanel(true);
    setPinnedLoading(true);
    setError(null);
    try {
      const page = await apiJson<MessagingMessagePageDto>(
        `/api/messaging/rooms/${encodeURIComponent(roomId)}/pins?count=100`,
      );
      if (selectedRoomIdRef.current === roomId) {
        setPinnedMessages(newestMessages(page.messages));
      }
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setPinnedLoading(false);
    }
  }

  async function openSavedMessages() {
    setSavedPanel(true);
    setSavedLoading(true);
    setError(null);
    try {
      const payload = await apiJson<{ messages: MessagingSearchResultDto[] }>("/api/messaging/starred",
      );
      setSavedMessages(payload.messages);
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setSavedLoading(false);
    }
  }

  async function openMentionHistory() {
    if (mentionsLoading) return;
    setMentionsPanel(true);
    setMentionsLoading(true);
    setError(null);
    try {
      const payload = await apiJson<MessagingMentionHistoryListDto>("/api/messaging/mentions?limit=50&offset=0",
      );
      setMentionHistory(payload.mentions);
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setMentionsLoading(false);
    }
  }

  function choosePinnedMessage(message: MessagingMessageDto) {
    setPinnedPanel(false);
    selectRoom(message.roomId, message.id);
  }

  function chooseSavedMessage(result: MessagingSearchResultDto) {
    setSavedPanel(false);
    selectRoom(result.room.id, result.message.id);
  }

  async function copyMessageLink(message: MessagingMessageDto) {
    setError(null);
    try {
      await copyText(
        absolutePortalUrl(messagePermalinkPath(message.roomId, message.id)),
      );
      toast.success(copy.messageLinkCopied, { duration: 1600 });
    } catch {
      setError(copy.copyLinkFailed);
    }
  }

  async function loadEarlierMessages() {
    if (!selectedRoomId || loadingEarlier || !messagePage?.hasMore) return;
    setLoadingEarlier(true);
    try {
      const page = await fetchMessagingMessages(selectedRoomId, messages.length);
      applyMessagePage(selectedRoomId, messages.length, page);
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setLoadingEarlier(false);
    }
  }

  async function setRoomNotificationLevel(
    room: MessagingRoomDto,
    level: MessagingNotificationLevel,
  ) {
    if (pendingNotificationRoomIdsRef.current.has(room.id)) return;
    pendingNotificationRoomIdsRef.current.add(room.id);
    setNotificationPendingRoomIds((current) => new Set(current).add(room.id));
    setError(null);
    try {
      const payload = await apiJson<{
        notificationPreference: MessagingRoomDto["notificationPreference"];
        roomId: string;
      }>(`/api/messaging/rooms/${encodeURIComponent(room.id)}/notifications`, {
        body: JSON.stringify({ level }),
        method: "PATCH",
      });
      setRooms((current) =>
        current.map((candidate) =>
          candidate.id === payload.roomId
            ? {
                ...candidate,
                notificationPreference: payload.notificationPreference,
              }
            : candidate,
        ),
      );
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      pendingNotificationRoomIdsRef.current.delete(room.id);
      setNotificationPendingRoomIds((current) => {
        const next = new Set(current);
        next.delete(room.id);
        return next;
      });
    }
  }

  /**
   * A timed mute is the same server write as any other mute; only the deadline
   * is local. `hours === null` means"until I turn it back on".
   */
  async function muteRoomForHours(room: MessagingRoomDto, hours: number | null) {
    storeMuteDeadline(room.id, hours);
    await setRoomNotificationLevel(room, "nothing");
  }

  async function unmuteRoom(room: MessagingRoomDto) {
    clearMuteDeadline(room.id);
    await setRoomNotificationLevel(room, "all");
  }

  // Restoring an expired mute goes back through the notification-preference API
  // so the server stays canonical; the stored deadline only decides when.
  useEffect(() => {
    const sweep = () => {
      const deadlines = readMuteDeadlines();
      const now = Date.now();
      for (const [roomId, deadline] of Object.entries(deadlines)) {
        if (deadline > now) continue;
        clearMuteDeadline(roomId);
        const room = muteSweepRoomsRef.current.find(
          (candidate) => candidate.id === roomId,
        );
        if (room && room.notificationPreference.level === "nothing") {
          void setRoomNotificationLevel(room, "all");
        }
      }
    };
    sweep();
    const interval = window.setInterval(sweep, MUTE_SWEEP_INTERVAL_MS);
    return () => window.clearInterval(interval);
    // The sweep reads rooms through a ref so it does not restart on every
    // room-list update; setRoomNotificationLevel only closes over stable setters.
  }, []);

  async function setRoomPriority(
    room: MessagingRoomDto,
    input: Partial<MessagingRoomPriorityDto>,
  ) {
    if (pendingPriorityRoomIdsRef.current.has(room.id)) return;
    if (
      input.favorited === undefined &&
      input.markedUnread === undefined &&
      input.pinned === undefined
    ) {
      return;
    }

    const prioritySnapshot = room.priority;
    const optimisticPriority = { ...prioritySnapshot, ...input };
    pendingPriorityRoomIdsRef.current.add(room.id);
    setPriorityPendingRoomIds((current) => new Set(current).add(room.id));
    setError(null);
    setRooms((current) =>
      current.map((candidate) =>
        candidate.id === room.id
          ? { ...candidate, priority: optimisticPriority }
          : candidate,
      ),
    );

    try {
      const payload = await apiJson<{
        priority: MessagingRoomPriorityDto;
        roomId: string;
      }>(`/api/messaging/rooms/${encodeURIComponent(room.id)}/preference`, {
        body: JSON.stringify(input),
        method: "PATCH",
      });
      setRooms((current) =>
        current.map((candidate) =>
          candidate.id === payload.roomId
            ? { ...candidate, priority: payload.priority }
            : candidate,
        ),
      );
    } catch (caught) {
      setRooms((current) =>
        current.map((candidate) =>
          candidate.id === room.id
            ? { ...candidate, priority: prioritySnapshot }
            : candidate,
        ),
      );
      setError(errorText(caught));
    } finally {
      pendingPriorityRoomIdsRef.current.delete(room.id);
      setPriorityPendingRoomIds((current) => {
        const next = new Set(current);
        next.delete(room.id);
        return next;
      });
    }
  }

  async function createConversationList(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!conversationListName.trim() || conversationListSaving) return;
    setConversationListSaving("create");
    setError(null);
    try {
      const payload = await apiJson<{ list: MessagingConversationListDto }>("/api/messaging/lists",
        {
          body: JSON.stringify({ name: conversationListName }),
          method: "POST",
        },
      );
      setConversationLists((current) => [
        payload.list,
        ...current.filter((list) => list.id !== payload.list.id),
      ]);
      setConversationListName("");
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setConversationListSaving(null);
    }
  }

  function startRenamingConversationList(list: MessagingConversationListDto) {
    setEditingConversationListId(list.id);
    setEditingConversationListName(list.name);
  }

  async function renameConversationList(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !editingConversationListId ||
      !editingConversationListName.trim() ||
      conversationListSaving
    ) {
      return;
    }
    const listId = editingConversationListId;
    setConversationListSaving("rename");
    setError(null);
    try {
      const payload = await apiJson<{ list: MessagingConversationListDto }>(
        `/api/messaging/lists/${encodeURIComponent(listId)}`,
        {
          body: JSON.stringify({ name: editingConversationListName }),
          method: "PATCH",
        },
      );
      setConversationLists((current) =>
        current.map((list) => (list.id === payload.list.id ? payload.list : list)),
      );
      setEditingConversationListId(null);
      setEditingConversationListName("");
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setConversationListSaving(null);
    }
  }

  async function setConversationListMembership(
    room: MessagingRoomDto,
    listId: string,
    included: boolean,
  ) {
    const key = `${listId}:${room.id}`;
    if (pendingConversationListMembershipKeysRef.current.has(key)) return;
    pendingConversationListMembershipKeysRef.current.add(key);
    setConversationListMembershipPendingRoomIds((current) => new Set(current).add(room.id));
    setError(null);
    try {
      const payload = await apiJson<{
        included: boolean;
        listId: string;
        roomId: string;
      }>(
        `/api/messaging/lists/${encodeURIComponent(listId)}/rooms/${encodeURIComponent(room.id)}`,
        {
          body: JSON.stringify({ included }),
          method: "PUT",
        },
      );
      setConversationLists((current) =>
        current.map((list) => {
          if (list.id !== payload.listId) return list;
          const roomIds = payload.included
            ? [...new Set([...list.roomIds, payload.roomId])]
            : list.roomIds.filter((candidate) => candidate !== payload.roomId);
          return { ...list, roomIds };
        }),
      );
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      pendingConversationListMembershipKeysRef.current.delete(key);
      setConversationListMembershipPendingRoomIds((current) => {
        const next = new Set(current);
        next.delete(room.id);
        return next;
      });
    }
  }

  function canLeaveConversation(room: MessagingRoomDto) {
    return (
      room.kind === "channel" ||
      room.kind === "group" ||
      room.kind === "private" ||
      (room.kind === "direct" && roomHasMultiplePeers(room))
    );
  }

  function conversationRemovalCopy(room: MessagingRoomDto) {
    if (!canLeaveConversation(room)) {
      return { confirm: copy.deleteChatConfirm, label: copy.deleteChat };
    }
    return room.kind === "group" || room.kind === "private" || room.kind === "direct"
      ? { confirm: copy.leaveGroupConfirm, label: copy.leaveGroup }
      : { confirm: copy.leaveChannelConfirm, label: copy.leaveChannel };
  }

  function requestConversationAction(
    action: ConversationActionConfirmation["action"],
    room: MessagingRoomDto,
  ) {
    if (conversationActionPending) return;
    setConversationActionConfirmation({ action, room });
  }

  async function confirmConversationAction() {
    const confirmation = conversationActionConfirmation;
    if (!confirmation || conversationActionPending) return;
    const { action, room } = confirmation;
    setConversationActionPending(action);
    setError(null);
    try {
      if (action === "clear") {
        await apiJson<{ roomId: string }>(
          `/api/messaging/rooms/${encodeURIComponent(room.id)}/clear`,
          { method: "POST" },
        );
        setRooms((current) =>
          current.map((candidate) =>
            candidate.id === room.id
              ? { ...candidate, lastMessageAt: null, lastMessageText: null }
              : candidate,
          ),
        );
        if (selectedRoomIdRef.current === room.id) {
          closeThread(false);
          setMessages([]);
          setMessagePage({ count: 0, hasMore: false, messages: [], offset: 0, total: 0 });
          setPinnedMessages([]);
          setHighlightedMessageId(null);
          setMessageOpenError(false);
        }
        void fetchMessagingRooms().then(applyRooms).catch(() => undefined);
      } else {
        if (canLeaveConversation(room)) {
          await apiJson<{ roomId: string }>(
            `/api/messaging/rooms/${encodeURIComponent(room.id)}/leave`,
            { method: "POST" },
          );
        } else {
          await apiJson<{ roomId: string }>(
            `/api/messaging/rooms/${encodeURIComponent(room.id)}`,
            { method: "DELETE" },
          );
        }
        roomMembersOperationRef.current += 1;
        setConversationLists((current) =>
          current.map((list) => ({
            ...list,
            roomIds: list.roomIds.filter((roomId) => roomId !== room.id),
          })),
        );
        setRooms((current) => current.filter((candidate) => candidate.id !== room.id));
        setSettingsRoomId((current) => (current === room.id ? null : current));
        setRoomMembers([]);
        setRoomMembersLoading(false);
        if (selectedRoomIdRef.current === room.id) selectRoom(null);
      }
      setConversationActionConfirmation(null);
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setConversationActionPending(null);
    }
  }

  function openRoomSettings(room: MessagingRoomDto) {
    const operation = ++roomMembersOperationRef.current;
    setSettingsRoomId(room.id);
    setSettingsName(room.name);
    setSettingsTopic(room.topic);
    setSettingsDescription(room.description);
    setRoomMembers([]);
    setRoomMembersLoading(true);
    setError(null);
    void apiJson<{ members: MessagingRoomMemberDto[] }>(
      `/api/messaging/rooms/${encodeURIComponent(room.id)}/members`,
    )
      .then((payload) => {
        if (roomMembersOperationRef.current !== operation) return;
        setRoomMembers(payload.members);
      })
      .catch((caught) => {
        if (roomMembersOperationRef.current === operation) {
          setError(errorText(caught));
        }
      })
      .finally(() => {
        if (roomMembersOperationRef.current === operation) {
          setRoomMembersLoading(false);
        }
      });
  }

  function closeRoomSettings() {
    if (settingsSaving || conversationActionPending) return;
    roomMembersOperationRef.current += 1;
    setSettingsRoomId(null);
    setRoomMembers([]);
    setRoomMembersLoading(false);
  }

  async function saveRoomSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !settingsRoom ||
      !canManageRoomSettings(settingsRoom) ||
      !settingsDirty ||
      settingsSaving
    ) {
      return;
    }
    setSettingsSaving(true);
    setError(null);
    try {
      const payload = await apiJson<{ room: MessagingRoomDto }>(
        `/api/messaging/rooms/${encodeURIComponent(settingsRoom.id)}/settings`,
        {
          body: JSON.stringify({
            description: settingsDescription,
            name: settingsName,
            topic: settingsTopic,
          }),
          method: "PATCH",
        },
      );
      setRooms((current) =>
        current.map((room) => (room.id === payload.room.id ? payload.room : room)),
      );
      setSettingsName(payload.room.name);
      setSettingsTopic(payload.room.topic);
      setSettingsDescription(payload.room.description);
      toast.success(copy.roomSettingsUpdated, { duration: 1600 });
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setSettingsSaving(false);
    }
  }

  function onConversationCreated(room: MessagingRoomDto) {
    setRooms((current) => [room, ...current.filter((item) => item.id !== room.id)]);
    selectRoom(room.id);
    void fetchMessagingRooms().then(applyRooms).catch(() => undefined);
  }

  function openAddMembersDialog() {
    if (!selectedRoom || selectedRoom.kind === "direct") return;
    setAddMembersDialog(true);
  }

  function openBrowseDialog() {
    setBrowseQuery("");
    setPublicChannels([]);
    setBrowseLoading(true);
    setBrowseDialog(true);
  }

  async function joinChannel(channel: MessagingPublicChannelDto) {
    if (joiningChannelId) return;
    setJoiningChannelId(channel.id);
    setError(null);
    try {
      const payload = await apiJson<{ room: Omit<MessagingRoomDto, "presence"> }>(
        `/api/messaging/channels/${encodeURIComponent(channel.id)}/join`,
        { method: "POST" },
      );
      const room = { ...payload.room, presence: null } satisfies MessagingRoomDto;
      setRooms((current) => [room, ...current.filter((item) => item.id !== room.id)]);
      setPublicChannels((current) => current.filter((item) => item.id !== room.id));
      selectRoom(room.id);
      setBrowseDialog(false);
      setBrowseQuery("");
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setJoiningChannelId(null);
    }
  }

  function updateComposerMention(
    surface: UploadState["surface"],
    text: string,
    caret: number,
  ) {
    const active = activeMessagingMention(text, caret);
    if (!active) {
      setComposerMention((current) =>
        current?.surface === surface ? null : current,
      );
      return;
    }
    setComposerMention((current) =>
      current?.surface === surface && current.query === active.query
        ? { ...current, ...active }
        : {
            ...active,
            activeIndex: 0,
            loading: true,
            suggestions: [],
            surface,
          },
    );
  }

  function changeComposer(
    event: ComposerChangeEvent,
    surface: UploadState["surface"],
  ) {
    const text = event.currentTarget.value;
    const caret = event.currentTarget.selectionStart ?? text.length;
    if (surface === "thread") setThreadComposerText(text);
    else setComposerText(text);
    updateComposerMention(surface, text, caret);
    if (selectedRoomId && text.trim()) signalOwnTyping(selectedRoomId);
    else stopOwnTyping();
  }

  function chooseComposerMention(suggestion: MessagingMentionSuggestionDto) {
    const mention = composerMention;
    if (!mention) return;
    const text = mention.surface === "thread" ? threadComposerText : composerText;
    // Composers hold"@Display Name"; the raw Rocket.Chat username is restored
    // at send time so mention semantics are unaffected.
    const displayToken =
      suggestion.kind === "person" && suggestion.name.trim()
        ? suggestion.name.trim()
        : suggestion.username;
    if (suggestion.kind === "person" && suggestion.name.trim()) {
      chosenMentionsRef.current.set(
        suggestion.name.trim().toLocaleLowerCase("en"),
        suggestion.username,
      );
    }
    const inserted = insertMessagingMention(text, mention, displayToken);
    const composer =
      mention.surface === "thread" ? threadComposerRef.current : composerRef.current;
    if (mention.surface === "thread") setThreadComposerText(inserted.text);
    else setComposerText(inserted.text);
    setComposerMention(null);
    if (selectedRoomId) signalOwnTyping(selectedRoomId);
    window.requestAnimationFrame(() => {
      composer?.focus();
      composer?.setSelectionRange(inserted.caret, inserted.caret);
    });
  }

  function handleMentionKeyDown(
    event: KeyboardEvent<HTMLElement>,
    surface: UploadState["surface"],
  ) {
    if (!composerMention || composerMention.surface !== surface) return false;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setComposerMention(null);
      return true;
    }
    if (
      (event.key === "ArrowDown" || event.key === "ArrowUp") &&
      composerMention.suggestions.length
    ) {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setComposerMention((current) =>
        current && current.surface === surface
          ? {
              ...current,
              activeIndex:
                (current.activeIndex + direction + current.suggestions.length) %
                current.suggestions.length,
            }
          : current,
      );
      return true;
    }
    if (event.key === "Enter" && composerMention.suggestions.length) {
      event.preventDefault();
      chooseComposerMention(
        composerMention.suggestions[composerMention.activeIndex] ??
          composerMention.suggestions[0],
      );
      return true;
    }
    return false;
  }

  /** Slack's shortcuts: Cmd/Ctrl+B, I, Shift+X (strike), Shift+C (code). */
  function formatShortcut(event: KeyboardEvent<HTMLElement>, surface: UploadState["surface"]) {
    if (!(event.metaKey || event.ctrlKey) || event.altKey) return false;
    const key = event.key.toLowerCase();
    const kind: ComposerFormat | null =
      !event.shiftKey && key === "b"
        ? "bold"
        : !event.shiftKey && key === "i"
          ? "italic"
          : event.shiftKey && key === "x"
            ? "strike"
            : event.shiftKey && key === "c"
              ? "code"
              : null;
    if (!kind) return false;
    event.preventDefault();
    applyFormat(surface, kind);
    return true;
  }

  function composerKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (handleMentionKeyDown(event, "timeline")) return;
    if (agentCommandSuggestion && !event.shiftKey && (event.key === "Enter" || event.key === "Tab")) {
      event.preventDefault();
      chooseAgentCommand();
      return;
    }
    if (agentCommandSuggestion && event.key === "Escape") {
      event.preventDefault();
      setAgentCommandDismissedFor(composerText);
      return;
    }
    if (formatShortcut(event, "timeline")) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  function chooseAgentCommand() {
    const text = "/agent ";
    setComposerText(text);
    window.requestAnimationFrame(() => {
      const composer = composerRef.current;
      if (!composer || composer.value !== text) return;
      composer.focus();
      composer.setSelectionRange(text.length, text.length);
    });
  }

  function threadComposerKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (handleMentionKeyDown(event, "thread")) return;
    if (formatShortcut(event, "thread")) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendThreadMessage();
    }
  }

  function chooseSearchResult(result: MessagingSearchResultDto) {
    changeSearchQuery("");
    selectRoom(result.room.id, result.message.id);
  }

  // Member count for the channel header; the names also label reactions.
  const selectedRoomKind = selectedRoom?.kind ?? null;
  useEffect(() => {
    if (!access.available || !selectedRoomId || !selectedRoomKind || selectedRoomKind === "ai") return;
    let cancelled = false;
    const roomId = selectedRoomId;
    void apiJson<{ members: MessagingRoomMemberDto[] }>(
      `/api/messaging/rooms/${encodeURIComponent(roomId)}/members`,
    )
      .then((payload) => {
        if (!cancelled) setHeaderMembers({ members: payload.members, roomId });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [access.available, membersVersion, selectedRoomId, selectedRoomKind]);

  // A prompt sent from Home arrives as ?prompt= on an OpenMeet AI thread and
  // is sent once, so Home and Chat share one assistant history.
  const autoSendReady =
    Boolean(initialPrompt?.trim()) &&
    selectedRoomKind === "ai" &&
    selectedRoomId === initialRoomId &&
    !messagesLoading &&
    !roomsLoading;
  useEffect(() => {
    if (!autoSendReady || autoSentPromptRef.current) return;
    autoSentPromptRef.current = true;
    if (composerText.trim() !== initialPrompt?.trim()) return;
    if (selectedRoomId) {
      window.history.replaceState(null, "", messagingPath(selectedRoomId));
    }
    void sendMessage();
    // sendMessage reads the current composer; it runs once per page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSendReady]);

  // Composers grow with their text up to their max height.
  useLayoutEffect(() => {
    for (const element of [composerRef.current, threadComposerRef.current]) {
      if (!element) continue;
      element.style.height = "auto";
      element.style.height = `${element.scrollHeight}px`;
    }
  }, [composerText, threadComposerText, activeThreadId, selectedRoomId]);

  const pendingUploadsRef = useRef(pendingUploads);
  useEffect(() => {
    pendingUploadsRef.current = pendingUploads;
  }, [pendingUploads]);
  useEffect(
    () => () => {
      for (const entry of pendingUploadsRef.current) {
        if (entry.previewUrl) URL.revokeObjectURL(entry.previewUrl);
      }
    },
    [],
  );

  function presenceText(presence: keyof typeof PRESENCE_BADGE) {
    return PRESENCE_BADGE[presence][isArabic ? "ar" : "en"];
  }

  /** Reactions list Rocket.Chat usernames; show people by name. */
  function reactorName(username: string) {
    const key = username.toLocaleLowerCase("en");
    if (self && key === self.rcUsername.toLocaleLowerCase("en")) return copy.you;
    return mentionNames[key] ?? (key.startsWith("om_") ? ui.someone : username);
  }

  function dayLabel(value: string) {
    const date = new Date(value);
    const today = new Date();
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
    if (isSameDay(value, today.toISOString())) return capitalize(relative.format(0, "day"));
    if (isSameDay(value, yesterday.toISOString())) return capitalize(relative.format(-1, "day"));
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      weekday: "long",
      ...(date.getFullYear() === today.getFullYear() ? {} : { year: "numeric" }),
    }).format(date);
  }

  /** Writes into a composer through the native setter so onChange (mentions, typing) still runs. */
  function writeComposer(
    surface: UploadState["surface"],
    transform: (value: string, start: number, end: number) => { cursorEnd: number; cursorStart: number; value: string },
  ) {
    const element = surface === "thread" ? threadComposerRef.current : composerRef.current;
    if (!element || element.disabled) return;
    const result = transform(element.value, element.selectionStart, element.selectionEnd);
    element.value = result.value;
    element.setSelectionRange(result.cursorStart, result.cursorEnd);
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.focus();
  }

  function applyFormat(surface: UploadState["surface"], kind: ComposerFormat) {
    writeComposer(surface, (value, start, end) => {
      const selected = value.slice(start, end);
      if (kind === "list") {
        const lineStart = value.lastIndexOf("\n", start - 1) + 1;
        const block = value.slice(lineStart, end);
        const listed = block
          .split("\n")
          .map((line) => (line.startsWith("- ") ? line : `- ${line}`))
          .join("\n");
        const next = value.slice(0, lineStart) + listed + value.slice(end);
        const cursor = lineStart + listed.length;
        return { cursorEnd: cursor, cursorStart: cursor, value: next };
      }
      if (kind === "link") {
        const label = selected || ui.linkText;
        const inserted = `[${label}](https://)`;
        const next = value.slice(0, start) + inserted + value.slice(end);
        const urlStart = start + label.length + 3;
        return { cursorEnd: urlStart + 8, cursorStart: urlStart, value: next };
      }
      const marker =
        kind === "bold" ? "**" : kind === "italic" ? "_" : kind === "strike" ? "~~" : selected.includes("\n") ? "```" : "`";
      // Pressing the same button again at the end of the token steps out of it
      // (like turning Bold off), instead of nesting an empty pair.
      if (start === end && marker !== "```" && value.startsWith(marker, start)) {
        const cursor = start + marker.length;
        return { cursorEnd: cursor, cursorStart: cursor, value };
      }
      const open = marker === "```" ? "```\n" : marker;
      const close = marker === "```" ? "\n```" : marker;
      const next = value.slice(0, start) + open + selected + close + value.slice(end);
      return {
        cursorEnd: start + open.length + selected.length,
        cursorStart: start + open.length,
        value: next,
      };
    });
  }

  function insertText(surface: UploadState["surface"], text: string) {
    writeComposer(surface, (value, start, end) => {
      const next = value.slice(0, start) + text + value.slice(end);
      const cursor = start + text.length;
      return { cursorEnd: cursor, cursorStart: cursor, value: next };
    });
  }

  /** Dictated text goes in at the cursor for editing; it is never sent on its own. */
  function insertDictation(text: string, surface: UploadState["surface"]) {
    writeComposer(surface, (value, start, end) => {
      const before = start > 0 && !/\s/u.test(value[start - 1] ?? "") ? " " : "";
      const after = end < value.length && !/\s/u.test(value[end] ?? "") ? " " : "";
      const inserted = `${before}${text}${after}`;
      const next = value.slice(0, start) + inserted + value.slice(end);
      const cursor = start + inserted.length;
      return { cursorEnd: cursor, cursorStart: cursor, value: next };
    });
  }

  function openVoicePanel() {
    closeThread(false);
    setProfilePerson(null);
    setVoicePanelOpen(true);
  }

  function insertEmoji(shortname: string, surface: UploadState["surface"]) {
    const character = EMOJI_PICKER_EMOJIS.find((entry) => entry.shortname === shortname)?.character;
    insertText(surface, character ?? `:${shortname}:`);
  }

  function insertMentionTrigger(surface: UploadState["surface"]) {
    writeComposer(surface, (value, start, end) => {
      const needsSpace = start > 0 && !/\s/u.test(value[start - 1] ?? "");
      const text = `${needsSpace ? " " : ""}@`;
      const next = value.slice(0, start) + text + value.slice(end);
      const cursor = start + text.length;
      return { cursorEnd: cursor, cursorStart: cursor, value: next };
    });
  }

  function renderFormatButtons(surface: UploadState["surface"]) {
    const buttons: Array<{ icon: ReactNode; kind: ComposerFormat; label: string }> = [
      { icon: <Bold aria-hidden="true" />, kind: "bold", label: ui.bold },
      { icon: <Italic aria-hidden="true" />, kind: "italic", label: ui.italic },
      { icon: <Strikethrough aria-hidden="true" />, kind: "strike", label: ui.strike },
      { icon: <Code aria-hidden="true" />, kind: "code", label: ui.code },
      { icon: <Link2 aria-hidden="true" />, kind: "link", label: ui.link },
      { icon: <List aria-hidden="true" />, kind: "list", label: ui.list },
    ];
    return buttons.map((button) => (
      <ChatToolbarButton
        key={button.kind}
        label={button.label}
        onClick={() => applyFormat(surface, button.kind)}
        onMouseDown={(event) => event.preventDefault()}
      >
        {button.icon}
      </ChatToolbarButton>
    ));
  }

  function renderUploadChip(pending: PendingUpload) {
    const uploading = uploadingId === pending.id && uploadState;
    const size = formatMessagingFileSize(pending.file.size);
    return (
      <ChatUploadChip
        detail={
          pending.error
            ? pending.error
            : uploading
              ? `${copy.uploading} ${uploadState.percent}%`
              : size
        }
        error={Boolean(pending.error)}
        icon={
          pending.previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
            <img alt="" className="size-7 object-cover" src={pending.previewUrl} />
          ) : (
            <FileTypeIcon
              extension={pending.file.name.split(".").pop() || undefined}
              size="sm"
              className="size-7"
            />
          )
        }
        key={pending.id}
        name={pending.file.name}
        onRemove={uploading ? undefined : () => removePendingUpload(pending.id)}
        progress={uploading ? uploadState.percent : undefined}
        removeLabel={`${ui.removeFile}: ${pending.file.name}`}
      />
    );
  }

  function renderRoomMenu(room: MessagingRoomDto) {
    return (
      <RoomPriorityControls
        active={room.id === selectedRoomId}
        compact
        conversationLists={conversationLists}
        destructivePending={Boolean(conversationActionPending)}
        isArabic={isArabic}
        labels={{
          addToFavorites: copy.addToFavorites,
          addToList: copy.addToList,
          clearConversation: copy.clearConversation,
          conversationActions: copy.conversationActions,
          deleteChat: copy.deleteChat,
          leaveChannel: copy.leaveChannel,
          leaveGroup: copy.leaveGroup,
          markRead: copy.markRead,
          markUnread: copy.markUnread,
          noConversationLists: copy.noConversationLists,
          pinConversation: copy.pinConversation,
          removeFromFavorites: copy.removeFromFavorites,
          removeFromList: copy.removeFromList,
          unpinConversation: copy.unpinConversation,
        }}
        muteDurations={MUTE_DURATIONS.map((duration) => ({
          hours: duration.hours,
          id: duration.id,
          label: muteDurationLabels[duration.id],
        }))}
        muteMenuLabel={muteDurationLabels.menu}
        muted={room.notificationPreference.level === "nothing"}
        mutePending={notificationPendingRoomIds.has(room.id)}
        onChange={(input) => void setRoomPriority(room, input)}
        onClearConversation={() => requestConversationAction("clear", room)}
        onListMembershipChange={(listId, included) =>
          void setConversationListMembership(room, listId, included)
        }
        onMuteFor={(hours) => void muteRoomForHours(room, hours)}
        onRemoveConversation={() => requestConversationAction("remove", room)}
        onUnmute={() => void unmuteRoom(room)}
        pending={
          priorityPendingRoomIds.has(room.id) ||
          conversationListMembershipPendingRoomIds.has(room.id)
        }
        priority={room.priority}
        roomId={room.id}
        roomKind={roomPriorityKind(room)}
        unmuteLabel={
          room.notificationPreference.level === "nothing" ? copy.unmuteRoom : copy.muteRoom
        }
      />
    );
  }

  function renderMessageToolbar(message: MessagingMessageDto, surface: "thread" | "timeline") {
    const own = message.sender.id === self?.rcUserId;
    return (
      <ChatToolbar aria-label={copy.messageActions}>
        {QUICK_REACTIONS.map((reaction) => (
          <ChatToolbarButton
            className="text-[15px]"
            disabled={pendingReactions.has(reactionOperationKey(message.id, reaction.shortname))}
            key={reaction.shortname}
            label={`${copy.react}: ${reaction.shortname}`}
            onClick={() => void toggleReaction(message, reaction.shortname)}
          >
            <span aria-hidden="true">{reaction.character}</span>
          </ChatToolbarButton>
        ))}
        <span className="portal-chat-emoji-trigger">
          <EmojiPicker
            onSelect={(shortname) => void toggleReaction(message, shortname)}
            triggerClassName="inline-flex size-8 items-center justify-center rounded-md text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            triggerIcon={<SmilePlus aria-hidden="true" className="size-4" />}
            triggerLabel={ui.addReaction}
          />
        </span>
        {surface === "timeline" && !message.threadId && selectedRoom?.kind !== "ai" ? (
          <ChatToolbarButton label={ui.replyInThread} onClick={() => openThread(message, true)}>
            <MessageSquareText aria-hidden="true" />
          </ChatToolbarButton>
        ) : null}
        <MessageActionsMenu
          actionLabel={copy.messageActions}
          copyLinkLabel={copy.copyLink}
          copyTextErrorMessage={copy.copyTextFailed}
          copyTextLabel={copy.copyText}
          copyTextSuccessMessage={copy.copyTextSuccess}
          deleteLabel={copy.deleteMessage}
          editLabel={copy.editMessage}
          forwardLabel={copy.forward}
          message={message}
          onCopyLink={() => void copyMessageLink(message)}
          onDelete={() => void deleteMessage(message)}
          onEdit={() => startEditingMessage(message, surface)}
          onForward={() => openForwardMessage(message)}
          onPin={() => void togglePinned(message)}
          onQuote={() => quoteMessageIntoComposer(message, surface)}
          onSave={() => void toggleStarred(message)}
          onTranslate={() =>
            setTranslationTarget({
              messageId: message.id,
              outputLanguage,
              roomId: message.roomId,
            })
          }
          own={own}
          pendingMutation={Boolean(editingMessage) || editPending || Boolean(deletingMessageId)}
          pendingPin={pendingPinIds.has(message.id)}
          pendingStar={pendingStarIds.has(message.id)}
          pinLabel={copy.pin}
          quoteLabel={copy.quote}
          saveLabel={copy.saveMessage}
          translateLabel={copy.translate}
          unpinLabel={copy.unpin}
          unsaveLabel={copy.unsave}
        />
      </ChatToolbar>
    );
  }

  function renderMessageBody(message: MessagingMessageDto, surface: "thread" | "timeline") {
    const editing = editingMessage?.id === message.id && editingMessage.surface === surface;
    if (editing) {
      return (
        <MessageEditForm
          cancelLabel={copy.cancel}
          editLabel={copy.editMessageLabel}
          onCancel={cancelMessageEdit}
          onChange={setEditText}
          onSave={() => void saveMessageEdit()}
          pending={editPending}
          saveLabel={copy.saveEdit}
          text={editText}
        />
      );
    }
    const voiceSplit = splitVoiceMessage(message);
    return (
      <>
        <ChatSpaceScope enabled={selectedRoom?.kind === "private" && selectedRoom.name.startsWith("meeting-")}>
          <MessagingMessageContent
            mentionNames={mentionNames}
            message={voiceSplit.rest}
            selfUsername={self?.rcUsername}
          />
        </ChatSpaceScope>
        {voiceSplit.voice.map((file, voiceIndex) => (
          <VoiceMessagePlayer
            file={file}
            isArabic={isArabic}
            key={file.id ?? `${file.name}-${voiceIndex}`}
            own={message.sender.id === self?.rcUserId}
          />
        ))}
        {translationTarget?.roomId === message.roomId && translationTarget.messageId === message.id ? (
          <ChatAiActions
            active
            labels={chatAiLabels}
            messageId={message.id}
            mode="message-translation"
            onDismiss={() => setTranslationTarget(null)}
            onError={(text) => setError(text)}
            outputLanguage={translationTarget.outputLanguage}
            roomId={message.roomId}
          />
        ) : null}
      </>
    );
  }

  function renderMessageFooter(message: MessagingMessageDto, surface: "thread" | "timeline") {
    const reactionEntries = Object.entries(message.reactions).filter(([, reaction]) => reaction.count > 0);
    const showThread = surface === "timeline" && !message.threadId && message.replyCount > 0;
    if (!reactionEntries.length && !showThread) return undefined;
    const unreadThreadReplies = threadUnreadCounts[message.id] ?? 0;
    return (
      <>
        {reactionEntries.map(([emoji, reaction]) => {
          const names = reaction.usernames.map(reactorName).join(", ");
          const attribution = `${copy.reactedBy}: ${names}`;
          return (
            <ChatReactionPill
              aria-label={`${reaction.mineReacted ? copy.removeReaction : copy.react}: ${reactionName(emoji)}. ${attribution}`}
              count={reaction.count}
              disabled={pendingReactions.has(reactionOperationKey(message.id, emoji))}
              emoji={reactionDisplay(emoji)}
              key={emoji}
              mine={reaction.mineReacted}
              onClick={() => void toggleReaction(message, emoji)}
              title={attribution}
            />
          );
        })}
        {showThread ? (
          <button
            aria-label={`${message.replyCount} ${message.replyCount === 1 ? copy.threadReply : copy.threadReplies}${unreadThreadReplies ? `, ${unreadThreadReplies} ${copy.newReplies}` : ""}`}
            className="group/replies flex h-7 items-center gap-1.5 rounded-md px-1.5 text-[13px] outline-none hover:bg-background focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => openThread(message, false)}
            type="button"
          >
            <MessageSquareText aria-hidden="true" className="size-3.5 text-muted-foreground" />
            <span className="font-semibold text-[var(--link,var(--primary))]">
              {message.replyCount} {message.replyCount === 1 ? copy.threadReply : copy.threadReplies}
            </span>
            {unreadThreadReplies > 0 ? (
              <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">
                {copy.newReplies}
              </span>
            ) : (
              <span className="hidden text-muted-foreground group-hover/replies:inline">{ui.viewThread}</span>
            )}
          </button>
        ) : null}
      </>
    );
  }

  /** Portal display name for a sender; Rocket.Chat can hold an older name. */
  function senderDisplayName(message: MessagingMessageDto) {
    if (message.sender.id === self?.rcUserId && self.name) return self.name;
    const room = rooms.find((candidate) => candidate.id === message.roomId);
    if (
      room?.kind === "direct" &&
      room.peerUsernames.length === 1 &&
      room.peerUsernames[0]?.toLocaleLowerCase("en") === message.sender.username.toLocaleLowerCase("en")
    ) {
      return room.displayName;
    }
    return mentionNames[message.sender.username.toLocaleLowerCase("en")] ?? message.sender.name;
  }

  function messageAvatar(message: MessagingMessageDto) {
    const bot = agentBots.byUserId.get(message.sender.id);
    if (bot) {
      return (
        <AgentAvatar
          color={bot.avatarColor}
          decorative
          name={bot.name}
          size="md"
          src={bot.hasAvatar ? `/api/profile/avatar/messaging/${encodeURIComponent(bot.rcUserId)}` : null}
        />
      );
    }
    const assistant =
      Boolean(message.ai) ||
      message.sender.username === "openmeet" ||
      message.sender.username === MEETING_AGENT_USERNAME ||
      (selectedRoom?.kind === "ai" && message.sender.id !== self?.rcUserId);
    if (assistant) {
      return (
        <span className="flex size-9 items-center justify-center rounded-lg bg-soft-primary">
          <BrandIcon className="text-primary" icon="mark" size="md" />
        </span>
      );
    }
    return (
      <Avatar
        alt={senderDisplayName(message)}
        fallback={senderDisplayName(message)}
        shape="rounded"
        size="sm"
        src={`/api/profile/avatar/messaging/${encodeURIComponent(message.sender.id)}`}
      />
    );
  }

  function messageMeta(message: MessagingMessageDto) {
    const mentioned = self
      ? message.mentions.some(
          (mention) => mention.toLocaleLowerCase() === self.rcUsername.toLocaleLowerCase(),
        )
      : false;
    const fromAgent = agentBots.byUserId.has(message.sender.id);
    if (fromAgent) {
      // Agent replies stream in by editing one message, so "edited" means nothing here.
      return (
        <>
          <AppBadge>{ui.appBadge}</AppBadge>
          {message.pinned ? (
            <span className="inline-flex items-center gap-0.5">
              <Pin aria-hidden="true" className="size-3" />
              {copy.pinned}
            </span>
          ) : null}
        </>
      );
    }
    const fromMeetingAgent = message.sender.username === MEETING_AGENT_USERNAME;
    if (!message.editedAt && !message.pinned && !message.ai && !mentioned && !fromMeetingAgent) return undefined;
    return (
      <>
        {message.ai || fromMeetingAgent || (selectedRoom?.kind === "ai" && message.sender.id !== self?.rcUserId) ? (
          <span className="rounded bg-surface-2 px-1 text-[10px] font-semibold uppercase tracking-wide text-secondary-foreground">
            {ui.aiBadge}
          </span>
        ) : null}
        {message.pinned ? (
          <span className="inline-flex items-center gap-0.5">
            <Pin aria-hidden="true" className="size-3" />
            {copy.pinned}
          </span>
        ) : null}
        {/* OpenMeet AI replies stream by editing one message; that is not an edit. */}
        {message.editedAt && !fromMeetingAgent && !(selectedRoom?.kind === "ai" && message.sender.id !== self?.rcUserId) ? (
          <span>({copy.edited})</span>
        ) : null}
      </>
    );
  }

  function groupsWith(previous: MessagingMessageDto | null | undefined, message: MessagingMessageDto) {
    if (!previous) return false;
    // A room event line never starts or continues a message group.
    if (previous.system || message.system) return false;
    if (previous.sender.id !== message.sender.id) return false;
    if (!isSameDay(previous.sentAt, message.sentAt)) return false;
    return (
      new Date(message.sentAt).getTime() - new Date(previous.sentAt).getTime() <
      GROUP_WINDOW_MS
    );
  }

  function renderTimelineMessage(message: MessagingMessageDto, index: number) {
    const previous = messages[index - 1];
    const showDate = index === 0 || !isSameDay(previous.sentAt, message.sentAt);
    const showNew = newMessagesIndex === index;
    const grouped = !showDate && !showNew && groupsWith(previous, message) && !previous.replyCount;
    const sent = new Date(message.sentAt);
    const mentioned = self
      ? message.mentions.some(
          (mention) => mention.toLocaleLowerCase() === self.rcUsername.toLocaleLowerCase(),
        )
      : false;
    const systemRun = systemRunAt(
      messages,
      index,
      (at) =>
        at === 0 ||
        newMessagesIndex === at ||
        !isSameDay(messages[at - 1].sentAt, messages[at].sentAt),
    );
    if (systemRun === "merged") return null;
    if (systemRun && message.system) {
      return (
        <Fragment key={message.id}>
          {showDate ? <ChatDivider label={dayLabel(message.sentAt)} /> : null}
          {showNew ? <ChatDivider label={ui.newMessages} tone="new" /> : null}
          <ChatSystemRow
            data-message-id={message.id}
            highlighted={systemRun.some((item) => item.id === highlightedMessageId)}
            icon={systemEventIcon(message.system.type)}
            ref={(node) => {
              for (const item of systemRun) registerMessageNode(item.id, node);
            }}
            time={timeFormatter.format(sent)}
            timeTitle={fullDateFormatter.format(sent)}
          >
            <SystemMessageSentence
              actor={systemActor(message)}
              language={isArabic ? "ar" : "en"}
              onPersonClick={(person) => person.id && openPersonProfile(person.id, person.name)}
              people={systemPeople(systemRun)}
              role={message.system.role}
              type={message.system.type}
              value={message.system.value}
            />
          </ChatSystemRow>
        </Fragment>
      );
    }
    const senderName = senderDisplayName(message);
    return (
      <Fragment key={message.id}>
        {showDate ? <ChatDivider label={dayLabel(message.sentAt)} /> : null}
        {showNew ? <ChatDivider label={ui.newMessages} tone="new" /> : null}
        <ChatMessageRow
          author={grouped ? undefined : senderName}
          avatar={grouped ? undefined : messageAvatar(message)}
          data-message-id={message.id}
          data-self={String(message.sender.id === self?.rcUserId)}
          footer={renderMessageFooter(message, "timeline")}
          gutterTime={timeFormatter.format(sent).replace(/\s?[AP]M$/iu, "")}
          highlighted={highlightedMessageId === message.id}
          mentioned={mentioned}
          meta={messageMeta(message)}
          authorActionLabel={`${PROFILE_LABELS[isArabic ? "ar" : "en"].viewProfile}: ${senderName}`}
          onAuthorClick={hasProfile(message) ? () => openProfile(message) : undefined}
          ref={(node) => registerMessageNode(message.id, node)}
          time={timeFormatter.format(sent)}
          timeTitle={fullDateFormatter.format(sent)}
          toolbar={renderMessageToolbar(message, "timeline")}
        >
          {renderMessageBody(message, "timeline")}
        </ChatMessageRow>
        {meetingAgentRuns.runs[message.id] ? (
          <div className="ps-[60px] pe-4 sm:pe-5">
            <MeetingAgentStopButton
              onStop={() => void meetingAgentRuns.stop(message.id)}
              stopping={meetingAgentRuns.runs[message.id].stopping}
            />
          </div>
        ) : null}
        {aiCardsForMessage(message.id).map((card) =>
          card.kind === "proposal" && card.proposal ? (
            <div className="ps-[60px] pe-4 sm:pe-5" key={card.id}>
              <AiProposalCard
                copy={aiCardCopy}
                locale={isArabic ? "ar" : "en"}
                onConfirm={() => void confirmAiProposal(card.proposal!.id)}
                onDiscard={() => void discardAiProposal(card.proposal!.id)}
                pending={aiProposalPendingId === card.proposal.id}
                proposal={card.proposal}
              />
            </div>
          ) : card.draft ? (
            <div className="ps-[60px] pe-4 sm:pe-5" key={card.id}>
              <AiDraftCard copy={aiCardCopy} draft={card.draft} />
            </div>
          ) : null,
        )}
      </Fragment>
    );
  }

  function renderThreadMessage(message: MessagingMessageDto, previous: MessagingMessageDto | null) {
    const grouped = groupsWith(previous, message);
    const sent = new Date(message.sentAt);
    return (
      <ChatMessageRow
        author={grouped ? undefined : senderDisplayName(message)}
        avatar={grouped ? undefined : messageAvatar(message)}
        footer={renderMessageFooter(message, "thread")}
        gutterTime={timeFormatter.format(sent).replace(/\s?[AP]M$/iu, "")}
        key={message.id}
        meta={messageMeta(message)}
        authorActionLabel={`${PROFILE_LABELS[isArabic ? "ar" : "en"].viewProfile}: ${senderDisplayName(message)}`}
        onAuthorClick={hasProfile(message) ? () => openProfile(message) : undefined}
        time={timeFormatter.format(sent)}
        timeTitle={fullDateFormatter.format(sent)}
        toolbar={renderMessageToolbar(message, "thread")}
      >
        {renderMessageBody(message, "thread")}
      </ChatMessageRow>
    );
  }

  /**
   * The open thread's replies and its reply composer. The thread panel and the
   * file viewer's Thread tab both render this; only one is mounted at a time.
   */
  function renderThreadConversation() {
    return (
      <>
        <div className="min-h-0 flex-1 overflow-y-auto py-2" aria-live="polite">
          {threadLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-[13px] text-muted-foreground">
              <LoaderCircle className="portal-messaging-spin size-4" />
              <span>{copy.threadLoading}</span>
            </div>
          ) : null}
          {!threadLoading && threadLoadError ? (
            <div className="px-4 py-8 text-center text-[13px] text-muted-foreground" role="alert">
              {threadLoadError}
            </div>
          ) : null}
          {threadParent ? (
            <>
              {renderThreadMessage(threadParent, null)}
              {/* A thread with no replies yet (started from a file) shows only its parent. */}
              {threadParent.replyCount > 0 || threadReplies.length > 0 ? (
                <div className="flex items-center gap-2 px-4 py-2 text-[12px] text-muted-foreground">
                  <span className="shrink-0">
                    {threadParent.replyCount}{" "}
                    {threadParent.replyCount === 1 ? copy.threadReply : copy.threadReplies}
                  </span>
                  <span className="h-px flex-1 bg-border" />
                </div>
              ) : null}
            </>
          ) : null}
          {threadReplies.map((message, index) =>
            renderThreadMessage(message, threadReplies[index - 1] ?? null),
          )}
          {!threadLoading && threadPage?.hasMore ? (
            <div className="flex justify-center py-2">
              <Button
                appearance="ghost"
                disabled={threadLoadingMore}
                onClick={() => void loadMoreThreadReplies()}
                size="sm"
                variant="secondary"
              >
                {copy.loadMoreReplies}
              </Button>
            </div>
          ) : null}
          <div ref={threadEndRef} />
        </div>

        <div className="shrink-0 px-3 pb-3">
          <div className="relative">
            <MentionAutocomplete
              label={copy.people}
              onChoose={chooseComposerMention}
              state={composerMention?.surface === "thread" ? composerMention : null}
            />
          </div>
          <ChatComposer
            dragging={dragSurface === "thread"}
            dropLabel={copy.dropFile}
            header={threadUploads.length ? threadUploads.map((pending) => renderUploadChip(pending)) : undefined}
            onDragEnter={(event) => dragUpload(event, "thread")}
            onDragLeave={leaveUpload}
            onDragOver={(event) => dragUpload(event, "thread")}
            onDrop={(event) => dropUpload(event, "thread")}
            toolbar={
              <>
                <ChatToolbarButton
                  disabled={threadSending || threadLoading || !threadParent || Boolean(uploadState)}
                  label={copy.attachFile}
                  onClick={() => threadUploadInputRef.current?.click()}
                >
                  <Plus aria-hidden="true" />
                </ChatToolbarButton>
                <span className="portal-chat-emoji-trigger">
                  <EmojiPicker
                    disabled={threadSending}
                    onSelect={(shortname) => insertEmoji(shortname, "thread")}
                    triggerClassName="inline-flex size-8 items-center justify-center rounded-full text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    triggerIcon={<Smile aria-hidden="true" className="size-4" />}
                    triggerLabel={ui.emoji}
                  />
                </span>
                <ChatToolbarButton
                  disabled={threadSending}
                  label={ui.mention}
                  onClick={() => insertMentionTrigger("thread")}
                >
                  <AtSign aria-hidden="true" />
                </ChatToolbarButton>
                <label className="ms-1 flex min-h-8 min-w-0 cursor-pointer items-center gap-1.5 truncate text-[12px] text-secondary-foreground">
                  <input
                    checked={threadBroadcast}
                    className="size-3.5 accent-[var(--primary)]"
                    disabled={threadSending || threadLoading || !threadParent || Boolean(uploadState)}
                    onChange={(event) => setThreadBroadcast(event.target.checked)}
                    type="checkbox"
                  />
                  <span className="truncate">
                    {selectedRoom?.kind === "direct" ? copy.alsoSendToConversation : copy.alsoSendToChannel}
                  </span>
                </label>
                <span className="flex-1" />
                <DictationButton
                  appearance="composer"
                  disabled={threadSending || threadLoading || !threadParent}
                  isArabic={isArabic}
                  onTranscript={(text) => insertDictation(text, "thread")}
                />
                <ChatSendButton
                  busy={threadSending || uploadState?.surface === "thread"}
                  disabled={
                    threadSending ||
                    Boolean(uploadState) ||
                    !threadParent ||
                    (!threadComposerText.trim() && !threadUploads.length)
                  }
                  label={copy.sendReply}
                  onClick={() => void sendThreadMessage()}
                  title={copy.sendReply}
                />
              </>
            }
          >
            <input
              accept={MESSAGING_UPLOAD_ACCEPT_WITH_EXTENSIONS}
              className="sr-only"
              multiple
              onChange={(event) => chooseUpload(event, "thread")}
              ref={threadUploadInputRef}
              tabIndex={-1}
              type="file"
            />
            <MarkdownComposerInput
              aria-activedescendant={
                composerMention?.surface === "thread" && composerMention.suggestions.length
                  ? `portal-messaging-thread-mentions-${composerMention.activeIndex}`
                  : undefined
              }
              aria-autocomplete="list"
              aria-controls={composerMention?.surface === "thread" ? "portal-messaging-thread-mentions" : undefined}
              aria-expanded={composerMention?.surface === "thread"}
              aria-haspopup="listbox"
              aria-label={copy.writeReply}
              className="portal-chat-textarea block max-h-48 min-h-[44px] w-full overflow-y-auto bg-transparent px-4 pb-1 pt-3 text-[15px] leading-[1.45] text-foreground outline-none max-sm:text-[16px]"
              dir="auto"
              disabled={threadSending || threadLoading || !threadParent}
              maxLength={5_000}
              name="threadReply"
              onChange={(event) => changeComposer(event, "thread")}
              onKeyDown={threadComposerKeyDown}
              onPaste={(event) => pasteUpload(event, "thread")}
              placeholder={copy.writeReply}
              ref={threadComposerRef}
              role="combobox"
              value={threadComposerText}
            />
          </ChatComposer>
        </div>
      </>
    );
  }

  /** The message a previewed file came with: timeline, thread parent or reply. */
  function previewFileMessage(file: PreviewFile | null) {
    const id = file?.messageId;
    if (!id) return null;
    return (
      messages.find((candidate) => candidate.id === id) ??
      (threadParent?.id === id ? threadParent : null) ??
      threadReplies.find((candidate) => candidate.id === id) ??
      null
    );
  }

  function canOpenFileThread(message: MessagingMessageDto) {
    return !message.system && !message.ai && selectedRoom?.kind !== "ai" && !message.id.startsWith("local-");
  }

  function updateViewerThread(next: typeof viewerThread) {
    viewerThreadRef.current = next;
    setViewerThread(next);
  }

  /** Keeps the open thread on the previewed file's thread, like Slack. */
  function followPreviewedFile(file: PreviewFile | null) {
    const current = viewerThreadRef.current;
    if (!file) {
      if (!current) return;
      updateViewerThread(null);
      if (!current.changed) return;
      if (current.restoreParent) openThread(current.restoreParent, false);
      else closeThread(false);
      return;
    }
    const message = previewFileMessage(file);
    const base = current ?? {
      changed: false,
      restoreParent: activeThreadIdRef.current
        ? threadParent ?? messages.find((candidate) => candidate.id === activeThreadIdRef.current) ?? null
        : null,
    };
    const threadId = message && canOpenFileThread(message) ? message.threadId ?? message.id : null;
    if (message && threadId && threadId !== activeThreadIdRef.current) {
      openThread(message, false);
      updateViewerThread({ ...base, changed: true });
    } else if (!current) {
      updateViewerThread(base);
    }
  }

  function describePreviewFile(file: PreviewFile): FilePreviewSource | null {
    const message = previewFileMessage(file);
    if (!message) return null;
    const threadId = canOpenFileThread(message) ? message.threadId ?? message.id : null;
    const room = rooms.find((candidate) => candidate.id === message.roomId);
    const sent = new Date(message.sentAt);
    return {
      avatar: messageAvatar(message),
      onShowInConversation: () => selectRoom(message.roomId, message.id),
      roomLabel: room ? `${room.kind === "channel" ? "#" : ""}${room.displayName}` : "",
      senderName: senderDisplayName(message),
      sentAt: `${dayLabel(message.sentAt)}, ${timeFormatter.format(sent)}`,
      thread: threadId ? (
        activeThreadId === threadId ? (
          renderThreadConversation()
        ) : (
          <div className="flex items-center justify-center gap-2 py-8 text-[13px] text-muted-foreground">
            <LoaderCircle className="portal-messaging-spin size-4" />
            <span>{copy.threadLoading}</span>
          </div>
        )
      ) : undefined,
    };
  }

  if (!access.available) {
    const detail =
      access.reason === "identity_required" || access.reason === "full_session_required"
        ? copy.accessIdentity
        : access.reason === "membership_required"
          ? copy.accessMembership
          : copy.accessConfiguration;
    return (
      <main className="portal-messaging-unavailable" id="messages-content">
        <span className="portal-messaging-unavailable-icon">
          <MessageCircle aria-hidden="true" size={26} />
        </span>
        <h2>{copy.accessTitle}</h2>
        <p>{detail}</p>
      </main>
    );
  }

  // The voice conversation takes the thread/profile column; either of those closes it.
  const showVoicePanel = voicePanelOpen && !activeThreadId && !profilePerson && selectedRoom?.kind === "ai";

  return (
    <FilePreviewProvider
      describe={describePreviewFile}
      gallery={timelineGallery}
      isArabic={isArabic}
      onActiveFileChange={followPreviewedFile}
    >
    <main
      className="portal-messaging-layout portal-chat-layout h-full min-h-[520px] min-w-0"
      data-room-open={String(Boolean(selectedRoom) || newMessageOpen)}
      data-thread-open={String(Boolean((activeThreadId && !viewerThread) || profilePerson || showVoicePanel))}
      id="messages-content"
    >
      <aside
        aria-label={copy.channels}
        className="portal-messaging-room-list portal-chat-sidebar flex w-full shrink-0 flex-col overflow-hidden border-e border-border bg-surface-1 md:w-[260px]"
      >
        <ChatSidebar
          aiPending={aiChatPending}
          aiThreads={aiThreadRooms}
          channels={channelRooms}
          copy={sidebarCopy}
          directs={directRooms}
          appEntries={[
            {
              icon: <LayoutGrid aria-hidden="true" />,
              id: "agents-directory",
              label: ui.browseAgents,
              onSelect: () => router.push("/agents"),
            },
            ...agentRooms.map((room) => {
              const bot = agentBotForRoom(room)!;
              return {
                icon: (
                  <AgentAvatar
                    color={bot.avatarColor}
                    decorative
                    name={bot.name}
                    size="xs"
                    src={bot.hasAvatar ? `/api/profile/avatar/messaging/${encodeURIComponent(bot.rcUserId)}` : null}
                  />
                ),
                id: room.id,
                label: bot.name,
                onSelect: () => selectRoom(room.id),
                unread: room.unread || undefined,
              };
            }),
          ]}
          header={
            <div className="shrink-0 px-3 pb-2 pt-3">
              <div className="flex h-8 items-center gap-1">
                <AppShellMenuButton className="-ms-1" />
                <h1 className="min-w-0 flex-1 truncate ps-1 text-[17px] font-bold tracking-tight">
                  {ui.chatTitle}
                </h1>
                <ChatNavIconButton
                  className="size-8 [&_svg]:size-4"
                  label={NEW_MESSAGE_LABELS[isArabic ? "ar" : "en"].title}
                  onClick={() => setNewMessageOpen(true)}
                >
                  <SquarePen aria-hidden="true" />
                </ChatNavIconButton>
                <DropdownMenu.Simple
                  trigger={
                    <ChatNavIconButton className="size-8 [&_svg]:size-4" label={ui.chatListOptions}>
                      <Ellipsis aria-hidden="true" />
                    </ChatNavIconButton>
                  }
                >
                  <DropdownMenu.Popup align="end" dir={isArabic ? "rtl" : "ltr"} width="md">
                    <DropdownMenu.Items>
                      <DropdownMenu.Item
                        icon={<Hash className="size-4" />}
                        onClick={() => setCreateChannelOpen(true)}
                      >
                        {copy.newChannel}
                      </DropdownMenu.Item>
                      <DropdownMenu.Item icon={<Compass className="size-4" />} onClick={openBrowseDialog}>
                        {copy.browseChannels}
                      </DropdownMenu.Item>
                      <DropdownMenu.Separator />
                      <DropdownMenu.Item
                        icon={<Check className={cn("size-4", conversationFilter !== "unread" && "opacity-0")} />}
                        onClick={() =>
                          setConversationFilter((current) => (current === "unread" ? "all" : "unread"))
                        }
                      >
                        {ui.unreadOnly}
                      </DropdownMenu.Item>
                      <DropdownMenu.Item
                        icon={<Check className={cn("size-4", conversationFilter !== "favorites" && "opacity-0")} />}
                        onClick={() =>
                          setConversationFilter((current) => (current === "favorites" ? "all" : "favorites"))
                        }
                      >
                        {ui.favoritesOnly}
                      </DropdownMenu.Item>
                      <DropdownMenu.Item icon={<List className="size-4" />} onClick={() => setConversationListsDialog(true)}>
                        {copy.conversationLists}
                      </DropdownMenu.Item>
                      <DropdownMenu.Separator />
                      <DropdownMenu.Item icon={<AtSign className="size-4" />} onClick={() => void openMentionHistory()}>
                        {copy.mentions}
                      </DropdownMenu.Item>
                      <DropdownMenu.Item icon={<Bookmark className="size-4" />} onClick={() => void openSavedMessages()}>
                        {copy.savedMessages}
                      </DropdownMenu.Item>
                    </DropdownMenu.Items>
                  </DropdownMenu.Popup>
                </DropdownMenu.Simple>
              </div>
              <div className="relative mt-2">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  aria-label={copy.searchMessages}
                  autoComplete="off"
                  className="h-8 w-full rounded-md border border-border bg-background ps-8 pe-8 text-[14px] text-foreground outline-none placeholder:text-muted-foreground focus:border-border-prominent max-sm:h-10 max-sm:text-[16px]"
                  name="messageSearch"
                  onChange={(event) => changeSearchQuery(event.target.value)}
                  placeholder={ui.searchPlaceholder}
                  type="search"
                  value={searchQuery}
                />
                {searching ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="portal-messaging-spin absolute end-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                ) : null}
              </div>
              {selectedConversationList || conversationFilter !== "all" ? (
                <button
                  className="mt-2 flex h-7 w-full items-center gap-1.5 rounded-md bg-soft-primary px-2 text-start text-[12px] font-medium text-soft-primary-foreground"
                  onClick={() => {
                    setConversationFilter("all");
                    setSelectedConversationListId(null);
                  }}
                  type="button"
                >
                  <X aria-hidden="true" className="size-3.5" />
                  <span className="truncate">
                    {selectedConversationList
                      ? copy.showingList.replace("{name}", selectedConversationList.name)
                      : conversationFilter === "unread"
                        ? ui.unreadOnly
                        : ui.favoritesOnly}
                  </span>
                </button>
              ) : null}
            </div>
          }
          onArchiveThread={(room) => void archiveAiChat(room)}
          onBrowseChannels={openBrowseDialog}
          onNewChannel={() => setCreateChannelOpen(true)}
          onNewDirect={() => setNewMessageOpen(true)}
          onNewThread={() => void createAiChat()}
          onOpenAllThreads={() => setAiThreadsOpen(true)}
          onRenameThread={(room, title) => void renameAiChat(room, title)}
          onSelectRoom={(roomId) => selectRoom(roomId)}
          override={
            searchQuery.trim() ? (
              <div aria-live="polite" className="px-1.5">
                {directoryMatches.length ? (
                  <section aria-label={copy.people} className="pb-2">
                    <h2 className="px-2.5 pb-1 pt-1 text-[12px] font-semibold text-muted-foreground">{copy.people}</h2>
                    {directoryMatches.map((person) => (
                      <ChatNavItem
                        disabled={Boolean(startingDirectId)}
                        icon={
                          <ChatNavAvatar
                            name={person.name}
                            presence={person.presence}
                            src={`/api/profile/avatar/messaging/${encodeURIComponent(person.id)}`}
                          />
                        }
                        key={person.id}
                        label={person.name}
                        onClick={() => void startDirectConversation(person)}
                        title={`${copy.startDirect}: ${person.name}`}
                      />
                    ))}
                  </section>
                ) : null}
                <h2 className="px-2.5 pb-1 pt-1 text-[12px] font-semibold text-muted-foreground">{ui.messages}</h2>
                {searchResults.length ? (
                  searchResults.map((result) => (
                    <button
                      className="mx-0 flex w-full flex-col gap-0.5 rounded-md px-2.5 py-1.5 text-start outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                      key={`${result.room.id}:${result.message.id}`}
                      onClick={() => chooseSearchResult(result)}
                      type="button"
                    >
                      <span className="truncate text-[12px] font-semibold text-secondary-foreground" dir="auto">
                        {result.room.kind === "channel" ? "#" : ""}
                        {result.room.displayName}
                      </span>
                      <span className="line-clamp-2 text-[13px] text-foreground" dir="auto">
                        {displayMessagingMentions(result.message.text, mentionNames)}
                      </span>
                    </button>
                  ))
                ) : searching ? null : (
                  <ChatNavEmpty>{copy.noSearchResults}</ChatNavEmpty>
                )}
              </div>
            ) : roomsLoading ? (
              <div className="flex items-center gap-2 px-4 py-3 text-[13px] text-muted-foreground">
                <LoaderCircle className="portal-messaging-spin size-4" />
                {copy.loading}
              </div>
            ) : undefined
          }
          presenceLabel={(presence) => presenceText(presence)}
          renderRoomMenu={(room) => renderRoomMenu(room)}
          selectedRoomId={newMessageOpen ? null : selectedRoomId}
        />
      </aside>

      <section
        aria-label={selectedRoom?.displayName}
        className="portal-messaging-conversation portal-chat-conversation flex min-w-0 flex-1 flex-col overflow-hidden bg-background"
      >
        {newMessageOpen ? (
          <NewMessageView
            agents={agentBots.bots
              .filter((bot) => bot.active && !bot.archived)
              .map((bot) => ({
                agentId: bot.agentId,
                avatarColor: bot.avatarColor,
                hasAvatar: bot.hasAvatar,
                name: bot.name,
                rcUserId: bot.rcUserId,
              }))}
            isArabic={isArabic}
            labels={NEW_MESSAGE_LABELS[isArabic ? "ar" : "en"]}
            onBack={() => setNewMessageOpen(false)}
            onOpenAgent={(agentId) => void openAgentConversation(agentId)}
            onOpenRoom={(roomId) => selectRoom(roomId)}
            onSend={sendNewMessage}
            rooms={conversationRooms}
          />
        ) : selectedRoom ? (
          <>
            <header className="flex h-[52px] shrink-0 items-center gap-1 border-b border-border px-2 sm:px-4">
              <button
                aria-label={isArabic ? "العودة إلى المحادثات" : "Back to conversations"}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-secondary-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring md:hidden"
                onClick={() => selectRoom(null)}
                type="button"
              >
                <ArrowLeft aria-hidden="true" className="size-5 rtl:-scale-x-100" />
              </button>
              <button
                aria-label={`${copy.conversationDetails}: ${selectedRoom.displayName}`}
                className="flex h-9 min-w-0 items-center gap-1.5 rounded-md px-1.5 text-start outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() =>
                  selectedRoom.kind === "ai" ? setAiThreadsOpen(true) : setConversationInfoPanel(true)
                }
                type="button"
              >
                <span className="flex size-5 shrink-0 items-center justify-center text-secondary-foreground [&_svg]:size-4">
                  {selectedRoom.kind === "ai" ? (
                    <BrandIcon className="text-primary" icon="mark" size="sm" />
                  ) : selectedRoom.kind === "channel" ? (
                    <Hash aria-hidden="true" />
                  ) : agentBotForRoom(selectedRoom) ? (
                    <AgentAvatar
                      color={agentBotForRoom(selectedRoom)!.avatarColor}
                      name={selectedRoom.displayName}
                      size="xs"
                      src={
                        agentBotForRoom(selectedRoom)!.hasAvatar
                          ? `/api/profile/avatar/messaging/${encodeURIComponent(selectedRoom.peerUserIds[0])}`
                          : null
                      }
                    />
                  ) : selectedRoom.kind === "direct" && !roomHasMultiplePeers(selectedRoom) ? (
                    <ChatNavAvatar
                      name={selectedRoom.displayName}
                      presence={selectedRoom.presence ?? "offline"}
                      src={
                        selectedRoom.peerUserIds[0] && selectedRoom.peerHasAvatar
                          ? `/api/profile/avatar/messaging/${encodeURIComponent(selectedRoom.peerUserIds[0])}`
                          : undefined
                      }
                    />
                  ) : selectedRoom.kind === "direct" ? (
                    <Users aria-hidden="true" />
                  ) : (
                    <Lock aria-hidden="true" />
                  )}
                </span>
                <h2 className="truncate text-[16px] font-bold leading-6 text-foreground" dir="auto">
                  {selectedRoom.displayName}
                </h2>
                <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
              </button>
              <p className="hidden min-w-0 flex-1 truncate text-[13px] text-muted-foreground lg:block" dir="auto">
                {selectedRoom.kind === "ai"
                  ? ui.aiTopic
                  : agentBotForRoom(selectedRoom)
                    ? ui.agentTopic
                  : selectedRoom.kind === "direct" && roomHasMultiplePeers(selectedRoom)
                    ? copy.groupDirect
                    : selectedRoom.kind === "direct"
                      ? presenceText(selectedRoom.presence ?? "offline")
                      : selectedRoom.topic}
              </p>
              <span className="flex-1 lg:hidden" />
              <div className="flex shrink-0 items-center gap-0.5">
                {selectedRoom.kind !== "ai" ? (
                  <>
                    {headerMemberCount !== null && selectedRoom.kind !== "direct" ? (
                      <button
                        aria-label={`${headerMemberCount} ${ui.members}`}
                        className="hidden h-8 items-center gap-1.5 rounded-md border border-border px-2 text-[13px] font-medium text-secondary-foreground hover:bg-accent sm:inline-flex"
                        onClick={() => setConversationInfoPanel(true)}
                        title={ui.members}
                        type="button"
                      >
                        <Users aria-hidden="true" className="size-3.5" />
                        <span className="tabular-nums">{headerMemberCount}</span>
                      </button>
                    ) : null}
                    <ChatToolbarButton
                      aria-busy={startingCall === "audio"}
                      className="max-sm:hidden"
                      disabled={Boolean(startingCall)}
                      label={copy.startAudioCall}
                      onClick={() => void startRoomCall("audio")}
                    >
                      {startingCall === "audio" ? <LoaderCircle className="portal-messaging-spin" /> : <Phone aria-hidden="true" />}
                    </ChatToolbarButton>
                    <ChatToolbarButton
                      aria-busy={startingCall === "video"}
                      disabled={Boolean(startingCall)}
                      label={copy.startVideoCall}
                      onClick={() => void startRoomCall("video")}
                    >
                      {startingCall === "video" ? <LoaderCircle className="portal-messaging-spin" /> : <Video aria-hidden="true" />}
                    </ChatToolbarButton>
                    <InRoomSearch
                      isArabic={isArabic}
                      mentionNames={mentionNames}
                      onSelectResult={(result) => selectRoom(result.room.id, result.message.id)}
                      room={{
                        displayName: selectedRoom.displayName,
                        id: selectedRoom.id,
                        kind: selectedRoom.kind,
                      }}
                      searchMessages={fetchMessagingSearch}
                    />
                    <ChatToolbarButton
                      active={conversationInfoPanel}
                      label={copy.conversationDetails}
                      onClick={() => setConversationInfoPanel((current) => !current)}
                    >
                      <PanelRight aria-hidden="true" />
                    </ChatToolbarButton>
                  </>
                ) : (
                  <>
                    {/* The sidebar has New thread and All threads from md up; these cover phones. */}
                    <ChatToolbarButton
                      className="md:hidden"
                      disabled={aiChatPending}
                      label={sidebarCopy.newThread}
                      onClick={() => void createAiChat()}
                    >
                      <SquarePen aria-hidden="true" />
                    </ChatToolbarButton>
                    <ChatToolbarButton
                      className="md:hidden"
                      label={sidebarCopy.allThreads}
                      onClick={() => setAiThreadsOpen(true)}
                    >
                      <History aria-hidden="true" />
                    </ChatToolbarButton>
                  </>
                )}
                <DropdownMenu.Simple
                  trigger={
                    <ChatToolbarButton label={copy.conversationActions}>
                      <MoreVertical aria-hidden="true" />
                    </ChatToolbarButton>
                  }
                >
                  <DropdownMenu.Popup align="end" dir={isArabic ? "rtl" : "ltr"} width="md">
                    <DropdownMenu.Items>
                      {selectedRoom.kind !== "ai" ? (
                        <>
                          <DropdownMenu.Item
                            icon={<Sparkles className="size-4" />}
                            onClick={() => setSummarizeRequest((current) => current + 1)}
                          >
                            {chatAiLabels.summarizeChat}
                          </DropdownMenu.Item>
                          <DropdownMenu.Item icon={<Pin className="size-4" />} onClick={() => void openPinnedMessages()}>
                            {copy.pinnedMessages}
                          </DropdownMenu.Item>
                          <DropdownMenu.Item icon={<Files className="size-4" />} onClick={() => setRoomDocumentsPanel(true)}>
                            {copy.sharedFiles}
                          </DropdownMenu.Item>
                          <DropdownMenu.Item icon={<Phone className="size-4" />} onClick={() => void startRoomCall("audio")}>
                            {copy.startAudioCall}
                          </DropdownMenu.Item>
                          <DropdownMenu.Item icon={<Settings className="size-4" />} onClick={() => openRoomSettings(selectedRoom)}>
                            {copy.roomSettings}
                          </DropdownMenu.Item>
                          <DropdownMenu.Separator />
                          <DropdownMenu.Item
                            icon={<Trash2 className="size-4" />}
                            onClick={() => requestConversationAction("clear", selectedRoom)}
                          >
                            {copy.clearConversation}
                          </DropdownMenu.Item>
                        </>
                      ) : (
                        <>
                          <DropdownMenu.Item icon={<Pencil className="size-4" />} onClick={() => setAiThreadsOpen(true)}>
                            {sidebarCopy.renameThread}
                          </DropdownMenu.Item>
                          <DropdownMenu.Item
                            disabled={aiChatPending || aiThreadRooms.length <= 1}
                            icon={<Archive className="size-4" />}
                            onClick={() => void archiveAiChat(selectedRoom)}
                          >
                            {sidebarCopy.archiveThread}
                          </DropdownMenu.Item>
                        </>
                      )}
                      <DropdownMenu.Item
                        icon={<ExternalLink className="size-4" />}
                        onClick={() => window.open(messagingPath(selectedRoom.id), "_blank", "noopener,noreferrer")}
                      >
                        {isArabic ? "فتح المحادثة في نافذة جديدة" : "Open conversation in a new window"}
                      </DropdownMenu.Item>
                    </DropdownMenu.Items>
                  </DropdownMenu.Popup>
                </DropdownMenu.Simple>
              </div>
            </header>

            <div
              className="portal-chat-timeline min-h-0 flex-1 overflow-y-auto overscroll-contain"
              ref={timelineScrollRef}
            >
              <div className="flex min-h-full flex-col justify-end pb-3 pt-4">
                {/* Slack-style intro once the start of the history is loaded. */}
                {!messagesLoading && !messageOpenError && !messagePage?.hasMore && !isOpenMeetAiRoom(selectedRoom) ? (
                  <div className="px-4 pb-4 pt-6 sm:px-5" data-testid="conversation-intro">
                    <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-surface-2 text-secondary-foreground">
                      {selectedRoom.kind === "channel" ? <Hash aria-hidden="true" className="size-6" /> : <MessageCircle aria-hidden="true" className="size-6" />}
                    </div>
                    <p className="text-[20px] font-bold text-foreground" dir="auto">
                      {selectedRoom.kind === "channel" ? `#${selectedRoom.displayName}` : selectedRoom.displayName}
                    </p>
                    <p className="mt-1 text-[14px] text-secondary-foreground" dir="auto">
                      {(selectedRoom.kind === "direct" ? copy.introDirect : copy.introBeginning).replace(
                        "{name}",
                        selectedRoom.kind === "channel" ? `#${selectedRoom.displayName}` : selectedRoom.displayName,
                      )}
                      {selectedRoom.description ? ` ${selectedRoom.description}` : ""}
                    </p>
                    {selectedRoom.kind !== "direct" ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          appearance="outline"
                          onClick={openAddMembersDialog}
                          size="sm"
                          startIcon={<UserPlus className="size-4" />}
                          variant="secondary"
                        >
                          {copy.introAddPeople}
                        </Button>
                        {canManageRoomSettings(selectedRoom) ? (
                          <Button
                            appearance="outline"
                            onClick={() => openRoomSettings(selectedRoom)}
                            size="sm"
                            startIcon={<Pencil className="size-4" />}
                            variant="secondary"
                          >
                            {selectedRoom.description ? copy.introEditDescription : copy.introAddDescription}
                          </Button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ) : null}
                {!messagesLoading && messagePage?.hasMore ? (
                  <div className="flex justify-center px-4 pb-2">
                    <Button
                      appearance="ghost"
                      disabled={loadingEarlier}
                      onClick={() => void loadEarlierMessages()}
                      size="sm"
                      startIcon={loadingEarlier ? <LoaderCircle className="portal-messaging-spin size-4" /> : undefined}
                      variant="secondary"
                    >
                      {copy.loadEarlier}
                    </Button>
                  </div>
                ) : null}
                {messageOpenError ? (
                  <div className="flex flex-col items-center gap-1 px-6 py-10 text-center" role="alert">
                    <MessageCircle aria-hidden="true" className="size-6 text-muted-foreground" />
                    <strong className="text-[15px]">{copy.cantOpenMessageTitle}</strong>
                    <span className="text-[13px] text-muted-foreground">{copy.cantOpenMessageDetail}</span>
                  </div>
                ) : messagesLoading ? (
                  <div className="flex items-center justify-center gap-2 py-10 text-[13px] text-muted-foreground">
                    <LoaderCircle className="portal-messaging-spin size-4" />
                    {copy.loading}
                  </div>
                ) : messages.length ? (
                  messages.map((message, index) => renderTimelineMessage(message, index))
                ) : isOpenMeetAiRoom(selectedRoom) ? (
                  <div className="flex flex-1 flex-col px-4">
                    <AiLanding
                      isArabic={isArabic}
                      labels={{
                        heading: copy.aiLandingHeading,
                        subline: copy.aiLandingSubline,
                        suggestions: [
                          copy.aiLandingToday,
                          copy.aiLandingPrep,
                          copy.aiLandingFollowUp,
                          copy.aiLandingFindTime,
                          copy.aiLandingMissed,
                        ],
                      }}
                      onSelectSuggestion={(suggestion) => {
                        setComposerText(suggestion);
                        window.requestAnimationFrame(() => composerRef.current?.focus());
                      }}
                    />
                  </div>
                ) : null}
                <div ref={messageEndRef} />
              </div>
            </div>

            <div className="shrink-0 px-3 pb-3 sm:px-5 sm:pb-4">
              {inactiveAgentNotice ? (
                <p
                  className="rounded-xl border border-border bg-surface-1 px-4 py-3 text-sm text-secondary-foreground"
                  role="status"
                >
                  {inactiveAgentNotice}
                </p>
              ) : recordingVoice ? (
                <div className="rounded-xl border border-border-prominent p-2">
                  <VoiceRecorder
                    isArabic={isArabic}
                    onCancel={() => setRecordingVoice(false)}
                    onSend={(file) => {
                      setRecordingVoice(false);
                      void uploadFile(file, "timeline");
                    }}
                  />
                </div>
              ) : (
                <>
                  <div className="relative">
                    <MentionAutocomplete
                      label={copy.people}
                      onChoose={chooseComposerMention}
                      state={composerMention?.surface === "timeline" ? composerMention : null}
                    />
                    <MeetingAgentSuggestionMenu
                      onChoose={chooseAgentCommand}
                      suggestion={agentCommandSuggestion}
                    />
                  </div>
                  {selectedRoom.kind !== "ai" ? (
                    <div className="portal-chat-ai-strip">
                  <ChatAiActions
                    disabled={sending || Boolean(uploadState) || !selectedRoomId}
                    draft={composerText}
                    labels={chatAiLabels}
                    mode="composer"
                    onAcceptRefinement={(nextDraft) => {
                      setComposerText(nextDraft);
                      window.requestAnimationFrame(() => composerRef.current?.focus());
                    }}
                    onUndoRefinement={(priorDraft, acceptedDraft) => {
                      setComposerText((current) => (current === acceptedDraft ? priorDraft : current));
                      window.requestAnimationFrame(() => composerRef.current?.focus());
                    }}
                    outputLanguage={outputLanguage}
                    roomId={selectedRoomId ?? ""}
                    // Only worth offering when the person came back to a backlog.
                    showSummary={Boolean(
                      selectedRoomId &&
                        newMarker?.roomId === selectedRoomId &&
                        newMarker.count >= SUMMARY_BACKLOG_MESSAGES,
                    )}
                    summarizeRequest={summarizeRequest}
                  />
                    </div>
                  ) : null}
                  <ChatComposer
                    dragging={dragSurface === "timeline"}
                    dropLabel={copy.dropFile}
                    header={
                      composerQuote || timelineUploads.length ? (
                        <>
                          {composerQuote ? (
                            <div className="flex w-full items-center gap-2 rounded-lg border-s-2 border-border-prominent bg-surface-1 py-1 pe-1 ps-2.5">
                              <div className="min-w-0 flex-1 text-[12px]">
                                <p className="font-semibold text-secondary-foreground" dir="auto">
                                  {copy.replyingTo} {composerQuote.label}
                                </p>
                                <p className="truncate text-muted-foreground" dir="auto">{composerQuote.preview}</p>
                              </div>
                              <ChatNavIconButton label={copy.cancelReply} onClick={cancelComposerQuote}>
                                <X aria-hidden="true" />
                              </ChatNavIconButton>
                            </div>
                          ) : null}
                          {timelineUploads.map((pending) => renderUploadChip(pending))}
                        </>
                      ) : undefined
                    }
                    onDragEnter={(event) => dragUpload(event, "timeline")}
                    onDragLeave={leaveUpload}
                    onDragOver={(event) => dragUpload(event, "timeline")}
                    onDrop={(event) => dropUpload(event, "timeline")}
                    toolbar={
                      <>
                        {selectedRoom.kind !== "ai" ? (
                          <DropdownMenu.Simple
                            trigger={
                              <ChatToolbarButton
                                disabled={sending || Boolean(uploadState)}
                                label={isArabic ? "إضافة" : "Add"}
                              >
                                <Plus aria-hidden="true" />
                              </ChatToolbarButton>
                            }
                          >
                            <DropdownMenu.Popup align="start" dir={isArabic ? "rtl" : "ltr"} side="top" width="md">
                              <DropdownMenu.Items>
                                <DropdownMenu.Item
                                  icon={<Paperclip className="size-4" />}
                                  onClick={() => uploadInputRef.current?.click()}
                                >
                                  {copy.attachFile}
                                </DropdownMenu.Item>
                                <DropdownMenu.Item icon={<Mic className="size-4" />} onClick={() => setRecordingVoice(true)}>
                                  {isArabic ? "تسجيل رسالة صوتية" : "Record a voice message"}
                                </DropdownMenu.Item>
                              </DropdownMenu.Items>
                            </DropdownMenu.Popup>
                          </DropdownMenu.Simple>
                        ) : null}
                        <ChatToolbarButton
                          active={formattingOpen}
                          aria-expanded={formattingOpen}
                          label={isArabic ? "أدوات التنسيق" : "Formatting"}
                          onClick={() => setFormattingOpen((current) => !current)}
                        >
                          <Type aria-hidden="true" />
                        </ChatToolbarButton>
                        {formattingOpen ? (
                          <span className="flex items-center gap-0.5 max-sm:order-first max-sm:basis-full" data-slot="composer-formatting">
                            {renderFormatButtons("timeline")}
                          </span>
                        ) : null}
                        <span className="portal-chat-emoji-trigger">
                          <EmojiPicker
                            disabled={sending}
                            onSelect={(shortname) => insertEmoji(shortname, "timeline")}
                            triggerClassName="inline-flex size-8 items-center justify-center rounded-full text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                            triggerIcon={<Smile aria-hidden="true" className="size-4" />}
                            triggerLabel={ui.emoji}
                          />
                        </span>
                        {selectedRoom.kind !== "ai" ? (
                          <ChatToolbarButton
                            disabled={sending}
                            label={ui.mention}
                            onClick={() => insertMentionTrigger("timeline")}
                          >
                            <AtSign aria-hidden="true" />
                          </ChatToolbarButton>
                        ) : null}
                        <span className="flex-1" />
                        <DictationButton
                          appearance="composer"
                          disabled={sending}
                          isArabic={isArabic}
                          onTranscript={(text) => insertDictation(text, "timeline")}
                        />
                        {selectedRoom.kind === "ai" ? (
                          <VoiceModeButton
                            appearance="composer"
                            isArabic={isArabic}
                            onOpen={openVoicePanel}
                          />
                        ) : null}
                        <ChatSendButton
                          busy={sending || uploadState?.surface === "timeline"}
                          disabled={
                            sending ||
                            Boolean(uploadState) ||
                            (!composerText.trim() && !timelineUploads.length)
                          }
                          label={copy.send}
                          onClick={() => void sendMessage()}
                          title={`${copy.send} (Enter)`}
                        />
                      </>
                    }
                  >
                    <input
                      accept={MESSAGING_UPLOAD_ACCEPT_WITH_EXTENSIONS}
                      className="sr-only"
                      disabled={selectedRoom.kind === "ai"}
                      multiple
                      onChange={(event) => chooseUpload(event, "timeline")}
                      ref={uploadInputRef}
                      tabIndex={-1}
                      type="file"
                    />
                    <MarkdownComposerInput
                      aria-activedescendant={
                        composerMention?.surface === "timeline" && composerMention.suggestions.length
                          ? `portal-messaging-timeline-mentions-${composerMention.activeIndex}`
                          : undefined
                      }
                      aria-autocomplete="list"
                      aria-controls={composerMention?.surface === "timeline" ? "portal-messaging-timeline-mentions" : undefined}
                      aria-expanded={composerMention?.surface === "timeline"}
                      aria-haspopup="listbox"
                      aria-label={copy.typeMessage}
                      className="portal-chat-textarea block max-h-60 min-h-[44px] w-full overflow-y-auto bg-transparent px-4 pb-1 pt-3 text-[15px] leading-[1.45] text-foreground outline-none max-sm:text-[16px]"
                      dir="auto"
                      disabled={sending}
                      maxLength={5_000}
                      name="message"
                      onChange={(event) => changeComposer(event, "timeline")}
                      onKeyDown={composerKeyDown}
                      onPaste={(event) => pasteUpload(event, "timeline")}
                      placeholder={
                        selectedRoom.kind === "ai"
                          ? ui.askAi
                          : isArabic
                            ? `رسالة إلى ${selectedRoom.kind === "channel" ? "#" : ""}${selectedRoom.displayName}`
                            : `Message ${selectedRoom.kind === "channel" ? "#" : ""}${selectedRoom.displayName}`
                      }
                      ref={composerRef}
                      role="combobox"
                      value={composerText}
                    />
                  </ChatComposer>
                  <div className="flex h-5 items-center gap-2 px-1 pt-1 text-[12px] text-muted-foreground" aria-live="polite" role="status">
                    {typingStatus ? (
                      <span className="truncate" dir="auto">
                        <span className="portal-messaging-typing-dots" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>{" "}
                        {typingStatus}
                      </span>
                    ) : sending && selectedRoom.kind === "ai" ? (
                      <span className="truncate">{copy.aiThinking}</span>
                    ) : null}
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <div
            className="portal-messaging-desktop-empty flex flex-1 flex-col items-center justify-center gap-2 text-[14px] text-muted-foreground"
            role={messageOpenError ? "alert" : undefined}
          >
            <MessageCircle aria-hidden="true" className="size-7" />
            {messageOpenError ? (
              <>
                <strong className="text-foreground">{copy.cantOpenMessageTitle}</strong>
                <span>{copy.cantOpenMessageDetail}</span>
              </>
            ) : (
              copy.noRooms
            )}
          </div>
        )}
      </section>

      {activeThreadId && !viewerThread ? (
        <aside
          aria-busy={threadLoading}
          aria-labelledby="portal-messaging-thread-title"
          className="portal-messaging-thread-drawer portal-chat-thread flex flex-col border-s border-border bg-background"
        >
          <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-border px-4">
            <div className="min-w-0 flex-1">
              <h2 className="text-[16px] font-bold leading-5" id="portal-messaging-thread-title">
                {copy.threadTitle}
              </h2>
              {selectedRoom ? (
                <p className="truncate text-[12px] leading-4 text-muted-foreground" dir="auto">
                  {selectedRoom.kind === "channel" ? "#" : ""}
                  {selectedRoom.displayName}
                </p>
              ) : null}
            </div>
            <ChatToolbarButton
              active={threadFollowing}
              disabled={threadFollowPending || threadLoading || !threadParent}
              label={threadFollowing ? copy.unfollowThread : copy.followThread}
              onClick={() => void toggleThreadFollowing()}
            >
              {threadFollowPending ? (
                <LoaderCircle className="portal-messaging-spin" />
              ) : threadFollowing ? (
                <BellOff aria-hidden="true" />
              ) : (
                <Bell aria-hidden="true" />
              )}
            </ChatToolbarButton>
            <ChatToolbarButton
              label={copy.closeThread}
              onClick={() => closeThread()}
              ref={threadCloseButtonRef}
            >
              <X aria-hidden="true" />
            </ChatToolbarButton>
          </header>

          {renderThreadConversation()}
        </aside>
      ) : null}

      {error ? (
        <div className="portal-messaging-error" role="alert">
          <span>{error}</span>
          <button aria-label={copy.cancel} onClick={() => setError(null)} type="button">
            <X size={15} />
          </button>
        </div>
      ) : null}

      {activeCall ? (
        <CallOverlay
          call={activeCall}
          isArabic={isArabic}
          onClose={() => setActiveCall(null)}
          onEnd={dismissActiveCall}
        />
      ) : null}

      <AiThreadsDialog
        copy={isArabic ? AI_THREADS_COPY_AR : AI_THREADS_COPY_EN}
        isArabic={isArabic}
        onArchive={(room) => void archiveAiChat(room)}
        onNewThread={() => void createAiChat()}
        onOpenChange={setAiThreadsOpen}
        onRename={(room, title) => void renameAiChat(room, title)}
        onSelect={(roomId) => selectRoom(roomId)}
        open={aiThreadsOpen}
        pending={aiChatPending}
        selectedRoomId={selectedRoomId}
        threads={aiThreadRooms}
      />

      <MediaGalleryDialog
        isArabic={isArabic}
        onOpenChange={setRoomDocumentsPanel}
        onOpenMessage={(messageId) => {
          setRoomDocumentsPanel(false);
          if (selectedRoom) selectRoom(selectedRoom.id, messageId);
        }}
        open={roomDocumentsPanel}
        refreshToken={messages.length}
        roomId={selectedRoom?.id ?? null}
        roomName={`${selectedRoom?.kind === "channel" ? "#" : ""}${selectedRoom?.displayName ?? ""}`}
      />

      {showVoicePanel ? (
        <VoiceSessionPanel
          className="portal-messaging-thread-drawer border-s border-border"
          onClose={() => setVoicePanelOpen(false)}
          onUseTranscript={(text) => insertDictation(text, "timeline")}
          open
          variant="aside"
        />
      ) : null}

      {profilePerson ? (
        <ProfilePanel
          className="portal-messaging-thread-drawer border-s border-border"
          fallbackName={profilePerson.name}
          isArabic={isArabic}
          key={profilePerson.id}
          labels={PROFILE_LABELS[isArabic ? "ar" : "en"]}
          onCall={(profile) => void runProfileAction("call", profile)}
          onClose={() => setProfilePerson(null)}
          onMessage={(profile) => void runProfileAction("message", profile)}
          pendingAction={profileAction}
          presenceLabel={(presence) => presenceText(presence)}
          userId={profilePerson.id}
        />
      ) : null}

      <ProfileSheet
        fallback={{ email: "", image: null, name: self?.name ?? "" }}
        onOpenChange={setOwnProfileOpen}
        open={ownProfileOpen}
      />

      {conversationInfoPanel && selectedRoom ? (
        <ConversationInfoPanel
          onClose={() => setConversationInfoPanel(false)}
          room={selectedRoom}
        />
      ) : null}

      {conversationListsDialog ? (
        <div
          className="portal-messaging-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target && !conversationListSaving) {
              setConversationListsDialog(false);
              setEditingConversationListId(null);
              setEditingConversationListName("");
            }
          }}
          role="presentation"
        >
          <div
            aria-labelledby="conversation-lists-title"
            aria-modal="true"
            className="portal-messaging-dialog portal-messaging-conversation-list-dialog"
            role="dialog"
          >
            <div className="portal-messaging-dialog-header">
              <div>
                <span className="portal-messaging-eyebrow">OpenMeet</span>
                <h2 id="conversation-lists-title">{copy.conversationLists}</h2>
              </div>
              <button
                aria-label={copy.cancel}
                disabled={Boolean(conversationListSaving)}
                onClick={() => {
                  setConversationListsDialog(false);
                  setEditingConversationListId(null);
                  setEditingConversationListName("");
                }}
                type="button"
              >
                <X size={18} />
              </button>
            </div>

            <form
              className="portal-messaging-conversation-list-create"
              onSubmit={createConversationList}
            >
              <label>
                <span>{copy.listName}</span>
                <input
                  disabled={Boolean(conversationListSaving)}
                  maxLength={80}
                  onChange={(event) => setConversationListName(event.target.value)}
                  value={conversationListName}
                />
              </label>
              <button
                disabled={!conversationListName.trim() || Boolean(conversationListSaving)}
                type="submit"
              >
                {conversationListSaving === "create" ? (
                  <LoaderCircle className="portal-messaging-spin" size={15} />
                ) : (
                  <Plus aria-hidden="true" size={15} />
                )}
                {copy.createList}
              </button>
            </form>

            <div className="portal-messaging-conversation-list-items" role="radiogroup">
              <button
                aria-checked={!selectedConversationListId}
                className="portal-messaging-conversation-list-select"
                onClick={() => {
                  setSelectedConversationListId(null);
                  setConversationListsDialog(false);
                }}
                role="radio"
                type="button"
              >
                <List aria-hidden="true" size={16} />
                <span>{copy.allConversations}</span>
              </button>
              {conversationLists.map((list) =>
                editingConversationListId === list.id ? (
                  <form
                    className="portal-messaging-conversation-list-rename"
                    key={list.id}
                    onSubmit={renameConversationList}
                  >
                    <input
                      autoFocus
                      disabled={Boolean(conversationListSaving)}
                      maxLength={80}
                      onChange={(event) => setEditingConversationListName(event.target.value)}
                      value={editingConversationListName}
                    />
                    <button
                      aria-label={copy.cancel}
                      disabled={Boolean(conversationListSaving)}
                      onClick={() => {
                        setEditingConversationListId(null);
                        setEditingConversationListName("");
                      }}
                      type="button"
                    >
                      <X aria-hidden="true" size={15} />
                    </button>
                    <button
                      aria-label={copy.renameList}
                      disabled={!editingConversationListName.trim() || Boolean(conversationListSaving)}
                      type="submit"
                    >
                      {conversationListSaving === "rename" ? (
                        <LoaderCircle className="portal-messaging-spin" size={15} />
                      ) : (
                        <Check aria-hidden="true" size={15} />
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="portal-messaging-conversation-list-item" key={list.id}>
                    <button
                      aria-checked={selectedConversationListId === list.id}
                      className="portal-messaging-conversation-list-select"
                      onClick={() => {
                        setSelectedConversationListId(list.id);
                        setConversationListsDialog(false);
                      }}
                      role="radio"
                      type="button"
                    >
                      <List aria-hidden="true" size={16} />
                      <span dir="auto">{list.name}</span>
                    </button>
                    <button
                      aria-label={`${copy.renameList}: ${list.name}`}
                      disabled={Boolean(conversationListSaving)}
                      onClick={() => startRenamingConversationList(list)}
                      title={copy.renameList}
                      type="button"
                    >
                      <Pencil aria-hidden="true" size={15} />
                    </button>
                  </div>
                ),
              )}
              {!conversationLists.length ? (
                <p>{copy.noConversationLists}</p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {conversationActionConfirmation ? (
        <div
          className="portal-messaging-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target && !conversationActionPending) {
              setConversationActionConfirmation(null);
            }
          }}
          role="presentation"
        >
          <div
            aria-labelledby="conversation-action-title"
            aria-modal="true"
            className="portal-messaging-dialog"
            role="dialog"
          >
            <div className="portal-messaging-dialog-header">
              <div>
                <span className="portal-messaging-eyebrow" dir="auto">
                  {conversationActionConfirmation.room.kind === "channel" ? "#" : ""}
                  {conversationActionConfirmation.room.displayName}
                </span>
                <h2 id="conversation-action-title">
                  {conversationActionConfirmation.action === "clear"
                    ? copy.clearConversation
                    : conversationRemovalCopy(conversationActionConfirmation.room).label}
                </h2>
              </div>
              <button
                aria-label={copy.cancel}
                disabled={Boolean(conversationActionPending)}
                onClick={() => setConversationActionConfirmation(null)}
                type="button"
              >
                <X size={18} />
              </button>
            </div>
            <p>
              {conversationActionConfirmation.action === "clear"
                ? copy.clearConversationConfirm
                : conversationRemovalCopy(conversationActionConfirmation.room).confirm}
            </p>
            <div className="portal-messaging-dialog-actions">
              <button
                disabled={Boolean(conversationActionPending)}
                onClick={() => setConversationActionConfirmation(null)}
                type="button"
              >
                {copy.cancel}
              </button>
              <button
                className="portal-messaging-leave-room"
                disabled={Boolean(conversationActionPending)}
                onClick={() => void confirmConversationAction()}
                type="button"
              >
                {conversationActionPending ? (
                  <LoaderCircle className="portal-messaging-spin" size={15} />
                ) : (
                  <Trash2 aria-hidden="true" size={15} />
                )}
                {conversationActionConfirmation.action === "clear"
                  ? copy.clearConversation
                  : conversationRemovalCopy(conversationActionConfirmation.room).label}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {settingsRoom ? (
        <div
          className="portal-messaging-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) closeRoomSettings();
          }}
          role="presentation"
        >
          <form
            aria-labelledby="room-settings-title"
            aria-modal="true"
            className="portal-messaging-dialog portal-messaging-settings-dialog"
            onSubmit={saveRoomSettings}
            role="dialog"
          >
            <div className="portal-messaging-dialog-header">
              <div>
                <span className="portal-messaging-eyebrow" dir="auto">
                  {settingsRoom.kind === "channel" ? "#" : ""}
                  {settingsRoom.displayName}
                </span>
                <h2 id="room-settings-title">{copy.roomSettings}</h2>
              </div>
              <button
                aria-label={copy.cancel}
                disabled={settingsSaving || Boolean(conversationActionPending)}
                onClick={closeRoomSettings}
                type="button"
              >
                <X size={18} />
              </button>
            </div>

            <div className="portal-messaging-settings-scroll">
              {settingsRoom.kind !== "direct" ? (
                <section className="portal-messaging-settings-section">
                  <button
                    aria-label={copy.addMembers}
                    className="portal-messaging-add-members portal-messaging-settings-add-members"
                    onClick={() => {
                      closeRoomSettings();
                      openAddMembersDialog();
                    }}
                    type="button"
                  >
                    <UserPlus aria-hidden="true" size={17} />
                    <span>{copy.addMembers}</span>
                  </button>
                  <h3>{copy.roomSettings}</h3>
                  <label>
                    <span>{copy.channelName}</span>
                    <input
                      disabled={
                        settingsSaving ||
                        !canManageRoomSettings(settingsRoom)
                      }
                      maxLength={80}
                      onChange={(event) => setSettingsName(event.target.value)}
                      required
                      value={settingsName}
                    />
                  </label>
                  <label>
                    <span>{copy.topic}</span>
                    <input
                      dir="auto"
                      disabled={
                        settingsSaving ||
                        !canManageRoomSettings(settingsRoom)
                      }
                      maxLength={250}
                      onChange={(event) => setSettingsTopic(event.target.value)}
                      value={settingsTopic}
                    />
                  </label>
                  <label>
                    <span>{copy.description}</span>
                    <textarea
                      dir="auto"
                      disabled={
                        settingsSaving ||
                        !canManageRoomSettings(settingsRoom)
                      }
                      maxLength={1_000}
                      onChange={(event) => setSettingsDescription(event.target.value)}
                      rows={3}
                      value={settingsDescription}
                    />
                  </label>
                  {!canManageRoomSettings(settingsRoom) ? (
                    <p>{copy.settingsPermission}</p>
                  ) : null}
                </section>
              ) : null}

              <section className="portal-messaging-settings-section">
                <h3>{copy.notifications}</h3>
                <label>
                  <span>{copy.notifications}</span>
                  <select
                    disabled={notificationPendingRoomIds.has(settingsRoom.id)}
                    onChange={(event) =>
                      void setRoomNotificationLevel(
                        settingsRoom,
                        event.target.value as MessagingNotificationLevel,
                      )
                    }
                    value={settingsRoom.notificationPreference.level}
                  >
                    <option value="all">{copy.allMessages}</option>
                    <option value="mentions">{copy.mentionsOnly}</option>
                    <option value="nothing">{copy.muted}</option>
                  </select>
                </label>
              </section>

              <section className="portal-messaging-settings-section">
                <h3>{copy.memberList}</h3>
                <div className="portal-messaging-settings-members" aria-live="polite">
                  {roomMembersLoading ? (
                    <p>
                      <LoaderCircle className="portal-messaging-spin" size={16} />
                      {copy.loading}
                    </p>
                  ) : roomMembers.length ? (
                    roomMembers.map((member) => (
                      <article key={member.id}>
                        <span className="portal-messaging-room-avatar" aria-hidden="true">
                          <ProfileAvatar
                            name={member.name}
                            size={32}
                            src={`/api/profile/avatar/messaging/${encodeURIComponent(member.id)}`}
                          />
                          <span
                            className="portal-messaging-presence"
                            data-presence={member.presence}
                          />
                        </span>
                        <span className="portal-messaging-settings-member-copy">
                          <strong dir="auto">{member.name}</strong>
                          <small dir="auto">
                            @{member.username}
                            {member.statusText ? ` · ${member.statusText}` : ""}
                          </small>
                        </span>
                        <span className="portal-messaging-member-roles">
                          {member.roles.includes("owner") ? (
                            <span data-role="owner">{copy.owner}</span>
                          ) : null}
                          {member.roles.includes("moderator") ? (
                            <span>{copy.moderator}</span>
                          ) : null}
                        </span>
                      </article>
                    ))
                  ) : (
                    <p>{copy.noMembers}</p>
                  )}
                </div>
              </section>
            </div>

            <div className="portal-messaging-dialog-actions portal-messaging-settings-actions">
              {canLeaveConversation(settingsRoom) ? (
                <button
                  className="portal-messaging-leave-room"
                  disabled={settingsSaving || Boolean(conversationActionPending)}
                  onClick={() => requestConversationAction("remove", settingsRoom)}
                  type="button"
                >
                  {conversationActionPending === "remove" ? (
                    <LoaderCircle className="portal-messaging-spin" size={15} />
                  ) : (
                    <LogOut aria-hidden="true" size={15} />
                  )}
                  {conversationActionPending === "remove"
                    ? copy.leaving
                    : conversationRemovalCopy(settingsRoom).label}
                </button>
              ) : null}
              <span className="portal-messaging-settings-action-spacer" />
              <button
                disabled={settingsSaving || Boolean(conversationActionPending)}
                onClick={closeRoomSettings}
                type="button"
              >
                {copy.cancel}
              </button>
              {settingsRoom.kind !== "direct" &&
              canManageRoomSettings(settingsRoom) ? (
                <button
                  disabled={
                    settingsSaving ||
                    Boolean(conversationActionPending) ||
                    !settingsDirty ||
                    !settingsName.trim()
                  }
                  type="submit"
                >
                  {settingsSaving ? (
                    <LoaderCircle className="portal-messaging-spin" size={15} />
                  ) : (
                    <Check aria-hidden="true" size={15} />
                  )}
                  {copy.saveSettings}
                </button>
              ) : null}
            </div>
          </form>
        </div>
      ) : null}

      <CreateChannelDialog
        isArabic={isArabic}
        onClose={() => setCreateChannelOpen(false)}
        onCreated={onConversationCreated}
        onMembersAdded={() => {
          setMembersVersion((current) => current + 1);
          void fetchMessagingRooms().then(applyRooms).catch(() => undefined);
        }}
        open={createChannelOpen}
      />

      {confirmDialog}

      <AddPeopleDialog
        excludeIds={
          new Set(
            roomMembers.flatMap((member) => (member.portalUserId ? [member.portalUserId] : [])),
          )
        }
        isArabic={isArabic}
        onAdded={() => {
          setMembersVersion((current) => current + 1);
          void fetchMessagingRooms().then(applyRooms).catch(() => undefined);
        }}
        onClose={() => setAddMembersDialog(false)}
        open={addMembersDialog}
        room={selectedRoom && selectedRoom.kind !== "direct" ? selectedRoom : null}
      />

      {browseDialog ? (
        <div
          className="portal-messaging-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target && !joiningChannelId) {
              setBrowseDialog(false);
            }
          }}
          role="presentation"
        >
          <section
            aria-labelledby="browse-channels-title"
            aria-modal="true"
            className="portal-messaging-dialog portal-messaging-directory-dialog portal-connect-chat-dialog rounded-xl border border-border bg-background shadow-xl"
            role="dialog"
          >
            <div className="portal-messaging-dialog-header flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2 id="browse-channels-title">{copy.browseChannels}</h2>
                <p className="mt-1 text-sm text-secondary-foreground">
                  {isArabic
                    ? "انضم إلى قناة لمتابعة تحديثات ومناقشات الفريق."
                    : "Join a channel to follow team-wide updates and discussions."}
                </p>
              </div>
              <button
                aria-label={copy.cancel}
                disabled={Boolean(joiningChannelId)}
                onClick={() => setBrowseDialog(false)}
                type="button"
              >
                <X size={18} />
              </button>
            </div>
            <label className="portal-messaging-search portal-messaging-directory-search relative rounded-full border border-border bg-secondary shadow-none">
              <Search aria-hidden="true" size={16} />
              <span className="sr-only">{copy.searchChannels}</span>
              <input
                autoComplete="off"
                maxLength={80}
                name="channelDirectorySearch"
                onChange={(event) => setBrowseQuery(event.target.value)}
                placeholder={copy.searchChannels}
                type="search"
                value={browseQuery}
              />
              {browseLoading ? <LoaderCircle className="portal-messaging-spin" size={15} /> : null}
            </label>
            <div className="portal-messaging-channel-directory grid max-h-64 gap-2 overflow-y-auto" aria-live="polite">
              {publicChannels.length ? (
                publicChannels.map((channel) => (
                  <article className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5" key={channel.id}>
                    <span className="portal-messaging-channel-directory-icon flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-secondary-foreground" aria-hidden="true">
                      <Hash size={17} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-sm font-semibold" dir="auto">{channel.displayName}</strong>
                      <small className="block truncate text-xs text-secondary-foreground">
                        {new Intl.NumberFormat(locale).format(channel.memberCount)} {copy.members}
                      </small>
                    </span>
                    <button
                      className="shrink-0 rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                      disabled={Boolean(joiningChannelId)}
                      onClick={() => void joinChannel(channel)}
                      type="button"
                    >
                      {joiningChannelId === channel.id ? (
                        <>
                          <LoaderCircle className="portal-messaging-spin" size={15} />
                          {copy.joining}
                        </>
                      ) : (
                        copy.join
                      )}
                    </button>
                  </article>
                ))
              ) : browseLoading ? null : (
                <p>{copy.noPublicChannels}</p>
              )}
            </div>
            <div className="flex justify-end border-t border-border px-5 py-4">
              <button
                className="rounded-md border border-border px-3 py-2 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-accent"
                disabled={Boolean(joiningChannelId)}
                onClick={() => setBrowseDialog(false)}
                type="button"
              >
                {isArabic ? "إغلاق" : "Close"}
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {pinnedPanel ? (
        <div
          className="portal-messaging-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setPinnedPanel(false);
          }}
          role="presentation"
        >
          <section
            aria-labelledby="pinned-messages-title"
            aria-modal="true"
            className="portal-messaging-dialog portal-messaging-collection-dialog"
            role="dialog"
          >
            <div className="portal-messaging-dialog-header">
              <div>
                <span className="portal-messaging-eyebrow">
                  {selectedRoom?.displayName}
                </span>
                <h2 id="pinned-messages-title">{copy.pinnedMessages}</h2>
              </div>
              <button
                aria-label={copy.cancel}
                onClick={() => setPinnedPanel(false)}
                type="button"
              >
                <X size={18} />
              </button>
            </div>
            <div className="portal-messaging-collection-list" aria-live="polite">
              {pinnedLoading ? (
                <p className="portal-messaging-collection-state">
                  <LoaderCircle className="portal-messaging-spin" size={17} />
                  {copy.loading}
                </p>
              ) : pinnedMessages.length ? (
                pinnedMessages.map((message) => (
                  <button
                    key={message.id}
                    onClick={() => choosePinnedMessage(message)}
                    type="button"
                  >
                    <span className="portal-messaging-collection-meta">
                      <strong dir="auto">{message.sender.name}</strong>
                      <time dateTime={message.sentAt}>
                        {dateFormatter.format(new Date(message.sentAt))}
                      </time>
                    </span>
                    <span className="portal-messaging-collection-text" dir="auto">
                      {displayMessagingMentions(message.text, mentionNames)}
                    </span>
                    <span className="portal-messaging-collection-link">
                      <Pin aria-hidden="true" size={13} />
                      {copy.viewMessage}
                    </span>
                  </button>
                ))
              ) : (
                <p className="portal-messaging-collection-state">
                  {copy.noPinnedMessages}
                </p>
              )}
            </div>
          </section>
        </div>
      ) : null}

      {mentionsPanel ? (
        <div
          className="portal-messaging-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setMentionsPanel(false);
          }}
          role="presentation"
        >
          <section
            aria-labelledby="mentions-title"
            aria-modal="true"
            className="portal-messaging-dialog portal-messaging-collection-dialog"
            role="dialog"
          >
            <div className="portal-messaging-dialog-header">
              <div>
                <span className="portal-messaging-eyebrow">OpenMeet</span>
                <h2 id="mentions-title">{copy.mentions}</h2>
              </div>
              <button
                aria-label={copy.cancel}
                onClick={() => setMentionsPanel(false)}
                type="button"
              >
                <X size={18} />
              </button>
            </div>
            <div className="portal-messaging-collection-list" aria-live="polite">
              {mentionsLoading ? (
                <p className="portal-messaging-collection-state">
                  <LoaderCircle className="portal-messaging-spin" size={17} />
                  {copy.loading}
                </p>
              ) : mentionHistory.length ? (
                mentionHistory.map((mention) => (
                  <button
                    key={`${mention.roomId}:${mention.messageId}`}
                    onClick={() => {
                      setMentionsPanel(false);
                      selectRoom(mention.roomId, mention.messageId);
                    }}
                    type="button"
                  >
                    <span className="portal-messaging-collection-meta">
                      <strong dir="auto">{mention.author.name}</strong>
                      <time dateTime={mention.sentAt}>
                        {dateFormatter.format(new Date(mention.sentAt))}
                      </time>
                    </span>
                    <span className="portal-messaging-collection-text" dir="auto">
                      {mention.roomDisplayName}: {mention.text}
                    </span>
                    <span className="portal-messaging-collection-link">
                      <AtSign aria-hidden="true" size={13} />
                      {copy.viewMessage}
                    </span>
                  </button>
                ))
              ) : (
                <p className="portal-messaging-collection-state">{copy.noMentions}</p>
              )}
            </div>
          </section>
        </div>
      ) : null}

      {savedPanel ? (
        <div
          className="portal-messaging-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setSavedPanel(false);
          }}
          role="presentation"
        >
          <section
            aria-labelledby="saved-messages-title"
            aria-modal="true"
            className="portal-messaging-dialog portal-messaging-collection-dialog"
            role="dialog"
          >
            <div className="portal-messaging-dialog-header">
              <div>
                <span className="portal-messaging-eyebrow">OpenMeet</span>
                <h2 id="saved-messages-title">{copy.savedMessages}</h2>
              </div>
              <button
                aria-label={copy.cancel}
                onClick={() => setSavedPanel(false)}
                type="button"
              >
                <X size={18} />
              </button>
            </div>
            <div className="portal-messaging-collection-list" aria-live="polite">
              {savedLoading ? (
                <p className="portal-messaging-collection-state">
                  <LoaderCircle className="portal-messaging-spin" size={17} />
                  {copy.loading}
                </p>
              ) : savedMessages.length ? (
                savedMessages.map((result) => (
                  <button
                    key={`${result.room.id}:${result.message.id}`}
                    onClick={() => chooseSavedMessage(result)}
                    type="button"
                  >
                    <span className="portal-messaging-collection-meta">
                      <strong dir="auto">
                        {result.room.kind === "channel" ? "#" : ""}
                        {result.room.displayName}
                      </strong>
                      <time dateTime={result.message.sentAt}>
                        {dateFormatter.format(new Date(result.message.sentAt))}
                      </time>
                    </span>
                    <span className="portal-messaging-collection-text" dir="auto">
                      {displayMessagingMentions(result.message.text, mentionNames)}
                    </span>
                    <span className="portal-messaging-collection-link">
                      <Bookmark aria-hidden="true" size={13} />
                      {copy.viewMessage}
                    </span>
                  </button>
                ))
              ) : (
                <p className="portal-messaging-collection-state">
                  {copy.noSavedMessages}
                </p>
              )}
            </div>
          </section>
        </div>
      ) : null}

      {forwardingMessage ? (
        <div
          className="portal-messaging-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target && !forwardPending) {
              setForwardingMessage(null);
              setForwardRoomId("");
              setForwardComment("");
            }
          }}
          role="presentation"
        >
          <form
            aria-labelledby="forward-message-title"
            aria-modal="true"
            className="portal-messaging-dialog portal-messaging-forward-dialog"
            onSubmit={submitForward}
            role="dialog"
          >
            <div className="portal-messaging-dialog-header">
              <div>
                <span className="portal-messaging-eyebrow">
                  {forwardingMessage.sender.name}
                </span>
                <h2 id="forward-message-title">{copy.forwardMessage}</h2>
              </div>
              <button
                aria-label={copy.cancel}
                disabled={forwardPending}
                onClick={() => {
                  setForwardingMessage(null);
                  setForwardRoomId("");
                  setForwardComment("");
                }}
                type="button"
              >
                <X size={18} />
              </button>
            </div>
            <p className="portal-messaging-forward-preview" dir="auto">
              {forwardingMessage.text}
            </p>
            <label>
              <span>{copy.forwardTo}</span>
              <select
                autoFocus
                disabled={forwardPending}
                name="forwardRoom"
                onChange={(event) => setForwardRoomId(event.target.value)}
                required
                value={forwardRoomId}
              >
                <option disabled value="">
                  {copy.selectRoom}
                </option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.kind === "channel" ? "#" : ""}
                    {room.displayName}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{copy.commentOptional}</span>
              <textarea
                dir="auto"
                disabled={forwardPending}
                maxLength={1_000}
                name="forwardComment"
                onChange={(event) => setForwardComment(event.target.value)}
                rows={4}
                value={forwardComment}
              />
            </label>
            <div className="portal-messaging-dialog-actions">
              <button
                disabled={forwardPending}
                onClick={() => {
                  setForwardingMessage(null);
                  setForwardRoomId("");
                  setForwardComment("");
                }}
                type="button"
              >
                {copy.cancel}
              </button>
              <button disabled={forwardPending || !forwardRoomId} type="submit">
                {forwardPending ? (
                  <LoaderCircle className="portal-messaging-spin" size={16} />
                ) : (
                  <Forward aria-hidden="true" size={16} />
                )}
                {forwardPending ? copy.forwarding : copy.forward}
              </button>
            </div>
          </form>
        </div>
      ) : null}

    </main>
    </FilePreviewProvider>
  );
}
