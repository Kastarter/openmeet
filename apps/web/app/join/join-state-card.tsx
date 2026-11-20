import type { ReactNode } from "react";
import { AlertCircle, Link2Off, VideoOff } from "lucide-react";
import { Card } from "@openmeet/ui";
import { AuthLinkButton } from "@/components/connect/auth-link-button";

import type { JoinMeetingLifecycle } from "./meeting-lookup";

type JoinStateTone = "danger" | "neutral" | "primary" | "warning";

const TONE_CLASSES: Record<JoinStateTone, string> = {
  danger: "bg-destructive/10 text-destructive",
  neutral: "bg-secondary text-secondary-foreground",
  primary: "bg-primary/10 text-primary",
  warning: "bg-warning/10 text-warning",
};

export function JoinStateCard({
  actions,
  description,
  icon,
  title,
  tone = "neutral",
}: {
  actions?: ReactNode;
  description: string;
  icon: ReactNode;
  title: string;
  tone?: JoinStateTone;
}) {
  return (
    <Card className="w-full max-w-md">
      <Card.Content className="flex flex-col items-center gap-5 py-8 text-center">
        <span
          className={`flex size-14 items-center justify-center rounded-full ${TONE_CLASSES[tone]}`}
        >
          {icon}
        </span>
        <div className="flex flex-col gap-1">
          <p className="text-base font-medium text-foreground">{title}</p>
          <p className="text-sm text-secondary-foreground">{description}</p>
        </div>
        {actions ?? (
          <AuthLinkButton
            appearance="solid"
            className=""
            href="/"
            size="lg"
            variant="primary"
          >
            Back to home
          </AuthLinkButton>
        )}
      </Card.Content>
    </Card>
  );
}

export function JoinMeetingNotFoundCard() {
  return (
    <JoinStateCard
      actions={
        <div className="flex flex-wrap items-center justify-center gap-2">
          <AuthLinkButton
            appearance="solid"
            className=""
            href="/join/meeting-id"
            size="lg"
            variant="primary"
          >
            Enter meeting ID
          </AuthLinkButton>
          <AuthLinkButton
            appearance="ghost"
            className=""
            href="/"
            size="lg"
            variant="secondary"
          >
            Back to home
          </AuthLinkButton>
        </div>
      }
      description="Double-check the link, or enter a meeting ID instead."
      icon={<Link2Off aria-hidden="true" className="size-6" />}
      title="This meeting link isn't valid"
      tone="danger"
    />
  );
}

/**
 * One place decides what a closed meeting looks like, so the short link
 * resolver and the pre-join screen never disagree. Only cancelled/ended/expired
 * are closed — openmeet deliberately lets participants enter an upcoming
 * room early, and the join funnel must not take that away.
 */
export function JoinClosedCard({
  lifecycle,
  title,
}: {
  lifecycle: JoinMeetingLifecycle;
  title: string;
}) {
  if (lifecycle === "cancelled") {
    return (
      <JoinStateCard
        description={`${title} was cancelled by its host.`}
        icon={<AlertCircle aria-hidden="true" className="size-6" />}
        title="This meeting was cancelled"
        tone="warning"
      />
    );
  }

  return (
    <JoinStateCard
      description={`${title} is no longer available.`}
      icon={<VideoOff aria-hidden="true" className="size-6" />}
      title="This meeting has ended"
      tone="neutral"
    />
  );
}
