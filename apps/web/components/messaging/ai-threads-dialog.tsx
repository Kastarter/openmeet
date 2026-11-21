"use client";

import { Button, ChatNavIconButton, Dialog, EmptyState, Input, cn } from "@openmeet/ui";
import { Archive, Check, MessageSquarePlus, Pencil, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import { aiThreadActivity } from "@/components/messaging/chat-sidebar";
import type { MessagingRoomDto } from "@/lib/messaging/contracts";

export interface AiThreadsDialogCopy {
  archive: string;
  cancel: string;
  empty: string;
  newThread: string;
  noMatches: string;
  noMessages: string;
  rename: string;
  renameLabel: string;
  save: string;
  search: string;
  title: string;
  untitled: string;
}

export const AI_THREADS_COPY_EN: AiThreadsDialogCopy = {
  archive: "Archive",
  cancel: "Cancel",
  empty: "No threads yet. Start one to ask OpenMeet AI anything.",
  newThread: "New thread",
  noMatches: "No threads match your search.",
  noMessages: "No messages yet",
  rename: "Rename",
  renameLabel: "Thread name",
  save: "Save",
  search: "Search threads",
  title: "OpenMeet AI threads",
  untitled: "New thread",
};

export const AI_THREADS_COPY_AR: AiThreadsDialogCopy = {
  archive: "أرشفة",
  cancel: "إلغاء",
  empty: "لا توجد محادثات بعد. ابدأ واحدة لتسأل OpenMeet AI عن أي شيء.",
  newThread: "محادثة جديدة",
  noMatches: "لا توجد محادثات مطابقة.",
  noMessages: "لا توجد رسائل بعد",
  rename: "إعادة التسمية",
  renameLabel: "اسم المحادثة",
  save: "حفظ",
  search: "ابحث في المحادثات",
  title: "محادثات OpenMeet AI",
  untitled: "محادثة جديدة",
};

/** One-line preview without Markdown punctuation. */
function plainPreview(text: string) {
  return text
    .replace(/```[\s\S]*?```/gu, " ")
    .replace(/[*_`#>~|]+/gu, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/gu, "$1")
    .replace(/\s+/gu, " ")
    .trim();
}

function groupLabel(value: string, locale: string, now: Date) {
  if (!value) return "";
  const date = new Date(value);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const day = 24 * 60 * 60 * 1000;
  const time = date.getTime();
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
  if (time >= startOfToday) return capitalize(relative.format(0, "day"));
  if (time >= startOfToday - day) return capitalize(relative.format(-1, "day"));
  if (time >= startOfToday - 7 * day) {
    return new Intl.DateTimeFormat(locale, { weekday: "long" }).format(date);
  }
  return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(date);
}

export function AiThreadsDialog({
  copy,
  isArabic,
  onArchive,
  onNewThread,
  onOpenChange,
  onRename,
  onSelect,
  open,
  pending,
  selectedRoomId,
  threads,
}: {
  copy: AiThreadsDialogCopy;
  isArabic: boolean;
  onArchive: (room: MessagingRoomDto) => void;
  onNewThread: () => void;
  onOpenChange: (open: boolean) => void;
  onRename: (room: MessagingRoomDto, title: string) => void;
  onSelect: (roomId: string) => void;
  open: boolean;
  pending: boolean;
  selectedRoomId: string | null;
  threads: readonly MessagingRoomDto[];
}) {
  const locale = isArabic ? "ar" : "en";
  const [query, setQuery] = useState("");
  const [renaming, setRenaming] = useState<{ id: string; value: string } | null>(null);

  const groups = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase(locale);
    const now = new Date();
    const matches = threads.filter((room) => {
      if (!needle) return true;
      return [room.displayName, room.lastMessageText ?? ""].some((value) =>
        value.toLocaleLowerCase(locale).includes(needle),
      );
    });
    const byLabel = new Map<string, MessagingRoomDto[]>();
    for (const room of matches) {
      const label = groupLabel(aiThreadActivity(room), locale, now) || copy.noMessages;
      byLabel.set(label, [...(byLabel.get(label) ?? []), room]);
    }
    return [...byLabel.entries()];
  }, [copy.noMessages, locale, query, threads]);

  const [coarsePointer] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches,
  );

  const timeFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }),
    [locale],
  );

  const saveRename = (room: MessagingRoomDto) => {
    const title = renaming?.value.trim();
    setRenaming(null);
    if (title && title !== room.displayName) onRename(room, title);
  };

  return (
    <Dialog onOpenChange={(next) => onOpenChange(next)} open={open}>
      {/* On touch screens a focused search field opens the keyboard over the list. */}
      <Dialog.Popup initialFocus={!coarsePointer} layout="sectioned" size="lg">
        <Dialog.Header className="flex-col gap-3 px-5 pb-3 pt-5">
          <Dialog.Title>{copy.title}</Dialog.Title>
          <div className="flex w-full items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                aria-label={copy.search}
                className="ps-8"
                onChange={(event) => setQuery(event.target.value)}
                placeholder={copy.search}
                type="search"
                value={query}
              />
            </div>
            <Button
              disabled={pending}
              onClick={() => {
                onOpenChange(false);
                onNewThread();
              }}
              size="default"
              startIcon={<MessageSquarePlus className="size-4" />}
              variant="secondary"
              appearance="outline"
            >
              {copy.newThread}
            </Button>
          </div>
        </Dialog.Header>
        <Dialog.Body className="px-2 pb-3">
          {!threads.length ? (
            <EmptyState description={copy.empty} title={copy.title} />
          ) : !groups.length ? (
            <p className="px-3 py-6 text-center text-[13px] text-muted-foreground">{copy.noMatches}</p>
          ) : (
            groups.map(([label, rooms]) => (
              <section className="pb-2" key={label}>
                <h3 className="px-3 pb-1 pt-2 text-[12px] font-semibold text-muted-foreground">{label}</h3>
                <ul>
                  {rooms.map((room) => {
                    const activity = aiThreadActivity(room);
                    const editing = renaming?.id === room.id;
                    return (
                      <li
                        className={cn(
                          "group/thread flex min-h-11 items-center gap-2 rounded-lg px-1 transition-colors hover:bg-accent",
                          room.id === selectedRoomId && "bg-accent",
                        )}
                        key={room.id}
                      >
                        {editing ? (
                          <form
                            className="flex min-w-0 flex-1 items-center gap-1 px-2"
                            onSubmit={(event) => {
                              event.preventDefault();
                              saveRename(room);
                            }}
                          >
                            <Input
                              aria-label={copy.renameLabel}
                              autoFocus
                              dir="auto"
                              maxLength={120}
                              onChange={(event) =>
                                setRenaming({ id: room.id, value: event.target.value })
                              }
                              onKeyDown={(event) => {
                                if (event.key === "Escape") {
                                  event.preventDefault();
                                  event.stopPropagation();
                                  setRenaming(null);
                                }
                              }}
                              value={renaming.value}
                            />
                            <ChatNavIconButton className="size-8" label={copy.save} type="submit">
                              <Check aria-hidden="true" />
                            </ChatNavIconButton>
                            <ChatNavIconButton className="size-8" label={copy.cancel} onClick={() => setRenaming(null)}>
                              <X aria-hidden="true" />
                            </ChatNavIconButton>
                          </form>
                        ) : (
                          <>
                            <button
                              className="flex min-h-11 min-w-0 flex-1 flex-col justify-center rounded-md px-2 py-1.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              onClick={() => {
                                onOpenChange(false);
                                onSelect(room.id);
                              }}
                              type="button"
                            >
                              <span className="flex w-full items-baseline gap-2">
                                <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-foreground" dir="auto">
                                  {room.displayName || copy.untitled}
                                </span>
                                {activity ? (
                                  <time className="shrink-0 text-[12px] text-muted-foreground tabular-nums" dateTime={activity}>
                                    {timeFormatter.format(new Date(activity))}
                                  </time>
                                ) : null}
                              </span>
                              {room.lastMessageText ? (
                                <span className="block w-full truncate text-[12px] text-muted-foreground" dir="auto">
                                  {plainPreview(room.lastMessageText)}
                                </span>
                              ) : null}
                            </button>
                            <div className="flex shrink-0 items-center gap-0.5 pe-1 sm:opacity-0 sm:group-hover/thread:opacity-100 sm:group-focus-within/thread:opacity-100">
                              <ChatNavIconButton
                                className="size-8"
                                label={copy.rename}
                                onClick={() => setRenaming({ id: room.id, value: room.displayName })}
                              >
                                <Pencil aria-hidden="true" />
                              </ChatNavIconButton>
                              <ChatNavIconButton
                                className="size-8"
                                disabled={pending || threads.length <= 1}
                                label={copy.archive}
                                onClick={() => onArchive(room)}
                              >
                                <Archive aria-hidden="true" />
                              </ChatNavIconButton>
                            </div>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}
        </Dialog.Body>
      </Dialog.Popup>
    </Dialog>
  );
}
