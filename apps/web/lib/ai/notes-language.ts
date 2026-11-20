export type AiNotesLanguage = "ar" | "en" | "und";

interface EnhancedNotesLanguageState {
  actionItems: unknown;
  contentMd: string;
  language: string | null;
  summaryMd: string;
}

function actionItemStrings(value: unknown): string[] {
  if (typeof value === "string") {
    return [value];
  }

  if (Array.isArray(value)) {
    return value.flatMap(actionItemStrings);
  }

  if (!value || typeof value !== "object") {
    return [];
  }

  return Object.values(value).flatMap(actionItemStrings);
}

function inferWrittenLanguage(value: string): AiNotesLanguage {
  const arabicCount = value.match(/\p{Script=Arabic}/gu)?.length ?? 0;
  const latinCount = value.match(/\p{Script=Latin}/gu)?.length ?? 0;

  if (arabicCount >= 4 && arabicCount >= latinCount * 1.5) {
    return "ar";
  }

  if (latinCount >= 4 && latinCount >= arabicCount * 1.5) {
    return "en";
  }

  return "und";
}

export function resolveAiNotesLanguage(
  enhancedNotes: EnhancedNotesLanguageState | null,
  preferredLanguage: string,
): AiNotesLanguage {
  const hasGeneratedPayload = Boolean(
    enhancedNotes &&
      (enhancedNotes.contentMd.trim() ||
        enhancedNotes.summaryMd.trim() ||
        (Array.isArray(enhancedNotes.actionItems) &&
          enhancedNotes.actionItems.length > 0)),
  );
  if (!hasGeneratedPayload) {
    return preferredLanguage === "ar" ? "ar" : "en";
  }

  const storedLanguage = enhancedNotes?.language;

  if (storedLanguage === "ar") {
    return "ar";
  }

  const inferredLanguage = inferWrittenLanguage(
    [
      enhancedNotes?.contentMd ?? "",
      enhancedNotes?.summaryMd ?? "",
      ...actionItemStrings(enhancedNotes?.actionItems),
    ].join("\n"),
  );

  // The original migration stamped every legacy publication as English.
  // Override that value only when the content is strongly Arabic; otherwise a
  // known generation-time value remains authoritative.
  if (storedLanguage === "en") {
    return inferredLanguage === "ar" ? "ar" : "en";
  }

  return inferredLanguage;
}
