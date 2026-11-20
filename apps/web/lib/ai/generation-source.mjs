import crypto from "node:crypto";

function sha256(value) {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

export function digestGenerationTemplate(template) {
  return sha256(JSON.stringify(template));
}

export function digestGenerationRoughNotes(roughNotes) {
  return sha256(roughNotes);
}

export function digestGenerationContext(context) {
  return sha256(JSON.stringify(context));
}

export function generationSourceDigestsMatch(expected, current) {
  return (
    Boolean(expected.contextDigest) &&
    Boolean(expected.templateDigest) &&
    Boolean(expected.roughNotesDigest) &&
    expected.contextDigest === current.contextDigest &&
    expected.templateDigest === current.templateDigest &&
    expected.roughNotesDigest === current.roughNotesDigest
  );
}

export function describeUnavailableAiGenerationSource(recordingStatuses) {
  const recordingStatus = recordingStatuses.includes("uploaded")
    ? "uploaded"
    : recordingStatuses.includes("ingesting")
      ? "ingesting"
      : null;
  const error =
    recordingStatus === "uploaded"
      ? "A recording is uploaded, but its transcript is not ready. The recording worker must finish transcription before AI notes can be generated."
      : recordingStatus === "ingesting"
        ? "The recording is still being ingested. AI notes can be generated after its transcript is ready."
        : "No transcript or completed recording is available for AI notes generation.";

  return { error, recordingStatus };
}
