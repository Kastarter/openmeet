"use client";

import { Button, DropdownMenu, FileTypeIcon, cn } from "@openmeet/ui";
import { Download, Maximize2, MessageSquare, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { memo, useState, type PointerEvent as ReactPointerEvent } from "react";

import { fileExtension } from "@/lib/spaces/shared";
import type { SpaceItemDto } from "@/lib/spaces/types";

import type { SpaceApiTarget } from "./api";
import type { PresenceUser } from "./collab";
import { PresenceStack } from "./presence";
import type { CardLayout } from "./space-canvas";
import { CardThumbnail } from "./thumbnails";

export type CardMenuAction = "open" | "rename" | "download" | "remove";

export function itemExtension(item: SpaceItemDto) {
  if (item.kind === "doc") return "docx";
  if (item.kind === "sheet") return "xlsx";
  return fileExtension(item.attachment?.filename);
}

export function itemKindLabel(item: SpaceItemDto) {
  if (item.kind === "doc") return "Doc";
  if (item.kind === "sheet") return "Sheet";
  return fileExtension(item.attachment?.filename).toUpperCase() || "File";
}

const HEADER_HEIGHT = 40;

export const SpaceCard = memo(function SpaceCard({
  canEdit,
  commentCount,
  item,
  layout,
  onGestureStart,
  onMenu,
  onOpen,
  openers,
  selected,
  target,
  visible,
  zoomedOut,
}: {
  canEdit: boolean;
  commentCount: number;
  item: SpaceItemDto;
  layout: CardLayout;
  onGestureStart: (id: string, event: ReactPointerEvent, kind: "move" | "resize") => void;
  onMenu: (id: string, action: CardMenuAction) => void;
  onOpen: (id: string) => void;
  openers?: PresenceUser[];
  selected: boolean;
  target: SpaceApiTarget;
  visible: boolean;
  zoomedOut: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const leadColor = openers?.[0]?.color;

  return (
    <div
      aria-label={`${itemKindLabel(item)}: ${item.title}`}
      className={cn(
        "group absolute flex flex-col overflow-hidden rounded-xl border bg-dialog text-start shadow-[0_1px_2px_var(--shadow-ink-soft),0_4px_16px_var(--shadow-ink-faint)] transition-shadow",
        selected ? "border-primary ring-2 ring-primary/40" : "border-border hover:border-border-prominent hover:shadow-[0_2px_4px_var(--shadow-ink-soft),0_8px_24px_var(--shadow-ink)]",
        canEdit ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
      )}
      data-item-id={item.id}
      data-space-card=""
      data-testid="space-card"
      onDoubleClick={(event) => {
        if ((event.target as HTMLElement).closest("button, [role='menuitem']")) return;
        onOpen(item.id);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" && event.target === event.currentTarget) onOpen(item.id);
      }}
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest("button, [role='menuitem'], [data-resize-handle]")) return;
        onGestureStart(item.id, event, "move");
      }}
      role="group"
      style={{
        height: layout.h,
        left: layout.x,
        outline: leadColor && !selected ? `2px solid ${leadColor}` : undefined,
        outlineOffset: 2,
        top: layout.y,
        width: layout.w,
        zIndex: layout.z,
      }}
      tabIndex={0}
    >
      <div
        className="flex shrink-0 items-center gap-2 border-b border-border-subtle px-3"
        style={{ height: HEADER_HEIGHT }}
      >
        <FileTypeIcon extension={itemExtension(item)} size="xs" variant="accent" />
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground" title={item.title}>
          {item.title}
        </span>
        {commentCount ? (
          <span
            aria-label={`${commentCount} open ${commentCount === 1 ? "comment" : "comments"}`}
            className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-soft-primary px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-soft-primary-foreground"
            data-testid="space-card-comments"
          >
            <MessageSquare className="size-3" />
            {commentCount}
          </span>
        ) : null}
        {openers?.length ? <PresenceStack size="xs" users={openers} /> : null}
        <div
          className={cn(
            "flex items-center gap-0.5 transition-opacity",
            selected || menuOpen ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 pointer-coarse:opacity-100",
          )}
        >
          <Button
            appearance="ghost"
            aria-label={`Open ${item.title}`}
            className="size-7"
            data-testid="space-card-open"
            iconOnly
            onClick={() => onOpen(item.id)}
            size="icon-xs"
            variant="secondary"
          >
            <Maximize2 className="size-3.5" />
          </Button>
          <DropdownMenu.Simple
            onOpenChange={setMenuOpen}
            open={menuOpen}
            trigger={
              <Button
                appearance="ghost"
                aria-label="Card options"
                className="size-7"
                iconOnly
                size="icon-xs"
                variant="secondary"
              >
                <MoreHorizontal className="size-3.5" />
              </Button>
            }
          >
            <DropdownMenu.Popup align="end" className="min-w-44 bg-dialog">
              <DropdownMenu.Items>
                <DropdownMenu.Item icon={<Maximize2 className="size-4" />} onClick={() => onMenu(item.id, "open")}>
                  Open
                </DropdownMenu.Item>
                {canEdit ? (
                  <DropdownMenu.Item icon={<Pencil className="size-4" />} onClick={() => onMenu(item.id, "rename")}>
                    Rename
                  </DropdownMenu.Item>
                ) : null}
                {item.attachment ? (
                  <DropdownMenu.Item icon={<Download className="size-4" />} onClick={() => onMenu(item.id, "download")}>
                    {item.kind === "file" ? "Download" : "Download original"}
                  </DropdownMenu.Item>
                ) : null}
                {canEdit ? (
                  <DropdownMenu.Item
                    destructive
                    icon={<Trash2 className="size-4" />}
                    onClick={() => onMenu(item.id, "remove")}
                  >
                    Remove from Space
                  </DropdownMenu.Item>
                ) : null}
              </DropdownMenu.Items>
            </DropdownMenu.Popup>
          </DropdownMenu.Simple>
        </div>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden p-3">
        {zoomedOut && !visible ? null : (
          <CardThumbnail item={item} target={target} visible={visible} width={layout.w - 24} />
        )}
      </div>
      {canEdit ? (
        <div
          aria-hidden="true"
          className={cn(
            "absolute bottom-0 right-0 size-5 cursor-nwse-resize touch-none",
            selected ? "opacity-100" : "opacity-0 group-hover:opacity-100",
          )}
          data-resize-handle=""
          onPointerDown={(event) => onGestureStart(item.id, event, "resize")}
        >
          <svg className="absolute bottom-1 right-1 text-muted-foreground" height="10" viewBox="0 0 10 10" width="10">
            <path d="M9 1 1 9M9 5 5 9" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
          </svg>
        </div>
      ) : null}
    </div>
  );
});
