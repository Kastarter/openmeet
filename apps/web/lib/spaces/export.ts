import "server-only";

import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { generateHTML } from "@tiptap/html/server";
import { yXmlFragmentToProsemirrorJSON } from "@tiptap/y-tiptap";
import TurndownService from "turndown";
import * as XLSX from "xlsx";
import * as Y from "yjs";

import { normalizeMeetingAttachmentFilename } from "@/lib/meeting-attachments";
import { findLibreOffice } from "@/lib/messaging/file-conversion";
import { prisma } from "@/lib/prisma";
import { uploadMeetingAttachmentObject } from "@/lib/storage";

import { SPACE_DOC_FIELD, spaceDocExtensions } from "./doc-schema";
import { collabInternalUrl } from "./notify";
import { itemDocName } from "./shared";
import { loadHyperFormula, SheetEngine } from "./sheet-engine";
import { cellKey, listSheets, parseCellKey, sheetSize } from "./sheet-model";
import { mintInternalSignalToken } from "./token";

/**
 * Exports of a doc (docx, pdf, md) or a sheet (xlsx, csv) from its live Yjs
 * state. The collab server is asked for the in-memory document first, so an
 * export includes edits from the last second; Postgres is the fallback. Every
 * export is kept as a SpaceFileVersion.
 */

export type DocExportFormat = "docx" | "md" | "pdf";
export type SheetExportFormat = "csv" | "xlsx";
export type SpaceExportFormat = DocExportFormat | SheetExportFormat;

export class SpaceExportError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const CONTENT_TYPES: Record<SpaceExportFormat, string> = {
  csv: "text/csv; charset=utf-8",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  md: "text/markdown; charset=utf-8",
  pdf: "application/pdf",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

const CONVERSION_TIMEOUT_MS = 60_000;

/** The item's current Yjs state: live from the collab server, else as last saved. */
export async function loadItemDoc(spaceId: string, itemId: string) {
  const name = itemDocName(itemId);
  const doc = new Y.Doc();
  try {
    const token = await mintInternalSignalToken(spaceId);
    const response = await fetch(`${collabInternalUrl()}/internal/state?name=${encodeURIComponent(name)}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(3_000),
    });
    if (response.ok) {
      Y.applyUpdate(doc, new Uint8Array(await response.arrayBuffer()));
      return doc;
    }
  } catch {
    // Not loaded there (or the server is down): use the stored state.
  }
  const stored = await prisma.collabDocument.findUnique({ select: { state: true }, where: { name } });
  if (stored) Y.applyUpdate(doc, new Uint8Array(stored.state));
  return doc;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
}

export function docToHtml(doc: Y.Doc) {
  const json = yXmlFragmentToProsemirrorJSON(doc.getXmlFragment(SPACE_DOC_FIELD));
  if (!json.content?.length) return "<p></p>";
  return generateHTML(json, spaceDocExtensions());
}

/** The doc's words, one text block per line: what OpenMeet AI reads and quotes for suggestions. */
export function docPlainText(doc: Y.Doc) {
  const lines: string[] = [];
  const walk = (node: { content?: unknown[]; text?: string; type?: string }) => {
    const children = (node.content ?? []) as Array<{ content?: unknown[]; text?: string; type?: string }>;
    if (children.some((child) => child.type === "text")) {
      lines.push(children.map((child) => child.text ?? "").join(""));
      return;
    }
    children.forEach(walk);
  };
  walk(yXmlFragmentToProsemirrorJSON(doc.getXmlFragment(SPACE_DOC_FIELD)));
  return lines.join("\n");
}

export function htmlToMarkdown(html: string) {
  const service = new TurndownService({ bulletListMarker: "-", codeBlockStyle: "fenced", headingStyle: "atx" });
  service.addRule("taskItem", {
    filter: (node) => node.nodeName === "LI" && node.getAttribute("data-type") === "taskItem",
    replacement: (content, node) => {
      const checked = (node as HTMLElement).getAttribute("data-checked") === "true";
      return `- [${checked ? "x" : " "}] ${content.trim()}\n`;
    },
  });
  service.addRule("listItem", {
    filter: "li",
    replacement: (content, node) => {
      const text = content.replace(/^\n+/, "").replace(/\n+$/, "\n").replace(/\n/gm, "\n  ");
      const parent = node.parentNode as Element | null;
      let prefix = "- ";
      if (parent?.nodeName === "OL") {
        const siblings = Array.from({ length: parent.childNodes.length }, (_, index) => parent.childNodes.item(index)).filter(
          (child) => child?.nodeName === "LI",
        );
        const start = Number(parent.getAttribute("start") ?? 1) || 1;
        prefix = `${start + siblings.indexOf(node as ChildNode)}. `;
      }
      return `${prefix}${text}${node.nextSibling && !text.endsWith("\n") ? "\n" : ""}`;
    },
  });
  service.addRule("table", {
    filter: "table",
    replacement: (_content, node) => {
      // turndown's server DOM has no iterable NodeLists.
      const list = <T,>(nodes: { length: number; item: (index: number) => T | null }) =>
        Array.from({ length: nodes.length }, (_, index) => nodes.item(index)).filter((entry): entry is T => entry !== null);
      const rows = list<Element>((node as Element).getElementsByTagName("tr")).map((row) =>
        list<Node>(row.childNodes)
          .filter((cell) => cell.nodeName === "TH" || cell.nodeName === "TD")
          .map((cell) => (cell.textContent ?? "").replace(/\|/g, "\\|").replace(/\n+/g, " ").trim()),
      );
      if (!rows.length) return "";
      const width = Math.max(...rows.map((row) => row.length));
      const line = (row: string[]) => `| ${Array.from({ length: width }, (_, index) => row[index] ?? "").join(" | ")} |`;
      return `\n\n${line(rows[0])}\n| ${Array.from({ length: width }, () => "---").join(" | ")} |\n${rows.slice(1).map(line).join("\n")}\n\n`;
    },
  });
  // Tiptap wraps list item text in <p>; unwrap it so lists stay tight.
  const tight = html.replace(/<li([^>]*)><p>/g, "<li$1>").replace(/<\/p><\/li>/g, "</li>");
  return `${service.turndown(tight).trim()}\n`;
}

function documentHtml(title: string, body: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>
body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.45}
h1{font-size:20pt}h2{font-size:15pt}h3{font-size:12.5pt}
table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 6px;vertical-align:top}
code,pre{font-family:Consolas,monospace;font-size:10pt}
blockquote{border-left:3px solid #ccc;margin-left:0;padding-left:10px;color:#555}
</style></head><body>${body}</body></html>`;
}

function runSoffice(binary: string, args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(binary, args, { stdio: "ignore" });
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("Export timed out."));
    }, CONVERSION_TIMEOUT_MS);
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("exit", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`LibreOffice exited with code ${code}.`));
    });
  });
}

