"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { Button, DropdownMenu, toast } from "@openmeet/ui";
import { Download } from "lucide-react";
import { useState } from "react";

import { spaceApiUrl, type SpaceApiTarget } from "./api";

export type ExportFormat = "csv" | "docx" | "md" | "pdf" | "xlsx";

/** Downloads an export (the server also keeps it as a version of the card). */
export async function downloadExport(
  target: SpaceApiTarget,
  itemId: string,
  format: ExportFormat,
  extra: Record<string, string> = {},
) {
  const id = toast.loading("Preparing your download");
  try {
    const response = await workspaceFetch(spaceApiUrl(target, `/items/${encodeURIComponent(itemId)}/export`), {
      body: JSON.stringify({ format, ...extra }),
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });
    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      throw new Error(body.error ?? "Export failed.");
    }
    const disposition = response.headers.get("Content-Disposition") ?? "";
    const encoded = /filename\*=UTF-8''([^;]+)/.exec(disposition)?.[1];
    const filename = encoded ? decodeURIComponent(encoded) : `export.${format}`;
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    toast.success(`Downloaded ${filename}`, { id });
  } catch (error) {
    toast.error(error instanceof Error ? error.message : "Export failed.", { id });
  }
}

/** Keeps a snapshot of the doc or sheet as it is now, without downloading it. */
export async function saveVersion(target: SpaceApiTarget, itemId: string, format: ExportFormat) {
  const id = toast.loading("Saving a version");
  try {
    const response = await workspaceFetch(spaceApiUrl(target, `/items/${encodeURIComponent(itemId)}/export`), {
      body: JSON.stringify({ format, saveOnly: true }),
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) throw new Error(body.error ?? "Could not save a version.");
    toast.success("Version saved", { id });
  } catch (error) {
    toast.error(error instanceof Error ? error.message : "Could not save a version.", { id });
  }
}

export function ExportMenu({
  formats,
  onExport,
}: {
  formats: Array<{ format: ExportFormat; label: string }>;
  onExport: (format: ExportFormat) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <DropdownMenu.Simple
      trigger={
        <Button
          appearance="ghost"
          aria-label="Download"
          className="size-11 sm:size-9"
          data-testid="space-export"
          iconOnly
          loading={busy}
          size="icon-sm"
          variant="secondary"
        >
          <Download className="size-4" />
        </Button>
      }
    >
      <DropdownMenu.Popup align="end" className="min-w-48 bg-dialog">
        <DropdownMenu.Group>
          <DropdownMenu.Label>Download as</DropdownMenu.Label>
          {formats.map((entry) => (
            <DropdownMenu.Item
              key={entry.format}
              onClick={() => {
                setBusy(true);
                void onExport(entry.format).finally(() => setBusy(false));
              }}
            >
              {entry.label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Group>
      </DropdownMenu.Popup>
    </DropdownMenu.Simple>
  );
}
