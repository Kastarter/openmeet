import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_NOTES_TEMPLATE,
  isNotesTemplateKey,
  normalizeCustomNotesTemplateInput,
  parseStoredTemplateSections,
  resolveNotesTemplate,
  type CustomNotesTemplateInput,
  type StructuredNotesTemplate,
} from "@/lib/ai/templates";

type CustomNotesTemplateRow = {
  description: string;
  id: string;
  ownerId: string;
  sections: Prisma.JsonValue;
  slug: string;
  title: string;
};

type TemplateReadClient = Pick<Prisma.TransactionClient, "customNotesTemplate">;

function jsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

function slugifyTemplateTitle(title: string) {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return slug || "template";
}

function serializeCustomTemplate(
  template: CustomNotesTemplateRow,
  { selectable }: { selectable: boolean },
): StructuredNotesTemplate {
  return {
    builtIn: false,
    description: template.description,
    key: template.id,
    label: template.title,
    sections: parseStoredTemplateSections(template.sections, template.id),
    selectable,
    slug: template.slug,
  };
}

async function createUniqueTemplateSlug(ownerId: string, title: string) {
  const baseSlug = slugifyTemplateTitle(title);

  for (let index = 0; index < 50; index += 1) {
    const slug = index === 0 ? baseSlug : `${baseSlug}-${index + 1}`;
    const existing = await prisma.customNotesTemplate.findUnique({
      select: { id: true },
      where: {
        ownerId_slug: {
          ownerId,
          slug,
        },
      },
    });

    if (!existing) {
      return slug;
    }
  }

  return `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;
}

export async function getNotesTemplateOptionsForUser(
  userId: string,
  referencedTemplateIds: string[] = [],
) {
  const ownTemplates = await prisma.customNotesTemplate.findMany({
    orderBy: [{ updatedAt: "desc" }, { title: "asc" }],
    where: { ownerId: userId },
  });
  const ownTemplateIds = new Set(ownTemplates.map((template) => template.id));
  const referencedCustomIds = referencedTemplateIds.filter(
    (templateId) =>
      templateId &&
      !isNotesTemplateKey(templateId) &&
      templateId !== DEFAULT_NOTES_TEMPLATE &&
      !ownTemplateIds.has(templateId),
  );
  const referencedTemplates =
    referencedCustomIds.length > 0
      ? await prisma.customNotesTemplate.findMany({
          orderBy: [{ updatedAt: "desc" }, { title: "asc" }],
          where: {
            id: { in: referencedCustomIds },
          },
        })
      : [];

  return [
    ...ownTemplates.map((template) =>
      serializeCustomTemplate(template, { selectable: true }),
    ),
    ...referencedTemplates.map((template) =>
      serializeCustomTemplate(template, { selectable: false }),
    ),
  ];
}

export async function resolveNotesTemplateForGeneration(
  value: string | null | undefined,
  ownerId?: string,
  client: TemplateReadClient = prisma,
) {
  if (isNotesTemplateKey(value)) {
    return resolveNotesTemplate(value);
  }

  if (!value) {
    return resolveNotesTemplate(DEFAULT_NOTES_TEMPLATE);
  }

  if (!ownerId) {
    throw new Error(`Custom notes template ${value} requires a meeting organizer.`);
  }

  const template = await client.customNotesTemplate.findFirst({
    where: {
      id: value,
      ownerId,
    },
  });

  if (!template) {
    throw new Error(
      `Custom notes template ${value} is unavailable for this meeting organizer.`,
    );
  }

  return serializeCustomTemplate(template, { selectable: true });
}

export async function requireSelectableNotesTemplateIdentifier({
  allowStoredTemplate,
  ownerId,
  value,
}: {
  allowStoredTemplate?: string | null;
  ownerId: string | null | undefined;
  value: string;
}) {
  if (isNotesTemplateKey(value)) {
    return value;
  }

  if (!ownerId) {
    throw new Error("Unsupported notes template.");
  }

  const ownTemplate = await prisma.customNotesTemplate.findFirst({
    select: { id: true },
    where: {
      id: value,
      ownerId,
    },
  });

  if (ownTemplate) {
    return ownTemplate.id;
  }

  if (allowStoredTemplate === value) {
    const storedTemplate = await prisma.customNotesTemplate.findUnique({
      select: { id: true },
      where: { id: value },
    });

    if (storedTemplate) {
      return storedTemplate.id;
    }
  }

  throw new Error("Unsupported notes template.");
}

export async function resolveDefaultNotesTemplateIdentifier(
  value: string | null | undefined,
  ownerId: string,
) {
  if (isNotesTemplateKey(value)) {
    return value;
  }

  if (!value) {
    return DEFAULT_NOTES_TEMPLATE;
  }

  const customTemplate = await prisma.customNotesTemplate.findFirst({
    select: { id: true },
    where: {
      id: value,
      ownerId,
    },
  });

  return customTemplate?.id ?? DEFAULT_NOTES_TEMPLATE;
}

export async function createCustomNotesTemplate(
  ownerId: string,
  input: CustomNotesTemplateInput,
) {
  const normalized = normalizeCustomNotesTemplateInput(input);
  const slug = await createUniqueTemplateSlug(ownerId, normalized.title);
  const template = await prisma.customNotesTemplate.create({
    data: {
      description: normalized.description,
      ownerId,
      sections: jsonValue(normalized.sections),
      slug,
      title: normalized.title,
    },
  });

  return serializeCustomTemplate(template, { selectable: true });
}

export async function updateCustomNotesTemplate(
  ownerId: string,
  templateId: string,
  input: CustomNotesTemplateInput,
) {
  const normalized = normalizeCustomNotesTemplateInput(input);
  const existing = await prisma.customNotesTemplate.findFirst({
    select: { id: true },
    where: {
      id: templateId,
      ownerId,
    },
  });

  if (!existing) {
    throw new Error("Template not found.");
  }

  const template = await prisma.customNotesTemplate.update({
    data: {
      description: normalized.description,
      sections: jsonValue(normalized.sections),
      title: normalized.title,
    },
    where: {
      id: existing.id,
    },
  });

  return serializeCustomTemplate(template, { selectable: true });
}

export async function deleteCustomNotesTemplate(ownerId: string, templateId: string) {
  const existing = await prisma.customNotesTemplate.findFirst({
    select: { id: true },
    where: {
      id: templateId,
      ownerId,
    },
  });

  if (!existing) {
    throw new Error("Template not found.");
  }

  await prisma.$transaction([
    prisma.customNotesTemplate.delete({
      where: {
        id: existing.id,
      },
    }),
    prisma.user.updateMany({
      data: { defaultNotesTemplate: DEFAULT_NOTES_TEMPLATE },
      where: {
        defaultNotesTemplate: templateId,
        id: ownerId,
      },
    }),
    prisma.meeting.updateMany({
      data: { notesTemplate: DEFAULT_NOTES_TEMPLATE },
      where: {
        notesTemplate: templateId,
      },
    }),
  ]);
}
