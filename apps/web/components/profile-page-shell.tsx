"use client";

import {
  Avatar,
  Badge,
  Button,
  Card,
  DropdownMenu,
  Separator,
} from "@openmeet/ui";
import {
  Briefcase,
  Building2,
  Calendar,
  Circle,
  Clock,
  LoaderCircle,
  Mail,
  Pencil,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { PageChrome } from "@/components/connect/app-layout";

/**
 * Presence values are the same four the portal already speaks to Rocket.Chat
 * through `/api/messaging/status`. This surface deliberately reuses that seam
 * (the sidebar status control uses it too) instead of keeping a second,
 * local-only notion of availability.
 */
type PresenceStatus = "away" | "busy" | "offline" | "online";

interface PresenceOption {
  iconClassName: string;
  label: string;
  value: PresenceStatus;
}

const PRESENCE_OPTIONS: readonly PresenceOption[] = [
  { iconClassName: "fill-success text-success", label: "Available", value: "online" },
  { iconClassName: "fill-destructive text-destructive", label: "Busy", value: "busy" },
  { iconClassName: "fill-warning text-warning", label: "Away", value: "away" },
  {
    iconClassName: "fill-muted-foreground text-muted-foreground",
    label: "Appear offline",
    value: "offline",
  },
];

export interface ProfilePageProfile {
  avatarUrl: string | null;
  createdAt: string | null;
  department: string | null;
  email: string;
  jobTitle: string | null;
  managerName: string | null;
  name: string;
  timeZone: string | null;
}

const NOT_SET = "Not set";

function formatJoined(isoDate: string | null) {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  // Fixed locale + UTC so the server and client render identical text.
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  }).format(parsed);
}

/**
 * Renders "Asia/Riyadh (GMT+3)". The offset is derived from the stored IANA
 * zone rather than from the viewer's clock, so the server and client agree.
 */
function formatTimeZone(zone: string | null) {
  if (!zone) return null;
  try {
    const offset = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      timeZoneName: "shortOffset",
    })
      .formatToParts(new Date())
      .find((part) => part.type === "timeZoneName")?.value;
    return offset ? `${zone} (${offset})` : zone;
  } catch {
    return zone;
  }
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string | null;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-secondary-foreground">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p
          className={
            value
              ? "truncate text-sm font-medium text-foreground"
              : "truncate text-sm text-muted-foreground"
          }
          title={value ?? undefined}
        >
          {value ?? NOT_SET}
        </p>
      </div>
    </div>
  );
}

function PreferenceLink({
  label,
  onNavigate,
}: {
  label: string;
  onNavigate: () => void;
}) {
  return (
    <button
      className="flex min-h-11 w-full items-center justify-between rounded-lg px-3 py-2.5 text-start text-sm text-foreground transition-colors hover:bg-accent"
      onClick={onNavigate}
      type="button"
    >
      <span>{label}</span>
      <Badge color="secondary" size="sm" variant="soft">
        Settings
      </Badge>
    </button>
  );
}

