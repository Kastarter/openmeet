"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cva } from "class-variance-authority";
import { Check, Pencil, Plus, Star, User } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
export type AvatarShape = "circle" | "rounded";
export type AvatarType = "image" | "initials" | "icon";
export type IndicatorType = "online" | "away" | "busy" | "offline" | "success" | "verified" | "upload" | "edit";
export type IndicatorPosition = "top-right" | "bottom-right";
export type RingColor = "primary" | "success" | "warning" | "destructive";
export type SoftColor = "primary" | "indigo" | "purple" | "success" | "warning" | "slate";
export type AvatarGroupVariant = "default" | "pill";

export const avatarVariants = cva("relative flex shrink-0", {
  variants: {
    size: {
      xs: "size-6",
      sm: "size-8",
      md: "size-10",
      lg: "size-12",
      xl: "size-14",
      "2xl": "size-16",
    },
    shape: {
      circle: "rounded-full",
      rounded: "rounded-lg",
    },
  },
  defaultVariants: { size: "sm", shape: "rounded" },
});

// Per-size scales, smallest to largest: xs, sm, md, lg, xl, 2xl.
type Scale = Record<AvatarSize, string>;
const initialsText: Scale = { xs: "text-[10px]", sm: "text-xs", md: "text-sm", lg: "text-base", xl: "text-lg", "2xl": "text-xl" };
const placeholderIcon: Scale = { xs: "size-3", sm: "size-4", md: "size-5", lg: "size-6", xl: "size-7", "2xl": "size-8" };
const statusDot: Scale = { xs: "size-2", sm: "size-2.5", md: "size-3", lg: "size-3.5", xl: "size-4", "2xl": "size-5" };
const badgeBox: Scale = { xs: "size-3.5", sm: "size-4", md: "size-5", lg: "size-6", xl: "size-7", "2xl": "size-8" };
const badgeGlyph: Scale = { xs: "size-2", sm: "size-2.5", md: "size-3", lg: "size-3.5", xl: "size-4", "2xl": "size-5" };
// Avatars inside a group run slightly larger at the small end.
const groupBox: Scale = { xs: "size-7", sm: "size-8", md: "size-9", lg: "size-12", xl: "size-14", "2xl": "size-16" };
const groupOverlap: Scale = {
  xs: "-space-x-2.5",
  sm: "-space-x-3",
  md: "-space-x-3.5",
  lg: "-space-x-5",
  xl: "-space-x-6",
  "2xl": "-space-x-7",
};

const ringClass: Record<RingColor, string> = {
  primary: "ring-2 ring-ring",
  success: "ring-2 ring-success",
  warning: "ring-2 ring-warning",
  destructive: "ring-2 ring-destructive",
};

const softClass: Record<SoftColor, { bg: string; text: string }> = {
  primary: { bg: "bg-primary/10", text: "text-primary" },
  indigo: { bg: "bg-indigo-500/10", text: "text-indigo-500" },
  purple: { bg: "bg-purple-500/10", text: "text-purple-500" },
  success: { bg: "bg-success/10", text: "text-success" },
  warning: { bg: "bg-warning/10", text: "text-warning" },
  slate: { bg: "bg-slate-400/10", text: "text-slate-400" },
};

const groupFill = "bg-[color-mix(in_srgb,var(--background)_97%,var(--foreground)_3%)]";

const statusLabel: Record<IndicatorType, string> = {
  online: "Online",
  away: "Away",
  busy: "Busy",
  offline: "Offline",
  success: "Success",
  verified: "Verified",
  upload: "Upload",
  edit: "Edit",
};

const presenceFill: Partial<Record<IndicatorType, string>> = {
  online: "bg-success",
  away: "bg-warning",
  busy: "bg-destructive",
  offline: "bg-muted-foreground",
};

/** Up to two letters: first letters of the first two words, else the first two characters. */
function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.trim().slice(0, 2).toUpperCase();
}

interface GroupContextValue {
  size: AvatarSize;
}
const GroupContext = React.createContext<GroupContextValue | null>(null);

function Indicator({
  kind,
  position,
  size,
}: {
  kind: IndicatorType;
  position: IndicatorPosition;
  size: AvatarSize;
}) {
  const fill = presenceFill[kind];
  if (fill) {
    return (
      <span
        role="status"
        aria-label={statusLabel[kind]}
        className={cn(
          "absolute end-0 block rounded-full border-2 border-background",
          position === "top-right" ? "top-0" : "bottom-0",
          fill,
          statusDot[size],
        )}
      />
    );
  }

  const where = position === "top-right" ? "-end-1 -top-1" : "-bottom-0.5 -end-0.5";
  const glyph = badgeGlyph[size];
  const parts: Record<string, { box: string; icon: React.ReactNode }> = {
    success: { box: "bg-success", icon: <Check aria-hidden="true" className={cn("stroke-[3] text-white", glyph)} /> },
    verified: { box: "bg-warning", icon: <Star aria-hidden="true" className={cn("fill-current text-white", glyph)} /> },
    upload: { box: "border border-background bg-slate-400", icon: <Plus aria-hidden="true" className={cn("text-white", glyph)} /> },
    edit: { box: "border-2 border-border bg-background", icon: <Pencil aria-hidden="true" className={cn("text-foreground", glyph)} /> },
  };
  const part = parts[kind];
  if (!part) return null;
  return (
    <div
      role="img"
      aria-label={statusLabel[kind]}
      className={cn("absolute flex items-center justify-center rounded-full", where, part.box, badgeBox[size])}
    >
      {part.icon}
    </div>
  );
}

