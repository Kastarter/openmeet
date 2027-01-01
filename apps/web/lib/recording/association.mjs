import { readFile } from "node:fs/promises";
import path from "node:path";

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

export async function associateRecordingFiles(files, meetings) {
  const metadataCache = new Map();
  const associations = [];
  const rejected = [];

  for (const file of files) {
    const metadataPath = path.join(path.dirname(file.absolutePath), "metadata.json");

    try {
      let metadataPromise = metadataCache.get(metadataPath);

      if (!metadataPromise) {
        metadataPromise = readFile(metadataPath, "utf8").then((contents) =>
          parseJibriMetadata(JSON.parse(contents), metadataPath),
        );
        metadataCache.set(metadataPath, metadataPromise);
      }

      const metadata = await metadataPromise;
      associations.push(associateRecordingFile(file, metadata, meetings));
    } catch (error) {
      rejected.push({
        file: file.relativePath,
        reason:
          error instanceof Error
            ? error.message
            : "Recording metadata could not be resolved.",
      });
    }
  }

  const partitioned = rejectCrossMeetingSessions(associations);

  rejected.push(
    ...partitioned.rejected.map(({ association, reason }) => ({
      file: association.file.relativePath,
      reason,
    })),
  );

  return {
    associations: partitioned.accepted,
    rejected,
  };
}
