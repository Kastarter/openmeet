import { File, Search } from "lucide-react";
import * as React from "react";

import { emptyStateIllustrations } from "../assets/empty-state-illustrations";
import { cn } from "../lib/utils";
import { Button } from "./button";

export type EmptyStateSize = "sm" | "md" | "lg";
export type EmptyStateMedia = "featured-icon" | "illustration" | "file-type-icon" | "none";
export type EmptyStateBackgroundPatternVariant = "circles" | "grid" | "grid-dot" | "squares" | "none";
export type EmptyStateIllustrationVariant = "cloud" | "box" | "documents" | "credit-card";
export type EmptyStateTone = "primary" | "gray";

export interface EmptyStateActionConfig {
  label: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  startIcon?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  "aria-label"?: string;
}

/* Background pattern */

const patternBox: Record<EmptyStateSize, string> = {
  sm: "size-[336px]",
  md: "size-[480px]",
  lg: "size-[768px]",
};
const patternStep: Record<EmptyStateSize, number> = { sm: 24, md: 32, lg: 48 };
const ringSizes: Record<EmptyStateSize, number[]> = {
  sm: [96, 144, 192, 240, 288, 336],
  md: [128, 192, 256, 320, 384, 448],
  lg: [192, 288, 384, 480, 576, 672],
};

export interface EmptyStateBackgroundPatternProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  size?: EmptyStateSize;
  variant?: EmptyStateBackgroundPatternVariant;
}

export const EmptyStateBackgroundPattern = React.forwardRef<HTMLDivElement, EmptyStateBackgroundPatternProps>(
  function EmptyStateBackgroundPattern({ size = "sm", variant = "circles", className, style, ...props }, ref) {
    if (variant === "none") return null;
    const step = patternStep[size];
    const fade = "[mask-image:radial-gradient(circle_at_center,black_0%,black_40%,transparent_72%)]";

    let layer: React.ReactNode = null;
    if (variant === "grid" || variant === "grid-dot") {
      layer = (
        <div
          className={cn("absolute inset-0 opacity-45", fade)}
          style={{
            backgroundImage:
              variant === "grid"
                ? "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)"
                : "radial-gradient(var(--border) 1.5px, transparent 1.5px)",
            backgroundSize: `${step}px ${step}px`,
            backgroundPosition: "center",
          }}
        />
      );
    } else {
      layer = (
        <div className={cn("absolute inset-0", fade)}>
          {ringSizes[size].map((ring) => (
            <span
              key={ring}
              className={cn(
                "absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border border-border rtl:translate-x-1/2",
                variant === "circles" ? "rounded-full" : "rounded-xl",
              )}
              style={{ width: ring, height: ring }}
            />
          ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-slot="empty-state-pattern"
        className={cn(
          "pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden opacity-75",
          patternBox[size],
          className,
        )}
        style={style}
        {...props}
      >
        {layer}
      </div>
    );
  },
);
EmptyStateBackgroundPattern.displayName = "EmptyStateBackgroundPattern";

/* Illustration */

const illustrationBox: Record<EmptyStateSize, string> = {
  sm: "h-[120px] w-[160px]",
  md: "h-[132px] w-[176px]",
  lg: "h-[165px] w-[220px]",
};
const haloSize: Record<EmptyStateSize, string> = { sm: "size-[104px]", md: "size-32", lg: "size-40" };
const chipSize: Record<EmptyStateSize, string> = {
  sm: "p-2 [&_svg]:size-4",
  md: "p-2.5 [&_svg]:size-4",
  lg: "p-2.5 [&_svg]:size-5",
};

export interface EmptyStateIllustrationProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  size?: EmptyStateSize;
  variant?: EmptyStateIllustrationVariant;
  tone?: EmptyStateTone;
  /** Small glyph shown in a chip over the drawing. */
  icon?: React.ReactNode;
}

export const EmptyStateIllustration = React.forwardRef<HTMLDivElement, EmptyStateIllustrationProps>(
  function EmptyStateIllustration(
    { size = "sm", variant = "cloud", tone = "primary", icon = <Search />, className, ...props },
    ref,
  ) {
    const Drawing = emptyStateIllustrations[variant] ?? emptyStateIllustrations.cloud;
    const primary = tone === "primary";
    return (
      <div
        ref={ref}
        data-slot="empty-state-illustration"
        data-variant={variant}
        className={cn("relative shrink-0", primary ? "text-primary" : "text-muted-foreground/50 [&_svg]:drop-shadow-sm", illustrationBox[size], className)}
        {...props}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 rounded-full",
            primary ? "bg-primary/15" : "bg-foreground/[0.04]",
            haloSize[size],
          )}
        />
        <Drawing className="absolute inset-0 size-full overflow-visible" />
        <span
          aria-hidden="true"
          className={cn(
            "absolute left-1/2 top-[62%] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl shadow-xs backdrop-blur-md",
            primary ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
            chipSize[size],
          )}
        >
          {icon}
        </span>
      </div>
    );
  },
);
EmptyStateIllustration.displayName = "EmptyStateIllustration";

/* EmptyState */

const featuredBox: Record<EmptyStateSize, string> = {
  sm: "size-8 p-2",
  md: "size-9 p-2.5",
  lg: "size-10 p-2.5",
};
const glyphBox: Record<EmptyStateSize, string> = { sm: "size-4", md: "size-4", lg: "size-5" };
const minHeight: Record<EmptyStateSize, string> = {
  sm: "min-h-[212px]",
  md: "min-h-[280px]",
  lg: "min-h-[360px]",
};
const outerGap: Record<EmptyStateSize, string> = { sm: "gap-6", md: "gap-8", lg: "gap-8" };
const mediaGap: Record<EmptyStateSize, string> = { sm: "gap-4", md: "gap-5", lg: "gap-5" };
const textGap: Record<EmptyStateSize, string> = { sm: "gap-1", md: "gap-2", lg: "gap-2" };

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  size?: EmptyStateSize;
  media?: EmptyStateMedia;
  /** "auto" picks grid for illustrations and circles otherwise. */
  pattern?: EmptyStateBackgroundPatternVariant | "auto";
  icon?: React.ReactNode;
  /** Accessible name for the icon. Decorative when omitted. */
  iconLabel?: string;
  illustrationVariant?: EmptyStateIllustrationVariant;
  illustrationTone?: EmptyStateTone;
  primaryAction?: EmptyStateActionConfig;
  secondaryAction?: EmptyStateActionConfig;
  /** Custom action area. Replaces primaryAction and secondaryAction. */
  actions?: React.ReactNode;
  headingLevel?: 2 | 3 | 4;
}

