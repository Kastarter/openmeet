"use client";

import {
  AlertDialog,
  Avatar,
  Button,
  DropdownMenu,
  NavAccountMenu,
  NavAccountMenuContent,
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
  HelpCircle,
  LogOut,
  MonitorDown,
  Settings,
  ShieldCheck,
  UserCircle,
  Video,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

/** Where "Download desktop app" points. Self-hosters can point it at their own build. */
const DESKTOP_DOWNLOAD_URL =
  process.env.NEXT_PUBLIC_OPENMEET_DESKTOP_DOWNLOAD_URL ||
  "https://github.com/Kastarter/openmeet/releases/latest";

/** The desktop shell's bridge marks the page; the app itself needs no download link. */
const inDesktopApp = () => document.documentElement.dataset.openmeetDesktop === "1";
const noSubscription = () => () => {};
const notDesktopOnServer = () => false;
import { clearChatDrafts } from "@/components/messaging/workspace-cache";
import { logoutAction } from "@/app/actions";
import { PresenceDot } from "@/components/profile/profile-parts";
import { ProfileSheet } from "@/components/profile/profile-sheet";
import { PRESENCE_OPTIONS, presenceOption, usePresence } from "@/components/profile/use-presence";

type AppUser = {
  email: string;
  image: string | null;
  name: string;
  personalRoomSlug: string;
  teamName?: string;
};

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
  const desktopApp = useSyncExternalStore(noSubscription, inDesktopApp, notDesktopOnServer);
  const { state } = useSidebar();
  const themeContext = useThemeOptional();
  const [signOutOpen, setSignOutOpen] = useState(false);
  const presence = usePresence();
  const [profileOpen, setProfileOpen] = useState(false);
  const personalRoomPath = `/m/${user.personalRoomSlug}`;
  const presenceAvailable = presence.available === true;
  const currentAvailability = presenceOption(presence.status);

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
            indicator={presenceAvailable ? presence.status : undefined}
            shape="rounded"
            size="sm"
            src={user.image ?? undefined}
          />
        }
        className="min-h-11 border-0 bg-transparent p-0 hover:bg-transparent"
        compact={state === "collapsed"}
        email={user.teamName ?? user.email}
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
                    className="w-full justify-start pointer-coarse:min-h-11"
                    endIcon={<ChevronRight className="ml-auto size-4" />}
                    size="sm"
                    startIcon={<PresenceDot className={currentAvailability.dotClassName} />}
                    variant="secondary"
                  >
                    Availability
                  </Button>
                }
              >
                <DropdownMenu.Popup align="end" side="right" width="sm">
                  <DropdownMenu.Items>
                    <DropdownMenu.Label>Availability</DropdownMenu.Label>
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
            </NavAccountMenuSection>
          </>
        ) : null}
        <NavAccountMenuSeparator />
        <NavAccountMenuSection>
          <NavAccountMenuItem icon={<UserCircle />} onSelect={() => setProfileOpen(true)}>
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
          {desktopApp ? null : (
            <NavAccountMenuItem
              icon={<MonitorDown />}
              onSelect={() => window.open(DESKTOP_DOWNLOAD_URL, "_blank", "noopener,noreferrer")}
            >
              Download desktop app
            </NavAccountMenuItem>
          )}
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
            label="Dark mode"
            onCheckedChange={(checked) => themeContext?.setTheme(checked ? "dark" : "light")}
            size="sm"
            variant="theme-switch"
          />
        </NavAccountMenuSection>
        <NavAccountMenuSeparator />
        <NavAccountMenuSection>
          <NavAccountMenuItem icon={<LogOut />} onSelect={() => setSignOutOpen(true)}>
            Sign out
          </NavAccountMenuItem>
        </NavAccountMenuSection>
      </NavAccountMenuContent>

      <ProfileSheet
        fallback={{ email: user.email, image: user.image, name: user.name }}
        onOpenChange={setProfileOpen}
        open={profileOpen}
      />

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
            <form action={logoutAction} onSubmit={clearChatDrafts}>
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