export function ProfilePageShell({ profile }: { profile: ProfilePageProfile }) {
  const router = useRouter();
  const [presenceAvailable, setPresenceAvailable] = useState<boolean | null>(null);
  const [presence, setPresence] = useState<PresenceStatus>("offline");
  const [statusText, setStatusText] = useState("");
  const [pending, setPending] = useState(false);
  const [presenceError, setPresenceError] = useState(false);
  const timeZoneLabel = useMemo(
    () => formatTimeZone(profile.timeZone),
    [profile.timeZone],
  );

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const response = await fetch("/api/messaging/status", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          setPresenceAvailable(false);
          return;
        }
        const payload = (await response.json()) as {
          data?: { status?: string; statusText?: string };
        };
        const status = payload.data?.status;
        if (
          status === "online" ||
          status === "away" ||
          status === "busy" ||
          status === "offline"
        ) {
          setPresence(status);
        }
        setStatusText(payload.data?.statusText ?? "");
        setPresenceAvailable(true);
      } catch {
        if (!controller.signal.aborted) setPresenceAvailable(false);
      }
    })();

    return () => controller.abort();
  }, []);

  async function updatePresence(next: PresenceStatus) {
    if (pending || presence === next) return;
    setPending(true);
    setPresenceError(false);
    try {
      const response = await fetch("/api/messaging/status", {
        body: JSON.stringify({ status: next, statusText }),
        headers: { "content-type": "application/json" },
        method: "PATCH",
      });
      if (!response.ok) throw new Error(`status update failed: ${response.status}`);
      const payload = (await response.json()) as {
        data?: { status?: PresenceStatus; statusText?: string };
      };
      setPresence(payload.data?.status ?? next);
      setStatusText(payload.data?.statusText ?? statusText);
    } catch {
      setPresenceError(true);
    } finally {
      setPending(false);
    }
  }

  const currentPresence =
    PRESENCE_OPTIONS.find((option) => option.value === presence) ?? PRESENCE_OPTIONS[3];
  const roleLine = [profile.jobTitle, profile.department].filter(Boolean).join(" · ");

  return (
    <>
      <PageChromeHeader />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr] lg:items-start">
        <Card padding="md">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <Avatar
              alt={profile.name}
              fallback={profile.name}
              indicator={presenceAvailable ? presence : undefined}
              size="2xl"
              src={profile.avatarUrl ?? undefined}
            />
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-semibold text-foreground">{profile.name}</h2>
              <p className="text-sm text-secondary-foreground">
                {roleLine || "Add your job title in Settings"}
              </p>
              {presenceAvailable ? (
                <div className="mt-2">
                  <DropdownMenu.Simple
                    trigger={
                      <Button
                        appearance="outline"
                        aria-label={`Availability: ${currentPresence.label}`}
                        disabled={pending}
                        size="sm"
                        startIcon={
                          pending ? (
                            <LoaderCircle className="size-3.5 animate-spin" />
                          ) : (
                            <Circle className={`size-3.5 ${currentPresence.iconClassName}`} />
                          )
                        }
                        variant="secondary"
                      >
                        {currentPresence.label}
                      </Button>
                    }
                  >
                    <DropdownMenu.Popup align="start" width="sm">
                      <DropdownMenu.Items>
                        <DropdownMenu.Label>Set availability</DropdownMenu.Label>
                        {PRESENCE_OPTIONS.map((option) => (
                          <DropdownMenu.Item
                            icon={<Circle className={`size-3.5 ${option.iconClassName}`} />}
                            key={option.value}
                            onClick={() => void updatePresence(option.value)}
                            shortcut={presence === option.value ? "✓" : undefined}
                          >
                            {option.label}
                          </DropdownMenu.Item>
                        ))}
                      </DropdownMenu.Items>
                    </DropdownMenu.Popup>
                  </DropdownMenu.Simple>
                  {statusText ? (
                    <p className="mt-1.5 text-xs text-muted-foreground" dir="auto">
                      {statusText}
                    </p>
                  ) : null}
                  {presenceError ? (
                    <p className="mt-1.5 text-xs text-destructive" role="alert">
                      Could not update your availability. Try again.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
            <Button
              appearance="outline"
              onClick={() => router.push("/settings")}
              size="sm"
              startIcon={<Pencil className="size-4" />}
              variant="secondary"
            >
              Edit profile
            </Button>
          </div>

          <Separator className="my-5" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DetailRow
              icon={<Mail aria-hidden="true" className="size-4" />}
              label="Email"
              value={profile.email}
            />
            <DetailRow
              icon={<Briefcase aria-hidden="true" className="size-4" />}
              label="Job title"
              value={profile.jobTitle}
            />
            <DetailRow
              icon={<Building2 aria-hidden="true" className="size-4" />}
              label="Department"
              value={profile.department}
            />
            <DetailRow
              icon={<Users aria-hidden="true" className="size-4" />}
              label="Manager"
              value={profile.managerName}
            />
            <DetailRow
              icon={<Clock aria-hidden="true" className="size-4" />}
              label="Time zone"
              value={timeZoneLabel}
            />
            <DetailRow
              icon={<Calendar aria-hidden="true" className="size-4" />}
              label="Member since"
              value={formatJoined(profile.createdAt)}
            />
          </div>
        </Card>

        <Card padding="md">
          <Card.Header>
            <Card.Title>Preferences</Card.Title>
            <Card.Description>Quick links to update how you work.</Card.Description>
          </Card.Header>
          <Card.Content className="grid gap-1" padding="none">
            <PreferenceLink
              label="Audio & video devices"
              onNavigate={() => router.push("/settings")}
            />
            <PreferenceLink
              label="Notification preferences"
              onNavigate={() => router.push("/settings")}
            />
            <PreferenceLink
              label="Account & security"
              onNavigate={() => router.push("/settings")}
            />
          </Card.Content>
        </Card>
      </div>
    </>
  );
}

function PageChromeHeader() {
  return (
    <PageChrome
      bodyClassName="overflow-y-auto"
      header={
        <div>
          <h1 className="text-display-xs font-semibold tracking-tight text-foreground">
            Profile
          </h1>
          <p className="mt-1 text-sm text-secondary-foreground">
            How you appear to your team across OpenMeet.
          </p>
        </div>
      }
      pageTitle="Profile"
    />
  );
}
