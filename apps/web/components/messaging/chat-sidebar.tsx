"use client";

import {
  BrandIcon,
  ChatNavAvatar,
  ChatNavEmpty,
  ChatNavIconButton,
  ChatNavItem,
  ChatNavSection,
  DropdownMenu,
} from "@openmeet/ui";
import { Archive, BellOff, Hash, History, Lock, MoreHorizontal, Pencil, Plus, Users } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import {
  AgentsAppsSection,
  type ChatAppEntry,
} from "@/components/messaging/agents-apps-section";
import type { MessagingRoomDto } from "@/lib/messaging/contracts";
import { roomBadgeCount, roomHasUnread } from "@/lib/messaging/unread-badge";

export interface ChatSidebarCopy {
  agentsApps: string;
  agentsAppsEmpty: string;
  aiSection: string;
  aiThreadsEmpty: string;
  allThreads: string;
  archiveThread: string;
  browseChannels: string;
  channels: string;
  channelsEmpty: string;
  directMessages: string;
  directsEmpty: string;
  newChannel: string;
  newDirect: string;
  newThread: string;
  renameThread: string;
  renameThreadLabel: string;
  threadActions: string;
  untitledThread: string;
}

export const CHAT_SIDEBAR_COPY_EN: ChatSidebarCopy = {
  agentsApps: "Agents & apps",
  agentsAppsEmpty: "No agents or apps yet. Connected agents will show up here.",
  aiSection: "OpenMeet AI",
  aiThreadsEmpty: "No threads yet.",
  allThreads: "All threads",
  archiveThread: "Archive thread",
  browseChannels: "Browse channels",
  channels: "Channels",
  channelsEmpty: "You are not in any channels yet.",
  directMessages: "Direct messages",
  directsEmpty: "No direct messages yet.",
  newChannel: "New channel",
  newDirect: "New message",
  newThread: "New thread",
  renameThread: "Rename",
  renameThreadLabel: "Thread name",
  threadActions: "Thread actions",
  untitledThread: "New thread",
};

export const CHAT_SIDEBAR_COPY_AR: ChatSidebarCopy = {
  agentsApps: "الوكلاء والتطبيقات",
  agentsAppsEmpty: "لا يوجد وكلاء أو تطبيقات بعد. ستظهر الوكلاء المتصلة هنا.",
  aiSection: "OpenMeet AI",
  aiThreadsEmpty: "لا توجد محادثات بعد.",
  allThreads: "كل المحادثات",
  archiveThread: "أرشفة المحادثة",
  browseChannels: "تصفح القنوات",
  channels: "القنوات",
  channelsEmpty: "لم تنضم إلى أي قناة بعد.",
  directMessages: "الرسائل المباشرة",
  directsEmpty: "لا توجد رسائل مباشرة بعد.",
  newChannel: "قناة جديدة",
  newDirect: "رسالة جديدة",
  newThread: "محادثة جديدة",
  renameThread: "إعادة التسمية",
  renameThreadLabel: "اسم المحادثة",
  threadActions: "إجراءات المحادثة",
  untitledThread: "محادثة جديدة",
};

const SECTION_STORAGE_KEY = "openmeet.chat.sections";
const RECENT_THREAD_LIMIT = 5;

type SectionId = "ai" | "apps" | "channels" | "directs";

function readSections(): Record<SectionId, boolean> {
  const fallback = { ai: true, apps: true, channels: true, directs: true };
  try {
    const raw = window.localStorage.getItem(SECTION_STORAGE_KEY);
    return raw ? { ...fallback, ...(JSON.parse(raw) as Partial<Record<SectionId, boolean>>) } : fallback;
  } catch {
    return fallback;
  }
}

export function aiThreadActivity(room: MessagingRoomDto) {
  return (
    room.aiConversation?.lastMessageAt ??
    room.lastMessageAt ??
    room.aiConversation?.createdAt ??
    ""
  );
}

function roomUnread(room: MessagingRoomDto) {
  return roomHasUnread(room) ? Math.max(1, roomBadgeCount(room)) : 0;
}

function RenameField({
  initial,
  label,
  onCancel,
  onSubmit,
}: {
  initial: string;
  label: string;
  onCancel: () => void;
  onSubmit: (value: string) => void;
}) {
  const [value, setValue] = useState(initial);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.select();
  }, []);
  const commit = () => {
    const title = value.trim();
    if (title && title !== initial) onSubmit(title);
    else onCancel();
  };
  return (
    <input
      aria-label={label}
      className="h-6 min-w-0 flex-1 rounded-md border border-border-prominent bg-background px-1.5 text-[14px] text-foreground outline-none focus:border-foreground/40"
      dir="auto"
      maxLength={120}
      onBlur={commit}
      onChange={(event) => setValue(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commit();
        } else if (event.key === "Escape") {
          event.preventDefault();
          onCancel();
        }
      }}
      ref={inputRef}
      value={value}
    />
  );
}

