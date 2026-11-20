import path from "node:path";

import {
  formatTemplateSectionsForPrompt,
  parseStoredTemplateSections,
} from "../lib/ai/template-contract.mjs";

export const RECORDING_TRANSCRIPT_PART_TYPE = "openmeet.recording-part.v1";

export function buildInternalJobRequest({ limit, secret }) {
  const normalizedSecret = nonEmptyString(secret);

  if (!normalizedSecret) {
    throw new Error("The internal job runner secret is required.");
  }

  if (!Number.isSafeInteger(limit) || limit < 1) {
    throw new Error("The internal job runner limit must be a positive integer.");
  }

  return {
    body: JSON.stringify({ limit }),
    headers: {
      Authorization: `Bearer ${normalizedSecret}`,
      "Content-Type": "application/json",
    },
    method: "POST",
  };
}

export function buildInternalPortalUrl(origin, pathname) {
  const normalizedOrigin = nonEmptyString(origin);
  const normalizedPathname = nonEmptyString(pathname);

  if (!normalizedOrigin) {
    throw new Error("The internal portal origin is required.");
  }

  if (!normalizedPathname) {
    throw new Error("The internal portal pathname is required.");
  }

  const url = new URL(
    normalizedPathname.startsWith("/") ? normalizedPathname : `/${normalizedPathname}`,
    `${normalizedOrigin.replace(/\/+$/, "")}/`,
  );

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("The internal portal origin must use HTTP or HTTPS.");
  }

  return url.toString();
}

export async function runWorkerJobRunners(runners) {
  const entries = Object.entries(runners);
  const outcomes = await Promise.allSettled(entries.map(([, run]) => run()));

  return Object.fromEntries(
    outcomes.map((outcome, index) => {
      const [name] = entries[index];

      if (outcome.status === "fulfilled") {
        return [name, outcome.value];
      }

      return [
        name,
        {
          error:
            outcome.reason instanceof Error
              ? outcome.reason.message
              : "Unknown internal job runner error",
        },
      ];
    }),
  );
}

export async function runWorkerPollTasks({
  runAiGeneration,
  runStartingSoon,
  scan,
}) {
  const scanResult = await scan();
  const runners = {
    aiGeneration: runAiGeneration,
    ...(runStartingSoon ? { startingSoon: runStartingSoon } : {}),
  };
  const runnerResults = await runWorkerJobRunners(runners);

  return {
    ...scanResult,
    ...runnerResults,
  };
}

