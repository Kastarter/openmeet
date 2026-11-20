import { createHash } from "node:crypto";
import { normalizeForTemplateComparison } from "./ai/template-contract.mjs";

const SOURCE_HASH_VERSION = "ai:v1";
const LEGACY_FULL_SOURCE_HASH_VERSION = "ai:legacy-full:v1";

export function normalizeGeneratedActionItemText(value) {
  return normalizeForTemplateComparison(value.replace(/\s+/gu, " ").trim());
}

export function truncateUnicodeText(value, maximumCodePoints) {
  if (!Number.isSafeInteger(maximumCodePoints) || maximumCodePoints < 0) {
    throw new RangeError("maximumCodePoints must be a non-negative safe integer.");
  }

  return Array.from(value).slice(0, maximumCodePoints).join("");
}

export function createActionItemSourceHash(normalizedText) {
  if (!normalizedText) {
    throw new Error("Cannot create an action-item source hash from empty text.");
  }

  const digest = createHash("sha256").update(normalizedText, "utf8").digest("hex");
  return `${SOURCE_HASH_VERSION}:${digest}`;
}

export function createLegacyFullActionItemSourceHash(text) {
  const normalizedSource = text
    .normalize("NFKC")
    .replace(/&/gu, " and ")
    .toLocaleLowerCase("und")
    .replace(/\s+/gu, " ")
    .trim();

  if (!normalizedSource) {
    throw new Error("Cannot create a legacy action-item source hash from empty text.");
  }

  const digest = createHash("sha256").update(normalizedSource, "utf8").digest("hex");
  return `${LEGACY_FULL_SOURCE_HASH_VERSION}:${digest}`;
}

export function planAiActionItemReconciliation(existingItems, generatedItems) {
  const existingByHash = new Map();
  const existingByNormalizedText = new Map();

  for (const item of existingItems) {
    if (item.sourceHash) {
      existingByHash.set(item.sourceHash, item);
    }
    existingByNormalizedText.set(item.normalizedText, item);

    // Migration-time SQL cannot reproduce every JavaScript Unicode edge case
    // (for example contextual case folding). Recompute identity from the stored
    // display text so legacy rows and tombstones still match future generations.
    const runtimeNormalizedText = normalizeGeneratedActionItemText(item.text ?? "");

    if (runtimeNormalizedText) {
      existingByNormalizedText.set(runtimeNormalizedText, item);
      existingByHash.set(createActionItemSourceHash(runtimeNormalizedText), item);
    }
  }

  const matchedExistingIds = new Set();
  const creates = [];
  const updates = [];

  for (const generated of generatedItems) {
    const existing =
      existingByHash.get(generated.sourceHash) ??
      existingByHash.get(createLegacyFullActionItemSourceHash(generated.text)) ??
      existingByNormalizedText.get(generated.normalizedText);

    if (!existing) {
      creates.push(generated);
      continue;
    }

    if (matchedExistingIds.has(existing.id)) {
      continue;
    }
    matchedExistingIds.add(existing.id);

    if (existing.dismissedAt) {
      continue;
    }

    if (existing.source === "manual" || existing.userEditedAt) {
      if (
        !existing.sourceHash ||
        existing.normalizedText !== generated.normalizedText
      ) {
        updates.push({
          data: {
            ...(existing.normalizedText !== generated.normalizedText
              ? { normalizedText: generated.normalizedText }
              : {}),
            ...(!existing.sourceHash
              ? { sourceHash: generated.sourceHash }
              : {}),
          },
          id: existing.id,
        });
      }
      continue;
    }

    updates.push({
      data: {
        due: generated.due,
        normalizedText: generated.normalizedText,
        owner: generated.owner,
        source: "ai",
        sourceHash: generated.sourceHash,
        text: generated.text,
      },
      id: existing.id,
    });
  }

  const deleteIds = existingItems
    .filter(
      (item) =>
        item.source === "ai" &&
        !item.dismissedAt &&
        !item.userEditedAt &&
        !matchedExistingIds.has(item.id),
    )
    .map((item) => item.id);

  return { creates, deleteIds, updates };
}
