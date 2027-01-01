"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { Avatar, Badge, BrandIcon, Card, Separator, Skeleton } from "@openmeet/ui";
import { Hash, Lock } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { roomBadgeCount } from "@/lib/messaging/unread-badge";

export interface RecentChat {
  id: string;
  name: string;
  avatarSrc?: string;
  kind?: string;
  preview: string;
  time: string;
  unread?: number;
}

type MessagingRoomResponse = {
  data?: {
    rooms?: Array<{
      displayName?: string;
      id?: string;
      lastMessageAt?: string | null;
      kind?: string;
      lastMessageText?: string | null;
      mentions?: number;
      name?: string;
      unread?: number;
    }>;
  };
};

function formatChatTime(value: string | null | undefined) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();

  return new Intl.DateTimeFormat("en", isToday
    ? { hour: "numeric", minute: "2-digit" }
    : { month: "short", day: "numeric" },
  ).format(date);
}

export function RecentChatsCard() {
  // null until the first load, so the empty message never flashes first.
  const [chats, setChats] = useState<RecentChat[] | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRecentChats() {
      try {
        const response = await workspaceFetch("/api/messaging/rooms", {
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        if (!response.ok) {
          setChats([]);
          return;
        }

        const payload = (await response.json()) as MessagingRoomResponse;
        const rooms = Array.isArray(payload.data?.rooms) ? payload.data.rooms : [];
        setChats(
          rooms.slice(0, 4).flatMap((room) => {
            if (!room.id) return [];
            return [{
              id: room.id,
              kind: room.kind,
              name: room.displayName || room.name || "Conversation",
              preview: room.lastMessageText || "No messages yet",
              time: formatChatTime(room.lastMessageAt),
              // Channels: a number only for @mentions; DMs: their unread count.
              unread: roomBadgeCount(room) || undefined,
            }];
          }),
        );
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setChats([]);
        }
      }
    }

    void loadRecentChats();
    return () => controller.abort();
  }, []);

  return (
    <Card padding="none" className="gap-0 rounded-xl border-border-subtle">
      <Card.Content padding="none">
        {chats === null ? (
          <div aria-busy="true" aria-label="Loading recent chats">
            {[0, 1, 2].map((row) => (
              <div className="flex items-center gap-3 px-5 py-3" key={row}>
                <Skeleton className="size-8 shrink-0 rounded-md" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3.5 w-56 max-w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : chats.length > 0 ? chats.map((chat, index) => (
          <div key={chat.id}>
            {index > 0 && <Separator />}
            <Link
              href={`/chat?room=${encodeURIComponent(chat.id)}`}
              className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-accent"
            >
              {chat.kind && chat.kind !== "direct" ? (
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-md bg-surface-2 text-secondary-foreground"
                >
                  {chat.kind === "ai" ? (
                    <BrandIcon className="text-primary" icon="mark" size="sm" />
                  ) : chat.kind === "private" || chat.kind === "group" ? (
                    <Lock className="size-4" />
                  ) : (
                    <Hash className="size-4" />
                  )}
                </span>
              ) : (
                <Avatar size="sm" src={chat.avatarSrc} alt={chat.name} fallback={chat.name} className="shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-foreground">{chat.name}</p>
                  <span className="shrink-0 text-xs text-muted-foreground">{chat.time}</span>
                </div>
                <p className="mt-0.5 truncate text-sm text-secondary-foreground">{chat.preview}</p>
              </div>
              {chat.unread ? (
                <Badge variant="solid" color="primary" size="sm" shape="round" className="shrink-0">
                  {chat.unread}
                </Badge>
              ) : null}
            </Link>
          </div>
        )) : (
          <div className="px-5 py-6 text-sm text-secondary-foreground">
            No recent chats yet. Start a conversation from Chat when you&apos;re ready.
          </div>
        )}
      </Card.Content>
    </Card>
  );
}
