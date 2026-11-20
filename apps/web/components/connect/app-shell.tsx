"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  FileText,
  Home,
  Menu,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  Video,
  X,
} from "lucide-react";
import { toast } from "@openmeet/ui";
import { useEffect, useState, type ReactNode } from "react";
import { ConnectLogo } from "@/components/connect/connect-logo";
import { GlobalSearchDialog } from "@/components/global-search-dialog";
import { NotificationCenter } from "@/components/notification-center";
import { SidebarStatusControl } from "@/components/sidebar-status-control";

interface ConnectAppShellUser {
  email: string;
  image: string | null;
  name: string;
  personalRoomSlug: string;
}

interface ConnectAppShellProps {
  children: ReactNode;
  isAdmin: boolean;
  user: ConnectAppShellUser;
}

type NavigationItem = {
  href: string;
  icon: typeof Home;
  label: string;
};

const PRIMARY_NAVIGATION: readonly NavigationItem[] = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/chat", icon: MessageSquare, label: "Chat" },
  { href: "/calendar", icon: CalendarDays, label: "Calendar" },
  { href: "/meetings", icon: Video, label: "Meetings" },
  { href: "/notes", icon: FileText, label: "Notes" },
  { href: "/recordings", icon: Video, label: "Recordings" },
];

const SECONDARY_NAVIGATION: readonly NavigationItem[] = [
  { href: "/todos", icon: CheckSquare, label: "Todos" },
  { href: "/admin", icon: ShieldCheck, label: "Organization admin" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

function toShareUrl(path: string) {
  if (typeof window === "undefined") return path;
  return new URL(path, window.location.origin).toString();
}

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return;
  } catch {
    const textArea = document.createElement("textarea");
    textArea.value = value;
    textArea.setAttribute("readonly", "");
    textArea.style.opacity = "0";
    textArea.style.position = "fixed";
    document.body.append(textArea);
    textArea.select();
    document.execCommand("copy");
    textArea.remove();
  }
}

function pageTitle(pathname: string) {
  if (pathname === "/") return "Home";
  if (pathname === "/chat") return "Chat";
  if (pathname === "/calendar") return "Calendar";
  if (pathname === "/meetings") return "Meetings";
  if (pathname === "/notes") return "Notes";
  if (pathname === "/recordings") return "Recordings";
  if (pathname === "/todos") return "Todos";
  if (pathname.startsWith("/admin")) return "Organization admin";
  if (pathname === "/settings/agents") return "Agent settings";
  if (pathname.startsWith("/settings")) return "Settings";
  if (pathname.startsWith("/m/") && pathname.endsWith("/notes")) return "Meeting notes";
  if (pathname.startsWith("/m/")) return "Meeting";
  return "OpenMeet";
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/meetings") return pathname === "/meetings" || pathname.startsWith("/m/");
  if (href === "/settings") return pathname.startsWith("/settings");
  return pathname === href || pathname.startsWith(`${href}/`);
}

function ConnectNavigation({
  closeOnNavigate,
  isAdmin,
  pathname,
}: {
  closeOnNavigate?: () => void;
  isAdmin: boolean;
  pathname: string;
}) {
  const secondaryItems = SECONDARY_NAVIGATION.filter(
    (item) => item.href !== "/admin" || isAdmin,
  );

  return (
    <nav aria-label="Primary" className="connect-shell-navigation">
      {PRIMARY_NAVIGATION.map((item) => (
        <ConnectNavigationLink
          closeOnNavigate={closeOnNavigate}
          item={item}
          key={item.href}
          pathname={pathname}
        />
      ))}
      <div aria-hidden="true" className="connect-shell-navigation-divider" />
      {secondaryItems.map((item) => (
        <ConnectNavigationLink
          closeOnNavigate={closeOnNavigate}
          item={item}
          key={item.href}
          pathname={pathname}
        />
      ))}
    </nav>
  );
}

function ConnectNavigationLink({
  closeOnNavigate,
  item,
  pathname,
}: {
  closeOnNavigate?: () => void;
  item: NavigationItem;
  pathname: string;
}) {
  const active = isActive(pathname, item.href);
  const Icon = item.icon;

  return (
    <Link
      aria-current={active ? "page" : undefined}
      className="connect-shell-nav-item"
      href={item.href}
      onClick={closeOnNavigate}
      title={item.label}
    >
      <Icon aria-hidden="true" className="size-[1.0625rem] shrink-0" strokeWidth={1.8} />
      <span className="connect-shell-label">{item.label}</span>
    </Link>
  );
}

function PersonalRoomCard({ personalRoomPath }: { personalRoomPath: string }) {
  async function copyPersonalRoom() {
    await copyText(toShareUrl(personalRoomPath));
    toast.success("Meeting link copied", { duration: 1600 });
  }

  return (
    <div className="connect-shell-personal-room">
      <div className="flex min-w-0 items-center gap-2">
        <Video aria-hidden="true" className="size-3.5 shrink-0 text-primary" strokeWidth={1.9} />
        <span className="connect-shell-personal-room-label">Personal room</span>
      </div>
      <span className="connect-shell-personal-room-path">{personalRoomPath}</span>
      <button className="connect-shell-copy-link" onClick={() => void copyPersonalRoom()} type="button">
        Copy link
      </button>
    </div>
  );
}

