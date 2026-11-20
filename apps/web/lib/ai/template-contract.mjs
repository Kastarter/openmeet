export function normalizeUnicodeTextForComparison(text) {
  return text
    .normalize("NFKC")
    .toLocaleLowerCase("und")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

export function normalizeForTemplateComparison(text) {
  return normalizeUnicodeTextForComparison(
    text.normalize("NFKC").replace(/&/gu, " and "),
  );
}

function templateDataError(context, detail) {
  throw new Error(`${context}: ${detail}`);
}

function normalizeSectionStyle(value) {
  return value === "prose" ? "prose" : "bullets";
}

export function validateNotesTemplateSections(value, context = "notes template sections") {
  if (!Array.isArray(value)) {
    return templateDataError(context, "sections must be an array");
  }

  if (value.length === 0) {
    return templateDataError(context, "add at least one section");
  }

  if (value.length > 12) {
    return templateDataError(context, "templates can have at most 12 sections");
  }

  const seenHeadings = new Set();

  return value.map((section, index) => {
    if (!section || typeof section !== "object") {
      return templateDataError(
        context,
        `sections[${index}] must be an object with heading and instructions`,
      );
    }

    const heading = typeof section.heading === "string" ? section.heading.trim() : "";
    const instructions =
      typeof section.instructions === "string" ? section.instructions.trim() : "";
    if (!heading) {
      return templateDataError(context, `sections[${index}].heading is required`);
    }

    if (heading.length > 80) {
      return templateDataError(
        context,
        `sections[${index}].heading must be 80 characters or fewer`,
      );
    }

    const normalizedHeading = normalizeForTemplateComparison(heading);

    if (!normalizedHeading || !/[\p{L}\p{N}]/u.test(normalizedHeading)) {
      return templateDataError(
        context,
        `sections[${index}].heading must include at least one letter or number`,
      );
    }

    if (instructions.length > 600) {
      return templateDataError(
        context,
        `sections[${index}].instructions must be 600 characters or fewer`,
      );
    }

    if (seenHeadings.has(normalizedHeading)) {
      return templateDataError(context, `section heading "${heading}" is duplicated`);
    }

    seenHeadings.add(normalizedHeading);

    return {
      heading,
      instructions,
      style: normalizeSectionStyle(
        typeof section.style === "string" ? section.style : undefined,
      ),
    };
  });
}

export function parseStoredTemplateSections(value, templateId) {
  const parsed = typeof value === "string" ? JSON.parse(value) : value;
  return validateNotesTemplateSections(parsed, `template ${templateId}`);
}

export function formatTemplateSectionsForPrompt(template) {
  return template.sections
    .map((section, index) => {
      const instructions = section.instructions
        ? `\n   Instructions: ${section.instructions}`
        : "";

      return `${index + 1}. ${section.heading}\n   Style: ${
        section.style === "prose" ? "prose paragraphs" : "markdown bullets"
      }${instructions}`;
    })
    .join("\n");
}
