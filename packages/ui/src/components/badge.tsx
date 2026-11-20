import { cva } from "class-variance-authority";
import { X } from "lucide-react";
import type * as React from "react";

import { cn } from "../lib/utils";

export type BadgeVariant = "solid" | "soft" | "outline" | "white" | "dot";
export type BadgeColor =
  | "primary"
  | "secondary"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "gray"
  | "cyan"
  | "teal"
  | "green"
  | "blue"
  | "indigo"
  | "purple"
  | "pink"
  | "orange"
  | "yellow";
export type BadgeSize = "xs" | "sm" | "md" | "lg";
export type BadgeShape = "round" | "rounded";

// Tinted background plus readable text for each color. Semantic colors read
// the --soft-* tokens from styles.css; the palette colors use Tailwind's scale.
const softTone: Record<BadgeColor, string> = {
  primary: "bg-(--soft-primary) text-(--soft-primary-foreground) hover:bg-primary/20",
  secondary: "bg-(--soft-secondary) text-(--soft-secondary-foreground) hover:bg-foreground/10",
  info: "bg-(--soft-info) text-(--soft-info-foreground) hover:bg-info/20",
  success: "bg-(--soft-success) text-(--soft-success-foreground) hover:bg-success/20",
  warning: "bg-(--soft-warning) text-(--soft-warning-foreground) hover:bg-warning/20",
  destructive: "bg-(--soft-destructive) text-(--soft-destructive-foreground) hover:bg-destructive/20",
  gray: "bg-(--soft-gray) text-(--soft-gray-foreground) hover:bg-foreground/15",
  cyan: "bg-cyan-500/10 text-cyan-700 hover:bg-cyan-500/20 dark:text-cyan-400",
  teal: "bg-(--soft-primary) text-(--soft-primary-foreground) hover:bg-primary/20",
  green: "bg-green-500/10 text-green-700 hover:bg-green-500/20 dark:text-green-400",
  blue: "bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 dark:text-blue-400",
  indigo: "bg-indigo-500/10 text-indigo-700 hover:bg-indigo-500/20 dark:text-indigo-400",
  purple: "bg-purple-500/10 text-purple-700 hover:bg-purple-500/20 dark:text-purple-400",
  pink: "bg-pink-500/10 text-pink-700 hover:bg-pink-500/20 dark:text-pink-400",
  orange: "bg-orange-500/10 text-orange-700 hover:bg-orange-500/20 dark:text-orange-400",
  yellow: "bg-yellow-500/10 text-yellow-700 hover:bg-yellow-500/20 dark:text-yellow-400",
};

const solidTone: Partial<Record<BadgeColor, string>> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/90",
  info: "bg-info text-primary-foreground hover:bg-info/90",
  success: "bg-success text-primary-foreground hover:bg-success/90",
  warning: "bg-warning text-primary-foreground hover:bg-warning/90",
  destructive: "bg-destructive text-primary-foreground hover:bg-destructive/90",
};

const outlineTone: Partial<Record<BadgeColor, string>> = {
  primary: "border-primary text-primary hover:bg-primary/10",
  secondary: "border-border text-secondary-foreground hover:bg-secondary/50",
  info: "border-info text-info hover:bg-info/10",
  success: "border-success text-success hover:bg-success/10",
  warning: "border-warning text-warning hover:bg-warning/10",
  destructive: "border-destructive text-destructive hover:bg-destructive/10",
};

const textTone: Record<BadgeColor, string> = {
  primary: "text-primary",
  secondary: "text-secondary-foreground",
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  gray: "text-(--soft-gray-foreground)",
  cyan: "text-cyan-700 dark:text-cyan-400",
  teal: "text-primary",
  green: "text-green-700 dark:text-green-400",
  blue: "text-blue-700 dark:text-blue-400",
  indigo: "text-indigo-700 dark:text-indigo-400",
  purple: "text-purple-700 dark:text-purple-400",
  pink: "text-pink-700 dark:text-pink-400",
  orange: "text-orange-700 dark:text-orange-400",
  yellow: "text-yellow-700 dark:text-yellow-400",
};