function nonEmptyString(value) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function parseJibriMetadata(value, metadataPath = "metadata.json") {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${metadataPath} must contain a JSON object.`);
  }

  const meetingSlug = nonEmptyString(value.meetingSlug);
  const roomName = nonEmptyString(value.roomName);
  const source = nonEmptyString(value.source);
  const sessionId = nonEmptyString(value.conference_details?.session_id);

  if (!meetingSlug) {
    throw new Error(`${metadataPath} is missing meetingSlug.`);
  }

  if (roomName && roomName !== meetingSlug) {
    throw new Error(
      `${metadataPath} has conflicting meetingSlug (${meetingSlug}) and roomName (${roomName}).`,
    );
  }

  if (source && source !== "openmeet") {
    throw new Error(`${metadataPath} has unsupported source ${source}.`);
  }

  if (!sessionId) {
    throw new Error(`${metadataPath} is missing conference_details.session_id.`);
  }

  return {
    meetingSlug,
    sessionId,
  };
}

export function associateRecordingFile(file, metadata, meetings) {
  const candidates = meetings.filter((meeting) => meeting.slug === metadata.meetingSlug);

  if (candidates.length === 0) {
    throw new Error(
      `No meeting has the exact metadata meetingSlug ${metadata.meetingSlug}.`,
    );
  }

  if (candidates.length > 1) {
    throw new Error(
      `Metadata meetingSlug ${metadata.meetingSlug} resolves to ${candidates.length} meetings.`,
    );
  }

  return {
    file,
    meeting: candidates[0],
    sessionId: metadata.sessionId,
  };
}

export function rejectCrossMeetingSessions(associations) {
  const meetingIdsBySession = new Map();

  for (const association of associations) {
    const meetingIds = meetingIdsBySession.get(association.sessionId) ?? new Set();
    meetingIds.add(association.meeting.id);
    meetingIdsBySession.set(association.sessionId, meetingIds);
  }

  const ambiguousSessions = new Set(
    [...meetingIdsBySession.entries()]
      .filter(([, meetingIds]) => meetingIds.size > 1)
      .map(([sessionId]) => sessionId),
  );
  const accepted = [];
  const rejected = [];

  for (const association of associations) {
    if (ambiguousSessions.has(association.sessionId)) {
      rejected.push({
        association,
        reason: `Jibri session ${association.sessionId} resolves to multiple meetings.`,
      });
    } else {
      accepted.push(association);
    }
  }

  return { accepted, rejected };
}

function timestampFromFilename(relativePath) {
  const match = path.posix
    .basename(relativePath.replaceAll(path.sep, "/"))
    .match(/_(\d{4})-(\d{2})-(\d{2})-(\d{2})-(\d{2})-(\d{2})(?:_[^/]*)?\.mp4$/i);

  if (!match) {
    return null;
  }

  return `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${match[6]}`;
}

export function recordingStartedAt(file) {
  const filenameTimestamp = timestampFromFilename(file.relativePath);

  if (filenameTimestamp) {
    return filenameTimestamp;
  }

  if (Number.isFinite(file.mtimeMs) && file.mtimeMs > 0) {
    return new Date(file.mtimeMs).toISOString();
  }

  return null;
}

export function compareRecordingFiles(left, right) {
  const leftTimestamp = recordingStartedAt(left);
  const rightTimestamp = recordingStartedAt(right);

  if (leftTimestamp && rightTimestamp && leftTimestamp !== rightTimestamp) {
    return leftTimestamp < rightTimestamp ? -1 : 1;
  }

  if (leftTimestamp !== rightTimestamp) {
    return leftTimestamp ? -1 : 1;
  }

  const leftPath = left.relativePath.replaceAll(path.sep, "/");
  const rightPath = right.relativePath.replaceAll(path.sep, "/");

  if (leftPath === rightPath) {
    return 0;
  }

  return leftPath < rightPath ? -1 : 1;
}

export function groupAssociatedRecordings(associations) {
  const batches = new Map();

  for (const association of associations) {
    let batch = batches.get(association.meeting.id);

    if (!batch) {
      batch = {
        meeting: association.meeting,
        sessions: new Map(),
      };
      batches.set(association.meeting.id, batch);
    }

    const sessionFiles = batch.sessions.get(association.sessionId) ?? [];
    sessionFiles.push(association.file);
    batch.sessions.set(association.sessionId, sessionFiles);
  }

  return [...batches.values()]
    .map((batch) => {
      const sessions = [...batch.sessions.entries()]
        .map(([sessionId, files]) => ({
          files: [...files].sort(compareRecordingFiles),
          sessionId,
        }))
        .sort((left, right) => {
          const fileOrder = compareRecordingFiles(left.files[0], right.files[0]);

          if (fileOrder || left.sessionId === right.sessionId) {
            return fileOrder;
          }

          return left.sessionId < right.sessionId ? -1 : 1;
        });

      return {
        files: sessions
          .flatMap((session) =>
            session.files.map((file) => ({ ...file, sessionId: session.sessionId })),
          )
          .sort(compareRecordingFiles),
        meeting: batch.meeting,
        sessions,
      };
    })
    .sort((left, right) => {
      if (left.meeting.slug === right.meeting.slug) {
        if (left.meeting.id === right.meeting.id) {
          return 0;
        }

        return left.meeting.id < right.meeting.id ? -1 : 1;
      }

      return left.meeting.slug < right.meeting.slug ? -1 : 1;
    });
}

export async function resolveCustomNotesTemplate(pool, templateId, ownerId) {
  const result = await pool.query(
    `
      SELECT id, slug, title, description, sections
      FROM "CustomNotesTemplate"
      WHERE id = $1
        AND "ownerId" = $2
      LIMIT 2
    `,
    [templateId, ownerId],
  );

  if (result.rows.length !== 1 || result.rows[0].id !== templateId) {
    throw new Error(
      `Custom notes template ${templateId} is unavailable for organizer ${ownerId}.`,
    );
  }

  const template = result.rows[0];

  return {
    builtIn: false,
    description: template.description ?? "",
    key: template.id,
    label: template.title,
    sections: parseStoredTemplateSections(template.sections, template.id),
    selectable: true,
    slug: template.slug,
  };
}

export function formatStructuredTemplateForPrompt(template) {
  return [
    `Title: ${template.label}`,
    `Description: ${template.description || "(none)"}`,
    "Sections to cover exactly:",
    formatTemplateSectionsForPrompt(template),
    "",
    "contentMd must use these h1 headings exactly:",
    ...template.sections.map((section) => `# ${section.heading}`),
  ].join("\n");
}

