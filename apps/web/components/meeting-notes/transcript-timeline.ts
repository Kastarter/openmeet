/**
 * Derives the meeting-notes right rail (timeline, clips, metrics) from the REAL
 * stored `Transcript.segments` JSON.
 *
 * Two producers write that column and they do not agree on a time format:
 *
 * - live captions from the meeting agent (`lib/speech`, provider `openmeet-live`)
 *   store `{ speaker, speakerId, language, start, startedAt, text }`, with `start`
 *   in seconds since captions began and `startedAt` an ISO instant; older
 *   relay transcripts stored an ISO `timestamp` instead;
 * - the recording ASR path (`scripts/worker.mjs`, Sautech) stores the provider's
 *   word/result objects, which carry numeric `start`/`end` offsets.
 *
 * `lib/meeting-transcript.ts` deliberately flattens both into display strings and
 * throws the numeric offset away, so it cannot drive a video scrubber. This module
 * keeps the offsets. It mirrors `normalizeTranscriptSegments`' indexing exactly
 * (`index = rawIndex + 1`, text-less rows skipped) so a timeline entry and a
 * transcript line with the same `index` are the same utterance.
 */

export interface TimelineSegment {
  endSeconds: number | null;
  index: number;
  speaker: string;
  speakerId: string | null;
  startSeconds: number | null;
  text: string;
}

export interface TimelineChapter {
  endSeconds: number | null;
  id: string;
  segmentIndexes: number[];
  speakers: string[];
  startSeconds: number | null;
  summary: string;
  title: string;
}

export interface SpeakerStat {
  colorClass: string;
  colorToken: string;
  key: string;
  seconds: number | null;
  segmentCount: number;
  share: number;
  speaker: string;
}

/**
 * Foundation chart tokens. Written as complete literal class strings so the
 * Tailwind v4 source scanner emits them — never build these by interpolation.
 */
const SPEAKER_COLOR_CLASSES = [
  "bg-[var(--chart-1)]",
  "bg-[var(--chart-2)]",
  "bg-[var(--chart-3)]",
  "bg-[var(--chart-4)]",
  "bg-[var(--chart-5)]",
] as const;

const SPEAKER_COLOR_TOKENS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;

const TEXT_KEYS = [
  "text",
  "transcript",
  "transcription",
  "sentence",
  "content",
  "word",
];

const SPEAKER_KEYS = [
  "speaker",
  "speaker_label",
  "speakerLabel",
  "speakerName",
  "channel",
];

const SPEAKER_ID_KEYS = [
  "speakerId",
  "speaker_id",
  "publisherId",
  "publisher_id",
  "publisherSessionId",
];

const START_KEYS = [
  "start",
  "start_time",
  "startTime",
  "startSeconds",
  "begin",
  "offset",
];

const END_KEYS = ["end", "end_time", "endTime", "endSeconds", "stop"];

const CLOCK_KEYS = ["timestamp", "time", "ts"];

/** Longest silence that still reads as "the same topic". */
const CHAPTER_GAP_SECONDS = 45;
/** Hard cap so a 300-line transcript does not render 300 chapters. */
const CHAPTER_MAX_SEGMENTS = 5;
/** Upper bound applied to an inferred utterance length before it is trusted. */
const MAX_INFERRED_UTTERANCE_SECONDS = 120;

function readString(record: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return null;
}

function wordsToText(value: unknown) {
  if (!Array.isArray(value)) {
    return null;
  }

  const words = value
    .map((item) => {
      if (typeof item === "string") {
        return item.trim();
      }
      if (item && typeof item === "object") {
        return readString(item as Record<string, unknown>, [
          "word",
          "text",
          "token",
        ]);
      }
      return null;
    })
    .filter((item): item is string => Boolean(item));

  return words.length > 0 ? words.join(" ") : null;
}

/**
 * Offsets arrive as seconds (Sautech) but some providers emit milliseconds.
 * Anything past a full day of meeting is treated as milliseconds rather than
 * rendering a 400-hour scrubber position.
 */
