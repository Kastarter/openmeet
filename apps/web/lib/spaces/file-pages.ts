/**
 * How a file's page text is shown to OpenMeet AI: numbered pages, within a
 * character budget. Pure (server and tests).
 */

export interface FilePages {
  /** Pages in the file (may be more than `pages` when it was cut). */
  pageCount: number;
  pages: string[];
  truncated: boolean;
}

export interface FormattedPages {
  /** First and last page included, 1-based (0 when none). */
  first: number;
  last: number;
  text: string;
}

/**
 * Pages `from`..`to` (1-based, inclusive), each under a "[Page n]" line, cut
 * at `budget` characters on a page boundary (a single long first page is cut
 * inside the page).
 */
export function formatFilePages(file: FilePages, options: { budget: number; from?: number; to?: number }): FormattedPages {
  const available = file.pages.length;
  const from = Math.max(1, Math.min(options.from ?? 1, available || 1));
  const to = Math.max(from, Math.min(options.to ?? available, available));
  const parts: string[] = [];
  let used = 0;
  let last = 0;
  for (let page = from; page <= to && available; page += 1) {
    const body = file.pages[page - 1]?.trim() || "(no text on this page)";
    const block = `[Page ${page}]\n${body}`;
    if (used + block.length > options.budget) {
      if (!parts.length) {
        parts.push(`${block.slice(0, Math.max(0, options.budget - 20))}\n[page cut]`);
        last = page;
      }
      break;
    }
    parts.push(block);
    used += block.length + 2;
    last = page;
  }
  return { first: last ? from : 0, last, text: parts.join("\n\n") };
}

/** Clamps a requested page range to what read_pdf returns in one call. */
export function clampPageRange(file: FilePages, fromPage: unknown, toPage: unknown, maxPages = 20) {
  const count = file.pages.length;
  const from = Number.isInteger(fromPage) ? Math.max(1, Math.min(Number(fromPage), count || 1)) : 1;
  const wanted = Number.isInteger(toPage) ? Number(toPage) : from;
  const to = Math.max(from, Math.min(wanted, count, from + maxPages - 1));
  return { from, to };
}
