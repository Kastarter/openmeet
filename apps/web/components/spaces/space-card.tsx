"use client";

import { Button, DropdownMenu, FileTypeIcon, cn } from "@openmeet/ui";
import { Download, History, Maximize2, MessageSquare, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { memo, useState, type ReactNode } from "react";

import { fileExtension } from "@/lib/spaces/shared";
import type { SpaceItemDto } from "@/lib/spaces/types";

import type { SpaceApiTarget } from "./api";
import type { PresenceUser } from "./collab";
import type { ExportFormat } from "./export-menu";
import { PresenceStack } from "./presence";
import type { CardLayout } from "./space-canvas";
import { CardThumbnail } from "./thumbnails";

export type CardMenuAction =
  | "open"
  | "rename"
  | "download"
  | "remove"
  | "version"
  | "history"
  | `export:${ExportFormat}`;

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

export const CARD_HEADER_HEIGHT = 36;

const EXPORTS: Record<"doc" | "sheet", Array<{ format: ExportFormat; label: string }>> = {
  doc: [
    { format: "docx", label: "Word (.docx)" },
    { format: "pdf", label: "PDF" },
    { format: "md", label: "Markdown (.md)" },
  ],
  sheet: [
    { format: "xlsx", label: "Excel (.xlsx)" },
    { format: "csv", label: "CSV, this tab" },
  ],
};

/**
 * A file on the canvas: a small title bar (the drag handle once you are
 * inside the card) with one "⋯" menu, and the live file underneath. Double
 * click enters the card so its content takes the pointer: scroll a PDF, edit
 * a doc or a sheet. Escape or a click outside goes back to the canvas.
 */
export const SpaceCard = memo(function SpaceCard({
  body,
  canEdit,
  commentCount,
  entered,
  flash,
  item,
  layout,
  onMenu,
  onRename,
  openers,
  renaming,
  selected,
  target,
  visible,
  zoomedOut,
}: {
  body: ReactNode;
  canEdit: boolean;
  commentCount: number;
  entered: boolean;
  flash: boolean;
  item: SpaceItemDto;
  layout: CardLayout;
  onMenu: (id: string, action: CardMenuAction) => void;
  onRename?: (id: string, title: string | null) => void;
  openers?: PresenceUser[];
  renaming?: boolean;
  selected: boolean;
  target: SpaceApiTarget;
  visible: boolean;
  zoomedOut: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const leadColor = openers?.[0]?.color;
  const exports = item.kind === "file" ? null : EXPORTS[item.kind];

  return (
    <div
      aria-label={`${itemKindLabel(item)}: ${item.title}`}
      className={cn(
        "group absolute flex flex-col overflow-hidden rounded-xl border bg-dialog text-start shadow-[0_1px_2px_var(--shadow-ink-soft),0_4px_16px_var(--shadow-ink-faint)] transition-shadow",
        entered
          ? "border-primary shadow-[0_2px_6px_var(--shadow-ink-soft),0_16px_40px_var(--shadow-ink)] ring-2 ring-primary/30"
          : selected
            ? "border-primary"
            : "border-border hover:border-border-prominent",
        flash && "space-flash",
      )}
      data-entered={entered ? "" : undefined}
      data-item-id={item.id}
      data-space-card=""
      data-testid="space-card"
      role="group"
      style={{
        height: layout.h,
        left: layout.x,
        outline: leadColor && !selected && !entered ? `2px solid ${leadColor}` : undefined,
        outlineOffset: 2,
        top: layout.y,
        width: layout.w,
        zIndex: layout.z,
      }}
      tabIndex={0}
    >
      <div
        className={cn(
          "flex shrink-0 items-center gap-2 border-b border-border-subtle bg-dialog px-2.5",
          canEdit ? "cursor-grab active:cursor-grabbing" : "cursor-default",
        )}
        data-card-titlebar=""
        style={{ height: CARD_HEADER_HEIGHT }}
      >
        <FileTypeIcon extension={itemExtension(item)} size="xs" variant="accent" />
        {renaming ? (
          <input
            aria-label="Name"
            autoFocus
            className="min-w-0 flex-1 rounded-md border border-input bg-background px-1.5 py-0.5 text-[13px] font-medium text-foreground outline-none focus:border-ring"
            data-canvas-editing=""
            defaultValue={item.title}
            maxLength={255}
            onBlur={(event) => {
              const value = event.currentTarget.value.trim();
              onRename?.(item.id, value && value !== item.title ? value : null);
            }}
            onFocus={(event) => event.currentTarget.select()}
            onKeyDown={(event) => {
              event.stopPropagation();
              if (event.key === "Enter") event.currentTarget.blur();
              if (event.key === "Escape") {
                event.currentTarget.value = item.title;
                event.currentTarget.blur();
              }
            }}
          />
        ) : (
          <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground" data-testid="space-card-title" title={item.title}>
            {item.title}
          </span>
        )}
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
        <DropdownMenu.Simple
          onOpenChange={setMenuOpen}
          open={menuOpen}
          trigger={
            <Button
              appearance="ghost"
              aria-label="File options"
              className={cn(
                "size-7 transition-opacity",
                selected || entered || menuOpen ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 pointer-coarse:opacity-100",
              )}
              data-testid="space-card-menu"
              iconOnly
              size="icon-xs"
              variant="secondary"
            >
              <MoreHorizontal className="size-3.5" />
            </Button>
          }
        >
          <DropdownMenu.Popup align="end" className="min-w-52 bg-dialog">
            {exports ? (
              <DropdownMenu.Group>
                <DropdownMenu.Label>Download as</DropdownMenu.Label>
                {exports.map((entry) => (
                  <DropdownMenu.Item
                    data-testid={`space-card-export-${entry.format}`}
                    icon={<Download className="size-4" />}
                    key={entry.format}
                    onClick={() => onMenu(item.id, `export:${entry.format}`)}
                  >
                    {entry.label}
                  </DropdownMenu.Item>
                ))}
                {item.attachment ? (
                  <DropdownMenu.Item icon={<Download className="size-4" />} onClick={() => onMenu(item.id, "download")}>
                    Original file
                  </DropdownMenu.Item>
                ) : null}
              </DropdownMenu.Group>
            ) : null}
            <DropdownMenu.Items>
              {!exports && item.attachment ? (
                <DropdownMenu.Item icon={<Download className="size-4" />} onClick={() => onMenu(item.id, "download")}>
                  Download
                </DropdownMenu.Item>
              ) : null}
              {exports && canEdit ? (
                <DropdownMenu.Item data-testid="space-card-version" icon={<History className="size-4" />} onClick={() => onMenu(item.id, "version")}>
                  Save a version
                </DropdownMenu.Item>
              ) : null}
              {exports ? (
                <DropdownMenu.Item data-testid="space-card-history" icon={<History className="size-4" />} onClick={() => onMenu(item.id, "history")}>
                  Version history
                </DropdownMenu.Item>
              ) : null}
              <DropdownMenu.Item data-testid="space-card-fullscreen" icon={<Maximize2 className="size-4" />} onClick={() => onMenu(item.id, "open")}>
                Open full screen
              </DropdownMenu.Item>
              {canEdit ? (
                <DropdownMenu.Item icon={<Pencil className="size-4" />} onClick={() => onMenu(item.id, "rename")}>
                  Rename
                </DropdownMenu.Item>
              ) : null}
            </DropdownMenu.Items>
            {canEdit ? (
              <>
                <DropdownMenu.Separator />
                <DropdownMenu.Items>
                  <DropdownMenu.Item destructive icon={<Trash2 className="size-4" />} onClick={() => onMenu(item.id, "remove")}>
                    Remove from Space
                  </DropdownMenu.Item>
                </DropdownMenu.Items>
              </>
            ) : null}
          </DropdownMenu.Popup>
        </DropdownMenu.Simple>
      </div>
      <div
        className={cn("relative min-h-0 flex-1 overflow-hidden", !entered && "[&_*]:select-none")}
        data-card-body={item.id}
      >
        {body ?? (
          <div className="size-full p-3">
            {zoomedOut && !visible ? null : <CardThumbnail item={item} target={target} visible={visible} width={layout.w - 24} />}
          </div>
        )}
        {/* Until you enter the card, the canvas owns the pointer over it. */}
        {!entered && body ? (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            data-card-shield=""
            onClick={(event) =>
              window.dispatchEvent(new CustomEvent("space:activate-at", { detail: { clientX: event.clientX, clientY: event.clientY, itemId: item.id } }))
            }
          />
        ) : null}
      </div>
    </div>
  );
});
