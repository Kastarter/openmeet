"use client";

import { DropdownMenu } from "@openmeet/ui";
import { History, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo } from "react";

import type { MessagingRoomDto } from "@/lib/messaging/contracts";

/**
 * Every OpenMeet AI chat is its own thread, so without a way back the list only
 * ever grows. This is that way back: one control on the conversation header
 * that lists the user's threads newest-first and can rename, archive, or start
 * a new one. It owns no thread state of its own — it renders the same
 * `MessagingRoomDto` rows the sidebar renders, so a rename or archive applied
 * anywhere is reflected here without a second fetch that could disagree.
 */

export interface AiChatHistoryLabels {
  /** Menu entry that archives a listed thread. */
  archive: string;
  /** Explains why archiving is refused for the final remaining thread. */
  archiveDisabled: string;
  /** Shown when the user somehow holds no AI threads. */
  empty: string;
  /** Trigger label and section heading. */
  history: string;
  /** Menu entry that starts another thread. */
  newChat: string;
  /** Stands in for the activity time of a thread nobody has written in. */
  noMessages: string;
  /** Menu entry that renames a listed thread. */
  rename: string;
}

interface AiChatHistoryProps {
  isArabic: boolean;
  labels: AiChatHistoryLabels;
  onArchive: (room: MessagingRoomDto) => void;
  onNewChat: () => void;
  onRename: (room: MessagingRoomDto) => void;
  onSelect: (roomId: string) => void;
  pending: boolean;
  rooms: MessagingRoomDto[];
  selectedRoomId: string | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * A thread that has never been written in has no `lastMessageAt`, so ordering
 * falls back to when it was created rather than sinking it below threads the
 * user genuinely stopped using.
 */
function activityInstant(room: MessagingRoomDto) {
  return (
    room.aiConversation?.lastMessageAt ??
    room.lastMessageAt ??
    room.aiConversation?.createdAt ??
    null
  );
}

function formatActivity(
  value: string | null,
  locale: string | undefined,
  noMessages: string,
) {
  if (!value) return noMessages;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return noMessages;
  const elapsed = Date.now() - date.getTime();
  if (elapsed < DAY_MS) {
    return new Intl.DateTimeFormat(locale, {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  }
  if (elapsed < 7 * DAY_MS) {
    return new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date);
  }
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function AiChatHistory({
  isArabic,
  labels,
  onArchive,
  onNewChat,
  onRename,
  onSelect,
  pending,
  rooms,
  selectedRoomId,
}: AiChatHistoryProps) {
  const locale = isArabic ? "ar" : undefined;
  const ordered = useMemo(
    () =>
      [...rooms].sort((left, right) =>
        (activityInstant(right) ?? "").localeCompare(activityInstant(left) ?? ""),
      ),
    [rooms],
  );
  // The workspace refuses to archive the last remaining chat; the menu has to
  // agree with that guard rather than offer an action that will be rejected.
  const canArchive = ordered.length > 1;

  return (
    <DropdownMenu.Simple
      trigger={
        <button
          aria-label={labels.history}
          className="portal-messaging-icon-action"
          title={labels.history}
          type="button"
        >
          <History aria-hidden="true" size={16} />
        </button>
      }
    >
      <DropdownMenu.Popup align="end" side="bottom" width="lg">
        <DropdownMenu.Items>
          <DropdownMenu.Item
            disabled={pending}
            icon={<Plus aria-hidden="true" size={15} />}
            onClick={onNewChat}
          >
            {labels.newChat}
          </DropdownMenu.Item>
          <DropdownMenu.Separator />
          {/* Base UI requires Label to live inside a Group — rendering it as a
              bare sibling throws "MenuGroupContext is missing" and takes the
              whole chat page down when History opens. */}
          <DropdownMenu.Group>
          <DropdownMenu.Label>{labels.history}</DropdownMenu.Label>
          {ordered.length ? (
            ordered.map((room) => (
              <DropdownMenu.Item
                key={room.id}
                onClick={() => onSelect(room.id)}
              >
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  <span className="flex min-w-0 flex-1 flex-col text-start">
                    <span
                      className={
                        room.id === selectedRoomId
                          ? "truncate font-medium"
                          : "truncate"
                      }
                      dir="auto"
                    >
                      {room.displayName}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {formatActivity(
                        activityInstant(room),
                        locale,
                        labels.noMessages,
                      )}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1">
                    <button
                      aria-label={labels.rename}
                      className="rounded-md p-1.5 hover:bg-accent"
                      disabled={pending}
                      onClick={(event) => {
                        // The row itself switches threads, so the per-row
                        // actions must not also be read as a selection.
                        event.stopPropagation();
                        event.preventDefault();
                        onRename(room);
                      }}
                      title={labels.rename}
                      type="button"
                    >
                      <Pencil aria-hidden="true" size={14} />
                    </button>
                    <button
                      aria-label={labels.archive}
                      className="rounded-md p-1.5 hover:bg-accent disabled:opacity-50"
                      disabled={pending || !canArchive}
                      onClick={(event) => {
                        event.stopPropagation();
                        event.preventDefault();
                        onArchive(room);
                      }}
                      title={canArchive ? labels.archive : labels.archiveDisabled}
                      type="button"
                    >
                      <Trash2 aria-hidden="true" size={14} />
                    </button>
                  </span>
                </span>
              </DropdownMenu.Item>
            ))
          ) : (
            <DropdownMenu.Item disabled>{labels.empty}</DropdownMenu.Item>
          )}
          </DropdownMenu.Group>
        </DropdownMenu.Items>
      </DropdownMenu.Popup>
    </DropdownMenu.Simple>
  );
}