async function convertHtmlDocument(html: string, format: "docx" | "pdf") {
  const binary = await findLibreOffice();
  if (!binary) throw new SpaceExportError("Word and PDF export need LibreOffice on the server. Export Markdown instead.", 503);
  const workDir = path.join(tmpdir(), `openmeet-space-export-${randomUUID()}`);
  await mkdir(workDir, { recursive: true });
  try {
    const source = path.join(workDir, "document.html");
    await writeFile(source, html, "utf8");
    await runSoffice(binary, [
      `-env:UserInstallation=file://${path.join(workDir, "profile")}`,
      "--headless",
      "--norestore",
      "--infilter=HTML (StarWriter)",
      "--convert-to",
      format === "docx" ? "docx:MS Word 2007 XML" : "pdf:writer_pdf_Export",
      "--outdir",
      workDir,
      source,
    ]);
    const produced = (await readdir(workDir)).find((name) => name.endsWith(`.${format}`));
    if (!produced) throw new Error("The export produced no file.");
    return new Uint8Array(await readFile(path.join(workDir, produced)));
  } finally {
    await rm(workDir, { force: true, recursive: true }).catch(() => undefined);
  }
}

export async function exportDoc(doc: Y.Doc, title: string, format: DocExportFormat) {
  const body = docToHtml(doc);
  if (format === "md") return new TextEncoder().encode(htmlToMarkdown(body));
  return convertHtmlDocument(documentHtml(title, body), format);
}

