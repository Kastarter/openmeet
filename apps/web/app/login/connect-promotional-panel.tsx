"use client";

import { ConnectLogo } from "@/components/connect/connect-logo";
import { Badge, Button, Card, cn } from "@openmeet/ui";
import {
  Building2,
  CalendarDays,
  FileText,
  FileVideo,
  Mic2,
  MoreHorizontal,
  Presentation,
  Radio,
  UsersRound,
  Video,
} from "lucide-react";
import Image from "next/image";

const CAPABILITIES = [
  { label: "Meeting rooms", icon: Building2 },
  { label: "Team chat", icon: UsersRound },
  { label: "Calendar", icon: CalendarDays },
  { label: "AI notes", icon: Presentation },
  { label: "Recording", icon: FileVideo },
];

const PARTICIPANTS = [
  { name: "Amina Al-Rashid", image: "/images/meeting-amina.png", active: true },
  { name: "Jordan Rivera", image: "/images/meeting-jordan.png" },
  { name: "Omar Haddad", image: "/images/meeting-omar.png" },
  { name: "Layla Nasser", image: "/images/meeting-layla.png" },
];

const WAVEFORM = ["h-2", "h-4", "h-3", "h-5", "h-3", "h-6", "h-4", "h-2", "h-5", "h-3", "h-4", "h-2"];

export function ConnectPromotionalPanel() {
  return (
    <div className="relative flex min-h-full w-full items-center overflow-hidden rounded-xl bg-red-950 p-6 text-primary-foreground sm:p-8 lg:p-10">
      <Image
        src="/images/connect-ribbons-login-v2.png"
        alt=""
        fill
        priority
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-red-950/20" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-b from-red-950/10 via-transparent to-red-950/25" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center py-4 text-center [@media(max-height:950px)]:py-0">
        <div className="max-w-lg">
          <h2 className="text-display-sm font-semibold leading-tight tracking-tight text-primary-foreground lg:text-display-md">
            Enhanced collaboration is now available
          </h2>
          <p className="mt-2 text-md leading-normal text-brand-100">
            Meet, chat, and collaborate securely from one workspace.
          </p>
        </div>

        <div className="connect-promo-artwork relative mt-6 w-full max-w-2xl pb-[5.5rem] pt-[5.5rem] [@media(max-height:950px)]:mt-4 [@media(max-height:950px)]:pb-[4.25rem]" aria-label="OpenMeet meeting workspace preview">
          <Card
            className="relative z-10 mx-auto w-[calc(100%-1.5rem)] max-w-xl gap-0 overflow-hidden border-white/70 bg-white/95 text-slate-950 shadow-xl backdrop-blur-lg sm:w-full"
            padding="none"
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 py-3 text-slate-950">
              <div className="min-w-0 text-left">
                <div className="flex items-center gap-2">
                  <ConnectLogo className="size-5 shrink-0" />
                  <span className="text-xs font-semibold tracking-wide text-slate-950">OpenMeet</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-950">Weekly Product Sync</p>
              </div>
              <Badge variant="dot" color="success" size="sm">Live</Badge>
            </div>

            <div className="grid grid-cols-2 gap-px bg-border">
              {PARTICIPANTS.map((participant) => (
                <div
                  key={participant.name}
                  className={cn(
                    "relative h-28 overflow-hidden bg-surface-2 sm:h-30 lg:h-32 [@media(max-height:950px)]:h-28",
                    participant.active && "ring-2 ring-inset ring-primary",
                  )}
                >
                  <Image
                    src={participant.image}
                    alt={participant.name}
                    fill
                    sizes="(min-width: 1024px) 22vw, 42vw"
                    className="block object-cover object-center"
                  />
                  <span className="absolute bottom-2 start-2 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-950 shadow-sm backdrop-blur-sm">
                    {participant.name.split(" ")[0]}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center gap-3 border-t border-slate-200/80 bg-white/95 px-4 py-3 text-slate-950">
              <Button appearance="soft" variant="secondary" size="icon-xs" aria-label="Toggle microphone">
                <Mic2 className="size-4" />
              </Button>
              <Button appearance="soft" variant="secondary" size="icon-xs" aria-label="Toggle camera">
                <Video className="size-4" />
              </Button>
              <Button appearance="soft" variant="secondary" size="icon-xs" aria-label="More meeting options">
                <MoreHorizontal className="size-4" />
              </Button>
            </div>
          </Card>

          <Card className="absolute bottom-[0.75rem] start-0 z-20 hidden w-60 gap-0 border-white/70 bg-white/95 text-slate-950 shadow-lg backdrop-blur-lg sm:flex" padding="none">
            <div className="flex items-center gap-2 px-3 py-2">
              <FileText className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-xs font-semibold text-primary">Live transcript</p>
            </div>
              <p className="whitespace-nowrap border-t border-slate-200/80 px-3 py-2 text-left text-xs leading-normal text-slate-600">
              “Let&apos;s align on the launch criteria.”
            </p>
          </Card>

          <Card className="absolute end-0 top-0 z-20 hidden w-44 gap-0 border-white/70 bg-red-50/95 text-slate-950 shadow-lg backdrop-blur-lg sm:flex" padding="none">
            <div className="flex items-center gap-2 px-3 py-2">
              <Radio className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-xs font-semibold text-slate-950">Meeting summary</p>
            </div>
            <div className="border-t border-red-100 px-3 py-2 text-left">
              <p className="text-xs text-slate-600">3 decisions captured</p>
              <p className="mt-1 text-xs font-medium text-primary">2 actions assigned</p>
            </div>
          </Card>

          <Card className="absolute bottom-[3rem] end-0 z-20 hidden w-auto flex-row items-center gap-3 border-white/70 bg-sky-50/95 px-3 py-2 text-slate-950 shadow-lg backdrop-blur-lg sm:flex" padding="none">
            <span className="text-xs font-semibold text-slate-950">Recording in progress</span>
            <div className="flex h-5 items-center justify-center gap-1" aria-label="Audio waveform">
              {WAVEFORM.map((height, index) => (
                <span key={index} className={cn("w-0.5 rounded-full bg-primary", height)} aria-hidden="true" />
              ))}
            </div>
          </Card>
        </div>

        <Card
          appearance="glass-elevated"
          className="mx-auto mt-6 w-[94%] max-w-[620px] gap-4 border-white/30 bg-gradient-to-b from-white/20 via-white/15 to-white/10 text-primary-foreground shadow-lg ring-1 ring-inset ring-white/10 backdrop-blur-xl [@media(max-height:950px)]:mt-4 [@media(max-height:950px)]:py-4"
          padding="md"
        >
          <p className="text-sm font-semibold text-primary-foreground">Everything you need to meet and collaborate</p>
          <div className="grid w-full grid-cols-3 gap-y-4 sm:grid-cols-5">
            {CAPABILITIES.map((capability, index) => {
              const Icon = capability.icon;
              return (
                <div
                  key={capability.label}
                  className={cn(
                    "flex w-full min-w-0 flex-col items-center gap-2 px-2 text-center",
                    index > 0 && "sm:border-s sm:border-white/20",
                  )}
                >
                  <Icon className="size-5 text-white" aria-hidden="true" />
                  <span className="text-xs font-medium leading-normal text-white">{capability.label}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <p className="mt-4 text-xs font-semibold tracking-wider text-brand-100 [@media(max-height:950px)]:mt-3">MEET. COLLABORATE. SUCCEED.</p>
      </div>
    </div>
  );
}
