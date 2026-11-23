"use client";

import { Avatar, Badge, Button, Card } from "@openmeet/ui";
import { Check, ChevronRight, Minus } from "lucide-react";

export type ContinueMeeting = {
  action?: string;
  avatarAlt: string;
  avatarSrc?: string;
  meta: string;
  /** `done` points get a check; the rest a neutral dash, never a false check. */
  points: { done: boolean; label: string }[];
  summaryReady: boolean;
  title: string;
};

export function ContinueMeetingCard({ meeting, onOpen }: { meeting: ContinueMeeting; onOpen: (title: string) => void }) {
  return (
    <Card className="gap-0 rounded-xl border-border-subtle transition-[box-shadow,transform] duration-200 ease-smooth hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none" padding="none">
      <Card.Content padding="none" className="flex h-full flex-col p-5">
        <div className="flex items-center gap-3">
          <Avatar size="sm" src={meeting.avatarSrc} alt={meeting.avatarAlt} fallback={meeting.avatarAlt} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-semibold text-foreground">{meeting.title}</h3>
            <p className="mt-0.5 text-xs text-secondary-foreground">{meeting.meta}</p>
          </div>
          {meeting.summaryReady ? (
            <Badge variant="soft" color="success" size="sm"><Check className="mr-1 size-3" aria-hidden="true" />Summary ready</Badge>
          ) : (
            <Badge variant="soft" color="gray" size="sm">Summary pending</Badge>
          )}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-secondary-foreground">
          {meeting.points.map((point) => (
            <li key={point.label} className="flex items-center gap-1.5">
              {point.done
                ? <Check className="size-3.5 shrink-0 text-success" aria-hidden="true" />
                : <Minus className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />}
              {point.label}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-3">
          <Button appearance="ghost" variant="primary" size="sm" endIcon={<ChevronRight className="size-4" />} onClick={() => onOpen(meeting.title)}>
            {meeting.action ?? "Review summary"}
          </Button>
        </div>
      </Card.Content>
    </Card>
  );
}