function offsetSeconds(value: unknown): number | null {
  const numeric =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : Number.NaN;

  if (!Number.isFinite(numeric) || numeric < 0) {
    return null;
  }

  return numeric > 86_400 ? numeric / 1000 : numeric;
}

function clockSeconds(value: string): number | null {
  if (!/^\d{1,3}(:\d{2}){1,2}(\.\d+)?$/.test(value)) {
    return null;
  }

  const parts = value.split(":").map((part) => Number(part));
  if (parts.some((part) => !Number.isFinite(part))) {
    return null;
  }

  const [first, second, third] = parts;
  return parts.length === 3
    ? first * 3600 + second * 60 + third
    : first * 60 + second;
}

function epochMilliseconds(value: string): number | null {
  // Only absolute instants, not "12:30" — `Date.parse` would happily coerce those.
  if (!/^\d{4}-\d{2}-\d{2}[T ]/.test(value)) {
    return null;
  }
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

interface RawTiming {
  end: number | null;
  endEpoch: number | null;
  start: number | null;
  startEpoch: number | null;
}

function readTiming(record: Record<string, unknown>): RawTiming {
  let start = offsetSeconds(
    START_KEYS.map((key) => record[key]).find(
      (value) => typeof value === "number" || typeof value === "string",
    ),
  );
  const end = offsetSeconds(
    END_KEYS.map((key) => record[key]).find(
      (value) => typeof value === "number" || typeof value === "string",
    ),
  );

  let startEpoch: number | null = null;
  const clock = readString(record, CLOCK_KEYS);

  if (clock) {
    const epoch = epochMilliseconds(clock);
    if (epoch !== null) {
      startEpoch = epoch;
    } else if (start === null) {
      start = clockSeconds(clock);
    }
  }

  return { end, endEpoch: null, start, startEpoch };
}

/**
 * @param rawSegments the `Transcript.segments` JSON exactly as stored.
 */
export function buildTimelineSegments(rawSegments: unknown): TimelineSegment[] {
  if (!Array.isArray(rawSegments)) {
    return [];
  }

  const parsed: Array<{ segment: TimelineSegment; timing: RawTiming }> = [];

  rawSegments.forEach((raw, rawIndex) => {
    const index = rawIndex + 1;

    if (typeof raw === "string") {
      const text = raw.trim();
      if (text) {
        parsed.push({
          segment: {
            endSeconds: null,
            index,
            speaker: `Speaker ${index}`,
            speakerId: null,
            startSeconds: null,
            text,
          },
          timing: { end: null, endEpoch: null, start: null, startEpoch: null },
        });
      }
      return;
    }

    if (!raw || typeof raw !== "object") {
      return;
    }

    const record = raw as Record<string, unknown>;
    const text = readString(record, TEXT_KEYS) ?? wordsToText(record.words);
    if (!text) {
      return;
    }

    parsed.push({
      segment: {
        endSeconds: null,
        index,
        speaker: readString(record, SPEAKER_KEYS) ?? `Speaker ${index}`,
        speakerId: readString(record, SPEAKER_ID_KEYS),
        startSeconds: null,
        text,
      },
      timing: readTiming(record),
    });
  });

  // Live-caption rows only know absolute wall time, so the meeting's own first
  // caption becomes t=0 and every later row is expressed relative to it.
  const epochs = parsed
    .map((entry) => entry.timing.startEpoch)
    .filter((value): value is number => value !== null);
  const epochBaseline = epochs.length > 0 ? Math.min(...epochs) : null;

  return parsed.map(({ segment, timing }) => {
    const start =
      timing.start ??
      (timing.startEpoch !== null && epochBaseline !== null
        ? Math.max(0, (timing.startEpoch - epochBaseline) / 1000)
        : null);

    return {
      ...segment,
      endSeconds:
        timing.end !== null && start !== null && timing.end > start
          ? timing.end
          : null,
      startSeconds: start === null ? null : Math.round(start * 100) / 100,
    };
  });
}

export function hasTimelineTiming(segments: TimelineSegment[]) {
  return segments.some((segment) => segment.startSeconds !== null);
}

export function transcriptSpanSeconds(segments: TimelineSegment[]) {
  const starts = segments
    .map((segment) => segment.startSeconds)
    .filter((value): value is number => value !== null);

  if (starts.length === 0) {
    return null;
  }

  const ends = segments
    .map((segment) => segment.endSeconds)
    .filter((value): value is number => value !== null);

  return Math.max(...starts, ...(ends.length > 0 ? ends : [0]));
}

function speakerKey(segment: TimelineSegment) {
  return segment.speakerId ?? segment.speaker.trim().toLocaleLowerCase();
}

function speakerNameKey(segment: TimelineSegment) {
  const name = segment.speaker.trim().toLocaleLowerCase();
  // Placeholder labels say nothing about who spoke; never merge on them.
  return /^(speaker|channel|unknown)\b/.test(name) ? null : `name:${name}`;
}

/**
 * One key per person. The same person can reach a transcript under several
 * ids (a seeded or relay id and their user id, or a rejoin), so segments that
 * share a speaker id OR a display name are one speaker. Returns the key for
 * every segment index; `buildSpeakerStats` and the timeline tab both use it.
 */
export function speakerIdentityKeys(segments: TimelineSegment[]) {
  const parent = new Map<string, string>();
  const find = (key: string): string => {
    const next = parent.get(key) ?? key;
    if (next === key) return key;
    const root = find(next);
    parent.set(key, root);
    return root;
  };
  const union = (left: string, right: string) => {
    const a = find(left);
    const b = find(right);
    if (a !== b) parent.set(b, a);
  };
  for (const segment of segments) {
    const id = speakerKey(segment);
    if (!parent.has(id)) parent.set(id, id);
    const name = speakerNameKey(segment);
    if (name) {
      if (!parent.has(name)) parent.set(name, name);
      union(id, name);
    }
  }
  return new Map(segments.map((segment) => [segment.index, find(speakerKey(segment))]));
}

/**
 * Per-utterance duration. Explicit `end` wins; otherwise the gap to the next
 * utterance is used, clamped so a long break after someone stops talking is not
 * credited to them as speaking time.
 */
function segmentDurations(segments: TimelineSegment[]) {
  return segments.map((segment, position) => {
    if (segment.startSeconds === null) {
      return null;
    }
    if (segment.endSeconds !== null) {
      return segment.endSeconds - segment.startSeconds;
    }

    const next = segments
      .slice(position + 1)
      .find((candidate) => candidate.startSeconds !== null);

    if (!next || next.startSeconds === null) {
      return null;
    }

    const gap = next.startSeconds - segment.startSeconds;
    return gap > 0 ? Math.min(gap, MAX_INFERRED_UTTERANCE_SECONDS) : null;
  });
}

export interface SpeakerStatsResult {
  basis: "line-count" | "talk-time";
  measuredSeconds: number | null;
  stats: SpeakerStat[];
}

export function buildSpeakerStats(
  segments: TimelineSegment[],
): SpeakerStatsResult {
  if (segments.length === 0) {
    return { basis: "line-count", measuredSeconds: null, stats: [] };
  }

  const durations = segmentDurations(segments);
  const timed = durations.some((value) => value !== null && value > 0);

  const order: string[] = [];
  const buckets = new Map<
    string,
    { seconds: number; segmentCount: number; speaker: string }
  >();
  const identity = speakerIdentityKeys(segments);

  segments.forEach((segment, position) => {
    const key = identity.get(segment.index) ?? speakerKey(segment);
    if (!buckets.has(key)) {
      order.push(key);
      buckets.set(key, { seconds: 0, segmentCount: 0, speaker: segment.speaker });
    }
    const bucket = buckets.get(key)!;
    bucket.segmentCount += 1;
    bucket.seconds += durations[position] ?? 0;
  });

  const totalSeconds = Array.from(buckets.values()).reduce(
    (sum, bucket) => sum + bucket.seconds,
    0,
  );
  const totalSegments = segments.length;

  const stats = order.map((key, position) => {
    const bucket = buckets.get(key)!;
    const share =
      timed && totalSeconds > 0
        ? (bucket.seconds / totalSeconds) * 100
        : (bucket.segmentCount / totalSegments) * 100;

    return {
      colorClass:
        SPEAKER_COLOR_CLASSES[position % SPEAKER_COLOR_CLASSES.length],
      colorToken:
        SPEAKER_COLOR_TOKENS[position % SPEAKER_COLOR_TOKENS.length],
      key,
      seconds: timed ? Math.round(bucket.seconds) : null,
      segmentCount: bucket.segmentCount,
      share: Math.round(share),
      speaker: bucket.speaker,
    } satisfies SpeakerStat;
  });

  return {
    basis: timed ? "talk-time" : "line-count",
    measuredSeconds: timed ? Math.round(totalSeconds) : null,
    stats: stats.sort((left, right) => right.share - left.share),
  };
}

/**
 * Evenness of participation across speakers. Reported as a derived index, not as
 * a measurement — it is a function of the diarized shares above and nothing else.
 */
export function participationBalance(stats: SpeakerStat[]) {
  if (stats.length === 0) return 0;
  if (stats.length === 1) return 0;

  const shares = stats.map((stat) => stat.share);
  const spread = Math.max(...shares) - Math.min(...shares);
  const balance = Math.max(0, 100 - spread);
  const breadthBonus = Math.min(20, (stats.length - 1) * 7);

  return Math.max(0, Math.min(100, Math.round(balance * 0.7 + breadthBonus)));
}

function chapterTitle(text: string) {
  const firstSentence = text.split(/(?<=[.!?؟])\s+/)[0] ?? text;
  const candidate = firstSentence.trim() || text.trim();
  return candidate.length > 72 ? `${candidate.slice(0, 71).trimEnd()}…` : candidate;
}

export function buildChapters(segments: TimelineSegment[]): TimelineChapter[] {
  if (segments.length === 0) {
    return [];
  }

  const groups: TimelineSegment[][] = [];

  for (const segment of segments) {
    const current = groups.at(-1);

    if (!current) {
      groups.push([segment]);
      continue;
    }

    const previous = current.at(-1)!;
    const gap =
      previous.startSeconds !== null && segment.startSeconds !== null
        ? segment.startSeconds - previous.startSeconds
        : null;
    const speakerChanged = speakerKey(previous) !== speakerKey(segment);

    const startsNewChapter =
      (gap !== null && gap > CHAPTER_GAP_SECONDS) ||
      current.length >= CHAPTER_MAX_SEGMENTS ||
      (speakerChanged && current.length >= 3);

    if (startsNewChapter) {
      groups.push([segment]);
    } else {
      current.push(segment);
    }
  }

  return groups.map((group) => {
    const first = group[0];
    const last = group.at(-1)!;
    const speakers: string[] = [];

    for (const segment of group) {
      if (!speakers.includes(segment.speaker)) {
        speakers.push(segment.speaker);
      }
    }

    return {
      endSeconds: last.endSeconds ?? last.startSeconds,
      id: `chapter-${first.index}`,
      segmentIndexes: group.map((segment) => segment.index),
      speakers,
      startSeconds: first.startSeconds,
      summary: group
        .map((segment) => segment.text)
        .join(" ")
        .slice(0, 220),
      title: chapterTitle(first.text),
    } satisfies TimelineChapter;
  });
}

export function formatClock(totalSeconds: number | null) {
  if (totalSeconds === null || !Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "--:--";
  }

  const whole = Math.floor(totalSeconds);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const seconds = whole % 60;

  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function formatMinutes(totalSeconds: number | null) {
  if (totalSeconds === null || !Number.isFinite(totalSeconds)) {
    return null;
  }
  if (totalSeconds < 60) {
    return `${Math.max(1, Math.round(totalSeconds))}s`;
  }
  return `${Math.round(totalSeconds / 60)}m`;
}

export function speakerInitials(value: string) {
  return (
    value
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toLocaleUpperCase() ?? "")
      .join("") || "?"
  );
}
