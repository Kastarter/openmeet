"use client";

import { Button, DropdownMenu, cn } from "@openmeet/ui";
import {
  Bell,
  BellOff,
  Heart,
  ListPlus,
  Mail,
  MailOpen,
  MoreVertical,
  Pin,
  Trash2,
} from "lucide-react";
import type {
  MessagingConversationListDto,
  MessagingRoomPriorityDto,
} from "@/lib/messaging/contracts";

export interface RoomPriorityLabels {
  addToFavorites: string;
  addToList: string;
  clearConversation: string;
  conversationActions: string;
  deleteChat: string;
  leaveChannel: string;
  leaveGroup: string;
  markRead: string;
  markUnread: string;
  noConversationLists: string;
  pinConversation: string;
  removeFromFavorites: string;
  removeFromList: string;
  unpinConversation: string;
}

/**
 * Connect's mute submenu offers four durations. Rocket.Chat has no expiry
 * field, so meet writes `level: "nothing"` and remembers the deadline locally —
 * the labels and the `hours` payload stay owned by the workspace.
 */
export interface RoomMuteDurationOption {
  hours: number | null;
  id: string;
  label: string;
}

interface RoomPriorityControlsProps {
  active: boolean;
  conversationLists: MessagingConversationListDto[];
  destructivePending: boolean;
  isArabic: boolean;
  labels: RoomPriorityLabels;
  muteDurations: readonly RoomMuteDurationOption[];
  muteMenuLabel: string;
  muted: boolean;
  mutePending: boolean;
  onChange: (input: Partial<MessagingRoomPriorityDto>) => void;
  onClearConversation: () => void;
  onListMembershipChange: (listId: string, included: boolean) => void;
  onMuteFor: (hours: number | null) => void;
  onRemoveConversation: () => void;
  onUnmute: () => void;
  pending: boolean;
  priority: MessagingRoomPriorityDto;
  roomId: string;
  roomKind: "channel" | "direct" | "private";
  unmuteLabel: string;
  /** Sidebar rows: an inline 24px trigger instead of the floating corner one. */
  compact?: boolean;
}

export function RoomPriorityControls({
  active,
  conversationLists,
  destructivePending,
  isArabic,
  labels,
  muteDurations,
  muteMenuLabel,
  muted,
  mutePending,
  onChange,
  onClearConversation,
  onListMembershipChange,
  onMuteFor,
  onRemoveConversation,
  onUnmute,
  pending,
  priority,
  roomId,
  roomKind,
  unmuteLabel,
  compact = false,
}: RoomPriorityControlsProps) {
  const pinLabel = priority.pinned ? labels.unpinConversation : labels.pinConversation;
  const favoriteLabel = priority.favorited
    ? labels.removeFromFavorites
    : labels.addToFavorites;
  // Meet has one real removal seam per room kind: leave the channel/group, or
  // hide the direct chat. Connect's Archive/Close/Delete triplet all resolve to
  // the same mock removal, so the honest mapping is a single item.
  const removeConversationLabel =
    roomKind === "direct"
      ? labels.deleteChat
      : roomKind === "private"
        ? labels.leaveGroup
        : labels.leaveChannel;
  const unreadLabel = priority.markedUnread ? labels.markRead : labels.markUnread;
  const submenuTriggerClassName =
    "mx-1.5 rounded-md px-2.5 py-2 text-left font-semibold text-secondary-foreground";

  return (
    <div className={compact ? "flex" : "portal-connect-chat-row-menu absolute bottom-2 end-2"}>
      <DropdownMenu.Simple
        trigger={
          <Button
            appearance="ghost"
            aria-label={labels.conversationActions}
            className={cn(
              compact
                ? "size-6 p-0 shadow-none"
                : "size-7 p-0 opacity-0 shadow-none hover:bg-transparent group-hover:opacity-100 group-focus-within:opacity-100",
              !compact && active && "opacity-100",
            )}
            disabled={pending}
            size="icon-sm"
            variant="secondary"
          >
            <MoreVertical className="size-4" />
          </Button>
        }
      >
        <DropdownMenu.Popup
          align="start"
          dir={isArabic ? "rtl" : "ltr"}
          side={isArabic ? "left" : "right"}
          width="md"
        >
          <DropdownMenu.Items>
            {muted ? (
              <DropdownMenu.Item
                disabled={mutePending}
                icon={<Bell />}
                onClick={onUnmute}
              >
                {unmuteLabel}
              </DropdownMenu.Item>
            ) : (
              <DropdownMenu.Sub>
                <DropdownMenu.SubTrigger className={submenuTriggerClassName}>
                  <span className="flex items-center gap-2">
                    <BellOff className="size-4" />
                    {muteMenuLabel}
                  </span>
                </DropdownMenu.SubTrigger>
                <DropdownMenu.SubPopup width="sm">
                  <DropdownMenu.Items>
                    {muteDurations.map((duration) => (
                      <DropdownMenu.Item
                        disabled={mutePending}
                        key={duration.id}
                        onClick={() => onMuteFor(duration.hours)}
                      >
                        {duration.label}
                      </DropdownMenu.Item>
                    ))}
                  </DropdownMenu.Items>
                </DropdownMenu.SubPopup>
              </DropdownMenu.Sub>
            )}
            <DropdownMenu.Item
              disabled={pending}
              icon={<Pin />}
              onClick={() => onChange({ pinned: !priority.pinned })}
            >
              {pinLabel}
            </DropdownMenu.Item>
            {!active || priority.markedUnread ? (
              <DropdownMenu.Item
                disabled={pending}
                icon={priority.markedUnread ? <MailOpen /> : <Mail />}
                onClick={() => onChange({ markedUnread: !priority.markedUnread })}
              >
                {unreadLabel}
              </DropdownMenu.Item>
            ) : null}
            <DropdownMenu.Item
              disabled={pending}
              icon={<Heart />}
              onClick={() => onChange({ favorited: !priority.favorited })}
            >
              {favoriteLabel}
            </DropdownMenu.Item>
            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger className={submenuTriggerClassName}>
                <span className="flex items-center gap-2">
                  <ListPlus className="size-4" />
                  {labels.addToList}
                </span>
              </DropdownMenu.SubTrigger>
              <DropdownMenu.SubPopup width="sm">
                <DropdownMenu.Items>
                  {conversationLists.length ? (
                    conversationLists.map((list) => {
                      const included = list.roomIds.includes(roomId);
                      return (
                        <DropdownMenu.CheckboxItem
                          checked={included}
                          closeOnClick={false}
                          disabled={pending || destructivePending}
                          key={list.id}
                          onClick={() => onListMembershipChange(list.id, !included)}
                        >
                          <span dir="auto">{list.name}</span>
                        </DropdownMenu.CheckboxItem>
                      );
                    })
                  ) : (
                    <DropdownMenu.Label>
                      {labels.noConversationLists}
                    </DropdownMenu.Label>
                  )}
                </DropdownMenu.Items>
              </DropdownMenu.SubPopup>
            </DropdownMenu.Sub>
            <DropdownMenu.Separator />
            <DropdownMenu.Item
              disabled={pending || destructivePending}
              icon={<Trash2 />}
              onClick={onClearConversation}
            >
              {labels.clearConversation}
            </DropdownMenu.Item>
            <DropdownMenu.Item
              destructive
              disabled={pending || destructivePending}
              icon={<Trash2 />}
              onClick={onRemoveConversation}
            >
              {removeConversationLabel}
            </DropdownMenu.Item>
          </DropdownMenu.Items>
        </DropdownMenu.Popup>
      </DropdownMenu.Simple>
    </div>
  );
}
