import type { MeetingInviteSummary } from "@/lib/meeting-summaries";

export type MessagingPresence = "away" | "busy" | "offline" | "online";

export type MessagingRoomKind = "ai" | "channel" | "direct" | "group" | "private";

export type MessagingNotificationLevel = "all" | "mentions" | "nothing";

export interface MessagingUserProfileDto {
  avatarUrl: string;
  /** Rocket.Chat user id, for chat avatars and matching message senders. */
  chatUserId?: string;
  department?: string | null;
  email: string;
  id: string;
  jobTitle?: string | null;
  name: string;
  presence: MessagingPresence;
  /** True when this is the signed-in viewer. */
  self?: boolean;
  statusText: string;
  /** IANA time zone the person set, for their local time. */
  timeZone?: string | null;
  username: string;
}

export type MessagingAiAssistantDto = Pick<
  MessagingUserProfileDto,
  "avatarUrl" | "id" | "name" | "username"
>;

export type MessagingAiMessageStatus =
  | "aborted"
  | "complete"
  | "failed"
  | "streaming";

export interface MessagingAiMessageDto {
  assistantId: string;
  status: MessagingAiMessageStatus;
}

/**
 * One OpenMeet AI thread. Users can hold several at once, and the assistant can
 * recall across all of them, so a thread needs a stable id and a human title
 * rather than the internal Rocket.Chat room name.
 */
export interface MessagingAiConversationDto {
  archived: boolean;
  createdAt: string;
  id: string;
  lastMessageAt: string | null;
  roomId: string | null;
  title: string;
  titleSetByUser: boolean;
}

export interface MessagingNotificationPreferenceDto {
  desktopNotifications: MessagingNotificationLevel;
  disableNotifications: boolean;
  emailNotifications: MessagingNotificationLevel;
  level: MessagingNotificationLevel;
  mobilePushNotifications: MessagingNotificationLevel;
  muteGroupMentions: boolean;
}

export interface MessagingRoomPriorityDto {
  favorited: boolean;
  markedUnread: boolean;
  pinned: boolean;
}

export interface MessagingRoomDto {
  actorRoles: string[];
  aiAssistant: MessagingAiAssistantDto | null;
  aiConversation: MessagingAiConversationDto | null;
  description: string;
  displayName: string;
  groupName: string;
  id: string;
  kind: MessagingRoomKind;
  lastMessageAt: string | null;
  lastMessageText: string | null;
  mentions: number;
  name: string;
  notificationPreference: MessagingNotificationPreferenceDto;
  /**
   * Whether the 1:1 peer has actually uploaded an avatar. The avatar route 404s
   * for users who have not, so the client renders initials directly instead of
   * firing a request it knows will fail.
   */
  peerHasAvatar: boolean;
  peerUserIds: string[];
  peerUsernames: string[];
  presence: MessagingPresence | null;
  priority: MessagingRoomPriorityDto;
  topic: string;
  unread: number;
  unreadThreadIds: string[];
}

/** JSON-safe Rocket.Chat metadata with raw HTML fields removed by the adapter. */
export type MessagingSafeValue =
  | boolean
  | null
  | number
  | string
  | MessagingSafeValue[]
  | { [key: string]: MessagingSafeValue };

export interface MessagingMessageAttachmentDto {
  authorName: string | null;
  color: string | null;
  description: string | null;
  fields: Array<{
    short: boolean;
    title: string;
    value: string;
  }>;
  imageUrl: string | null;
  link: string | null;
  metadata: Record<string, MessagingSafeValue>;
  text: string | null;
  title: string | null;
  titleLink: string | null;
  type: string | null;
}

export interface MessagingMessageFileDto {
  id: string | null;
  metadata: Record<string, MessagingSafeValue>;
  name: string;
  size: number | null;
  type: string | null;
  url: string | null;
}

export interface MessagingMessageUrlDto {
  contentType: string | null;
  description: string | null;
  imageUrl: string | null;
  metadata: Record<string, MessagingSafeValue>;
  siteName: string | null;
  title: string | null;
  url: string;
}

export interface MessagingReactionDto {
  count: number;
  mineReacted: boolean;
  usernames: string[];
}

export type MessagingMessageSenderDto = Pick<
  MessagingUserProfileDto,
  "id" | "name" | "username"
>;

/**
 * Room events Rocket.Chat records as system messages. The sender is the
 * person who acted (or who joined or left); `target` is the person acted on.
 */
export type MessagingSystemEventType =
  | "user-added"
  | "user-removed"
  | "user-joined"
  | "user-left"
  | "user-muted"
  | "user-unmuted"
  | "role-added"
  | "role-removed"
  | "room-renamed"
  | "topic-changed"
  | "description-changed"
  | "announcement-changed"
  | "privacy-changed"
  | "avatar-changed"
  | "room-archived"
  | "room-unarchived"
  | "read-only-set"
  | "read-only-removed"
  | "message-pinned";

export interface MessagingSystemEventDto {
  /** Role name for role events (owner, moderator, leader). */
  role: string | null;
  /**
   * The person acted on. `name` is the portal display name, or null when it
   * could not be resolved; `id` is their Rocket.Chat user id when known.
   */
  target: { id: string | null; name: string | null; username: string } | null;
  type: MessagingSystemEventType;
  /** New value for setting changes (name, topic, description...). */
  value: string | null;
}

