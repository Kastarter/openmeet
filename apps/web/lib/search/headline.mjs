const SEARCH_HEADLINE_LIMIT = 320;
const HIGHLIGHT_MARKERS = /__HIGHLIGHT_(?:START|END)__/g;

export function sanitizeSearchHeadline(value) {
  return String(value ?? "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(HIGHLIGHT_MARKERS, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/[<>\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, SEARCH_HEADLINE_LIMIT);
}
