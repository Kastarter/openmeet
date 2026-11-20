"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { BellRing, Calendar, Clock, Settings, X } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

export const notificationDotVariants = cva("shrink-0 rounded-full bg-primary", {
  variants: { size: { sm: "size-2", md: "size-2.5" } },
  defaultVariants: { size: "sm" },
});

export type NotificationPanelItemType = "message" | "meeting" | "task" | "system";

export interface NotificationPanelAction {
  label: string;
  onClick?: () => void;
  primary?: boolean;
}

export interface NotificationPanelItemProps {
  id: string;
  avatarSrc?: string;
  avatarFallback?: string;
  name: string;
  time: string;
  title: string;
  description?: string;
  unread?: boolean;
  showOnlineStatus?: boolean;
  type?: NotificationPanelItemType;
  meetingDate?: string;
  meetingTime?: string;
  actions?: NotificationPanelAction[];
  highlightedSegments?: Array<{ text: string; highlighted: boolean }>;
  onClick?: () => void;
  className?: string;
}

function initials(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = words[0][0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1][0] ?? "") : "";
  return (first + last).toUpperCase();
}

function ItemAvatar({ src, fallback, online }: { src?: string; fallback: string; online: boolean }) {
  const [failed, setFailed] = React.useState(false);
  return (
    <span className="relative inline-flex size-12 shrink-0">
      <span className="inline-flex size-full items-center justify-center overflow-hidden rounded-full bg-surface-2 text-base font-medium text-secondary-foreground">
        {src && !failed ? (
          // biome-ignore lint/performance/noImgElement: library component, no Next image here
          <img src={src} alt="" className="size-full object-cover" onError={() => setFailed(true)} />
        ) : (
          <span aria-hidden="true">{initials(fallback)}</span>
        )}
      </span>
      {online ? (
        <span
          aria-hidden="true"
          className="absolute end-0 bottom-0 size-3.5 rounded-full border-2 border-card bg-success"
        />
      ) : null}
    </span>
  );
}

