"use client";

import {
  AlertDialog,
  Avatar,
  Button,
  DropdownMenu,
  NavAccountMenu,
  NavAccountMenuContent,
  NavAccountMenuFooter,
  NavAccountMenuHeader,
  NavAccountMenuItem,
  NavAccountMenuSection,
  NavAccountMenuSeparator,
  NavAccountMenuThemeSwitch,
  NavAccountMenuTrigger,
  toast,
  useSidebar,
  useThemeOptional,
} from "@openmeet/ui";
import {
  ChevronRight,
  Circle,
  HelpCircle,
  LogOut,
  Settings,
  ShieldCheck,
  UserCircle,
  Video,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { logoutAction } from "@/app/actions";

type AppUser = {
  email: string;
  image: string | null;
  name: string;
  personalRoomSlug: string;
};

/**
 * Presence states shared with the real messaging presence seam
 * (`GET`/`PATCH /api/messaging/status`). These are the same four values the
 * legacy `SidebarStatusControl` writes, so both surfaces stay consistent.
 */
type PresenceStatus = "away" | "busy" | "offline" | "online";

const AVAILABILITY_OPTIONS: readonly {
  iconClassName: string;
  label: string;
  value: PresenceStatus;
}[] = [
  {
    iconClassName: "fill-success text-success",
    label: "Available",
    value: "online",
  },
  {
    iconClassName: "fill-destructive text-destructive",
    label: "Busy",
    value: "busy",
  },
  {
    iconClassName: "fill-warning text-warning",
    label: "Away",
    value: "away",
  },
  {
    iconClassName: "fill-muted-foreground text-muted-foreground",
    label: "Appear offline",
    value: "offline",
  },
];

function isPresenceStatus(value: unknown): value is PresenceStatus {
  return (
    value === "online" ||
    value === "away" ||
    value === "busy" ||
    value === "offline"
  );
}

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return;
  } catch {
    const textArea = document.createElement("textarea");
    textArea.value = value;
    textArea.setAttribute("readonly", "");
    textArea.classList.add("sr-only");
    document.body.append(textArea);
    textArea.select();
    document.execCommand("copy");
    textArea.remove();
  }
}

function toShareUrl(path: string) {
  return new URL(path, window.location.origin).toString();
}

