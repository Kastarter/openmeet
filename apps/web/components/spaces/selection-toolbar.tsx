"use client";

import { cn } from "@openmeet/ui";
import { Trash2 } from "lucide-react";

import { ELEMENT_COLORS, type ElementColor } from "@/lib/spaces/canvas-elements";

const COLOR_LABELS: Record<ElementColor, string> = {
  blue: "Blue",
  gray: "Gray",
  green: "Green",
  orange: "Orange",
  pink: "Pink",
  purple: "Purple",
  red: "Red",
  yellow: "Yellow",
};

/** Colour and delete for selected shapes, stickies, text and lines, floating above them. */
export function SelectionToolbar({
  onColor,
  onDelete,
  rect,
  value,
}: {
  onColor: (color: ElementColor) => void;
  onDelete: () => void;
  rect: { bottom: number; left: number; right: number; top: number };
  value: ElementColor;
}) {
  const center = (rect.left + rect.right) / 2;
  const above = rect.top > 64;
  return (
    <div
      className="absolute z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-xl border border-border bg-dialog p-1 shadow-lg"
      data-canvas-overlay=""
      data-testid="space-selection-toolbar"
      onPointerDown={(event) => event.stopPropagation()}
      style={{ left: Math.max(170, center), top: above ? rect.top - 52 : rect.bottom + 12 }}
    >
      {ELEMENT_COLORS.map((color) => (
        <button
          aria-label={COLOR_LABELS[color]}
          aria-pressed={value === color}
          className="flex size-8 items-center justify-center rounded-lg hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
          data-testid={`space-color-${color}`}
          key={color}
          onClick={() => onColor(color)}
          type="button"
        >
          <span
            className={cn(
              "space-el space-el-swatch size-5 rounded-full",
              value === color && "ring-2 ring-primary ring-offset-2 ring-offset-dialog",
            )}
            data-color={color}
          />
        </button>
      ))}
      <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />
      <button
        aria-label="Delete"
        className="flex size-8 items-center justify-center rounded-lg text-secondary-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        data-testid="space-selection-delete"
        onClick={onDelete}
        type="button"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}