export function createRecordingTranscriptPart({
  file,
  objectKey,
  sessionId,
  transcription,
}) {
  const text = nonEmptyString(transcription.text);

  if (!text) {
    throw new Error(`Recording ${file.relativePath} produced an empty transcript part.`);
  }

  return {
    objectKey,
    recordedAt: recordingStartedAt(file),
    relativePath: file.relativePath.replaceAll(path.sep, "/"),
    sessionId,
    sourceSegments: Array.isArray(transcription.segments) ? transcription.segments : null,
    text,
    type: RECORDING_TRANSCRIPT_PART_TYPE,
  };
}

function isRecordingTranscriptPart(value) {
  return (
    value &&
    typeof value === "object" &&
    value.type === RECORDING_TRANSCRIPT_PART_TYPE &&
    nonEmptyString(value.text)
  );
}

function compareTranscriptParts(left, right) {
  if (left.objectKey === null && right.objectKey !== null) {
    return -1;
  }

  if (left.objectKey !== null && right.objectKey === null) {
    return 1;
  }

  if (left.recordedAt && right.recordedAt && left.recordedAt !== right.recordedAt) {
    return left.recordedAt < right.recordedAt ? -1 : 1;
  }

  if (left.recordedAt !== right.recordedAt) {
    return left.recordedAt ? -1 : 1;
  }

  const leftKey = left.relativePath ?? left.objectKey ?? "";
  const rightKey = right.relativePath ?? right.objectKey ?? "";
  return leftKey === rightKey ? 0 : leftKey < rightKey ? -1 : 1;
}

export function representedRecordingObjectKeys(existingTranscript) {
  if (!Array.isArray(existingTranscript?.segments)) {
    return new Set();
  }

  return new Set(
    existingTranscript.segments
      .filter(isRecordingTranscriptPart)
      .map((part) => nonEmptyString(part.objectKey))
      .filter(Boolean),
  );
}

export function mergeRecordingTranscripts(existingTranscript, newParts) {
  if (existingTranscript?.provider === "sautech-live") {
    throw new Error("Live-caption transcripts cannot be merged with recording transcripts.");
  }

  const existingParts = Array.isArray(existingTranscript?.segments)
    ? existingTranscript.segments.filter(isRecordingTranscriptPart)
    : [];
  const parts = new Map();

  if (existingParts.length > 0) {
    for (const part of existingParts) {
      parts.set(part.objectKey ?? `legacy:${parts.size}`, part);
    }
  } else if (nonEmptyString(existingTranscript?.text)) {
    parts.set("legacy:0", {
      objectKey: null,
      recordedAt: null,
      relativePath: null,
      sessionId: null,
      sourceSegments: Array.isArray(existingTranscript?.segments)
        ? existingTranscript.segments
        : null,
      text: existingTranscript.text.trim(),
      type: RECORDING_TRANSCRIPT_PART_TYPE,
    });
  }

  for (const part of newParts) {
    if (!isRecordingTranscriptPart(part) || !nonEmptyString(part.objectKey)) {
      throw new Error("Every new recording transcript part needs text and an objectKey.");
    }

    parts.set(part.objectKey, part);
  }

  const orderedParts = [...parts.values()].sort(compareTranscriptParts);
  const text = orderedParts
    .map((part) => part.text.trim())
    .filter(Boolean)
    .join("\n\n");

  if (!text) {
    throw new Error("Recording transcript merge produced no text.");
  }

  return {
    provider: "sautech",
    segments: orderedParts,
    text,
  };
}
