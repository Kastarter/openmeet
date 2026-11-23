"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { cva } from "class-variance-authority";
import { Check, Loader2 } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

export type ButtonAppearance =
  | "solid"
  | "gradient"
  | "soft"
  | "outline"
  | "ghost"
  | "link"
  | "ai";
export type ButtonVariant =
  | "primary"
  | "secondary"
  | "info"
  | "success"
  | "warning"
  | "destructive";
export type ButtonShape = "rounded" | "round";
export type ButtonSize =
  | "default"
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "icon"
  | "icon-xs"
  | "icon-sm"
  | "icon-lg"
  | "icon-xl"
  | "icon-2xl";

const ICON_SIZES: ReadonlySet<ButtonSize> = new Set([
  "icon",
  "icon-xs",
  "icon-sm",
  "icon-lg",
  "icon-xl",
  "icon-2xl",
]);

// Grows the button a hair on keyboard focus so the ring reads clearly.
const focusGrow = "focus-visible:scale-[1.015] motion-reduce:focus-visible:scale-100";

// Destructive follows docs/BRAND.md: tinted at rest, solid red only on hover,
// so it never looks like the (also red) primary button.
// Touch screens get a 44px tall (and at least 44px wide) invisible hit area,
// so compact buttons stay easy to tap without changing their look.
const touchHitArea =
  "relative pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:h-11 pointer-coarse:after:w-full pointer-coarse:after:min-w-11 pointer-coarse:after:-translate-x-1/2 pointer-coarse:after:-translate-y-1/2 pointer-coarse:after:content-['']";

const destructiveHoverFill =
  "hover:border-destructive hover:bg-destructive hover:text-white dark:hover:bg-destructive";

