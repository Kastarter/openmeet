"use client";

import { useId, useState, useTransition } from "react";
import {
  AlertDialog,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  SelectItem,
  Separator,
  Textarea,
  toast,
} from "@openmeet/ui";
import {
  ArrowDown,
  ArrowUp,
  FileText,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  createCustomNotesTemplateAction,
  deleteCustomNotesTemplateAction,
  updateCustomNotesTemplateAction,
} from "@/app/(portal)/settings/actions";
import { Field } from "@/components/settings/settings-primitives";
import type {
  CustomNotesTemplateInput,
  NotesTemplateSection,
  StructuredNotesTemplate,
} from "@/lib/ai/templates";

function emptyTemplateDraft(): CustomNotesTemplateInput {
  return {
    description: "",
    sections: [
      {
        heading: "Highlights",
        instructions:
          "Capture the most important supported points from the meeting.",
        style: "bullets",
      },
      {
        heading: "Decisions",
        instructions: "List decisions only when the meeting supports them.",
        style: "bullets",
      },
      {
        heading: "Actions",
        instructions: "List next steps with owners and dates when supported.",
        style: "bullets",
      },
    ],
    title: "",
  };
}

function draftFromTemplate(
  template: StructuredNotesTemplate,
): CustomNotesTemplateInput {
  return {
    description: template.description,
    sections: template.sections.map((section) => ({ ...section })),
    title: template.label,
  };
}

/**
 * Owner-scoped AI note templates. Every mutation goes through the existing
 * server actions in `app/(portal)/settings/actions.ts`, so the template list
 * shown here is always the persisted one.
 */
