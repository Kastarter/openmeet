"use client";

import { ChevronRight } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

/*
 * Settings layout: titled sections of rows, each row a label and description
 * on the left and its control on the right. Rows with wide controls (selects,
 * inputs) stack when the section itself is narrow, so they also fit side panels.
 */

export interface SettingsSectionProps {
  title: string;
  description?: React.ReactNode;
  /** A small control beside the title, such as "Sign out of other devices". */
  action?: React.ReactNode;
  children: React.ReactNode;
  id?: string;
  className?: string;
}

export function SettingsSection({ title, description, action, children, id, className }: SettingsSectionProps) {
  const headingId = React.useId();
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      data-slot="settings-section"
      className={cn("flex scroll-mt-4 flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <h2 id={headingId} className="text-sm font-semibold text-foreground">
            {title}
          </h2>
          {description ? (
            <p className="mt-0.5 max-w-[65ch] text-[13px] leading-5 text-secondary-foreground">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
      <div className="@container flex flex-col divide-y divide-border-subtle overflow-clip rounded-xl border border-border-subtle bg-card">
        {children}
      </div>
    </section>
  );
}
SettingsSection.displayName = "SettingsSection";

export interface SettingsRowProps {
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Id of the control, so clicking the label focuses it. */
  htmlFor?: string;
  /** Id for the label, for controls named with aria-labelledby. */
  labelId?: string;
  /** Leading icon, 16px. */
  icon?: React.ReactNode;
  /** The control on the right. */
  children?: React.ReactNode;
  /** Put the control under the text when the section is narrower than 512px. Use for selects and inputs. */
  stackOnMobile?: boolean;
  /** Content under the row, full width (a preview, a list). */
  below?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export function SettingsRow({
  label,
  description,
  htmlFor,
  labelId,
  icon,
  children,
  stackOnMobile = false,
  below,
  disabled = false,
  className,
}: SettingsRowProps) {
  const Label = htmlFor ? "label" : "span";
  return (
    <div data-slot="settings-row" data-disabled={disabled || undefined} className={cn("px-4 py-3", className)}>
      <div
        className={cn(
          "flex min-h-11 gap-x-6 gap-y-2",
          stackOnMobile ? "flex-col @lg:flex-row @lg:items-center" : "items-center",
        )}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {icon ? (
            <span aria-hidden="true" className="mt-0.5 flex shrink-0 text-muted-foreground [&_svg]:size-4">
              {icon}
            </span>
          ) : null}
          <div className="min-w-0">
            <Label
              htmlFor={htmlFor}
              id={labelId}
              className={cn("block text-sm font-medium", disabled ? "text-muted-foreground" : "text-foreground")}
            >
              {label}
            </Label>
            {description ? (
              <p className="mt-0.5 max-w-[60ch] text-[13px] leading-5 text-secondary-foreground">{description}</p>
            ) : null}
          </div>
        </div>
        {children != null ? (
          <div
            className={cn(
              "flex shrink-0 items-center gap-2",
              stackOnMobile && "w-full @lg:w-auto @max-lg:[&>*]:min-w-0 @max-lg:[&>*]:flex-1",
            )}
          >
            {children}
          </div>
        ) : null}
      </div>
      {below ? <div className="mt-3">{below}</div> : null}
    </div>
  );
}
SettingsRow.displayName = "SettingsRow";

export interface SettingsLinkRowProps {
  label: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  /** Short value on the right, before the chevron. */
  value?: React.ReactNode;
  onClick: () => void;
  className?: string;
}

/** A row that navigates somewhere else. Renders a button with a chevron. */
export function SettingsLinkRow({ label, description, icon, value, onClick, className }: SettingsLinkRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-slot="settings-link-row"
      className={cn(
        "flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 py-3 text-start",
        "transition-colors duration-150 ease-out hover:bg-accent motion-reduce:transition-none",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      {icon ? (
        <span aria-hidden="true" className="flex shrink-0 text-muted-foreground [&_svg]:size-4">
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-foreground">{label}</span>
        {description ? (
          <span className="mt-0.5 block truncate text-[13px] leading-5 text-secondary-foreground">{description}</span>
        ) : null}
      </span>
      {value ? <span className="shrink-0 text-[13px] text-muted-foreground">{value}</span> : null}
      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
    </button>
  );
}
SettingsLinkRow.displayName = "SettingsLinkRow";
