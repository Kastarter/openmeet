"use client";

import { useState } from "react";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";
import Link from "next/link";
import { useActiveCall } from "@/components/call-session-provider";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Separator,
  toast,
} from "@openmeet/ui";
import {
  ArrowRight,
  Bell,
  CalendarClock,
  ListChecks,
  Sparkles,
  TriangleAlert,
  Video,
} from "lucide-react";

import type {
  HomeActionFeedAction,
  HomeActionFeedCard,
  HomeActionKind,
} from "@/lib/home-action-feed";

interface HomeActionFeedProps {
  cards: HomeActionFeedCard[];
  generatedAt: string;
  /** Cap rendered rows; the badge links to /updates for the full feed. */
  limit?: number;
  /**
   * `/updates` owns its own page h1, so it hides the section heading and keeps
   * only the review-count badge above the list.
   */
  showHeading?: boolean;
}

const KIND_LABELS: Record<HomeActionKind, string> = {
  "action-item": "Task",
  conflict: "Conflict",
  invite: "Invitation",
  meeting: "Meeting",
  notes: "AI notes",
  notification: "Notification",
  recording: "Recording",
};

// Fixed locale and the shared time zone so the server render and hydration match.
function formatFullTimestamp(value: string, timeZone: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(new Date(value));
}

function ActionIcon({ kind }: { kind: HomeActionKind }) {
  const className = "size-4";

  switch (kind) {
    case "action-item":
      return <ListChecks className={className} />;
    case "conflict":
      return <TriangleAlert className={className} />;
    case "invite":
    case "meeting":
      return <CalendarClock className={className} />;
    case "notes":
      return <Sparkles className={className} />;
    case "notification":
      return <Bell className={className} />;
    case "recording":
      return <Video className={className} />;
  }
}

function kindColor(kind: HomeActionKind) {
  switch (kind) {
    case "conflict":
      return "warning" as const;
    case "invite":
      return "primary" as const;
    case "meeting":
      return "success" as const;
    case "action-item":
      return "destructive" as const;
    default:
      return "secondary" as const;
  }
}

function formatRelativeTimestamp(timestamp: string, generatedAt: string) {
  const target = new Date(timestamp);
  const reference = new Date(generatedAt);
  const differenceInMinutes = Math.round(
    (target.getTime() - reference.getTime()) / (60 * 1_000),
  );

  if (Math.abs(differenceInMinutes) < 1) {
    return "Now";
  }

  if (Math.abs(differenceInMinutes) < 60) {
    return differenceInMinutes > 0
      ? `In ${differenceInMinutes}m`
      : `${Math.abs(differenceInMinutes)}m ago`;
  }

  const differenceInHours = Math.round(differenceInMinutes / 60);

  if (Math.abs(differenceInHours) < 24) {
    return differenceInHours > 0
      ? `In ${differenceInHours}h`
      : `${Math.abs(differenceInHours)}h ago`;
  }

  return target.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
}

function rsvpSuccessMessage(
  status: NonNullable<HomeActionFeedAction["rsvp"]>["status"],
) {
  switch (status) {
    case "accepted":
      return "Invitation accepted.";
    case "declined":
      return "Invitation declined.";
    case "tentative":
      return "Invitation marked tentative.";
  }
}

/**
 * The RSVP triple keeps its original weighting: accept is the affirmative
 * action, decline is destructive, tentative stays neutral.
 */
function rsvpButtonStyle(action: HomeActionFeedAction) {
  if (action.rsvp?.status === "accepted") {
    return { appearance: "solid" as const, variant: "primary" as const };
  }

  if (action.rsvp?.status === "declined") {
    return { appearance: "soft" as const, variant: "destructive" as const };
  }

  return { appearance: "outline" as const, variant: "secondary" as const };
}

