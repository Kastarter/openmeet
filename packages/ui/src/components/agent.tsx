"use client";

import { Check, Copy } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

/* ------------------------------------------------------------------------ */
/* AgentAvatar                                                              */
/* ------------------------------------------------------------------------ */

export type AgentAvatarColor =
  | "red"
  | "orange"
  | "amber"
  | "green"
  | "teal"
  | "blue"
  | "violet"
  | "pink"
  | "slate";

export type AgentAvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

const AGENT_AVATAR_SIZES: Record<AgentAvatarSize, string> = {
  xs: "size-5 rounded-[5px] text-[9px]",
  sm: "size-7 rounded-md text-[11px]",
  md: "size-9 rounded-lg text-[13px]",
  lg: "size-12 rounded-xl text-base",
  xl: "size-16 rounded-2xl text-xl",
};

function initialsOf(name: string) {
  // Letters and digits only, so "Echo (Python)" reads "EP", not "E(".
  const words = name
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean);
  if (!words.length) return "?";
  return (words.length === 1 ? words[0].slice(0, 2) : `${words[0][0]}${words[1][0]}`).toLocaleUpperCase();
}

export interface AgentAvatarProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> {
  name: string;
  /** Image URL. Falls back to initials if it fails or returns no content. */
  src?: string | null;
  color?: AgentAvatarColor;
  size?: AgentAvatarSize;
  /** Hide from assistive tech when the name is already next to it. */
  decorative?: boolean;
}

/**
 * Square avatar for agents and apps, so they read differently from the round
 * avatars people get. Initials sit on a wash of the chosen hue.
 */
export function AgentAvatar({
  name,
  src,
  color = "red",
  size = "md",
  decorative = false,
  className,
  style,
  ...rest
}: AgentAvatarProps) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [src]);
  const ink = `var(--agent-${color})`;
  return (
    <span
      data-slot="agent-avatar"
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden font-semibold",
        AGENT_AVATAR_SIZES[size],
        className,
      )}
      aria-hidden={decorative || undefined}
      style={{ backgroundColor: `color-mix(in srgb, ${ink} 16%, transparent)`, color: ink, ...style }}
      {...rest}
    >
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt=""
          className="size-full object-cover"
          onError={() => setFailed(true)}
          onLoad={(event) => {
            if (!event.currentTarget.naturalWidth) setFailed(true);
          }}
          src={src}
        />
      ) : (
        <span aria-hidden="true">{initialsOf(name)}</span>
      )}
      {decorative ? null : <span className="sr-only">{name}</span>}
    </span>
  );
}

/* ------------------------------------------------------------------------ */
/* AppBadge                                                                 */
/* ------------------------------------------------------------------------ */

export interface AppBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children?: React.ReactNode;
}

