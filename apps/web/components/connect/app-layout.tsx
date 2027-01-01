"use client";

import { WorkspaceContext } from "@/components/connect/team-session";
import { ConnectLogo } from "@/components/connect/connect-logo";
import { PresenceEnabled } from "@/components/profile/use-presence";
import { GlobalSearch } from "@/components/connect/global-search";
import { SidebarAccountMenu } from "@/components/connect/sidebar-account-menu";
import { NotificationsBell } from "@/components/connect/notifications-bell";
import {
  AppShell,
  AppShellCard,
  AppShellMenuButton,
  AppSidebar,
  SidebarProvider,
  cn,
} from "@openmeet/ui";
import {
  Calendar,
  FileText,
  Home,
  MessageSquare,
  Shapes,
  Users,
  Video,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import type { PrefetchOptions } from "next/dist/shared/lib/app-router-context.shared-runtime";
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: <Home /> },
  { href: "/chat", label: "Chat", icon: <MessageSquare /> },
  { href: "/calendar", label: "Calendar", icon: <Calendar /> },
  { href: "/meetings", label: "Meetings", icon: <Video /> },
  { href: "/notes", label: "Notes", icon: <FileText /> },
  { href: "/spaces", label: "Spaces", icon: <Shapes /> },
];

type PageChrome = {
  bodyClassName?: string;
  bodyPadding?: "none" | "md";
  header?: ReactNode;
  headerActions?: ReactNode;
  pageTitle?: string;
  showToolbar?: boolean;
  toolbarClassName?: string;
};

const PageChromeContext = createContext<{
  setPageChrome: (chrome: PageChrome | null) => void;
} | null>(null);

/**
 * Lets a client page replace the shell's page chrome without creating a second
 * application shell. The Home prototype owns a custom header, while the other
 * portal routes continue to use the default route-derived toolbar.
 */
export function PageChrome({
  bodyClassName,
  bodyPadding,
  header,
  headerActions,
  pageTitle,
  showToolbar,
  toolbarClassName,
}: PageChrome) {
  const context = useContext(PageChromeContext);
  const chrome = useMemo(
    () => ({
      bodyClassName,
      bodyPadding,
      header,
      headerActions,
      pageTitle,
      showToolbar,
      toolbarClassName,
    }),
    [
      bodyClassName,
      bodyPadding,
      header,
      headerActions,
      pageTitle,
      showToolbar,
      toolbarClassName,
    ],
  );

  // Layout effect: the new page's chrome must be in place before the first
  // paint, or a section switch flashes the previous page's toolbar and padding.
  useLayoutEffect(() => {
    context?.setPageChrome(chrome);
    return () => context?.setPageChrome(null);
  }, [chrome, context]);

  return null;
}

function getPageTitle(pathname: string) {
  if (pathname === "/") return "Home";
  if (pathname === "/chat") return "Chat";
  if (pathname === "/calendar") return "Calendar";
  if (pathname === "/meetings") return "Meetings";
  if (pathname === "/notes") return "Notes";
  if (pathname === "/spaces") return "Spaces";
  if (pathname === "/recordings") return "Recordings";
  if (pathname === "/webinars") return "Webinars";
  if (pathname === "/todos") return "Todos";
  if (pathname.startsWith("/agents")) return "Agents & apps";
  if (pathname === "/teams") return "Teams";
  if (pathname.startsWith("/admin")) return "Organization admin";
  if (pathname === "/settings/agents") return "Agent settings";
  if (pathname.startsWith("/settings")) return "Settings";
  if (pathname.startsWith("/m/") && pathname.endsWith("/notes")) return "Meeting notes";
  if (pathname.startsWith("/m/")) return "Meeting";
  return "OpenMeet";
}

/**
 * A full prefetch: the whole page payload, so the click needs no server round
 * trip. Kept for `experimental.staleTimes.static` (30 s, next.config.ts).
 * Next.js skips prefetching in `next dev`, so this only shows in production.
 */
