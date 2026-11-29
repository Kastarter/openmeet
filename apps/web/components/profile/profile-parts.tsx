"use client";

import { EN_DISPLAY_LOCALE } from "@/lib/display-locale";
import { Button, DropdownMenu, toast } from "@openmeet/ui";
import { ChevronDown } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import {
  PRESENCE_OPTIONS,
  presenceOption,
  type usePresence,
} from "@/components/profile/use-presence";

export interface ProfileSummary {
  avatarUrl: string | null;
  createdAt: string | null;
  department: string | null;
  email: string;
  jobTitle: string | null;
  managerName: string | null;
  name: string;
  timeZone: string | null;
}

/** One quiet "Saved" toast, replaced rather than stacked when saves follow each other. */
export function notifySaved(message = "Saved") {
  toast.success(message, { duration: 1500, id: "openmeet-autosave" });
}

export function formatJoined(isoDate: string | null) {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  // Fixed locale + UTC so the server and client render identical text.
  return new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC", year: "numeric" }).format(parsed);
}

/** "Asia/Riyadh (GMT+3)", derived from the stored zone, not the viewer's clock. */
export function formatTimeZone(zone: string | null) {
  if (!zone) return null;
  try {
    const offset = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "shortOffset" })
      .formatToParts(new Date())
      .find((part) => part.type === "timeZoneName")?.value;
    return offset ? `${zone.replace(/_/g, " ")} (${offset})` : zone;
  } catch {
    return zone;
  }
}

/** The member's current local time, rendered after mount to avoid a hydration mismatch. */
export function useLocalTime(zone: string | null) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => {
    if (!zone) return;
    const update = () => {
      try {
        setValue(
          new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, { hour: "numeric", minute: "2-digit", timeZone: zone }).format(new Date()),
        );
      } catch {
        setValue(null);
      }
    };
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, [zone]);
  return value;
}

export function PresenceDot({ className }: { className: string }) {
  return <span aria-hidden="true" className={`inline-block size-2 shrink-0 rounded-full ${className}`} />;
}

/** Availability chooser: a small button showing the current state. */
export function PresenceMenu({ presence }: { presence: ReturnType<typeof usePresence> }) {
  const current = presenceOption(presence.status);
  if (!presence.available) return null;
  return (
    <DropdownMenu.Simple
      trigger={
        <Button
          appearance="outline"
          aria-label={`Availability: ${current.label}. Change`}
          className="min-h-9 gap-2 max-sm:min-h-11"
          endIcon={<ChevronDown className="size-3.5 text-muted-foreground" />}
          size="sm"
          startIcon={<PresenceDot className={current.dotClassName} />}
          variant="secondary"
        >
          {current.label}
        </Button>
      }
    >
      <DropdownMenu.Popup align="start" width="sm">
        <DropdownMenu.Items>
          <DropdownMenu.Label>Set availability</DropdownMenu.Label>
          {PRESENCE_OPTIONS.map((option) => (
            <DropdownMenu.Item
              icon={<PresenceDot className={option.dotClassName} />}
              key={option.value}
              onClick={() => void presence.setStatus(option.value)}
              shortcut={presence.status === option.value ? "✓" : undefined}
            >
              {option.label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Items>
      </DropdownMenu.Popup>
    </DropdownMenu.Simple>
  );
}

function DetailItem({ label, value }: { label: string; value: ReactNode | null }) {
  return (
    <div className="grid grid-cols-1 items-baseline gap-0.5 py-2.5 @md:grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)] @md:gap-4">
      <dt className="text-[13px] text-muted-foreground">{label}</dt>
      <dd className={value ? "min-w-0 truncate text-sm text-foreground" : "text-sm text-muted-foreground"}>
        {value ?? "Not set"}
      </dd>
    </div>
  );
}

export function ProfileDetails({ profile, compact = false }: { profile: ProfileSummary; compact?: boolean }) {
  const localTime = useLocalTime(profile.timeZone);
  const zone = formatTimeZone(profile.timeZone);
  return (
    <dl className="@container m-0 flex flex-col divide-y divide-border-subtle">
      <DetailItem
        label="Email"
        value={
          <a className="text-foreground underline-offset-2 hover:underline" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
        }
      />
      {compact ? null : <DetailItem label="Job title" value={profile.jobTitle} />}
      {compact ? null : <DetailItem label="Department" value={profile.department} />}
      <DetailItem label="Manager" value={profile.managerName} />
      <DetailItem
        label="Local time"
        value={zone ? (localTime ? `${localTime} · ${zone}` : zone) : null}
      />
      <DetailItem label="Member since" value={formatJoined(profile.createdAt)} />
    </dl>
  );
}
