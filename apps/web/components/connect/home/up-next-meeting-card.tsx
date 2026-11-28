"use client";

import { Avatar, AvatarGroup, Badge, Button, Card, DropdownMenu } from "@openmeet/ui";
import { Calendar, Check, CircleEllipsis, FileText, Maximize2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useReturnToCall } from "@/components/call-session-provider";
import { useRouter } from "next/navigation";
import type { MeetingSummary } from "@/lib/meeting-summaries";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";

// Fixed locale and the shared time zone, so server and browser render the
// same text (a default locale hydrated "12:18 a.m." against "12:18 AM").
function formatMeetingTime(meeting: MeetingSummary, timeZone: string, nowIso: string) {
  const date = new Date(meeting.scheduledAt ?? meeting.createdAt);
  const end = new Date(date.getTime() + meeting.durationMinutes * 60_000);
  const formatter = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    hour12: true,
    minute: "2-digit",
    timeZone,
  });
  const day = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", timeZone, weekday: "short" });
  const range = `${formatter.format(date)}–${formatter.format(end)}`;
  // Name the day unless the meeting is today, so "2:00 PM" is never ambiguous.
  return day.format(date) === day.format(new Date(nowIso)) ? range : `${day.format(date)}, ${range}`;
}

function formatCountdown(meeting: MeetingSummary, nowIso: string) {
  if (meeting.endedAt) return "Ended";
  const startsAt = new Date(meeting.scheduledAt ?? meeting.createdAt).getTime();
  const minutes = Math.ceil((startsAt - new Date(nowIso).getTime()) / 60_000);
  if (minutes <= 0) return "Live now";
  if (minutes < 60) return `Starts in ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Starts in ${hours} hr`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Starts tomorrow" : `Starts in ${days} days`;
}

export function UpNextMeetingCard({
  meeting,
  nowIso,
}: {
  meeting: MeetingSummary;
  nowIso: string;
}) {
  const router = useRouter();
  const returnToCall = useReturnToCall(meeting.id);
  const timeZone = useBrowserTimeZone();
  // The first invitee is not the host; name who the meeting is with instead.
  const people = meeting.invites.map((invite) => invite.name || invite.email);
  const withPeople = people.length
    ? `With ${people.slice(0, 2).join(", ")}${people.length > 2 ? ` +${people.length - 2}` : ""}`
    : null;

  return (
    <Card className="gap-0 overflow-hidden rounded-xl" padding="none">
      <Card.Content padding="none" className="flex flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-secondary-foreground">Up next</p>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-primary"><Sparkles className="size-3.5" aria-hidden="true" />{formatCountdown(meeting, nowIso)}</span>
        </div>

        <h2 className="mt-3 text-xl font-semibold tracking-tight text-foreground">{meeting.title}</h2>
        <p className="mt-1 text-sm text-secondary-foreground">{formatMeetingTime(meeting, timeZone, nowIso)}{withPeople ? ` · ${withPeople}` : ""}</p>

        <AvatarGroup className="mt-4" size="md" max={4} aria-label={`${meeting.invites.length} meeting participants`}>
          {meeting.invites.map((invite) => (
            <Avatar key={invite.id} alt={invite.name || invite.email} fallback={invite.name || invite.email} />
          ))}
        </AvatarGroup>

        <div className="mt-4 flex flex-wrap gap-2">
          <Badge variant="soft" color={meeting.agenda ? "success" : "secondary"} size="sm">{meeting.agenda ? <Check className="mr-1 size-3" aria-hidden="true" /> : null}{meeting.agenda ? "Agenda ready" : "No agenda yet"}</Badge>
          {meeting.aiActionItemCount > 0 ? (
            <Badge variant="soft" color="secondary" size="sm">{meeting.aiActionItemCount === 1 ? "1 open action" : `${meeting.aiActionItemCount} open actions`}</Badge>
          ) : null}
          {meeting.recordingCount > 0 ? (
            <Badge variant="soft" color="secondary" size="sm">{meeting.recordingCount === 1 ? "1 recording" : `${meeting.recordingCount} recordings`}</Badge>
          ) : null}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {returnToCall ? (
            <Button size="md" startIcon={<Maximize2 className="size-4" />} onClick={returnToCall}>Return to call</Button>
          ) : (
            <Button size="md" nativeButton={false} render={<Link href={`/m/${meeting.slug}`} />}>Join meeting</Button>
          )}
          <Button size="md" appearance="outline" variant="secondary" nativeButton={false} render={<Link href={`/m/${meeting.slug}/notes`} />}>Open brief</Button>
          <DropdownMenu.Simple trigger={<Button appearance="ghost" variant="secondary" size="icon" aria-label={`More ${meeting.title} options`}><CircleEllipsis className="size-5" /></Button>}>
            <DropdownMenu.Popup align="end" width="sm">
              <DropdownMenu.Items>
                <DropdownMenu.Item icon={<FileText className="size-4" />} onClick={() => router.push(`/m/${meeting.slug}`)}>
                  View meeting details
                </DropdownMenu.Item>
                <DropdownMenu.Item icon={<Calendar className="size-4" />} onClick={() => router.push("/meetings")}>
                  Reschedule
                </DropdownMenu.Item>
              </DropdownMenu.Items>
            </DropdownMenu.Popup>
          </DropdownMenu.Simple>
        </div>
      </Card.Content>
    </Card>
  );
}