const FULL_PREFETCH = { kind: "full" } as unknown as PrefetchOptions;
const PREFETCH_TTL_MS = 30_000;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/meetings") return pathname === "/meetings" || pathname.startsWith("/m/");
  if (href === "/settings") return pathname.startsWith("/settings");
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppLayout({
  pageTitle,
  header,
  headerActions,
  showToolbar = true,
  bodyPadding = "md",
  bodyClassName,
  children,
  isAdmin,
  messagingEnabled = true,
  user,
}: {
  pageTitle?: string;
  header?: ReactNode;
  headerActions?: ReactNode;
  showToolbar?: boolean;
  bodyPadding?: "none" | "md";
  bodyClassName?: string;
  children: ReactNode;
  isAdmin: boolean;
  messagingEnabled?: boolean;
  user: {
    email: string;
    id: string;
    organizationId: string;
    image: string | null;
    name: string;
    personalRoomSlug: string;
    teamName?: string;
  };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [pageChrome, setPageChrome] = useState<PageChrome | null>(null);
  const [navigating, startNavigation] = useTransition();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const prefetchedAt = useRef(new Map<string, number>());

  // Hover, focus or press warms the destination, so the click itself rarely
  // waits on the server.
  const warm = useCallback(
    (href: string) => {
      const last = prefetchedAt.current.get(href) ?? 0;
      if (href === pathname || Date.now() - last < PREFETCH_TTL_MS) return;
      prefetchedAt.current.set(href, Date.now());
      router.prefetch(href, FULL_PREFETCH);
    },
    [pathname, router],
  );

  const navigate = useCallback(
    (href: string) => {
      if (href === pathname) return;
      // The rail highlights the destination at once; the old section stays
      // until the new one is ready (no full-panel skeleton in between).
      setPendingHref(href);
      startNavigation(() => router.push(href));
    },
    [pathname, router],
  );

  const activePath = navigating && pendingHref ? pendingHref : pathname;
  const resolvedPageTitle = pageChrome?.pageTitle ?? pageTitle ?? getPageTitle(pathname);
  const resolvedShowToolbar = pageChrome?.showToolbar ?? showToolbar;
  const resolvedBodyPadding = pageChrome?.bodyPadding ?? bodyPadding;
  const resolvedBodyClassName = pageChrome?.bodyClassName ?? bodyClassName;
  const resolvedHeader = pageChrome?.header ?? header;
  const resolvedHeaderActions = pageChrome?.headerActions ?? headerActions;
  const workspace = useMemo(
    () => user.teamName ? { accountId: user.id, organizationId: user.organizationId } : null,
    [user.id, user.organizationId, user.teamName],
  );
  const pageChromeContextValue = useMemo(
    () => ({ setPageChrome }),
    [setPageChrome],
  );

  return (
    <PageChromeContext.Provider value={pageChromeContextValue}>
      {/* With a page header, phones get the menu button in that header row
          instead of a separate bar above it. */}
      <PresenceEnabled value={messagingEnabled}>
      <WorkspaceContext.Provider value={workspace}>
      <AppShell.Root
        data-openmeet-account={workspace?.accountId}
        data-openmeet-workspace={workspace?.organizationId}
        gap={12}
        mobileBar={!resolvedShowToolbar}
      >
      <AppShell.Sidebar>
        <SidebarProvider connected>
          <AppSidebar
            logo={
              <div className="flex items-center gap-2">
                <ConnectLogo className="size-6 shrink-0" />
                <span className="text-lg font-semibold">OpenMeet</span>
              </div>
            }
            compactedLogo={<ConnectLogo className="size-6" />}
            collapsible="icon"
          >
            <AppSidebar.Nav>
              {NAV_ITEMS.map((item) => (
                <AppSidebar.NavItem
                  key={item.href}
                  icon={item.icon}
                  label={item.label}
                  // Foundation renders `href` as a plain anchor, which would full-page
                  // reload and tear down the persistent call session. Route on click so
                  // navigation stays client-side.
                  onClick={() => navigate(item.href)}
                  onFocus={() => warm(item.href)}
                  onPointerDown={() => warm(item.href)}
                  onPointerEnter={() => warm(item.href)}
                  isActive={isActive(activePath, item.href)}
                />
              ))}
              {/* Connect keeps the rail to five destinations. Webinars, Todos
                  and Recordings are reached from the work that produces them
                  (action feed, meeting rows, notes) and from Cmd+K, not from
                  a second nav group. */}
            </AppSidebar.Nav>
            <AppSidebar.Footer className="gap-2">
              <AppSidebar.Nav aria-label="Search and activity" className="border-b border-border-subtle pb-2">
                {user.teamName ? (
                  <AppSidebar.NavItem
                    icon={<Users />}
                    isActive={activePath === "/teams"}
                    label="Teams"
                    onClick={() => navigate("/teams")}
                  />
                ) : null}
                <GlobalSearch />
                <NotificationsBell />
              </AppSidebar.Nav>
              <SidebarAccountMenu isAdmin={isAdmin} user={user} />
            </AppSidebar.Footer>
          </AppSidebar>
        </SidebarProvider>
      </AppShell.Sidebar>
      <AppShell.Panel flex={1} label={resolvedPageTitle}>
        {/* The previous section stays on screen until the next one is ready;
            this bar is the only sign of a slow switch. */}
        <div aria-hidden="true" className="portal-nav-progress" data-active={navigating || undefined} />
        <AppShellCard bodyPadding={resolvedBodyPadding} bodyClassName={resolvedBodyClassName}>
          {/* On phones the actions wrap below the title once the title would
              drop under 12rem; they used to squeeze it to one word per line. */}
          {resolvedShowToolbar && (
            <AppShellCard.Toolbar className={cn("max-sm:flex-wrap max-sm:gap-y-3", pageChrome?.toolbarClassName)}>
              <AppShellMenuButton className="-mt-1.5 self-start" />
              <AppShellCard.Header className="max-sm:min-w-[12rem]">{resolvedHeader ?? resolvedPageTitle}</AppShellCard.Header>
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 max-sm:max-w-full max-sm:justify-start">
                {resolvedHeaderActions}
              </div>
            </AppShellCard.Toolbar>
          )}
          {children}
        </AppShellCard>
      </AppShell.Panel>
      </AppShell.Root>
      </WorkspaceContext.Provider>
      </PresenceEnabled>
    </PageChromeContext.Provider>
  );
}
