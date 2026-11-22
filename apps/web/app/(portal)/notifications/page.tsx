"use client";

import { Button } from "@openmeet/ui";
import { CheckCheck } from "lucide-react";
import { useState } from "react";
import { PageChrome } from "@/components/connect/app-layout";
import {
  ActivityFilterControl,
  ActivityList,
  type ActivityFilter,
} from "@/components/notifications/activity-list";
import { useNotifications } from "@/components/notifications/use-notifications";

/** Full-page Activity: the same rows as the sidebar panel, with more history. */
export default function NotificationsPage() {
  const [filter, setFilter] = useState<ActivityFilter>("all");
  const { error, items, loading, markAllRead, open, refresh, unreadCount } = useNotifications({
    limit: 50,
  });

  return (
    <>
      <PageChrome
        bodyClassName="overflow-y-auto"
        headerActions={
          <Button
            appearance="ghost"
            className="max-sm:min-h-11"
            disabled={unreadCount === 0}
            onClick={() => void markAllRead()}
            size="sm"
            startIcon={<CheckCheck className="size-4" />}
            variant="secondary"
          >
            Mark all as read
          </Button>
        }
        header={<h1 className="text-display-xs font-semibold tracking-tight text-foreground">Activity</h1>}
        pageTitle="Activity"
      />
      <div className="flex w-full max-w-[720px] flex-col gap-3 pb-8">
        <ActivityFilterControl onValueChange={setFilter} value={filter} />
        <div className="overflow-clip rounded-xl border border-border-subtle bg-card p-1">
          <ActivityList
            error={error}
            filter={filter}
            items={items}
            loading={loading}
            onOpen={open}
            onRetry={() => void refresh()}
          />
        </div>
      </div>
    </>
  );
}
