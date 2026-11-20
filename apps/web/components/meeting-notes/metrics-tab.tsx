"use client";

import { DonutChart, EmptyState, MetricItem, Progress } from "@openmeet/ui";
import { BarChart3, Clock, ListChecks, MessageSquare, Users } from "lucide-react";

import {
  formatClock,
  formatMinutes,
  participationBalance,
  type SpeakerStat,
} from "@/components/meeting-notes/transcript-timeline";

interface MetricsTabProps {
  actionItemCount: number;
  /** "talk-time" when the transcript carried usable offsets, otherwise line share. */
  basis: "line-count" | "talk-time";
  durationSeconds: number | null;
  measuredSeconds: number | null;
  segmentCount: number;
  speakerStats: SpeakerStat[];
}

function balanceTone(score: number): "destructive" | "success" | "warning" {
  if (score >= 70) return "success";
  if (score >= 40) return "warning";
  return "destructive";
}

/**
 * Every number here is computed from the diarized transcript that is already
 * stored for this meeting — speaker labels, speaker ids and segment offsets. When
 * the transcript has no usable offsets the tab says so and reports share of
 * transcript lines rather than presenting line counts as minutes.
 */
export function MetricsTab({
  actionItemCount,
  basis,
  durationSeconds,
  measuredSeconds,
  segmentCount,
  speakerStats,
}: MetricsTabProps) {
  if (speakerStats.length === 0) {
    return (
      <EmptyState
        className="py-8"
        description="Participation metrics are computed from the diarized transcript. They appear once transcription finishes for this meeting."
        icon={<BarChart3 aria-hidden="true" className="size-5" />}
        media="featured-icon"
        size="sm"
        title="No metrics yet"
      />
    );
  }

  const balance = participationBalance(speakerStats);
  const talkTime = basis === "talk-time";

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3">
        <MetricItem
          icon={<Clock aria-hidden="true" className="size-4" />}
          title={talkTime ? "Measured talk time" : "Meeting length"}
          type="icon-01"
          value={formatClock(talkTime ? measuredSeconds : durationSeconds)}
        />
        <MetricItem
          icon={<Users aria-hidden="true" className="size-4" />}
          title="Speakers"
          type="icon-01"
          value={String(speakerStats.length)}
        />
        <MetricItem
          icon={<MessageSquare aria-hidden="true" className="size-4" />}
          title="Transcript lines"
          type="icon-01"
          value={String(segmentCount)}
        />
        <MetricItem
          icon={<ListChecks aria-hidden="true" className="size-4" />}
          title="Action items"
          type="icon-01"
          value={String(actionItemCount)}
        />
      </div>

      <section aria-labelledby="meeting-metrics-share-heading">
        <h3 className="text-sm font-semibold" id="meeting-metrics-share-heading">
          {talkTime ? "Speaking time" : "Share of transcript"}
        </h3>
        <p className="text-xs text-muted-foreground">
          {talkTime
            ? "Diarized talk time per participant, from the stored transcript offsets."
            : "This transcript has no time offsets, so participation is shown as share of transcript lines."}
        </p>

        <div className="mt-3 flex justify-center">
          <DonutChart
            aria-label="Participation by speaker"
            centerLabel={speakerStats.length === 1 ? "speaker" : "speakers"}
            centerValue={String(speakerStats.length)}
            data={speakerStats.map((stat) => ({
              color: stat.colorToken,
              value: stat.share,
            }))}
            legendPosition="none"
            series={speakerStats.map((stat) => ({
              color: stat.colorToken,
              id: stat.key,
              label: stat.speaker,
            }))}
            size="md"
          />
        </div>

        <ul className="mt-3 flex flex-col gap-1.5">
          {speakerStats.map((stat) => {
            const detail = talkTime
              ? formatMinutes(stat.seconds)
              : `${stat.segmentCount} lines`;

            return (
              <li className="flex items-center gap-2 text-xs" key={stat.key}>
                <span
                  aria-hidden="true"
                  className={`size-2 shrink-0 rounded-full ${stat.colorClass}`}
                />
                <span className="min-w-0 truncate text-secondary-foreground">
                  {stat.speaker}
                </span>
                <span className="ms-auto shrink-0 tabular-nums text-muted-foreground">
                  {stat.share}%{detail ? ` · ${detail}` : ""}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {speakerStats.length > 1 ? (
        <section aria-labelledby="meeting-metrics-balance-heading">
          <h3 className="text-sm font-semibold" id="meeting-metrics-balance-heading">
            Participation balance
          </h3>
          <p className="text-xs text-muted-foreground">
            Derived index: how evenly the {speakerStats.length} speakers shared the
            conversation. Not an audio measurement.
          </p>
          <div className="mt-3 flex justify-center">
            <Progress
              aria-label={`Participation balance: ${balance} out of 100`}
              label={`${balance} / 100`}
              showValue
              size="lg"
              type="half"
              value={balance}
              variant={balanceTone(balance)}
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}
