"use client";

import { cva } from "class-variance-authority";
import * as React from "react";

import { cn } from "../lib/utils";
import { Button } from "./button";
import { Tooltip } from "./tooltip";

/*
 * Compact activity list, modelled on a chat app's Activity view: one row per
 * event, a 28px leading visual, one strong line ("Who did what · where"), one
 * muted line, and the time on the right. The panel is a plain column, so the
 * same rows work in a popover and on a full page.
 */

export const notificationDotVariants = cva("shrink-0 rounded-full bg-primary", {
  variants: { size: { sm: "size-2", md: "size-2.5" } },
  defaultVariants: { size: "sm" },
});

export interface NotificationItemProps {
  /** 28px leading visual: an Avatar (size="xs" is 24px, pass className="size-7") or an icon tile. */
  leading: React.ReactNode;
  /** One line: who did what, and where. Truncates. */
  title: React.ReactNode;
  /** Optional muted second line. Truncates to one line. */
  description?: React.ReactNode;
  /** Short relative time shown on the right. */
  time: React.ReactNode;
  /** ISO time for the <time> element. */
  dateTime?: string;
  unread?: boolean;
  onClick?: () => void;
  /** Accessible name for the row button. Defaults to the text content. */
  "aria-label"?: string;
  className?: string;
}

export function NotificationItem({
  leading,
  title,
  description,
  time,
  dateTime,
  unread = false,
  onClick,
  "aria-label": ariaLabel,
  className,
}: NotificationItemProps) {
  return (
    <li data-slot="notification-item" className="list-none">
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        data-unread={unread || undefined}
        className={cn(
          "group/item relative flex w-full min-h-11 cursor-pointer items-start gap-2.5 rounded-lg py-2 ps-4 pe-2.5 text-start",
          "transition-colors duration-150 ease-out hover:bg-accent motion-reduce:transition-none",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          className,
        )}
      >
        {unread ? (
          <span
            aria-hidden="true"
            className={cn(notificationDotVariants(), "absolute start-1.5 top-[19px] size-1.5")}
          />
        ) : null}
        <span className="flex size-7 shrink-0 items-center justify-center">{leading}</span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex min-w-0 items-baseline gap-2">
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-sm leading-5",
                unread ? "font-medium text-foreground" : "text-foreground/85",
              )}
            >
              {title}
            </span>
            <time
              dateTime={dateTime}
              className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums"
            >
              {time}
            </time>
          </span>
          {description ? (
            <span className="truncate text-[13px] leading-5 text-muted-foreground">{description}</span>
          ) : null}
        </span>
      </button>
    </li>
  );
}
NotificationItem.displayName = "NotificationItem";

/** 28px round tile for events that have no person behind them. */
export function NotificationIconTile({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-7 items-center justify-center rounded-full bg-surface-2 text-secondary-foreground [&_svg]:size-3.5",
        className,
      )}
    >
      {children}
    </span>
  );
}

export interface NotificationSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function NotificationSection({ title, children, className }: NotificationSectionProps) {
  const headingId = React.useId();
  return (
    <section aria-labelledby={headingId} className={cn("flex flex-col", className)}>
      <h3 id={headingId} className="px-4 pt-3 pb-1 text-xs font-medium text-muted-foreground">
        {title}
      </h3>
      <ul className="m-0 flex list-none flex-col p-0">{children}</ul>
    </section>
  );
}
NotificationSection.displayName = "NotificationSection";

export interface NotificationPanelActionProps {
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

/** Icon button for the panel header, with its label as a tooltip. */
export function NotificationPanelAction({ label, icon, onClick, disabled }: NotificationPanelActionProps) {
  return (
    <Tooltip
      content={label}
      position="bottom"
      trigger={
        <Button
          appearance="ghost"
          aria-label={label}
          className="relative text-muted-foreground hover:text-foreground after:absolute after:-inset-1.5 after:content-['']"
          disabled={disabled}
          onClick={onClick}
          size="icon-sm"
          variant="secondary"
        >
          {icon}
        </Button>
      }
    />
  );
}
NotificationPanelAction.displayName = "NotificationPanelAction";

export interface NotificationPanelProps {
  title?: string;
  /** Icon buttons on the right of the title (NotificationPanelAction). */
  actions?: React.ReactNode;
  /** Row under the title, usually a small filter control. */
  filters?: React.ReactNode;
  /** Pinned under the list, such as a "View all" link. */
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function NotificationPanel({
  title = "Activity",
  actions,
  filters,
  footer,
  children,
  className,
}: NotificationPanelProps) {
  const headingId = React.useId();

  return (
    <section
      data-slot="notification-panel"
      aria-labelledby={headingId}
      className={cn("flex min-h-0 flex-col overflow-hidden bg-dialog text-foreground", className)}
    >
      <div className="flex shrink-0 flex-col gap-2 border-b border-border-subtle px-4 pt-3 pb-2.5">
        <div className="flex min-h-8 items-center justify-between gap-2">
          <h2 id={headingId} className="text-base font-semibold">
            {title}
          </h2>
          {actions ? <div className="-me-1.5 flex items-center gap-0.5">{actions}</div> : null}
        </div>
        {filters}
      </div>
      <div aria-live="polite" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-1">
        {children}
      </div>
      {footer ? <div className="shrink-0 border-t border-border-subtle">{footer}</div> : null}
    </section>
  );
}
NotificationPanel.displayName = "NotificationPanel";