export function NotesTemplatesPanel({
  onTemplateDeleted,
  onTemplatesChange,
  templates,
}: {
  onTemplateDeleted: (templateId: string) => void;
  onTemplatesChange: (templates: StructuredNotesTemplate[]) => void;
  templates: StructuredNotesTemplate[];
}) {
  const [draft, setDraft] = useState<CustomNotesTemplateInput>(emptyTemplateDraft);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] =
    useState<StructuredNotesTemplate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const fieldPrefix = useId();
  const isEditing = editingTemplateId !== null;

  function startNewTemplate() {
    setDraft(emptyTemplateDraft());
    setEditingTemplateId("new");
    setError(null);
  }

  function startEditTemplate(template: StructuredNotesTemplate) {
    setDraft(draftFromTemplate(template));
    setEditingTemplateId(template.key);
    setError(null);
  }

  function updateSection(index: number, section: Partial<NotesTemplateSection>) {
    setDraft((current) => ({
      ...current,
      sections: current.sections.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...section } : item,
      ),
    }));
  }

  function moveSection(index: number, direction: -1 | 1) {
    setDraft((current) => {
      const nextIndex = index + direction;

      if (nextIndex < 0 || nextIndex >= current.sections.length) {
        return current;
      }

      const sections = [...current.sections];
      const [section] = sections.splice(index, 1);
      sections.splice(nextIndex, 0, section);

      return { ...current, sections };
    });
  }

  function removeSection(index: number) {
    setDraft((current) => ({
      ...current,
      sections:
        current.sections.length > 1
          ? current.sections.filter((_, itemIndex) => itemIndex !== index)
          : current.sections,
    }));
  }

  function addSection() {
    setDraft((current) => ({
      ...current,
      sections: [
        ...current.sections,
        { heading: "New section", instructions: "", style: "bullets" },
      ],
    }));
  }

  function handleSaveTemplate() {
    const templateId = editingTemplateId;

    if (!templateId) {
      return;
    }

    setError(null);
    startTransition(() => {
      void (async () => {
        try {
          const saved =
            templateId === "new"
              ? await createCustomNotesTemplateAction(draft)
              : await updateCustomNotesTemplateAction(templateId, draft);

          onTemplatesChange(
            templateId === "new"
              ? [saved, ...templates]
              : templates.map((template) =>
                  template.key === saved.key ? saved : template,
                ),
          );
          setEditingTemplateId(null);
          setDraft(emptyTemplateDraft());
          toast.success(
            templateId === "new" ? "Template created." : "Template updated.",
          );
        } catch (saveError) {
          setError(
            saveError instanceof Error
              ? saveError.message
              : "Template save failed.",
          );
        }
      })();
    });
  }

  function handleDeleteTemplate(template: StructuredNotesTemplate) {
    setError(null);
    startTransition(() => {
      void (async () => {
        try {
          await deleteCustomNotesTemplateAction(template.key);
          onTemplatesChange(
            templates.filter((item) => item.key !== template.key),
          );
          onTemplateDeleted(template.key);

          if (editingTemplateId === template.key) {
            setEditingTemplateId(null);
            setDraft(emptyTemplateDraft());
          }

          toast.success(`Deleted “${template.label}”.`);
        } catch (deleteError) {
          setError(
            deleteError instanceof Error
              ? deleteError.message
              : "Template delete failed.",
          );
        } finally {
          setPendingDelete(null);
        }
      })();
    });
  }

  return (
    <Card aria-labelledby="custom-templates-heading" padding="md">
      <Card.Header>
        <Card.Title id="custom-templates-heading">
          Custom note templates
        </Card.Title>
        <Card.Description>
          Owner-scoped templates are available whenever meeting notes are
          generated or regenerated.
        </Card.Description>
      </Card.Header>
      <Card.Content className="grid gap-5">
        {isEditing ? (
          <div className="grid gap-4 rounded-xl border border-border bg-surface-2 p-4">
            <Field htmlFor={`${fieldPrefix}-title`} label="Title">
              <Input
                id={`${fieldPrefix}-title`}
                onChange={(event) => {
                  const { value } = event.currentTarget;
                  setDraft((current) => ({ ...current, title: value }));
                }}
                placeholder="Weekly product review"
                value={draft.title}
              />
            </Field>
            <Field htmlFor={`${fieldPrefix}-description`} label="Description">
              <Textarea
                id={`${fieldPrefix}-description`}
                onChange={(event) => {
                  const { value } = event.currentTarget;
                  setDraft((current) => ({ ...current, description: value }));
                }}
                placeholder="When should this template be used?"
                rows={2}
                value={draft.description}
              />
            </Field>

            <div className="grid gap-3">
              {draft.sections.map((section, index) => (
                <div
                  className="grid gap-3 rounded-lg border border-border bg-card p-3"
                  key={`${section.heading}-${index}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      Section {index + 1}
                    </span>
                    <span className="inline-flex gap-1">
                      <Button
                        appearance="ghost"
                        aria-label={`Move section ${index + 1} up`}
                        disabled={index === 0 || isPending}
                        onClick={() => moveSection(index, -1)}
                        size="icon-sm"
                        variant="secondary"
                      >
                        <ArrowUp className="size-4" />
                      </Button>
                      <Button
                        appearance="ghost"
                        aria-label={`Move section ${index + 1} down`}
                        disabled={index === draft.sections.length - 1 || isPending}
                        onClick={() => moveSection(index, 1)}
                        size="icon-sm"
                        variant="secondary"
                      >
                        <ArrowDown className="size-4" />
                      </Button>
                      <Button
                        appearance="ghost"
                        aria-label={`Remove section ${index + 1}`}
                        disabled={draft.sections.length === 1 || isPending}
                        onClick={() => removeSection(index)}
                        size="icon-sm"
                        variant="destructive"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </span>
                  </div>
                  <Input
                    aria-label={`Section ${index + 1} heading`}
                    onChange={(event) =>
                      updateSection(index, { heading: event.currentTarget.value })
                    }
                    placeholder="Heading"
                    value={section.heading}
                  />
                  <Textarea
                    aria-label={`Section ${index + 1} instructions`}
                    onChange={(event) =>
                      updateSection(index, {
                        instructions: event.currentTarget.value,
                      })
                    }
                    placeholder="Instructions for this section"
                    rows={2}
                    value={section.instructions ?? ""}
                  />
                  <Select
                    aria-label={`Section ${index + 1} style`}
                    onValueChange={(value) =>
                      updateSection(index, {
                        style: value === "prose" ? "prose" : "bullets",
                      })
                    }
                    value={section.style ?? "bullets"}
                  >
                    <SelectItem value="bullets">Bullets</SelectItem>
                    <SelectItem value="prose">Prose</SelectItem>
                  </Select>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                appearance="outline"
                disabled={isPending}
                onClick={addSection}
                size="sm"
                startIcon={<Plus className="size-4" />}
                variant="secondary"
              >
                Add section
              </Button>
              <Button
                disabled={isPending}
                onClick={handleSaveTemplate}
                size="sm"
                startIcon={<Save className="size-4" />}
              >
                {isPending ? "Saving…" : "Save template"}
              </Button>
              <Button
                appearance="ghost"
                disabled={isPending}
                onClick={() => {
                  setEditingTemplateId(null);
                  setError(null);
                }}
                size="sm"
                startIcon={<X className="size-4" />}
                variant="secondary"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <Button
              onClick={startNewTemplate}
              size="sm"
              startIcon={<Plus className="size-4" />}
            >
              New template
            </Button>
          </div>
        )}

        {templates.length > 0 ? (
          <div className="grid gap-2">
            {templates.map((template, index) => (
              <div key={template.key}>
                {index > 0 ? <Separator className="mb-2" /> : null}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {template.label}
                    </p>
                    <p className="mt-0.5 text-sm text-secondary-foreground">
                      {template.description ||
                        `${template.sections.length} section${template.sections.length === 1 ? "" : "s"}`}
                    </p>
                  </div>
                  <Badge color="gray" size="sm" variant="soft">
                    {template.sections.length} section
                    {template.sections.length === 1 ? "" : "s"}
                  </Badge>
                  <Button
                    appearance="outline"
                    aria-label={`Edit ${template.label}`}
                    disabled={isPending}
                    onClick={() => startEditTemplate(template)}
                    size="sm"
                    startIcon={<Pencil className="size-4" />}
                    variant="secondary"
                  >
                    Edit
                  </Button>
                  <Button
                    appearance="ghost"
                    aria-label={`Delete ${template.label}`}
                    disabled={isPending}
                    onClick={() => setPendingDelete(template)}
                    size="sm"
                    startIcon={<Trash2 className="size-4" />}
                    variant="destructive"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            description="Create a template to control the exact headings OpenMeet writes for your meetings."
            icon={<FileText />}
            media="featured-icon"
            size="sm"
            title="No custom templates yet"
          />
        )}

        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </Card.Content>

      <AlertDialog
        onOpenChange={(open) => {
          if (!open) {
            setPendingDelete(null);
          }
        }}
        open={pendingDelete !== null}
      >
        <AlertDialog.Popup size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>
              Delete “{pendingDelete?.label ?? "this template"}”?
            </AlertDialog.Title>
            <AlertDialog.Description>
              Meetings that currently use this template fall back to the default
              format the next time their notes are generated. This cannot be
              undone.
            </AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel
              appearance="outline"
              shape="rounded"
              size="md"
              variant="secondary"
            >
              Keep template
            </AlertDialog.Cancel>
            <AlertDialog.Action
              appearance="solid"
              onClick={() => {
                if (pendingDelete) {
                  handleDeleteTemplate(pendingDelete);
                }
              }}
              shape="rounded"
              size="md"
              variant="destructive"
            >
              Delete template
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Popup>
      </AlertDialog>
    </Card>
  );
}