export interface MessagingMessageDto {
  attachments: MessagingMessageAttachmentDto[];
  ai: MessagingAiMessageDto | null;
  editedAt: string | null;
  files: MessagingMessageFileDto[];
  id: string;
  md: MessagingSafeValue[];
  mentions: string[];
  pinned: boolean;
  reactions: Record<string, MessagingReactionDto>;
  replyCount: number;
  roomId: string;
  sender: MessagingMessageSenderDto;
  sentAt: string;
  showInChannel: boolean;
  starred: boolean;
  /** Set for membership and room-setting events; `text` is a plain fallback. */
  system: MessagingSystemEventDto | null;
  text: string;
  threadId: string | null;
  urls: MessagingMessageUrlDto[];
}

export type MessagingRoomEventDto =
  | {
      message: MessagingMessageDto;
      type: "message.created";
    }
  | {
      message: MessagingMessageDto;
      type: "message.updated";
    }
  | {
      deletedAt: string | null;
      messageId: string;
      roomId: string;
      type: "message.deleted";
    }
  | {
      roomId: string;
      type: "typing.started";
      user: {
        name: string;
        username: string;
      };
    }
  | {
      roomId: string;
      type: "typing.stopped";
      user: {
        name: string;
        username: string;
      };
    };

export interface MessagingMessagePageDto {
  count: number;
  hasMore: boolean;
  messages: MessagingMessageDto[];
  offset: number;
  total: number;
}

export type MessagingRoomFileType =
  | "all"
  | "audio"
  | "document"
  | "image"
  | "video";

export interface MessagingRoomFileEntryDto {
  file: MessagingMessageFileDto;
  message: Pick<
    MessagingMessageDto,
    "id" | "roomId" | "sentAt" | "sender"
  >;
}

/**
 * A bounded page from source-message history rather than a fabricated room-wide
 * attachment total. Rocket.Chat's delegated adapter has no attachment index.
 */
export interface MessagingRoomFilesPageDto {
  files: MessagingRoomFileEntryDto[];
  hasMore: boolean;
  nextOffset: number | null;
  offset: number;
  scannedMessages: number;
}

export interface MessagingThreadPageDto extends MessagingMessagePageDto {
  following: boolean;
  parent: MessagingMessageDto;
  unread: boolean;
}

export interface MessagingMessageWindowDto {
  messages: MessagingMessageDto[];
  targetMessageId: string;
}

export interface MessagingMeetingAttachmentDto {
  contentType: string;
  createdAt: string;
  filename: string;
  id: string;
  sizeBytes: string;
  uploadedBy: Pick<MessagingUserProfileDto, "id" | "name">;
}

export interface MessagingMeetingInfoDto {
  agenda: string | null;
  attachments: MessagingMeetingAttachmentDto[];
  endedAt: string | null;
  id: string;
  organizer: MessagingUserProfileDto;
  participants: MeetingInviteSummary[];
  recordingUrl: string | null;
  scheduledAt: string | null;
  title: string;
}

export interface MessagingMentionHistoryEntryDto {
  author: MessagingMessageSenderDto;
  messageId: string;
  roomDisplayName: string;
  roomId: string;
  sentAt: string;
  text: string;
}

export interface MessagingMentionHistoryListDto {
  mentions: MessagingMentionHistoryEntryDto[];
}

export interface MessagingSharedLinkDto {
  messageId: string;
  postedAt: string;
  posterUserId: string;
  posterUsername: string;
  roomId: string;
  title: string;
  url: string;
}

export interface MessagingSharedLinkListDto {
  links: MessagingSharedLinkDto[];
}

export interface MessagingDirectoryPersonDto {
  email: string;
  id: string;
  name: string;
  presence: MessagingPresence;
  username: string | null;
}

export interface MessagingRoomMemberDto {
  /** Rocket.Chat user id. Not accepted by portal member-management routes on its own. */
  id: string;
  name: string;
  /** Portal `User.id`, when this member has a linked messaging identity. */
  portalUserId: string | null;
  presence: MessagingPresence;
  roles: string[];
  statusText: string;
  username: string;
}

export interface MessagingRoomMemberListDto {
  members: MessagingRoomMemberDto[];
}

export interface MessagingMentionSuggestionDto {
  id: string;
  kind: "person" | "special";
  name: string;
  username: string;
}

export interface MessagingMentionListDto {
  suggestions: MessagingMentionSuggestionDto[];
}

export interface MessagingPublicChannelDto {
  displayName: string;
  id: string;
  memberCount: number;
  name: string;
}

export interface MessagingPublicChannelListDto {
  channels: MessagingPublicChannelDto[];
}

export interface MessagingConversationListDto {
  id: string;
  name: string;
  roomIds: string[];
}

export interface MessagingConversationListCollectionDto {
  lists: MessagingConversationListDto[];
}

export interface MessagingSearchResultDto {
  message: MessagingMessageDto;
  room: Pick<MessagingRoomDto, "displayName" | "id" | "kind">;
}

export interface MessagingRoomListDto {
  rooms: MessagingRoomDto[];
  self: {
    name: string;
    presence: MessagingPresence;
    rcUserId: string;
    rcUsername: string;
    statusText: string;
  };
}