/** Workbook with formulas and their computed values (so Excel shows results before recalculating). */
export async function exportSheet(doc: Y.Doc, format: SheetExportFormat, sheetId?: string | null) {
  const engine = new SheetEngine(await loadHyperFormula(), doc);
  try {
    const sheets = listSheets(doc);
    if (sheets.length === 0) throw new SpaceExportError("This sheet is empty.", 400);
    const workbook = XLSX.utils.book_new();
    const selected = format === "csv" ? [sheets.find((sheet) => sheet.id === sheetId) ?? sheets[0]] : sheets;
    for (const sheet of selected) {
      let maxRow = -1;
      let maxCol = -1;
      sheet.cells.forEach((_value, key) => {
        const cell = parseCellKey(key);
        if (!cell) return;
        maxRow = Math.max(maxRow, cell.row);
        maxCol = Math.max(maxCol, cell.col);
      });
      const worksheet: XLSX.WorkSheet = {};
      for (let row = 0; row <= maxRow; row += 1) {
        for (let col = 0; col <= maxCol; col += 1) {
          const raw = sheet.cells.get(cellKey(row, col));
          if (raw === undefined || raw === "") continue;
          const computed = engine.value(sheet.id, row, col);
          const address = XLSX.utils.encode_cell({ c: col, r: row });
          const value = computed.error ? computed.display : computed.value;
          const cell: XLSX.CellObject =
            typeof value === "number"
              ? { t: "n", v: value }
              : typeof value === "boolean"
                ? { t: "b", v: value }
                : computed.error
                  ? { t: "e", v: 0x2a, w: computed.display }
                  : { t: "s", v: String(value ?? "") };
          if (raw.startsWith("=")) cell.f = raw.slice(1);
          worksheet[address] = cell;
        }
      }
      worksheet["!ref"] = XLSX.utils.encode_range({ e: { c: Math.max(0, maxCol), r: Math.max(0, maxRow) }, s: { c: 0, r: 0 } });
      const { cols } = sheetSize(sheet);
      const widths: XLSX.ColInfo[] = [];
      for (let col = 0; col < Math.min(cols, Math.max(0, maxCol) + 1); col += 1) {
        const width = sheet.widths.get(String(col));
        widths.push(width ? { wpx: width } : {});
      }
      worksheet["!cols"] = widths;
      const name = String(sheet.map.get("name") ?? "Sheet").slice(0, 31) || "Sheet";
      XLSX.utils.book_append_sheet(workbook, worksheet, name, true);
    }
    if (format === "csv") {
      const csv = XLSX.utils.sheet_to_csv(workbook.Sheets[workbook.SheetNames[0]], { blankrows: true });
      return new TextEncoder().encode(`﻿${csv}\n`);
    }
    const buffer = XLSX.write(workbook, { bookType: "xlsx", compression: true, type: "array" }) as ArrayBuffer;
    return new Uint8Array(buffer);
  } finally {
    engine.destroy();
  }
}

export function exportFilename(title: string, format: SpaceExportFormat) {
  const base =
    title
      .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\.(md|markdown|docx|pdf|txt|xlsx|csv)$/i, "")
      .slice(0, 120) || "Space file";
  return normalizeMeetingAttachmentFilename(`${base}.${format}`);
}

export function exportContentType(format: SpaceExportFormat) {
  return CONTENT_TYPES[format];
}

/** Stores an export as a version of the card. */
export async function saveFileVersion(input: {
  bytes: Uint8Array;
  createdById: string;
  filename: string;
  format: SpaceExportFormat;
  itemId: string;
  spaceId: string;
}) {
  const storageKey = `space-versions/${input.spaceId}/${randomUUID()}`;
  const contentType = CONTENT_TYPES[input.format].split(";")[0];
  await uploadMeetingAttachmentObject({
    contentLength: input.bytes.byteLength,
    contentType,
    data: input.bytes,
    objectKey: storageKey,
  });
  return prisma.spaceFileVersion.create({
    data: {
      contentType,
      createdById: input.createdById,
      filename: input.filename,
      format: input.format,
      itemId: input.itemId,
      sizeBytes: BigInt(input.bytes.byteLength),
      spaceId: input.spaceId,
      storageKey,
    },
    select: { createdAt: true, id: true },
  });
}
