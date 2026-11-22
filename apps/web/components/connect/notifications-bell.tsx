"use client";

import {
  AppSidebar,
  NotificationPanel,
  NotificationPanelAction,
  Popover,
  useSidebar,
} from "@openmeet/ui";
import { Bell, CheckCheck, ListX, Settings } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ActivityFilterControl,
  ActivityList,
  type ActivityFilter,
} from "@/components/notifications/activity-list";
import { useNotifications } from "@/components/notifications/use-notifications";

/**
 * Sidebar "Activity" row. On desktop it opens a compact panel beside the
 * sidebar; inside the phone drawer it goes to the full Activity page.
 */
export function NotificationsBell() {
  const router = useRouter();
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<ActivityFilter>("all");
  const { clearAll, error, items, loading, markAllRead, open: openItem, refresh, unreadCount } =
    useNotifications();
  const badge = unreadCount > 0 ? (unreadCount > 9 ? "9+" : unreadCount) : undefined;
  const label = "Activity";

  if (isMobile) {
    return (
      <AppSidebar.NavItem
        badge={badge}
        icon={<Bell />}
        isActive={pathname === "/notifications"}
        label={label}
        onClick={() => {
          setOpenMobile(false);
          router.push("/notifications");
        }}
      />
    );
  }

  return (
    <Popover
      onOpenChange={(next: boolean) => {
        if (next) void refresh();
        setOpen(next);
      }}
      open={open}
      trigger={
        <AppSidebar.NavItem
          badge={badge}
          icon={<Bell />}
          isActive={open || pathname === "/notifications"}
          label={label}
        />
      }
    >
      <Popover.Popup
        align="end"
        aria-label="Activity"
        className="h-[min(560px,calc(100dvh-24px))] w-[360px] max-w-[calc(100vw-16px)] gap-0 overflow-hidden rounded-xl border border-border-subtle p-0 shadow-xl ring-0"
        side="right"
        sideOffset={12}
      >
        <NotificationPanel
          actions={
            <>
              <NotificationPanelAction
                disabled={unreadCount === 0}
                icon={<CheckCheck className="size-4" />}
                label="Mark all as read"
                onClick={() => void markAllRead()}
              />
              <NotificationPanelAction
                disabled={items.length === 0}
                icon={<ListX className="size-4" />}
                label="Clear all"
                onClick={() => void clearAll()}
              />
              <NotificationPanelAction
                icon={<Settings className="size-4" />}
                label="Notification settings"
                onClick={() => {
                  setOpen(false);
                  router.push("/settings#notifications");
                }}
              />
            </>
          }
          className="h-full"
          filters={<ActivityFilterControl onValueChange={setFilter} value={filter} />}
          footer={
            <button
              className="flex min-h-10 w-full items-center justify-center text-[13px] font-medium text-secondary-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              onClick={() => {
                setOpen(false);
                router.push("/notifications");
              }}
              type="button"
            >
              Open all activity
            </button>
          }
          title="Activity"
        >
          <ActivityList
            error={error}
            filter={filter}
            items={items}
            loading={loading}
            onOpen={(item) => {
              setOpen(false);
              openItem(item);
            }}
            onRetry={() => void refresh()}
          />
        </NotificationPanel>
      </Popover.Popup>
    </Popover>
  );
}
