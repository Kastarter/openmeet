export type MeetingEvidenceToken =
  | { type: "evidence"; index: number; marker: string }
  | { type: "text"; value: string };

const EVIDENCE_MARKER_PATTERN = /\[S([1-9]\d*)\]/g;
const EVIDENCE_HREF_PATTERN = /^#meeting-transcript-segment-([1-9]\d*)$/;

function appendText(tokens: MeetingEvidenceToken[], value: string) {
  if (!value) {
    return;
  }

  const previous = tokens.at(-1);

  if (previous?.type === "text") {
    previous.value += value;
    return;
  }

  tokens.push({ type: "text", value });
}

export function parseMeetingEvidenceMarkers(
  content: string,
  existingIndexes: Iterable<number>,
) {
  const validIndexes = new Set(existingIndexes);
  const tokens: MeetingEvidenceToken[] = [];
  let cursor = 0;

  for (const match of content.matchAll(EVIDENCE_MARKER_PATTERN)) {
    const matchIndex = match.index;
    const marker = match[0];
    const segmentIndex = Number(match[1]);

    appendText(tokens, content.slice(cursor, matchIndex));

    if (Number.isSafeInteger(segmentIndex) && validIndexes.has(segmentIndex)) {
      tokens.push({ type: "evidence", index: segmentIndex, marker });
    } else {
      appendText(tokens, marker);
    }

    cursor = matchIndex + marker.length;
  }

  appendText(tokens, content.slice(cursor));
  return tokens;
}

export function linkifyMeetingEvidenceMarkers(
  content: string,
  existingIndexes: Iterable<number>,
) {
  return parseMeetingEvidenceMarkers(content, existingIndexes)
    .map((token) =>
      token.type === "evidence"
        ? `${token.marker}(#meeting-transcript-segment-${token.index})`
        : token.value,
    )
    .join("");
}

export function meetingEvidenceIndexFromHref(href: string | undefined) {
  if (!href) {
    return null;
  }

  const match = EVIDENCE_HREF_PATTERN.exec(href);

  if (!match) {
    return null;
  }

  const index = Number(match[1]);
  return Number.isSafeInteger(index) ? index : null;
}
