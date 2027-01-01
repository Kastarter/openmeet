"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { FileViewerState } from "@openmeet/ui";
import { FileWarning, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";

import type { PreviewCopy } from "./preview-copy";

const MAX_ROWS = 500;
const MAX_COLUMNS = 50;
const MAX_BYTES = 2 * 1_024 * 1_024;

/** RFC 4180 CSV parser with a row cap. Returns rows and whether it was cut. */
export function parseCsv(text: string, maxRows = MAX_ROWS) {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let index = 0;
  const input = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  while (index < input.length) {
    const char = input[index];
    if (quoted) {
      if (char === '"') {
        if (input[index + 1] === '"') {
          field += '"';
          index += 2;
          continue;
        }
        quoted = false;
      } else {
        field += char;
      }
      index += 1;
      continue;
    }
    if (char === '"' && field === "") {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
      if (char === "\r" && input[index + 1] === "\n") index += 1;
      if (rows.length > maxRows) break;
    } else {
      field += char;
    }
    index += 1;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  const capped = rows.length > maxRows + 1;
  return { capped, rows: rows.slice(0, maxRows + 1) };
}

export function TablePreview({
  copy,
  fallback,
  url,
}: {
  copy: PreviewCopy;
  fallback: React.ReactNode;
  url: string;
}) {
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "error" }
    | { capped: boolean; rows: string[][]; status: "ready" }
  >({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await workspaceFetch(url, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("preview failed");
        const blob = await response.blob();
        const text = await blob.slice(0, MAX_BYTES).text();
        const parsed = parseCsv(text);
        setState({
          capped: parsed.capped || blob.size > MAX_BYTES,
          rows: parsed.rows.filter((row) => row.some((cell) => cell.trim())),
          status: "ready",
        });
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    })();
    return () => controller.abort();
  }, [url]);

  if (state.status === "loading") {
    return <FileViewerState icon={<LoaderCircle className="animate-spin" />} title={copy.loadingPreview} />;
  }
  if (state.status === "error") {
    return (
      <FileViewerState
        action={fallback}
        description={copy.previewFailedDetail}
        icon={<FileWarning />}
        title={copy.previewFailed}
      />
    );
  }
  const [header = [], ...body] = state.rows;
  const columns = Math.min(
    MAX_COLUMNS,
    Math.max(header.length, ...body.map((row) => row.length)),
  );
  return (
    <div className="flex h-full flex-col">
      {state.capped ? (
        <p className="shrink-0 border-b border-border bg-background px-4 py-2 text-[12px] text-muted-foreground">
          {copy.rowsCapped.replace("{rows}", String(MAX_ROWS))}
        </p>
      ) : null}
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="min-w-full border-separate border-spacing-0 bg-background text-[13px]">
          <thead className="sticky top-0 z-[1]">
            <tr>
              <th className="sticky start-0 border-b border-e border-border bg-surface-2 px-2 py-1.5 text-end font-medium text-muted-foreground tabular-nums" />
              {Array.from({ length: columns }, (_, column) => (
                <th
                  className="border-b border-e border-border bg-surface-2 px-3 py-1.5 text-start font-semibold text-foreground"
                  dir="auto"
                  key={column}
                >
                  {header[column] ?? ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((row, rowIndex) => (
              <tr key={rowIndex}>
                <td className="sticky start-0 border-b border-e border-border bg-surface-1 px-2 py-1 text-end text-[12px] text-muted-foreground tabular-nums">
                  {rowIndex + 2}
                </td>
                {Array.from({ length: columns }, (_, column) => (
                  <td
                    className="max-w-[320px] truncate border-b border-e border-border px-3 py-1 text-foreground"
                    dir="auto"
                    key={column}
                    title={row[column] ?? ""}
                  >
                    {row[column] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
