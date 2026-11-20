import { cva } from "class-variance-authority";

import type { EventColor } from "./types";

/*
 * Tinted fills per color. The class names matter: the app themes
 * [data-slot="event-block"] by matching these exact tokens.
 */
export const EVENT_FILL: Record<EventColor, string> = {
  brand: "bg-primary/10 text-card-foreground",
  gray: "bg-secondary-foreground/10 text-card-foreground",
  error: "bg-destructive/10 text-card-foreground",
  warning: "bg-warning/10 text-card-foreground",
  success: "bg-success/10 text-card-foreground",
  pink: "bg-pink-500/10 text-card-foreground",
  purple: "bg-purple-500/10 text-card-foreground",
  blue: "bg-blue-500/10 text-card-foreground",
  orange: "bg-orange-500/10 text-card-foreground",
};

export const EVENT_DOT: Record<EventColor, string> = {
  brand: "bg-primary",
  gray: "bg-muted-foreground",
  error: "bg-destructive",
  warning: "bg-warning",
  success: "bg-success",
  pink: "bg-pink-500 dark:bg-pink-400",
  purple: "bg-purple-500 dark:bg-purple-400",
  blue: "bg-blue-500 dark:bg-blue-400",
  orange: "bg-orange-500 dark:bg-orange-400",
};

export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1";

export const eventBlockVariants = cva(
  [
    // Title and time sit in the vertical middle of the block.
    "absolute flex flex-col justify-center overflow-hidden rounded-md px-2 py-1.5 text-start text-xs opacity-80 select-none",
    "transition-[opacity,transform,box-shadow] duration-200 ease-out",
    "hover:-translate-y-px hover:opacity-100 hover:shadow-md active:translate-y-0 active:shadow-sm",
    "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
    FOCUS_RING,
  ],
  {
    variants: { color: EVENT_FILL },
    defaultVariants: { color: "brand" },
  },
);

export const eventPillVariants = cva(
  [
    "relative flex w-full min-w-0 items-center gap-1 rounded-md px-2 py-1 text-start text-xs font-semibold opacity-80",
    "transition-[background-color,opacity,transform] duration-200 ease-out hover:opacity-100 active:scale-[0.98]",
    "motion-reduce:transition-none motion-reduce:active:scale-100",
    // Taller invisible hit area for touch.
    "before:absolute before:inset-x-0 before:top-1/2 before:min-h-11 before:-translate-y-1/2 before:content-['']",
    FOCUS_RING,
  ],
  {
    variants: { color: EVENT_FILL },
    defaultVariants: { color: "brand" },
  },
);
