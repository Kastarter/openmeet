"use client";

import { Badge, Button, Card, cn } from "@openmeet/ui";
import { Check, ChevronRight, Maximize2, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useReturnToCall } from "@/components/call-session-provider";

export type UpcomingMeeting = {
  action: "Join" | "Prepare" | "Add agenda";
  duration: string;
  href: string;
  host: string;
  id: string;
  status: string;
  time: string;
  title: string;
  tone: "primary" | "warning";
  upNext?: boolean;
};

export function UpcomingMeetingsCard({ meetings }: { meetings: UpcomingMeeting[] }) {
  return (
    <Card className="gap-0 overflow-hidden rounded-xl" padding="none">
      <div className="flex min-h-14 items-center justify-between gap-3 border-b border-border-subtle px-5 py-3 sm:px-6">
        <h2 className="text-lg font-semibold text-foreground">Upcoming meetings</h2>
        <Button appearance="ghost" variant="secondary" size="sm" endIcon={<ChevronRight className="size-4" />} nativeButton={false} render={<Link href="/calendar" />}>View calendar</Button>
      </div>

      <div>
        {meetings.map((meeting) => (
          <div key={meeting.id} className={cn("grid min-w-0 grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-3 border-t border-border-subtle px-5 py-3 first:border-t-0 sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:gap-4 sm:px-6", meeting.upNext && "bg-primary/[0.04]")}>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{meeting.time}</p>
              <p className="mt-0.5 text-xs text-secondary-foreground">{meeting.duration}</p>
            </div>

            <div className="min-w-0">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <p className="truncate text-sm font-semibold text-foreground sm:text-base">{meeting.title}</p>
                {meeting.upNext && <Badge variant="soft" color="primary" size="xs">Up next</Badge>}
              </div>
              <p className="mt-0.5 truncate text-xs text-secondary-foreground">{meeting.host}</p>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-secondary-foreground">
                {meeting.tone === "primary"
                  ? <Check className="size-3.5 shrink-0 text-success" aria-hidden="true" />
                  : <TriangleAlert className="size-3.5 shrink-0 text-warning" aria-hidden="true" />}
                {meeting.status}
              </p>
            </div>

            <MeetingRowAction meeting={meeting} />
          </div>
        ))}
      </div>
    </Card>
  );
}

function MeetingRowAction({ meeting }: { meeting: UpcomingMeeting }) {
  const returnToCall = useReturnToCall(meeting.id);
  if (returnToCall) {
    return (
      <Button size="sm" startIcon={<Maximize2 className="size-3.5" />} onClick={returnToCall}>
        Return to call
      </Button>
    );
  }
  const join = meeting.action === "Join";
  return (
    <Button appearance={join ? "solid" : "outline"} variant={join ? "primary" : "secondary"} size="sm" nativeButton={false} render={<Link href={meeting.href} />}>
      {meeting.action}
    </Button>
  );
}
