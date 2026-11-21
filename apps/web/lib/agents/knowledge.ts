import "server-only";

import { createHash } from "node:crypto";
import path from "node:path";
import { AGENT_LIMITS } from "@/lib/agents/catalog";
import { MessagingError } from "@/lib/messaging/errors";
import { convertMessagingFile } from "@/lib/messaging/file-conversion";

/**
 * Knowledge files: text is extracted once on upload and kept in Postgres.
 * Retrieval is a plain term-overlap ranking over fixed-size chunks, which is
 * enough for a few short documents per agent and needs no embedding service.
 */

const TEXT_EXTENSIONS = new Set([".txt", ".md", ".markdown", ".csv", ".json", ".tsv", ".log", ".yaml", ".yml", ".html", ".htm"]);
const OFFICE_EXTENSIONS = new Set([".docx", ".doc", ".odt", ".rtf", ".pptx", ".ppt", ".odp", ".xlsx", ".xls", ".ods"]);

export const AGENT_KNOWLEDGE_ACCEPT = [
  ...TEXT_EXTENSIONS,
  ".pdf",
  ...OFFICE_EXTENSIONS,
].join(",");

function stripHtml(value: string) {
  return value
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

async function pdfText(bytes: Uint8Array) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  // Run the worker in-process. pdf.js looks for it on globalThis before it
  // tries to load a worker file, which does not exist inside the server bundle.
  const holder = globalThis as typeof globalThis & { pdfjsWorker?: unknown };
  // @ts-expect-error pdf.js ships no type declarations for the worker entry.
  holder.pdfjsWorker ??= await import("pdfjs-dist/legacy/build/pdf.worker.mjs");
  const task = pdfjs.getDocument({
    data: new Uint8Array(bytes),
    disableFontFace: true,
    useSystemFonts: false,
  });
  const document = await task.promise;
  const pages: string[] = [];
  try {
    for (let index = 1; index <= Math.min(document.numPages, 200); index += 1) {
      const page = await document.getPage(index);
      const content = await page.getTextContent();
      pages.push(
        content.items
          .map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : " ") : ""))
          .join(""),
      );
    }
  } finally {
    await task.destroy();
  }
  return pages.join("\n\n");
}

export async function extractAgentKnowledgeText(file: File) {
  if (file.size > AGENT_LIMITS.knowledgeFileBytes) {
    throw new MessagingError("Knowledge files can be up to 5 MB.", 413, "file_too_large");
  }
  const extension = path.extname(file.name).toLowerCase();
  const bytes = new Uint8Array(await file.arrayBuffer());
  let text: string;
  if (TEXT_EXTENSIONS.has(extension) || (!extension && file.type.startsWith("text/"))) {
    text = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    if (extension === ".html" || extension === ".htm") text = stripHtml(text);
  } else if (extension === ".pdf") {
    text = await pdfText(bytes);
  } else if (OFFICE_EXTENSIONS.has(extension)) {
    const pdf = await convertMessagingFile({
      bytes: async () => bytes,
      extension: extension.slice(1),
      fileId: `agent-knowledge-${createHash("sha256").update(bytes).digest("hex")}`,
      format: "pdf",
    });
    text = await pdfText(new Uint8Array(pdf));
  } else {
    throw new MessagingError(
      "Upload text, Markdown, CSV, JSON, PDF or Office documents.",
      415,
      "unsupported_file_type",
    );
  }
  text = text.replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!text) {
    throw new MessagingError("No text could be read from that file.", 422, "empty_file");
  }
  return text.slice(0, AGENT_LIMITS.knowledgeTextChars);
}

const CHUNK_CHARS = 1_200;
const STOP_WORDS = new Set(
  "a an and are as at be by can do does for from has have how i in is it its me my of on or our please the their them there this to was we what when where which who why will with you your".split(" "),
);

function terms(value: string) {
  return value
    .toLocaleLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((term) => term.length > 1 && !STOP_WORDS.has(term));
}

function chunk(text: string) {
  const paragraphs = text.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = "";
  for (const paragraph of paragraphs) {
    if (current && current.length + paragraph.length > CHUNK_CHARS) {
      chunks.push(current);
      current = "";
    }
    if (paragraph.length > CHUNK_CHARS) {
      for (let start = 0; start < paragraph.length; start += CHUNK_CHARS) {
        chunks.push(paragraph.slice(start, start + CHUNK_CHARS));
      }
      continue;
    }
    current = current ? `${current}\n\n${paragraph}` : paragraph;
  }
  if (current) chunks.push(current);
  return chunks;
}

/** Best matching passages across the agent's files, highest score first. */
export function retrieveAgentKnowledge(
  files: Array<{ fileName: string; text: string }>,
  query: string,
  { limit = 4, maxChars = 6_000 } = {},
) {
  const queryTerms = new Set(terms(query));
  const all = files.flatMap((file) => chunk(file.text).map((text) => ({ fileName: file.fileName, text })));
  if (!all.length) return [];
  // Small knowledge sets fit whole; skip ranking.
  const totalChars = all.reduce((sum, entry) => sum + entry.text.length, 0);
  if (totalChars <= maxChars) return all;
  if (!queryTerms.size) return all.slice(0, limit);

  const documentFrequency = new Map<string, number>();
  const chunkTerms = all.map((entry) => {
    const set = new Set(terms(entry.text));
    for (const term of set) documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
    return terms(entry.text);
  });
  const scored = all.map((entry, index) => {
    let score = 0;
    for (const term of chunkTerms[index]) {
      if (!queryTerms.has(term)) continue;
      score += Math.log(1 + all.length / (documentFrequency.get(term) ?? 1));
    }
    return { ...entry, score: score / Math.sqrt(1 + chunkTerms[index].length / 50) };
  });
  const picked: typeof all = [];
  let used = 0;
  for (const entry of scored.filter((item) => item.score > 0).sort((a, b) => b.score - a.score)) {
    if (picked.length >= limit || used + entry.text.length > maxChars) break;
    picked.push({ fileName: entry.fileName, text: entry.text });
    used += entry.text.length;
  }
  return picked;
}