/** Small tag after an agent's or app's name, in chat rows and lists. */
export function AppBadge({ children = "App", className, ...rest }: AppBadgeProps) {
  return (
    <span
      data-slot="app-badge"
      className={cn(
        "inline-flex h-4 shrink-0 items-center rounded bg-surface-3 px-1 text-[10px] font-semibold uppercase leading-none tracking-wide text-secondary-foreground",
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------------ */
/* AgentCard                                                                */
/* ------------------------------------------------------------------------ */

export interface AgentCardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  avatar: React.ReactNode;
  title: React.ReactNode;
  /** Badges after the title (App, Draft, Private). */
  badges?: React.ReactNode;
  description?: React.ReactNode;
  /** Quiet line under the description, such as the creator. */
  meta?: React.ReactNode;
  /** Buttons along the bottom. */
  actions?: React.ReactNode;
}

/** Catalog entry for an agent or app. */
export function AgentCard({ avatar, title, badges, description, meta, actions, className, ...rest }: AgentCardProps) {
  return (
    <article
      data-slot="agent-card"
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-border-prominent",
        className,
      )}
      {...rest}
    >
      <div className="flex min-w-0 items-start gap-3">
        {avatar}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <h3 className="truncate text-[15px] font-semibold text-foreground">{title}</h3>
            {badges}
          </div>
          {meta ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{meta}</p> : null}
        </div>
      </div>
      {description ? (
        <p className="line-clamp-2 min-h-10 text-sm text-secondary-foreground">{description}</p>
      ) : null}
      {actions ? <div className="mt-auto flex flex-wrap items-center gap-2">{actions}</div> : null}
    </article>
  );
}

/* ------------------------------------------------------------------------ */
/* OptionCard                                                               */
/* ------------------------------------------------------------------------ */

export interface OptionCardProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

/** A checkbox presented as a selectable row with a title and a description. */
export function OptionCard({ checked, onCheckedChange, title, description, icon, disabled, className }: OptionCardProps) {
  const id = React.useId();
  return (
    <label
      htmlFor={id}
      data-checked={checked ? "true" : undefined}
      className={cn(
        "flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-border px-3 py-2.5 transition-colors",
        "hover:bg-surface-2 data-[checked]:border-primary/40 data-[checked]:bg-soft-primary",
        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50",
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      <input
        checked={checked}
        className="peer sr-only"
        disabled={disabled}
        id={id}
        onChange={(event) => onCheckedChange(event.target.checked)}
        type="checkbox"
      />
      {icon ? (
        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center text-secondary-foreground [&_svg]:size-4">
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-foreground">{title}</span>
        {description ? <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span> : null}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[5px] border border-input transition-colors",
          checked && "border-primary bg-primary text-primary-foreground",
        )}
      >
        {checked ? <Check className="size-3.5" /> : null}
      </span>
    </label>
  );
}

/* ------------------------------------------------------------------------ */
/* PermissionList                                                           */
/* ------------------------------------------------------------------------ */

export interface PermissionListItem {
  id: string;
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
}

export interface PermissionListProps extends React.HTMLAttributes<HTMLUListElement> {
  items: PermissionListItem[];
}

/** A read-only list of what an app or agent may do, for consent screens. */
export function PermissionList({ items, className, ...rest }: PermissionListProps) {
  return (
    <ul className={cn("flex flex-col divide-y divide-border rounded-xl border border-border", className)} {...rest}>
      {items.map((item) => (
        <li className="flex min-h-11 items-start gap-3 px-3 py-2.5" key={item.id}>
          {item.icon ? (
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center text-secondary-foreground [&_svg]:size-4">
              {item.icon}
            </span>
          ) : null}
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium break-words text-foreground">{item.title}</span>
            {item.description ? (
              <span className="mt-0.5 block text-xs break-words text-muted-foreground">{item.description}</span>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------------ */
/* SecretValue                                                              */
/* ------------------------------------------------------------------------ */

export interface SecretValueProps {
  label: React.ReactNode;
  value: string;
  /** Text for the copy button's accessible name. */
  copyLabel?: string;
  copiedLabel?: string;
  className?: string;
}

/** A read-only credential with a copy button. Long values wrap. */
export function SecretValue({ label, value, copyLabel = "Copy", copiedLabel = "Copied", className }: SecretValueProps) {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1_600);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <div data-slot="secret-value" className={cn("flex min-w-0 flex-col gap-1", className)}>
      <span className="text-xs font-medium text-secondary-foreground">{label}</span>
      <div className="flex min-w-0 items-stretch gap-1 rounded-xl border border-input bg-surface-1">
        <code className="min-w-0 flex-1 break-all px-3 py-2.5 font-mono text-[13px] text-foreground">{value}</code>
        <button
          aria-label={copied ? copiedLabel : `${copyLabel}: ${typeof label === "string" ? label : ""}`.trim()}
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-e-xl text-secondary-foreground hover:bg-surface-2 hover:text-foreground"
          onClick={() => {
            void navigator.clipboard?.writeText(value).then(() => setCopied(true));
          }}
          type="button"
        >
          {copied ? <Check aria-hidden="true" className="size-4 text-success" /> : <Copy aria-hidden="true" className="size-4" />}
        </button>
      </div>
    </div>
  );
}