function AccountControl({ user }: { user: ConnectAppShellUser }) {
  return (
    <div className="connect-shell-account">
      <div className="portal-sidebar-avatar-wrap">
        <SidebarStatusControl avatarUrl={user.image} userName={user.name} />
      </div>
      <div className="connect-shell-account-copy">
        <span className="connect-shell-account-name" dir="auto">{user.name}</span>
        <span className="connect-shell-account-email" dir="auto">{user.email}</span>
      </div>
    </div>
  );
}

export function ConnectAppShell({ children, isAdmin, user }: ConnectAppShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const personalRoomPath = `/m/${user.personalRoomSlug}`;

  useEffect(() => {
    const openSearch = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", openSearch);
    return () => window.removeEventListener("keydown", openSearch);
  }, []);

  useEffect(() => {
    if (!mobileNavigationOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileNavigationOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileNavigationOpen]);

  return (
    <div className="connect-app-shell">
      <a className="portal-skip-link" href="#portal-main-content">
        Skip to main content
      </a>

      <aside
        aria-label="OpenMeet navigation"
        className="connect-shell-sidebar"
        data-collapsed={String(collapsed)}
      >
        <div className="connect-shell-brand">
          <button
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            className="connect-shell-brand-button"
            onClick={() => setCollapsed((value) => !value)}
            title={collapsed ? "Expand navigation" : "Collapse navigation"}
            type="button"
          >
            <ConnectLogo className="size-8" />
          </button>
          <span className="connect-shell-wordmark">OpenMeet</span>
          <button
            aria-label="Collapse navigation"
            className="connect-shell-collapse-button connect-shell-label"
            onClick={() => setCollapsed(true)}
            title="Collapse navigation"
            type="button"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </button>
        </div>

        <ConnectNavigation isAdmin={isAdmin} pathname={pathname} />

        <footer className="connect-shell-footer">
          <div className="connect-shell-utilities">
            <button
              aria-label="Search OpenMeet"
              className="connect-shell-utility"
              onClick={() => setSearchOpen(true)}
              title="Search (⌘K)"
              type="button"
            >
              <Search aria-hidden="true" className="size-[1.0625rem] shrink-0" strokeWidth={1.8} />
              <span className="connect-shell-label">Search</span>
              <kbd className="connect-shell-shortcut connect-shell-label">⌘K</kbd>
            </button>
            <div className="connect-shell-notifications portal-sidebar-bell">
              <NotificationCenter navLabel="Notifications" />
            </div>
          </div>
          <PersonalRoomCard personalRoomPath={personalRoomPath} />
          <AccountControl user={user} />
        </footer>
      </aside>

      <div className="connect-mobile-appbar">
        <button
          aria-expanded={mobileNavigationOpen}
          aria-label="Open navigation"
          className="connect-mobile-appbar-button"
          onClick={() => setMobileNavigationOpen(true)}
          type="button"
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>
        <div className="connect-mobile-appbar-brand">
          <ConnectLogo className="size-7" />
          <span>{pageTitle(pathname)}</span>
        </div>
        <button
          aria-label="Search OpenMeet"
          className="connect-mobile-appbar-button"
          onClick={() => setSearchOpen(true)}
          type="button"
        >
          <Search aria-hidden="true" className="size-5" />
        </button>
      </div>

      {mobileNavigationOpen ? (
        <div
          className="connect-mobile-navigation-backdrop"
          onClick={() => setMobileNavigationOpen(false)}
          role="presentation"
        >
          <aside
            aria-label="Mobile navigation"
            aria-modal="true"
            className="connect-mobile-navigation-drawer"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="connect-mobile-navigation-header">
              <div className="connect-shell-brand">
                <ConnectLogo className="size-8" />
                <span className="connect-shell-wordmark">OpenMeet</span>
              </div>
              <button
                aria-label="Close navigation"
                className="connect-mobile-close-button"
                onClick={() => setMobileNavigationOpen(false)}
                type="button"
              >
                <X aria-hidden="true" className="size-[1.125rem]" />
              </button>
            </div>
            <ConnectNavigation
              closeOnNavigate={() => setMobileNavigationOpen(false)}
              isAdmin={isAdmin}
              pathname={pathname}
            />
            <div className="connect-mobile-navigation-footer">
              <PersonalRoomCard personalRoomPath={personalRoomPath} />
              <AccountControl user={user} />
            </div>
          </aside>
        </div>
      ) : null}

      <main className="connect-app-shell-content" id="portal-main-content" tabIndex={-1}>
        {children}
      </main>

      <GlobalSearchDialog onOpenChange={setSearchOpen} open={searchOpen} />
    </div>
  );
}