export function SidebarAccountMenu({ isAdmin, user }: { isAdmin: boolean; user: AppUser }) {
  const router = useRouter();
  const { state } = useSidebar();
  const themeContext = useThemeOptional();
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [presenceAvailable, setPresenceAvailable] = useState(false);
  const [presence, setPresence] = useState<PresenceStatus>("offline");
  const statusTextRef = useRef("");
  const personalRoomPath = `/m/${user.personalRoomSlug}`;

  // Real presence seam: the same endpoint the messaging status control uses, so
  // availability chosen here is the workspace-wide Rocket.Chat presence rather
  // than browser-local state.
  useEffect(() => {
    const controller = new AbortController();

    void (async () => {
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
        if (isPresenceStatus(payload.data?.status)) {
          setPresence(payload.data.status);
        }
        statusTextRef.current = payload.data?.statusText ?? "";
        setPresenceAvailable(true);
      } catch {
        if (!controller.signal.aborted) {
          setPresenceAvailable(false);
        }
      }
    })();

    return () => controller.abort();
  }, []);

  const updateAvailability = useCallback(
    async (next: PresenceStatus) => {
      const previous = presence;
      if (next === previous) return;
      setPresence(next);
      try {
        const response = await fetch("/api/messaging/status", {
          body: JSON.stringify({
            status: next,
            statusText: statusTextRef.current,
          }),
          headers: { "content-type": "application/json" },
          method: "PATCH",
        });
        if (!response.ok) {
          throw new Error(`status update failed: ${response.status}`);
        }
        const payload = (await response.json()) as {
          data?: { status?: string; statusText?: string };
        };
        if (isPresenceStatus(payload.data?.status)) {
          setPresence(payload.data.status);
        }
        statusTextRef.current = payload.data?.statusText ?? statusTextRef.current;
      } catch {
        setPresence(previous);
        toast.error("Could not update your availability");
      }
    },
    [presence],
  );

  const currentAvailability =
    AVAILABILITY_OPTIONS.find((option) => option.value === presence) ??
    AVAILABILITY_OPTIONS[0];

  async function copyPersonalRoom() {
    await copyText(toShareUrl(personalRoomPath));
    toast.success("Meeting link copied", { duration: 1600 });
  }

  const isDark = themeContext?.resolvedTheme === "dark";

  return (
    <NavAccountMenu type="simple">
      <NavAccountMenuTrigger
        avatar={
          <Avatar
            alt={user.name}
            fallback={user.name}
            indicator={presenceAvailable ? presence : undefined}
            shape="rounded"
            size="sm"
            src={user.image ?? undefined}
          />
        }
        className="border-0 bg-transparent p-0 hover:bg-transparent"
        compact={state === "collapsed"}
        email={user.email}
        name={user.name}
      />
      <NavAccountMenuContent align="end" side="right">
        <NavAccountMenuHeader subtitle={user.email} title={user.name} />
        {presenceAvailable ? (
          <>
            <NavAccountMenuSeparator />
            <NavAccountMenuSection>
              <DropdownMenu.Simple
                trigger={
                  <Button
                    appearance="ghost"
                    aria-label={`Availability: ${currentAvailability.label}`}
                    className="w-full justify-start"
                    endIcon={<ChevronRight className="ml-auto size-4" />}
                    size="sm"
                    startIcon={
                      <Circle className={`size-3.5 ${currentAvailability.iconClassName}`} />
                    }
                    variant="secondary"
                  >
                    Availability
                  </Button>
                }
              >
                <DropdownMenu.Popup align="end" side="right" width="sm">
                  <DropdownMenu.Items>
                    <DropdownMenu.Label>Availability</DropdownMenu.Label>
                    {AVAILABILITY_OPTIONS.map((option) => (
                      <DropdownMenu.Item
                        icon={<Circle className={`size-3.5 ${option.iconClassName}`} />}
                        key={option.value}
                        onClick={() => void updateAvailability(option.value)}
                        shortcut={presence === option.value ? "✓" : undefined}
                      >
                        {option.label}
                      </DropdownMenu.Item>
                    ))}
                  </DropdownMenu.Items>
                </DropdownMenu.Popup>
              </DropdownMenu.Simple>
            </NavAccountMenuSection>
          </>
        ) : null}
        <NavAccountMenuSeparator />
        <NavAccountMenuSection>
          <NavAccountMenuItem icon={<UserCircle />} onSelect={() => router.push("/profile")}>
            Profile
          </NavAccountMenuItem>
          <NavAccountMenuItem icon={<Settings />} onSelect={() => router.push("/settings")}>
            Settings
          </NavAccountMenuItem>
          {isAdmin ? (
            <NavAccountMenuItem icon={<ShieldCheck />} onSelect={() => router.push("/admin")}>
              Organization admin
            </NavAccountMenuItem>
          ) : null}
          <NavAccountMenuItem icon={<HelpCircle />} onSelect={() => router.push("/support")}>
            Help
          </NavAccountMenuItem>
        </NavAccountMenuSection>
        <NavAccountMenuSeparator />
        <NavAccountMenuSection>
          <NavAccountMenuItem
            icon={<Video />}
            onSelect={() => void copyPersonalRoom()}
            shortcut="Copy link"
          >
            Personal room
          </NavAccountMenuItem>
        </NavAccountMenuSection>
        <NavAccountMenuSeparator />
        <NavAccountMenuSection>
          <NavAccountMenuThemeSwitch
            checked={isDark}
            label={isDark ? "Dark mode" : "Light mode"}
            onCheckedChange={(checked) => themeContext?.setTheme(checked ? "dark" : "light")}
            size="sm"
            variant="theme-switch"
          />
        </NavAccountMenuSection>
        <NavAccountMenuSeparator />
        <NavAccountMenuFooter>
          <Button
            className="w-full gap-2"
            onClick={() => setSignOutOpen(true)}
            shape="rounded"
            variant="primary"
          >
            <LogOut className="size-4" />
            Sign out
          </Button>
        </NavAccountMenuFooter>
      </NavAccountMenuContent>

      <AlertDialog onOpenChange={setSignOutOpen} open={signOutOpen}>
        <AlertDialog.Popup size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>Sign out of OpenMeet?</AlertDialog.Title>
            <AlertDialog.Description>
              You&apos;ll need to sign in again to start or join meetings, chat, and calendar
              events.
            </AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel appearance="outline" shape="rounded" size="md" variant="secondary">
              Cancel
            </AlertDialog.Cancel>
            <form action={logoutAction}>
              <AlertDialog.Action
                appearance="solid"
                shape="rounded"
                size="md"
                type="submit"
                variant="destructive"
              >
                Sign out
              </AlertDialog.Action>
            </form>
          </AlertDialog.Footer>
        </AlertDialog.Popup>
      </AlertDialog>
    </NavAccountMenu>
  );
}