export const buttonVariants = cva(
  [
    "group/button inline-flex shrink-0 origin-center select-none items-center justify-center whitespace-nowrap",
    touchHitArea,
    "border border-transparent bg-clip-padding text-sm font-medium outline-none",
    "transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-200 ease-out motion-reduce:transition-none",
    "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
    "aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
    "disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      appearance: {
        solid: focusGrow,
        gradient: `${focusGrow} bg-linear-[113deg] hover:opacity-80`,
        soft: focusGrow,
        outline: `${focusGrow} bg-card border-border shadow-none backdrop-blur-[2px]`,
        ghost: `${focusGrow} bg-transparent`,
        link: "h-auto border-none bg-transparent p-0 underline-offset-4 hover:underline focus-visible:border-transparent focus-visible:ring-0",
        ai: `${focusGrow} border-0 bg-transparent`,
      },
      variant: {
        primary: "",
        secondary: "",
        info: "",
        success: "",
        warning: "",
        destructive: "",
      },
      size: {
        default: "h-9 gap-1.5 px-2.5 in-data-[slot=button-group]:rounded-full",
        xs: "h-6 gap-1 px-2 text-xs in-data-[slot=button-group]:rounded-full [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 px-2.5 in-data-[slot=button-group]:rounded-full",
        md: "h-10 gap-1.5 px-3.5",
        lg: "h-11 gap-2 px-4",
        xl: "h-12 gap-2 px-4.5 text-base [&_svg:not([class*='size-'])]:size-5",
        "2xl": "h-14 gap-2.5 px-5 text-lg [&_svg:not([class*='size-'])]:size-6",
        icon: "size-9",
        "icon-xs": "size-6 in-data-[slot=button-group]:rounded-full [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 in-data-[slot=button-group]:rounded-full",
        "icon-lg": "size-10",
        "icon-xl": "size-12 [&_svg:not([class*='size-'])]:size-5",
        "icon-2xl": "size-14 [&_svg:not([class*='size-'])]:size-6",
      },
      shape: {
        rounded: "rounded-md",
        round: "rounded-full",
      },
    },
    compoundVariants: [
      // solid
      {
        appearance: "solid",
        variant: "primary",
        className: "bg-primary text-primary-foreground hover:bg-(--primary-hover)",
      },
      {
        appearance: "solid",
        variant: "secondary",
        className:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
      },
      { appearance: "solid", variant: "info", className: "bg-info text-primary-foreground hover:bg-info/80" },
      { appearance: "solid", variant: "success", className: "bg-success text-primary-foreground hover:bg-success/80" },
      { appearance: "solid", variant: "warning", className: "bg-warning text-primary-foreground hover:bg-warning/80" },
      {
        appearance: "solid",
        variant: "destructive",
        className: `border-destructive/40 bg-destructive/10 text-destructive dark:bg-destructive/20 ${destructiveHoverFill}`,
      },

      // gradient
      {
        appearance: "gradient",
        variant: "primary",
        className:
          "from-primary to-(--primary-hover) text-primary-foreground",
      },
      {
        appearance: "gradient",
        variant: "secondary",
        className: "from-secondary to-secondary/60 text-secondary-foreground",
      },
      { appearance: "gradient", variant: "info", className: "from-info to-info/60 text-primary-foreground" },
      { appearance: "gradient", variant: "success", className: "from-success to-success/60 text-primary-foreground" },
      { appearance: "gradient", variant: "warning", className: "from-warning to-warning/60 text-primary-foreground" },
      {
        appearance: "gradient",
        variant: "destructive",
        className: `border-destructive/40 bg-destructive/10 bg-none text-destructive ${destructiveHoverFill}`,
      },

      // soft
      {
        appearance: "soft",
        variant: "primary",
        className:
          "border-primary bg-primary/10 text-primary shadow-xs hover:bg-primary/20 hover:text-primary dark:bg-primary/30 dark:hover:bg-primary/50",
      },
      {
        appearance: "soft",
        variant: "secondary",
        className: "bg-secondary/10 text-secondary-foreground hover:bg-secondary/20",
      },
      { appearance: "soft", variant: "info", className: "bg-info/10 text-info hover:bg-info/20" },
      { appearance: "soft", variant: "success", className: "bg-success/10 text-success hover:bg-success/20" },
      { appearance: "soft", variant: "warning", className: "bg-warning/10 text-warning hover:bg-warning/20" },
      {
        appearance: "soft",
        variant: "destructive",
        className: `bg-destructive/10 text-destructive focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 ${destructiveHoverFill}`,
      },

      // outline
      { appearance: "outline", shape: "rounded", className: "rounded-xl" },
      { appearance: "outline", size: "xs", className: "h-[26px] gap-1 px-2" },
      { appearance: "outline", size: "sm", className: "h-8 gap-1.5 px-2.5" },
      { appearance: "outline", size: "default", className: "h-9 gap-2 px-4" },
      { appearance: "outline", size: "md", className: "h-10 gap-2 px-4" },
      { appearance: "outline", size: "lg", className: "h-10 gap-2 px-4.5" },
      // Hover mixes a little foreground into the card colour, so the button stays opaque on tinted rows.
      {
        appearance: "outline",
        variant: "primary",
        className: "text-foreground hover:bg-[color-mix(in_oklab,var(--card),var(--foreground)_4%)]",
      },
      {
        appearance: "outline",
        variant: "secondary",
        className:
          "text-secondary-foreground hover:bg-[color-mix(in_oklab,var(--card),var(--foreground)_4%)] aria-expanded:bg-[color-mix(in_oklab,var(--card),var(--foreground)_4%)] aria-expanded:text-foreground",
      },
      { appearance: "outline", variant: "info", className: "text-info hover:bg-info/10" },
      { appearance: "outline", variant: "success", className: "text-success hover:bg-success/10" },
      { appearance: "outline", variant: "warning", className: "text-warning hover:bg-warning/10" },
      {
        appearance: "outline",
        variant: "destructive",
        className: `border-destructive/40 text-destructive ${destructiveHoverFill}`,
      },

      // ghost
      { appearance: "ghost", variant: "primary", className: "text-primary hover:bg-primary/10" },
      {
        appearance: "ghost",
        variant: "secondary",
        className:
          "hover:bg-muted hover:text-foreground dark:hover:bg-muted/50",
      },
      { appearance: "ghost", variant: "info", className: "text-info hover:bg-info/10" },
      { appearance: "ghost", variant: "success", className: "text-success hover:bg-success/10" },
      { appearance: "ghost", variant: "warning", className: "text-warning hover:bg-warning/10" },
      { appearance: "ghost", variant: "destructive", className: "text-destructive hover:bg-destructive/10" },

      // ai
      { appearance: "ai", variant: "primary", className: "text-primary hover:bg-primary/10" },
      { appearance: "ai", variant: "secondary", className: "text-secondary-foreground hover:bg-muted" },

      // link
      { appearance: "link", variant: "primary", className: "text-primary" },
      { appearance: "link", variant: "secondary", className: "text-secondary-foreground" },
      { appearance: "link", variant: "info", className: "text-info" },
      { appearance: "link", variant: "success", className: "text-success" },
      { appearance: "link", variant: "warning", className: "text-warning" },
      { appearance: "link", variant: "destructive", className: "text-destructive hover:text-destructive/80" },
    ],
    defaultVariants: {
      appearance: "solid",
      variant: "primary",
      size: "default",
      shape: "rounded",
    },
  },
);