const dotFill: Partial<Record<BadgeColor, string>> = {
  primary: "bg-primary",
  secondary: "bg-muted-foreground",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  gray: "bg-muted-foreground",
  cyan: "bg-cyan-500",
};

export const badgeVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap font-medium transition-colors [&>svg]:pointer-events-none [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        solid: "",
        soft: "",
        outline: "border",
        white: "bg-white/80 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current/50",
        dot: "bg-transparent text-muted-foreground",
      },
      size: {
        xs: "h-[18px] px-1.5 py-0.5 text-[10px] [&>svg]:size-2.5",
        sm: "h-5 px-2 py-0.5 text-xs [&>svg]:size-3",
        md: "h-[22px] px-2.5 py-1 text-xs [&>svg]:size-3.5",
        lg: "h-[26px] px-3 py-1.5 text-sm [&>svg]:size-4",
      },
      shape: {
        round: "rounded-full",
        rounded: "rounded-sm",
      },
    },
    defaultVariants: { variant: "soft", size: "sm", shape: "round" },
  },
);

function toneFor(variant: BadgeVariant, color: BadgeColor) {
  switch (variant) {
    case "solid":
      return solidTone[color] ?? softTone[color];
    case "outline":
      return outlineTone[color] ?? cn("border-border", textTone[color]);
    case "white":
      return textTone[color];
    case "dot":
      return "";
    default:
      return softTone[color];
  }
}

export function BadgeDot({ color = "secondary" }: { color?: BadgeColor }) {
  const fill = dotFill[color] ?? dotFill.secondary;
  return (
    <span aria-hidden="true" className="relative flex size-2 shrink-0">
      <span
        className={cn(
          "absolute inline-flex size-full animate-ping rounded-full opacity-40 motion-reduce:animate-none",
          fill,
        )}
      />
      <span className={cn("relative inline-flex size-2 rounded-full", fill)} />
    </span>
  );
}

export interface BadgeProps extends Omit<React.ComponentProps<"span">, "color"> {
  variant?: BadgeVariant | null;
  color?: BadgeColor | null;
  size?: BadgeSize | null;
  shape?: BadgeShape | null;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  avatar?: React.ReactNode;
  iconOnly?: boolean;
  /** Shows a remove button that calls onClose. */
  closable?: boolean;
  onClose?: () => void;
}

export function Badge({
  variant: variantProp,
  color: colorProp,
  size,
  shape,
  leadingIcon,
  trailingIcon,
  avatar,
  iconOnly = false,
  closable = false,
  onClose,
  className,
  children,
  ...rest
}: BadgeProps) {
  const variant = variantProp ?? "soft";
  const color = colorProp ?? "secondary";
  const isDot = variant === "dot";

  return (
    <span
      data-slot="badge"
      role={isDot ? "status" : undefined}
      className={cn(
        badgeVariants({ variant, size, shape }),
        toneFor(variant, color),
        (avatar || leadingIcon || isDot) && "ps-1.5",
        (trailingIcon || closable) && "pe-1",
        iconOnly && "px-1.5",
        className,
      )}
      {...rest}
    >
      {isDot ? <BadgeDot color={color} /> : null}
      {avatar && !isDot ? (
        <span className="-ms-0.5 shrink-0 *:size-4 *:rounded-full">{avatar}</span>
      ) : null}
      {leadingIcon && !avatar && !isDot ? leadingIcon : null}
      {children}
      {trailingIcon && !closable ? trailingIcon : null}
      {closable ? (
        <button
          type="button"
          aria-label="Remove"
          onClick={onClose}
          className="group/close relative -me-0.5 shrink-0 rounded-full p-0.5 before:absolute before:-inset-3.5 before:content-[''] hover:bg-current/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
        >
          <X className="size-3 transition-transform duration-150 ease-out group-hover/close:rotate-90 motion-reduce:transition-none" />
        </button>
      ) : null}
    </span>
  );
}
