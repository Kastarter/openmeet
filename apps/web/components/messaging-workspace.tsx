"use client";

import {
  AIContainer,
  BrandIcon,
  AIMessage,
  Avatar,
  Badge,
  Button,
  DropdownMenu,
  Input,
  Separator,
  cn,
  toast,
} from "@openmeet/ui";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUp,
  AtSign,
  Bell,
  BellOff,
  Bookmark,
  Check,
  CircleEllipsis,
  Compass,
  Copy,
  Ellipsis,
  ExternalLink,
  Forward,
  Files,
  Hash,
  Images,
  Info,
  Languages,
  List,
  LoaderCircle,
  LogOut,
  MessageCircle,
  MessageSquarePlus,
  Paperclip,
  Pencil,
  Phone,
  Pin,
  Plus,
  Quote,
  Reply,
  Search,
  Send,
  Settings,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Video,
  X,
} from "lucide-react";

import { AiChatHistory } from "@/components/messaging/ai-chat-history";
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
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type CSSProperties,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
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
  CreateConversationDialog,
  type CreateConversationMode,
} from "@/components/messaging/create-conversation-dialog";
import { InRoomSearch } from "@/components/messaging/in-room-search";
import { MediaGalleryDialog } from "@/components/messaging/media-gallery-dialog";
import { MessageActionsMenu } from "@/components/messaging/message-actions-menu";
import {
  RoomPriorityControls,
  type RoomPriorityLabels,
} from "@/components/messaging/room-priority-controls";
import {
  splitVoiceMessage,
  VoiceMessagePlayer,
  VoiceRecordButton,
  VoiceRecorder,
} from "@/components/messaging/voice-message";
import { VoiceModeButton } from "@/components/voice/voice-mode-button";
import { MessagingMessageContent } from "@/components/messaging-message-content";
import { ProfileAvatar } from "@/components/profile-avatar";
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
} from "@/lib/messaging/contracts";
import { absolutePortalUrl, copyText } from "@/lib/clipboard";
import {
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
import { messagePermalinkPath, messagingPath } from "@/lib/messaging/permalink";
import { displayLocale } from "@/lib/display-locale";

const ROOM_REFRESH_INTERVAL_MS = 60_000;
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
  deleteMessageConfirm: "Delete this message? This can’t be undone.",
  directMessages: "Direct messages",
  description: "Description",
  dropFile: "Drop to upload",
  editMessage: "Edit message",
  editMessageLabel: "Edit message text",
  edited: "edited",
  emptyConversation: "No messages yet. Start the conversation.",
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
  deleteMessageConfirm: "هل تريد حذف هذه الرسالة؟ لا يمكن التراجع عن ذلك.",
  directMessages: "الرسائل المباشرة",
  description: "الوصف",
  dropFile: "أفلت الملف للرفع",
  editMessage: "تعديل الرسالة",
  editMessageLabel: "تعديل نص الرسالة",
  edited: "معدّلة",
  emptyConversation: "لا توجد رسائل بعد. ابدأ المحادثة.",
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

function reactionDisplay(reaction: string) {
  const name = reactionName(reaction);
  return COMMON_REACTIONS.find((item) => item.name === name)?.emoji ?? `:${name}:`;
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

function MessageActionMenu({
  actionLabel,
  copyLinkLabel,
  deleteLabel,
  editLabel,
  forwardLabel,
  message,
  onCopyLink,
  onDelete,
  onEdit,
  onForward,
  onPin,
  onQuote,
  onReply,
  onSave,
  onTranslate,
  onToggleReaction,
  own,
  pendingMutation,
  pendingPin,
  pendingReactions,
  pendingStar,
  pinLabel,
  quoteLabel,
  reactLabel,
  removeReactionLabel,
  replyLabel,
  saveLabel,
  translateLabel,
  unpinLabel,
  unsaveLabel,
}: {
  actionLabel: string;
  copyLinkLabel: string;
  deleteLabel: string;
  editLabel: string;
  forwardLabel: string;
  message: MessagingMessageDto;
  onCopyLink: () => void;
  onDelete: () => void;
  onEdit: () => void;
  onForward: () => void;
  onPin: () => void;
  onQuote: () => void;
  onReply: () => void;
  onSave: () => void;
  onTranslate: () => void;
  onToggleReaction: (emoji: string) => void;
  own: boolean;
  pendingMutation: boolean;
  pendingPin: boolean;
  pendingReactions: ReadonlySet<string>;
  pendingStar: boolean;
  pinLabel: string;
  quoteLabel: string;
  reactLabel: string;
  removeReactionLabel: string;
  replyLabel: string;
  saveLabel: string;
  translateLabel: string;
  unpinLabel: string;
  unsaveLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<"above" | "below">("below");
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({
    position: "fixed",
    visibility: "hidden",
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const placeMenu = () => {
      const trigger = triggerRef.current?.getBoundingClientRect();
      const menu = menuRef.current;
      if (!trigger || !menu) return;
      const gutter = 8;
      const gap = 8;
      const width = Math.max(
        1,
        Math.min(280, window.innerWidth - gutter * 2),
      );
      const availableBelow = Math.max(
        0,
        window.innerHeight - trigger.bottom - gap - gutter,
      );
      const availableAbove = Math.max(0, trigger.top - gap - gutter);
      const placeAbove =
        availableBelow < Math.min(menu.scrollHeight, 520) &&
        availableAbove > availableBelow;
      const maxHeight = Math.max(
        1,
        Math.min(520, placeAbove ? availableAbove : availableBelow),
      );
      const renderedHeight = Math.min(menu.scrollHeight, maxHeight);
      const left = Math.min(
        window.innerWidth - width - gutter,
        Math.max(gutter, trigger.right - width),
      );
      const top = placeAbove
        ? Math.max(gutter, trigger.top - gap - renderedHeight)
        : Math.min(
            window.innerHeight - gutter - renderedHeight,
            trigger.bottom + gap,
          );
      setPlacement(placeAbove ? "above" : "below");
      setMenuStyle({
        left,
        maxHeight,
        position: "fixed",
        top,
        visibility: "visible",
        width,
      });
    };
    const closeFromPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !containerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const closeFromKeyboard = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    placeMenu();
    document.addEventListener("pointerdown", closeFromPointer);
    window.addEventListener("scroll", placeMenu, true);
    window.addEventListener("resize", placeMenu);
    window.addEventListener("keydown", closeFromKeyboard);
    return () => {
      document.removeEventListener("pointerdown", closeFromPointer);
      window.removeEventListener("scroll", placeMenu, true);
      window.removeEventListener("resize", placeMenu);
      window.removeEventListener("keydown", closeFromKeyboard);
    };
  }, [open]);

  return (
    <div className="portal-messaging-message-actions" ref={containerRef}>
      <button
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={actionLabel}
        className="portal-messaging-message-actions-trigger"
        onClick={() => setOpen((current) => !current)}
        ref={triggerRef}
        title={actionLabel}
        type="button"
      >
        <Ellipsis aria-hidden="true" size={18} />
      </button>
      {open
        ? createPortal(
        <div
          aria-label={actionLabel}
          className="portal-messaging-message-actions-menu"
          data-placement={placement}
          ref={menuRef}
          role="menu"
          style={menuStyle}
        >
          <span className="portal-messaging-message-actions-label">{reactLabel}</span>
          <div
            aria-label={reactLabel}
            className="portal-messaging-reaction-picker"
            role="group"
          >
            {COMMON_REACTIONS.map((reaction) => {
              const key = reactionKey(reaction.name);
              const mineReacted = message.reactions[key]?.mineReacted ?? false;
              return (
                <button
                  aria-checked={mineReacted}
                  aria-label={`${mineReacted ? removeReactionLabel : reactLabel}: ${reaction.name}`}
                  data-reacted={String(mineReacted)}
                  disabled={pendingReactions.has(
                    reactionOperationKey(message.id, reaction.name),
                  )}
                  key={reaction.name}
                  onClick={() => {
                    onToggleReaction(reaction.name);
                    setOpen(false);
                  }}
                  role="menuitemcheckbox"
                  title={`${mineReacted ? removeReactionLabel : reactLabel}: ${reaction.name}`}
                  type="button"
                >
                  {reaction.emoji}
                </button>
              );
            })}
          </div>
          <button
            className="portal-messaging-message-action-row"
            onClick={() => {
              onCopyLink();
              setOpen(false);
            }}
            role="menuitem"
            type="button"
          >
            <Copy aria-hidden="true" size={16} />
            <span>{copyLinkLabel}</span>
          </button>
          <button
            className="portal-messaging-message-action-row"
            onClick={() => {
              onTranslate();
              setOpen(false);
            }}
            role="menuitem"
            type="button"
          >
            <Languages aria-hidden="true" size={16} />
            <span>{translateLabel}</span>
          </button>
          <button
            className="portal-messaging-message-action-row"
            onClick={() => {
              onReply();
              setOpen(false);
            }}
            role="menuitem"
            type="button"
          >
            <Reply aria-hidden="true" size={16} />
            <span>{replyLabel}</span>
          </button>
          <button
            className="portal-messaging-message-action-row"
            onClick={() => {
              onQuote();
              setOpen(false);
            }}
            role="menuitem"
            type="button"
          >
            <Quote aria-hidden="true" size={16} />
            <span>{quoteLabel}</span>
          </button>
          <button
            className="portal-messaging-message-action-row"
            onClick={() => {
              onForward();
              setOpen(false);
            }}
            role="menuitem"
            type="button"
          >
            <Forward aria-hidden="true" size={16} />
            <span>{forwardLabel}</span>
          </button>
          <button
            aria-checked={message.pinned}
            className="portal-messaging-message-action-row"
            disabled={pendingPin}
            onClick={() => {
              onPin();
              setOpen(false);
            }}
            role="menuitemcheckbox"
            type="button"
          >
            <Pin aria-hidden="true" size={16} />
            <span>{message.pinned ? unpinLabel : pinLabel}</span>
          </button>
          <button
            aria-checked={message.starred}
            className="portal-messaging-message-action-row"
            disabled={pendingStar}
            onClick={() => {
              onSave();
              setOpen(false);
            }}
            role="menuitemcheckbox"
            type="button"
          >
            <Bookmark aria-hidden="true" size={16} />
            <span>{message.starred ? unsaveLabel : saveLabel}</span>
          </button>
          {own ? (
            <>
              <button
                className="portal-messaging-message-action-row"
                disabled={pendingMutation}
                onClick={() => {
                  onEdit();
                  setOpen(false);
                }}
                role="menuitem"
                type="button"
              >
                <Pencil aria-hidden="true" size={16} />
                <span>{editLabel}</span>
              </button>
              <button
                className="portal-messaging-message-action-row"
                data-danger="true"
                disabled={pendingMutation}
                onClick={() => {
                  onDelete();
                  setOpen(false);
                }}
                role="menuitem"
                type="button"
              >
                <Trash2 aria-hidden="true" size={16} />
                <span>{deleteLabel}</span>
              </button>
            </>
          ) : null}
        </div>,
        document.body,
      )
        : null}
    </div>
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
      <textarea
        aria-label={editLabel}
        autoFocus
        dir="auto"
        disabled={pending}
        maxLength={5_000}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            onCancel();
          } else if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            onSave();
          }
        }}
        rows={3}
        value={text}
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

/**
 * Connect draws a real Avatar with a presence indicator for one-to-one chats
 * and a plain symbol circle for everything else. Meet keeps its own avatar
 * route as the image source so the picture stays the delegated portal one.
 */
function RoomIcon({ room }: { room: MessagingRoomDto }) {
  if (room.kind === "direct" && !roomHasMultiplePeers(room)) {
    const peerId = room.peerUserIds[0];
    return (
      <Avatar
        alt={room.displayName}
        className="portal-messaging-room-avatar shrink-0"
        fallback={room.displayName}
        indicator={room.presence ?? "offline"}
        size="md"
        src={
          peerId && room.peerHasAvatar
            ? `/api/profile/avatar/messaging/${encodeURIComponent(peerId)}`
            : undefined
        }
      />
    );
  }
  return (
    <span
      className="portal-messaging-room-symbol flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-secondary-foreground"
      aria-hidden="true"
    >
      {room.kind === "ai" ? (
        // The assistant is OpenMeet-branded, so its row and header carry the
        // brand mark rather than a generic sparkle.
        <BrandIcon className="text-primary" icon="mark" size="sm" />
      ) : room.kind === "channel" ? (
        <Hash className="size-4" />
      ) : (
        <Users className="size-4" />
      )}
    </span>
  );
}

function conversationPreviewTime(value: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function RoomButton({
  active,
  conversationLists,
  destructivePending,
  isArabic,
  manuallyMarkedUnreadLabel,
  mentionLabel,
  mentionNames,
  membershipPending,
  muteDurationLabels,
  onClearConversation,
  onListMembershipChange,
  mutePending,
  onMuteFor,
  onPriorityChange,
  onRemoveConversation,
  onSelect,
  onToggleMute,
  priorityLabels,
  priorityPending,
  room,
  toggleMuteLabel,
  unreadLabel,
}: {
  active: boolean;
  conversationLists: MessagingConversationListDto[];
  destructivePending: boolean;
  isArabic: boolean;
  manuallyMarkedUnreadLabel: string;
  mentionLabel: string;
  mentionNames: Record<string, string>;
  membershipPending: boolean;
  muteDurationLabels: MuteDurationLabels;
  onClearConversation: () => void;
  onListMembershipChange: (listId: string, included: boolean) => void;
  mutePending: boolean;
  onMuteFor: (hours: number | null) => void;
  onPriorityChange: (input: Partial<MessagingRoomPriorityDto>) => void;
  onRemoveConversation: () => void;
  onSelect: () => void;
  onToggleMute: () => void;
  priorityLabels: RoomPriorityLabels;
  priorityPending: boolean;
  room: MessagingRoomDto;
  toggleMuteLabel: string;
  unreadLabel: string;
}) {
  const muted = room.notificationPreference.level === "nothing";
  const manuallyMarkedUnread = room.priority.markedUnread && room.unread === 0;
  const previewTime = conversationPreviewTime(room.lastMessageAt);
  const unreadTotal = room.unread + room.mentions;
  const preview =
    (room.lastMessageText
      ? displayMessagingMentions(room.lastMessageText, mentionNames)
      : "") ||
    (room.kind === "direct"
      ? isArabic
        ? "رسالة مباشرة"
        : "Direct message"
      : room.kind === "ai"
        ? room.displayName
        : `#${room.name}`);
  return (
    <div
      className={cn("portal-messaging-room-row group relative mx-2 rounded-xl transition-colors hover:bg-accent",
        active && "bg-accent",
      )}
      data-active={String(active)}
      data-favorited={String(room.priority.favorited)}
      data-muted={String(muted)}
      data-pinned={String(room.priority.pinned)}
    >
      <button
        aria-current={active ? "page" : undefined}
        className="portal-messaging-room-button flex w-full min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        data-active={String(active)}
        onClick={onSelect}
        type="button"
      >
        <RoomIcon room={room} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <p className="portal-messaging-room-name truncate text-sm font-semibold" dir="auto">
                {room.displayName}
              </p>
              {room.priority.pinned ? (
                <Pin
                  aria-label={priorityLabels.unpinConversation}
                  className="size-3 shrink-0 text-primary"
                />
              ) : null}
              {muted ? (
                <BellOff
                  aria-label={toggleMuteLabel}
                  className="size-3 shrink-0 text-muted-foreground"
                />
              ) : null}
            </div>
            {previewTime ? (
              <time
                className="shrink-0 text-xs text-muted-foreground"
                dateTime={room.lastMessageAt ?? undefined}
              >
                {previewTime}
              </time>
            ) : null}
          </div>
          <div className="mt-0.5 flex items-center justify-between gap-2 pe-8">
            <p
              className="portal-messaging-room-preview truncate text-sm text-secondary-foreground"
              dir="auto"
            >
              {preview}
            </p>
            <span className="portal-messaging-room-indicators flex shrink-0 items-center gap-1">
              {room.mentions > 0 ? (
                <Badge
                  aria-label={`${room.mentions} ${mentionLabel}`}
                  color="warning"
                  leadingIcon={<AtSign aria-hidden="true" className="size-3" />}
                  shape="round"
                  size="sm"
                  variant="soft"
                >
                  {room.mentions > 99 ? "99+ " : room.mentions}
                </Badge>
              ) : null}
              {unreadTotal > 0 ? (
                <Badge
                  aria-label={`${unreadTotal} ${unreadLabel}`}
                  color="primary"
                  shape="round"
                  size="sm"
                  variant="solid"
                >
                  {unreadTotal > 99 ? "99+ " : unreadTotal}
                </Badge>
              ) : null}
              {manuallyMarkedUnread ? (
                <Badge
                  aria-label={manuallyMarkedUnreadLabel}
                  color="primary"
                  iconOnly
                  shape="round"
                  size="sm"
                  variant="solid"
                >
                  <span className="sr-only">{manuallyMarkedUnreadLabel}</span>
                </Badge>
              ) : null}
            </span>
          </div>
        </div>
      </button>
      {room.kind !== "ai" ? (
        <RoomPriorityControls
          active={active}
          conversationLists={conversationLists}
          destructivePending={destructivePending}
          isArabic={isArabic}
          labels={priorityLabels}
          muteDurations={MUTE_DURATIONS.map((duration) => ({
            hours: duration.hours,
            id: duration.id,
            label: muteDurationLabels[duration.id],
          }))}
          muteMenuLabel={muteDurationLabels.menu}
          muted={muted}
          mutePending={mutePending}
          onChange={onPriorityChange}
          onClearConversation={onClearConversation}
          onListMembershipChange={onListMembershipChange}
          onMuteFor={onMuteFor}
          onRemoveConversation={onRemoveConversation}
          onUnmute={onToggleMute}
          pending={priorityPending || membershipPending}
          priority={room.priority}
          roomId={room.id}
          roomKind={roomPriorityKind(room)}
          unmuteLabel={toggleMuteLabel}
        />
      ) : null}
    </div>
  );
}

function ThreadMessage({
  actions,
  children,
  editedLabel,
  message,
  own,
  parentLabel,
  pinnedLabel,
  timeFormatter,
}: {
  actions: ReactNode;
  children: ReactNode;
  editedLabel: string;
  message: MessagingMessageDto;
  own: boolean;
  parentLabel?: string;
  pinnedLabel: string;
  timeFormatter: Intl.DateTimeFormat;
}) {
  return (
    <article
      className="portal-messaging-thread-message"
      data-parent={parentLabel ? "true" : undefined}
      data-self={String(own)}
    >
      <ProfileAvatar
        className="portal-messaging-thread-avatar"
        name={message.sender.name}
        size={30}
        src={`/api/profile/avatar/messaging/${encodeURIComponent(message.sender.id)}`}
      />
      <div className="portal-messaging-thread-message-body">
        {parentLabel ? (
          <span className="portal-messaging-thread-parent-label">{parentLabel}</span>
        ) : null}
        <div className="portal-messaging-thread-sender" dir="auto">
          {message.sender.name}
        </div>
        <div className="portal-messaging-thread-bubble">{children}</div>
        <div className="portal-messaging-thread-meta">
          <time dateTime={message.sentAt}>
            {timeFormatter.format(new Date(message.sentAt))}
          </time>
          {message.editedAt ? <span>{editedLabel}</span> : null}
          {message.pinned ? (
            <span className="portal-messaging-pinned-indicator">
              <Pin aria-hidden="true" size={11} />
              {pinnedLabel}
            </span>
          ) : null}
        </div>
      </div>
      {actions}
    </article>
  );
}

export function MessagingWorkspace({
  access,
  initialMessageId,
  initialPrompt,
  initialRoomId,
  isArabic,
}: MessagingWorkspaceProps) {
  const router = useRouter();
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
  >([]);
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
  const [roomsLoading, setRoomsLoading] = useState(access.available);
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
  const [typingUsers, setTypingUsers] = useState<Record<string, TypingUserState>>({});
  const [pinnedPanel, setPinnedPanel] = useState(false);
  const [roomDocumentsPanel, setRoomDocumentsPanel] = useState(false);
  const [conversationInfoPanel, setConversationInfoPanel] = useState(false);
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
  const [createConversationMode, setCreateConversationMode] =
    useState<CreateConversationMode | null>(null);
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
  const [directoryQuery, setDirectoryQuery] = useState("");
  const [directory, setDirectory] = useState<MessagingDirectoryPersonDto[]>([]);
  const [mentionDirectory, setMentionDirectory] = useState<MessagingDirectoryPersonDto[]>([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [addingMembers, setAddingMembers] = useState(false);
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
  const messageEndRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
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
  const threadComposerRef = useRef<HTMLTextAreaElement>(null);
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
  // Lowercased Rocket.Chat username -> portal display name, so rendered mentions read
  //"@Alex" instead of "@om_alex_1useralex". Room members win over the directory.
  const mentionNames = useMemo(() => {
    const names: Record<string, string> = {};
    for (const person of mentionDirectory) {
      if (person.username && person.name) {
        names[person.username.toLocaleLowerCase("en")] = person.name;
      }
    }
    for (const person of directory) {
      if (person.username && person.name) {
        names[person.username.toLocaleLowerCase("en")] = person.name;
      }
    }
    for (const member of roomMembers) {
      if (member.username && member.name) {
        names[member.username.toLocaleLowerCase("en")] = member.name;
      }
    }
    return names;
  }, [directory, mentionDirectory, roomMembers]);
  // Reverse map for serializing composer drafts: lowercased display name ->
  // Rocket.Chat username. Explicit picker selections (chosenMentionsRef) win over
  // this map so a name collision resolves to the person the user actually chose.
  const mentionUsernames = useMemo(() => {
    const usernames = new Map<string, string>();
    for (const person of [...mentionDirectory, ...directory, ...roomMembers]) {
      if (person.username && person.name) {
        usernames.set(person.name.toLocaleLowerCase("en"), person.username);
      }
    }
    return usernames;
  }, [directory, mentionDirectory, roomMembers]);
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
  const totalUnread = useMemo(
    () =>
      visibleRooms.reduce(
        (total, room) => total + room.unread + room.mentions,
        0,
      ),
    [visibleRooms],
  );
  const aiRooms = useMemo(
    () =>
      [...filteredVisibleRooms]
        .filter(isOpenMeetAiRoom)
        .sort(compareMessagingRoomsByPriority),
    [filteredVisibleRooms],
  );
  // History has to reach every AI thread the user holds, including ones the
  // sidebar is currently hiding behind a conversation list or unread filter,
  // so it reads the raw room list instead of the filtered view.
  const aiHistoryRooms = useMemo(
    () => rooms.filter((room) => room.kind === "ai"),
    [rooms],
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
  const messagesLoading = Boolean(selectedRoomId && loadingMessages);
  /**
   * OpenMeet AI is one app-like sidebar entry, never a thread list: previous
   * chats are reached through the History control in the assistant header.
   * The entry stands for the thread the assistant would show — the one already
   * open, otherwise the most recent — so its label can follow that thread.
   */
  const aiSurfaceOpen = Boolean(selectedRoom && isOpenMeetAiRoom(selectedRoom));
  const aiEntryRoom = useMemo(
    () =>
      selectedRoom && isOpenMeetAiRoom(selectedRoom)
        ? selectedRoom
        : (aiRooms[0] ?? null),
    [aiRooms, selectedRoom],
  );
  /**
   * "Has messages" mirrors what the surface renders: the room summary is the
   * durable answer, and the loaded page covers the moment before the summary
   * catches up. Stale messages from a previous room are excluded while the new
   * one is still loading.
   */
  const aiEntryHasMessages =
    aiSurfaceOpen &&
    Boolean(
      selectedRoom?.lastMessageAt || (!messagesLoading && messages.length > 0),
    );
  /**
   * Idle, or sitting on the landing with nothing said yet, reads as the app
   * name; a thread with content takes the conversation topic like any other row.
   */
  const aiEntryLabel =
    aiEntryRoom && aiEntryHasMessages ? aiEntryRoom.displayName : copy.aiChat;
  const aiEntryRow = useMemo(
    () =>
      aiEntryRoom
        ? {
            ...aiEntryRoom,
            displayName: aiEntryLabel,
            // Without a last message the preview would repeat the label, so the
            // assistant's own subline stands in as the invitation to start.
            lastMessageText: aiEntryRoom.lastMessageText || copy.aiLandingSubline,
          }
        : null,
    [aiEntryLabel, aiEntryRoom, copy.aiLandingSubline],
  );
  const directoryOpen = addMembersDialog;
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
      setLoadingMessages(Boolean(roomId));

      if (updateUrl) {
        const nextPath = messagingPath(roomId, messageId);
        const currentPath = `${window.location.pathname}${window.location.search}`;
        if (currentPath !== nextPath) window.history.pushState(null, "", nextPath);
      }
    },
    [clearRemoteTyping, closeThread, rooms, stopOwnTyping],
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
          next = window.matchMedia("(max-width: 768px)").matches
            ? null
            : payload.rooms[0]?.id ?? null;
        }
        setLoadingMessages(Boolean(next));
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
    [clearRemoteTyping, closeThread, initialMessageId, initialRoomId],
  );

  useEffect(() => {
    if (!access.available) return;
    const controller = new AbortController();
    fetchMessagingRooms(controller.signal)
      .then(applyRooms)
      .catch((caught) => {
        const message = errorText(caught);
        if (message) setError(message);
      })
      .finally(() => setRoomsLoading(false));
    return () => controller.abort();
  }, [access.available, applyRooms]);

  useEffect(() => {
    if (!access.available) return;
    const controller = new AbortController();
    fetchMessagingConversationLists(controller.signal)
      .then((payload) => {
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
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchMessagingRooms().then(applyRooms).catch(() => undefined);
      }
    }, ROOM_REFRESH_INTERVAL_MS);
    return () => window.clearInterval(interval);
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
        shouldScrollRef.current = true;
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

    const request = activeTarget
      ? fetchMessagingMessageWindow(selectedRoomId, activeTarget, controller.signal)
      : fetchMessagingMessages(selectedRoomId, 0, controller.signal);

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
        const message = errorText(caught);
        if (message) {
          setMessages([]);
          setMessagePage(null);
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
    markRoomRead,
    messageTarget,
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
    if (
      !selectedRoomId ||
      !access.available ||
      aiRoomIdsRef.current.has(selectedRoomId)
    ) {
      return;
    }
    const source = new EventSource(
      `/api/messaging/rooms/${encodeURIComponent(selectedRoomId)}/events`,
    );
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
      source.close();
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

  useEffect(() => {
    if (!shouldScrollRef.current) return;
    shouldScrollRef.current = false;
    messageEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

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

  useEffect(() => {
    if (!directoryOpen) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setDirectoryLoading(true);
      apiJson<{ people: MessagingDirectoryPersonDto[] }>(
        `/api/messaging/directory?q=${encodeURIComponent(directoryQuery.trim())}`,
        { signal: controller.signal },
      )
        .then((payload) => setDirectory(payload.people))
        .catch((caught) => {
          const message = errorText(caught);
          if (message) setError(message);
        })
        .finally(() => setDirectoryLoading(false));
    }, 250);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [directoryOpen, directoryQuery]);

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
          addingMembers ||
          joiningChannelId ||
          forwardPending ||
          settingsSaving ||
          conversationListSaving ||
          conversationActionPending
        ) {
          return;
        }
        setAddMembersDialog(false);
        setSelectedMemberIds([]);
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
    addingMembers,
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

  async function uploadFile(
    file: File,
    surface: UploadState["surface"],
  ) {
    if (!selectedRoomId || uploadState || aiRoomIdsRef.current.has(selectedRoomId)) return;
    if (file.size > MESSAGING_MAX_UPLOAD_BYTES) {
      setError(copy.uploadTooLarge);
      return;
    }
    const roomId = selectedRoomId;
    const threadId = surface === "thread" ? activeThreadId : null;
    if (surface === "thread" && (!threadId || !threadParent)) return;
    const text = surface === "thread" ? threadComposerText : composerText;
    const body = new FormData();
    body.set("file", file, file.name || "pasted-image.png");
    if (text.trim()) body.set("text", text.trim());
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
        setThreadComposerText((current) => (current === text ? "" : current));
      } else {
        shouldScrollRef.current = true;
        setComposerText((current) => (current === text ? "" : current));
      }
    } catch (caught) {
      setError(uploadErrorMessage(caught));
    } finally {
      setUploadState(null);
      window.requestAnimationFrame(() => {
        if (surface === "thread") threadComposerRef.current?.focus();
        else composerRef.current?.focus();
      });
    }
  }

  function chooseUpload(event: ChangeEvent<HTMLInputElement>, surface: UploadState["surface"]) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void uploadFile(file, surface);
  }

  function pasteUpload(
    event: ClipboardEvent<HTMLTextAreaElement>,
    surface: UploadState["surface"],
  ) {
    const image = Array.from(event.clipboardData.files).find((file) =>
      file.type.toLocaleLowerCase("en").startsWith("image/"),
    );
    if (!image) return;
    event.preventDefault();
    void uploadFile(image, surface);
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
    const file = event.dataTransfer.files[0];
    if (file) void uploadFile(file, surface);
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

  /**
   * The single OpenMeet AI sidebar entry behaves like an app icon, not a room:
   * closed, it opens the assistant on the thread it already stands for (which
   * shows the landing when that thread is empty); open, it starts over through
   * the same new-chat path as the header action, guards included. A press while
   * an empty thread is on screen already shows the landing, so it does not mint
   * another throwaway conversation.
   */
  function openAiEntry() {
    if (aiSurfaceOpen) {
      if (aiEntryHasMessages) void createAiChat();
      return;
    }
    if (aiEntryRoom) selectRoom(aiEntryRoom.id);
  }

  async function renameAiChat(room: MessagingRoomDto) {
    const conversationId = room.aiConversation?.id;
    if (!conversationId || aiChatPending) return;
    const title = window.prompt(copy.aiRenameChatPrompt, room.displayName)?.trim();
    if (!title) return;
    setAiChatPending(true);
    setError(null);
    try {
      await apiJson(
        `/api/messaging/ai/conversations/${encodeURIComponent(conversationId)}`,
        { body: JSON.stringify({ title }), method: "PATCH" },
      );
      setRooms((current) =>
        current.map((entry) =>
          entry.id === room.id
            ? {
                ...entry,
                aiConversation: entry.aiConversation
                  ? { ...entry.aiConversation, title, titleSetByUser: true }
                  : entry.aiConversation,
                displayName: title,
              }
            : entry,
        ),
      );
    } catch (cause) {
      const message = errorText(cause);
      if (message) setError(message);
    } finally {
      setAiChatPending(false);
    }
  }

  async function archiveAiChat(room: MessagingRoomDto) {
    const conversationId = room.aiConversation?.id;
    if (!conversationId || aiChatPending) return;
    if (!window.confirm(copy.aiArchiveChatConfirm)) return;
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
      if (selectedRoomIdRef.current === room.id) {
        // null is the"nothing selected" state; an empty string would be
        // treated as a real room id and select a conversation that cannot load.
        const nextAiRoom = remaining.find((entry) => entry.kind === "ai");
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
          starred: false,
          text,
          threadId: null,
          urls: [],
        };
        shouldScrollRef.current = true;
        setMessages((current) => mergeMessages(current, [optimisticMessage]));
        const payload = await apiJson<{
          assistantMessage: MessagingMessageDto;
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
                  lastMessageAt: payload.assistantMessage.sentAt,
                  lastMessageText: payload.assistantMessage.text,
                }
              : room,
          ),
        );
        return;
      }
      const payload = await apiJson<{ message: MessagingMessageDto }>(
        `/api/messaging/rooms/${encodeURIComponent(roomId)}/messages`,
        {
          body: JSON.stringify({ text: outgoingMessageText(text) }),
          method: "POST",
        },
      );
      if (selectedRoomIdRef.current === roomId) {
        shouldScrollRef.current = true;
        setMessages((current) => mergeMessages(current, [payload.message]));
        setComposerText("");
        setComposerQuote(null);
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

  async function startRoomCall(mode: "audio" | "video") {
    if (!selectedRoomId || startingCallRef.current) return;
    const roomId = selectedRoomId;
    const room = rooms.find((candidate) => candidate.id === roomId);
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
    if (!window.confirm(copy.deleteMessageConfirm)) return;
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
  async function startDirectConversation(person: MessagingDirectoryPersonDto) {
    if (startingDirectId) return;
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
    } catch (caught) {
      const message = errorText(caught);
      if (message) setError(message);
    } finally {
      setStartingDirectId(null);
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
    setDirectoryQuery("");
    setDirectory([]);
    setSelectedMemberIds([]);
    setAddMembersDialog(true);
  }

  function closeAddMembersDialog() {
    if (addingMembers) return;
    setAddMembersDialog(false);
    setSelectedMemberIds([]);
    setDirectoryQuery("");
  }

  function toggleMemberSelection(userId: string) {
    setSelectedMemberIds((current) => {
      if (current.includes(userId)) {
        return current.filter((candidate) => candidate !== userId);
      }
      return current.length < 20 ? [...current, userId] : current;
    });
  }

  async function addMembers(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !selectedRoom ||
      selectedRoom.kind === "direct" ||
      !selectedMemberIds.length ||
      addingMembers
    ) {
      return;
    }
    setAddingMembers(true);
    setError(null);
    try {
      await apiJson<{ addedUserIds: string[]; roomId: string }>(
        `/api/messaging/rooms/${encodeURIComponent(selectedRoom.id)}/members`,
        {
          body: JSON.stringify({ userIds: selectedMemberIds }),
          method: "POST",
        },
      );
      setAddMembersDialog(false);
      setSelectedMemberIds([]);
      setDirectoryQuery("");
      void fetchMessagingRooms().then(applyRooms).catch(() => undefined);
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setAddingMembers(false);
    }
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
    event: ChangeEvent<HTMLTextAreaElement>,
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
    event: KeyboardEvent<HTMLTextAreaElement>,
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

  function composerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (handleMentionKeyDown(event, "timeline")) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  function threadComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (handleMentionKeyDown(event, "thread")) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendThreadMessage();
    }
  }

  function chooseSearchResult(result: MessagingSearchResultDto) {
    changeSearchQuery("");
    selectRoom(result.room.id, result.message.id);
  }

  function renderThreadMessage(
    message: MessagingMessageDto,
    parentLabel?: string,
  ) {
    const own = message.sender.id === self?.rcUserId;
    const editing =
      editingMessage?.id === message.id && editingMessage.surface === "thread";
    return (
      <ThreadMessage
        actions={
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
            moreReactionsLabel={copy.moreReactions}
            onCopyLink={() => void copyMessageLink(message)}
            onDelete={() => void deleteMessage(message)}
            onEdit={() => startEditingMessage(message, "thread")}
            onForward={() => openForwardMessage(message)}
            onPin={() => void togglePinned(message)}
            onQuote={() => quoteMessageIntoComposer(message, "thread")}
            onReply={() => threadComposerRef.current?.focus()}
            onSave={() => void toggleStarred(message)}
            onTranslate={() =>
              setTranslationTarget({
                messageId: message.id,
                outputLanguage,
                roomId: message.roomId,
              })
            }
            onToggleReaction={(emoji) => void toggleReaction(message, emoji)}
            own={own}
            pendingMutation={Boolean(editingMessage) || editPending || Boolean(deletingMessageId)}
            pendingPin={pendingPinIds.has(message.id)}
            pendingReactions={pendingReactions}
            pendingStar={pendingStarIds.has(message.id)}
            pinLabel={copy.pin}
            quoteLabel={copy.quote}
            reactLabel={copy.react}
            removeReactionLabel={copy.removeReaction}
            replyLabel={copy.reply}
            saveLabel={copy.saveMessage}
            translateLabel={copy.translate}
            unpinLabel={copy.unpin}
            unsaveLabel={copy.unsave}
          />
        }
        editedLabel={copy.edited}
        key={message.id}
        message={message}
        own={own}
        parentLabel={parentLabel}
        pinnedLabel={copy.pinned}
        timeFormatter={timeFormatter}
      >
        {editing ? (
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
        ) : (
          <>
            <MessagingMessageContent
              mentionNames={mentionNames}
              message={message}
              selfUsername={self?.rcUsername}
            />
            {translationTarget?.roomId === message.roomId &&
            translationTarget.messageId === message.id ? (
              <ChatAiActions
                active
                labels={chatAiLabels}
                messageId={message.id}
                mode="message-translation"
                onDismiss={() => setTranslationTarget(null)}
                onError={(message) => setError(message)}
                outputLanguage={translationTarget.outputLanguage}
                roomId={message.roomId}
              />
            ) : null}
          </>
        )}
      </ThreadMessage>
    );
  }

  /**
   * One row renderer shared by the OpenMeet AI entry and the channels/groups/DMs
   * section, so both keep the identical kebab, badges and row actions. The
   * assistant entry opts into its own press behaviour because opening it is an
   * app action, not a plain room selection.
   */
  function renderRoomButton(room: MessagingRoomDto, aiEntry = false) {
    return (
      <RoomButton
        active={room.id === selectedRoomId}
        conversationLists={conversationLists}
        destructivePending={Boolean(conversationActionPending)}
        isArabic={isArabic}
        key={room.id}
        manuallyMarkedUnreadLabel={copy.manuallyMarkedUnread}
        membershipPending={conversationListMembershipPendingRoomIds.has(room.id)}
        mentionLabel={copy.mention}
        mentionNames={mentionNames}
        muteDurationLabels={muteDurationLabels}
        mutePending={notificationPendingRoomIds.has(room.id)}
        onClearConversation={() => requestConversationAction("clear", room)}
        onListMembershipChange={(listId, included) =>
          void setConversationListMembership(room, listId, included)
        }
        onMuteFor={(hours) => void muteRoomForHours(room, hours)}
        onPriorityChange={(input) => void setRoomPriority(room, input)}
        onRemoveConversation={() => requestConversationAction("remove", room)}
        onSelect={aiEntry ? () => openAiEntry() : () => selectRoom(room.id)}
        onToggleMute={() => void unmuteRoom(room)}
        priorityLabels={{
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
        priorityPending={priorityPendingRoomIds.has(room.id)}
        room={room}
        toggleMuteLabel={
          room.notificationPreference.level === "nothing"
            ? copy.unmuteRoom
            : copy.muteRoom
        }
        unreadLabel={copy.unread}
      />
    );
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

  return (
    <main
      className="portal-messaging-layout portal-connect-chat-workspace portal-connect-chat-frame h-full min-h-[520px] min-w-0"
      data-room-open={String(Boolean(selectedRoom))}
      data-thread-open={String(Boolean(activeThreadId))}
      id="messages-content"
    >
      <aside
        className="portal-messaging-room-list flex w-full max-w-[360px] shrink-0 flex-col overflow-hidden border-r border-border"
        aria-label={copy.channels}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-2 pt-4">
          <h1 className="text-display-xs font-semibold tracking-tight">
            {isArabic ? "الدردشات" : "Chats"}
          </h1>
          <div className="flex items-center gap-1">
            <Button
              appearance="ghost"
              onClick={() => setCreateConversationMode("direct")}
              size="sm"
              startIcon={<Users className="size-4" />}
              variant="secondary"
            >
              {isArabic ? "جهات الاتصال" : "Contacts"}
            </Button>
            <Button
              appearance="ghost"
              aria-label={copy.newGroup}
              onClick={() => setCreateConversationMode("group")}
              size="icon-sm"
              variant="secondary"
            >
              <MessageSquarePlus className="size-5" />
            </Button>
            <DropdownMenu.Simple
              trigger={
                <Button
                  appearance="ghost"
                  aria-label={copy.conversationActions}
                  size="icon-sm"
                  variant="secondary"
                >
                  <CircleEllipsis className="size-5" />
                </Button>
              }
            >
              <DropdownMenu.Popup
                align="end"
                dir={isArabic ? "rtl" : "ltr"}
                width="sm"
              >
                <DropdownMenu.Items>
                  <DropdownMenu.Item
                    icon={<Users className="size-4" />}
                    onClick={() => setCreateConversationMode("group")}
                  >
                    {copy.newGroup}
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    icon={<Hash className="size-4" />}
                    onClick={() => setCreateConversationMode("channel")}
                  >
                    {copy.newChannel}
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    icon={<Compass className="size-4" />}
                    onClick={openBrowseDialog}
                  >
                    {copy.browseChannels}
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    disabled={aiChatPending}
                    icon={<Sparkles className="size-4" />}
                    onClick={() => void createAiChat()}
                  >
                    {copy.aiNewChat}
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator />
                  <DropdownMenu.Item
                    icon={<List className="size-4" />}
                    onClick={() => setConversationListsDialog(true)}
                  >
                    {copy.conversationLists}
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    icon={<AtSign className="size-4" />}
                    onClick={() => void openMentionHistory()}
                  >
                    {copy.mentions}
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    icon={<Bookmark className="size-4" />}
                    onClick={() => void openSavedMessages()}
                  >
                    {copy.savedMessages}
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    disabled={
                      !messages.some(
                        (message) => !message.threadId && message.replyCount > 0,
                      )
                    }
                    icon={<Reply className="size-4" />}
                    onClick={() => {
                      const thread = messages.find(
                        (message) => !message.threadId && message.replyCount > 0,
                      );
                      if (thread) openThread(thread, false);
                    }}
                  >
                    {copy.threadTitle}
                  </DropdownMenu.Item>
                </DropdownMenu.Items>
              </DropdownMenu.Popup>
            </DropdownMenu.Simple>
          </div>
        </div>

        <div className="shrink-0 px-3 pb-3 pt-1">
          <div className="portal-messaging-search relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              aria-label={copy.searchMessages}
              autoComplete="off"
              className="rounded-full border border-border bg-secondary ps-9 shadow-none"
              name="messageSearch"
              onChange={(event) => changeSearchQuery(event.target.value)}
              placeholder={
                isArabic ? "ابحث أو ابدأ دردشة جديدة" : "Search or start a new chat"
              }
              type="search"
              value={searchQuery}
            />
            {searching ? (
              <LoaderCircle
                aria-hidden="true"
                className="portal-messaging-spin absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
            ) : null}
          </div>
          <div
            className="mt-3 flex flex-wrap items-center gap-2"
            role="group"
            aria-label={isArabic ? "تصفية المحادثات" : "Conversation filters"}
          >
            <Button
              appearance={conversationFilter === "all" ? "soft" : "outline"}
              aria-pressed={conversationFilter === "all"}
              onClick={() => setConversationFilter("all")}
              shape="round"
              size="sm"
              variant={conversationFilter === "all" ? "primary" : "secondary"}
            >
              {isArabic ? "الكل" : "All"}
            </Button>
            <Button
              appearance={conversationFilter === "unread" ? "soft" : "outline"}
              aria-pressed={conversationFilter === "unread"}
              onClick={() => setConversationFilter("unread")}
              shape="round"
              size="sm"
              variant={conversationFilter === "unread" ? "primary" : "secondary"}
            >
              {isArabic ? "غير مقروء" : "Unread"} {totalUnread}
            </Button>
            <Button
              appearance={conversationFilter === "favorites" ? "soft" : "outline"}
              aria-pressed={conversationFilter === "favorites"}
              onClick={() => setConversationFilter("favorites")}
              shape="round"
              size="sm"
              variant={conversationFilter === "favorites" ? "primary" : "secondary"}
            >
              {isArabic ? "المفضلة" : "Favorites"}
            </Button>
          </div>
        </div>

        <div className="portal-messaging-room-scroll min-h-0 flex-1 overflow-y-auto">
          {selectedConversationList ? (
            <button
              className="portal-messaging-list-action portal-messaging-saved-action"
              onClick={() => setConversationListsDialog(true)}
              type="button"
            >
              <List aria-hidden="true" size={15} />
              {copy.showingList.replace("{name}", selectedConversationList.name)}
            </button>
          ) : null}
          {/* Connect offers a colleague inline while you type, so a name that has
              no conversation yet still leads somewhere. */}
          {directoryMatches.length ? (
            <section className="px-2 pb-2" aria-labelledby="portal-messaging-people-results">
              <h2
                className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-secondary-foreground"
                id="portal-messaging-people-results"
              >
                {copy.people}
              </h2>
              {directoryMatches.map((person) => (
                <button
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                  disabled={Boolean(startingDirectId)}
                  key={person.id}
                  onClick={() => void startDirectConversation(person)}
                  type="button"
                >
                  <Avatar
                    alt={person.name}
                    fallback={person.name}
                    indicator={person.presence}
                    size="md"
                    src={`/api/profile/avatar/messaging/${encodeURIComponent(person.id)}`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold" dir="auto">
                      {person.name}
                    </span>
                    <span className="block truncate text-xs text-secondary-foreground" dir="auto">
                      {person.email}
                    </span>
                  </span>
                  {startingDirectId === person.id ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="portal-messaging-spin size-4 shrink-0 text-primary"
                    />
                  ) : (
                    <MessageSquarePlus
                      aria-label={`${copy.startDirect}: ${person.name}`}
                      className="size-4 shrink-0 text-primary"
                    />
                  )}
                </button>
              ))}
            </section>
          ) : null}
          {searchQuery.trim() ? (
            <section className="portal-messaging-search-results" aria-live="polite">
              {searchResults.length ? (
                searchResults.map((result) => (
                  <button
                    key={`${result.room.id}:${result.message.id}`}
                    onClick={() => chooseSearchResult(result)}
                    type="button"
                  >
                    <span className="portal-messaging-result-room" dir="auto">
                      {result.room.kind === "channel" ? "#" : ""}
                      {result.room.displayName}
                    </span>
                    <span className="portal-messaging-result-text" dir="auto">
                      {displayMessagingMentions(result.message.text, mentionNames)}
                    </span>
                  </button>
                ))
              ) : searching ? null : directoryMatches.length ? null : (
                <p>{copy.noSearchResults}</p>
              )}
            </section>
          ) : roomsLoading ? (
            <div className="portal-messaging-list-state">
              <LoaderCircle className="portal-messaging-spin" size={18} />
              {copy.loading}
            </div>
          ) : aiEntryRow || conversationRooms.length ? (
            <>
              {/* OpenMeet AI is ONE entry, above people and channels: the
                  assistant is an app you open, and its previous chats belong to
                  the History control inside it, not to this list. */}
              {aiEntryRow ? (
                <section aria-labelledby="portal-messaging-ai-section">
                  <h2
                    className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-secondary-foreground"
                    id="portal-messaging-ai-section"
                  >
                    {copy.aiChat}
                  </h2>
                  {renderRoomButton(aiEntryRow, true)}
                </section>
              ) : null}
              {conversationRooms.length ? (
                <section aria-labelledby="portal-messaging-chats-section">
                  <h2
                    className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-secondary-foreground"
                    id="portal-messaging-chats-section"
                  >
                    {copy.chatsSection}
                  </h2>
                  {conversationRooms.map((room) => renderRoomButton(room))}
                </section>
              ) : null}
            </>
          ) : (
            <div className="portal-messaging-list-state">
              {selectedConversationList ? copy.noListConversations : copy.noRooms}
            </div>
          )}
        </div>
      </aside>

      <section
        className="portal-messaging-conversation flex min-w-0 flex-1 flex-col overflow-hidden"
        aria-label={selectedRoom?.displayName}
      >
        {selectedRoom ? (
          <>
            <header className="portal-messaging-conversation-header flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3">
              <button
                aria-label={isArabic ? "العودة إلى المحادثات" : "Back to conversations"}
                className="portal-messaging-mobile-back"
                onClick={() => selectRoom(null)}
                type="button"
              >
                <ArrowLeft aria-hidden="true" size={18} />
              </button>
              <button
                aria-label={`${copy.conversationDetails}: ${selectedRoom.displayName}`}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => setConversationInfoPanel(true)}
                type="button"
              >
                <RoomIcon room={selectedRoom} />
                <div className="portal-messaging-conversation-copy min-w-0 text-left">
                  <h2 dir="auto">
                    {selectedRoom.kind === "channel" ? "#" : ""}
                    {selectedRoom.displayName}
                  </h2>
                  {selectedRoom.kind === "direct" &&
                  !roomHasMultiplePeers(selectedRoom) ? (
                    /* Presence is a human status, never the raw wire value. */
                    <Badge
                      color={PRESENCE_BADGE[selectedRoom.presence ?? "offline"].color}
                      size="sm"
                      variant="dot"
                    >
                      {
                        PRESENCE_BADGE[selectedRoom.presence ?? "offline"][
                          isArabic ? "ar" : "en"
                        ]
                      }
                    </Badge>
                  ) : (
                  <p>
                    {selectedRoom.topic || (selectedRoom.kind === "ai"
                      ? selectedRoom.aiAssistant?.name ?? copy.aiChat
                      : selectedRoom.kind === "group" ||
                          (selectedRoom.kind === "direct" && roomHasMultiplePeers(selectedRoom))
                        ? copy.groupDirect
                        : selectedRoom.kind === "private"
                          ? isArabic
                            ? "قناة خاصة"
                            : "Private channel"
                          : isArabic
                            ? "قناة الفريق"
                            : "Team channel")}
                  </p>
                  )}
                </div>
              </button>
              <div className="portal-connect-chat-conversation-actions flex shrink-0 items-center gap-1">
                {selectedRoom.kind === "ai" ? (
                  <>
                    <AiChatHistory
                      isArabic={isArabic}
                      labels={{
                        archive: copy.aiArchiveChat,
                        archiveDisabled: copy.aiLastChat,
                        empty: copy.aiHistoryEmpty,
                        history: copy.aiHistory,
                        newChat: copy.aiNewChat,
                        noMessages: copy.aiHistoryNoMessages,
                        rename: copy.aiRenameChat,
                      }}
                      onArchive={(room) => void archiveAiChat(room)}
                      onNewChat={() => void createAiChat()}
                      onRename={(room) => void renameAiChat(room)}
                      onSelect={(roomId) => selectRoom(roomId)}
                      pending={aiChatPending}
                      rooms={aiHistoryRooms}
                      selectedRoomId={selectedRoomId}
                    />
                    <button
                      aria-label={copy.aiRenameChat}
                      className="portal-messaging-icon-action"
                      disabled={aiChatPending}
                      onClick={() => void renameAiChat(selectedRoom)}
                      title={copy.aiRenameChat}
                      type="button"
                    >
                      <Pencil aria-hidden="true" size={16} />
                    </button>
                    <button
                      aria-label={copy.aiArchiveChat}
                      className="portal-messaging-icon-action"
                      disabled={aiChatPending || aiRooms.length <= 1}
                      onClick={() => void archiveAiChat(selectedRoom)}
                      title={aiRooms.length <= 1 ? copy.aiLastChat : copy.aiArchiveChat}
                      type="button"
                    >
                      <Trash2 aria-hidden="true" size={16} />
                    </button>
                  </>
                ) : null}
                {selectedRoom.kind !== "ai" ? (
                  <>
                    <Button
                      appearance="ghost"
                      aria-busy={startingCall === "audio"}
                      aria-label={copy.startAudioCall}
                      className="portal-connect-chat-header-action"
                      disabled={Boolean(startingCall)}
                      onClick={() => void startRoomCall("audio")}
                      size="icon-sm"
                      variant="secondary"
                    >
                      {startingCall === "audio" ? (
                        <LoaderCircle
                          aria-hidden="true"
                          className="portal-messaging-spin size-4"
                        />
                      ) : (
                        <Phone aria-hidden="true" className="size-4" />
                      )}
                    </Button>
                    <Button
                      appearance="ghost"
                      aria-busy={startingCall === "video"}
                      aria-label={copy.startVideoCall}
                      className="portal-connect-chat-header-action"
                      disabled={Boolean(startingCall)}
                      onClick={() => void startRoomCall("video")}
                      size="icon-sm"
                      variant="secondary"
                    >
                      {startingCall === "video" ? (
                        <LoaderCircle
                          aria-hidden="true"
                          className="portal-messaging-spin size-4"
                        />
                      ) : (
                        <Video aria-hidden="true" className="size-4" />
                      )}
                    </Button>
                    <Button
                      appearance="ghost"
                      aria-label={copy.sharedFiles}
                      className="portal-connect-chat-header-action"
                      onClick={() => setRoomDocumentsPanel(true)}
                      size="icon-sm"
                      variant="secondary"
                    >
                      <Images aria-hidden="true" className="size-4" />
                    </Button>
                    <Button
                      appearance="ghost"
                      aria-label={copy.conversationDetails}
                      className="portal-connect-chat-header-action"
                      onClick={() => setConversationInfoPanel(true)}
                      size="icon-sm"
                      variant="secondary"
                    >
                      <Info aria-hidden="true" className="size-4" />
                    </Button>
                    {/* In-room search owns its own panel, so it stays a sibling
                        control instead of a menu item. */}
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
                  </>
                ) : null}
                <DropdownMenu.Simple
                  trigger={
                    <Button
                      appearance="ghost"
                      aria-label={copy.conversationActions}
                      className="portal-connect-chat-header-action"
                      size="icon-sm"
                      variant="secondary"
                    >
                      <CircleEllipsis aria-hidden="true" className="size-5" />
                    </Button>
                  }
                >
                  <DropdownMenu.Popup
                    align="end"
                    dir={isArabic ? "rtl" : "ltr"}
                    width="sm"
                  >
                    <DropdownMenu.Items>
                      {selectedRoom.kind !== "ai" ? (
                        <>
                          <DropdownMenu.Item
                            icon={<Pin className="size-4" />}
                            onClick={() => void openPinnedMessages()}
                          >
                            {copy.pinnedMessages}
                          </DropdownMenu.Item>
                          <DropdownMenu.Item
                            icon={<Files className="size-4" />}
                            onClick={() => setRoomDocumentsPanel(true)}
                          >
                            {copy.sharedFiles}
                          </DropdownMenu.Item>
                          <DropdownMenu.Item
                            icon={<Info className="size-4" />}
                            onClick={() => setConversationInfoPanel(true)}
                          >
                            {copy.conversationDetails}
                          </DropdownMenu.Item>
                          <DropdownMenu.Item
                            icon={<Settings className="size-4" />}
                            onClick={() => openRoomSettings(selectedRoom)}
                          >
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
                      ) : null}
                      <DropdownMenu.Item
                        icon={<ExternalLink className="size-4" />}
                        onClick={() =>
                          window.open(
                            messagingPath(selectedRoom.id), "_blank", "noopener,noreferrer",
                          )
                        }
                      >
                        {isArabic
                          ? "فتح المحادثة في نافذة جديدة"
                          : "Open conversation in a new window"}
                      </DropdownMenu.Item>
                    </DropdownMenu.Items>
                  </DropdownMenu.Popup>
                </DropdownMenu.Simple>
              </div>
            </header>

            {/* Connect renders its transcript and composer through Foundation's
                AIContainer. Meet keeps every one of its own message affordances
                inside that shell rather than trading them for the mock's. */}
            <div className="min-h-0 flex-1">
            <AIContainer className="h-full" messages={[]}>
              <AIContainer.Messages
                autoScrollKey={messages.at(-1)?.id ?? null}
                className="chat-message-viewport"
                emptyContent={
                  <div className="chat-message-column">
                    <div className="portal-messaging-empty-state">
                      <MessageCircle aria-hidden="true" size={24} />
                      {copy.emptyConversation}
                    </div>
                  </div>
                }
              >
                {!messagesLoading && messagePage?.hasMore ? (
                  <div className="chat-message-column">
                    <button
                      className="portal-messaging-load-earlier"
                      disabled={loadingEarlier}
                      onClick={() => void loadEarlierMessages()}
                      type="button"
                    >
                      {loadingEarlier ? (
                        <LoaderCircle className="portal-messaging-spin" size={15} />
                      ) : null}
                      {copy.loadEarlier}
                    </button>
                  </div>
                ) : null}
                {messageOpenError ? (
                  <div className="chat-message-column">
                    <div
                      className="portal-messaging-empty-state portal-messaging-message-open-error"
                      role="alert"
                    >
                      <MessageCircle aria-hidden="true" size={24} />
                      <strong>{copy.cantOpenMessageTitle}</strong>
                      <span>{copy.cantOpenMessageDetail}</span>
                    </div>
                  </div>
                ) : messagesLoading ? (
                  <div className="chat-message-column">
                    <div className="portal-messaging-empty-state">
                      <LoaderCircle className="portal-messaging-spin" size={20} />
                      {copy.loading}
                    </div>
                  </div>
                ) : messages.length ? (
                  messages.map((message, index) => {
                    const own = message.sender.id === self?.rcUserId;
                    const mentioned = self
                      ? message.mentions.some(
                          (mention) =>
                            mention.toLocaleLowerCase() ===
                            self.rcUsername.toLocaleLowerCase(),
                        )
                      : false;
                    const showDate =
                      index === 0 ||
                      !isSameDay(messages[index - 1].sentAt, message.sentAt);
                    const reactionEntries = Object.entries(message.reactions).filter(
                      ([, reaction]) => reaction.count > 0,
                    );
                    const unreadThreadReplies = message.threadId
                      ? 0
                      : threadUnreadCounts[message.id] ?? 0;
                    // Audio attachments become a real player; everything else on
                    // the message still goes through the shared renderer.
                    const voiceSplit = splitVoiceMessage(message);
                    const editing =
                      editingMessage?.id === message.id &&
                      editingMessage.surface === "timeline";
                    return (
                      <Fragment key={message.id}>
                        {showDate ? (
                          <div className="chat-message-column">
                            <div className="portal-messaging-date-divider">
                              <span>{dateFormatter.format(new Date(message.sentAt))}</span>
                            </div>
                          </div>
                        ) : null}
                        <div className="chat-message-column">
                          <AIMessage.Root
                            className="portal-messaging-message group/message"
                            data-highlighted={
                              highlightedMessageId === message.id ? "true" : undefined
                            }
                            data-message-id={message.id}
                            data-self={String(own)}
                            ref={(node) => registerMessageNode(message.id, node)}
                            type={own ? "sent" : "received"}
                          >
                            <div className="portal-messaging-message-body">
                              <AIMessage.Bubble>
                                <AIMessage.Header
                                  avatar={
                                    own ? undefined : (
                                      <Avatar
                                        alt={message.sender.name}
                                        fallback={message.sender.name}
                                        size="xs"
                                        src={`/api/profile/avatar/messaging/${encodeURIComponent(message.sender.id)}`}
                                      />
                                    )
                                  }
                                  senderName={own ? copy.you : message.sender.name}
                                  timestamp={timeFormatter.format(new Date(message.sentAt))}
                                />
                                {editing ? (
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
                                ) : (
                                  <>
                                    <AIMessage.Content>
                                      <MessagingMessageContent
                                        mentionNames={mentionNames}
                                        message={voiceSplit.rest}
                                        selfUsername={self?.rcUsername}
                                      />
                                    </AIMessage.Content>
                                    {voiceSplit.voice.map((file, voiceIndex) => (
                                      <VoiceMessagePlayer
                                        file={file}
                                        isArabic={isArabic}
                                        key={file.id ?? `${file.name}-${voiceIndex}`}
                                        own={own}
                                      />
                                    ))}
                                    {translationTarget?.roomId === message.roomId &&
                                    translationTarget.messageId === message.id ? (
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
                                )}
                              </AIMessage.Bubble>
                              {/* Meet's reaction chips carry attribution, so they
                                  stay ahead of Foundation's count-only chips. */}
                              {reactionEntries.length ? (
                                <div
                                  aria-label={copy.react}
                                  className="portal-messaging-reactions"
                                  role="group"
                                >
                                  {reactionEntries.map(([emoji, reaction]) => {
                                    const pending = pendingReactions.has(
                                      reactionOperationKey(message.id, emoji),
                                    );
                                    const attribution = `${copy.reactedBy}: ${reaction.usernames.join(", ")}`;
                                    return (
                                      <button
                                        aria-label={`${reaction.mineReacted ? copy.removeReaction : copy.react}: ${reactionName(emoji)}. ${attribution}`}
                                        aria-pressed={reaction.mineReacted}
                                        data-reacted={String(reaction.mineReacted)}
                                        disabled={pending}
                                        key={emoji}
                                        onClick={() => void toggleReaction(message, emoji)}
                                        title={attribution}
                                        type="button"
                                      >
                                        <span aria-hidden="true">{reactionDisplay(emoji)}</span>
                                        <span>{reaction.count}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : null}
                              <div className="portal-messaging-message-meta">
                                {message.editedAt ? <span>{copy.edited}</span> : null}
                                {message.pinned ? (
                                  <span className="portal-messaging-pinned-indicator">
                                    <Pin aria-hidden="true" size={11} />
                                    {copy.pinned}
                                  </span>
                                ) : null}
                                {mentioned ? (
                                  <span className="portal-messaging-mentioned">
                                    {copy.mention}
                                  </span>
                                ) : null}
                                {!message.threadId && message.replyCount > 0 ? (
                                  <button
                                    aria-label={`${message.replyCount} ${message.replyCount === 1 ? copy.threadReply : copy.threadReplies}${unreadThreadReplies ? `, ${unreadThreadReplies} ${copy.newReplies}` : ""}`}
                                    className="portal-messaging-thread-affordance"
                                    onClick={() => openThread(message, false)}
                                    type="button"
                                  >
                                    <Reply aria-hidden="true" size={13} />
                                    <span>
                                      {message.replyCount}{" "}
                                      {message.replyCount === 1 ? copy.threadReply : copy.threadReplies}
                                    </span>
                                    {unreadThreadReplies > 0 ? (
                                      <span
                                        className="portal-messaging-thread-unread"
                                        aria-hidden="true"
                                      >
                                        {unreadThreadReplies > 99 ? "99+ " : unreadThreadReplies}
                                      </span>
                                    ) : null}
                                  </button>
                                ) : null}
                              </div>
                            </div>
                            <AIMessage.Actions className="opacity-0 transition-opacity group-hover/message:opacity-100 group-focus-within/message:opacity-100">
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
                                moreReactionsLabel={copy.moreReactions}
                                onCopyLink={() => void copyMessageLink(message)}
                                onDelete={() => void deleteMessage(message)}
                                onEdit={() => startEditingMessage(message, "timeline")}
                                onForward={() => openForwardMessage(message)}
                                onPin={() => void togglePinned(message)}
                                onQuote={() => quoteMessageIntoComposer(message, "timeline")}
                                onReply={() => openThread(message, true)}
                                onSave={() => void toggleStarred(message)}
                                onTranslate={() =>
                                  setTranslationTarget({
                                    messageId: message.id,
                                    outputLanguage,
                                    roomId: message.roomId,
                                  })
                                }
                                onToggleReaction={(emoji) => void toggleReaction(message, emoji)}
                                own={own}
                                pendingMutation={
                                  Boolean(editingMessage) ||
                                  editPending ||
                                  Boolean(deletingMessageId)
                                }
                                pendingPin={pendingPinIds.has(message.id)}
                                pendingReactions={pendingReactions}
                                pendingStar={pendingStarIds.has(message.id)}
                                pinLabel={copy.pin}
                                quoteLabel={copy.quote}
                                reactLabel={copy.react}
                                removeReactionLabel={copy.removeReaction}
                                replyLabel={copy.reply}
                                saveLabel={copy.saveMessage}
                                translateLabel={copy.translate}
                                unpinLabel={copy.unpin}
                                unsaveLabel={copy.unsave}
                              />
                            </AIMessage.Actions>
                          </AIMessage.Root>
                        </div>
                        {aiCardsForMessage(message.id).map((card) =>
                          card.kind === "proposal" && card.proposal ? (
                            <div className="chat-message-column" key={card.id}>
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
                            <div className="chat-message-column" key={card.id}>
                              <AiDraftCard copy={aiCardCopy} draft={card.draft} />
                            </div>
                          ) : null,
                        )}
                      </Fragment>
                    );
                  })
                ) : isOpenMeetAiRoom(selectedRoom) ? (
                  // An assistant thread nobody has written in yet gets the
                  // assistant's own landing screen instead of the generic
                  // "no messages" state. The composer below stays exactly as
                  // it is; a chip only fills it.
                  <div className="chat-message-column flex flex-1 flex-col">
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
                        window.requestAnimationFrame(() =>
                          composerRef.current?.focus(),
                        );
                      }}
                    />
                  </div>
                ) : (
                  <div className="chat-message-column">
                    <div className="portal-messaging-empty-state">
                      <MessageCircle aria-hidden="true" size={24} />
                      {copy.emptyConversation}
                    </div>
                  </div>
                )}
                <div ref={messageEndRef} />
              </AIContainer.Messages>

              <Separator />

              {recordingVoice ? (
                <AIContainer.Input>
                  {/* The clip is uploaded through the same Rocket.Chat upload
                      seam as any other attachment, caption included. */}
                  <div className="w-full p-3">
                    <VoiceRecorder
                      isArabic={isArabic}
                      onCancel={() => setRecordingVoice(false)}
                      onSend={(file) => {
                        setRecordingVoice(false);
                        void uploadFile(file, "timeline");
                      }}
                    />
                  </div>
                </AIContainer.Input>
              ) : (
                <AIContainer.Input
                  before={
                    composerQuote ? (
                      <div className="flex items-center justify-between gap-2 rounded-t-xl border border-b-0 border-border bg-surface-1 px-3 py-2 text-xs">
                        <div className="min-w-0">
                          <p className="font-medium text-secondary-foreground" dir="auto">
                            {copy.replyingTo} {composerQuote.label}
                          </p>
                          <p className="truncate text-muted-foreground" dir="auto">
                            {composerQuote.preview}
                          </p>
                        </div>
                        <Button
                          appearance="ghost"
                          aria-label={copy.cancelReply}
                          onClick={cancelComposerQuote}
                          size="icon-sm"
                          variant="secondary"
                        >
                          <X className="size-3.5" />
                        </Button>
                      </div>
                    ) : undefined
                  }
                >
                  <div
                    className="portal-messaging-composer-wrap portal-connect-chat-composer-wrap"
                    data-dragging={dragSurface === "timeline" ? "true" : undefined}
                    onDragEnter={(event) => dragUpload(event, "timeline")}
                    onDragLeave={leaveUpload}
                    onDragOver={(event) => dragUpload(event, "timeline")}
                    onDrop={(event) => dropUpload(event, "timeline")}
                  >
                    {dragSurface === "timeline" ? (
                      <div className="portal-messaging-drop-cue">{copy.dropFile}</div>
                    ) : null}
                    {uploadState?.surface === "timeline" ? (
                      <div
                        aria-live="polite"
                        className="portal-messaging-upload-progress"
                        role="status"
                      >
                        <LoaderCircle className="portal-messaging-spin" size={15} />
                        <span>
                          {copy.uploading} {uploadState.fileName}
                        </span>
                        <progress max={100} value={uploadState.percent} />
                        <strong>{uploadState.percent}%</strong>
                      </div>
                    ) : null}
                    {typingStatus ? (
                      <div
                        aria-live="polite"
                        className="portal-messaging-typing-status"
                        dir="auto"
                        role="status"
                      >
                        <span aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>
                        {typingStatus}
                      </div>
                    ) : null}
                    {sending && selectedRoom.kind === "ai" ? (
                      <div
                        aria-live="polite"
                        className="portal-messaging-typing-status"
                        dir="auto"
                        role="status"
                      >
                        <span aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>
                        {copy.aiThinking}
                      </div>
                    ) : null}
                    <MentionAutocomplete
                      label={copy.people}
                      onChoose={chooseComposerMention}
                      state={
                        composerMention?.surface === "timeline" ? composerMention : null
                      }
                    />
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
                        setComposerText((current) =>
                          current === acceptedDraft ? priorDraft : current,
                        );
                        window.requestAnimationFrame(() => composerRef.current?.focus());
                      }}
                      outputLanguage={outputLanguage}
                      roomId={selectedRoomId ?? ""}
                      showSummary={Boolean(selectedRoomId)}
                    />
                    <div className="portal-messaging-composer portal-connect-chat-composer">
                      <input
                        accept={MESSAGING_UPLOAD_ACCEPT}
                        className="portal-messaging-file-input"
                        disabled={selectedRoom.kind === "ai"}
                        onChange={(event) => chooseUpload(event, "timeline")}
                        ref={uploadInputRef}
                        tabIndex={-1}
                        type="file"
                      />
                      {/* Foundation's AIInput textarea exposes no ref, keydown,
                          paste or dir hook, so meet keeps its own control here:
                          @mention autocomplete, paste-to-upload and bidi text
                          all depend on those. */}
                      <textarea
                        aria-activedescendant={
                          composerMention?.surface === "timeline" &&
                          composerMention.suggestions.length
                            ? `portal-messaging-timeline-mentions-${composerMention.activeIndex}`
                            : undefined
                        }
                        aria-autocomplete="list"
                        aria-controls={
                          composerMention?.surface === "timeline"
                            ? "portal-messaging-timeline-mentions"
                            : undefined
                        }
                        aria-expanded={composerMention?.surface === "timeline"}
                        aria-label={copy.typeMessage}
                        aria-haspopup="listbox"
                        dir="auto"
                        disabled={sending}
                        maxLength={5_000}
                        name="message"
                        onChange={(event) => changeComposer(event, "timeline")}
                        onKeyDown={composerKeyDown}
                        onPaste={(event) => pasteUpload(event, "timeline")}
                        placeholder={
                          isArabic
                            ? "رسالة إلى" + selectedRoom.displayName + "…"
                            : "Message " + selectedRoom.displayName + "…"
                        }
                        ref={composerRef}
                        role="combobox"
                        rows={2}
                        value={composerText}
                      />
                      <div className="portal-connect-chat-composer-actions">
                        <VoiceRecordButton
                          disabled={
                            sending || Boolean(uploadState) || selectedRoom.kind === "ai"
                          }
                          isArabic={isArabic}
                          onClick={() => setRecordingVoice(true)}
                        />
                        <button
                          aria-label={copy.attachFile}
                          className="portal-messaging-attach-button"
                          disabled={
                            sending || Boolean(uploadState) || selectedRoom.kind === "ai"
                          }
                          onClick={() => uploadInputRef.current?.click()}
                          title={copy.attachFile}
                          type="button"
                        >
                          <Paperclip aria-hidden="true" size={18} />
                        </button>
                        {selectedRoom.kind === "ai" ? (
                          <VoiceModeButton appearance="composer" isArabic={isArabic} />
                        ) : null}
                        <button
                          aria-label={copy.send}
                          className="portal-connect-chat-send-button"
                          disabled={sending || Boolean(uploadState) || !composerText.trim()}
                          onClick={() => void sendMessage()}
                          title={copy.send}
                          type="button"
                        >
                          {sending ? (
                            <LoaderCircle className="portal-messaging-spin" size={18} />
                          ) : (
                            <ArrowUp aria-hidden="true" size={18} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </AIContainer.Input>
              )}
            </AIContainer>
            </div>
          </>
        ) : (
          <div
            className="portal-messaging-empty-state portal-messaging-desktop-empty"
            role={messageOpenError ? "alert" : undefined}
          >
            <MessageCircle aria-hidden="true" size={28} />
            {messageOpenError ? (
              <>
                <strong>{copy.cantOpenMessageTitle}</strong>
                <span>{copy.cantOpenMessageDetail}</span>
              </>
            ) : (
              copy.noRooms
            )}
          </div>
        )}
      </section>

      {activeThreadId ? (
        <aside
          aria-busy={threadLoading}
          aria-labelledby="portal-messaging-thread-title"
          className="portal-messaging-thread-drawer"
        >
          <header className="portal-messaging-thread-header">
            <div>
              <span className="portal-messaging-eyebrow">OpenMeet</span>
              <h2 id="portal-messaging-thread-title">{copy.threadTitle}</h2>
            </div>
            <div className="portal-messaging-thread-header-actions">
              <button
                aria-label={
                  threadFollowing ? copy.unfollowThread : copy.followThread
                }
                aria-pressed={threadFollowing}
                className="portal-messaging-thread-follow"
                data-following={String(threadFollowing)}
                disabled={threadFollowPending || threadLoading || !threadParent}
                onClick={() => void toggleThreadFollowing()}
                title={threadFollowing ? copy.unfollowThread : copy.followThread}
                type="button"
              >
                {threadFollowPending ? (
                  <LoaderCircle className="portal-messaging-spin" size={16} />
                ) : threadFollowing ? (
                  <BellOff aria-hidden="true" size={16} />
                ) : (
                  <Bell aria-hidden="true" size={16} />
                )}
                <span>
                  {threadFollowing ? copy.followingThread : copy.followThread}
                </span>
              </button>
              <button
                aria-label={copy.closeThread}
                className="portal-messaging-thread-close"
                onClick={() => closeThread()}
                ref={threadCloseButtonRef}
                title={copy.closeThread}
                type="button"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </div>
          </header>

          <div className="portal-messaging-thread-scroll" aria-live="polite">
            {threadLoading ? (
              <div className="portal-messaging-thread-state">
                <LoaderCircle className="portal-messaging-spin" size={18} />
                <span>{copy.threadLoading}</span>
              </div>
            ) : null}
            {!threadLoading && threadLoadError ? (
              <div className="portal-messaging-thread-state" role="alert">
                <MessageCircle aria-hidden="true" size={20} />
                <span>{threadLoadError}</span>
              </div>
            ) : null}
            {threadParent ? (
              <>
                {renderThreadMessage(threadParent, copy.parentMessage)}
                <div className="portal-messaging-thread-divider">
                  <span>
                    {threadParent.replyCount}{" "}
                    {threadParent.replyCount === 1 ? copy.threadReply : copy.threadReplies}
                  </span>
                </div>
              </>
            ) : null}
            {threadReplies.map((message) => renderThreadMessage(message))}
            {!threadLoading && threadParent && threadReplies.length === 0 ? (
              <div className="portal-messaging-thread-state">
                <MessageCircle aria-hidden="true" size={20} />
                <span>{copy.noThreadReplies}</span>
              </div>
            ) : null}
            {!threadLoading && threadPage?.hasMore ? (
              <button
                className="portal-messaging-thread-load-more"
                disabled={threadLoadingMore}
                onClick={() => void loadMoreThreadReplies()}
                type="button"
              >
                {threadLoadingMore ? (
                  <LoaderCircle className="portal-messaging-spin" size={15} />
                ) : null}
                {copy.loadMoreReplies}
              </button>
            ) : null}
            <div ref={threadEndRef} />
          </div>

          <div
            className="portal-messaging-thread-composer-wrap"
            data-dragging={dragSurface === "thread" ? "true" : undefined}
            onDragEnter={(event) => dragUpload(event, "thread")}
            onDragLeave={leaveUpload}
            onDragOver={(event) => dragUpload(event, "thread")}
            onDrop={(event) => dropUpload(event, "thread")}
          >
            {dragSurface === "thread" ? (
              <div className="portal-messaging-drop-cue">{copy.dropFile}</div>
            ) : null}
            {uploadState?.surface === "thread" ? (
              <div
                aria-live="polite"
                className="portal-messaging-upload-progress"
                role="status"
              >
                <LoaderCircle className="portal-messaging-spin" size={15} />
                <span>
                  {copy.uploading} {uploadState.fileName}
                </span>
                <progress max={100} value={uploadState.percent} />
                <strong>{uploadState.percent}%</strong>
              </div>
            ) : null}
            <MentionAutocomplete
              label={copy.people}
              onChoose={chooseComposerMention}
              state={composerMention?.surface === "thread" ? composerMention : null}
            />
            <label className="portal-messaging-thread-broadcast">
              <input
                checked={threadBroadcast}
                disabled={
                  threadSending || threadLoading || !threadParent || Boolean(uploadState)
                }
                onChange={(event) => setThreadBroadcast(event.target.checked)}
                type="checkbox"
              />
              <span>{copy.alsoSendToChannel}</span>
            </label>
            <ChatAiActions
              disabled={
                threadSending ||
                threadLoading ||
                !threadParent ||
                Boolean(uploadState) ||
                !selectedRoomId
              }
              draft={threadComposerText}
              labels={chatAiLabels}
              mode="composer"
              onAcceptRefinement={(nextDraft) => {
                setThreadComposerText(nextDraft);
                window.requestAnimationFrame(() => threadComposerRef.current?.focus());
              }}
              onUndoRefinement={(priorDraft, acceptedDraft) => {
                setThreadComposerText((current) =>
                  current === acceptedDraft ? priorDraft : current,
                );
                window.requestAnimationFrame(() => threadComposerRef.current?.focus());
              }}
              outputLanguage={outputLanguage}
              roomId={selectedRoomId ?? ""}
              showSummary={false}
            />
            <div className="portal-messaging-composer portal-messaging-thread-composer">
              <input
                accept={MESSAGING_UPLOAD_ACCEPT}
                className="portal-messaging-file-input"
                onChange={(event) => chooseUpload(event, "thread")}
                ref={threadUploadInputRef}
                tabIndex={-1}
                type="file"
              />
              <button
                aria-label={copy.attachFile}
                className="portal-messaging-attach-button"
                disabled={threadSending || threadLoading || !threadParent || Boolean(uploadState)}
                onClick={() => threadUploadInputRef.current?.click()}
                title={copy.attachFile}
                type="button"
              >
                <Paperclip aria-hidden="true" size={18} />
              </button>
              <textarea
                aria-activedescendant={
                  composerMention?.surface === "thread" &&
                  composerMention.suggestions.length
                    ? `portal-messaging-thread-mentions-${composerMention.activeIndex}`
                    : undefined
                }
                aria-autocomplete="list"
                aria-controls={
                  composerMention?.surface === "thread"
                    ? "portal-messaging-thread-mentions"
                    : undefined
                }
                aria-expanded={composerMention?.surface === "thread"}
                aria-label={copy.writeReply}
                aria-haspopup="listbox"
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
                rows={2}
                value={threadComposerText}
              />
              <button
                aria-label={copy.sendReply}
                disabled={
                  threadSending ||
                  Boolean(uploadState) ||
                  !threadParent ||
                  !threadComposerText.trim()
                }
                onClick={() => void sendThreadMessage()}
                title={copy.sendReply}
                type="button"
              >
                {threadSending ? (
                  <LoaderCircle className="portal-messaging-spin" size={18} />
                ) : (
                  <Send aria-hidden="true" size={18} />
                )}
              </button>
            </div>
          </div>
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

      <CreateConversationDialog
        isArabic={isArabic}
        labels={{
          cancel: copy.cancel,
          channelName: copy.channelName,
          createChannel: copy.createChannel,
          createGroup: copy.createGroup,
          createHint: copy.createHint,
          groupName: copy.groupName,
          newChannel: copy.newChannel,
          newGroup: copy.newGroup,
          noDirectory: copy.noDirectory,
          removePerson: copy.removePerson,
          searchPeople: copy.searchPeople,
          selectColleagues: copy.selectColleagues,
          selectedPeople: copy.selectedPeople,
          startConversation: copy.startConversation,
          startDirect: copy.startDirect,
        }}
        mode={createConversationMode ?? "direct"}
        onClose={() => setCreateConversationMode(null)}
        onCreated={onConversationCreated}
        open={createConversationMode !== null}
      />

      {addMembersDialog ? (
        <div
          className="portal-messaging-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) closeAddMembersDialog();
          }}
          role="presentation"
        >
          <form
            aria-labelledby="add-members-title"
            aria-modal="true"
            className="portal-messaging-dialog portal-messaging-directory-dialog portal-connect-chat-dialog rounded-xl border border-border bg-background shadow-xl"
            onSubmit={addMembers}
            role="dialog"
          >
            <div className="portal-messaging-dialog-header flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <span className="portal-messaging-eyebrow">{copy.selectColleagues}</span>
                <h2 id="add-members-title">{copy.addMembers}</h2>
              </div>
              <button
                aria-label={copy.cancel}
                disabled={addingMembers}
                onClick={closeAddMembersDialog}
                type="button"
              >
                <X size={18} />
              </button>
            </div>
            <label className="portal-messaging-search portal-messaging-directory-search relative rounded-full border border-border bg-secondary shadow-none">
              <Search aria-hidden="true" size={16} />
              <span className="sr-only">{copy.searchPeople}</span>
              <input
                autoComplete="off"
                name="memberDirectorySearch"
                onChange={(event) => setDirectoryQuery(event.target.value)}
                placeholder={copy.searchPeople}
                type="search"
                value={directoryQuery}
              />
              {directoryLoading ? <LoaderCircle className="portal-messaging-spin" size={15} /> : null}
            </label>
            <div className="portal-messaging-directory-list portal-messaging-member-list grid max-h-64 gap-1 overflow-y-auto rounded-lg border border-border p-1.5">
              {directory.length ? (
                directory.map((person) => {
                  const selected = selectedMemberIds.includes(person.id);
                  return (
                    <button
                      aria-pressed={selected}
                      data-selected={String(selected)}
                      disabled={
                        addingMembers ||
                        (!selected && selectedMemberIds.length >= 20)
                      }
                      className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-accent"
                      key={person.id}
                      onClick={() => toggleMemberSelection(person.id)}
                      type="button"
                    >
                      <span className="portal-messaging-room-avatar" aria-hidden="true">
                        {initials(person.name)}
                        <span
                          className="portal-messaging-presence"
                          data-presence={person.presence}
                        />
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
                <p>{copy.noDirectory}</p>
              )}
            </div>
            <div className="portal-messaging-dialog-actions flex justify-end gap-2 border-t border-border px-5 py-4">
              <button disabled={addingMembers} onClick={closeAddMembersDialog} type="button">
                {copy.cancel}
              </button>
              <button
                disabled={addingMembers || selectedMemberIds.length === 0}
                type="submit"
              >
                {addingMembers ? (
                  <LoaderCircle className="portal-messaging-spin" size={16} />
                ) : null}
                {copy.addSelected} ({selectedMemberIds.length})
              </button>
            </div>
          </form>
        </div>
      ) : null}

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
  );
}