type RenderProp<P> = React.ReactElement | ((props: P) => React.ReactElement);

export interface ButtonProps extends React.ComponentProps<"button"> {
  appearance?: ButtonAppearance;
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  /** Shows a spinner and disables the button. */
  loading?: boolean;
  /** Set to false when `render` is not a <button>, for example a link. */
  nativeButton?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  /** Renders only the icon child, with no label wrapper. */
  iconOnly?: boolean;
  /** Renders the button as another element while keeping its styles. */
  render?: RenderProp<React.ComponentProps<"button">>;
}

// How long the check mark shows after loading finishes.
const DONE_FLASH_MS = 600;

function useDoneFlash(loading: boolean) {
  const [state, setState] = React.useState({ prev: loading, on: false, n: 0 });

  if (state.prev !== loading) {
    const finished = state.prev && !loading;
    setState({ prev: loading, on: finished, n: finished ? state.n + 1 : state.n });
  }

  React.useEffect(() => {
    if (!state.on) return;
    const n = state.n;
    const id = setTimeout(() => {
      setState((s) => (s.n === n ? { ...s, on: false } : s));
    }, DONE_FLASH_MS);
    return () => clearTimeout(id);
  }, [state.on, state.n]);

  return state.on && !loading;
}

function Spinner({ className }: { className?: string }) {
  return (
    <Loader2
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
    />
  );
}

export function Button({
  appearance = "solid",
  variant = "primary",
  size = "default",
  shape = "rounded",
  loading = false,
  disabled,
  startIcon,
  endIcon,
  iconOnly = false,
  render,
  className,
  children,
  ...rest
}: ButtonProps) {
  const showDone = useDoneFlash(loading);
  // A render element that is not a <button> (a link, say) is not a native button.
  const nativeButton =
    rest.nativeButton ??
    (render == null ||
      typeof render === "function" ||
      (React.isValidElement(render) && render.type === "button"));
  const linkTone =
    render != null &&
    (variant === "primary" || variant === "secondary") &&
    appearance !== "solid" &&
    appearance !== "gradient" &&
    appearance !== "ai";
  const classes = cn(
    buttonVariants({ appearance, variant, size, shape }),
    // Quiet buttons rendered as links use the link color, like other links.
    // It sits before className so an explicit text color still wins.
    linkTone && "text-(--link) hover:text-(--link-hover) aria-expanded:text-(--link)",
    className,
  );
  const hasIcons = startIcon != null || endIcon != null;

  if (render) {
    return (
      <BaseButton
        data-slot="button"
        className={classes}
        disabled={disabled}
        render={render as React.ComponentProps<typeof BaseButton>["render"]}
        {...rest}
        nativeButton={nativeButton}
      >
        {hasIcons ? (
          <span className="flex items-center gap-2">
            {startIcon}
            {children}
            {endIcon}
          </span>
        ) : (
          children
        )}
      </BaseButton>
    );
  }

  const busy = loading || showDone;

  if (iconOnly || ICON_SIZES.has(size)) {
    return (
      <BaseButton
        data-slot="button"
        className={cn(classes, loading && "relative")}
        disabled={disabled || loading}
        {...rest}
      >
        {/* An icon-only button may pass its icon as `startIcon` instead of
            children; render it rather than an empty box. */}
        {loading ? <Spinner /> : showDone ? <Check /> : (children ?? startIcon ?? endIcon)}
      </BaseButton>
    );
  }

  return (
    <BaseButton
      data-slot="button"
      className={cn(classes, busy && "relative")}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Spinner className="absolute" /> : null}
      {showDone ? <Check className="absolute" /> : null}
      <span className={cn("flex items-center gap-2", busy && "invisible")}>
        {startIcon}
        {children}
        {endIcon}
      </span>
    </BaseButton>
  );
}
