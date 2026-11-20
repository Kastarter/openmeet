"use client";

import { Paperclip, Upload, X } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

/** Why a file was not added. */
export type FileRejectionReason = "type" | "size" | "count";

export interface FileRejection {
  file: File;
  reason: FileRejectionReason;
}

/** "2.4 MB", "820 KB", "12 B". */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let size = bytes / 1024;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size >= 10 ? Math.round(size) : Math.round(size * 10) / 10} ${units[unit]}`;
}

/** True when a file matches an accept string like ".pdf,.png,image/*". Empty accept allows all. */
export function fileMatchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean)
    .some((entry) => {
      if (entry.startsWith(".")) return name.endsWith(entry);
      if (entry.endsWith("/*")) return type.startsWith(entry.slice(0, -1));
      return type === entry;
    });
}

const fileKey = (file: File) => `${file.name}:${file.size}:${file.lastModified}`;

export interface FileDropzoneProps {
  /** Selected files. */
  files: File[];
  /** Called with the full next list after an add or a remove. */
  onFilesChange: (files: File[]) => void;
  /** Native accept string, such as ".pdf,.docx,image/png". Also checked on drop. */
  accept?: string;
  /** Per-file size limit in bytes. Larger files are rejected. */
  maxSize?: number;
  /** Upper bound on the number of files. */
  maxFiles?: number;
  /** Allows more than one file. Defaults to true. */
  multiple?: boolean;
  /** "append" (default) adds to the list; "replace" swaps the list on each pick, like a native input. */
  mode?: "append" | "replace";
  /** Called with the files that were not added and why. */
  onReject?: (rejections: FileRejection[]) => void;
  /** Main line in the zone. */
  title?: React.ReactNode;
  /** Muted line under the title, such as the accepted types and size limit. */
  hint?: React.ReactNode;
  /** Error text under the zone. */
  error?: React.ReactNode;
  /**
   * Keeps a real file input with this name in sync with `files`, so native
   * FormData submission includes them.
   */
  name?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
}

/**
 * Compact dashed drop zone with click to browse, drag and drop, and removable
 * file chips. Checks type and size on the client and reports rejections.
 *
 * @example <FileDropzone files={files} onFilesChange={setFiles} accept=".pdf,.png" maxSize={25 * 1024 * 1024} hint="PDF or PNG, up to 25 MB" />
 */
export function FileDropzone({
  files,
  onFilesChange,
  accept,
  maxSize,
  maxFiles,
  multiple = true,
  mode = "append",
  onReject,
  title = "Drop files here or browse",
  hint,
  error,
  name,
  id,
  disabled,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": describedByProp,
}: FileDropzoneProps) {
  const autoId = React.useId().replace(/:/g, "");
  const inputId = id ?? `${autoId}-files`;
  const hintId = `${autoId}-hint`;
  const errorId = `${autoId}-error`;
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const dragDepth = React.useRef(0);
  const hasError = error != null && error !== false && error !== "";

  // Mirror the list into the named input so FormData sees the same files.
  React.useEffect(() => {
    const input = inputRef.current;
    if (!name || !input || typeof DataTransfer === "undefined") return;
    try {
      const transfer = new DataTransfer();
      files.forEach((file) => transfer.items.add(file));
      input.files = transfer.files;
    } catch {
      // Some browsers do not allow assigning files; FormData then misses them.
    }
  }, [files, name]);

  const addFiles = (incoming: File[]) => {
    if (disabled || incoming.length === 0) return;
    const rejections: FileRejection[] = [];
    const base = mode === "replace" ? [] : files;
    const seen = new Set(base.map(fileKey));
    const next = [...base];
    for (const file of multiple ? incoming : incoming.slice(0, 1)) {
      if (!fileMatchesAccept(file, accept)) rejections.push({ file, reason: "type" });
      else if (maxSize !== undefined && file.size > maxSize) rejections.push({ file, reason: "size" });
      else if (maxFiles !== undefined && next.length >= maxFiles) rejections.push({ file, reason: "count" });
      else if (!seen.has(fileKey(file))) {
        seen.add(fileKey(file));
        if (multiple) next.push(file);
        else next.splice(0, next.length, file);
      }
    }
    if (rejections.length > 0) onReject?.(rejections);
    if (next.length !== files.length || next.some((file, index) => file !== files[index])) onFilesChange(next);
  };

  const describedBy = [describedByProp, hint ? hintId : null, hasError ? errorId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div data-slot="file-dropzone" className={cn("flex min-w-0 flex-col gap-2", className)}>
      <label
        htmlFor={inputId}
        data-dragging={dragging ? "" : undefined}
        data-invalid={hasError ? "" : undefined}
        onDragEnter={(event) => {
          event.preventDefault();
          dragDepth.current += 1;
          if (!disabled) setDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = disabled ? "none" : "copy";
        }}
        onDragLeave={() => {
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          addFiles(Array.from(event.dataTransfer.files));
        }}
        className={cn(
          "group/dropzone flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-input bg-card px-3 py-2.5 text-start dark:bg-white/3",
          "transition-[background-color,border-color,box-shadow] duration-150 ease-out motion-reduce:transition-none",
          "hover:border-foreground/25 hover:bg-foreground/[0.02]",
          "has-[input:focus-visible]:border-foreground/30 has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-foreground/[0.07]",
          "data-dragging:border-primary/60 data-dragging:bg-soft-primary",
          hasError && "border-destructive hover:border-destructive",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground/5 text-muted-foreground group-data-dragging/dropzone:text-primary dark:bg-white/6"
        >
          <Upload className="size-4" />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="text-sm font-medium text-foreground">{title}</span>
          {hint ? (
            <span id={hintId} className="text-xs leading-4 text-muted-foreground">
              {hint}
            </span>
          ) : null}
        </span>
        <input
          ref={inputRef}
          id={inputId}
          name={name}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-describedby={describedBy}
          aria-invalid={hasError || undefined}
          className="sr-only"
          onChange={(event) => {
            const picked = Array.from(event.currentTarget.files ?? []);
            // Without a name the input is only a picker: clear it so picking the same file again still fires.
            if (!name) event.currentTarget.value = "";
            addFiles(picked);
          }}
        />
      </label>
      {hasError ? (
        <p id={errorId} role="alert" className="text-sm leading-5 text-destructive">
          {error}
        </p>
      ) : null}
      {files.length > 0 ? (
        <ul aria-label="Selected files" aria-live="polite" className="flex flex-wrap gap-1.5">
          {files.map((file, index) => (
            <li
              key={`${fileKey(file)}:${index}`}
              className="inline-flex h-8 max-w-full min-w-0 items-center gap-1.5 rounded-full border border-border bg-foreground/[0.03] ps-2.5 pe-0.5 text-sm dark:bg-white/5"
            >
              <Paperclip aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="min-w-0 truncate text-foreground" dir="auto">
                {file.name || "Unnamed file"}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatFileSize(file.size)}</span>
              <button
                type="button"
                aria-label={`Remove ${file.name || "file"}`}
                disabled={disabled}
                onClick={() => onFilesChange(files.filter((_, fileIndex) => fileIndex !== index))}
                className="relative inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none after:absolute after:-inset-1.5 after:content-[''] hover:bg-foreground/8 hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground/25"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
