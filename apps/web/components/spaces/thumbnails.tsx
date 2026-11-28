"use client";

import { FileTypeIcon, Skeleton } from "@openmeet/ui";
import { useEffect, useState } from "react";
import type * as Y from "yjs";

import { SPACE_DOC_FIELD } from "@/lib/spaces/doc-schema-field";
import { acquireSheetEngine, releaseSheetEngine, type SheetEngine } from "@/lib/spaces/sheet-engine";
import { cellKey, columnName, listSheets, type CellStyle } from "@/lib/spaces/sheet-model";
import { fileExtension, filePreviewMode } from "@/lib/spaces/shared";
import type { SpaceItemDto } from "@/lib/spaces/types";

import { spaceFileUrl, type SpaceApiTarget } from "./api";
import { useItemDoc, useYjsVersion } from "./collab";
import { DocPreview } from "./doc-preview";
import { PdfPageCanvas, usePdfDocument } from "./pdf";

function ThumbnailSkeleton() {
  return (
    <div className="space-y-2 p-1">
      <Skeleton className="h-3 w-3/4" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-5/6" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
}

function DocThumbnail({ docName, visible }: { docName: string; visible: boolean }) {
  const item = useItemDoc(docName, visible);
  const fragment = item?.doc.getXmlFragment(SPACE_DOC_FIELD) ?? null;
  useYjsVersion(fragment);
  if (!item || !item.synced || !fragment) return <ThumbnailSkeleton />;
  return (
    <div className="pointer-events-none h-full select-none overflow-hidden px-1 text-[11px] leading-[1.45] text-foreground [mask-image:linear-gradient(to_bottom,black_80%,transparent)]">
      <DocPreview fragment={fragment} />
    </div>
  );
}

/** Shares the grid's formula engine, so thumbnails show computed values. */
export function useSheetEngine(doc: Y.Doc | null) {
  const [engine, setEngine] = useState<{ doc: Y.Doc; engine: SheetEngine } | null>(null);
  const [, setVersion] = useState(0);
  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    let acquired: SheetEngine | null = null;
    let unsubscribe: (() => void) | null = null;
    void acquireSheetEngine(doc).then((next) => {
      if (cancelled) {
        releaseSheetEngine(doc);
        return;
      }
      acquired = next;
      setEngine({ doc, engine: next });
      unsubscribe = next.subscribe(() => setVersion((value) => value + 1));
    });
    return () => {
      cancelled = true;
      unsubscribe?.();
      if (acquired) releaseSheetEngine(doc);
    };
  }, [doc]);
  return engine && engine.doc === doc ? engine.engine : null;
}

const THUMB_ROWS = 14;
const THUMB_COLS = 6;

function SheetThumbnail({ docName, visible }: { docName: string; visible: boolean }) {
  const item = useItemDoc(docName, visible);
  const doc = item?.synced ? item.doc : null;
  const engine = useSheetEngine(doc);
  const sheets = doc ? listSheets(doc) : [];
  const sheet = sheets[0];
  useYjsVersion(sheet?.cells ?? null);
  useYjsVersion(sheet?.styles ?? null);
  if (!doc || !sheet) return <ThumbnailSkeleton />;

  return (
    <div className="pointer-events-none h-full select-none overflow-hidden [mask-image:linear-gradient(to_bottom,black_75%,transparent)]">
      <table className="w-full table-fixed border-collapse text-[10px] leading-tight tabular-nums">
        <thead>
          <tr>
            <th className="w-6 border border-border bg-surface-2 text-muted-foreground" />
            {Array.from({ length: THUMB_COLS }, (_, col) => (
              <th className="border border-border bg-surface-2 py-0.5 font-normal text-muted-foreground" key={col}>
                {columnName(col)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: THUMB_ROWS }, (_, row) => (
            <tr key={row}>
              <td className="border border-border bg-surface-2 text-center text-muted-foreground">{row + 1}</td>
              {Array.from({ length: THUMB_COLS }, (_, col) => {
                const raw = sheet.cells.get(cellKey(row, col)) ?? "";
                const style = sheet.styles.get(cellKey(row, col)) as CellStyle | undefined;
                const computed = engine && raw ? engine.value(sheet.id, row, col, style) : null;
                const display = computed ? computed.display : raw.startsWith("=") ? "" : raw;
                return (
                  <td
                    className="truncate border border-border px-1 py-0.5"
                    key={col}
                    style={{
                      background: style?.bg,
                      color: style?.color,
                      fontWeight: style?.bold ? 600 : undefined,
                      textAlign: style?.align ?? (typeof computed?.value === "number" ? "right" : "left"),
                    }}
                  >
                    {display}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PdfThumbnail({ url, width }: { url: string; width: number }) {
  const { document, failed } = usePdfDocument(url);
  if (failed) return <FileIconThumbnail extension="pdf" label="Preview not available" />;
  if (!document) return <ThumbnailSkeleton />;
  return (
    <div className="pointer-events-none flex h-full justify-center overflow-hidden">
      <PdfPageCanvas className="relative bg-white shadow-[0_1px_3px_var(--shadow-ink)]" document={document} pageNumber={1} width={width} />
    </div>
  );
}

function FileIconThumbnail({ extension, label }: { extension: string; label?: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-xs text-muted-foreground">
      <FileTypeIcon extension={extension} size="lg" variant="accent" />
      {label ? <span>{label}</span> : null}
    </div>
  );
}

export function CardThumbnail({
  item,
  target,
  visible,
  width,
}: {
  item: SpaceItemDto;
  target: SpaceApiTarget;
  visible: boolean;
  width: number;
}) {
  if (item.kind === "doc" && item.docName) return <DocThumbnail docName={item.docName} visible={visible} />;
  if (item.kind === "sheet" && item.docName) return <SheetThumbnail docName={item.docName} visible={visible} />;

  const attachment = item.attachment;
  if (!attachment) return <FileIconThumbnail extension="" label="File removed" />;
  const mode = filePreviewMode(attachment.contentType, attachment.filename);
  const extension = fileExtension(attachment.filename);
  if (!visible) return <ThumbnailSkeleton />;
  if (mode === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        alt=""
        className="pointer-events-none size-full select-none rounded-md object-contain"
        draggable={false}
        loading="lazy"
        src={spaceFileUrl(target, item.id)}
      />
    );
  }
  if (mode === "pdf") return <PdfThumbnail url={spaceFileUrl(target, item.id)} width={Math.max(80, width)} />;
  if (mode === "office") return <PdfThumbnail url={spaceFileUrl(target, item.id, { format: "pdf" })} width={Math.max(80, width)} />;
  return <FileIconThumbnail extension={extension} label="No preview" />;
}
