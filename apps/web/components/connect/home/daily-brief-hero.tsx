"use client";

import { Badge } from "@openmeet/ui";
import {
  AtSign,
  AudioWaveform,
  Calendar,
  Hourglass,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

const INSIGHT_ICONS = [Calendar, Hourglass, AtSign];

export type DailyBriefSummary = {
  actions: string;
  decisions: string;
  headline: string;
  transcript: string;
};

export function DailyBriefHero({
  actions,
  insights,
  summary,
}: {
  actions: ReactNode;
  insights: string[];
  summary: DailyBriefSummary;
}) {
  return (
    <section
      aria-labelledby="daily-brief-heading"
      className="home-hero relative isolate overflow-hidden bg-cover bg-[position:76%_center]"
      style={{ backgroundImage: "url('/images/daily-brief-hero.png')" }}
    >
      <div className="absolute inset-0 bg-linear-to-r from-surface-1 from-0% via-surface-1/95 via-42% to-surface-1/10 to-78% max-lg:via-surface-1/90 max-lg:to-surface-1/55" aria-hidden="true" />
      <div className="absolute inset-0 bg-foreground/10" aria-hidden="true" />

      <div className="home-hero-inner relative z-10 mx-auto flex w-full max-w-[1240px] items-center px-4 py-24 sm:px-5 lg:px-6 xl:px-8">
        <div className="flex w-full max-w-[37.5rem] flex-col items-start lg:w-[52%]">
          <Badge variant="solid" color="primary" size="sm" className="border-0 ring-0">
            <Sparkles className="size-3.5" aria-hidden="true" />
            <span>DAILY BRIEF</span>
          </Badge>
          <h1 id="daily-brief-heading" className="home-hero-heading mt-3.5 max-w-[37.5rem] font-semibold leading-[1.1] tracking-tight text-white">
            Your day, prepared for you
          </h1>
          <p className="home-hero-support mt-2 max-w-[35rem] leading-[1.45] text-white/80">
            Key updates, open decisions, and everything you need before your next conversation.
          </p>

          <div className="mt-4 grid gap-2.5">
            {insights.map((insight, index) => {
              const InsightIcon: LucideIcon = INSIGHT_ICONS[index] ?? Calendar;

              return (
              <div key={insight} className="home-hero-insight flex items-start gap-2.5 leading-5 text-white/90">
                <InsightIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{insight}</span>
              </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {actions}
          </div>

          <div className="mt-8 inline-flex w-max max-w-[calc(100cqw-2rem)] flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-white/20 bg-surface-1/65 px-5 py-3 text-[13px] text-white shadow-lg backdrop-blur-xl lg:flex-nowrap">
            <span className="flex whitespace-nowrap items-center gap-2 font-semibold"><Sparkles className="size-5 text-primary" aria-hidden="true" />{summary.headline}</span>
            <span className="size-1 shrink-0 rounded-full bg-white/45" aria-hidden="true" />
            <span className="whitespace-nowrap font-medium text-white/90">{summary.decisions}</span>
            <span className="size-1 shrink-0 rounded-full bg-white/45" aria-hidden="true" />
            <span className="whitespace-nowrap font-medium text-white/90">{summary.actions}</span>
            <span className="mx-1 hidden h-7 w-px shrink-0 bg-white/25 sm:block" aria-hidden="true" />
            <span className="flex whitespace-nowrap items-center gap-2 font-semibold text-white"><AudioWaveform className="size-6 text-primary" aria-hidden="true" />{summary.transcript}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