function EmptyStateButton({ action, primary }: { action: EmptyStateActionConfig; primary: boolean }) {
  return (
    <Button
      size="sm"
      shape="rounded"
      appearance="solid"
      variant={primary ? "primary" : "secondary"}
      onClick={action.onClick}
      disabled={action.disabled}
      loading={action.loading}
      startIcon={action.startIcon}
      aria-label={action["aria-label"]}
      // The secondary action reads as a quiet bordered button.
      className={primary ? undefined : "border-border text-foreground shadow-xs hover:bg-accent"}
    >
      {action.label}
    </Button>
  );
}

// The backdrop each kind of media gets when pattern is "auto".
const autoPattern: Record<EmptyStateMedia, EmptyStateBackgroundPatternVariant> = {
  "featured-icon": "circles",
  "file-type-icon": "circles",
  illustration: "grid",
  none: "none",
};

export const EmptyState = React.forwardRef<HTMLElement, EmptyStateProps>(function EmptyState(
  {
    title,
    description,
    size = "sm",
    media = "featured-icon",
    pattern = "auto",
    icon,
    iconLabel,
    illustrationVariant = "cloud",
    illustrationTone = "gray",
    primaryAction,
    secondaryAction,
    actions,
    headingLevel = 3,
    className,
    ...props
  },
  ref,
) {
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";
  const glyph = icon ?? <Search aria-hidden="true" />;
  const hasActions = Boolean(actions || primaryAction || secondaryAction);

  return (
    <section
      ref={ref}
      data-slot="empty-state"
      aria-label={typeof title === "string" ? title : "Empty state"}
      className={cn(
        // Clip the decorative pattern sideways so it never causes horizontal scroll.
        "relative isolate mx-auto flex w-full max-w-[512px] items-center justify-center overflow-x-clip py-8 text-center",
        minHeight[size],
        className,
      )}
      {...props}
    >
      <div data-slot="empty-state-content" className={cn("relative z-10 flex min-w-0 flex-1 flex-col items-center", outerGap[size])}>
        <div data-slot="empty-state-body" className={cn("flex w-full flex-col items-center", mediaGap[size])}>
          {media !== "none" ? (
            <div data-slot="empty-state-media" data-media={media} className="relative flex w-full min-w-0 justify-center">
              <EmptyStateBackgroundPattern size={size} variant={pattern === "auto" ? autoPattern[media] : pattern} className="z-0" />
              {media === "illustration" ? (
                <EmptyStateIllustration
                  size={size}
                  variant={illustrationVariant}
                  tone={illustrationTone}
                  icon={glyph}
                  className="relative z-10"
                />
              ) : (
                <div
                  data-slot="empty-state-featured-icon"
                  role={iconLabel ? "img" : undefined}
                  aria-label={iconLabel}
                  aria-hidden={iconLabel ? undefined : true}
                  className={cn(
                    "relative z-10 inline-flex items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary/20",
                    featuredBox[size],
                  )}
                >
                  <span className={cn("inline-flex shrink-0 items-center justify-center [&>svg]:block [&>svg]:size-full", glyphBox[size])}>
                    {media === "file-type-icon" && !icon ? <File aria-hidden="true" /> : glyph}
                  </span>
                </div>
              )}
            </div>
          ) : null}
          <div data-slot="empty-state-text" className={cn("flex w-full max-w-[352px] flex-col items-center text-center", textGap[size])}>
            <Heading className="w-full text-base font-semibold leading-6 text-secondary-foreground">{title}</Heading>
            {description ? <p className="w-full text-sm leading-5 text-secondary-foreground">{description}</p> : null}
          </div>
        </div>
        {hasActions ? (
          <div data-slot="empty-state-actions" className="flex flex-wrap items-center justify-center gap-3">
            {actions ?? (
              <>
                {secondaryAction ? <EmptyStateButton action={secondaryAction} primary={false} /> : null}
                {primaryAction ? <EmptyStateButton action={primaryAction} primary /> : null}
              </>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
});
EmptyState.displayName = "EmptyState";
