import { normalizeUnicodeTextForComparison } from "@/lib/ai/template-contract.mjs";
import {
  normalizeTranscriptSegments,
  renderIndexedTranscript,
  renderIndexedTranscriptSegment,
  type IndexedTranscriptSegment,
} from "@/lib/meeting-transcript";

/**
 * Transcripts up to this size go to the model whole. About 40-60k tokens,
 * which covers a three-hour meeting. Lexical retrieval over a 60-minute
 * meeting missed facts phrased differently from the question, Arabic lines,
 * follow-ups ("why was it moved?") and later reversals of a decision.
 */
export const FULL_TRANSCRIPT_CHAR_BUDGET = 160_000;
export const TRANSCRIPT_CHUNK_CHAR_TARGET = 4_000;
export const TRANSCRIPT_RETRIEVAL_TOP_K = 4;
export const TRANSCRIPT_EDGE_SEGMENT_COUNT = 2;
export const TRANSCRIPT_EDGE_SEGMENT_TEXT_CHARS = 600;

export interface TranscriptChunk {
  endIndex: number;
  searchText: string;
  segmentIndexes: number[];
  startIndex: number;
  text: string;
}

export interface PreparedTranscriptContext {
  hasContent: boolean;
  includedSegmentIndexes: number[];
  indexedSegments: IndexedTranscriptSegment[];
  mode: "full" | "retrieval";
  sourceCharCount: number;
  text: string;
}

function cleanText(value: string | null | undefined) {
  return value?.replace(/\r\n/g, "\n").trim() ?? "";
}

function excerptText(value: string, maxChars: number) {
  if (value.length <= maxChars) {
    return value;
  }

  const marker = " … [segment excerpt] … ";
  const availableChars = Math.max(2, maxChars - marker.length);
  const headChars = Math.ceil(availableChars * 0.6);
  const tailChars = availableChars - headChars;

  return `${value.slice(0, headChars).trimEnd()}${marker}${value
    .slice(-tailChars)
    .trimStart()}`;
}

function renderSegmentExcerpt(
  segment: IndexedTranscriptSegment,
  maxTextChars: number,
) {
  return renderIndexedTranscriptSegment({
    ...segment,
    text: excerptText(segment.text, maxTextChars),
  });
}

export function normalizeTranscriptSearchText(value: string) {
  return normalizeUnicodeTextForComparison(value);
}

export function transcriptSearchTokens(value: string) {
  const normalized = normalizeTranscriptSearchText(value);
  return normalized ? normalized.split(" ") : [];
}

export function createTranscriptChunks(
  segments: IndexedTranscriptSegment[],
  charTarget = TRANSCRIPT_CHUNK_CHAR_TARGET,
) {
  if (!Number.isSafeInteger(charTarget) || charTarget < 64) {
    throw new RangeError("Transcript chunk target must be an integer of at least 64.");
  }

  const chunks: TranscriptChunk[] = [];
  const maxSegmentTextChars = Math.max(1, charTarget - 64);
  let currentSegments: IndexedTranscriptSegment[] = [];
  let currentLines: string[] = [];
  let currentLength = 0;

  function finishChunk() {
    if (currentSegments.length === 0) {
      return;
    }

    chunks.push({
      endIndex: currentSegments.at(-1)?.index ?? currentSegments[0].index,
      searchText: currentSegments
        .map((segment) =>
          [segment.speaker, segment.text].filter(Boolean).join(" "),
        )
        .join("\n"),
      segmentIndexes: currentSegments.map((segment) => segment.index),
      startIndex: currentSegments[0].index,
      text: currentLines.join("\n"),
    });
    currentSegments = [];
    currentLines = [];
    currentLength = 0;
  }

  for (const segment of segments) {
    const line = renderSegmentExcerpt(segment, maxSegmentTextChars);
    const separatorLength = currentLines.length > 0 ? 1 : 0;

    if (
      currentLines.length > 0 &&
      currentLength + separatorLength + line.length > charTarget
    ) {
      finishChunk();
    }

    currentSegments.push(segment);
    currentLines.push(line);
    currentLength += (currentLines.length > 1 ? 1 : 0) + line.length;
  }

  finishChunk();
  return chunks;
}

export function scoreTranscriptChunk(chunk: TranscriptChunk, query: string) {
  const normalizedQuery = normalizeTranscriptSearchText(query);

  if (!normalizedQuery) {
    return 0;
  }

  const queryTokens = new Set(transcriptSearchTokens(normalizedQuery));
  const normalizedChunk = normalizeTranscriptSearchText(chunk.searchText);
  const chunkTokens = new Set(transcriptSearchTokens(normalizedChunk));
  let overlapCount = 0;

  for (const token of queryTokens) {
    if (chunkTokens.has(token)) {
      overlapCount += 1;
    }
  }

  const overlapScore = overlapCount / queryTokens.size;
  const exactPhraseBonus = normalizedChunk.includes(normalizedQuery) ? 1 : 0;

  return exactPhraseBonus + overlapScore;
}