export function HomeActionFeed({
  cards,
  generatedAt,
  limit,
  showHeading = true,
}: HomeActionFeedProps) {
  const router = useRouter();
  const activeCall = useActiveCall();
  const [savingActionId, setSavingActionId] = useState<string | null>(null);
  const timeZone = useBrowserTimeZone();

  async function handleRsvp(action: HomeActionFeedAction) {
    if (!action.rsvp) {
      return;
    }

    const actionId = `${action.rsvp.meetingId}:${action.rsvp.status}`;
    setSavingActionId(actionId);

    try {
      const response = await fetch(
        `/api/meetings/${encodeURIComponent(action.rsvp.meetingId)}/rsvp`,
        {
          body: JSON.stringify({ rsvpStatus: action.rsvp.status }),
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          method: "PATCH",
        },
      );
      const payload = (await response.json().catch(() => null)) as {
        error?: unknown;
      } | null;

      if (!response.ok) {
        throw new Error(
          typeof payload?.error === "string"
            ? payload.error
            : "Unable to update your response.",
        );
      }

      toast.success(rsvpSuccessMessage(action.rsvp.status));
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update your response.",
      );
    } finally {
      setSavingActionId(null);
    }
  }

  const visibleCards = limit ? cards.slice(0, limit) : cards;
  const hiddenCount = cards.length - visibleCards.length;
  const countBadge = (
    <Badge
      color={cards.length > 0 ? "primary" : "success"}
      size="sm"
      variant="soft"
    >
      {cards.length > 0 ? `${cards.length} to review` : "All caught up"}
    </Badge>
  );

  return (
    <section
      aria-label={showHeading ? undefined : "Actionable updates"}
      aria-labelledby={showHeading ? "home-action-feed-title" : undefined}
      className={
        showHeading
          ? "mt-8 flex min-w-0 flex-col gap-3"
          : "flex min-w-0 flex-col gap-3"
      }
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        {showHeading ? (
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-secondary-foreground">
              For you
            </p>
            <h2
              className="mt-1 text-lg font-semibold tracking-tight text-foreground"
              id="home-action-feed-title"
            >
              Actionable updates
            </h2>
          </div>
        ) : (
          <span aria-hidden="true" />
        )}
        {limit && cards.length > 0 ? (
          <Link
            aria-label={`Review all ${cards.length} updates`}
            className="rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            href="/updates"
          >
            {countBadge}
          </Link>
        ) : (
          countBadge
        )}
      </div>

      {cards.length === 0 ? (
        <Card padding="none">
          <Card.Content className="px-4 py-8 sm:px-6" padding="none">
            <EmptyState
              description="New meeting updates, assigned tasks, recordings, and notifications will appear here when they need your attention."
              headingLevel={3}
              icon={<Sparkles className="size-5" />}
              media="featured-icon"
              pattern="none"
              size="sm"
              title="Nothing needs your attention"
            />
          </Card.Content>
        </Card>
      ) : (
        <Card padding="none">
          <Card.Content padding="none">
            {visibleCards.map((card, index) => (
              <div key={card.id}>
                {index > 0 ? <Separator /> : null}
                <div className="flex min-w-0 flex-wrap items-start gap-3 px-4 py-4 sm:flex-nowrap sm:items-center sm:gap-4 sm:px-6">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-1 text-secondary-foreground">
                    <ActionIcon kind={card.kind} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <Badge
                        color={kindColor(card.kind)}
                        size="sm"
                        variant="soft"
                      >
                        {KIND_LABELS[card.kind]}
                      </Badge>
                      <time
                        className="text-xs text-secondary-foreground"
                        dateTime={card.timestamp}
                        title={formatFullTimestamp(card.timestamp, timeZone)}
                      >
                        {formatRelativeTimestamp(card.timestamp, generatedAt)}
                      </time>
                    </div>
                    <p
                      className="mt-1.5 truncate text-sm font-semibold text-foreground"
                      dir="auto"
                      title={card.title}
                    >
                      {card.title}
                    </p>
                    <p
                      className="truncate text-sm text-secondary-foreground"
                      dir="auto"
                      title={card.body}
                    >
                      {card.body}
                    </p>
                  </div>

                  <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
                    {card.actions.map((action) => {
                      if (action.rsvp) {
                        const actionId = `${action.rsvp.meetingId}:${action.rsvp.status}`;
                        const saving = savingActionId === actionId;
                        const style = rsvpButtonStyle(action);

                        return (
                          <Button
                            appearance={style.appearance}
                            disabled={saving}
                            key={`${card.id}:${action.label}`}
                            loading={saving}
                            onClick={() => void handleRsvp(action)}
                            size="sm"
                            type="button"
                            variant={style.variant}
                          >
                            {action.label}
                          </Button>
                        );
                      }

                      if (activeCall && action.href === activeCall.meetingPath) {
                        return (
                          <Button
                            appearance="outline"
                            key={`${card.id}:${action.label}`}
                            onClick={activeCall.returnToCall}
                            size="sm"
                            variant="secondary"
                          >
                            Return to call
                          </Button>
                        );
                      }

                      return (
                        <Button
                          appearance="outline"
                          key={`${card.id}:${action.label}`}
                          nativeButton={false}
                          render={<Link href={action.href} />}
                          size="sm"
                          variant="secondary"
                        >
                          {action.label}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}

            {hiddenCount > 0 ? (
              <>
                <Separator />
                <div className="px-4 py-3 sm:px-6">
                  <Button
                    appearance="ghost"
                    className="w-full"
                    endIcon={<ArrowRight className="size-4" />}
                    nativeButton={false}
                    render={<Link href="/updates" />}
                    size="sm"
                    variant="secondary"
                  >
                    View all {cards.length} updates
                  </Button>
                </div>
              </>
            ) : null}
          </Card.Content>
        </Card>
      )}
    </section>
  );
}