export function NotificationPanelItem({
  avatarSrc,
  avatarFallback,
  name,
  time,
  title,
  description,
  unread = true,
  showOnlineStatus = true,
  type = "message",
  meetingDate,
  meetingTime,
  actions,
  highlightedSegments,
  onClick,
  className,
}: NotificationPanelItemProps) {
  const accessibleName = [unread && "Unread", type !== "message" && type, "notification:", title]
    .filter(Boolean)
    .join(" ");

  return (
    <li
      data-slot="notification-panel-item"
      className={cn(
        "relative flex w-full list-none items-start gap-3 rounded-lg transition-colors duration-150 ease-out hover:bg-accent/50 motion-reduce:transition-none",
        className,
      )}
    >
      <ItemAvatar src={avatarSrc} fallback={avatarFallback || name} online={showOnlineStatus} />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-secondary-foreground">{name}</span>
            <span className="text-xs text-muted-foreground">{time}</span>
          </div>
          <div className="flex items-center gap-2">
            {unread ? (
              <span
                aria-hidden="true"
                className={cn(notificationDotVariants(), "animate-pulse motion-reduce:animate-none")}
              />
            ) : null}
            <button
              type="button"
              onClick={onClick}
              aria-label={accessibleName}
              className={cn(
                "cursor-pointer border-0 bg-transparent p-0 text-start text-sm font-bold text-secondary-foreground",
                // Stretch the hit area over the whole row.
                "after:absolute after:inset-0 after:rounded-lg",
                "focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              )}
            >
              {title}
            </button>
          </div>
          {highlightedSegments ? (
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {highlightedSegments.map((segment, index) =>
                segment.highlighted ? (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static text segments
                  <span key={index} className="font-medium text-primary">
                    {segment.text}
                  </span>
                ) : (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static text segments
                  <React.Fragment key={index}>{segment.text}</React.Fragment>
                ),
              )}
            </p>
          ) : description ? (
            <p className="line-clamp-2 text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>

        {type === "meeting" && (meetingDate || meetingTime) ? (
          <div className="flex flex-wrap items-center gap-1">
            {meetingDate ? (
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <Calendar aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                <span className="truncate text-sm text-muted-foreground">{meetingDate}</span>
              </span>
            ) : null}
            {meetingTime ? (
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <Clock aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                <span className="truncate text-sm text-muted-foreground">{meetingTime}</span>
              </span>
            ) : null}
          </div>
        ) : null}

        {actions && actions.length > 0 ? (
          <div className="relative z-10 flex items-center gap-3">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className={cn(
                  "min-h-11 rounded-md px-1 text-sm font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  action.primary ? "text-primary" : "text-secondary-foreground",
                )}
              >
                {action.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </li>
  );
}
NotificationPanelItem.displayName = "NotificationPanelItem";

export interface NotificationSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function NotificationSection({ title, children, className }: NotificationSectionProps) {
  const headingId = React.useId();
  return (
    <section aria-labelledby={headingId} className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-col gap-3">
        <h3 id={headingId} className="text-sm font-medium text-secondary-foreground">
          {title}
        </h3>
        <div aria-hidden="true" className="h-px bg-surface-2" />
      </div>
      <ul className="m-0 flex list-none flex-col gap-6 p-0">{children}</ul>
    </section>
  );
}
NotificationSection.displayName = "NotificationSection";

export const notificationPanelVariants = cva("relative flex flex-col overflow-hidden", {
  variants: {
    variant: {
      desktop: "rounded-3xl border border-border bg-muted shadow-2xl",
      mobile: "bg-background shadow-xl",
    },
  },
  defaultVariants: { variant: "desktop" },
});

export interface NotificationPanelProps extends VariantProps<typeof notificationPanelVariants> {
  title?: string;
  onSettingsClick?: () => void;
  onMarkAllRead?: () => void;
  onClearAll?: () => void;
  onClose?: () => void;
  children: React.ReactNode;
  /** Dim the page behind the mobile variant. */
  showOverlay?: boolean;
  /** Desktop width in px. */
  width?: number;
  /** Desktop height in px. */
  height?: number;
  className?: string;
}

const linkButton =
  "inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-sm font-normal text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function NotificationPanel({
  title = "Notifications",
  variant = "desktop",
  onSettingsClick,
  onMarkAllRead,
  onClearAll,
  onClose,
  children,
  showOverlay = false,
  width = 573,
  height = 675,
  className,
}: NotificationPanelProps) {
  const desktop = variant !== "mobile";
  const headingId = React.useId();

  const panel = (
    <section
      data-slot="notification-panel"
      aria-labelledby={headingId}
      className={cn(notificationPanelVariants({ variant }), className)}
      style={{ width: desktop ? width : "100%", maxWidth: "100%", height: desktop ? height : "100%" }}
    >
      <div className="flex flex-col gap-6 px-6 pb-4">
        <div className="flex items-start gap-4 pt-6">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card/60 shadow-sm">
            <BellRing aria-hidden="true" className="size-5 text-secondary-foreground" />
          </span>
          <div className="flex flex-1 flex-col justify-center gap-0.5 self-center">
            <h2 id={headingId} className="text-xl font-semibold text-foreground">
              {title}
            </h2>
          </div>
        </div>
        <div className="flex items-start justify-between">
          <button type="button" onClick={onSettingsClick} className={linkButton}>
            <Settings aria-hidden="true" className="size-5" />
            Settings
          </button>
          <div className="flex items-start gap-1">
            <button type="button" onClick={onMarkAllRead} className={linkButton}>
              Mark all read
            </button>
            <span aria-hidden="true" className="flex size-6 items-center justify-center self-center">
              <span className="h-5 w-px bg-surface-2" />
            </span>
            <button type="button" onClick={onClearAll} className={linkButton}>
              Clear all
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notifications"
          className={cn(
            "group/close absolute end-4 top-3 flex size-10 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          )}
        >
          <X
            aria-hidden="true"
            className="size-5 transition-transform duration-200 ease-out group-hover/close:rotate-90 motion-reduce:transition-none"
          />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div aria-live="polite" className="flex flex-col gap-4 px-6 pb-6">
          {children}
        </div>
      </div>
    </section>
  );

  if (variant === "mobile" && showOverlay) {
    return (
      <div className="relative flex h-full w-full items-start ps-6">
        <div aria-hidden="true" className="absolute inset-0 bg-foreground/70 backdrop-blur" />
        <div className="relative h-full flex-1">{panel}</div>
      </div>
    );
  }
  return panel;
}
NotificationPanel.displayName = "NotificationPanel";
