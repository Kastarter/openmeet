import { normalizeGeneratedActionItemText } from "../action-item-integrity.mjs";

function actionItemsDataError(detail) {
  throw new Error(`LLM response actionItems ${detail}`);
}

function normalizeOptionalActionItemText(record, key, index) {
  const value = record[key];

  if (value === undefined || value === null) {
    return undefined;
  }

  if (typeof value !== "string") {
    return actionItemsDataError(
      `[${index}].${key} must be a string, null, or omitted.`,
    );
  }

  return value.trim() || undefined;
}

export function validateAndNormalizeActionItems(value) {
  if (!Array.isArray(value)) {
    return actionItemsDataError("must be an array, including when it is empty.");
  }

  return value.map((entry, index) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return actionItemsDataError(`[${index}] must be an object.`);
    }

    const item = typeof entry.item === "string" ? entry.item.trim() : "";

    if (!item) {
      return actionItemsDataError(`[${index}].item must be a non-empty string.`);
    }

    const normalizedItem = normalizeGeneratedActionItemText(item);

    if (!normalizedItem || !/[\p{L}\p{N}]/u.test(normalizedItem)) {
      return actionItemsDataError(
        `[${index}].item must include at least one letter or number.`,
      );
    }

    const owner = normalizeOptionalActionItemText(entry, "owner", index);
    const due = normalizeOptionalActionItemText(entry, "due", index);

    return {
      item,
      ...(owner ? { owner } : {}),
      ...(due ? { due } : {}),
    };
  });
}