export interface AvatarProps {
  size?: AvatarSize;
  shape?: AvatarShape;
  type?: AvatarType;
  /** true uses the primary ring color. */
  ring?: boolean | RingColor;
  indicator?: IndicatorType;
  indicatorPosition?: IndicatorPosition;
  softColor?: SoftColor;
  src?: string;
  alt?: string;
  /** Name used to build initials when there is no image. */
  fallback?: string;
  icon?: React.ReactNode;
  className?: string;
  ref?: React.Ref<HTMLDivElement>;
}

export function Avatar({
  size: sizeProp = "sm",
  shape: shapeProp = "rounded",
  type,
  ring,
  indicator,
  indicatorPosition = "top-right",
  softColor,
  src,
  alt,
  fallback,
  icon,
  className,
  ref,
}: AvatarProps) {
  const group = React.useContext(GroupContext);
  const size = group?.size ?? sizeProp;
  const shape: AvatarShape = group ? "circle" : shapeProp;
  const rounding = shape === "circle" ? "rounded-full" : "rounded-lg";
  const kind: AvatarType = type ?? (src ? "image" : icon ? "icon" : fallback || alt ? "initials" : "icon");
  const showImage = kind === "image" && Boolean(src);
  const soft = softColor ? softClass[softColor] : null;
  const background = soft ? soft.bg : group ? groupFill : "bg-muted";
  const name = fallback || alt;

  return (
    <div
      ref={ref}
      data-slot="avatar"
      className={cn(
        "relative inline-block",
        group ? cn("relative flex shrink-0", groupBox[size], rounding) : avatarVariants({ size, shape }),
        !showImage && background,
        ring ? ringClass[ring === true ? "primary" : ring] : null,
        className,
      )}
    >
      <BaseAvatar.Root
        data-slot="avatar-root"
        data-size={size}
        className={cn("relative flex size-full shrink-0 select-none overflow-hidden", rounding)}
      >
        {showImage ? (
          <BaseAvatar.Image
            data-slot="avatar-image"
            src={src}
            alt={alt ?? ""}
            className={cn("aspect-square size-full object-cover", rounding)}
          />
        ) : null}
        <BaseAvatar.Fallback
          data-slot="avatar-fallback"
          className={cn(
            "flex size-full items-center justify-center font-normal",
            rounding,
            soft ? cn(soft.bg, soft.text) : cn(background, "text-foreground"),
            initialsText[size],
          )}
        >
          {name
            ? initialsOf(name)
            : (icon ?? (
                <User className={cn(soft ? soft.text : "text-muted-foreground", placeholderIcon[size])} />
              ))}
        </BaseAvatar.Fallback>
      </BaseAvatar.Root>
      {indicator ? <Indicator kind={indicator} position={indicatorPosition} size={size} /> : null}
    </div>
  );
}

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Avatars shown before the rest collapse into a "+N" bubble. */
  max?: number;
  size?: AvatarSize;
  children: React.ReactNode;
  variant?: AvatarGroupVariant;
  /** Pill text; "{count}" is replaced by the hidden count. */
  pillText?: string;
  showAddButton?: boolean;
  onAddClick?: () => void;
}

export function AvatarGroup({
  max,
  size = "lg",
  children,
  variant = "default",
  pillText,
  showAddButton,
  onAddClick,
  className,
  ...rest
}: AvatarGroupProps) {
  const items = React.Children.toArray(children);
  const limit = typeof max === "number" && Number.isFinite(max) && max > 0 ? Math.floor(max) : items.length;
  const shown = items.slice(0, limit);
  const hidden = items.length - shown.length;
  const ctx = React.useMemo(() => ({ size }), [size]);

  const stack = (
    <div data-slot="avatar-group-stack" className={cn("flex items-center", groupOverlap[size])}>
      {shown.map((child, i) => (
        <div
          key={React.isValidElement(child) && child.key != null ? child.key : i}
          className="rounded-full ring-2 ring-background"
          style={{ zIndex: i + 1 }}
        >
          {child}
        </div>
      ))}
      {hidden > 0 && variant === "default" ? (
        <div
          role="img"
          aria-label={`${hidden} more`}
          className={cn("relative flex shrink-0 items-center justify-center rounded-full ring-2 ring-background", groupFill, groupBox[size])}
          style={{ zIndex: shown.length + 1 }}
        >
          <span aria-hidden="true" className="text-xs font-normal leading-4 text-foreground">
            +{hidden}
          </span>
        </div>
      ) : null}
      {showAddButton && variant === "default" ? (
        <button
          type="button"
          aria-label="Add avatar"
          onClick={onAddClick}
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full ring-2 ring-background transition-colors hover:bg-muted-foreground/10 focus-visible:outline-none focus-visible:ring-ring",
            groupFill,
            groupBox[size],
          )}
          style={{ zIndex: shown.length + 1 }}
        >
          <Plus className="size-6 text-muted-foreground" />
        </button>
      ) : null}
    </div>
  );

  if (variant === "pill") {
    const [before, after] = (pillText ?? "{count}").split("{count}");
    return (
      <GroupContext.Provider value={ctx}>
        <div
          data-slot="avatar-group"
          className={cn("inline-flex items-center rounded-full border border-border bg-background p-1 shadow-sm", className)}
          {...rest}
        >
          {stack}
          {hidden > 0 ? (
            <span data-slot="avatar-group-pill-text" className="px-2 text-xs leading-4">
              {before ? <span className="text-muted-foreground">{before}</span> : null}
              <span className="text-foreground">+{hidden}</span>
              {after ? <span className="text-muted-foreground">{after}</span> : null}
            </span>
          ) : null}
        </div>
      </GroupContext.Provider>
    );
  }

  return (
    <GroupContext.Provider value={ctx}>
      <div data-slot="avatar-group" className={cn("inline-flex items-center", className)} {...rest}>
        {stack}
      </div>
    </GroupContext.Provider>
  );
}