export interface ChatSidebarProps {
  aiPending: boolean;
  aiThreads: readonly MessagingRoomDto[];
  appEntries?: readonly ChatAppEntry[];
  channels: readonly MessagingRoomDto[];
  copy: ChatSidebarCopy;
  directs: readonly MessagingRoomDto[];
  /** Search field and header controls above the sections. */
  header: ReactNode;
  /** Replaces the sections, e.g. with search results. */
  override?: ReactNode;
  onArchiveThread: (room: MessagingRoomDto) => void;
  onBrowseChannels: () => void;
  onNewChannel: () => void;
  onNewDirect: () => void;
  onNewThread: () => void;
  onOpenAllThreads: () => void;
  onRenameThread: (room: MessagingRoomDto, title: string) => void;
  onSelectRoom: (roomId: string) => void;
  presenceLabel: (presence: NonNullable<MessagingRoomDto["presence"]>) => string;
  /** Conversation menu (mute, favorite, leave) for a channel or DM row. */
  renderRoomMenu: (room: MessagingRoomDto) => ReactNode;
  selectedRoomId: string | null;
}

export function ChatSidebar({
  aiPending,
  aiThreads,
  appEntries = [],
  channels,
  copy,
  directs,
  header,
  override,
  onArchiveThread,
  onBrowseChannels,
  onNewChannel,
  onNewDirect,
  onNewThread,
  onOpenAllThreads,
  onRenameThread,
  onSelectRoom,
  presenceLabel,
  renderRoomMenu,
  selectedRoomId,
}: ChatSidebarProps) {
  const [sections, setSections] = useState<Record<SectionId, boolean>>({
    ai: true,
    apps: true,
    channels: true,
    directs: true,
  });
  const [renamingId, setRenamingId] = useState<string | null>(null);
  useEffect(() => {
    // Stored preference is browser-only, so it is read after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSections(readSections());
  }, []);
  const setSection = (id: SectionId, open: boolean) => {
    setSections((current) => {
      const next = { ...current, [id]: open };
      try {
        window.localStorage.setItem(SECTION_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Storage can be blocked; the toggle still works for this visit.
      }
      return next;
    });
  };

  const recentThreads = aiThreads.slice(0, RECENT_THREAD_LIMIT);
  const selectedThread = aiThreads.find((room) => room.id === selectedRoomId);
  if (selectedThread && !recentThreads.includes(selectedThread)) {
    recentThreads.push(selectedThread);
  }

  const roomRow = (room: MessagingRoomDto, icon: ReactNode) => {
    const unread = roomUnread(room);
    const muted = room.notificationPreference.level === "nothing";
    return (
      <ChatNavItem
        actions={renderRoomMenu(room)}
        active={room.id === selectedRoomId}
        // Channels: bold only, a number for @mentions. DMs: their unread count.
        count={roomBadgeCount(room) || undefined}
        countTone={roomBadgeCount(room) ? "strong" : "default"}
        icon={icon}
        key={room.id}
        label={
          <span className="flex min-w-0 items-center gap-1">
            <span className="truncate">{room.displayName}</span>
            {muted ? <BellOff aria-hidden="true" className="size-3 shrink-0 opacity-70" /> : null}
          </span>
        }
        muted={muted}
        onClick={() => onSelectRoom(room.id)}
        unread={unread > 0 || room.priority.markedUnread}
      />
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {header}
      <nav className="min-h-0 flex-1 overflow-y-auto pb-4 pt-1">
        {override ?? (
          <>
            <ChatNavSection
              actions={
                <ChatNavIconButton disabled={aiPending} label={copy.newThread} onClick={onNewThread}>
                  <Plus aria-hidden="true" />
                </ChatNavIconButton>
              }
              onOpenChange={(open) => setSection("ai", open)}
              open={sections.ai}
              title={copy.aiSection}
            >
              {recentThreads.length ? (
                recentThreads.map((room) => {
                  const title = room.displayName || copy.untitledThread;
                  return (
                    <ChatNavItem
                      actions={
                        <DropdownMenu.Simple
                          trigger={
                            <ChatNavIconButton label={copy.threadActions}>
                              <MoreHorizontal aria-hidden="true" />
                            </ChatNavIconButton>
                          }
                        >
                          <DropdownMenu.Popup align="start" width="sm">
                            <DropdownMenu.Items>
                              <DropdownMenu.Item
                                icon={<Pencil className="size-4" />}
                                onClick={() => setRenamingId(room.id)}
                              >
                                {copy.renameThread}
                              </DropdownMenu.Item>
                              <DropdownMenu.Item
                                disabled={aiThreads.length <= 1}
                                icon={<Archive className="size-4" />}
                                onClick={() => onArchiveThread(room)}
                              >
                                {copy.archiveThread}
                              </DropdownMenu.Item>
                            </DropdownMenu.Items>
                          </DropdownMenu.Popup>
                        </DropdownMenu.Simple>
                      }
                      active={room.id === selectedRoomId}
                      count={roomUnread(room)}
                      editor={
                        renamingId === room.id ? (
                          <RenameField
                            initial={title}
                            label={copy.renameThreadLabel}
                            onCancel={() => setRenamingId(null)}
                            onSubmit={(value) => {
                              setRenamingId(null);
                              onRenameThread(room, value);
                            }}
                          />
                        ) : undefined
                      }
                      icon={<BrandIcon className="text-primary" icon="mark" size="sm" />}
                      key={room.id}
                      label={title}
                      onClick={() => onSelectRoom(room.id)}
                      title={title}
                      unread={roomUnread(room) > 0}
                    />
                  );
                })
              ) : (
                <ChatNavEmpty>{copy.aiThreadsEmpty}</ChatNavEmpty>
              )}
              <ChatNavItem
                icon={<History aria-hidden="true" />}
                label={<span className="text-muted-foreground">{copy.allThreads}</span>}
                onClick={onOpenAllThreads}
              />
            </ChatNavSection>

            <ChatNavSection
              actions={
                <DropdownMenu.Simple
                  trigger={
                    <ChatNavIconButton label={copy.newChannel}>
                      <Plus aria-hidden="true" />
                    </ChatNavIconButton>
                  }
                >
                  <DropdownMenu.Popup align="start" width="sm">
                    <DropdownMenu.Items>
                      <DropdownMenu.Item icon={<Hash className="size-4" />} onClick={onNewChannel}>
                        {copy.newChannel}
                      </DropdownMenu.Item>
                      <DropdownMenu.Item icon={<Users className="size-4" />} onClick={onBrowseChannels}>
                        {copy.browseChannels}
                      </DropdownMenu.Item>
                    </DropdownMenu.Items>
                  </DropdownMenu.Popup>
                </DropdownMenu.Simple>
              }
              collapsedBadge={collapsedUnread(channels)}
              onOpenChange={(open) => setSection("channels", open)}
              open={sections.channels}
              title={copy.channels}
            >
              {channels.length ? (
                channels.map((room) =>
                  roomRow(
                    room,
                    room.kind === "channel" ? (
                      <Hash aria-hidden="true" />
                    ) : (
                      <Lock aria-hidden="true" />
                    ),
                  ),
                )
              ) : (
                <ChatNavEmpty>{copy.channelsEmpty}</ChatNavEmpty>
              )}
            </ChatNavSection>

            <ChatNavSection
              actions={
                <ChatNavIconButton label={copy.newDirect} onClick={onNewDirect}>
                  <Plus aria-hidden="true" />
                </ChatNavIconButton>
              }
              collapsedBadge={collapsedUnread(directs)}
              onOpenChange={(open) => setSection("directs", open)}
              open={sections.directs}
              title={copy.directMessages}
            >
              {directs.length ? (
                directs.map((room) => {
                  const single = room.peerUserIds.length <= 1 && room.peerUsernames.length <= 1;
                  const peerId = room.peerUserIds[0];
                  return roomRow(
                    room,
                    single ? (
                      <ChatNavAvatar
                        name={room.displayName}
                        presence={room.presence ?? "offline"}
                        presenceLabel={presenceLabel(room.presence ?? "offline")}
                        src={
                          peerId && room.peerHasAvatar
                            ? `/api/profile/avatar/messaging/${encodeURIComponent(peerId)}`
                            : undefined
                        }
                      />
                    ) : (
                      <Users aria-hidden="true" />
                    ),
                  );
                })
              ) : (
                <ChatNavEmpty>{copy.directsEmpty}</ChatNavEmpty>
              )}
            </ChatNavSection>

            <AgentsAppsSection
              activeId={selectedRoomId}
              entries={appEntries}
              labels={{ empty: copy.agentsAppsEmpty, title: copy.agentsApps }}
              onOpenChange={(open) => setSection("apps", open)}
              open={sections.apps}
            />
          </>
        )}
      </nav>
    </div>
  );
}

function collapsedUnread(rooms: readonly MessagingRoomDto[]) {
  const total = rooms.reduce((sum, room) => sum + roomUnread(room), 0);
  if (!total) return null;
  return (
    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground tabular-nums">
      {total > 99 ? "99+" : total}
    </span>
  );
}