export function selectTranscriptChunks(
  chunks: TranscriptChunk[],
  query: string,
  topK = TRANSCRIPT_RETRIEVAL_TOP_K,
) {
  if (!Number.isSafeInteger(topK) || topK < 1) {
    throw new RangeError("Transcript retrieval top-K must be a positive integer.");
  }

  return chunks
    .map((chunk) => ({ chunk, score: scoreTranscriptChunk(chunk, query) }))
    .sort(
      (left, right) =>
        right.score - left.score || left.chunk.startIndex - right.chunk.startIndex,
    )
    .slice(0, topK);
}

function segmentRangeLabel(startIndex: number, endIndex: number) {
  return `[S${startIndex}-S${endIndex}]`;
}

function renderEdgeContext(
  label: "HEAD" | "TAIL",
  segments: IndexedTranscriptSegment[],
) {
  if (segments.length === 0) {
    return `${label} CONTEXT\n(none)`;
  }

  return [
    `${label} CONTEXT ${segmentRangeLabel(
      segments[0].index,
      segments.at(-1)?.index ?? segments[0].index,
    )}`,
    segments
      .map((segment) =>
        renderSegmentExcerpt(segment, TRANSCRIPT_EDGE_SEGMENT_TEXT_CHARS),
      )
      .join("\n"),
  ].join("\n");
}

function clampRawTranscript(value: string, maxChars: number) {
  if (value.length <= maxChars) {
    return value;
  }

  const marker =
    "\n\n[Raw transcript middle omitted because no diarized segments were available.]\n\n";
  const availableChars = Math.max(2, maxChars - marker.length);
  const headChars = Math.ceil(availableChars * 0.6);
  const tailChars = availableChars - headChars;

  return `${value.slice(0, headChars).trimEnd()}${marker}${value
    .slice(-tailChars)
    .trimStart()}`;
}

export function prepareMeetingTranscriptContext({
  budget = FULL_TRANSCRIPT_CHAR_BUDGET,
  query,
  rawText,
  segments,
}: {
  budget?: number;
  query: string;
  rawText: string | null | undefined;
  segments: unknown;
}): PreparedTranscriptContext {
  if (!Number.isSafeInteger(budget) || budget < 1) {
    throw new RangeError("Full transcript budget must be a positive integer.");
  }

  const indexedSegments = normalizeTranscriptSegments(segments);

  if (indexedSegments.length === 0) {
    const rawTranscript = cleanText(rawText);

    return {
      hasContent: Boolean(rawTranscript),
      includedSegmentIndexes: [],
      indexedSegments,
      mode: rawTranscript.length <= budget ? "full" : "retrieval",
      sourceCharCount: rawTranscript.length,
      text:
        rawTranscript.length <= budget
          ? rawTranscript
          : [
              "RAW TRANSCRIPT FALLBACK (no linkable diarized segments)",
              clampRawTranscript(rawTranscript, budget),
            ].join("\n"),
    };
  }

  const fullTranscript = renderIndexedTranscript(indexedSegments);

  if (fullTranscript.length <= budget) {
    return {
      hasContent: true,
      includedSegmentIndexes: indexedSegments.map((segment) => segment.index),
      indexedSegments,
      mode: "full",
      sourceCharCount: fullTranscript.length,
      text: fullTranscript,
    };
  }

  const chunks = createTranscriptChunks(indexedSegments);
  const selectedChunks = selectTranscriptChunks(chunks, query);
  const headSegments = indexedSegments.slice(0, TRANSCRIPT_EDGE_SEGMENT_COUNT);
  const tailSegments = indexedSegments.slice(-TRANSCRIPT_EDGE_SEGMENT_COUNT);
  const includedSegmentIndexes = new Set([
    ...headSegments.map((segment) => segment.index),
    ...tailSegments.map((segment) => segment.index),
    ...selectedChunks.flatMap(({ chunk }) => chunk.segmentIndexes),
  ]);
  const matchedChunks = selectedChunks
    .map(({ chunk }, rank) =>
      [
        `MATCH ${rank + 1} ${segmentRangeLabel(chunk.startIndex, chunk.endIndex)}`,
        chunk.text,
      ].join("\n"),
    )
    .join("\n\n");

  return {
    hasContent: true,
    includedSegmentIndexes: [...includedSegmentIndexes].sort(
      (left, right) => left - right,
    ),
    indexedSegments,
    mode: "retrieval",
    sourceCharCount: fullTranscript.length,
    text: [
      "RETRIEVED TRANSCRIPT CONTEXT (segment numbers are global)",
      renderEdgeContext("HEAD", headSegments),
      "TOP LEXICAL MATCHES",
      matchedChunks || "(none)",
      renderEdgeContext("TAIL", tailSegments),
    ].join("\n\n"),
  };
}
