import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { digestTranscript, runProcessMeeting } from "@/lib/ai/pipeline";
import { prisma } from "@/lib/prisma";
import { isSpeechLanguage, type SpeechLanguage } from "./protocol";

/**
 * Persistence for live captions. The meeting agent appends one row per final
 * caption; the meeting's `Transcript` (provider `openmeet-live`) is rebuilt
 * from those rows so the in-meeting AI and the notes pipeline read the same
 * text as every other transcript.
 */

export const LIVE_TRANSCRIPT_PROVIDER = "openmeet-live";

export interface LiveSegmentInput {
  id: string;
  language: SpeechLanguage;
  meetingId: string;
  speakerId: string;
  speakerName: string;
  startedAt: Date;
  text: string;
}

export interface LiveSegmentDto {
  id: string;
  language: SpeechLanguage;
  speakerId: string;
  speakerName: string;
  startedAt: string;
  text: string;
  translations: Partial<Record<SpeechLanguage, string>>;
}

function readTranslations(value: Prisma.JsonValue | null): Partial<Record<SpeechLanguage, string>> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Partial<Record<SpeechLanguage, string>> = {};
  for (const [key, text] of Object.entries(value)) {
    if (isSpeechLanguage(key) && typeof text === "string") out[key] = text;
  }
  return out;
}

export async function appendLiveSegment(input: LiveSegmentInput) {
  await prisma.liveTranscriptSegment.upsert({
    create: {
      id: input.id,
      language: input.language,
      meetingId: input.meetingId,
      speakerId: input.speakerId,
      speakerName: input.speakerName.slice(0, 160),
      startedAt: input.startedAt,
      text: input.text.slice(0, 4000),
    },
    update: { text: input.text.slice(0, 4000) },
    where: { id: input.id },
  });
}

export async function saveSegmentTranslation(id: string, language: SpeechLanguage, text: string) {
  await prisma.$transaction(async (transaction) => {
    const row = await transaction.liveTranscriptSegment.findUnique({
      select: { translations: true },
      where: { id },
    });
    if (!row) return;
    await transaction.liveTranscriptSegment.update({
      data: { translations: { ...readTranslations(row.translations), [language]: text.slice(0, 4000) } },
      where: { id },
    });
  });
}

export async function listLiveSegments(meetingId: string, options: { take?: number } = {}) {
  const rows = await prisma.liveTranscriptSegment.findMany({
    orderBy: [{ startedAt: "desc" }, { id: "desc" }],
    take: options.take ?? 500,
    where: { meetingId },
  });
  return rows.reverse().map(
    (row): LiveSegmentDto => ({
      id: row.id,
      language: isSpeechLanguage(row.language) ? row.language : "en",
      speakerId: row.speakerId,
      speakerName: row.speakerName,
      startedAt: row.startedAt.toISOString(),
      text: row.text,
      translations: readTranslations(row.translations),
    }),
  );
}

function clock(offsetMs: number) {
  const total = Math.max(0, Math.floor(offsetMs / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const mm = String(minutes).padStart(hours ? 2 : 1, "0");
  return `${hours ? `${hours}:` : ""}${mm}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Rebuilds the meeting Transcript from live segments. A transcript from
 * another source (recording ASR) is left alone. Returns the transcript or
 * null when there is nothing to write.
 */
export async function materializeLiveTranscript(meetingId: string) {
  return prisma.$transaction(
    async (transaction) => {
      // Same lock key as the notes pipeline, so generation never reads a half-written row.
      await transaction.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${meetingId}))::text`;
      const [meeting, rows, current] = await Promise.all([
        transaction.meeting.findUnique({
          select: { createdAt: true, scheduledAt: true },
          where: { id: meetingId },
        }),
        transaction.liveTranscriptSegment.findMany({
          orderBy: [{ startedAt: "asc" }, { id: "asc" }],
          where: { meetingId },
        }),
        transaction.transcript.findUnique({ where: { meetingId } }),
      ]);
      if (!meeting || rows.length === 0) return null;
      if (current && current.provider !== LIVE_TRANSCRIPT_PROVIDER && current.text.trim()) {
        return current;
      }

      // Offsets count from the first caption, which is when captions started.
      const origin = rows[0].startedAt.getTime();
      const segments = rows.map((row) => ({
        language: row.language,
        speaker: row.speakerName,
        speakerId: row.speakerId,
        start: Math.max(0, Math.round((row.startedAt.getTime() - origin) / 1000)),
        startedAt: row.startedAt.toISOString(),
        text: row.text,
      }));
      const text = rows
        .map((row) => `[${clock(row.startedAt.getTime() - origin)}] ${row.speakerName}: ${row.text}`)
        .join("\n");
      const digest = digestTranscript({ provider: LIVE_TRANSCRIPT_PROVIDER, segments, text });
      const json = JSON.parse(JSON.stringify(segments)) as Prisma.InputJsonValue;

      if (!current) {
        return transaction.transcript.create({
          data: { digest, meetingId, provider: LIVE_TRANSCRIPT_PROVIDER, segments: json, text },
        });
      }
      if (current.digest === digest) return current;
      return transaction.transcript.update({
        data: {
          digest,
          provider: LIVE_TRANSCRIPT_PROVIDER,
          revision: { increment: 1 },
          segments: json,
          text,
        },
        where: { id: current.id },
      });
    },
    { timeout: 15_000 },
  );
}

/**
 * Call end: write the final transcript and generate AI notes from it (when the
 * meeting has AI notes on). Idempotent per transcript digest, so the end route
 * and the agent can both call it.
 */
export async function finalizeLiveTranscript(meetingId: string) {
  const transcript = await materializeLiveTranscript(meetingId);
  if (!transcript || transcript.provider !== LIVE_TRANSCRIPT_PROVIDER) {
    return { notes: "skipped" as const, transcript };
  }
  const meeting = await prisma.meeting.findUnique({
    select: {
      enhancedNotes: { select: { sourceDigest: true, status: true } },
      organizer: { select: { aiNotesDefaultEnabled: true } },
    },
    where: { id: meetingId },
  });
  if (!meeting?.organizer.aiNotesDefaultEnabled) return { notes: "disabled" as const, transcript };
  const notes = meeting.enhancedNotes;
  if (notes && notes.sourceDigest === transcript.digest && notes.status !== "failed") {
    return { notes: "current" as const, transcript };
  }
  await runProcessMeeting(meetingId, { triggerKey: `live:${meetingId}:${transcript.digest}` });
  return { notes: "generated" as const, transcript };
}
