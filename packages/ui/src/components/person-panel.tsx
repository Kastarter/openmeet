"use client";

import { Clock, Mail, X } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

/*
 * Person panel: the profile shown in a side panel when you click someone's
 * name or avatar in chat. Presentational only; the app loads the data and
 * passes the actions (Message, Call).
 */

export type PersonPresence = "online" | "away" | "busy" | "offline";

const presenceDot: Record<PersonPresence, string> = {
  online: "bg-success",
  away: "bg-warning",
  busy: "bg-destructive",
  offline: "border-[1.5px] border-muted-foreground bg-transparent",
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/u).filter(Boolean);
  const letters = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
  return letters.map((part) => part[0]?.toUpperCase() ?? "").join("") || "?";
}

export interface PersonPanelProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Panel title, such as "Profile". */
  heading: string;
  name: string;
  photoSrc?: string | null;
  /** Job title and department. */
  title?: React.ReactNode;
  presence?: PersonPresence;
  presenceLabel?: React.ReactNode;
  /** Custom status text the person set. */
  statusText?: React.ReactNode;
  /** "2:14 PM local time". */
  localTime?: React.ReactNode;
  email?: string | null;
  contactHeading?: string;
  emailLabel?: string;
  /** Buttons under the name: Message, Call. */
  actions?: React.ReactNode;
  onClose: () => void;
  closeLabel?: string;
  loading?: boolean;
  error?: React.ReactNode;
}

export function PersonPanel({
  heading,
  name,
  photoSrc,
  title,
  presence,
  presenceLabel,
  statusText,
  localTime,
  email,
  contactHeading = "Contact information",
  emailLabel = "Email address",
  actions,
  onClose,
  closeLabel = "Close",
  loading,
  error,
  className,
  ...rest
}: PersonPanelProps) {
  const [photoFailed, setPhotoFailed] = React.useState(false);
  React.useEffect(() => setPhotoFailed(false), [photoSrc]);
  const headingId = React.useId();

  return (
    <aside
      aria-labelledby={headingId}
      className={cn("flex min-h-0 flex-col bg-background", className)}
      data-slot="person-panel"
      {...rest}
    >
      <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-border ps-4 pe-2">
        <h2 className="min-w-0 flex-1 truncate text-[16px] font-bold" id={headingId}>
          {heading}
        </h2>
        <button
          aria-label={closeLabel}
          className="inline-flex size-8 items-center justify-center rounded-md text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-11"
          onClick={onClose}
          title={closeLabel}
          type="button"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-4">
        <div className="mx-auto aspect-square w-full max-w-[240px] overflow-hidden rounded-xl bg-surface-2">
          {photoSrc && !photoFailed ? (
            // eslint-disable-next-line @next/next/no-img-element -- authenticated avatar proxy
            <img
              alt=""
              className="size-full object-cover"
              onError={() => setPhotoFailed(true)}
              src={photoSrc}
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-full items-center justify-center text-[56px] font-semibold text-secondary-foreground"
            >
              {initials(name)}
            </span>
          )}
        </div>
        <div className="mt-4 flex flex-col gap-1">
          <p className="text-[20px] font-bold leading-7 text-foreground" dir="auto">
            {name}
          </p>
          {title ? (
            <p className="text-[14px] leading-5 text-secondary-foreground" dir="auto">
              {title}
            </p>
          ) : null}
        </div>
        {loading ? (
          <div className="mt-3 flex flex-col gap-2" aria-hidden="true">
            <span className="h-4 w-32 rounded bg-surface-2" />
            <span className="h-4 w-40 rounded bg-surface-2" />
          </div>
        ) : error ? (
          <p className="mt-3 text-[13px] text-muted-foreground" role="alert">
            {error}
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2 text-[14px] text-foreground">
            {presence ? (
              <li className="flex items-center gap-2.5">
                <span className="flex size-4 items-center justify-center" aria-hidden="true">
                  <span className={cn("size-2.5 rounded-full", presenceDot[presence])} />
                </span>
                <span>{presenceLabel}</span>
              </li>
            ) : null}
            {statusText ? (
              <li className="ps-[26px] text-secondary-foreground" dir="auto">
                {statusText}
              </li>
            ) : null}
            {localTime ? (
              <li className="flex items-center gap-2.5">
                <Clock aria-hidden="true" className="size-4 text-muted-foreground" />
                <span className="tabular-nums">{localTime}</span>
              </li>
            ) : null}
          </ul>
        )}
        {actions ? <div className="mt-4 flex flex-wrap gap-2 [&>*]:flex-1">{actions}</div> : null}
        {email ? (
          <section className="mt-6 border-t border-border pt-4">
            <h3 className="text-[14px] font-bold text-foreground">{contactHeading}</h3>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-secondary-foreground">
                <Mail aria-hidden="true" className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[12px] text-muted-foreground">{emailLabel}</p>
                <a
                  className="block truncate text-[14px] text-(--link,var(--primary)) hover:underline"
                  href={`mailto:${email}`}
                >
                  {email}
                </a>
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </aside>
  );
}
