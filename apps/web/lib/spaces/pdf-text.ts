import "server-only";

/** Page text of a PDF on the server, with pdf.js (its worker runs in-process). */

const MAX_PAGES = 500;

export function cleanPage(text: string) {
  return text
    .replace(/\u0000/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Text of every page of a PDF (page 1 first), at most `maxPages`. */
export async function extractPdfPages(bytes: Uint8Array, maxPages = MAX_PAGES) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  // Run the worker in-process: pdf.js looks for it on globalThis before it
  // tries to load a worker file, which does not exist inside the server bundle.
  const holder = globalThis as typeof globalThis & { pdfjsWorker?: unknown };
  // @ts-expect-error pdf.js ships no type declarations for the worker entry.
  holder.pdfjsWorker ??= await import("pdfjs-dist/legacy/build/pdf.worker.mjs");
  const task = pdfjs.getDocument({ data: new Uint8Array(bytes), disableFontFace: true, useSystemFonts: false, verbosity: 0 });
  const document = await task.promise;
  const pages: string[] = [];
  try {
    for (let index = 1; index <= Math.min(document.numPages, maxPages); index += 1) {
      const page = await document.getPage(index);
      const content = await page.getTextContent();
      pages.push(cleanPage(content.items.map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "")).join("")));
      page.cleanup();
    }
    return { pageCount: document.numPages, pages };
  } finally {
    await task.destroy();
  }
}
