import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { CurrentUser } from "@/lib/auth";
import type {
  MeetingSearchMatchedField,
  MeetingSearchResult,
  MeetingSearchSnippetSegment,
} from "@/lib/meeting-search-types";
import { visibleMeetingWhereForUser } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";

const MAX_QUERY_LENGTH = 120;
const MAX_RESULTS = 20;
const SEARCH_CANDIDATE_LIMIT = 60;
const SNIPPET_CONTEXT_CHARS = 74;
const SNIPPET_MAX_CHARS = 180;

const FIELD_SCORE: Record<MeetingSearchMatchedField, number> = {
  title: 300,
  notes: 200,
  transcript: 100,
};

interface MatchCandidate {
  field: MeetingSearchMatchedField;
  snippet: MeetingSearchSnippetSegment[];
  score: number;
}

export function normalizeMeetingSearchQuery(query: string) {
  return query.replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH);
}

function plainTextFromMarkdown(value: string) {
  return value
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_~|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildSnippetSegments(text: string, query: string): MeetingSearchSnippetSegment[] {
  if (!text) {
    return [];
  }

  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const firstMatch = lowerText.indexOf(lowerQuery);

  if (firstMatch < 0) {
    const fallback = text.slice(0, SNIPPET_MAX_CHARS).trim();
    return fallback ? [{ highlighted: false, text: fallback }] : [];
  }

  const start = Math.max(0, firstMatch - SNIPPET_CONTEXT_CHARS);
  const end = Math.min(
    text.length,
    firstMatch + query.length + SNIPPET_CONTEXT_CHARS,
  );
  const snippet = `${start > 0 ? "... " : ""}${text.slice(start, end).trim()}${
    end < text.length ? " ..." : ""
  }`;
  const lowerSnippet = snippet.toLowerCase();
  const segments: MeetingSearchSnippetSegment[] = [];
  let cursor = 0;
  let matchIndex = lowerSnippet.indexOf(lowerQuery);

  while (matchIndex >= 0) {
    if (matchIndex > cursor) {
      segments.push({
        highlighted: false,
        text: snippet.slice(cursor, matchIndex),
      });
    }

    segments.push({
      highlighted: true,
      text: snippet.slice(matchIndex, matchIndex + query.length),
    });
    cursor = matchIndex + query.length;
    matchIndex = lowerSnippet.indexOf(lowerQuery, cursor);
  }

  if (cursor < snippet.length) {
    segments.push({
      highlighted: false,
      text: snippet.slice(cursor),
    });
  }

  return segments;
}

function scoreTextMatch(field: MeetingSearchMatchedField, text: string, query: string) {
  const normalizedText = plainTextFromMarkdown(text);
  const firstMatch = normalizedText.toLowerCase().indexOf(query.toLowerCase());

  if (firstMatch < 0) {
    return null;
  }

  return {
    field,
    score: FIELD_SCORE[field] + Math.max(0, 80 - firstMatch),
    snippet: buildSnippetSegments(normalizedText, query),
  } satisfies MatchCandidate;
}

function bestCandidate(candidates: Array<MatchCandidate | null>) {
  return candidates
    .filter((candidate): candidate is MatchCandidate => candidate !== null)
    .sort((left, right) => right.score - left.score)[0] ?? null;
}

export async function searchVisibleMeetings(
  user: Pick<CurrentUser, "email" | "id" | "organizationId">,
  rawQuery: string,
): Promise<MeetingSearchResult[]> {
  const query = normalizeMeetingSearchQuery(rawQuery);

  if (!query) {
    return [];
  }

  const textFilter = {
    contains: query,
    mode: "insensitive",
  } satisfies Prisma.StringFilter;
  const visibleWhere = visibleMeetingWhereForUser(user);
  const meetings = await prisma.meeting.findMany({
    include: {
      _count: {
        select: {
          recordings: true,
        },
      },
      enhancedNotes: {
        select: {
          contentMd: true,
          status: true,
          summaryMd: true,
        },
      },
      notes: {
        orderBy: { updatedAt: "desc" },
        select: {
          contentMd: true,
        },
        where: {
          userId: user.id,
        },
      },
      organizer: {
        select: {
          name: true,
        },
      },
      transcript: {
        select: {
          createdAt: true,
          text: true,
        },
      },
    },
    orderBy: [{ scheduledAt: "desc" }, { createdAt: "desc" }],
    take: SEARCH_CANDIDATE_LIMIT,
    where: {
      AND: [
        visibleWhere,
        {
          OR: [
            { title: textFilter },
            {
              enhancedNotes: {
                is: {
                  OR: [
                    { summaryMd: textFilter },
                    { contentMd: textFilter },
                  ],
                },
              },
            },
            {
              notes: {
                some: {
                  contentMd: textFilter,
                  userId: user.id,
                },
              },
            },
            {
              transcript: {
                is: {
                  text: textFilter,
                },
              },
            },
          ],
        },
      ],
    },
  });

  const results: MeetingSearchResult[] = [];

  for (const meeting of meetings) {
    const candidate = bestCandidate([
      scoreTextMatch("title", meeting.title, query),
      scoreTextMatch("notes", meeting.enhancedNotes?.summaryMd ?? "", query),
      scoreTextMatch("notes", meeting.enhancedNotes?.contentMd ?? "", query),
      ...meeting.notes.map((note) => scoreTextMatch("notes", note.contentMd, query)),
      scoreTextMatch("transcript", meeting.transcript?.text ?? "", query),
    ]);

    if (!candidate) {
      continue;
    }

    const meetingDate = meeting.scheduledAt ?? meeting.createdAt;
    const roughNotes = meeting.notes.filter((note) => note.contentMd.trim());

    results.push({
      aiNotesStatus: meeting.enhancedNotes?.status ?? null,
      createdAt: meeting.createdAt.toISOString(),
      date: meetingDate.toISOString(),
      durationMinutes: meeting.durationMinutes,
      field: candidate.field,
      id: meeting.id,
      organizerName: meeting.organizer.name?.trim() || null,
      recordingCount: meeting._count.recordings,
      roughNoteCount: roughNotes.length,
      scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
      score: candidate.score,
      slug: meeting.slug,
      snippet: candidate.snippet,
      title: meeting.title,
      transcriptCreatedAt: meeting.transcript?.createdAt.toISOString() ?? null,
    });
  }

  return results
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return new Date(right.date).getTime() - new Date(left.date).getTime();
    })
    .slice(0, MAX_RESULTS);
}
